// Does the balance cover the rows a run still has to do? Run before the first segment, on every platform
// (spec-agent-v2/references/run.md › Before a run › Credits). Costs come from phases.json › "credits" (lib/credits.ts).
// Usage: node scripts/credits.ts <run dir> [--segment <id>] [--balance <N>]
//   without --balance  print what the open rows need
//   --balance <N>      the balance just read on the phone: records the check in <run dir>/credits.jsonl and exits 1 when
//                      it is short. On iOS `app-setup.ts <run dir> topup --need auto --confirm` reads, checks, buys and
//                      records in one command.
import './lib/legacy-names.ts';
import { creditNeed, recordCheck, runNeed } from './lib/credits.ts';
import { arg } from './lib/library.ts';

const runDir = process.argv[2], segment = arg('segment'), given = arg('balance');
if (!runDir || runDir.startsWith('--')) { console.error('Usage: node scripts/credits.ts <run dir> [--segment <id>] [--balance <N>]'); process.exit(2); }
let n: ReturnType<typeof creditNeed>;
try { n = runNeed(runDir, segment); } catch (e) { console.error((e as Error).message); process.exit(2); }
console.log(`${n.rows} open rows use credits: about ${n.spend}, ${n.need} with the margin`);
if (n.guessed.length) console.log(`  no figure for ${n.guessed.length} of them (counted at the default): put what each segment spent last time in phases.json › "credits"`);
if (given !== undefined) {
  const balance = Number(given);
  if (!/^\d+$/.test(given)) { console.error(`--balance ${given}: not a whole number`); process.exit(2); }
  recordCheck(runDir, balance, n.need, segment);
  if (balance < n.need) { console.log(`SHORT by ${n.need - balance}: top up, read the balance again and repeat this check`); process.exit(1); }
  console.log(`enough: ${balance}`);
}
