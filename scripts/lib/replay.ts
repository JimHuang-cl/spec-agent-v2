// Replay lists (2026-12-14, the H1 plan's change 3: replay instead of rerun). A case that passed last time on a row
// that has not changed does not need the AI to find its way again: the commands the last run sent for it are played
// back as one `do` list, each press guarded by the element it hit then, and the AI is asked once, to judge the
// screens the replay saved against the Expected Result. A step that does not find what it found last time stops the
// list, and the case is run by hand from there. Nothing is passed on old evidence: the phone is driven again and
// the result is judged from this build's screens. The rule is spec-agent-v2/references/run.md step 3 › *Replay*;
// `scripts/replay.ts` writes the lists.
// Flows (2026-12-15). R3 used 9 of its 36 lists: a list per case starts from whatever screen the last run happened to
// be on, and a list that stopped could not be carried on. So the lists of cases the last run did one after another are
// joined into one flow per stretch (`flows`), each case starting where the one before it ended, and from the first run
// that records it (`page` in actions.jsonl) every press is first checked against the page it was done on (`page …`).
// A flow follows the last run until the phone shows a page that run did not have at that step; it stops there, the AI
// is asked to look, and `do <flow> --from N` carries on (lib/device-common.ts runRecipe).
// What a list is made from: the run's activity.log gives the order of every command of the case (between its
// `case <ID>` and the next one), actions.jsonl gives each recorded command whole with the element it hit (Android;
// the iPhone from 2026-12-21, device.ts; an iPhone run before that has only taps.jsonl and the first 80 characters
// of each command, so it gives no list). A command the logs show only in part makes the case not replayable.
// A case is not replayable when its last passing run:
//   - sent a command that cannot be checked when played back: a drag, pinch or burst at coordinates, a press with
//     no element recorded under it;
//   - depended on something outside the list: a wait of two minutes or more (a generation), a screen recording, a
//     Wi-Fi, language or app-data change, a helper that left no log;
//   - was made before actions were recorded (no actions.jsonl in that run folder).
// A command of the log that was not recorded did nothing on the phone (an `id` that found no element, a wait that
// timed out in an optional step): it is left out, so a list repeats exactly the commands that succeeded, in order.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type El = { id?: string; text?: string; desc?: string; label?: string; cls?: string; name?: string; value?: string; ios?: boolean; click?: El };
export type Action = { at?: string; case?: string; cmd: string; args: string[]; el?: El; note?: string; page?: string[] };
type Line = { t: number; cmd: string; rest: string };

/** Commands that only read the screen or keep the books: left out of a list. `page` is a replayed flow's own check
 *  (2026-12-16: a row replayed once lost its list in the next run); each press brings its page from actions.jsonl. */
const READS = new Set(['page', 'els', 'texts', 'source', 'look', 'status', 'run-log', 'file', 'appstate', 'bottom', 'do', 'case', 'ledger', 'logs']);
/** Commands a list repeats as they were. */
const PLAIN = new Set(['id', 'lbl', 'tapif', 'scrollto', 'type', 'clear', 'setval', 'hidekb', 'back', 'home', 'launch', 'waitfor', 'expect', 'expect-not']);
const GUARDED = new Set(['tap', 'hold']);
const UNCHECKED = new Set(['drag', 'fingerdrag', 'pinch', 'burst', 'twotap', 'swipe']);
const OUTSIDE: Record<string, string> = { record: 'a screen recording', wifi: 'a Wi-Fi change', locale: 'a language change', terminate: 'an app stop', restart: 'a restart of the automation server',
  fresh: 'a fresh install', 'pull-logs': 'a log pull', logcat: 'a log capture', design: 'a design capture', build: 'a build check', 'debug-info': 'the debug overlay', 'debug-export': 'the debug overlay', pink: 'the debug menu' };
export const LONG_WAIT_S = 120;

const quote = (a: string) => !/[\s"'#;?$]/.test(a) && a !== '' ? a : !a.includes('"') ? `"${a}"` : !a.includes("'") ? `'${a}'` : null;
/** What a press is checked against when played back: the visible words of the element it hit, else its id. */
export function guardOf(el?: El): string | null {
  if (!el) return null;
  const g = [el.text, el.desc, el.label, el.click?.text, el.click?.desc, el.click?.label, el.name, el.id, el.click?.id].find(v => v && v.trim() && !v.includes('|'));
  return g ? g.trim() : null;
}
/** What a command aimed at, for telling two runs of a case apart: the command and its target, without coordinates. */
export const target = (a: Action) => `${a.cmd} ${GUARDED.has(a.cmd) || UNCHECKED.has(a.cmd) ? guardOf(a.el) ?? '?' : a.cmd === 'waitfor' || a.cmd === 'tapif' || PLAIN.has(a.cmd) ? (a.args[0] ?? '') : ''}`.trim();

export type CaseLog = { lines: Line[]; actions: Action[] };
/** A run folder's commands by case: activity.log lines and the recorded actions, each in order. */
export function caseLogs(runDir: string): Map<string, CaseLog> {
  const out = new Map<string, CaseLog>(), get = (id: string) => out.get(id) ?? out.set(id, { lines: [], actions: [] }).get(id)!;
  const read = (f: string) => existsSync(join(runDir, f)) ? readFileSync(join(runDir, f), 'utf8') : '';
  let kase = '';
  for (const l of read('activity.log').split('\n')) {
    const m = /^(\S+) (\S+) ?(.*)$/.exec(l); if (!m || !Date.parse(m[1])) continue;
    if (m[2] === 'case') { kase = m[3].trim() === '-' ? '' : m[3].trim(); continue; }
    if (kase) get(kase).lines.push({ t: Date.parse(m[1]), cmd: m[2], rest: m[3] });
  }
  for (const l of read('actions.jsonl').split('\n')) { if (!l.trim()) continue; try { const a: Action = JSON.parse(l); if (a.case) get(a.case).actions.push(a); } catch {} }
  // iOS: the commands come from activity.log (first 80 characters) and the element of each press from taps.jsonl.
  if (!existsSync(join(runDir, 'actions.jsonl')) && existsSync(join(runDir, 'taps.jsonl'))) {
    for (const l of read('taps.jsonl').split('\n')) { try { const j = JSON.parse(l); if (j?.case && j.cmd) get(j.case).actions.push({ at: j.t, case: j.case, cmd: j.cmd, args: j.x !== undefined ? [String(j.x), String(j.y)] : [], el: j.el ? { ...j.el, ios: true } : undefined, note: 'ios' }); } catch {} }
  }
  return out;
}

export type Replay = { ok: true; steps: string[]; presses: number; shots: number; targets: string[] } | { ok: false; why: string };
/** The replay list of one case from its log, or why it has none. */
export function buildReplay(id: string, log: CaseLog | undefined): Replay {
  if (!log || !log.lines.length) return { ok: false, why: 'no commands recorded under its case name' };
  if (log.actions.some(a => a.note === 'ios')) return { ok: false, why: 'the iPhone run was made before actions.jsonl (2026-12-21): its log keeps only the first 80 characters of a command' };
  if (!log.actions.length) return { ok: false, why: 'its commands were not recorded whole (a run made before actions.jsonl)' };
  // Each recorded action belongs to the last log line of the same command that started before it was written
  // (activity.log stamps a command when it starts, actions.jsonl when it has succeeded).
  const steps: string[] = [], targets: string[] = [], of = new Map<Line, Action>();
  for (const a of log.actions) {
    const t = Date.parse(a.at ?? '') + 200; let hit: Line | undefined;
    for (const l of log.lines) { if (l.t > t) break; if (l.cmd === a.cmd && !of.has(l)) hit = l; }
    if (hit) of.set(hit, a);
  }
  let presses = 0, shots = 0;
  for (const l of log.lines) {
    if (READS.has(l.cmd)) continue;
    if (OUTSIDE[l.cmd]) return { ok: false, why: `it used ${OUTSIDE[l.cmd]}` };
    if (l.cmd === 'shot') { steps.push(`shot ${id}-replay-${++shots} --settle`); continue; }
    if (l.cmd === 'wait' || l.cmd === 'sleep') { const n = Number(l.rest.trim().split(' ')[0]) || 5; if (n >= LONG_WAIT_S) return { ok: false, why: `it waited ${n} s` }; steps.push(`wait ${n}`); continue; }
    if (l.cmd === 'activate' && !l.rest.trim()) { steps.push('activate'); continue; }
    if (!PLAIN.has(l.cmd) && !GUARDED.has(l.cmd) && !UNCHECKED.has(l.cmd)) return { ok: false, why: `it used \`${l.cmd}\`, which a list cannot repeat` };
    const a = of.get(l); if (!a) continue;   // it did not succeed then: nothing happened on the phone
    if (UNCHECKED.has(a.cmd)) return { ok: false, why: `it used \`${a.cmd}\` at coordinates, which cannot be checked when played back` };
    if (a.cmd === 'waitfor') { const i = a.args.indexOf('--timeout'); if (i >= 0 && Number(a.args[i + 1]) >= LONG_WAIT_S) return { ok: false, why: `it waited up to ${a.args[i + 1]} s for a result (a generation)` }; }
    let args = a.args;
    if (GUARDED.has(a.cmd)) {
      const on = guardOf(a.el); if (!on) return { ok: false, why: `a \`${a.cmd}\` hit a spot with no element recorded under it` };
      const i = args.indexOf('--on'); args = [...(i >= 0 ? [...args.slice(0, i), ...args.slice(i + 2)] : args), '--on', on];
    }
    const q = args.map(quote); if (q.some(x => x === null)) return { ok: false, why: `a \`${a.cmd}\` argument holds both kinds of quote` };
    const page = (a.page ?? []).filter(i => /^[\w.:-]+$/.test(i));
    if (page.length && !(a.cmd === 'tapif' && a.note)) steps.push(`page ${page.join(',')}`);
    steps.push(`${a.cmd === 'tapif' ? '?' : ''}${a.cmd} ${q.join(' ')}`.trim());
    if (a.cmd !== 'waitfor' && a.cmd !== 'expect' && a.cmd !== 'expect-not' && !(a.cmd === 'tapif' && a.note)) presses++;
    targets.push(target(a));
  }
  if (!presses) return { ok: false, why: 'it sent no press of its own (it was judged from what an earlier case left)' };
  steps.push(`shot ${id}-replay-${++shots} --settle`);
  return { ok: true, steps, presses, shots, targets };
}

export type Flow = { name: string; segment: string; from: string; cases: { id: string; built: Extract<Replay, { ok: true }> }[] };
/** The text of a flow's file: its cases one after another, each under its `case` line. */
export function flowFile(f: Flow): string {
  const ids = f.cases.map(c => c.id);
  return [`# Replay flow ${f.name}: ${ids.length === 1 ? ids[0] : `${ids[0]} … ${ids[ids.length - 1]} (${ids.length} rows: ${ids.join(', ')})`}, the commands that passed ${ids.length === 1 ? 'it' : 'them'} in ${f.from},`,
    `# played back with \`do\` in the order that run did them (run.md step 3, *Replay*). Before a press the screen is checked`,
    `# against the page it was pressed on then (\`page\`, where that run recorded it) and the press against the element it`,
    `# hit (--on). It stops at the first step that does not find them, pressing nothing: look at the screen, then carry on`,
    `# with \`do <this file> --from N\` as the stop says. Judge each row from its own screenshots (<ID>-replay-1 …).`,
    ...f.cases.flatMap(c => [`case ${c.id}`, ...c.built.steps]), ''].join('\n');
}
/** The cases of a flow file with the steps each one takes (numbered as `do` counts them, `case` line included). */
export function flowCases(text: string): { id: string; from: number; to: number }[] {
  const out: { id: string; from: number; to: number }[] = []; let n = 0;
  for (const l of text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))) {
    n++; const m = /^case\s+(\S+)/.exec(l);
    if (m) out.push({ id: m[1], from: n, to: n }); else if (out.length) out[out.length - 1].to = n;
  }
  return out;
}
/** Join the lists into flows. `choices`: every open case in table order, with its segment; `startedAt`: when the run a
 *  case's list comes from began that case. A flow is a stretch of cases with a list that the same earlier run did one
 *  after another, in one segment: an open case without a list between two of them ends it (it is run by hand there,
 *  and where it leaves the phone is not known). Cases recorded or carried since are not in `choices` and end nothing:
 *  the page check catches a start they would have set up. */
/** `group`: the generation a case is planned for (lib/wait-plan.ts); a flow holds cases of one group only, and
 *  ends with a case in `cutAfter` (a generating row), so that the rows planned for a generation's wait are flows of
 *  their own and can be played during it (run step 9, *Use the wait*). */
export function flows(choices: (Choice & { segment: string })[], startedAt: (c: Choice) => number | undefined, group = new Map<string, string>(), cutAfter = new Set<string>()): Flow[] {
  // a case with no earlier start keeps its place in the table, right after the case before it
  let last = 0; const keyed = choices.map((c, i) => { const t = startedAt(c); if (t !== undefined && Number.isFinite(t)) last = t; else last += 0.001; return { c, i, k: last }; });
  const segs = [...new Set(choices.map(c => c.segment))], out: Flow[] = [], n = new Map<string, number>();
  for (const seg of segs) {
    let cur: Flow | undefined, g: string | undefined;
    for (const { c } of keyed.filter(x => x.c.segment === seg).sort((a, b) => a.k - b.k || a.i - b.i)) {
      if (!c.replay || !c.built) { cur = undefined; continue; }
      if (!cur || cur.from !== c.from || group.get(c.id) !== g) { g = group.get(c.id); const k = (n.get(seg) ?? 0) + 1; n.set(seg, k); out.push(cur = { name: `${seg || 'flow'}-${String(k).padStart(2, '0')}`, segment: seg, from: c.from!, cases: [] }); }
      cur.cases.push({ id: c.id, built: c.built });
      if (cutAfter.has(c.id)) cur = undefined;
    }
  }
  return out;
}

/** Needs that keep a row out of a replay list (2026-12-21). Until then every row with a Need was left out, which took
 *  out a table's whole credit-tagged half although most of those rows only read a balance or press a page's controls.
 *  A Need says what the run must be able to provide (`phases.json` › `needs`, `unavailable`), not that the row's own
 *  steps cannot be repeated: what a list cannot repeat is caught command by command in `buildReplay`, and the row's
 *  Precondition is brought about by hand before its flow. Left out are only the needs whose state is made once, by
 *  steps outside the app or that cannot be made twice; a table adds its own under `phases.json` › `no_replay_needs`. */
export const NO_REPLAY_NEEDS = new Set(['purchase', 'new-account', 'fresh-install', 'system-setting', 'app-language']);
export const needsOf = (v?: string) => (v ?? '').split(/[,;\s]+/).map(x => x.trim()).filter(Boolean);
export type Choice = { id: string; replay: boolean; why: string; from?: string; built?: Extract<Replay, { ok: true }> };
const same = (a = '', b = '') => a.replace(/\s+/g, ' ').trim() === b.replace(/\s+/g, ' ').trim();
/** For every case still Not run: replay it or not, and why. `prev`: its latest record in an earlier run; `logs`: the
 *  case logs of a run folder by name. */
export function chooseReplays(rows: Record<string, string>[], prev: Map<string, { row: Record<string, string>; run: string }>, logs: (run: string) => Map<string, CaseLog>, noReplay: Set<string> = NO_REPLAY_NEEDS): Choice[] {
  const out: Choice[] = [];
  for (const r of rows) {
    if (r.Result !== 'Not run') continue;
    const p = prev.get(r.ID), no = (why: string) => out.push({ id: r.ID, replay: false, why, from: p?.run });
    if (!p) { no('no earlier record'); continue; }
    if (p.row.Result !== 'Pass') { no(`last record ${p.row.Result}`); continue; }
    if (!same(p.row.Action, r.Action) || !same(p.row['Expected Result'], r['Expected Result'])) { no('the row changed since it passed'); continue; }
    const b = buildReplay(r.ID, logs(p.run).get(r.ID));
    if (!b.ok && /before actions\.jsonl/.test(b.why)) { no(b.why); continue; }
    const held = needsOf(r.Needs).filter(n => noReplay.has(n));
    if (held.length) { no(`it needs ${held.join(', ')}`); continue; }
    if (!b.ok) { no(b.why); continue; }
    out.push({ id: r.ID, replay: true, why: `${b.presses} presses, ${b.shots} screenshots`, from: p.run, built: b });
  }
  return out;
}

// Last routes (2026-12-21). A row with no list is run by hand, and until now the agent found its way again from the
// table's words: about nine AI steps a row on a table with few recipes, against three where the way was known. The
// last pass's commands are still the way, list or not: `buildRoute` writes them down for such a row, as a reference
// the agent plays in stretches with its own `do "…"` and looks after, never as a list played whole (a drag at
// coordinates is not checked, a generation is waited for, a log pull is the segment's own). run.md step 3 › *Last route*.
export type Route = { steps: string[]; presses: number; unchecked: number };
/** The commands that passed a case last time, in order, for a case that has no replay list; undefined when the run
 *  recorded none whole. Reads with a filter are kept as `# read:` lines: they show where a value was read. */
export function buildRoute(id: string, log: CaseLog | undefined): Route | undefined {
  if (!log || !log.lines.length || !log.actions.length || log.actions.some(a => a.note === 'ios')) return undefined;
  const of = new Map<Line, Action>(), steps: string[] = [];
  for (const a of log.actions) {
    const t = Date.parse(a.at ?? '') + 200; let hit: Line | undefined;
    for (const l of log.lines) { if (l.t > t) break; if (l.cmd === a.cmd && !of.has(l)) hit = l; }
    if (hit) of.set(hit, a);
  }
  const push = (s: string) => { if (steps[steps.length - 1] !== s) steps.push(s); };
  let presses = 0, unchecked = 0, shots = 0;
  for (const l of log.lines) {
    if (l.cmd === 'shot') { push(`shot ${id}-${++shots}`); continue; }
    if ((l.cmd === 'els' || l.cmd === 'texts' || l.cmd === 'ledger' || l.cmd === 'logs') && l.rest.trim()) { push(`# read: ${l.cmd} ${l.rest.trim().slice(0, 120)}`); continue; }
    if (READS.has(l.cmd)) continue;
    if (OUTSIDE[l.cmd]) { push(`# by hand: ${OUTSIDE[l.cmd]} (${l.cmd} ${l.rest.trim().slice(0, 80)})`.replace(/ \(\S+ \)$/, '')); continue; }
    if (l.cmd === 'wait' || l.cmd === 'sleep') { push(`wait ${Number(l.rest.trim().split(' ')[0]) || 5}`); continue; }
    const a = of.get(l); if (!a) continue;
    const q = a.args.map(quote); if (q.some(x => x === null)) { push(`# by hand: a \`${a.cmd}\` whose argument holds both kinds of quote`); continue; }
    const on = GUARDED.has(a.cmd) && !a.args.includes('--on') ? guardOf(a.el) : null, onQ = on ? quote(on) : null;
    const hit = UNCHECKED.has(a.cmd) || (GUARDED.has(a.cmd) && !on && !a.args.includes('--on')) ? `   # at coordinates${guardOf(a.el) ? `, over ${guardOf(a.el)}` : ''}: look after it` : '';
    if (hit) unchecked++;
    steps.push(`${a.cmd === 'tapif' ? '?' : ''}${a.cmd} ${q.join(' ')}${onQ ? ` --on ${onQ}` : ''}`.trim() + hit);
    if (a.cmd !== 'waitfor' && a.cmd !== 'expect' && a.cmd !== 'expect-not' && !(a.cmd === 'tapif' && a.note)) presses++;
  }
  return presses ? { steps, presses, unchecked } : undefined;
}
/** A segment's routes as one file: a section per case, with why the case has no list. */
export function routeFile(segment: string, from: string, cases: { id: string; why: string; route: Route }[]): string {
  return [`# Last routes of segment ${segment || '(none)'}: ${cases.length} row${cases.length === 1 ? '' : 's'} with no replay list, as each passed in ${from}`, '',
    'A route is the commands that passed the row last time, in order. It is a reference, not a list: do not play the',
    'file. Bring about the Precondition, then send a stretch of it as one `do "cmd ;; cmd ;; …"` (up to the next line',
    'marked `# at coordinates`, `# by hand` or a long `waitfor`), look, and go on; where the phone differs, find the way',
    'as for any row. Take your own screenshots where the Expected Result needs them and judge from this build only',
    '(run.md step 3, *Last route*).', '',
    ...cases.flatMap(c => [`## ${c.id}`, `No list: ${c.why}. ${c.route.presses} presses${c.route.unchecked ? `, ${c.route.unchecked} at coordinates` : ''}.`, '```', ...c.route.steps, '```', ''])].join('\n');
}

// Repeated sequences (2026-12-21). run.md step 3 says a sequence needed a second time becomes a recipe; nothing
// checked it, and a table of 333 rows had 6 recipes after seven runs. `repeats` finds the stretches of commands a run
// sent in three or more cases (same commands at the same targets, coordinates aside) that no recipe of the table
// holds; the wrap-up step `recipes` turns each into a recipe or says why not (`scripts/recipes.ts`).
export type Repeat = { tokens: string[]; cases: string[]; sample: { id: string; steps: string[] } };
const KEPT = (cmd: string) => cmd !== 'tapif' && (PLAIN.has(cmd) || GUARDED.has(cmd) || UNCHECKED.has(cmd));
const KEEP = (a: Action) => KEPT(a.cmd);
/** `logs`: a run's commands by case; `recipes`: the text of each recipe the table has. Longest stretches first. */
export function repeats(logs: Map<string, CaseLog>, recipes: string[] = [], min = 4, minCases = 3, max = 60): Repeat[] {
  const seqs = [...logs].map(([id, l]) => ({ id, acts: l.actions.filter(a => a.note !== 'ios' && KEEP(a)) })).filter(s => s.acts.length >= min).map(s => ({ ...s, toks: s.acts.map(target) }));
  const recipeToks = recipes.map(t => t.split('\n').map(l => l.trim().replace(/^\?/, '')).filter(l => l && !l.startsWith('#') && KEPT(l.split(/\s+/)[0])).map(l => { const [cmd, ...r] = l.split(/\s+/); return `${cmd} ${GUARDED.has(cmd) || UNCHECKED.has(cmd) ? (/--on\s+("[^"]*"|'[^']*'|\S+)/.exec(l)?.[1] ?? '?').replace(/^["']|["']$/g, '') : (/^("[^"]*"|'[^']*'|\S+)/.exec(r.join(' '))?.[1] ?? '').replace(/^["']|["']$/g, '')}`.trim(); }).join('\n'));
  const out: Repeat[] = [], taken: string[] = [];
  for (let n = max; n >= min; n--) {
    const seen = new Map<string, { cases: Set<string>; id: string; at: number }>();
    for (const s of seqs) for (let i = 0; i + n <= s.toks.length; i++) {
      const g = s.toks.slice(i, i + n);
      if (new Set(g).size < Math.min(3, n) || g.filter(t => /^(tap|hold|drag|fingerdrag|swipe|pinch|burst) \?$/.test(t)).length > n / 2) continue;   // one press over and over, or mostly unnamed spots
      const k = g.join('\n'), e = seen.get(k); if (e) e.cases.add(s.id); else seen.set(k, { cases: new Set([s.id]), id: s.id, at: i });
    }
    for (const [k, e] of [...seen].filter(([, e]) => e.cases.size >= minCases).sort((a, b) => b[1].cases.size - a[1].cases.size)) {
      if (taken.some(t => t.includes(k)) || recipeToks.some(t => t.includes(k))) continue;
      // grow the stretch both ways while every case that sent it goes on the same (a stretch longer than `max`)
      const where = [...e.cases].map(id => { const q = seqs.find(x => x.id === id)!, g = k.split('\n'); let at = -1; for (let i = 0; i + n <= q.toks.length && at < 0; i++) if (g.every((t, j) => q.toks[i + j] === t)) at = i; return { q, at }; });
      let lo = 0, hi = n; const first = where.find(w => w.q.id === e.id) ?? where[0];
      while (where.every(w => w.at - lo - 1 >= 0 && w.q.toks[w.at - lo - 1] === first.q.toks[first.at - lo - 1])) lo++;
      while (where.every(w => w.at + hi < w.q.toks.length && w.q.toks[w.at + hi] === first.q.toks[first.at + hi])) hi++;
      const toks = first.q.toks.slice(first.at - lo, first.at + hi); e.id = first.q.id; e.at = first.at - lo; const len = toks.length;
      if (taken.some(t => t.includes(toks.join('\n')))) continue;
      // a stretch that only shifts a longer one by a step or two is the same repeat
      if (out.some(o => o.tokens.join('\n').includes(toks.slice(1).join('\n')) || o.tokens.join('\n').includes(toks.slice(0, -1).join('\n')))) continue;
      taken.push(toks.join('\n'));
      const s = seqs.find(x => x.id === e.id)!;
      out.push({ tokens: toks, cases: [...e.cases], sample: { id: e.id, steps: s.acts.slice(e.at, e.at + len).map(a => { const q = a.args.map(quote), on = GUARDED.has(a.cmd) && !a.args.includes('--on') ? guardOf(a.el) : null; return `${a.cmd} ${q.map(x => x ?? '?').join(' ')}${on && quote(on) ? ` --on ${quote(on)}` : ''}`.trim(); }) } });
    }
  }
  return out.sort((a, b) => b.tokens.length * b.cases.length - a.tokens.length * a.cases.length);
}
