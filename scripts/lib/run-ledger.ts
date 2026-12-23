// Run time and token data that every computer sees alike once committed (user, 2026-11-03: the Progress page showed
// different usage on each Mac). Two things used to come from the local machine only:
// - Evidence file times (screenshots, logs, ledger). Screenshots and logs are git-ignored, so only the run machine has
//   them, and a git checkout stamps tracked files with the checkout time. Each file's time is now written once into
//   the run folder's activity.log as "<ISO> file <path>", and the page reads it from there.
// - Claude tokens. Transcripts live in ~/.claude of the machine that ran the session. Each run folder now keeps
//   tokens.jsonl: one line per assistant message (id, time, model, token counts; no text) from the sessions that name
//   the run folder, inside its active spans. Every build adds what this machine sees; the page counts the file.
import { execFileSync } from 'node:child_process';
import { appendFileSync, closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { ownWords, transcriptMessages, transcriptRuns, type Msg } from '../token-usage.ts';

// Tracked files under a run folder that match the last commit. Their mtime is when git checked them out (a pull or a
// clone), not when the run wrote them, so they are never stamped; the run machine stamps each one before it is committed
// (the page rebuilds every 10 s during a run). One git call per build, and only when an unstamped file is seen.
function cleanTracked(dir: string): Set<string> {
  const git = (...a: string[]) => { try { return execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };
  const list = (...a: string[]) => git('ls-files', '-z', '--full-name', ...a, '--', '.').split('\0').filter(Boolean);
  const top = git('rev-parse', '--show-toplevel').trim(); if (!top) return new Set();
  const modified = new Set(list('-m'));
  return new Set(list().filter(f => !modified.has(f)).map(f => join(top, f)));
}

const skipped = new Map<string, number>();   // file → mtime seen as a checkout time (re-checked when it changes)
/** Activity points of a run folder: activity.log lines (with evidence times stamped into it first). `also`: more files
 *  to stamp the same way (the design check's result files in <run>/design/, design-page.ts). */
export function activityPoints(dir: string, also: string[] = [], stamp = true): number[] {
  const act = join(dir, 'activity.log');
  const text = existsSync(act) ? readFileSync(act, 'utf8') : '';
  const stamped = new Set([...text.matchAll(/^\S+ file (.+)$/gm)].map(m => m[1]));
  const walk = (d: string): string[] => existsSync(d) ? readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; }) : [];
  const files = [...walk(join(dir, 'screenshots')), ...walk(join(dir, 'ledger')),
    ...(existsSync(join(dir, 'logs')) ? readdirSync(join(dir, 'logs')).map(f => join(dir, 'logs', f)) : []), ...also.filter(f => existsSync(f))];
  const add: string[] = [];
  let clean: Set<string> | undefined;
  for (const f of files) {
    const rel = relative(dir, f); if (stamped.has(rel)) continue;
    const m = statSync(f).mtimeMs; if (skipped.get(f) === m) continue;
    if ((clean ??= cleanTracked(dir)).has(resolve(f))) { skipped.set(f, m); continue; }
    add.push(`${new Date(m).toISOString()} file ${rel}`);
  }
  if (add.length && stamp) { add.sort(); appendFileSync(act, (text && !text.endsWith('\n') ? '\n' : '') + add.join('\n') + '\n'); }
  const pts: number[] = [];
  for (const l of (text + '\n' + add.join('\n')).split('\n')) { const t = Date.parse(l.split(' ')[0]); if (t) pts.push(t); }
  return pts;
}

export type RunTime = { wall: number; active: number; from: number; to: number; idle: [number, number][]; segments: [string, number][]; cases: { id: string; segment: string; ms: number }[] };
export const hm = (ms: number) => `${Math.floor(ms / 3_600_000)}h ${String(Math.round(ms / 60_000) % 60).padStart(2, '0')}m`;
/** Test time against idle time (gaps over `idleMin` minutes with no activity), per segment and case, from the activity
 *  points and the results' Recorded At (`run-log.ts time`, and the report's time table). `stamp: false` reads the
 *  evidence files' times without stamping them into activity.log, for a check that must write nothing. */
export function runTime(dir: string, rows: Record<string, string>[], idleMin = 15, stamp = true): RunTime | null {
  const pts = activityPoints(dir, [], stamp);
  for (const r of rows) { const t = Date.parse(r['Recorded At']); if (t) pts.push(t); }
  pts.sort((a, b) => a - b);
  if (pts.length < 2) return null;
  const cap = idleMin * 60_000; let active = 0; const idle: [number, number][] = [];
  for (let i = 1; i < pts.length; i++) { const g = pts[i] - pts[i - 1]; if (g <= cap) active += g; else idle.push([pts[i - 1], pts[i]]); }
  const activeBetween = (a: number, b: number) => { let s = 0; for (let i = 1; i < pts.length; i++) { if (pts[i] <= a || pts[i - 1] >= b) continue; const lo = Math.max(pts[i - 1], a), hi = Math.min(pts[i], b); const g = pts[i] - pts[i - 1]; if (g <= cap) s += hi - lo; } return s; };
  const done = rows.filter(r => Date.parse(r['Recorded At'])).sort((a, b) => Date.parse(a['Recorded At']) - Date.parse(b['Recorded At']));
  const seg: Record<string, number> = {}, cases: RunTime['cases'] = []; let prev = pts[0];
  for (const r of done) { const t = Date.parse(r['Recorded At']), a = activeBetween(prev, t), k = r.Segment || '-'; seg[k] = (seg[k] ?? 0) + a; cases.push({ id: r.ID, segment: k, ms: a }); prev = t; }
  return { wall: pts.at(-1)! - pts[0], active, from: pts[0], to: pts.at(-1)!, idle, segments: Object.entries(seg), cases };
}

/** Run folders named in a subagent's brief (its first user message), each with the features whose path names it ('' for
 *  a bare folder name). A segment subagent exists only for its run, so all of its messages belong to that run, also those
 *  before its first device command (reading the plan and skill) and after its last one (the phase wrap-up: eBug drafts,
 *  report), which the activity spans miss (2026-11-11: R2 lost 25 %). Two features can have run folders of the same name
 *  (2026-12-02: Video Enhance and AIGC Watermark both had 2026-12-01-r5-full, and each page counted the other's segment
 *  subagents), so a brief that names the folder under another feature's path is not this feature's. */
const briefMemo = new Map<string, { size: number; runs: Map<string, Set<string>> }>();
function briefRuns(file: string): Map<string, Set<string>> {
  const size = statSync(file).size, c = briefMemo.get(file);
  if (c && c.size === size) return c.runs;
  const runs = new Map<string, Set<string>>();
  // The brief is the first user line, near the top: read the first 256 KB and the whole file only when it is not
  // there (reading every subagent transcript whole made a cold Progress build take about 2.5 s, 2026-12-02).
  const head = (() => { const fd = openSync(file, 'r'); try { const buf = Buffer.alloc(Math.min(size, 256 * 1024)); const n = readSync(fd, buf, 0, buf.length, 0); return buf.toString('utf8', 0, n); } finally { closeSync(fd); } })();
  const lines = head.split('\n'); if (size > 256 * 1024) lines.pop();   // the last line may be cut off
  const firstUser = (ls: string[]) => ls.find(l => l.includes('"user"') && (() => { try { return JSON.parse(l).type === 'user'; } catch { return false; } })());
  const brief = firstUser(lines) ?? (size > 256 * 1024 ? firstUser(readFileSync(file, 'utf8').split('\n')) : undefined);
  for (const line of brief ? [brief] : []) {
    if (!line.includes('"user"')) continue;
    let o: any; try { o = JSON.parse(line); } catch { continue; }
    if (o.type !== 'user') continue;
    for (const m of ownWords(o).matchAll(/(?:library\/([a-z0-9-]+\/[a-z0-9-]+)\/(?:ios|android|pc|mac)\/runs\/)?\b(20\d\d-\d\d-\d\d-[A-Za-z0-9][A-Za-z0-9_-]*)/g))
      (runs.get(m[2]) ?? runs.set(m[2], new Set()).get(m[2])!).add(m[1] ?? '');
    break;
  }
  briefMemo.set(file, { size, runs });
  return runs;
}
/** Whether a brief makes this subagent the run's own: it names the folder under `feature`'s path, or only bare and
 *  under no other feature's path (or no feature is given). */
function briefOwns(file: string, run: string, feature?: string): boolean { return owns(briefRuns(file).get(run), feature); }
/** Whether the features a run folder was named under (`''` = bare) make it this feature's: named under its path, or
 *  only bare (or no feature is given). */
function owns(fs: Set<string> | undefined, feature?: string): boolean {
  if (!fs) return false;
  if (!feature) return true;
  return fs.has(feature) || (fs.has('') && fs.size === 1);
}

// A path that names no feature of the library (a made-up one in a test or an example) is not a second feature.
const LIBRARY = join(import.meta.dirname, '..', '..', 'library');
const isFeature = (f: string) => !f || existsSync(join(LIBRARY, f));
/** Messages of this machine's transcripts by run folder: a session (main transcript plus its subagents) counts for every
 *  run folder its main conversation names in its own words (token-usage.ts ownWords), under `feature`'s path when given or only bare (owns): a session that names
 *  the folder only under another feature's path is that feature's run (2026-12-04, two runs both 2026-12-04-r1-full
 *  at once: each page counted the other's session); a session naming it under several features' paths counts only
 *  through its subagents. Messages of a subagent whose brief names the run (under `feature`'s path when
 *  given, briefOwns) carry `whole: true`: they count for it whatever the activity spans say. */
export function localRunMessages(files: string[], runs: Set<string>, feature?: string): Map<string, (Msg & { whole?: boolean })[]> {
  const groups = new Map<string, string[]>();
  for (const f of files) { const k = f.includes('/subagents/') ? dirname(dirname(f)) : f.replace(/\.jsonl$/, ''); (groups.get(k) ?? groups.set(k, []).get(k)!).push(f); }
  const out = new Map<string, (Msg & { whole?: boolean })[]>();
  for (const fs of groups.values()) {
    // The session's own conversation decides (2026-12-14): a subagent that only looked into a run folder (an `ls` from
    // an eBug session's helper) made its whole session count toward that run. Subagents count through their brief.
    const by = new Map<string, Set<string>>(), name = (r: string, x: string) => (by.get(r) ?? by.set(r, new Set()).get(r)!).add(x);
    for (const f of fs) {
      if (!f.includes('/subagents/')) { for (const [r, feats] of transcriptRuns(f)) if (runs.has(r)) for (const x of feats) if (isFeature(x)) name(r, x); }
      // a subagent briefed for the run makes its session the run's orchestrator
      else for (const r of runs) if (briefOwns(f, r, feature)) name(r, feature ?? '');
    }
    if (!by.size) continue;
    const msgs = transcriptMessages(fs);
    for (const [r, feats] of by) {
      const whole = new Set(fs.filter(f => f.includes('/subagents/') && briefOwns(f, r, feature)).flatMap(f => transcriptMessages([f]).map(m => m.id)));
      // A session that names the folder under two or more features' paths (one that looked into both runs) cannot be
      // told apart: only its subagents whose brief names this run count.
      const all = owns(feats, feature) && [...feats].filter(Boolean).length <= 1;
      const pick = all ? msgs : msgs.filter(m => whole.has(m.id));
      if (pick.length) (out.get(r) ?? out.set(r, []).get(r)!).push(...pick.map(m => whole.has(m.id) ? { ...m, whole: true } : m));
    }
  }
  return out;
}

/** Ids of every message in this machine's sessions whose main transcript is still here: the messages this machine can
 *  judge. A ledger line with one of these ids that localRunMessages no longer gives the run is dropped (syncTokens
 *  `prune`); a line from another computer, or from a session whose main transcript is gone, is kept. */
export function localKnown(files: string[]): Set<string> {
  const have = new Set(files.filter(f => !f.includes('/subagents/')).map(f => f.replace(/\.jsonl$/, '')));
  return new Set(transcriptMessages(files.filter(f => have.has(f.includes('/subagents/') ? dirname(dirname(f)) : f.replace(/\.jsonl$/, '')))).map(m => m.id));
}

const ledgerCache = new Map<string, { size: number; byId: Map<string, Msg> }>();
/** The run folder's tokens.jsonl merged with `local` (messages this machine sees for it); new or changed messages are
 *  appended. Returns every message of the ledger, last line per id.
 *  `prune` keeps the ledger to the current rule (2026-12-14): the ledger only ever grew, so a message an earlier rule
 *  (or a page server still running older code) gave the run stayed there for good: 18 of 68 ledgers held 168M weighted
 *  tokens of other sessions. A line whose id is in `known` (localKnown) and not among `mine` (every message
 *  localRunMessages gives this run, before the span filter) is removed and the file rewritten. */
export function syncTokens(file: string, local: Msg[], prune?: { known: Set<string>; mine: Msg[] }): Msg[] {
  const size = existsSync(file) ? statSync(file).size : 0;
  let c = ledgerCache.get(file);
  if (!c || c.size !== size) {
    const byId = new Map<string, Msg>();
    if (size) for (const l of readFileSync(file, 'utf8').split('\n')) {
      if (!l) continue;
      try { const o = JSON.parse(l); byId.set(o.id, { id: o.id, ts: o.ts, t: Date.parse(o.ts), model: o.model, input: o.input, cacheWrite: o.cacheWrite, cacheRead: o.cacheRead, output: o.output }); } catch {}
    }
    c = { size, byId }; ledgerCache.set(file, c);
  }
  if (prune) {
    const mine = new Set(prune.mine.map(m => m.id)), gone = [...c.byId.keys()].filter(id => prune.known.has(id) && !mine.has(id));
    if (gone.length) {
      for (const id of gone) c.byId.delete(id);
      const kept = readFileSync(file, 'utf8').split('\n').filter(l => { if (!l) return false; try { return c!.byId.has(JSON.parse(l).id); } catch { return true; } });
      writeFileSync(file, kept.length ? kept.join('\n') + '\n' : ''); c.size = statSync(file).size;
    }
  }
  // A transcript can hold one message ID twice (a streamed partial with zero counts, then the final one): keep the
  // larger, or each build sees one of them as changed and appends both again, forever (2026-11-11)
  const sum = (m: Msg) => m.input + m.cacheWrite + m.cacheRead + m.output;
  const best = new Map<string, Msg>();
  for (const m of local) { const o = best.get(m.id); if (!o || sum(m) >= sum(o)) best.set(m.id, m); }
  const add: string[] = [];
  for (const m of best.values()) {
    const o = c.byId.get(m.id);
    if (o && o.input === m.input && o.cacheWrite === m.cacheWrite && o.cacheRead === m.cacheRead && o.output === m.output) continue;
    c.byId.set(m.id, m);
    add.push(JSON.stringify({ id: m.id, ts: m.ts, model: m.model, input: m.input, cacheWrite: m.cacheWrite, cacheRead: m.cacheRead, output: m.output }));
  }
  if (add.length) { appendFileSync(file, add.join('\n') + '\n'); c.size = statSync(file).size; }
  return [...c.byId.values()];
}
