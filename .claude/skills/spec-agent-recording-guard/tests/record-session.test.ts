import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { recordingArgs, recordSession, resolveRecordingExecutable } from '../scripts/record-session.ts';
import { createHash } from 'node:crypto';

test('continuous segment capture preserves boundary keyframes and never wraps', () => {
  const args = recordingArgs(['-f', 'gdigrab', '-i', 'desktop'], 'recordings');
  const value = (key: string) => args[args.indexOf(key) + 1];
  assert.equal(value('-segment_time'), '300');
  assert.equal(value('-force_key_frames'), 'expr:gte(t,n_forced*300)');
  assert.equal(value('-segment_format'), 'matroska');
  assert.equal(value('-r'), '30');
  assert.equal(value('-segment_format_options'), 'cluster_time_limit=1000:flush_packets=1');
  assert.ok(args.includes('-n'));
  assert.ok(!args.includes('-segment_wrap'));
});

test('local runtime resolves pinned tools and rejects changed binary bytes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-runtime-'));
  try {
    const ffmpeg = path.join(dir, 'ffmpeg.exe'), ffprobe = path.join(dir, 'ffprobe.exe');
    fs.writeFileSync(ffmpeg, 'fixture-encoder'); fs.writeFileSync(ffprobe, 'fixture-probe');
    const digest = (file: string) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    const manifest = path.join(dir, 'runtime.json');
    fs.writeFileSync(manifest, JSON.stringify({schema_version:'spec_agent_ffmpeg_runtime/v1',ffmpeg,ffprobe,ffmpeg_sha256:digest(ffmpeg),ffprobe_sha256:digest(ffprobe)}));
    assert.equal(resolveRecordingExecutable(manifest), ffmpeg);
    fs.writeFileSync(ffprobe, 'changed');
    assert.throws(() => resolveRecordingExecutable(manifest), /ffprobe hash mismatch/);
  } finally { fs.rmSync(dir, {recursive:true}); }
});

test('existing recording cannot be overwritten', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-recording-'));
  try {
    fs.writeFileSync(path.join(dir, 'retained.mkv'), 'original');
    await assert.rejects(recordSession(dir, [], 'never-execute'), /new and empty/);
    assert.equal(fs.readFileSync(path.join(dir, 'retained.mkv'), 'utf8'), 'original');
  } finally { fs.rmSync(dir, { recursive: true }); }
});

test('missing recorder produces terminal failed manifest, not recording success', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-recording-'));
  try {
    assert.equal(await recordSession(dir, [], path.join(dir, 'missing-ffmpeg')), 1);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
    assert.equal(manifest.status, 'failed');
    assert.deepEqual(manifest.files, []);
    assert.ok(manifest.error);
  } finally { fs.rmSync(dir, { recursive: true }); }
});
