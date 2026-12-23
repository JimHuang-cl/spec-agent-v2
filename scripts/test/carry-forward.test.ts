import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { batchLinks, carriedRecord, decide, lastRun, notFixed, previousResults, reportStep, type Link, type Prev } from '../lib/carry-forward.ts';

test('reportStep: rows outside brackets failed, rows inside are blocked behind them', () => {
  assert.deepEqual(reportStep('TC-018 (TC-019, TC-020, TC-129 Blocked behind it)'), { fail: ['TC-018'], blocked: ['TC-019', 'TC-020', 'TC-129'] });
  assert.deepEqual(reportStep('TC-001, TC-086'), { fail: ['TC-001', 'TC-086'], blocked: [] });
});

test('batchLinks reads the drafts with the filed codes, and dedupe.txt lines; comment lines and unfiled entries give nothing', () => {
  const d = mkdtempSync(join(tmpdir(), 'batch-'));
  writeFileSync(join(d, 'filed_bugcodes.json'), JSON.stringify({ meta: {}, bugs: [{ bugcode: 'DRA262612P0082', iss: 'ISS-X-03' }] }));
  writeFileSync(join(d, '20261204_eBug_drafts_X_1.0.md'), '## 3. ISS-X-03 — Title  ·  Class: Functional\n\n**Report step:** TC-018 (TC-019 Blocked behind it)  ·  **Reproduce:** 2/2\n\n## 4. ISS-X-04 — Not filed\n\n**Report step:** TC-050  ·  **Reproduce:** 1/1\n');
  writeFileSync(join(d, 'dedupe.txt'), '# note\nDRA262612P0091\tPreview frame (NeedCodeReview)\tTC-016, TC-070\n# DRA262612P0084\tRuled NAB\tTC-042\n');
  const l = batchLinks(d, 'ebugs/b');
  assert.deepEqual([...l.keys()].sort(), ['TC-016', 'TC-018', 'TC-019', 'TC-070']);
  assert.deepEqual(l.get('TC-019'), [{ code: 'DRA262612P0082', role: 'blocked', from: 'ebugs/b' }]);
});

const row = (ID: string, Result: string, Disposition = '', extra: Record<string, string> = {}) => ({ ID, Result, Disposition, Action: 'tap', 'Expected Result': 'opens', Actual: 'seen', 'Recorded At': '2026-12-01T00:00:00Z', ...extra });
const prevOf = (rows: Record<string, string>[], run = 'r1'): Map<string, Prev> => new Map(rows.map(r => [r.ID, { row: r, run }]));
const link = (code: string): Link[] => [{ code, role: 'fail', from: 'b' }];

test('decide carries only a defect failure with an unchanged row and every linked eBug not fixed', () => {
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map(id => row(id, 'Not run')).concat([row('Z', 'Blocked', 'test-data')]);
  rows[4].Action = 'tap twice';
  const prev = prevOf([row('A', 'Fail', 'defect'), row('B', 'Pass'), row('C', 'Fail', 'question'), row('D', 'Fail', 'defect'), row('E', 'Fail', 'defect'), row('F', 'Blocked', 'defect'), row('G', 'Fail', 'defect'), row('Z', 'Fail', 'defect')]);
  const links = new Map<string, Link[]>([['A', link('P1')], ['C', link('P1')], ['E', link('P1')], ['F', [...link('P1'), ...link('P2')]], ['G', link('P3')], ['Z', link('P1')]]);
  const status = (c: string) => ({ P1: 'Assigned', P2: 'Verifying' } as Record<string, string>)[c];
  const d = Object.fromEntries(decide(rows, prev, links, status).map(x => [x.id, x]));
  assert.equal(d.A.carry, true);
  assert.match(d.B.why, /Pass/); assert.match(d.C.why, /question/); assert.match(d.D.why, /no eBug/); assert.match(d.E.why, /row changed/);
  assert.match(d.F.why, /P2 is Verifying/);   // one of its two tickets moved on
  assert.match(d.G.why, /P3 is not read/);    // a status eCL did not give is never taken as open
  assert.match(d.H.why, /no earlier record/);
  assert.equal(d.Z, undefined);               // already recorded in this run
  assert.ok(notFixed(' NewCreated ') && !notFixed('TRCreated') && !notFixed('NAB') && !notFixed(undefined));
});

test('a carried record keeps its result and names the run it was last really run in', () => {
  const p = prevOf([row('A', 'Blocked', 'defect', { Actual: 'Blocked behind TC-1' })], 'r2');
  const [d] = decide([row('A', 'Not run')], p, new Map([['A', link('P1')]]), () => 'Assigned');
  const rec = carriedRecord(d, () => 'Assigned', '2026-12-14');
  assert.equal(rec.Result, 'Blocked'); assert.equal(rec.Carried, 'P1 · last run in r2');
  assert.match(rec.Actual, /^Known failure, not run on this build: P1 \(Assigned\) still open, read 2026-12-14; last run in r2\. Seen then: Blocked behind TC-1$/);
  // carried a second time, from the carried record in r3: still r2, and the text is not nested
  const again = { row: { ...row('A', 'Blocked', 'defect'), ...rec }, run: 'r3' };
  assert.equal(lastRun(again), 'r2');
  const rec2 = carriedRecord({ ...d, prev: again }, () => 'Assigned', '2026-12-20');
  assert.equal(rec2.Actual.match(/Known failure/g)!.length, 1); assert.match(rec2.Actual, /last run in r2\. Seen then: Blocked behind TC-1$/);
});

test('previousResults takes the latest record of a case in any earlier run folder', () => {
  const runs = mkdtempSync(join(tmpdir(), 'runs-'));
  const write = (run: string, lines: string[]) => { mkdirSync(join(runs, run)); writeFileSync(join(runs, run, 'results.csv'), ['ID,Result,Disposition,Recorded At', ...lines].join('\n')); };
  write('2026-12-01-r1', ['A,Fail,defect,2026-12-01T01:00:00Z', 'B,Fail,defect,2026-12-01T01:00:00Z', 'C,Not run,,']);
  write('2026-12-02-recheck', ['A,Pass,,2026-12-02T01:00:00Z']);
  write('_debug', ['B,Pass,,2026-12-03T01:00:00Z']);
  write('2026-12-05-r2', ['A,Fail,defect,2026-12-05T01:00:00Z']);
  const p = previousResults(runs, '2026-12-05-r2');
  assert.equal(p.get('A')!.row.Result, 'Pass'); assert.equal(p.get('A')!.run, '2026-12-02-recheck');   // the recheck passed it
  assert.equal(p.get('B')!.row.Result, 'Fail'); assert.ok(!p.has('C'));
  assert.equal(previousResults(runs, 'x', Date.parse('2026-12-02T00:00:00Z')).get('A')!.row.Result, 'Fail');
});
