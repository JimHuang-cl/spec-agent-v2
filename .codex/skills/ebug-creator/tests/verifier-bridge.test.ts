import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {prepareSourceBundle, verifySourceBundle} from '../scripts/source-bundle.ts';
import {zipMembers} from '../scripts/archive.ts';
import {sha256, type Reproduction} from '../scripts/batch.ts';

// Explicit opt-in keeps ordinary Creator use independent of Python/Verifier.
const verifier = process.env.PDR_VERIFIER_ROOT;
for (const scenario of ['intact', 'relocated', 'remote-drift', 'changed-media', 'cleanup', 'wrong-bug']) {
 test('Creator Source ZIP -> Verifier CLI: ' + scenario, {skip: !verifier && 'Set PDR_VERIFIER_ROOT for paired integration acceptance'}, t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'creator-verifier-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.writeFileSync(path.join(root, 'empty.pds'), '');
  fs.writeFileSync(path.join(root, 'media.bin'), 'synthetic source media');
  const bundle = prepareSourceBundle({policy: 'source-zip-v1', id: 'bridge', files: [
   {path: 'empty.pds', member: 'project/empty.pds', sourceRefs: ['synthetic']},
   {path: 'media.bin', member: 'media/media.bin', sourceRefs: ['synthetic']}
  ]}, root, path.join(root, 'source-out'));
  const bytes = fs.readFileSync(bundle.deliveredPath);
  assert.deepEqual(verifySourceBundle(bytes, bundle), []);
  const received = path.join(root, '搬移 空白目錄'); fs.mkdirSync(received);
  for (const [name, content] of zipMembers(bytes)) {
   const file = path.join(received, name); fs.mkdirSync(path.dirname(file), {recursive: true}); fs.writeFileSync(file, content);
  }
  const description = '1. Open saved project\r\n2. Undo\r\nExpected: clip restored';
  const reproduction: Reproduction = {status: 'verified', build: '25.1.1020.0', executable: 'synthetic-only.exe',
   descriptionSha256: sha256(description), sourceRefs: ['synthetic-native'], preconditionSources: ['synthetic-setup'],
   startingState: {kind: 'saved-project', details: 'Synthetic empty project', evidenceRefs: ['synthetic-open'],
    nativeOpenVerified: true, projectFile: 'empty.pds'},
   stepSources: {'1': ['synthetic-open'], '2': ['synthetic-undo']},
   replay: {reproduced: true, result: 'Synthetic historical observation only', evidenceRefs: ['historical-only']},
   requiredFiles: ['empty.pds', 'media.bin'].map(file => ({path: file, sha256: sha256(fs.readFileSync(path.join(root, file)))})), limitations: ['Synthetic only']};
  const issue = {id: 'bridge-issue', description, fullBuild: reproduction.build, reproduction, expectedSourceRefs: ['synthetic-spec']};
  const manifest = {description, ebug: {bugCode: 'VDE261102-9999'}, attachments: bundle.attachments};
  const remote = {bug_code: scenario === 'wrong-bug' ? 'VDE261102-0001' : manifest.ebug.bugCode,
   description: scenario === 'remote-drift' ? description + '\nRemote edit' : description, source_refs: ['synthetic-current-readback']};
  const write = (name: string, value: unknown) => fs.writeFileSync(path.join(root, name), JSON.stringify(value));
  write('manifest.json', manifest); write('batch.json', {schemaVersion: 1, issues: [issue]}); write('remote.json', remote);
  const original = fs.readFileSync(path.join(root, 'manifest.json'));
  const config: Record<string, unknown> = {manifest: 'manifest.json', batch: 'batch.json', issue_id: issue.id, remote_snapshot: 'remote.json'};
  if (scenario === 'relocated') {
   config.path_map = {'empty.pds': '搬移 空白目錄/project/empty.pds', 'media.bin': '搬移 空白目錄/media/media.bin'};
   fs.unlinkSync(path.join(root, 'empty.pds')); fs.unlinkSync(path.join(root, 'media.bin'));
  }
  if (scenario === 'changed-media') fs.writeFileSync(path.join(root, 'media.bin'), 'wrong bytes');
  if (scenario === 'cleanup') {
   // A later attachment-maintenance receipt must not rewrite the published replay/batch.
   write('cleanup-journal.json', {status: 'persisted-readback', retained: bundle.attachments});
   write('manifest.json', {...manifest, cleanupJournal: 'cleanup-journal.json'});
  }
  write('config.json', config);
  const output = path.join(root, 'handoff.json');
  const args = ['-B', path.join(verifier!, 'scripts', 'verification_result.py'), 'handoff', path.join(root, 'config.json'), output];
  const run = spawnSync(process.env.PYTHON || 'python', args, {encoding: 'utf8'});
  if (scenario === 'wrong-bug') {assert.notEqual(run.status, 0); assert.equal(fs.existsSync(output), false); return;}
  assert.equal(run.status, 0, run.stderr);
  const result = JSON.parse(fs.readFileSync(output, 'utf8'));
  assert.equal(result.status, ['remote-drift', 'changed-media'].includes(scenario) ? 'needs_resolution' : 'ready_for_planning');
  assert.deepEqual(result.current_verification, {status: 'NOT RUN', attempts: 0});
  assert.equal(result.historical.description, description);
  assert.deepEqual(result.historical.reproduction, reproduction);
  assert.equal(result.sources.length, 3);
  assert.equal(result.historical.starting_files[0].declared_sha256, sha256(Buffer.alloc(0)));
  if (scenario !== 'cleanup') assert.deepEqual(fs.readFileSync(path.join(root, 'manifest.json')), original);
  const saved = fs.readFileSync(output);
  assert.notEqual(spawnSync(process.env.PYTHON || 'python', args, {encoding: 'utf8'}).status, 0);
  assert.deepEqual(fs.readFileSync(output), saved);
 });
}
