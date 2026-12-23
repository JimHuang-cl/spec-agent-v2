import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compare, longWaits, runStats, segmentMatches, type AgentMsg, type Row } from '../run-compare.ts';

const T = (min: number) => Date.parse('2026-12-01T00:00:00Z') + min * 60_000;
const msg = (id: string, min: number, context: number, agent?: number): AgentMsg => ({ id, t: T(min), ts: new Date(T(min)).toISOString(), model: 'm', input: 0, cacheWrite: 0, cacheRead: context, output: 100, agent });
const row = (ID: string, Segment: string, min: number, Result = 'Pass', Disposition = ''): Row => ({ ID, Segment, Result, Disposition, at: T(min) });
const points = [0, 2, 4, 6, 8, 10, 12, 40, 42, 44].map(T);   // a 28-minute gap between the two segments is idle

test('time and usage go to the case recorded next; idle gaps are not phone time', () => {
  const s = runStats(points, [row('TC-1', 'R1-a', 5), row('TC-2', 'R1-a', 11), row('TC-3', 'R1-b', 44)], [msg('a', 1, 50_000), msg('b', 9, 60_000), msg('c', 41, 70_000)]);
  assert.deepEqual(s.cases.map(c => [c.id, Math.round(c.time / 60_000), c.messages]), [['TC-1', 5, 1], ['TC-2', 6, 1], ['TC-3', 5, 1]]);
  assert.deepEqual(s.segments.map(x => [x.segment, x.cases, x.ctxMin, x.ctxMax]), [['R1-a', 2, 50_000, 60_000], ['R1-b', 1, 70_000, 70_000]]);
  assert.equal(s.source, 'tokens.jsonl');
});

test("an agent's messages stay in its segment, before its first record and after its last", () => {
  const rows = [row('TC-1', 'R1-a', 5), row('TC-2', 'R1-a', 11), row('TC-3', 'R1-b', 44)];
  // agent 0 works segment a and replies at minute 12, after its last record; agent 1 starts at 39 and works b; agent 2 is the wrap-up
  const msgs = [msg('a', 1, 50_000, 0), msg('b', 3, 120_000, 0), msg('c', 12, 130_000, 0), msg('d', 39, 50_000, 1), msg('e', 41, 90_000, 1), msg('f', 50, 80_000, 2)];
  const s = runStats(points, rows, msgs, [{ t: T(1), context: 50_000 }, { t: T(39), context: 50_000 }, { t: T(50), context: 80_000 }], 'segment agents');
  assert.deepEqual(s.cases.map(c => c.messages), [2, 1, 2]);   // c stays with TC-2, not TC-3
  assert.equal(s.after.messages, 1);
  const [a, b] = s.segments;
  assert.deepEqual([a.starts, a.atFirstCommand], [[50_000], [50_000]]);   // the first phone command (minute 2) follows message a
  assert.deepEqual([b.starts, b.atFirstCommand], [[50_000], [50_000]]);   // minute 40 follows message d
});

test('compare: common cases only, the segments asked for, and the results that differ', () => {
  const before = runStats(points, [row('TC-1', 'R2-a', 5), row('TC-2', 'R2-a', 11, 'Fail', 'defect'), row('TC-3', 'R2-b', 44)], []);
  const after = runStats(points, [row('TC-1', 'R3-a', 5), row('TC-2', 'R3-a', 11, 'Pass'), row('TC-3', 'R3-b', 44), row('TC-4', 'R3-b', 44)], []);
  const all = compare(before, after);
  assert.equal(all.pairs.length, 3); assert.deepEqual(all.onlyAfter, ['TC-4']);
  assert.deepEqual(all.differ.map(p => p.a.id), ['TC-2']);
  const a = compare(before, after, { segments: ['a'] });
  assert.deepEqual(a.pairs.map(p => p.a.id), ['TC-1', 'TC-2']); assert.deepEqual(a.before.tally, { Pass: 1, Fail: 1 });
  assert.ok(segmentMatches('R3-a', ['a']) && segmentMatches('R3-a', ['R3-a']) && !segmentMatches('R3-ba', ['a']));
});

test('waiting: a wait of 30 s or more, from the wait command to the next command, for the case recorded next', () => {
  const at = (s: number) => new Date(T(0) + s * 1000).toISOString();
  const log = [`${at(0)} do lbl Generate ;; waitfor Done`, `${at(1)} lbl Generate`, `${at(2)} waitfor Done --timeout 300`, `${at(182)} shot x`, `${at(183)} waitfor Home --timeout 10`, `${at(185)} id a`, `${at(186)} wait 40`, `${at(226)} shot y`].join('\n');
  const waits = longWaits(log);
  assert.deepEqual(waits.map(w => (w.b - w.a) / 1000), [180, 40]);
  const s = runStats([0, 1, 2, 3.03, 3.1, 3.8].map(T), [row('TC-1', 'R1-a', 3.05), row('TC-2', 'R1-a', 3.9)], [], [], 'none', waits);
  assert.deepEqual(s.cases.map(c => c.wait / 1000), [180, 40]); assert.equal(s.segments[0].wait / 1000, 220);
});
