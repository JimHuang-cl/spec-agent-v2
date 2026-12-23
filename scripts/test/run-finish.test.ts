import { PYTHON } from '../lib/python.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeRecords } from '../lib/csv.ts';
import { WRAPUP_STEPS, addObservation, checkObservations, loadObservations, parseObservations, settleObservation, checkPlan, checkResults, checkRun, expectedSteps, firstSentence, loadRun, missingSteps, namedQuestions, namedSteps, planStatus, replayRows, setWrapup, writeBlocks } from '../lib/run-finish.ts';

const COLS = ['ID', 'Phase', 'Segment', 'Needs', 'Section', 'Action', 'Expected Result', 'Result', 'Disposition', 'Actual', 'Evidence', 'Carried', 'Recorded At'];
const row = (ID: string, Result: string, x: Record<string, string> = {}) => ({ ID, Phase: 'R1', Segment: 'R1-a', Needs: '', Section: 'Home', Action: 'tap', 'Expected Result': 'opens', Result, Disposition: '', Actual: Result === 'Not run' ? '' : 'Seen.', Evidence: '', Carried: '', 'Recorded At': Result === 'Not run' ? '' : '2026-12-15T01:00:00.000Z', ...x });

test('steps: a Fail names every step of an Expected Result with two or more steps', () => {
  assert.deepEqual(expectedSteps('Step 1: a\nStep 2: b\nStep 2: c'), [1, 2]);
  assert.deepEqual(expectedSteps('Step 2: a\nStep 2: b'), []);      // several lines of one step are one step
  assert.deepEqual([...namedSteps('Step 1: pass. Steps 3–5 rechecked, Step 7 and 8 by hand')].sort((a, b) => a - b), [1, 3, 4, 5, 7, 8]);
  assert.deepEqual(missingSteps('Step 1: a\nStep 2: b\nStep 3: c', 'No panel. Step 1: pass. Step 3: defect.'), [2]);
});

test('checkResults lists open cases, an empty Actual, a missing disposition and unnamed steps', () => {
  const out = checkResults([row('A', 'Pass'), row('B', 'Not run'), row('C', 'Inconclusive'), row('D', 'Pass', { Actual: ' ' }), row('E', 'Fail'),
    row('F', 'Fail', { Disposition: 'defect', 'Expected Result': 'Step 1: a\nStep 2: b', Actual: 'Wrong. Step 1: pass.' })]).join('\n');
  assert.match(out, /1 case\(s\) Not run: B/); assert.match(out, /Inconclusive: C/); assert.match(out, /D: Pass with an empty Actual/);
  assert.match(out, /E: Fail without a disposition/); assert.match(out, /F: Fail whose Actual does not name Step 2/); assert.doesNotMatch(out, /^A:/m);
});

test('checkPlan: the Status says the phase is complete and the Segments table has every segment done', () => {
  const good = '# Plan\n\n**Status (2026-12-15): R1-a done; phase R1 complete: 2 Pass; wrap-up done.**\n\n## Segments\n| Segment | Cases | Status |\n|---|---|---|\n| R1-a | 2 | done |\n| `R1-b` | 3 | **done** (1 carried) |\n';
  assert.deepEqual(checkPlan(good, ['R1-a', 'R1-b'], 'R1'), []);
  const stale = '# Plan\n\n## Status\nR1-a complete. Next TC-083 (R1-b), 12 remaining overall.\n\n## Log\n- x\n';
  assert.equal(planStatus(stale), 'R1-a complete. Next TC-083 (R1-b), 12 remaining overall.');
  const out = checkPlan(stale, ['R1-a', 'R1-b'], 'R1').join('\n');
  assert.match(out, /does not say the phase is complete/); assert.match(out, /still names work to do \(「Next TC-083」\)/); assert.match(out, /no Segments table/);
  assert.match(checkPlan(good.replace('| 2 | done |', '| 2 | running |'), ['R1-a', 'R1-b', 'R1-c'], 'R1').join('\n'), /R1-a is 「running」, not done[\s\S]*no row for R1-c|no row for R1-c[\s\S]*R1-a is 「running」/);
  assert.deepEqual(checkPlan('## Status\nR1 complete.\n', [], 'R1'), []);   // a run without segments needs no table
});

test('helpers: first sentence of a carried text, Q-id ranges, replay wording', () => {
  assert.equal(firstSentence('Known failure, not run on this build: X (Assigned) still open, read 2026-12-14; last run in r2. Seen then: The tile is wrong. Step 1: pass.'), 'The tile is wrong.');
  assert.deepEqual([...namedQuestions('Determined: Q-1 – Q-3, Q-8; filed: Q-10')].sort((a, b) => a - b), [1, 2, 3, 8, 10]);
  const rr = replayRows({ rows: [row('A', 'Pass', { Actual: 'Replayed from r2. Pass.' }), row('B', 'Pass', { Actual: 'Replay stopped at step 8 (paywall): by hand.' }), row('C', 'Pass'), row('D', 'Pass')], replayLists: new Set(['A', 'C']) });
  assert.deepEqual(rr.map(x => `${x.id} ${x.kind}${x.step ?? ''}`), ['A replayed', 'B stopped8', 'C by-hand']);
});

test('a run is finished only with its plan, its generated tables, its questions settled and its wrap-up steps recorded', () => {
  const table = join(mkdtempSync(join(tmpdir(), 'finish-')), 'android'), dir = join(table, 'runs', '2026-12-15-r1-full');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'results.csv'), writeRecords(COLS, [row('TC-001', 'Pass'), row('TC-002', 'Fail', { Disposition: 'defect', Actual: 'Known failure, not run on this build: DRA262612P0081 (Assigned) still open, read 2026-12-15; last run in r0. Seen then: The tile is wrong.', Carried: 'DRA262612P0081 · last run in r0' }),
    row('TC-003', 'Blocked', { Disposition: 'test-data', Actual: 'No fixture.' })]));
  writeFileSync(join(dir, 'run-state.md'), '# Run state — R1\n\nTable: cases.csv\nPhases: phases.json R1\nStarted: 2026-12-15T01:00:00.000Z\n');
  writeFileSync(join(table, 'requirements.md'), '# R\n\n## Open questions\n- Q-1 first\n- Q-2 second\n');
  writeFileSync(join(table, 'question-status.json'), JSON.stringify({ 'Q-1': { state: 'determined', by: 'R1', at: '2026-12-15', note: 'x' } }));
  const lacks = () => checkRun(dir).missing.flatMap(m => m.items.map(i => `${m.part}: ${i}`)).join('\n');
  assert.match(lacks(), /run plan: no RUN-PLAN/); assert.match(lacks(), /report\.md is missing/); assert.match(lacks(), /Q-2 has no outcome/); assert.match(lacks(), /wrap-up steps not recorded[^\n]*: logs:/);

  writeFileSync(join(table, 'runs', 'RUN-PLAN-20261215-R1.md'), '# Plan\n\nRun folder: `runs/2026-12-15-r1-full/`\n\n**Status: phase R1 complete; wrap-up done.**\n\n| Segment | Cases | Status |\n|---|---|---|\n| R1-a | 3 | done |\n');
  writeFileSync(join(table, 'question-status.json'), JSON.stringify({ 'Q-1': { state: 'determined', by: 'R1', at: '2026-12-15', note: 'x' }, 'Q-2': { state: 'not-reached', by: 'R1', at: '2026-12-15', note: 'TC-003 Blocked' } }));
  for (const s of WRAPUP_STEPS) setWrapup(dir, s.id, s.id === 'ebug-dedupe' ? 'not-done' : 'done', s.id === 'ebug-dedupe' ? 'the dedupe command was refused' : '');
  assert.throws(() => setWrapup(dir, 'coverage', 'not-done', ''), /needs a note/);
  writeFileSync(join(dir, 'report.md'), '# Report\n\nThe narrative.\n');
  assert.match(lacks(), /no generated table for: tally, carried, fails, questions, time, usage, wrapup/);
  assert.match(lacks(), /AI usage: no AI usage is recorded/);
  writeFileSync(join(dir, 'tokens-codex.jsonl'), JSON.stringify({ id: 'resp_1', ts: '2026-12-15T00:59:00.000Z', model: 'gpt-6', input: 1000, cacheWrite: 0, cacheRead: 10000, output: 100 }) + '\n');
  assert.doesNotMatch(lacks(), /AI usage/);
  // an observation needs a category when it is recorded and an outcome by the end
  assert.throws(() => addObservation(dir, { category: 'odd', text: 'x' }), /--as must be one of finding, knowledge, environment, tooling, spec/);
  assert.equal(addObservation(dir, { category: 'finding', text: 'The banner took the tap. More.', cases: 'TC-001', segment: 'R1-a', evidence: ['screenshots/a.png'] }), 'O-1');
  assert.match(lacks(), /observations\.md: 1 observation\(s\) with no outcome[^\n]*: O-1/);
  assert.throws(() => settleObservation(dir, 'O-1', 'ebug', ''), /needs a note/);
  settleObservation(dir, 'O-1', 'ebug', 'ISS-X-01'); settleObservation(dir, 'O-1', 'ticket', 'DRA262612P0081');   // settled again: one Outcome line
  assert.deepEqual(loadObservations(dir), [{ id: 'O-1', category: 'finding', cases: 'TC-001', segment: 'R1-a', text: 'The banner took the tap. More.', outcome: 'ticket', note: 'DRA262612P0081' }]);
  const w = writeBlocks(loadRun(dir)); assert.deepEqual(w.added, ['tally', 'carried', 'fails', 'questions', 'observations', 'time', 'usage', 'wrapup']);
  const rep = readFileSync(join(dir, 'report.md'), 'utf8');
  assert.match(rep, /^# Report\n\nThe narrative\./); assert.match(rep, /\| R1-a \| 3 \| 1 \| 1 \| 1 \| 0 \| 0 \| 1 \|/); assert.match(rep, /\| TC-002 \| Fail \| DRA262612P0081 \(Assigned\) \| 2026-12-15 \| r0 \| The tile is wrong\. \|/);
  assert.match(rep, /\| Q-2 \| not-reached \|/); assert.match(rep, /\| O-1 \| finding \| TC-001 \| R1-a \| ticket: DRA262612P0081 \| The banner took the tap\. \|/);
  assert.match(rep, /\| R1-a \| Codex \| gpt-6 \| 1 \| 0\.00 M \| 0\.00 M \| 0\.01 M \| 0\.00 M \| 0\.00 M \|/); assert.match(rep, /\| ebug-dedupe \| \*\*not done\*\* \| the dedupe command was refused \|/);
  const f = checkRun(dir); assert.deepEqual(f.missing, []); assert.deepEqual(f.notDone, ['ebug-dedupe: the dedupe command was refused']);

  // a result recorded after the tables were written makes them stale; writing again replaces them in place
  writeFileSync(join(dir, 'results.csv'), writeRecords(COLS, [row('TC-001', 'Fail', { Disposition: 'defect', Actual: 'Broken.' }), row('TC-002', 'Pass'), row('TC-003', 'Pass')]));
  assert.match(lacks(), /no longer match the records: tally, fails, carried/);
  const again = writeBlocks(loadRun(dir)); assert.deepEqual(again.removed, ['carried']); assert.deepEqual(checkRun(dir).missing, []);
  assert.equal(readFileSync(join(dir, 'report.md'), 'utf8').match(/<!-- run-tables:/g)!.length, 7);
});

test('observations written by hand are found by id, with no category, and take one when settled', () => {
  const md = '# Observations\n\n- **O-1 (R3-a, TC-005).** Six rows again.\n  Evidence: a.png.\n- O-2 (TC-019): a tester account.\n\n## O-3 · TC-080 · Shared account\nA charge.\n';
  assert.deepEqual(parseObservations(md).map(o => [o.id, o.category, o.outcome]), [['O-1', '', ''], ['O-2', '', ''], ['O-3', '', '']]);
  assert.match(checkObservations(parseObservations(md)).join('\n'), /3 observation\(s\) with no category[^\n]*: O-1, O-2, O-3/);
  const dir = mkdtempSync(join(tmpdir(), 'obs-')); writeFileSync(join(dir, 'observations.md'), md);
  assert.throws(() => settleObservation(dir, 'O-1', 'none', 'CMS content'), /no category: add --as/);
  settleObservation(dir, 'O-1', 'none', 'CMS content', 'environment'); settleObservation(dir, 'O-3', 'knowledge', 'KP-173', 'environment');
  const got = loadObservations(dir);
  assert.deepEqual(got.map(o => [o.id, o.category, o.cases, o.outcome, o.note]), [['O-1', 'environment', '-', 'none', 'CMS content'], ['O-2', '', '', '', ''], ['O-3', 'environment', 'TC-080', 'knowledge', 'KP-173']]);
  assert.match(got[0].text, /Six rows again\. Evidence: a\.png\./); assert.match(got[2].text, /^Shared account\. A charge\.$/);
  assert.equal(addObservation(dir, { category: 'tooling', text: 'A replay stopped.' }), 'O-4');
});

test('the storage step is asked of a run started 2026-12-17 or later, and done is checked against the run folder', () => {
  const table = join(mkdtempSync(join(tmpdir(), 'finish-storage-')), 'android');
  const mk = (name: string) => { const d = join(table, 'runs', name); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'results.csv'), writeRecords(COLS, [row('TC-001', 'Pass')])); return d; };
  const lacks = (d: string, strict = false) => checkRun(d, { strict }).missing.flatMap(m => m.items.map(i => `${m.part}: ${i}`)).join('\n');
  const old = mk('2026-12-16-r1-full'), now = mk('2026-12-17-r2-full');
  assert.doesNotMatch(lacks(old), /storage:/); assert.match(lacks(old, true), /wrap-up steps not recorded[^\n]*: storage:/);
  assert.match(lacks(now), /wrap-up steps not recorded[^\n]*: storage:/);
  const pull = join(now, 'logs', 'R2-a'); mkdirSync(join(pull, 'unzipped'), { recursive: true });
  writeFileSync(join(pull, 'unzipped', 'app.txt'), 'log line\n');
  execFileSync(PYTHON, ['-I', '-m', 'zipfile', '-c', join(pull, 'Logs.zip'), join(pull, 'unzipped', 'app.txt')]);
  setWrapup(now, 'storage', 'done', '');
  assert.match(lacks(now), /wrap-up step storage: recorded done, but 1 log pull\(s\) still hold an unzipped copy/);
  rmSync(join(pull, 'unzipped'), { recursive: true });
  assert.doesNotMatch(lacks(now), /step storage|: storage:/);
});
