import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zstdCompressSync } from 'node:zlib';
import { codexCalibration, codexLimits, codexMsg, codexMessagesForRun, codexRunMessages, codexShare, parseRollout, rolloutLines, weightOf, type Rollout } from '../lib/codex-usage.ts';

const meta = (id: string, x: Record<string, unknown> = {}) => JSON.stringify({ timestamp: '2026-12-14T08:00:00.000Z', type: 'session_meta', payload: { id, session_id: 'S', cwd: '/repo', source: 'vscode', ...x } });
const use = (id: string, ts: string, input = 1000, cached = 900, output = 10) => JSON.stringify({ timestamp: ts, type: 'token_usage_record', payload: { response_id: id, model: 'gpt-6', usage: { input_tokens: input, cached_input_tokens: cached, cache_write_input_tokens: 0, output_tokens: output, reasoning_output_tokens: 4, total_tokens: input + output } } });
const tool = (input: string) => JSON.stringify({ timestamp: '2026-12-14T08:00:01.000Z', type: 'response_item', payload: { type: 'custom_tool_call', name: 'exec', input } });
const user = (text: string) => JSON.stringify({ timestamp: '2026-12-14T08:00:01.000Z', type: 'response_item', payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text }] } });
const RUN = 'library/pdr/x-feature/android/runs/2026-12-14-r4-full';

test('a usage record becomes a ledger line: cached input leaves input, reasoning stays in output', () => {
  const m = codexMsg(JSON.parse(use('resp_1', '2026-12-14T08:44:43.537Z', 22635, 10624, 101)))!;
  assert.deepEqual({ ...m, t: 0 }, { id: 'resp_1', t: 0, ts: '2026-12-14T08:44:43.537Z', model: 'gpt-6', input: 12011, cacheWrite: 0, cacheRead: 10624, output: 101 });
  assert.equal(weightOf(m), 12011 + 10624 * 0.1 + 101 * 8);
  assert.equal(weightOf({ model: 'claude-opus-5-5', input: 10, cacheWrite: 100, cacheRead: 1000, output: 1 }), 10 + 125 + 100 + 5);   // Claude keeps the Progress page's ratios
});

test('a rollout names runs by its tool calls and what the user typed, not by the instructions the app puts in front', () => {
  const r = parseRollout('/s/rollout-2026-12-14T16-44-38-01a273b9-add1-7283-8e70-bde72ca19bd5.jsonl', [meta('T1', { parent_thread_id: 'T0', source: { subagent: { thread_spawn: { parent_thread_id: 'T0' } } } }),
    user(`# AGENTS.md instructions for /repo\nsee ${RUN}`), user('look at ebugs/2026-12-14-r3 and 2026-12-11-r2-full'), tool(`cat ${RUN}/briefs/R4-a.md`), tool('node scripts/device-android.ts "+r+" shot a'), use('a', '2026-12-14T08:01:00.000Z')].join('\n'))!;
  assert.equal(r.kind, 'spawned'); assert.equal(r.parent, 'T0'); assert.equal(r.acts, true); assert.equal(r.fileId, '01a273b9-add1-7283-8e70-bde72ca19bd5'); assert.equal(r.msgs.length, 1);
  assert.deepEqual(r.named.map(n => `${n.by} ${n.feature} ${n.run}`), ['user  2026-12-14-r3', 'user  2026-12-11-r2-full', 'tool pdr/x-feature 2026-12-14-r4-full']);
});

test('workers are whole for the first run folder they name when they worked on a run; reviewers follow their thread; readers count for nothing', () => {
  const R = (x: Partial<Rollout> & { id: string }): Rollout => ({ file: `/s/${x.id}.jsonl`, fileId: x.id, session: 'S', parent: '', kind: 'root', cwd: '/repo', msgs: [], named: [], acts: false, limits: [], ...x });
  const m = (id: string) => ({ id, t: Date.parse('2026-12-14T09:00:00Z'), ts: '2026-12-14T09:00:00.000Z', model: 'gpt-6', input: 1, cacheWrite: 0, cacheRead: 0, output: 1 });
  const named = (run: string, by: 'tool' | 'user' = 'tool', feature = 'pdr/x-feature') => ({ feature, run, by });
  const all = [
    R({ id: 'root', msgs: [m('root1')] }),                                                                     // names nothing itself: counts through its workers
    R({ id: 'w1', kind: 'spawned', parent: 'root', acts: true, msgs: [m('w1a')], named: [named('2026-12-14-r3', 'tool', ''), named('2026-12-14-r4-full'), named('2026-12-14-r3-full')] }),
    R({ id: 'g1', kind: 'guardian', parent: 'w1', msgs: [m('g1a')], named: [named('2026-12-14-r3-full', 'user')] }),
    R({ id: 'k1', kind: 'spawned', parent: 'w1', msgs: [m('k1a')], named: [named('2026-12-14-r4-full')] }),         // the worker's own helper, same run
    R({ id: 'reader', kind: 'spawned', parent: 'root', msgs: [m('rd')], named: [named('2026-12-14-r3-full')] }),    // only read a run
    R({ id: 'other', kind: 'spawned', parent: 'root', acts: true, msgs: [m('ot')], named: [named('2026-12-14-r4-full', 'tool', 'pdr/other')] }),
  ];
  const byFile = new Map(all.map(r => [r.file, r]));
  const got = codexRunMessages(all.map(r => r.file), new Set(['2026-12-14-r4-full', '2026-12-14-r3-full']), 'pdr/x-feature', f => byFile.get(f) ?? null);
  assert.deepEqual([...got.keys()], ['2026-12-14-r4-full']);
  assert.deepEqual(got.get('2026-12-14-r4-full')!.map(x => `${x.id}${x.whole ? ' whole' : ''}`).sort(), ['g1a whole', 'k1a whole', 'root1', 'w1a whole']);
});

const T = (h: number) => Date.parse('2026-12-14T00:00:00Z') + h * 3_600_000, reset = T(24 * 5) / 1000;
const count = (h: number, pct: number, resetsAt = reset) => JSON.stringify({ timestamp: new Date(T(h)).toISOString(), type: 'event_msg', payload: { type: 'token_count', info: {}, rate_limits: { plan_type: 'biz', primary: { used_percent: pct, window_minutes: 10080, resets_at: resetsAt }, secondary: null } } });
const u = (id: string, h: number, model: string | null = 'gpt-6', input = 1_000_000) => JSON.stringify({ timestamp: new Date(T(h)).toISOString(), type: 'token_usage_record', payload: { response_id: id, ...(model ? { model } : {}), usage: { input_tokens: input, cached_input_tokens: 0, cache_write_input_tokens: 0, output_tokens: 0 } } });
const meta2 = JSON.stringify({ type: 'session_meta', payload: { id: 'T', session_id: 'S', cwd: '/elsewhere', source: 'vscode' } });

test('a usage record with no model takes its turn\'s model, and is never weighed as Claude\'s', () => {
  const turn = (model: string) => JSON.stringify({ timestamp: new Date(T(0)).toISOString(), type: 'turn_context', payload: { turn_id: 't', model } });
  const r = parseRollout('/s/a.jsonl', [meta2, u('a', 1, null), turn('gpt-6.2'), u('b', 2, null), turn('gpt-6.3'), u('c', 3, null), u('d', 4, 'gpt-7')].join('\n'))!;
  assert.deepEqual(r.msgs.map(m => m.model), ['codex-unknown', 'gpt-6.2', 'gpt-6.3', 'gpt-7']);
  assert.equal(weightOf({ model: 'codex-unknown', input: 0, cacheWrite: 0, cacheRead: 0, output: 1 }), 8);
});

test('the plan % of a run with no interval of its model: the account readings, and the window\'s own rise from one rise to another', () => {
  // 1 % at hour 1, the same reading again (not kept), 3 % at hour 5 with a reset time 1 s off, 5 % at hour 9
  const r = parseRollout('/s/a.jsonl', [meta2, count(1, 1), u('a', 2), count(2, 1), u('b', 4), count(5, 3, reset + 1), u('c', 6), u('d', 8), count(9, 5)].join('\n'))!;
  assert.deepEqual(r.limits.map(l => l.pct), [1, 3, 5]);
  assert.deepEqual(codexCalibration(['/s/a.jsonl'], () => r), []);   // both rises are of two points: not watched
  const run = r.msgs.filter(m => m.id === 'c' || m.id === 'd'), lim = codexLimits(run, ['/s/a.jsonl'], () => r);
  assert.equal(lim.windows.length, 1);
  const w = lim.windows[0];
  // the basis starts at a rise (3 %), never at the window's first reading (1 %, somewhere between 1 and 2)
  assert.deepEqual([w.run.pctFrom, w.run.pctTo, w.basis.kind, w.basis.pctFrom, w.basis.pctTo, w.basis.weighted, w.plan], [3, 3, 'window', 3, 5, 2_000_000, 'biz']);
  assert.equal(w.rate, 2 / 2_000_000);
  assert.deepEqual(codexShare(lim, run[0]), { h5: null, week: 1 });   // 1M weighted × 1 % per million
  assert.deepEqual(codexShare(lim, { ...run[0], t: T(24 * 6) }), { h5: null, week: null });   // after the window reset
});

test('a model\'s rate: the upper quartile of its one-point intervals, the reviewer left out, one model never by another\'s', () => {
  // gpt-6: one point per 2M, 2M, 0.5M (someone else used the account) and 2M (+ 3M of the reviewer); gpt-7: one point per 4M
  const r = parseRollout('/s/a.jsonl', [meta2, count(0, 0), u('p', 0.5), count(1, 1),
    u('a', 2, 'gpt-6', 2_000_000), count(2, 2), u('b', 3, 'gpt-6', 2_000_000), count(3, 3), u('c', 4, 'gpt-6', 500_000), count(4, 4),
    u('d', 4.5, 'gpt-6', 2_000_000), u('g', 4.5, 'codex-auto-review', 3_000_000), count(5, 5), u('e', 6, 'gpt-7', 4_000_000), count(6, 6),
    u('f', 7, 'gpt-6', 100_000), count(7, 9), u('h', 8, 'gpt-6', 3_000_000)].join('\n'))!;
  const cal = codexCalibration(['/s/a.jsonl'], () => r);
  assert.deepEqual(cal.map(c => [c.model, c.ticks, c.perPoint, c.median]), [['gpt-6', 4, 2_000_000, 2_000_000], ['gpt-7', 1, 4_000_000, 4_000_000]]);   // 0 → 1 is no full point; 6 → 9 was not watched
  const run = r.msgs.filter(m => ['d', 'g', 'e', 'h'].includes(m.id)), lim = codexLimits(run, ['/s/a.jsonl'], () => r), w = lim.windows[0];
  assert.deepEqual([w.basis.kind, w.basis.model, w.basis.ticks, w.rate, w.run.pctFrom, w.run.pctTo], ['model', 'gpt-6', 4, 1 / 2_000_000, 4, 9]);
  assert.deepEqual(run.map(m => codexShare(lim, m).week), [1, 0, 1, 1.5]);   // d by gpt-6's rate, the reviewer nothing, e by gpt-7's, h after the last rise
});

test('a run after the last rise of its window still has the window; a window the plan replaced is not the run\'s', () => {
  const later = reset + 86_400;
  const r = parseRollout('/s/a.jsonl', [meta2, count(1, 1), u('a', 2), count(2, 2), u('b', 3), count(3, 3), count(4, 1, later), u('c', 5), count(5, 2, later), u('d', 6), count(6, 3, later), u('e', 7), u('f', 8)].join('\n'))!;
  const lim = codexLimits(r.msgs.filter(m => m.id === 'e' || m.id === 'f'), ['/s/a.jsonl'], () => r);
  assert.deepEqual(lim.windows.map(w => [w.resetsAt, w.run.pctFrom, w.run.pctTo, w.basis.ticks]), [[later, 3, 3, 2]]);
});

test('reusing a discarded run path excludes earlier worker responses only with an explicit start', t => {
  const dir = mkdtempSync(join(tmpdir(), 'codex-reused-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const run = RUN.split('/').at(-1)!, folder = join(dir, run), file = join(dir, 'worker.jsonl');
  mkdirSync(folder);
  writeFileSync(file, [meta('W', { parent_thread_id: 'P', source: { subagent: { thread_spawn: { parent_thread_id: 'P' } } } }),
    tool(`node scripts/device-android.ts ${RUN} restart`), use('old', '2026-12-14T08:00:00Z'), use('new', '2026-12-14T09:00:00Z')].join('\n'));
  const ids = () => codexMessagesForRun(folder, new Set([run]), 'pdr/x-feature', [file]).map(m => m.id);
  assert.deepEqual(ids(), ['old', 'new']);
  writeFileSync(join(folder, 'codex-start.txt'), '2026-12-14T09:00:00Z');
  assert.deepEqual(ids(), ['new']);
});

test('a compressed rollout (.jsonl.zst) reads as the plain one does', () => {
  const dir = mkdtempSync(join(tmpdir(), 'codex-zst-')), id = '01a1fd60-cd5b-7e20-8ca0-6adc1390e00d';
  try {
    const text = [meta('T9'), use('resp_z1', '2026-11-21T09:12:28.652Z'), '', use('resp_z2', '2026-11-21T09:13:00.000Z')].join('\n') + '\n';
    const plain = join(dir, `rollout-2026-11-21T17-12-22-${id}.jsonl`), packed = plain + '.zst';
    writeFileSync(plain, text); writeFileSync(packed, zstdCompressSync(Buffer.from(text)));
    assert.deepEqual([...rolloutLines(packed)], [...rolloutLines(plain)]);
    const a = parseRollout(plain, rolloutLines(plain))!, b = parseRollout(packed, rolloutLines(packed))!;
    assert.equal(b.fileId, id); assert.deepEqual(b.msgs.map(m => m.id), ['resp_z1', 'resp_z2']);
    assert.deepEqual({ ...b, file: '' }, { ...a, file: '' });
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
