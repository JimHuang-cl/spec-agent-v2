// How many AI round trips a run segment made, by kind, for comparing runs (a measurement only: no run step calls it,
// and nothing in a run is changed because of its figures; pdr/reel-creator-opus REQ-019, 2026-12-10).
// Usage: node scripts/run-calls.ts <run dir> [--since ISO] [--until ISO] [--out file.json] [transcript.jsonl …]
// Without transcripts it uses this project's session and subagent transcripts that name the run folder; the window
// defaults to the first and last stamps of <run dir>/activity.log. Each assistant message with a tool call is one round
// trip, put in the case that `case <ID>` last named in activity.log before it. It prints the totals, calls per case and
// the waste it can see:
//   record-only    a call that only records a result (`run-log.ts set`): goes in the next case's call
//   small          a call with one or two phone commands followed by another phone call with no screen read between
//                  (nothing was looked at, so the two could have been one `do`)
//   full-image     a full-size screenshot read (a `look` montage costs a third or less, and holds several screens)
//   many-node      a call that starts device-*.ts three or more times outside `do` (each start reconnects; one `do` is
//                  faster)
//   fixed-wait     seconds spent in `wait N` / `sleep N` (a `waitfor` ends as soon as the screen is ready)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { projectTranscripts, transcriptRuns } from './token-usage.ts';

type Call = { ts: string; id: string; kase: string; tools: { name: string; text: string }[]; kind: string; phone: number; nodeStarts: number; waits: number; record: boolean; image: '' | 'full' | 'look' };

const PHONE_RE = /device(-android)?\.ts|\bdev\s+\S|\/tools\/|(?:^|[\s;])(?:\.|source)\s+tools\/|\bdo\s+"/;
export function phoneSteps(cmd: string) {
  // The `dev() { node scripts/device-<platform>.ts "$D" "$@"; }` preamble run.md asks for defines a shortcut, it starts nothing.
  cmd = cmd.replace(/\b\w+\s*\(\)\s*\{[^}]*device(?:-android)?\.ts[^}]*\}/g, '');
  let n = 0, starts = 0;
  for (const m of cmd.matchAll(/(?:device(?:-android)?\.ts\s+\S+|\bdev)\s+(do\s+("[^"]*"|'[^']*'|\S+)|\S+)/g)) {
    starts++;
    const d = /^do\s+["']?([\s\S]*?)["']?$/.exec(m[1]);
    n += d ? (/\.steps\b/.test(d[1]) ? 5 : d[1].split(';;').filter(s => s.trim()).length) : 1;
  }
  if (!starts && /\/tools\/|(?:^|[\s;])(?:\.|source)\s+tools\//.test(cmd)) n = 3;  // a helper in the run folder drives the phone itself (steps unknown)
  return { n, starts };
}
export function waitSeconds(cmd: string) {
  let s = 0;
  for (const m of cmd.matchAll(/(?:^|[\s;"'])(?:wait|sleep)\s+(\d+(?:\.\d+)?)/g)) s += +m[1];
  return s;
}

function activityCases(runDir: string) {
  const f = join(runDir, 'activity.log'); if (!existsSync(f)) return { cases: [] as [string, string][], first: '', last: '' };
  const lines = readFileSync(f, 'utf8').split('\n').filter(Boolean);
  const cases: [string, string][] = [];
  for (const l of lines) { const m = /^(\S+) case (\S+)/.exec(l); if (m) cases.push([m[1], m[2] === '-' ? '' : m[2]]); }
  return { cases, first: lines[0]?.split(' ')[0] ?? '', last: lines.at(-1)?.split(' ')[0] ?? '' };
}

export function audit(runDir: string, files: string[], since: string, until: string) {
  const { cases } = activityCases(runDir); const name = basename(resolve(runDir));
  const caseAt = (ts: string) => { let k = ''; for (const [t, c] of cases) { if (t <= ts) k = c; else break; } return k; };
  const byId = new Map<string, Call>();
  for (const f of files) {
    const mine = new Map<string, Call>(); let touches = false;
    for (const line of readFileSync(f, 'utf8').split('\n')) {
      if (!line.includes('"tool_use"')) continue;
      let d: any; try { d = JSON.parse(line); } catch { continue; }
      if (d.type !== 'assistant' || !d.timestamp || d.timestamp < since || d.timestamp > until) continue;
      const m = d.message; const tools = (m.content ?? []).filter((c: any) => c.type === 'tool_use')
        .map((c: any) => ({ name: c.name, text: String(c.input?.command ?? c.input?.file_path ?? JSON.stringify(c.input ?? {})) }));
      if (!tools.length) continue;
      if (tools.some((t: { text: string }) => t.text.includes(name))) touches = true;
      const prev = mine.get(m.id);
      mine.set(m.id, { ts: prev?.ts ?? d.timestamp, id: m.id, kase: '', tools: [...(prev?.tools ?? []), ...tools], kind: '', phone: 0, nodeStarts: 0, waits: 0, record: false, image: '' });
    }
    // A session that only mentions the run (an orchestrator's brief, another chat) is not this segment's work.
    if (touches) for (const [k, v] of mine) byId.set(k, v);
  }
  const calls = [...byId.values()].sort((a, b) => a.ts.localeCompare(b.ts));
  for (const c of calls) {
    c.kase = caseAt(c.ts);
    for (const t of c.tools) {
      // a run screenshot read whole is "full"; a look montage or a shrunk copy elsewhere is small
      if (t.name === 'Read' && /\.(png|jpe?g)$/i.test(t.text)) c.image = /\/screenshots\/(?!look\/)/.test(t.text) ? 'full' : (c.image || 'look');
      if (t.name !== 'Bash') continue;
      if (/run-log\.ts\s+\S+\s+set\s/.test(t.text) || /\bset\s+TC-/.test(t.text)) c.record = true;
      if (PHONE_RE.test(t.text)) { const p = phoneSteps(t.text); c.phone += p.n; c.nodeStarts += p.starts; }
      c.waits += waitSeconds(t.text);
    }
    c.kind = c.phone ? (c.record ? 'record+phone' : 'phone') : c.record ? 'record-only' : c.image ? 'image' : 'other';
  }
  const waste: { kind: string; ts: string; kase: string; note: string }[] = [];
  calls.forEach((c, i) => {
    const next = calls[i + 1];
    if (c.kind === 'record-only') waste.push({ kind: 'record-only', ts: c.ts, kase: c.kase, note: 'record it in the next case\'s call' });
    if (c.phone && c.phone <= 2 && !c.image && next && next.phone && !next.image)
      waste.push({ kind: 'small', ts: c.ts, kase: c.kase, note: `${c.phone} phone step(s), then another phone call with nothing looked at between` });
    if (c.image === 'full') waste.push({ kind: 'full-image', ts: c.ts, kase: c.kase, note: 'full-size screenshot read; use look' });
    if (c.nodeStarts >= 3) waste.push({ kind: 'many-node', ts: c.ts, kase: c.kase, note: `${c.nodeStarts} device-script starts in one call; use one do` });
  });
  const perCase = new Map<string, number>();
  for (const c of calls) perCase.set(c.kase || '(no case)', (perCase.get(c.kase || '(no case)') ?? 0) + 1);
  const kinds: Record<string, number> = {}; for (const c of calls) kinds[c.kind] = (kinds[c.kind] ?? 0) + 1;
  const wasteBy: Record<string, number> = {}; for (const w of waste) wasteBy[w.kind] = (wasteBy[w.kind] ?? 0) + 1;
  const casesRun = [...perCase.keys()].filter(k => k !== '(no case)').length;
  const fixedWait = Math.round(calls.reduce((s, c) => s + c.waits, 0));
  // Calls that could have gone: each record-only and small call merges into its neighbour; full images stay calls.
  const avoidable = (wasteBy['record-only'] ?? 0) + (wasteBy['small'] ?? 0);
  return { since, until, calls: calls.length, kinds, cases: casesRun, perCase: Object.fromEntries(perCase), waste: wasteBy, avoidable, fixedWaitSeconds: fixedWait, items: waste };
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const args = process.argv.slice(2);
  const opt = (n: string) => { const i = args.indexOf(n); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
  let since = opt('--since'), until = opt('--until'); const out = opt('--out');
  const runDir = args.shift();
  if (!runDir || !existsSync(runDir)) { console.error('Usage: node scripts/run-calls.ts <run dir> [--since ISO] [--until ISO] [--out f.json] [transcript.jsonl …]'); process.exit(2); }
  const act = activityCases(runDir); since ??= act.first; until ??= act.last;
  if (!since || !until) { console.error('No window: activity.log is empty; give --since and --until'); process.exit(2); }
  const name = basename(resolve(runDir));
  const files = args.length ? args : projectTranscripts(join(import.meta.dirname, '..')).filter(f => transcriptRuns(f).has(name));
  if (!files.length) { console.error(`No transcript names ${name}; pass the transcripts`); process.exit(1); }
  const r = audit(runDir, files, since, until);
  console.log(`${name}: ${r.calls} round trips ${since} → ${until}, ${r.cases} cases (${r.cases ? (r.calls / r.cases).toFixed(1) : '-'} per case)`);
  console.log(`  by kind: ${Object.entries(r.kinds).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
  console.log(`  waste: ${Object.entries(r.waste).map(([k, v]) => `${k} ${v}`).join(' · ') || 'none seen'}; about ${r.avoidable} calls could have been merged; fixed waits ${r.fixedWaitSeconds} s`);
  const heavy = Object.entries(r.perCase).filter(([k, v]) => k !== '(no case)' && v > 4).sort((a, b) => b[1] - a[1]);
  if (heavy.length) console.log(`  cases over 4 calls: ${heavy.map(([k, v]) => `${k} ${v}`).join(', ')}`);
  if (out) writeFileSync(out, JSON.stringify(r, null, 1) + '\n');
}
