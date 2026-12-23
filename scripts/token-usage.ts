// Claude token use for a run, summed from Claude Code session transcripts (~/.claude/projects/<project>/<session>.jsonl).
// Usage: node scripts/token-usage.ts [--since <ISO>] [--until <ISO>] [--out <file.json>] <transcript.jsonl> [...]
// Counts each assistant message once (by message id, last record wins) whose timestamp falls in the window, and
// prints input, cache-write, cache-read and output tokens per model and in total. Sessions handed off to a fresh
// context have their own transcripts: pass every transcript the run used.
// Also a module: plan-page.ts imports transcriptMessages()/projectTranscripts(), which read each transcript
// incrementally (only the bytes appended since the last call), so a 10 s poll stays cheap. What has been read is also
// kept on disk (node_modules/.cache/spec-agent-v2-transcripts/, one file per transcript), so a page server that starts or
// restarts does not read every transcript again (a project's can pass 1 GB: about 6 s on the first Progress load).
import { createHash } from 'node:crypto';
import { adoptOldCache } from './lib/legacy-names.ts';
import { workingText } from './lib/shell-reads.ts';
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

export type Msg = { id: string; t: number; ts: string; model: string; input: number; cacheWrite: number; cacheRead: number; output: number };
export type U = { input: number; cacheWrite: number; cacheRead: number; output: number; messages: number };
export const zero = (): U => ({ input: 0, cacheWrite: 0, cacheRead: 0, output: 0, messages: 0 });
export const addMsg = (u: U, m: Msg) => { u.input += m.input; u.cacheWrite += m.cacheWrite; u.cacheRead += m.cacheRead; u.output += m.output; u.messages++; };

type Entry = { offset: number; mtime: number; rest: Buffer; msgs: Map<string, Msg>; runs: Set<string> };
const cache = new Map<string, Entry>();
// The disk copy holds everything up to the last whole line; it is written a few seconds after a read moved on (a
// copy lost to a restart only means those bytes are read again).
const diskDir = adoptOldCache(join(import.meta.dirname, '..', 'node_modules', '.cache', 'spec-agent-v2-transcripts'));
const diskFile = (file: string) => join(diskDir, createHash('sha1').update(file).digest('hex').slice(0, 16) + '.json');
function fromDisk(file: string): Entry | undefined {
  try {
    const o = JSON.parse(readFileSync(diskFile(file), 'utf8'));
    if (o.file !== file || o.v !== CACHE_V) return undefined;
    const msgs = new Map<string, Msg>((o.msgs as [string, string, string, number, number, number, number][]).map(([id, ts, model, input, cacheWrite, cacheRead, output]) =>
      [id, { id, t: Date.parse(ts), ts, model, input, cacheWrite, cacheRead, output }]));
    return { offset: o.offset, mtime: o.mtime, rest: Buffer.alloc(0), msgs, runs: new Set(o.runs) };
  } catch { return undefined; }
}
const dirty = new Set<string>();
let flushTimer: NodeJS.Timeout | undefined;
function flush() {
  flushTimer = undefined;
  try { mkdirSync(diskDir, { recursive: true }); } catch { return; }
  for (const file of dirty) {
    const c = cache.get(file); if (!c) continue;
    const msgs = [...c.msgs.values()].map(m => [m.id, m.ts, m.model, m.input, m.cacheWrite, m.cacheRead, m.output]);
    try { writeFileSync(diskFile(file), JSON.stringify({ v: CACHE_V, file, offset: c.offset - c.rest.length, mtime: c.mtime, runs: [...c.runs], msgs })); } catch {}
  }
  dirty.clear();
}
const markDirty = (file: string) => { dirty.add(file); flushTimer ??= setTimeout(flush, 3000).unref(); };
process.on('exit', () => { if (dirty.size) flush(); });
// Run folder names (runs/<YYYY-MM-DD-name>/) a transcript mentions: plan-page.ts counts a session toward those runs.
// Each is kept as `<product>/<feature>|<run>` when named under a feature's path, `|<run>` when named bare: two
// features can run folders of the same name at the same time (2026-12-04: both Reel Creator runs were
// 2026-12-04-r1-full, and each page counted the other run's session), so run-ledger.ts matches the feature too.
const RUN_RE = /(?:library\/([a-z0-9-]+\/[a-z0-9-]+)\/(?:ios|android|pc|mac)\/runs\/)?\b(20\d\d-\d\d-\d\d-[A-Za-z0-9][A-Za-z0-9_-]*)/g;
// Only what the conversation itself says or does names a run (2026-12-14): its user's words and briefs, and its own
// tool calls that act (not prose, not reads: toolWords below). Context the app attaches (the git status snapshot lists every untracked run folder), system
// reminders and tool output (`git status`, `ls`, `ps`) do not: three sessions working on other features counted toward
// a run they never touched, and the Progress page showed R3 of pdr/reel-creator-ai-transition at 37.2M weighted tokens
// instead of its own 19.4M. An orchestrator that names its run only in a script's output still counts through the
// segment briefs it wrote (run-ledger.ts localRunMessages).
const REMINDER_RE = /<system-reminder>[\s\S]*?<\/system-reminder>/g;
export function ownWords(o: any): string {
  const c = o?.message?.content;
  if (o?.type === 'user') {
    if (typeof c === 'string') return c.replace(REMINDER_RE, '');
    return Array.isArray(c) ? c.filter((b: any) => b?.type === 'text').map((b: any) => String(b.text ?? '').replace(REMINDER_RE, '')).join('\n') : '';
  }
  if (o?.type === 'assistant' && Array.isArray(c)) return c.map((b: any) => b?.type === 'tool_use' ? toolWords(b) : '').join('\n');
  return '';
}
// Looking into a run is not working on it (2026-12-14): a session that checked a running Opus run's token ledger
// (`ls`, `head` and a scratch script on its folder, and its findings in prose) counted toward that run, and each further
// look would have added to it. So the session's prose names no run; a file read or search (Read, Grep, Glob) names none;
// an edit or write names a run only through the file it writes; a shell command only through the parts that may act
// (lib/shell-reads.ts workingText). Every other tool call (a segment's Agent brief, a device tool) names what it names.
const READ_TOOLS = new Set(['Read', 'Grep', 'Glob', 'LS']);
const WRITE_TOOLS = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit']);
function toolWords(b: any): string {
  const name = String(b?.name ?? ''), input = b?.input ?? {};
  if (READ_TOOLS.has(name)) return '';
  if (WRITE_TOOLS.has(name)) return String(input.file_path ?? input.notebook_path ?? '');
  if (name === 'Bash' && typeof input.command === 'string') return workingText(input.command);
  return JSON.stringify(input);
}
// Disk cache format: bump when what is kept changes (2: runs carry their feature; 3–5: runs only from the conversation's
// own words, ownWords; 6: not from prose or tool calls that only read), so old copies are read again.
const CACHE_V = 6;
function readNew(file: string) {
  const st = statSync(file);
  let c = cache.get(file);
  if (!c && (c = fromDisk(file))) cache.set(file, c);
  if (!c || st.size < c.offset) { c = { offset: 0, mtime: 0, rest: Buffer.alloc(0), msgs: new Map(), runs: new Set() }; cache.set(file, c); }
  if (st.size === c.offset && st.mtimeMs === c.mtime) return c;
  const fd = openSync(file, 'r');
  try {
    const buf = Buffer.alloc(st.size - c.offset); let got = 0;
    while (got < buf.length) { const n = readSync(fd, buf, got, buf.length - got, c.offset + got); if (!n) break; got += n; }
    const all = Buffer.concat([c.rest, buf.subarray(0, got)]);
    const cut = all.lastIndexOf(0x0a) + 1;   // keep a half-written last line for next time
    const text = all.subarray(0, cut).toString('utf8');
    for (const line of text.split('\n')) {
      const names = RUN_RE.test(line); RUN_RE.lastIndex = 0;
      if (!names && !line.includes('"usage"')) continue;
      let o: any; try { o = JSON.parse(line); } catch { continue; }
      if (names) for (const m of ownWords(o).matchAll(RUN_RE)) c.runs.add(`${m[1] ?? ''}|${m[2]}`);
      const m = o.message, ts: string = o.timestamp ?? '', u = m?.usage;
      if (!u || !m.id || !ts) continue;
      c.msgs.set(m.id, { id: m.id, t: Date.parse(ts), ts, model: m.model ?? '?', input: u.input_tokens ?? 0,
        cacheWrite: u.cache_creation_input_tokens ?? 0, cacheRead: u.cache_read_input_tokens ?? 0, output: u.output_tokens ?? 0 });
    }
    c.rest = Buffer.from(all.subarray(cut)); c.offset += got; c.mtime = st.mtimeMs;
    markDirty(file);
  } finally { closeSync(fd); }
  return c;
}

/** Every assistant message with usage in these transcripts, deduplicated by message id (last file wins), sorted by time. */
export function transcriptMessages(files: string[]): Msg[] {
  const byId = new Map<string, Msg>();
  for (const f of files) { try { for (const [id, m] of readNew(f).msgs) byId.set(id, m); } catch {} }
  return [...byId.values()].sort((a, b) => a.t - b.t);
}

/** Run folder names (YYYY-MM-DD-…) the transcript's own words name (ownWords), each with the features whose path named it
 *  ('' for a bare mention). */
export function transcriptRuns(file: string): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  try { for (const k of readNew(file).runs) { const i = k.indexOf('|'); (out.get(k.slice(i + 1)) ?? out.set(k.slice(i + 1), new Set()).get(k.slice(i + 1))!).add(k.slice(0, i)); } } catch {}
  return out;
}

/** Session transcripts and their subagent transcripts for a project folder (default: the one Claude Code uses for `root`). */
export function projectTranscripts(root: string): string[] {
  const dir = join(homedir(), '.claude', 'projects', resolve(root).replace(/[^A-Za-z0-9]/g, '-'));
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const f of readdirSync(dir)) {
    if (f.endsWith('.jsonl')) out.push(join(dir, f));
    const sub = join(dir, f, 'subagents');
    if (existsSync(sub)) for (const s of readdirSync(sub)) if (s.endsWith('.jsonl')) out.push(join(sub, s));
  }
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const args = process.argv.slice(2);
  const opt = (n: string) => { const i = args.indexOf(n); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
  const since = opt('--since'), until = opt('--until'), out = opt('--out');
  if (!args.length) { console.error('Usage: node scripts/token-usage.ts [--since ISO] [--until ISO] [--out f.json] <transcript.jsonl> [...]'); process.exit(2); }
  const msgs = transcriptMessages(args).filter(m => !(since && m.ts < since) && !(until && m.ts > until));
  const per: Record<string, U> = {}; const tot = zero();
  for (const m of msgs) { addMsg(per[m.model] ??= zero(), m); addMsg(tot, m); }
  const first = msgs[0]?.ts ?? '', last = msgs.at(-1)?.ts ?? '';
  const fmt = (n: number) => n.toLocaleString('en-US');
  const line = (k: string, u: U) => `${k.padEnd(18)} ${String(u.messages).padStart(6)} msgs  in ${fmt(u.input).padStart(10)}  cache-write ${fmt(u.cacheWrite).padStart(12)}  cache-read ${fmt(u.cacheRead).padStart(15)}  out ${fmt(u.output).padStart(10)}`;
  console.log(`window ${since ?? 'start'} → ${until ?? 'now'} (messages ${first || '-'} → ${last || '-'})`);
  for (const [k, u] of Object.entries(per)) console.log(line(k, u));
  console.log(line('total', tot));
  console.log(`all tokens processed: ${fmt(tot.input + tot.cacheWrite + tot.cacheRead + tot.output)} (cache reads are billed at a fraction of input)`);
  if (out) writeFileSync(out, JSON.stringify({ since, until, first, last, per_model: per, total: tot }, null, 1));
}
