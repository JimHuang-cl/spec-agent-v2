import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { iosActionEl, iosPageIds, pageMatch, runRecipe } from '../lib/device-common.ts';
import { NO_REPLAY_NEEDS, buildRoute, repeats, routeFile, buildReplay, chooseReplays, flowCases, flowFile, flows, guardOf, type Action, type CaseLog, type Choice } from '../lib/replay.ts';

const T = (s: number) => Date.parse('2026-12-10T00:00:00Z') + s * 1000, iso = (s: number) => new Date(T(s)).toISOString();
const line = (s: number, cmd: string, rest = '') => ({ t: T(s), cmd, rest });
const act = (s: number, cmd: string, args: string[], el?: Action['el'], note?: string): Action => ({ at: iso(s), case: 'TC-1', cmd, args, el, note });

test('a list repeats the commands that succeeded, in order, with guarded presses and the screenshots', () => {
  const log: CaseLog = {
    lines: [line(0, 'do', 'lbl Use ;; …'), line(1, 'lbl', 'Use'), line(2, 'waitfor', 'Allow|Next --timeout 10'), line(13, 'waitfor', 'Next --timeout 10'), line(14, 'shot', 'TC-1-a'), line(15, 'els', 'Next'),
      line(16, 'tap', '540 1886'), line(18, 'wait', '2'), line(19, 'tapif', 'Close'), line(20, 'id', 'missing'), line(22, 'id', 'btn_ok'), line(23, 'run-log', 'set TC-1 Pass')],
    // the first waitfor timed out (an optional step) and `id missing` found nothing: neither was recorded
    actions: [act(1.5, 'lbl', ['Use'], { text: 'Use' }), act(13.5, 'waitfor', ['Next', '--timeout', '10'], { text: 'Next' }), act(16.5, 'tap', ['540', '1886'], { id: 'btn', text: 'Allow all' }),
      act(19.2, 'tapif', ['Close'], undefined, 'not present, nothing tapped'), act(22.4, 'id', ['btn_ok'], { id: 'btn_ok' })],
  };
  const r = buildReplay('TC-1', log);
  assert.ok(r.ok);
  if (r.ok) {
    assert.deepEqual(r.steps, ['lbl Use', 'waitfor Next --timeout 10', 'shot TC-1-replay-1 --settle', 'tap 540 1886 --on "Allow all"', 'wait 2', '?tapif Close', 'id btn_ok', 'shot TC-1-replay-2 --settle']);
    assert.equal(r.presses, 3);
    assert.match(flowFile({ name: 'R2-a-01', segment: 'R2-a', from: 'r1', cases: [{ id: 'TC-1', built: r }] }), /^# Replay flow R2-a-01: TC-1,[\s\S]*\ncase TC-1\nlbl Use\n/);
  }
});

test('no list for what cannot be checked or repeated', () => {
  const one = (lines: CaseLog['lines'], actions: Action[]) => { const r = buildReplay('TC-1', { lines, actions }); return r.ok ? 'ok' : r.why; };
  const press = [line(1, 'lbl', 'Use')], pressed = [act(1.5, 'lbl', ['Use'], { text: 'Use' })];
  assert.match(one([...press, line(2, 'fingerdrag', '1 2 3 4')], [...pressed, act(2.5, 'fingerdrag', ['1', '2', '3', '4'])]), /coordinates/);
  assert.match(one([...press, line(2, 'tap', '5 5')], [...pressed, act(2.5, 'tap', ['5', '5'], undefined, 'no element under the spot')]), /no element recorded/);
  assert.match(one([...press, line(2, 'waitfor', 'Done --timeout 300')], [...pressed, act(200, 'waitfor', ['Done', '--timeout', '300'])]), /generation/);
  assert.match(one([...press, line(2, 'record', 'start')], pressed), /screen recording/);
  assert.match(one([...press, line(2, 'wifi', 'off')], pressed), /Wi-Fi/);
  assert.match(one(press, []), /before actions\.jsonl/);
  assert.match(one([line(1, 'shot', 'x'), line(2, 'expect', 'Home')], [act(2.5, 'expect', ['Home'])]), /no press of its own/);
  assert.match(buildReplay('TC-1', undefined).ok ? '' : (buildReplay('TC-1', undefined) as any).why, /no commands recorded/);
  assert.equal(guardOf({ id: 'a', text: 'x|y', desc: 'Close' }), 'Close'); assert.equal(guardOf({ cls: 'View' }), null);
});

test('chooseReplays: only a row that passed last time, unchanged, whose needs a list can meet', () => {
  const row = (ID: string, Result: string, extra: Record<string, string> = {}) => ({ ID, Result, Action: 'tap', 'Expected Result': 'opens', Needs: '', ...extra });
  const log: CaseLog = { lines: [line(1, 'lbl', 'Use')], actions: [act(1.5, 'lbl', ['Use'], { text: 'Use' })] };
  const logs = () => new Map(['A', 'B', 'C', 'D', 'G', 'H'].map(id => [id, log]));
  const prev = new Map(Object.entries({ A: row('A', 'Pass'), B: row('B', 'Fail'), C: row('C', 'Pass', { Action: 'tap once' }), D: row('D', 'Pass'), G: row('G', 'Pass'), H: row('H', 'Pass') }).map(([k, v]) => [k, { row: v, run: 'r1' }]));
  const c = Object.fromEntries(chooseReplays([row('A', 'Not run'), row('B', 'Not run'), row('C', 'Not run'), row('D', 'Not run', { Needs: 'credits, purchase' }), row('E', 'Not run'), row('F', 'Pass'), row('G', 'Not run', { Needs: 'credits c2pa-tool' }), row('H', 'Not run', { Needs: 'own-need' })], prev, logs, new Set([...NO_REPLAY_NEEDS, 'own-need'])).map(x => [x.id, x]));
  assert.equal(c.A.replay, true); assert.equal(c.A.from, 'r1');
  assert.match(c.B.why, /Fail/); assert.match(c.C.why, /row changed/); assert.match(c.D.why, /needs purchase$/); assert.equal(c.G.replay, true); assert.match(c.H.why, /needs own-need/); assert.match(c.E.why, /no earlier record/); assert.equal(c.F, undefined);
});

test('a press is checked against the page it was done on, where the last run recorded it', () => {
  const log: CaseLog = { lines: [line(1, 'lbl', 'Use'), line(2, 'tap', '5 5'), line(3, 'tapif', 'Close')],
    actions: [{ ...act(1.5, 'lbl', ['Use'], { text: 'Use' }), page: ['btn_use', 'title', 'bad id'] }, act(2.5, 'tap', ['5', '5'], { text: 'OK' }), { ...act(3.2, 'tapif', ['Close'], undefined, 'not present, nothing tapped'), page: ['x'] }] };
  const r = buildReplay('TC-1', log); assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.steps, ['page btn_use,title', 'lbl Use', 'tap 5 5 --on OK', '?tapif Close', 'shot TC-1-replay-1 --settle']);
  const home = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
  assert.equal(pageMatch(home, home).ok, true);
  assert.equal(pageMatch(home, [...home.slice(0, 8), 'row2']).ok, true);                 // a list that loaded differently
  assert.equal(pageMatch(home, ['paywall_title', 'btn_buy', 'btn_close']).ok, false);    // another page
  assert.equal(pageMatch(home, [...home, ...Array.from({ length: 12 }, (_, i) => `dlg${i}`)]).ok, false);   // mostly new ids over it
  assert.equal(pageMatch([], home).ok, false);
});

test('flows: the cases the last run did one after another, until an open case without a list', () => {
  const built = { ok: true as const, steps: ['lbl Use', 'shot X --settle'], presses: 1, shots: 1, targets: [] };
  const c = (id: string, segment: string, replay: boolean, from = 'r1'): Choice & { segment: string } => ({ id, segment, replay, why: '', from, built: replay ? built : undefined });
  const at: Record<string, number> = { A: 10, B: 30, C: 20, D: 40, E: 50, F: 60 };
  // table order A B C D E F; the last run did C before B; D has no list; F passed in another run
  const fl = flows([c('A', 's1', true), c('B', 's1', true), c('C', 's1', true), c('D', 's1', false), c('E', 's1', true), c('F', 's1', true, 'r0'), c('G', 's2', true)], x => at[x.id]);
  assert.deepEqual(fl.map(f => [f.name, f.from, f.cases.map(k => k.id).join(' ')]), [['s1-01', 'r1', 'A C B'], ['s1-02', 'r1', 'E'], ['s1-03', 'r0', 'F'], ['s2-01', 'r1', 'G']]);
  assert.deepEqual(flowCases(flowFile(fl[0])), [{ id: 'A', from: 1, to: 3 }, { id: 'C', from: 4, to: 6 }, { id: 'B', from: 7, to: 9 }]);
});

test('do --from carries a flow on under the case it stopped in', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'replay-')), file = join(dir, 'f.steps'), ran: string[] = [];
  writeFileSync(file, '# flow\ncase A\nlbl one\nlbl two\ncase B\nlbl three\n');
  await runRecipe(dir, [file, '--from', '3'], async (c, a) => { ran.push(`${c} ${a.join(' ')}`); }, async () => []);
  assert.deepEqual(ran, ['case A', 'lbl two', 'case B', 'lbl three']);
  ran.length = 0; await runRecipe(dir, [file, '--from', '4'], async (c, a) => { ran.push(`${c} ${a.join(' ')}`); }, async () => []);
  assert.deepEqual(ran, ['case B', 'lbl three']);
  assert.match(readFileSync(join(dir, 'activity.log'), 'utf8'), /case A\n.*lbl two/);
});

test('an iPhone run that records actions.jsonl gives a list, guarded by the label or the accessibility name', () => {
  const use = iosActionEl({ type: 'Button', name: 'btn_use', label: 'Use', value: '', x: 10, y: 20, w: 100, h: 44 });
  const bare = iosActionEl({ type: 'Button', name: 'btn_close', label: '', value: '', x: 300, y: 20, w: 44, h: 44 });
  assert.deepEqual(use, { ios: true, cls: 'XCUIElementTypeButton', type: 'Button', name: 'btn_use', label: 'Use', value: '', box: [10, 20, 100, 44] });
  assert.equal(guardOf(use), 'Use');
  assert.equal(guardOf(bare), 'btn_close');
  const log: CaseLog = {
    lines: [line(1, 'tap', '60 42'), line(3, 'tap', '322 42'), line(5, 'id', 'btn_ok'), line(6, 'shot', 'TC-1-a')],
    actions: [{ ...act(1.5, 'tap', ['60', '42'], use), page: ['btn_close', 'btn_use'] }, act(3.5, 'tap', ['322', '42'], bare), act(5.5, 'id', ['btn_ok'], use)],
  };
  const r = buildReplay('TC-1', log);
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.steps, ['page btn_close,btn_use', 'tap 60 42 --on Use', 'tap 322 42 --on btn_close', 'id btn_ok', 'shot TC-1-replay-1 --settle', 'shot TC-1-replay-2 --settle']);
  // a run from before the recording: the elements come from taps.jsonl (note 'ios') and there is no list
  const old = buildReplay('TC-1', { lines: log.lines, actions: [{ ...act(1.5, 'tap', ['60', '42'], use), note: 'ios' }] });
  assert.match(old.ok ? '' : old.why, /before actions\.jsonl/);
});

test('the page of an iPhone press is the identifiers on screen, not its words, clock or keyboard', () => {
  const xml = `<XCUIElementTypeApplication name="PowerDirector" visible="true"><XCUIElementTypeStatusBar name="status" visible="true"/>
    <XCUIElementTypeStaticText name="12:30" visible="true"/><XCUIElementTypeButton name="btn_use" label="Use" visible="true"/>
    <XCUIElementTypeButton name="Import a Video" visible="true"/><XCUIElementTypeButton name="btn_hidden" visible="false"/>
    <XCUIElementTypeKey name="q" visible="true"/><XCUIElementTypeCell name="cell.template" visible="true"/><XCUIElementTypeButton name="btn_use" visible="true"/></XCUIElementTypeApplication>`;
  assert.deepEqual(iosPageIds(xml), ['btn_use', 'cell.template']);
});

test('a last route keeps what a list cannot hold, marked', () => {
  const log: CaseLog = {
    lines: [line(1, 'lbl', 'Use'), line(2, 'els', 'credit'), line(3, 'drag', '540 1700 540 900'), line(4, 'tap', '10 20'), line(5, 'waitfor', 'View --timeout 400'), line(6, 'pull-logs', 'R1-a'), line(7, 'shot', 'x'), line(8, 'id', 'missing')],
    actions: [act(1.5, 'lbl', ['Use'], { text: 'Use' }), act(3.5, 'drag', ['540', '1700', '540', '900']), act(4.5, 'tap', ['10', '20'], { text: 'Generate' }), act(5.5, 'waitfor', ['View', '--timeout', '400'], { text: 'View' })],
  };
  assert.equal(buildReplay('TC-1', log).ok, false);
  const r = buildRoute('TC-1', log)!;
  assert.deepEqual(r.steps, ['lbl Use', '# read: els credit', 'drag 540 1700 540 900   # at coordinates: look after it', 'tap 10 20 --on Generate', 'waitfor View --timeout 400', '# by hand: a log pull (pull-logs R1-a)', 'shot TC-1-1']);
  assert.equal(r.presses, 3); assert.equal(r.unchecked, 1);
  assert.match(routeFile('R2-a', 'r1', [{ id: 'TC-1', why: 'it used a log pull', route: r }]), /^# Last routes of segment R2-a: 1 row [\s\S]*\n## TC-1\nNo list: it used a log pull\. 3 presses, 1 at coordinates\.\n```\nlbl Use\n/);
  assert.equal(buildRoute('TC-1', { lines: log.lines, actions: [] }), undefined);
});

test('repeats: a stretch three rows sent in the same order, whole, unless a recipe holds it', () => {
  const seq = (id: string, extra: string[]) => { const cmds = [...extra, 'a', 'b', 'c', 'd', 'e'];
    return [id, { lines: [], actions: cmds.map((c, i) => ({ at: iso(i), case: id, cmd: 'id', args: [c], el: { id: c } })) }] as [string, CaseLog]; };
  const logs = new Map([seq('T1', ['x']), seq('T2', ['y', 'z']), seq('T3', []), seq('T4', ['q']).map((v, i) => i ? { lines: [], actions: (v as CaseLog).actions.slice(0, 3) } : v) as [string, CaseLog]]);
  const r = repeats(logs, [], 4, 3, 4);   // found at 4 commands, grown to the 5 all three share
  assert.equal(r.length, 1); assert.deepEqual(r[0].tokens, ['id a', 'id b', 'id c', 'id d', 'id e']); assert.deepEqual(r[0].cases.sort(), ['T1', 'T2', 'T3']);
  assert.deepEqual(r[0].sample.steps, ['id a', 'id b', 'id c', 'id d', 'id e']);
  assert.equal(repeats(logs, ['# a recipe\nid a\nwait 1\nid b\nshot $1-x\nid c\nid d\nid e\n'], 4, 3, 4).length, 0);
});
