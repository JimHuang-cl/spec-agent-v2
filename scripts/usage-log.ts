// Append one plan-usage snapshot (the app's usage card) to <runs dir>/usage.jsonl for the run-plan page.
// Usage: node scripts/usage-log.ts <runs dir> <fiveHourPct> <fiveHourResetsAt ISO> <weeklyPct> <weeklyResetsAt ISO> [note]
//        [--at <ISO>]   time of the reading (default now; use it to backfill a known reading)
// Every reading is stamped proMultiplier 6.25 (user, 2026-12-10): the team works on 6.25× Team seats only, so there is
// no --seat option any more (anything but `--seat 6.25` is refused) and the pages show every figure as a share of that seat.
// Use "-" for a value the card did not show (e.g. a usage-limit stop with no reset time). The orchestrator calls this
// at each segment start and end; when the run switches account, log a row with all four values "-"
// at the switch time (an account marker). Anthropic reports plan limits only as percentUsed of the 5-hour and weekly
// windows, so plan-page.ts derives consumption from these snapshots: the sum of positive increments, where a changed
// resetsAt, a drop or a change of proMultiplier (older rows read on another account size) starts a new window from 0, and a
// reading with no resetsAt after a 100% stop counts as a new window. Stored unit = plan-% × the row's proMultiplier;
// shown = that ÷ 6.25.
import { appendFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SEAT } from './lib/settings.ts';

const args = process.argv.slice(2);
const ai = args.indexOf('--at'); const at = ai >= 0 ? args.splice(ai, 2)[1] : new Date().toISOString();
const sti = args.indexOf('--seat'); const seatArg = sti >= 0 ? args.splice(sti, 2)[1] : undefined;
const [runsDir, fh, fhr, wk, wkr, ...note] = args;
const usage = 'Usage: node scripts/usage-log.ts <runs dir> <fiveHourPct> <fiveHourResetsAt ISO> <weeklyPct> <weeklyResetsAt ISO> [note] [--at ISO]';
if (!runsDir || fh === undefined || fhr === undefined || wk === undefined || wkr === undefined) { console.error(usage); process.exit(2); }
if (!existsSync(runsDir)) { console.error(`No runs dir ${runsDir}`); process.exit(2); }
const pct = (v: string) => { if (v === '-' || v === '') return null; const n = Number(v.replace('%', '')); if (!Number.isFinite(n) || n < 0) throw new Error(`Bad percent ${v}`); return n; };
const iso = (v: string) => { if (v === '-' || v === '') return null; const t = Date.parse(v); if (!t) throw new Error(`Bad time ${v}`); return new Date(t).toISOString(); };
const when = iso(at)!;
const file = join(runsDir, 'usage.jsonl');
if (seatArg !== undefined && Number(seatArg) !== SEAT) { console.error(`The team works on ${SEAT}× seats only: --seat ${seatArg} is not accepted (every reading is stamped ${SEAT}).`); process.exit(2); }
const seat = SEAT;
const row = { at: when, fiveHourPct: pct(fh), fiveHourResetsAt: iso(fhr), weeklyPct: pct(wk), weeklyResetsAt: iso(wkr), proMultiplier: seat, note: note.join(' ') };
appendFileSync(file, JSON.stringify(row) + '\n');
console.log(`usage ${row.at} (${seat}× seat): 5-hour ${row.fiveHourPct ?? '?'}% (resets ${row.fiveHourResetsAt ?? '?'}) · weekly ${row.weeklyPct ?? '?'}% (resets ${row.weeklyResetsAt ?? '?'})`);
