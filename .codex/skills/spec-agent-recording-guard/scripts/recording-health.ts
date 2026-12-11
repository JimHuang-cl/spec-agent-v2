import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export type Rectangle = { x: number; y: number; width: number; height: number };
export type Health = {
  observed_at: string; elapsed_seconds: number; recorder_pid: number | null;
  process_alive: boolean; total_bytes: number; last_growth_elapsed_seconds: number;
  free_bytes: number; segment_count: number; rectangle: Rectangle | null;
};

export function healthProblems(health: Health, now: number, target?: Rectangle): string[] {
  const problems: string[] = [];
  if (!Number.isFinite(now) || !Number.isFinite(Date.parse(health.observed_at)) ||
      now - Date.parse(health.observed_at) > 5000 || now < Date.parse(health.observed_at) - 1000) problems.push('stale recorder heartbeat');
  if (!health.process_alive || !Number.isInteger(health.recorder_pid) || Number(health.recorder_pid) <= 0) problems.push('recorder process unavailable');
  if (!Number.isFinite(health.total_bytes) || health.total_bytes <= 0 || !Number.isFinite(health.elapsed_seconds) ||
      !Number.isFinite(health.last_growth_elapsed_seconds) || health.last_growth_elapsed_seconds > health.elapsed_seconds ||
      health.elapsed_seconds - health.last_growth_elapsed_seconds > 5) problems.push('capture is not growing');
  const minimum = Math.max(2 * 1024 ** 3, health.total_bytes / Math.max(health.elapsed_seconds, 1) * 600);
  if (!Number.isFinite(health.free_bytes) || health.free_bytes < minimum) problems.push('insufficient capture disk space');
  const capture = health.rectangle;
  if (target && (!capture || target.x < capture.x || target.y < capture.y ||
      target.x + target.width > capture.x + capture.width || target.y + target.height > capture.y + capture.height)) problems.push('target is outside capture rectangle');
  return problems;
}

export function checkRecordingHealth(directory: string, label: string, target: Rectangle): object {
  const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'manifest.json'), 'utf8'));
  // Use only the last complete append-only record, never a partially written snapshot.
  const journal = fs.readFileSync(path.join(directory, 'health.jsonl'), 'utf8');
  const complete = journal.slice(0, journal.lastIndexOf('\n')).split('\n').at(-1);
  if (!complete) throw new Error('No complete recorder heartbeat');
  const health: Health = JSON.parse(complete);
  const problems = healthProblems(health, Date.now(), target);
  if (manifest.status !== 'recording' || manifest.recorder_pid !== health.recorder_pid) problems.push('recorder manifest is not live or PID differs');
  try { process.kill(Number(health.recorder_pid), 0); } catch { problems.push('independent PID check failed'); }
  const disk = fs.statfsSync(directory);
  const free = disk.bavail * disk.bsize;
  if (free < Math.max(2 * 1024 ** 3, health.total_bytes / Math.max(health.elapsed_seconds, 1) * 600)) problems.push('independent disk check failed');
  const event = { schema_version: 'spec_agent_recording_action_health/v1', label, observed_at: new Date().toISOString(),
    monotonic_ns: process.hrtime.bigint().toString(), recorder_elapsed_seconds: health.elapsed_seconds,
    target_rectangle: target, independent_free_bytes: free, health, problems, healthy: problems.length === 0 };
  fs.appendFileSync(path.join(directory, 'action-health.jsonl'), JSON.stringify(event) + '\n');
  if (problems.length) throw new Error(problems.join('; '));
  return event;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [directory, label, ...geometry] = process.argv.slice(2);
  if (!directory || !label || geometry.length !== 4 || geometry.some(v => !/^-?\d+$/.test(v)) || Number(geometry[2]) <= 0 || Number(geometry[3]) <= 0) {
    throw new Error('Usage: recording-health.ts <recording-dir> <step-label> <fresh-target-x> <y> <width> <height>');
  }
  const [x, y, width, height] = geometry.map(Number);
  console.log(JSON.stringify(checkRecordingHealth(path.resolve(directory), label, {x, y, width, height})));
}
