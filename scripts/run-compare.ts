// Compare the same part of a table in two run folders: AI usage, phone time and results, before and after a change
// to how runs are made (2026-12-14, the H1 plan: every change is checked by running the same part of a table before
// and after). A measurement only: it reads the two folders and writes nothing to them (it does not stamp evidence
// times into activity.log and does not top up tokens.jsonl, which the Progress page does).
// Usage: node scripts/run-compare.ts <run dir before> <run dir after> [--segments a,d] [--cases TC-001,TC-002] [--json]
//        node scripts/run-compare.ts <run dir> [--segments …] [--cases …] [--json]        one run's figures alone
//   --segments  compare only these segments; a name matches a segment with that ID or one ending in -<name>
//               (R2-a and R3-a both match `a`), so two rounds of the same table line up
//   --cases     compare only these cases
//   --ledger    count AI usage from each run folder's tokens.jsonl even when this computer has the transcripts
// Where AI usage comes from. tokens.jsonl holds every message of every session that named the run folder, inside its
// active spans: a session that only looked at the run while it ran counts too (R3 of pdr/reel-creator-opus: 16.9 M
// in the file against 6.8 M the segments used, REQ-019). So when this computer has the run's transcripts, the usage
// is that of the segment agents only (subagents whose brief names the run folder, as lib/run-ledger.ts tells them),
// and the context each one started with is printed. Without them (another computer) it falls back to tokens.jsonl
// and says so: compare two runs only when both lines name the same source.
// Only cases recorded in both runs are compared (all of them without the options). For each run it prints:
//   AI usage    weighted tokens (API price ratios, as the Progress page: input 1, cache write 1.25, cache read 0.1,
//               output 5) of the messages in tokens.jsonl, and the number of messages (AI steps)
//   phone time  active time from activity.log and the results' Recorded At (gaps over 15 min are idle, as
//               `run-log.ts time`), and how much of it was waiting: the time from a `waitfor`, `wait` or `sleep`
//               to the next command, where that is 30 s or more (a generation, an upload; the H1 plan's change 4
//               is judged by it)
//   waits       the generations the run recorded (`run-log.ts wait`), and how much of that time other rows were
//               worked on (run.md step 9, *Use the wait*; lib/wait-plan.ts)
//   results     the tally, and every case whose result or disposition differs between the two runs
// A case's share is what happened between the record before it and its own record, as `run-log.ts time --cases`
// counts it. Per segment it also prints the context each step re-read (input + cache write + cache read per message):
// the smallest (about what a segment's agent carries before it has collected anything), the median and the largest.
// A segment's reading before its first phone command counts for its first case, and what its agent does after its
// last record (log pull, checkpoint, reply) for its last case; a wrap-up after the last record of a run counts for no
// case and is printed apart. Per segment agent it prints the context of its first message and of its first phone
// command: the difference is what the agent read to get ready (the briefing).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { loadWaits } from './lib/wait-plan.ts';
import { basename, join, resolve } from 'node:path';
import { readRecords } from './lib/csv.ts';
import { IDLE } from './lib/usage-estimate.ts';
import { weightOf } from './lib/codex-usage.ts';
import { localRunMessages } from './lib/run-ledger.ts';
import { projectTranscripts, transcriptMessages, type Msg } from './token-usage.ts';

export type Row = { ID: string; Segment: string; Result: string; Disposition: string; at: number };
export type CaseStat = { id: string; segment: string; result: string; disposition: string; time: number; wait: number; weighted: number; messages: number };
/** One wait on the phone: from a `waitfor` / `wait` / `sleep` to the next command. */
export type Wait = { a: number; b: number };
export const LONG_WAIT = 30_000;
/** The long waits of an activity log (`<ISO> <command> …` lines; the `do` line that wraps a list is not a command). */
export function longWaits(activity: string): Wait[] {
  const lines = activity.split('\n').map(l => { const m = /^(\S+) (\S+)/.exec(l); return m && Date.parse(m[1]) ? { t: Date.parse(m[1]), cmd: m[2] } : null; }).filter(Boolean) as { t: number; cmd: string }[];
  const out: Wait[] = [];
  for (let i = 0; i + 1 < lines.length; i++) if (['waitfor', 'wait', 'sleep'].includes(lines[i].cmd)) { const d = lines[i + 1].t - lines[i].t; if (d >= LONG_WAIT && d <= IDLE) out.push({ a: lines[i].t, b: lines[i + 1].t }); }
  return out;
}
export type SegStat = { segment: string; cases: number; time: number; wait: number; weighted: number; messages: number; ctxMin: number; ctxMedian: number; ctxMax: number;
  starts: number[]; atFirstCommand: number[] };
export type RunStat = { cases: CaseStat[]; segments: SegStat[]; after: { time: number; weighted: number; messages: number }; hasTokens: boolean; source: 'segment agents' | 'tokens.jsonl' | 'none' };
/** One segment agent: when its first message was sent and the context that message carried. A message of
 *  `runStats` names its agent by `agent`, the index in this list. */
export type Start = { t: number; context: number };
export type AgentMsg = Msg & { agent?: number };

const context = (m: Msg) => m.input + m.cacheWrite + m.cacheRead;
const median = (v: number[]) => { if (!v.length) return 0; const s = [...v].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };

/** A run's figures per case and per segment from its activity points, recorded rows and token messages. `starts`:
 *  the first message of each segment agent, when the transcripts tell them apart. */
export function runStats(points: number[], rows: Row[], msgs: AgentMsg[], starts: Start[] = [], source: RunStat['source'] = msgs.length ? 'tokens.jsonl' : 'none', waits: Wait[] = []): RunStat {
  const recs = rows.filter(r => r.at).sort((a, b) => a.at - b.at);
  const pts = [...points, ...recs.map(r => r.at)].sort((a, b) => a - b);
  const active = (a: number, b: number) => { let s = 0; for (let i = 1; i < pts.length; i++) { if (pts[i] <= a || pts[i - 1] >= b) continue; if (pts[i] - pts[i - 1] <= IDLE) s += Math.min(pts[i], b) - Math.max(pts[i - 1], a); } return s; };
  const sorted = [...msgs].sort((a, b) => a.t - b.t);
  const cases: CaseStat[] = recs.map((r, i) => ({ id: r.ID, segment: r.Segment || '-', result: r.Result || 'Not run', disposition: r.Disposition || '', time: active(i ? recs[i - 1].at : -Infinity, r.at), wait: 0, weighted: 0, messages: 0 }));
  const after = { time: recs.length ? active(recs.at(-1)!.at, Infinity) : 0, weighted: 0, messages: 0 };
  // An agent works one segment: that of the first case recorded after it started (none: it is the wrap-up's).
  const byTime = (t: number) => { let lo = 0, hi = recs.length; while (lo < hi) { const m = (lo + hi) >> 1; if (recs[m].at >= t) hi = m; else lo = m + 1; } return lo; };   // index of the first record at or after t
  for (const w of waits) { const c = cases[byTime(w.b)]; if (c) c.wait += w.b - w.a; }   // a wait counts for the case recorded next
  const agentSeg = starts.map(st => cases[byTime(st.t)]?.segment);
  const ctx = new Map<string, number[]>();
  for (const m of sorted) {
    let i = byTime(m.t);
    // A message of a segment agent stays in its segment: its reading before the segment's first record is in the
    // time-based case already; what it does after its last record (log pull, checkpoint, reply) goes to the
    // segment's last case, not to the next segment's first.
    const seg = m.agent === undefined ? undefined : agentSeg[m.agent];
    if (seg !== undefined && cases[i]?.segment !== seg) { for (i = Math.min(i, cases.length) - 1; i >= 0 && cases[i].segment !== seg; i--); if (i < 0) i = cases.findIndex(c => c.segment === seg); }
    else if (m.agent !== undefined && seg === undefined) i = cases.length;
    const c = cases[i];
    if (!c) { after.weighted += weightOf(m); after.messages++; continue; }
    c.weighted += weightOf(m); c.messages++; (ctx.get(c.segment) ?? ctx.set(c.segment, []).get(c.segment)!).push(context(m));
  }
  const segments: SegStat[] = [];
  for (const c of cases) {
    let s = segments.find(x => x.segment === c.segment);
    if (!s) { const v = ctx.get(c.segment) ?? []; segments.push(s = { segment: c.segment, cases: 0, time: 0, wait: 0, weighted: 0, messages: 0, ctxMin: v.length ? Math.min(...v) : 0, ctxMedian: median(v), ctxMax: v.length ? Math.max(...v) : 0, starts: [], atFirstCommand: [] }); }
    s.cases++; s.time += c.time; s.wait += c.wait; s.weighted += c.weighted; s.messages += c.messages;
  }
  // What each agent carried at its first message, and when it sent its first phone command (the last message before
  // the first activity point after it started): the difference is what it read to get ready.
  const cmds = [...points].sort((a, b) => a - b);
  starts.forEach((st, a) => {
    const s = segments.find(x => x.segment === agentSeg[a]); if (!s) return;
    s.starts.push(st.context);
    const first = cmds.find(t => t >= st.t), own = sorted.filter(m => m.agent === a && first !== undefined && m.t <= first).at(-1);
    if (own) s.atFirstCommand.push(context(own));
  });
  return { cases, segments, after, hasTokens: msgs.length > 0, source };
}

/** Whether a segment ID is one of the names asked for: the ID itself, or its part after the last hyphen. */
export const segmentMatches = (segment: string, names: string[]) => names.some(n => segment === n || segment.toLowerCase().endsWith('-' + n.toLowerCase()));

export type Total = { cases: number; time: number; wait: number; weighted: number; messages: number; tally: Record<string, number> };
export function total(cases: CaseStat[]): Total {
  const t: Total = { cases: cases.length, time: 0, wait: 0, weighted: 0, messages: 0, tally: {} };
  for (const c of cases) { t.time += c.time; t.wait += c.wait; t.weighted += c.weighted; t.messages += c.messages; t.tally[c.result] = (t.tally[c.result] ?? 0) + 1; }
  return t;
}

/** The cases to compare (recorded in both, inside the filter) and those whose result or disposition differs. */
export function compare(a: RunStat, b: RunStat, pick: { segments?: string[]; cases?: string[] } = {}) {
  const keep = (c: CaseStat) => (!pick.cases?.length || pick.cases.includes(c.id)) && (!pick.segments?.length || segmentMatches(c.segment, pick.segments));
  const inB = new Map(b.cases.filter(keep).map(c => [c.id, c]));
  const pairs = a.cases.filter(keep).filter(c => inB.has(c.id)).map(c => ({ a: c, b: inB.get(c.id)! }));
  const ids = new Set(pairs.map(p => p.a.id));
  return { pairs, before: total(pairs.map(p => p.a)), after: total(pairs.map(p => p.b)),
    differ: pairs.filter(p => p.a.result !== p.b.result || p.a.disposition !== p.b.disposition),
    onlyBefore: a.cases.filter(keep).filter(c => !ids.has(c.id)).map(c => c.id), onlyAfter: b.cases.filter(keep).filter(c => !ids.has(c.id)).map(c => c.id) };
}

/** The messages of a run's segment agents from this computer's transcripts (subagents whose brief names the run
 *  folder under its feature's path), and each agent's first message. Empty when the transcripts are not here. */
export function segmentAgents(dir: string): { msgs: AgentMsg[]; starts: Start[] } {
  const root = join(import.meta.dirname, '..'), run = basename(resolve(dir));
  const feature = /library\/([a-z0-9-]+\/[a-z0-9-]+)\/(?:ios|android|pc|mac)\/runs\//.exec(resolve(dir).replace(/\\/g, '/'))?.[1];
  const files = projectTranscripts(root);
  const own = new Set((localRunMessages(files, new Set([run]), feature).get(run) ?? []).filter(m => m.whole).map(m => m.id));
  const msgs = new Map<string, AgentMsg>(), starts: Start[] = [];
  for (const f of files.filter(f => f.includes('/subagents/'))) {
    const mine = transcriptMessages([f]).filter(m => own.has(m.id) && !msgs.has(m.id)).sort((a, b) => a.t - b.t);
    if (!mine.length) continue;
    for (const m of mine) msgs.set(m.id, { ...m, agent: starts.length });
    starts.push({ t: mine[0].t, context: context(mine[0]) });
  }
  return { msgs: [...msgs.values()], starts };
}

/** Read a run folder as it is on disk, changing nothing. `ledger`: count tokens.jsonl even when the transcripts are here. */
export function readRun(dir: string, ledger = false): RunStat {
  const file = (n: string) => existsSync(join(dir, n)) ? readFileSync(join(dir, n), 'utf8') : '';
  if (!existsSync(join(dir, 'results.csv'))) throw new Error(`No results.csv in ${dir}`);
  const rows: Row[] = readRecords(file('results.csv')).map(r => ({ ID: r.ID, Segment: r.Segment, Result: r.Result, Disposition: r.Disposition, at: Date.parse(r['Recorded At']) || 0 }));
  const points = file('activity.log').split('\n').map(l => Date.parse(l.split(' ')[0])).filter(Boolean), waits = longWaits(file('activity.log'));
  const agents = ledger ? { msgs: [], starts: [] } : segmentAgents(dir);
  if (agents.msgs.length) return runStats(points, rows, agents.msgs, agents.starts, 'segment agents', waits);
  const byId = new Map<string, Msg>();
  // both ledgers: Claude's and Codex's (tokens-codex.jsonl, lib/codex-usage.ts), each message weighed by its own model's ratios
  for (const l of (file('tokens.jsonl') + '\n' + file('tokens-codex.jsonl')).split('\n')) { if (!l) continue; try { const o = JSON.parse(l); byId.set(o.id, { ...o, t: Date.parse(o.ts) }); } catch {} }
  return runStats(points, rows, [...byId.values()], [], byId.size ? 'tokens.jsonl' : 'none', waits);
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const args = process.argv.slice(2);
  const list = (name: string) => { const i = args.indexOf(name); return i < 0 ? [] : (args.splice(i, 2)[1] ?? '').split(',').map(s => s.trim()).filter(Boolean); };
  const segments = list('--segments'), cases = list('--cases');
  const li = args.indexOf('--ledger'); const ledger = li >= 0; if (ledger) args.splice(li, 1);
  const ji = args.indexOf('--json'); const asJson = ji >= 0; if (asJson) args.splice(ji, 1);
  const oi = args.indexOf('--out'); const out = oi >= 0 ? args.splice(oi, 2)[1] : undefined;
  if (args.length < 1 || args.length > 2 || args.some(a => a.startsWith('--'))) { console.error('Usage: node scripts/run-compare.ts <run dir before> [<run dir after>] [--segments a,d] [--cases TC-001,…] [--ledger] [--json] [--out file.json]'); process.exit(2); }
  let A: RunStat, B: RunStat;
  try { A = readRun(args[0], ledger); B = readRun(args[1] ?? args[0], ledger); } catch (e) { console.error((e as Error).message); process.exit(2); }
  const single = args.length === 1, r = compare(A, B, { segments, cases });
  const names = [basename(resolve(args[0])), single ? '' : basename(resolve(args[1]))];
  const segs = (run: RunStat, side: 'a' | 'b') => { const ids = new Set(r.pairs.map(p => p[side].segment)); return run.segments.filter(s => ids.has(s.segment)); };
  const sameSource = A.source === B.source && A.hasTokens;
  const result = { before: { run: names[0], usageFrom: A.source, ...r.before, segments: segs(A, 'a'), afterLastRecord: A.after }, ...(single ? {} : { after: { run: names[1], usageFrom: B.source, ...r.after, segments: segs(B, 'b'), afterLastRecord: B.after },
    differ: r.differ.map(p => ({ id: p.a.id, before: [p.a.result, p.a.disposition].filter(Boolean).join(' / '), after: [p.b.result, p.b.disposition].filter(Boolean).join(' / ') })), onlyBefore: r.onlyBefore, onlyAfter: r.onlyAfter }) };
  if (out) writeFileSync(out, JSON.stringify(result, null, 1));
  if (asJson) console.log(JSON.stringify(result, null, 1));
  else {
    const min = (ms: number) => `${Math.round(ms / 60_000)} min`, M = (n: number) => `${(n / 1e6).toFixed(2)} M`, k = (n: number) => `${Math.round(n / 1000)}k`;
    const pct = (x: number, y: number) => x > 0 ? `${y >= x ? '+' : '−'}${Math.abs((y - x) / x * 100).toFixed(1)}%` : 'n/a';
    const tally = (t: Total) => Object.entries(t.tally).map(([n, v]) => `${v} ${n}`).join(', ') || 'none';
    if (!r.pairs.length) { console.error('No case is recorded in both runs inside what was asked for.'); process.exit(1); }
    const show = (label: string, name: string, t: Total, run: RunStat, side: 'a' | 'b') => {
      console.log(`${label}${name} · ${t.cases} cases (${tally(t)})`);
      console.log(`  AI usage   ${run.hasTokens ? `${M(t.weighted)} weighted tokens in ${t.messages} AI steps, ${t.cases ? (t.messages / t.cases).toFixed(1) : 'n/a'} a case (from ${run.source === 'segment agents' ? "the segment agents' transcripts on this computer" : "the run's ledgers, tokens.jsonl and tokens-codex.jsonl: every session that named the run"})` : 'no transcripts on this computer and no tokens.jsonl in the run folder'}`);
      console.log(`  phone time ${min(t.time)}, of which waiting ${min(t.wait)} (${t.time ? Math.round(t.wait / t.time * 100) : 0}%)`);
      for (const s of segs(run, side)) console.log(`  ${s.segment.padEnd(10)} ${String(s.cases).padStart(3)} cases · ${min(s.time).padStart(7)} (waiting ${min(s.wait)}) · ${M(s.weighted).padStart(8)} · ${String(s.messages).padStart(4)} steps (${s.cases ? (s.messages / s.cases).toFixed(1) : '–'} a case) · context per step ${k(s.ctxMin)} smallest, ${k(s.ctxMedian)} median, ${k(s.ctxMax)} largest${s.starts.length ? ` · ${s.starts.length} agent${s.starts.length > 1 ? 's' : ''} started with ${s.starts.map(k).join(', ')}${s.atFirstCommand.length ? ` and carried ${s.atFirstCommand.map(k).join(', ')} at the first phone command` : ''}` : ''}`);
      // a way that is known costs about three AI steps a case; six or more means the agent is finding its way (run.md step 3)
      if (run.hasTokens && t.cases && t.messages / t.cases >= 6) console.log(`  note: ${(t.messages / t.cases).toFixed(1)} AI steps a case. A run on known routes takes about 3: check that replay.ts wrote flows and last routes for it, and what \`node scripts/recipes.ts <run dir>\` lists.`);
      if (run.after.messages) console.log(`  after the last record (wrap-up, in no case): ${M(run.after.weighted)} in ${run.after.messages} steps`);
    };
    const waitUse = (d: string) => { const ws = loadWaits(resolve(d)).filter(w => w.end !== null), tot = ws.reduce((x, w) => x + (w.end! - w.start), 0), used = ws.reduce((x, w) => x + Math.min(w.usedS * 1000, w.end! - w.start), 0);
      console.log(ws.length ? `  generation waits recorded: ${ws.length}, ${min(tot)}, of which ${min(used)} used for other rows (${tot ? Math.round(used / tot * 100) : 0}%)` : '  generation waits recorded: none (waits.jsonl, from runs made 2026-12-21 or later)'); };
    show(single ? '' : 'Before: ', names[0], r.before, A, 'a');
    waitUse(args[0]);
    if (!single) {
      show('After:  ', names[1], r.after, B, 'b');
      waitUse(args[1]);
      console.log(`Change: AI usage ${sameSource ? pct(r.before.weighted, r.after.weighted) : 'n/a'} · AI steps ${sameSource ? pct(r.before.messages, r.after.messages) : 'n/a'} · phone time ${pct(r.before.time, r.after.time)} · waiting ${pct(r.before.wait, r.after.wait)}`);
      if (A.source !== B.source) console.log('AI usage is not compared: the two runs are counted from different sources (run both where the transcripts are, or pass --ledger).');
      console.log(r.differ.length ? `Results differ on ${r.differ.length} of ${r.pairs.length} cases:` : `Results: the same on all ${r.pairs.length} cases.`);
      for (const p of r.differ) console.log(`  ${p.a.id}: ${[p.a.result, p.a.disposition].filter(Boolean).join(' / ')} → ${[p.b.result, p.b.disposition].filter(Boolean).join(' / ')}`);
      if (r.onlyBefore.length || r.onlyAfter.length) console.log(`Not compared (recorded in one run only): ${r.onlyBefore.length} only before, ${r.onlyAfter.length} only after.`);
    }
  }
}
