import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';
import type { Health, Rectangle } from './recording-health.ts';
import { controllerStopAllowed, readStopPolicy, validateStopPolicy, type ControllerStopPolicy } from './recording-stop-control.ts';

export function resolveRecordingExecutable(runtimePath = process.env.SPEC_AGENT_FFMPEG_RUNTIME || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../.scratch/tools/ffmpeg/runtime.json')): string {
  if (!fs.existsSync(runtimePath)) return 'ffmpeg';
  const runtime = JSON.parse(fs.readFileSync(runtimePath, 'utf8'));
  if (runtime.schema_version !== 'spec_agent_ffmpeg_runtime/v1') throw new Error('Unsupported FFmpeg runtime manifest');
  for (const name of ['ffmpeg', 'ffprobe']) {
    if (typeof runtime[name] !== 'string' || !path.isAbsolute(runtime[name]) ||
        typeof runtime[`${name}_sha256`] !== 'string' || !/^[a-f0-9]{64}$/.test(runtime[`${name}_sha256`])) {
      throw new Error(`Invalid pinned ${name} identity`);
    }
    const digest = createHash('sha256').update(fs.readFileSync(runtime[name])).digest('hex');
    if (digest !== runtime[`${name}_sha256`]) throw new Error(`Pinned ${name} hash mismatch`);
  }
  return runtime.ffmpeg;
}

export function captureFps(value: string | number | undefined): 30 | 60 {
  if (value === undefined) return 30;
  if (value === 30 || value === "30") return 30;
  if (value === 60 || value === "60") return 60;
  throw new Error("--fps must be 30 or 60");
}

export function recordingArgs(input: string[], output: string, requestedFps: 30 | 60 = 30): string[] {
  const fps = captureFps(requestedFps);
  // Legacy30 arguments unchanged; opt-in60 preserves acquired timestamps, never duplicates to a forced output rate.
  const cadence = fps === 30 ? ["-r", "30", "-fps_mode", "cfr"] : ["-fps_mode", "passthrough"];
  return ['-hide_banner', '-n', ...input, '-an', '-c:v', 'libx264', '-preset', 'ultrafast',
    '-crf', '18', '-pix_fmt', 'yuv420p', ...cadence, '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2',
    '-force_key_frames', 'expr:gte(t,n_forced*300)', '-f', 'segment', '-segment_time', '300',
    '-segment_time_delta', fps === 30 ? '0.016667' : '0.008333', '-reset_timestamps', '1', '-segment_format', 'matroska',
    '-segment_format_options', 'cluster_time_limit=1000:flush_packets=1',
    '-segment_list', path.join(output, 'segments.csv'), '-segment_list_type', 'csv',
    path.join(output, 'segment-%06d.mkv')];
}

// A foreground supervisor: keep its exec session alive; stop by creating STOP in this directory.
export async function recordSession(output: string, input: string[], ffmpeg = resolveRecordingExecutable(), stopPolicy?: ControllerStopPolicy, requestedFps: 30 | 60 = 30): Promise<number> {
  output = path.resolve(output);
  if (stopPolicy) validateStopPolicy(stopPolicy, output);
  fs.mkdirSync(output, { recursive: true });
  if (fs.readdirSync(output).length) throw new Error('Recording directory must be new and empty');
  const args = recordingArgs(input, output, requestedFps);
  const startedAt = new Date().toISOString();
  const startedMono = performance.now();
  const size = input[input.indexOf('-video_size') + 1]?.match(/^(\d+)x(\d+)$/);
  const rectangle: Rectangle | null = size ? { x: Number(input[input.indexOf('-offset_x') + 1]),
    y: Number(input[input.indexOf('-offset_y') + 1]), width: Number(size[1]), height: Number(size[2]) } : null;
  let previousBytes = 0, lastGrowth = 0;
  const log = fs.openSync(path.join(output, 'ffmpeg.log'), 'wx');
  const child = spawn(ffmpeg, args, { windowsHide: true, shell: false, stdio: ['pipe', 'ignore', log] });
  const completion = new Promise<{ code: number | null; error?: string }>(resolve => {
    child.once('error', error => resolve({ code: null, error: error.message }));
    child.once('close', code => resolve({ code }));
  });
  const manifest = (extra: object) => fs.writeFileSync(path.join(output, 'manifest.json'),
    JSON.stringify({ schema_version: 'spec_agent_recording/v1', started_at: startedAt,
      recorder_pid: child.pid ?? null, segment_seconds: 300, args, rectangle,
      ...(stopPolicy ? {controller_stop_policy: stopPolicy} : {}), ...extra }, null, 2));
  manifest({ status: 'starting' });
  let stopping = false;
  let deadline: NodeJS.Timeout | undefined;
  let stopReason = '';
  const stop = (reason = 'safety_stop') => {
    if (stopping) return;
    stopping = true;
    stopReason = reason;
    child.stdin?.write('q\n');
    deadline = setTimeout(() => child.kill(), 15000);
  };
  child.stdin?.on('error', () => {});
  const signalStop = () => stop('process_signal');
  process.on('SIGINT', signalStop);
  process.on('SIGTERM', signalStop);
  const writeHealth = () => {
    const segments = fs.readdirSync(output).filter(name => /^segment-\d{6}\.mkv$/.test(name));
    const bytes = segments.reduce((total, name) => total + fs.statSync(path.join(output, name)).size, 0);
    const elapsed = (performance.now() - startedMono) / 1000;
    if (bytes > previousBytes) lastGrowth = elapsed;
    previousBytes = bytes;
    let alive = false;
    try { if (child.pid && child.exitCode === null && !child.killed) { process.kill(child.pid, 0); alive = true; } } catch {}
    const disk = fs.statfsSync(output);
    const health: Health = { observed_at: new Date().toISOString(), elapsed_seconds: elapsed,
      recorder_pid: child.pid ?? null, process_alive: alive, total_bytes: bytes,
      last_growth_elapsed_seconds: lastGrowth, free_bytes: disk.bavail * disk.bsize,
      segment_count: segments.length, rectangle };
    fs.writeFileSync(path.join(output, 'health.json'), JSON.stringify(health));
    fs.appendFileSync(path.join(output, 'health.jsonl'), JSON.stringify(health) + '\n');
  };
  try { writeHealth(); } catch (error) { fs.appendFileSync(path.join(output, 'health-errors.log'), String(error) + '\n'); stop(); }
  let rejectedStopFingerprint = '';
  const poll = setInterval(() => {
    try { writeHealth(); } catch (error) { fs.appendFileSync(path.join(output, 'health-errors.log'), String(error) + '\n'); stop(); }
    const stopFile = path.join(output, 'STOP');
    if (!stopping && fs.existsSync(stopFile)) {
      const decision = stopPolicy ? controllerStopAllowed(stopPolicy, startedAt) : {allowed: true, reason: 'legacy_stop_file'};
      if (decision.allowed) stop(decision.reason);
      else {
        const fingerprint = `${fs.statSync(stopFile, {throwIfNoEntry: false})?.mtimeMs ?? 0}:${decision.reason}`;
        if (fingerprint !== rejectedStopFingerprint) {
          fs.appendFileSync(path.join(output, 'rejected-stop-requests.jsonl'), JSON.stringify({
            observed_at: new Date().toISOString(), elapsed_seconds: (performance.now() - startedMono) / 1000,
            reason: decision.reason, action: 'capture_continues',
          }) + '\n');
          rejectedStopFingerprint = fingerprint;
        }
      }
    }
    if (!stopping && fs.existsSync(path.join(output, 'segment-000000.mkv')) &&
        fs.statSync(path.join(output, 'segment-000000.mkv')).size > 0) {
      manifest({ status: 'recording', elapsed_seconds: (performance.now() - startedMono) / 1000 });
    }
  }, 1000);
  const result = await completion;
  clearInterval(poll);
  if (deadline) clearTimeout(deadline);
  process.off('SIGINT', signalStop);
  process.off('SIGTERM', signalStop);
  fs.closeSync(log);
  const files = fs.readdirSync(output).filter(name => /^segment-\d{6}\.mkv$/.test(name)).map(name => {
    const bytes = fs.readFileSync(path.join(output, name));
    return { path: name, byte_size: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
  });
  const ok = stopping && result.code === 0 && files.length > 0 && files.every(file => file.byte_size > 0);
  manifest({ status: ok ? 'stopped_pending_probe' : 'failed', ended_at: new Date().toISOString(),
    elapsed_seconds: (performance.now() - startedMono) / 1000, stop_reason: stopReason, ...result, files });
  return ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const positional = process.argv.slice(2);
  const fpsFlags = positional.filter(value => value === "--fps").length;
  if (fpsFlags > 1) throw new Error("--fps may appear only once");
  const fpsIndex = positional.indexOf("--fps");
  const fps = captureFps(fpsIndex < 0 ? undefined : positional[fpsIndex + 1] ?? "");
  if (fpsIndex >= 0) positional.splice(fpsIndex, 2);
  const policyIndex = positional.indexOf('--controller-stop-policy');
  let policyFile: string | undefined;
  if (policyIndex >= 0) {
    policyFile = positional[policyIndex + 1];
    if (!policyFile) throw new Error('--controller-stop-policy requires a file');
    positional.splice(policyIndex, 2);
  }
  const [output, x, y, width, height, ffmpeg] = positional;
  if (!output || [x, y, width, height].some(value => !value || !/^-?\d+$/.test(value)) ||
    Number(width) <= 0 || Number(height) <= 0 || positional.length > 6) throw new Error('Usage: record-session.ts <new-dir> <x> <y> <width> <height> [ffmpeg-executable] [--controller-stop-policy <file>] [--fps 30|60]');
  const stopPolicy = policyFile ? readStopPolicy(policyFile, output) : undefined;
  process.exitCode = await recordSession(output, ['-f', 'gdigrab', '-framerate', String(fps), '-draw_mouse', '1',
    '-offset_x', x, '-offset_y', y, '-video_size', `${width}x${height}`, '-i', 'desktop'], ffmpeg, stopPolicy, fps);
}
