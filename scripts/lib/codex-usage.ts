// AI usage of a run made with Codex (2026-12-15). tokens.jsonl is built from Claude Code transcripts only, so a run
// Codex made showed no usage of its own (R4 of an Android table, 2026-12-14: 11 Claude lines, and a hand-made usage.csv).
// Codex keeps one rollout file per thread in ~/.codex/sessions/<y>/<m>/<d>/rollout-*.jsonl; each model response is one
// `token_usage_record` line (response id, model, counters), and the first line (`session_meta`) gives the thread's id,
// its session, its parent and the folder it worked in. Codex compresses its older rollouts to rollout-*.jsonl.zst;
// they are read the same way (2026-12-16: a month of sessions, 450 files, gave no rate because they were passed over).
//   counters   Codex counts cached input inside input_tokens, and reasoning inside output_tokens. A ledger line keeps
//              the ledger's fields: input = input_tokens − cached_input_tokens − cache_write_input_tokens, cacheRead =
//              cached_input_tokens, cacheWrite = cache_write_input_tokens, output = output_tokens; id = the response id.
//   which run  A thread the orchestrator spawned (a segment's worker) belongs whole to the first run folder its own
//              tool calls name (its brief is encrypted in the log, and its first command reads `<run dir>/briefs/…`),
//              when it worked on a run: it recorded a result or a checkpoint or drove the phone (ACTS). Looking into
//              a run is not working on it. The first thread of a session (the orchestrator) counts for the run folders
//              its user's words name, those its tool calls name when it worked on a run itself, and the runs of the
//              workers it spawned, inside the run's active spans. An approval
//              reviewer's thread (「guardian」) counts as the thread it reviews. A run folder named under another
//              feature's path is that feature's.
//   ledger     <run dir>/tokens-codex.jsonl, same line format as tokens.jsonl, written by `run-log.ts <run dir> usage
//              --write` (and `report-tables --write`) on the computer that ran the run, committed with it. It is a
//              second file on purpose: the Progress page turns tokens.jsonl into a share of the Claude seat, which
//              Codex usage is no part of.
//   weighting  MODEL_WEIGHTS: each vendor's own price ratios, so a run's usage is in 「input-token equivalents」 of the
//              model that made it. Claude's are the Progress page's (usage-estimate.ts W). Codex's are the published
//              GPT-5 ratios (cached input 0.1, output 8) with scale 1: an assumption until the team sets the price of
//              the model in use against Claude's (scale = its input price ÷ the Claude model's input price).
//              A usage record that names no model (Codex before 2026-12-08) takes its turn's model, and is weighed
//              as Codex's whatever it is called: 890 such records were weighed by Claude's ratios until 2026-12-15.
import { createHash } from 'node:crypto';
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { zstdDecompressSync } from 'node:zlib';
import { ROOT } from './library.ts';
import { activityPoints, syncTokens } from './run-ledger.ts';
import type { Msg } from '../token-usage.ts';

export type Weights = { vendor: string; match: RegExp; input: number; cacheWrite: number; cacheRead: number; output: number; scale: number; assumed?: string };
export const MODEL_WEIGHTS: Weights[] = [
  { vendor: 'Codex', match: /^(gpt|codex|o\d)/i, input: 1, cacheWrite: 1, cacheRead: 0.1, output: 8, scale: 1, assumed: 'GPT-5 price ratios, scale 1 against Claude' },
  { vendor: 'Claude', match: /./, input: 1, cacheWrite: 1.25, cacheRead: 0.1, output: 5, scale: 1 },
];
export const weightsOf = (model: string) => MODEL_WEIGHTS.find(w => w.match.test(model ?? ''))!;
/** A message's weight by its own model's price ratios (a Claude message weighs what usage-estimate.ts `weight` gives). */
export const weightOf = (m: Pick<Msg, 'model' | 'input' | 'cacheWrite' | 'cacheRead' | 'output'>) => { const w = weightsOf(m.model); return (m.input * w.input + m.cacheWrite * w.cacheWrite + m.cacheRead * w.cacheRead + m.output * w.output) * w.scale; };

export const codexHome = () => process.env.CODEX_HOME || join(homedir(), '.codex');
type Named = { feature: string; run: string; by: 'user' | 'tool' };
/** One reading of a plan limit, as Codex logs it with every response: the window's length, when it resets, % used. */
export type Limit = { t: number; minutes: number; resetsAt: number; pct: number; plan: string };
type Rollout = { file: string; id: string; fileId: string; session: string; parent: string; kind: 'root' | 'spawned' | 'guardian'; cwd: string; msgs: Msg[]; named: Named[]; acts: boolean; limits: Limit[] };

const RUN_RE = /(?:library\/([a-z0-9-]+\/[a-z0-9-]+)\/(?:ios|android|pc|mac)\/runs\/)?\b(20\d\d-\d\d-\d\d-[A-Za-z0-9][A-Za-z0-9_-]*)/g;
// Working on a run, as against looking into one: a call that records a result or a checkpoint, or drives the phone.
// It must be the command itself (`node scripts/…`): a review session names the same scripts in `git diff` and `nl`.
const ACTS = /node\s+scripts\/run-log\.ts[^\n]{0,240}?\b(set|checkpoint|init|gate|carry|wrapup|observe)\b|node\s+scripts\/(device(-android)?|app-setup)\.ts\b/;
/** One usage record as a ledger message. */
export const UNKNOWN_MODEL = 'codex-unknown';
export function codexMsg(o: any, model = UNKNOWN_MODEL): Msg | null {
  const p = o?.payload, u = p?.usage, ts: string = o?.timestamp ?? '';
  if (!u || !p.response_id || !ts) return null;
  const cached = u.cached_input_tokens ?? 0, write = u.cache_write_input_tokens ?? 0;
  return { id: p.response_id, t: Date.parse(ts), ts, model: p.model ?? model, input: Math.max(0, (u.input_tokens ?? 0) - cached - write), cacheWrite: write, cacheRead: cached, output: u.output_tokens ?? 0 };
}
// what a user typed, not what the app put in front of it (the AGENTS.md copy, context blocks, a reviewer's transcript)
const typed = (text: string) => !/^\s*(# AGENTS\.md instructions|<|The following is the Codex agent history)/.test(text);

/** Parse a rollout's text: its thread, its usage records, and the run folders its user's words and tool calls name, in order. */
export type { Rollout };
export function parseRollout(file: string, text: string | Iterable<string>): Rollout | null {
  let meta: any, acts = false, model: string | undefined; const msgs: Msg[] = [], named: Named[] = [], limits: Limit[] = [];
  for (const line of typeof text === 'string' ? text.split('\n') : text) {
    if (!line) continue;
    const head = line.slice(0, 160);
    if (head.includes('"session_meta"')) { try { meta ??= JSON.parse(line).payload; } catch {} continue; }
    // a usage record of an older Codex names no model: it is the model of the turn it was made in
    if (head.includes('"turn_context"')) { model = /"model":"([^"]+)"/.exec(line)?.[1] ?? model; continue; }
    if (head.includes('"token_usage_record"')) { try { const m = codexMsg(JSON.parse(line), model); if (m) msgs.push(m); } catch {} continue; }
    if (head.includes('"event_msg"') && line.slice(0, 400).includes('"token_count"')) {
      // the account's limits at this moment; only a change is kept (a reading comes with every response)
      try { const o = JSON.parse(line), rl = o.payload?.rate_limits, t = Date.parse(o.timestamp);
        for (const w of [rl?.primary, rl?.secondary]) if (w && typeof w.used_percent === 'number' && w.window_minutes && t) {
          const last = [...limits].reverse().find(x => x.minutes === w.window_minutes);
          if (!last || last.pct !== w.used_percent || Math.abs(last.resetsAt - w.resets_at) > 120) limits.push({ t, minutes: w.window_minutes, resetsAt: w.resets_at ?? 0, pct: w.used_percent, plan: rl.plan_type ?? '' });
        } } catch {}
      continue;
    }
    if (!head.includes('"response_item"')) continue;
    if (!acts && ACTS.test(line) && /"type":"(function_call|custom_tool_call)"/.test(line)) acts = true;
    RUN_RE.lastIndex = 0; const names = RUN_RE.test(line); RUN_RE.lastIndex = 0; if (!names) continue;
    let p: any; try { p = JSON.parse(line).payload; } catch { continue; }
    const add = (s: string, by: Named['by']) => { for (const m of s.matchAll(RUN_RE)) named.push({ feature: m[1] ?? '', run: m[2], by }); };
    if (p?.type === 'message' && p.role === 'user') { for (const c of Array.isArray(p.content) ? p.content : []) if (typeof c?.text === 'string' && typed(c.text)) add(c.text, 'user'); }
    else if (p?.type === 'function_call' || p?.type === 'custom_tool_call') add(String(p.arguments ?? p.input ?? ''), 'tool');
  }
  if (!meta?.id) return null;
  const src = meta.source, kind = src?.subagent?.thread_spawn ? 'spawned' : src?.subagent ? 'guardian' : 'root';
  return { file, id: meta.id, fileId: /([0-9a-f]{8}-[0-9a-f-]{27})\.jsonl(\.zst)?$/.exec(file)?.[1] ?? meta.id, session: meta.session_id ?? meta.id, parent: meta.parent_thread_id ?? '', kind, cwd: meta.cwd ?? '', msgs, named, acts, limits };
}

// A rollout is read whole when its size or time changed, and what was read is kept on disk (a run's are 130 MB).
const diskDir = join(ROOT, 'node_modules', '.cache', 'spec-agent-v2-codex'), CACHE_V = 5;
const ROLLOUT = /^rollout-.*\.jsonl(\.zst)?$/, MAX_LINE = 0x1fffffe8;
/** A rollout's lines, one string each: a compressed rollout can be longer unpacked than one string may be (a
 *  session with many screenshots: over 512 MB). A single line that long is passed over. */
export function* rolloutLines(file: string): Generator<string> {
  const raw = readFileSync(file), buf = file.endsWith('.zst') ? zstdDecompressSync(raw) : raw;
  for (let a = 0; a < buf.length;) { let b = buf.indexOf(10, a); if (b < 0) b = buf.length; if (b > a && b - a < MAX_LINE) yield buf.toString('utf8', a, b); a = b + 1; }
}
const memo = new Map<string, { key: string; r: Rollout | null }>();
function readRollout(file: string): Rollout | null {
  let st; try { st = statSync(file); } catch { return null; }
  const key = `${st.size}|${st.mtimeMs}`, was = memo.get(file);
  if (was?.key === key) return was.r;
  const disk = join(diskDir, createHash('sha1').update(file).digest('hex').slice(0, 16) + '.json');
  let r: Rollout | null | undefined;
  try { const o = JSON.parse(readFileSync(disk, 'utf8')); if (o.v === CACHE_V && o.key === key && o.file === file) r = o.r; } catch {}
  if (r === undefined) {
    r = parseRollout(file, rolloutLines(file));
    try { mkdirSync(diskDir, { recursive: true }); writeFileSync(disk, JSON.stringify({ v: CACHE_V, key, file, r })); } catch {}
  }
  memo.set(file, { key, r });
  return r;
}
/** The folder a rollout worked in, from its first line (read alone: the line is some tens of KB, the file tens of MB).
 *  A compressed rollout has no first line to read alone: its folder comes from the whole reading, kept on disk. */
function rolloutCwd(file: string): string {
  const fd = openSync(file, 'r');
  try {
    let text = ''; const buf = Buffer.alloc(65536);
    for (let pos = 0; pos < 4 * 1024 * 1024;) { const n = readSync(fd, buf, 0, buf.length, pos); if (!n) break; text += buf.toString('utf8', 0, n); pos += n; if (text.includes('\n')) break; }
    return /"cwd":"((?:[^"\\]|\\.)*)"/.exec(text.split('\n')[0])?.[1] ?? '';
  } catch { return ''; } finally { closeSync(fd); }
}
const cwdMemo = new Map<string, string>();
/** Every Codex rollout on this computer, whatever folder it worked in: all of them draw on the one plan. */
export function allCodexRollouts(home = codexHome()): string[] {
  if (process.env.NODE_TEST_CONTEXT && home === codexHome()) return [];
  const out: string[] = [], walk = (d: string, depth: number) => { for (const e of existsSync(d) ? readdirSync(d, { withFileTypes: true }) : []) { if (e.isDirectory() && depth < 4) walk(join(d, e.name), depth + 1); else if (ROLLOUT.test(e.name)) out.push(join(d, e.name)); } };
  walk(join(home, 'sessions'), 0);
  return out.sort();
}
/** This computer's Codex rollouts that worked in `root`. None under `node --test`, so a test never reads the real ones. */
export function codexRollouts(root = ROOT, home = codexHome()): string[] {
  if (process.env.NODE_TEST_CONTEXT && home === codexHome()) return [];
  const out: string[] = [], walk = (d: string, depth: number) => { for (const e of existsSync(d) ? readdirSync(d, { withFileTypes: true }) : []) { if (e.isDirectory() && depth < 4) walk(join(d, e.name), depth + 1); else if (ROLLOUT.test(e.name)) out.push(join(d, e.name)); } };
  walk(join(home, 'sessions'), 0);
  const want = resolve(root);
  return out.sort().filter(f => { let c = cwdMemo.get(f); if (c === undefined) cwdMemo.set(f, c = f.endsWith('.zst') ? readRollout(f)?.cwd ?? '' : rolloutCwd(f)); return c === want; });
}

const owns = (n: Named, feature?: string) => !feature || !n.feature || n.feature === feature;
/** Messages of these rollouts by run folder, as run-ledger.ts localRunMessages gives Claude's: `whole` on a worker's
 *  (and its reviewer's) messages, which count whatever the activity spans say. `runs`: every run folder of the table,
 *  not only the one asked about: a worker belongs to the first of them it names, and a name that is no run folder (an
 *  eBug batch is dated the same way) is passed over. */
export function codexRunMessages(files: string[], runs: Set<string>, feature?: string, read: (f: string) => Rollout | null = readRollout): Map<string, (Msg & { whole?: boolean })[]> {
  const all = files.map(read).filter((r): r is Rollout => !!r), byId = new Map<string, Rollout[]>();
  for (const r of all) for (const id of new Set([r.id, r.fileId])) (byId.get(id) ?? byId.set(id, []).get(id)!).push(r);
  // a thread resumed in a later file is one thread
  const thread = (r: Rollout) => [...new Set([...(byId.get(r.id) ?? []), ...(byId.get(r.fileId) ?? [])])].sort((a, b) => a.file.localeCompare(b.file));
  // The run a worker belongs to: the first run folder its tool calls name, when it worked on a run (ACTS: a session
  // that only read two runs to compare them is neither's). A thread a worker spawned (the wrap-up's knowledge pass)
  // that names the same run is that run's too.
  const wholeRun = (r: Rollout, seen = new Set<string>()): string | undefined => {
    if (r.kind !== 'spawned' || seen.has(r.id)) return undefined; seen.add(r.id);
    const t = thread(r), first = t.flatMap(x => x.named).find(n => n.by === 'tool' && runs.has(n.run));
    if (!first || !owns(first, feature)) return undefined;
    if (t.some(x => x.acts)) return first.run;
    const p = byId.get(r.parent)?.[0];
    return p && wholeRun(p, seen) === first.run ? first.run : undefined;
  };
  const out = new Map<string, Map<string, Msg & { whole?: boolean }>>();
  const give = (run: string, r: Rollout, whole: boolean) => { const m = out.get(run) ?? out.set(run, new Map()).get(run)!; for (const x of r.msgs) if (whole || !m.has(x.id)) m.set(x.id, whole ? { ...x, whole: true } : x); };
  const claims = (r: Rollout, seen = new Set<string>()): { run: string; whole: boolean }[] => {
    if (seen.has(r.id)) return []; seen.add(r.id);
    if (r.kind === 'guardian') { const p = byId.get(r.parent)?.[0]; return p ? claims(p, seen) : []; }
    if (r.kind === 'spawned') { const run = wholeRun(r); return run ? [{ run, whole: true }] : []; }
    const t = thread(r), acting = t.some(x => x.acts);
    const mine = new Set(t.flatMap(x => x.named).filter(n => runs.has(n.run) && owns(n, feature) && (n.by === 'user' || acting)).map(n => n.run));
    for (const w of all) if (w.kind === 'spawned' && w.session === r.session) { const run = wholeRun(w); if (run) mine.add(run); }
    return [...mine].map(run => ({ run, whole: false }));
  };
  for (const r of all) for (const c of claims(r)) give(c.run, r, c.whole);
  return new Map([...out].map(([run, m]) => [run, [...m.values()].sort((a, b) => a.t - b.t)]));
}

// ---- the Codex plan's limits ----
// A Claude run's share of the seat is estimated from a calibrated token rate (usage-estimate.ts). Codex needs no
// outside calibration: every response is logged with the account's limit reading (% used of each window, when it
// resets). So for each limit window a run falls in:
//   account   the reading at the run's first and last response: what the whole account used meanwhile (whole
//             percents, and it includes anyone else on the account)
//   rate      % of the plan per weighted token, per model, from every one-point rise this computer has logged
//             (`codexCalibration`). The reading is a whole percent, so the only moments its true value is known are
//             the responses at which it rises: between two rises in a row the account used exactly one point. Each
//             such interval gives the weighted tokens this computer used for one point; an interval belongs to the
//             model that used most of them. Someone else's use of the account, and a reading that arrives late,
//             can only shorten an interval, so a model's clean intervals are its longer ones: its rate is 1 ÷ the
//             upper quartile of its intervals (`perPoint`), and 1 ÷ their median is kept as the high figure
//             (gpt-6.3-astra, 8 intervals: 2.38, 2.57, 2.60 and 2.61 M, and four scattered from 0.09 to 1.53 M).
//             A run's estimate is each response's weighted tokens × its model's rate.
//   unmetered the approval reviewer (model `codex-auto-review`) is no part of the plan's reading and of no
//             estimate: with it, one point took 4.1 M and 4.2 M weighted tokens in R4's two intervals; without it
//             2.57 M and 2.60 M, as the runs with no reviewer (2.38 M, 2.61 M).
// Until 2026-12-15 the rate was the rise of the run's own window ÷ the tokens in it, from the window's first reading
// (not a rise, so up to a point off in a rise of four) and with whatever else ran in the window (another model, the
// reviewer): two runs of one model in one week got 0.40 and 0.50 % per million. A model with no interval of its own
// yet still gets that figure, from the first rise to the last one before the run ended (`basis.kind` 'window').
// Rates differ by model (December 2026, weekly window: gpt-6.2-astra 1.09 % per million weighted tokens over 22
// intervals, gpt-6.3-astra 0.39 over 8), so one model's rate is never used for another.
export const UNMETERED = /^codex-auto-review/;
/** A model's rate for one kind of window: `perPoint` weighted tokens for one point of the plan (the upper quartile
 *  of `ticks` intervals; `median` is their median, the high figure of an estimate), read from `from` to `to`. */
export type Calibration = { model: string; minutes: number; plan: string; ticks: number; perPoint: number; median: number; from: number; to: number };
export type LimitWindow = { minutes: number; resetsAt: number; plan: string; run: { from: number; to: number; pctFrom: number; pctTo: number };
  basis: { kind: 'model' | 'window'; model?: string; ticks?: number; perPoint?: number; median?: number; from: number; to: number; pctFrom?: number; pctTo?: number; weighted?: number };
  rate: number | null; rates?: Record<string, number> };
export type CodexLimits = { at: string; windows: LimitWindow[] };
export const CODEX_LIMITS = 'codex-limits.json';
const sameWindow = (a: Limit, b: Limit) => a.minutes === b.minutes && Math.abs(a.resetsAt - b.resetsAt) <= 120;
/** The limit windows these rollouts saw, each with its readings in time order and its rises (the first reading of
 *  each higher percent; several threads log the same reading). */
function limitWindows(all: Rollout[]): { readings: Limit[]; rises: Limit[] }[] {
  const groups: Limit[][] = [];
  for (const x of all.flatMap(r => r.limits ?? []).sort((a, b) => a.t - b.t || a.pct - b.pct)) { const g = groups.find(g => sameWindow(g[0], x)); if (g) g.push(x); else groups.push([x]); }
  return groups.map(readings => { const rises: Limit[] = []; let top = readings[0].pct; for (const x of readings.slice(1)) if (x.pct > top) { rises.push(x); top = x.pct; } return { readings, rises }; });
}
const metered = (all: Rollout[]) => { const byId = new Map<string, Msg>(); for (const r of all) for (const m of r.msgs) if (!UNMETERED.test(m.model)) byId.set(m.id, m); return [...byId.values()].sort((a, b) => a.t - b.t); };
const quantile = (sorted: number[], q: number) => { const i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo); };
/** Each model's rate per kind of window and plan, from the one-point rises of these rollouts up to `upTo`. */
export function codexCalibration(files: string[], read: (f: string) => Rollout | null = readRollout, upTo = Infinity): Calibration[] {
  const all = files.map(read).filter((r): r is Rollout => !!r), local = metered(all);
  const by = new Map<string, { model: string; minutes: number; plan: string; per: number[]; from: number; to: number }>();
  for (const { readings, rises } of limitWindows(all)) {
    let prev: Limit | null = null, prevPct = readings[0].pct;
    for (const x of rises) {
      // one point exactly, from a rise to the next: a jump of several points was not watched
      if (prev && x.pct - prevPct === 1 && x.t <= upTo) {
        const w = new Map<string, number>(); let sum = 0;
        for (const m of local) if (m.t > prev.t && m.t <= x.t) { const v = weightOf(m); w.set(m.model, (w.get(m.model) ?? 0) + v); sum += v; }
        const model = [...w].sort((a, b) => b[1] - a[1])[0]?.[0];
        if (model && sum > 0) { const k = `${model}|${x.minutes <= 360 ? 'h5' : 'week'}|${x.plan}`, c = by.get(k) ?? by.set(k, { model, minutes: x.minutes, plan: x.plan, per: [], from: prev.t, to: x.t }).get(k)!; c.per.push(sum); c.from = Math.min(c.from, prev.t); c.to = Math.max(c.to, x.t); }
      }
      prev = x; prevPct = x.pct;
    }
  }
  return [...by.values()].map(c => { const s = c.per.sort((a, b) => a - b); return { model: c.model, minutes: c.minutes, plan: c.plan, ticks: s.length, perPoint: Math.round(quantile(s, 0.75)), median: Math.round(quantile(s, 0.5)), from: c.from, to: c.to }; });
}
/** The limit windows a run's Codex responses fall in, with the account's readings and the rates (above). */
export function codexLimits(runMsgs: Msg[], files: string[], read: (f: string) => Rollout | null = readRollout): CodexLimits {
  const all = files.map(read).filter((r): r is Rollout => !!r), local = metered(all), cal = codexCalibration(files, read);
  const windows: LimitWindow[] = [], t0 = Math.min(...runMsgs.map(m => m.t)), t1 = Math.max(...runMsgs.map(m => m.t));
  // the run's model: the one that used most of its metered tokens
  const used = new Map<string, number>(); for (const m of runMsgs) if (!UNMETERED.test(m.model)) used.set(m.model, (used.get(m.model) ?? 0) + weightOf(m));
  const main = [...used].sort((a, b) => b[1] - a[1])[0]?.[0];
  const groups = runMsgs.length ? limitWindows(all) : [];
  // The window in force at a moment is the one last read before it (the plan can start a new window before the old
  // one's reset time). Only a change of the reading is kept, so a run's windows are the one in force when it began
  // and any read while it ran, whether or not the reading moved meanwhile (a short run after the last rise had no
  // window and no estimate).
  const inForce = (short: boolean) => groups.filter(x => (x.readings[0].minutes <= 360) === short && x.readings[0].t <= t0).sort((a, b) => b.readings.findLast(r => r.t <= t0)!.t - a.readings.findLast(r => r.t <= t0)!.t)[0];
  for (const grp of groups) {
    const { readings: g, rises } = grp, end = g[0].resetsAt * 1000, start = end - g[0].minutes * 60_000;
    if (t1 <= start || t0 >= end || !(grp === inForce(g[0].minutes <= 360) || g.some(x => x.t > t0 && x.t <= t1))) continue;
    const from = [...g].reverse().find(x => x.t <= t0) ?? g[0], to = [...g].reverse().find(x => x.t <= t1) ?? from, plan = to.plan;
    const mine = cal.filter(c => (c.minutes <= 360) === (g[0].minutes <= 360) && c.plan === plan), rates = Object.fromEntries(mine.map(c => [c.model, 1 / c.perPoint]));
    const c = mine.find(c => c.model === main);
    let basis: LimitWindow['basis'], rate: number | null;
    if (c) { basis = { kind: 'model', model: c.model, ticks: c.ticks, perPoint: c.perPoint, median: c.median, from: c.from, to: c.to }; rate = 1 / c.perPoint; }
    else {
      // no interval of this model yet: the window's own rise, from its first rise to the last one the run saw
      // (to the last one read, for a run too short to have seen two)
      const seen = rises.filter(x => x.t <= t1), span = seen.length > 1 ? seen : rises, a = span[0], b = span.at(-1);
      const weighted = a && b ? local.filter(m => m.t > a.t && m.t <= b.t).reduce((s, m) => s + weightOf(m), 0) : 0;
      rate = a && b && weighted > 0 && b.pct > a.pct ? (b.pct - a.pct) / weighted : null;
      basis = { kind: 'window', from: a?.t ?? g[0].t, to: b?.t ?? g[0].t, pctFrom: a?.pct ?? g[0].pct, pctTo: b?.pct ?? g[0].pct, weighted: Math.round(weighted) };
    }
    windows.push({ minutes: g[0].minutes, resetsAt: g[0].resetsAt, plan, run: { from: from.t, to: to.t, pctFrom: from.pct, pctTo: to.pct }, basis, rate, rates });
  }
  return { at: new Date().toISOString(), windows };
}
export const readCodexLimits = (runDir: string): CodexLimits | null => { try { return JSON.parse(readFileSync(join(runDir, CODEX_LIMITS), 'utf8')); } catch { return null; } };
/** A message's share of each kind of window, in % of the Codex plan: `h5` a window of up to 6 hours, `week` a longer
 *  one. By its own model's rate, else the run's; the approval reviewer's messages are no part of the plan (0). */
export function codexShare(limits: CodexLimits | null, m: Msg): { h5: number | null; week: number | null } {
  const out: { h5: number | null; week: number | null } = { h5: null, week: null };
  for (const w of limits?.windows ?? []) {
    const end = w.resetsAt * 1000, rate = w.rates?.[m.model] ?? w.rate; if (rate == null || m.t >= end || m.t < end - w.minutes * 60_000) continue;
    const k = w.minutes <= 360 ? 'h5' : 'week'; out[k] = (out[k] ?? 0) + (UNMETERED.test(m.model) ? 0 : weightOf(m) * rate);
  }
  return out;
}

export const CODEX_LEDGER = 'tokens-codex.jsonl';
const IDLE = 15 * 60_000;
/** A run's active spans (gaps of up to 15 min between activity points), read without stamping anything. */
function spans(runDir: string, rows: Record<string, string>[]): [number, number][] {
  const pts = activityPoints(runDir, [], false);
  for (const r of rows) { const t = Date.parse(r['Recorded At']); if (t) pts.push(t); }
  pts.sort((a, b) => a - b);
  const out: [number, number][] = [];
  for (let i = 1; i < pts.length; i++) if (pts[i] - pts[i - 1] <= IDLE) { const l = out.at(-1); if (l && l[1] === pts[i - 1]) l[1] = pts[i]; else out.push([pts[i - 1], pts[i]]); }
  return out;
}
/** A discarded run may have used this exact path. Keep whole workers inside the replacement run. */
export function codexMessagesForRun(runDir: string, runs: Set<string>, feature?: string, files = codexRollouts()) {
  const messages = codexRunMessages(files, runs, feature).get(basename(resolve(runDir))) ?? [];
  const boundary = join(runDir, 'codex-start.txt');
  if (!existsSync(boundary)) return messages;
  const start = Date.parse(readFileSync(boundary, 'utf8').trim());
  if (!Number.isFinite(start)) throw new Error(`Invalid run start in ${boundary}`);
  return messages.filter(m => m.t >= start);
}

/** Add this computer's Codex usage of a run to its tokens-codex.jsonl (and drop lines this computer's rollouts show
 *  are not the run's). Returns how many lines the ledger then holds and how many were new. */
export function syncCodex(runDir: string, feature: string, rows: Record<string, string>[], files = codexRollouts()): { file: string; lines: number; added: number } {
  const file = join(runDir, CODEX_LEDGER), run = basename(resolve(runDir));
  const runsDir = resolve(runDir, '..'), all = new Set([run, ...readdirSync(runsDir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name)]);
  const mine = codexMessagesForRun(runDir, all, feature || undefined, files), sp = spans(runDir, rows);
  const local = mine.filter(m => m.whole || sp.some(([a, b]) => m.t > a && m.t <= b));
  if (!local.length && !existsSync(file)) return { file, lines: 0, added: 0 };
  const before = syncTokens(file, []).length;
  const known = new Set(files.flatMap(f => readRollout(f)?.msgs.map(m => m.id) ?? []));
  const after = syncTokens(file, local, { known, mine: local }).length;
  // the plan's limits as this computer's logs give them, kept with the ledger so every computer shows the same %
  if (local.length) {
    const lim = codexLimits(local, allCodexRollouts()), was = readCodexLimits(runDir), same = (x: CodexLimits | null) => JSON.stringify(x?.windows ?? null);
    if (lim.windows.length && same(lim) !== same(was)) writeFileSync(join(runDir, CODEX_LIMITS), JSON.stringify(lim, null, 1) + '\n');
  }
  return { file, lines: after, added: Math.max(0, after - before) };
}

export type UsageRow = { segment: string; vendor: string; models: string[]; messages: number; input: number; cacheWrite: number; cacheRead: number; output: number; weighted: number };
export const readLedger = (file: string): Msg[] => {
  const byId = new Map<string, Msg>();
  for (const l of existsSync(file) ? readFileSync(file, 'utf8').split('\n') : []) { if (!l) continue; try { const o = JSON.parse(l); byId.set(o.id, { ...o, t: Date.parse(o.ts) }); } catch {} }
  return [...byId.values()];
};
/** A run's AI usage from its two ledgers, per segment and vendor. A message counts for the segment of the next case
 *  recorded after it; after the last one it is the wrap-up's. */
export function runUsage(runDir: string, rows: Record<string, string>[]): { rows: UsageRow[]; assumed: string[] } {
  const msgs = [...readLedger(join(runDir, 'tokens.jsonl')), ...readLedger(join(runDir, CODEX_LEDGER))];
  const recs = rows.map(r => ({ t: Date.parse(r['Recorded At']), seg: r.Segment || '-' })).filter(r => r.t).sort((a, b) => a.t - b.t);
  const order = [...new Set(rows.map(r => r.Segment || '-')), 'wrap-up'], by = new Map<string, UsageRow>(), assumed = new Set<string>();
  for (const m of msgs) {
    const w = weightsOf(m.model), seg = recs.find(r => r.t >= m.t)?.seg ?? 'wrap-up', k = `${seg}|${w.vendor}`;
    const u = by.get(k) ?? by.set(k, { segment: seg, vendor: w.vendor, models: [], messages: 0, input: 0, cacheWrite: 0, cacheRead: 0, output: 0, weighted: 0 }).get(k)!;
    if (!u.models.includes(m.model)) u.models.push(m.model);
    u.messages++; u.input += m.input; u.cacheWrite += m.cacheWrite; u.cacheRead += m.cacheRead; u.output += m.output; u.weighted += weightOf(m);
    if (w.assumed) assumed.add(`${w.vendor}: ${w.assumed}`);
  }
  return { rows: [...by.values()].sort((a, b) => order.indexOf(a.segment) - order.indexOf(b.segment) || a.vendor.localeCompare(b.vendor)), assumed: [...assumed] };
}
