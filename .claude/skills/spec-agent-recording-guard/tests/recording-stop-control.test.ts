import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { controllerStopAllowed, readStopPolicy, validateStopPolicy, type ControllerStopPolicy } from '../scripts/recording-stop-control.ts';
import { recordSession, resolveRecordingExecutable } from '../scripts/record-session.ts';

function fixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-stop-control-'));
  const policy: ControllerStopPolicy = {schema_version: 'spec_agent_recording_stop_policy/v1',
    run_id: 'offline-test-not-product-evidence', recording_dir: path.join(dir, 'recording'), permit_path: path.join(dir, 'permit.json')};
  const policyFile = path.join(dir, 'policy.json');
  fs.writeFileSync(policyFile, JSON.stringify(policy));
  const permit = (startedAt: string, extra: object = {}) => fs.writeFileSync(policy.permit_path, JSON.stringify({
    schema_version: 'spec_agent_recording_stop_permit/v1', authorized_by: 'controller', run_id: policy.run_id,
    recording_dir: policy.recording_dir, started_at: startedAt, authorized_at: new Date().toISOString(),
    reason: 'journey_complete', decision_ref: 'offline-test-decision', ...extra,
  }));
  const cleanup = () => {
    assert.equal(path.dirname(path.resolve(dir)), path.resolve(os.tmpdir()));
    assert.ok(path.basename(dir).startsWith('spec-stop-control-'));
    fs.rmSync(dir, {recursive: true});
  };
  return {dir, policy, policyFile, permit, cleanup};
}

test('normal STOP requires a fresh controller decision bound to this recording and start', () => {
  const f = fixture(), start = '2026-10-29T08:00:00.000Z';
  try {
    assert.deepEqual(readStopPolicy(f.policyFile, f.policy.recording_dir), f.policy);
    assert.equal(controllerStopAllowed(f.policy, start).allowed, false);
    f.permit(start); assert.equal(controllerStopAllowed(f.policy, start).allowed, true);
    for (const wrong of [{run_id: 'other'}, {recording_dir: path.join(f.dir, 'old')},
      {started_at: '2026-10-29T07:00:00.000Z'}, {authorized_at: '2026-10-29T07:00:00.000Z'},
      {reason: 'setup_finished'}, {authorized_by: 'worker'}, {decision_ref: ''}]) {
      f.permit(start, wrong); assert.equal(controllerStopAllowed(f.policy, start).allowed, false);
    }
    fs.writeFileSync(f.policy.permit_path, '{');
    assert.equal(controllerStopAllowed(f.policy, start).allowed, false);
  } finally { f.cleanup(); }
});

test('invalid policy fails before starting capture; documented shape remains bound', async () => {
  const f = fixture();
  try {
    assert.throws(() => readStopPolicy(f.policyFile, path.join(f.dir, 'other')), /bound/);
    const wrong = {...f.policy, permit_path: path.join(f.policy.recording_dir, 'permit.json')};
    fs.writeFileSync(f.policyFile, JSON.stringify(wrong));
    assert.throws(() => readStopPolicy(f.policyFile, f.policy.recording_dir), /outside/);
    await assert.rejects(recordSession(f.policy.recording_dir, [], 'never-execute', wrong), /outside/);
    assert.equal(fs.existsSync(f.policy.recording_dir), false);
  } finally { f.cleanup(); }
});

test('documented opt-in JSON examples parse and form a valid bound decision', () => {
  const text = fs.readFileSync(new URL('../references/recording-and-incidents.md', import.meta.url), 'utf8');
  const examples = [...text.matchAll(/```json\r?\n([\s\S]*?)\r?\n```/g)].map(match => JSON.parse(match[1]));
  const policy = examples.find(value => value.schema_version === 'spec_agent_recording_stop_policy/v1');
  const permit = examples.find(value => value.schema_version === 'spec_agent_recording_stop_permit/v1');
  assert.ok(policy && permit);
  assert.deepEqual(validateStopPolicy(policy, policy.recording_dir), policy);
  const f = fixture();
  try {
    fs.writeFileSync(f.policy.permit_path, JSON.stringify(permit));
    assert.equal(controllerStopAllowed({...policy, permit_path: f.policy.permit_path}, permit.started_at).allowed, true);
  } finally { f.cleanup(); }
});

async function waitFor(check: () => boolean, timeout = 8000) {
  const end = performance.now() + timeout;
  while (!check()) {
    if (performance.now() >= end) throw new Error('offline recorder condition timed out');
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

test('real offline FFmpeg keeps encoding after premature STOP and stops only on controller permit', async t => {
  const ffmpeg = resolveRecordingExecutable();
  if (!path.isAbsolute(ffmpeg) || !fs.existsSync(ffmpeg)) return t.skip('no pinned local FFmpeg for offline lavfi integration');
  const f = fixture();
  let completion: Promise<number> | undefined;
  let start = '';
  try {
    // Generated black frames only: no desktop capture, PDR, UI or product quota.
    completion = recordSession(f.policy.recording_dir,
      ['-re', '-f', 'lavfi', '-i', 'color=c=black:s=160x90:r=30'], ffmpeg, f.policy);
    const manifest = () => JSON.parse(fs.readFileSync(path.join(f.policy.recording_dir, 'manifest.json'), 'utf8'));
    await waitFor(() => manifest().status === 'recording');
    start = manifest().started_at;
    fs.writeFileSync(path.join(f.policy.recording_dir, 'STOP'), '');
    await waitFor(() => fs.existsSync(path.join(f.policy.recording_dir, 'rejected-stop-requests.jsonl')));
    assert.equal(manifest().status, 'recording');
    assert.equal(fs.existsSync(path.join(f.policy.recording_dir, 'segments.csv')), true);
    f.permit(start);
    assert.equal(await completion, 0);
    const result = manifest();
    assert.equal(result.status, 'stopped_pending_probe');
    assert.equal(result.stop_reason, 'journey_complete');
    assert.ok(result.files.length > 0);
    assert.ok(result.files.every((file: {byte_size: number}) => file.byte_size > 0));
    const rejected = fs.readFileSync(path.join(f.policy.recording_dir, 'rejected-stop-requests.jsonl'), 'utf8').trim().split('\n').map(line => JSON.parse(line));
    assert.equal(rejected[0].action, 'capture_continues');
  } finally {
    if (completion) {
      if (!start) start = JSON.parse(fs.readFileSync(path.join(f.policy.recording_dir, 'manifest.json'), 'utf8')).started_at;
      f.permit(start, {reason: 'safety_stop'});
      fs.writeFileSync(path.join(f.policy.recording_dir, 'STOP'), '');
      await completion;
    }
    f.cleanup();
  }
});

test('legacy callers still stop on STOP without a controller policy', async t => {
  const ffmpeg = resolveRecordingExecutable();
  if (!path.isAbsolute(ffmpeg) || !fs.existsSync(ffmpeg)) return t.skip('no pinned local FFmpeg');
  const f = fixture();
  const done = recordSession(f.policy.recording_dir, ['-re', '-f', 'lavfi', '-i', 'color=c=black:s=160x90:r=30'], ffmpeg);
  try {
    await waitFor(() => {
      const file = path.join(f.policy.recording_dir, 'manifest.json');
      return fs.existsSync(file) && JSON.parse(fs.readFileSync(file, 'utf8')).status === 'recording';
    });
  } finally {
    fs.writeFileSync(path.join(f.policy.recording_dir, 'STOP'), '');
    assert.equal(await done, 0);
    f.cleanup();
  }
});

test('an emergency supervisor signal still stops owned capture without a normal-stop permit', async t => {
  const ffmpeg = resolveRecordingExecutable();
  if (!path.isAbsolute(ffmpeg) || !fs.existsSync(ffmpeg)) return t.skip('no pinned local FFmpeg');
  const f = fixture();
  const done = recordSession(f.policy.recording_dir, ['-re', '-f', 'lavfi', '-i', 'color=c=black:s=160x90:r=30'], ffmpeg, f.policy);
  try {
    await waitFor(() => JSON.parse(fs.readFileSync(path.join(f.policy.recording_dir, 'manifest.json'), 'utf8')).status === 'recording');
  } finally {
    process.emit('SIGTERM');
    assert.equal(await done, 0);
    assert.equal(JSON.parse(fs.readFileSync(path.join(f.policy.recording_dir, 'manifest.json'), 'utf8')).stop_reason, 'process_signal');
    f.cleanup();
  }
});
