// The wait plan and the wait record of a run (2026-12-21; spec-agent-v2/references/run.md › *Rows for the wait* and
// step 9 › *Use the wait*). A list of rows that "may run" during a generation was used once in 54 rows on its first
// full run: the rows were the opening rows of the entry whose own generation came next, so they were done before it
// started. So the plan names, for each generation long enough to leave, the rows to run during it, and the run
// records each generation's start and end so the report can say how much of the wait was used.
//   phases.json › "wait_plan": { "<generating case>": { "minutes": <how long it took last run>, "rows": ["<case>", …] } }
//                 (a bare array of rows is read too). "while_waiting": ["<case>", …] stays the list of rows that
//                 qualify; a row named in a plan qualifies without being listed there.
//   <run dir>/waits.jsonl   one line per `run-log.ts <run dir> wait <case> start|end`: { at, case, what, how? }
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type WaitPlan = { eligible: Set<string>; plan: Map<string, { rows: string[]; minutes?: number }>; pairedTo: Map<string, string> };

export function readWaitPlan(phasesFile: string): WaitPlan {
  const out: WaitPlan = { eligible: new Set(), plan: new Map(), pairedTo: new Map() };
  let all: any; try { all = JSON.parse(readFileSync(phasesFile, 'utf8')); } catch { return out; }
  for (const id of Array.isArray(all.while_waiting) ? all.while_waiting : []) out.eligible.add(id);
  for (const [gen, v] of Object.entries(all.wait_plan ?? {}) as [string, any][]) {
    const rows: string[] = (Array.isArray(v) ? v : v?.rows ?? []).filter((r: unknown) => typeof r === 'string' && r !== gen);
    if (!rows.length) continue;
    out.plan.set(gen, { rows, minutes: typeof v?.minutes === 'number' ? v.minutes : undefined });
    for (const r of rows) { out.eligible.add(r); if (!out.pairedTo.has(r)) out.pairedTo.set(r, gen); }
  }
  return out;
}

export type Wait = { case: string; start: number; end: number | null; how: string; rows: string[]; usedS: number };

/** The generations a run recorded, each with the other rows worked on inside it and for how long. A row's stretch
 *  runs from its `case <ID>` line in activity.log to the next one; the time other rows' stretches overlap the wait
 *  is the part of the wait that was used. */
export function loadWaits(runDir: string): Wait[] {
  const f = join(runDir, 'waits.jsonl'); if (!existsSync(f)) return [];
  const open = new Map<string, Wait>(), out: Wait[] = [];
  for (const l of readFileSync(f, 'utf8').split('\n').filter(Boolean)) {
    let e: any; try { e = JSON.parse(l); } catch { continue; }
    const t = Date.parse(e.at); if (!e.case || !Number.isFinite(t)) continue;
    if (e.what === 'start') { const w: Wait = { case: e.case, start: t, end: null, how: e.how ?? '', rows: [], usedS: 0 }; open.set(e.case, w); out.push(w); }
    else if (e.what === 'end' && open.has(e.case)) { const w = open.get(e.case)!; w.end = t; if (e.how) w.how = e.how; open.delete(e.case); }
  }
  const marks: { t: number; id: string }[] = [], log = join(runDir, 'activity.log');
  let last = 0;
  if (existsSync(log)) for (const l of readFileSync(log, 'utf8').split('\n')) {
    const t = Date.parse(l.slice(0, 24)); if (!Number.isFinite(t)) continue;
    last = t; const m = /^case (\S+)/.exec(l.slice(25)); if (m) marks.push({ t, id: m[1] });
  }
  for (const w of out) {
    if (w.end === null) continue;
    const seen = new Set<string>();
    marks.forEach((m, i) => {
      if (m.id === w.case) return;
      const a = Math.max(m.t, w.start), b = Math.min(marks[i + 1]?.t ?? last, w.end!);
      if (b > a) { w.usedS += (b - a) / 1000; seen.add(m.id); }
    });
    w.rows = [...seen];
  }
  return out;
}
