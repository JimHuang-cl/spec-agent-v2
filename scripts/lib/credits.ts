// How many credits the rows still to run need, and whether the balance covers them (user, 2026-12-22: checked before a
// run starts, not found out in the middle of it). Pure functions; scripts/credits.ts and app-setup.ts `topup` use them.
//   phases.json › "credits": { "<segment or case>": <credits>, "default": <per row> }
// A segment's figure is what it spent last time (the last run plan's Log: 「Credits 2659 → 2492」); a case's own figure
// is for a single expensive row. A row tagged `credits` in `needs` with neither counts as `default` (else 50).
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { readRecords } from './csv.ts';
import { ROOT } from './library.ts';

export const DEFAULT_COST = 50;
export const MARGIN = 0.25;      // retries, dearer models, refunds that arrive late
export type Costs = Record<string, number>;
export type Need = { rows: number; spend: number; need: number; guessed: string[] };

/** What the open rows (Not run, Inconclusive) need, with the margin; `segment` limits it to one segment. */
export function creditNeed(rows: Record<string, string>[], costs: Costs = {}, segment?: string): Need {
  const open = rows.filter(r => ['Not run', 'Inconclusive'].includes(r.Result) && (!segment || r.Segment === segment));
  const tagged = (r: Record<string, string>) => (r.Needs ?? '').split(/[,;\s]+/).includes('credits');
  const used = new Set<string>(), guessed: string[] = []; let spend = 0, n = 0;
  for (const r of open) {
    const own = costs[r.ID], seg = r.Segment ? costs[r.Segment] : undefined;
    if (own === undefined && !tagged(r)) continue;
    n++;
    if (own !== undefined) spend += own;
    else if (seg !== undefined) { if (!used.has(r.Segment)) { used.add(r.Segment); spend += seg; } }
    else { spend += costs.default ?? DEFAULT_COST; guessed.push(r.ID); }
  }
  return { rows: n, spend, need: Math.ceil(spend * (1 + MARGIN)), guessed };
}

/** Packs to buy so that `balance` reaches `need`. */
export const packsFor = (balance: number, need: number, pack: number) => Math.max(0, Math.ceil((need - balance) / pack));

/** The need of a run folder, from its results.csv and the phases file its run-state.md names. */
export function runNeed(runDir: string, segment?: string): Need {
  const rows = readRecords(readFileSync(join(runDir, 'results.csv'), 'utf8'));
  if (segment && !rows.some(r => r.Segment === segment)) throw new Error(`No segment ${segment} in ${runDir}`);
  const state = join(runDir, 'run-state.md');
  const phases = existsSync(state) ? readFileSync(state, 'utf8').match(/^Phases: (\S+)/m)?.[1] : undefined;
  const path = phases && resolve(ROOT, phases);
  const costs: Costs = path && existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')).credits ?? {} : {};
  for (const [k, v] of Object.entries(costs)) if (!Number.isFinite(v) || v < 0) throw new Error(`phases.json › credits › ${k}: not a number of credits (${v})`);
  return creditNeed(rows, costs, segment);
}

const LOG = 'credits.jsonl';
/** Keep a balance reading taken against a need, so the run shows the check was made. */
export function recordCheck(runDir: string, balance: number, need: number, segment?: string) {
  appendFileSync(join(runDir, LOG), JSON.stringify({ at: new Date().toISOString(), balance, need, enough: balance >= need, ...(segment ? { segment } : {}) }) + '\n');
}
export function lastCheck(runDir: string): { at: string; balance: number; need: number; enough: boolean; segment?: string } | null {
  const f = join(runDir, LOG); if (!existsSync(f)) return null;
  const l = readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).at(-1); return l ? JSON.parse(l) : null;
}

/** The line segment-brief.ts prints for a run started 2026-12-23 or later whose credits were not checked or were short. */
export function creditWarning(runDir: string): string | null {
  const state = join(runDir, 'run-state.md'), started = existsSync(state) ? readFileSync(state, 'utf8').match(/^Started: (\S+)/m)?.[1] ?? '' : '';
  if (started < '2026-12-23') return null;
  const n = runNeed(runDir); if (!n.rows) return null;
  const c = lastCheck(runDir);
  if (c?.enough) return null;
  return `CREDITS ${c ? `SHORT (${c.balance} of ${c.need}, ${c.at})` : 'NOT CHECKED'}: the open rows need about ${n.need}. Do it before the segment starts (run.md › Before a run › Credits).`;
}
