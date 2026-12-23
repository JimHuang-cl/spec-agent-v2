// Back-test of carrying known failures forward (lib/carry-forward.ts; `run-log.ts <run dir> carry`): for every past
// run of a table, which cases the rule would have carried at its start, and what the run then really recorded for
// them. A measurement only: it reads the run folders and eBug batches and writes nothing.
// Usage: node scripts/carry-check.ts [<product>/<feature> <ios|android|pc|mac>] [--runs <regex>] [--cases]
//   no table    every table of the library
//   --runs      only run folders whose name matches (e.g. --runs 'full|-r\d')
//   --cases     list each carried case with what the run recorded
// Per run: the cases with an earlier record, those the rule carries, and of those how many the run recorded the same
// way again (right to carry) or differently (a miss: the run learned something the carry would have hidden), with the
// phone time and AI usage the carried cases took in that run (scripts/run-compare.ts counts them).
// What a back-test cannot know: the eBug's status on that day. It takes every linked eBug as still open, so a case
// that passed because its bug was fixed shows as a miss here, though eCL's status would have sent it to run. The
// eBug batches used are those dated before the run (and same-day ones of another round). The misses are therefore an
// upper bound. A run that kept the list of a real `run-log.ts <run dir> carry --dry` at its start (carry-dry.json, made
// with eCL's statuses of that moment) is checked against that list instead, and marked `eCL read`: those are the true figures.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readRecords } from './lib/csv.ts';
import { caseBugs, decide, previousResults } from './lib/carry-forward.ts';
import { PLATFORMS, arg, listFeatures, tableDir } from './lib/library.ts';
import { readRun } from './run-compare.ts';

const args = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && all[i - 1] !== '--runs');
const only = arg('runs') ? new RegExp(arg('runs')!) : null, showCases = process.argv.includes('--cases');
const tables = args.length >= 2 ? [[args[0], args[1]]] : listFeatures().flatMap(f => PLATFORMS.map(p => [f, p])).filter(([f, p]) => existsSync(join(tableDir(f, p), 'runs')));
const pct = (a: number, b: number) => b > 0 ? `${(a / b * 100).toFixed(0)}%` : 'n/a';
const sum = { runs: 0, cases: 0, carried: 0, same: 0, time: 0, timeAll: 0, wt: 0, wtAll: 0 };
for (const [feature, platform] of tables) {
  const runsDir = join(tableDir(feature, platform), 'runs');
  for (const run of readdirSync(runsDir).filter(d => !d.startsWith('_') && existsSync(join(runsDir, d, 'results.csv')) && (!only || only.test(d))).sort()) {
    const rows = readRecords(readFileSync(join(runsDir, run, 'results.csv'), 'utf8')).filter(r => r.Result !== 'Not run' && !r.Carried);
    const start = Math.min(...rows.map(r => Date.parse(r['Recorded At'])).filter(Boolean)); if (!Number.isFinite(start)) continue;
    const prev = previousResults(runsDir, run, start); if (!rows.some(r => prev.has(r.ID))) continue;
    const date = run.slice(0, 10), tag = run.slice(11);
    const links = caseBugs(feature, platform, b => b.slice(0, 10) < date || (b.slice(0, 10) === date && !tag.startsWith(b.slice(11))));
    let carried = decide(rows.map(r => ({ ...r, Result: 'Not run' })), prev, links, () => 'assigned').filter(d => d.carry), real = false;
    try { const dry = new Set<string>(JSON.parse(readFileSync(join(runsDir, run, 'carry-dry.json'), 'utf8')).carried.map((c: any) => c.id)); carried = carried.filter(d => dry.has(d.id)); real = true; } catch {}
    const got = new Map(rows.map(r => [r.ID, r])), same = carried.filter(d => got.get(d.id)!.Result === d.prev!.row.Result && got.get(d.id)!.Disposition === d.prev!.row.Disposition);
    let stat; try { stat = readRun(join(runsDir, run), true); } catch { stat = null; }
    const ids = new Set(carried.map(d => d.id)), cs = stat?.cases ?? [], t = (f: (c: typeof cs[0]) => number, pick: boolean) => cs.filter(c => !pick || ids.has(c.id)).reduce((s, c) => s + f(c), 0);
    const time = t(c => c.time, true), timeAll = t(c => c.time, false), wt = t(c => c.weighted, true), wtAll = t(c => c.weighted, false);
    console.log(`${feature} ${platform} ${run}${real ? ' (eCL read)' : ''}: ${rows.length} cases, ${rows.filter(r => prev.has(r.ID)).length} with an earlier record · carried ${carried.length} (${pct(carried.length, rows.length)}) · same again ${same.length}, different ${carried.length - same.length} · phone time ${pct(time, timeAll)} · AI usage ${stat?.hasTokens ? pct(wt, wtAll) : 'n/a'}`);
    for (const d of carried) if (showCases || !same.includes(d)) console.log(`    ${same.includes(d) ? 'same' : 'DIFF'} ${d.id}: ${d.prev!.row.Result} in ${d.prev!.run} → ${got.get(d.id)!.Result}${got.get(d.id)!.Disposition ? ` (${got.get(d.id)!.Disposition})` : ''} · ${d.codes.join(' ')}`);
    sum.runs++; sum.cases += rows.length; sum.carried += carried.length; sum.same += same.length; sum.time += time; sum.timeAll += timeAll; if (stat?.hasTokens) { sum.wt += wt; sum.wtAll += wtAll; }
  }
}
console.log(`\n${sum.runs} repeat runs, ${sum.cases} case results: ${sum.carried} carried (${pct(sum.carried, sum.cases)}), ${sum.same} recorded the same way again, ${sum.carried - sum.same} differently (upper bound: every eBug taken as still open) · phone time of the carried cases ${pct(sum.time, sum.timeAll)} · AI usage ${pct(sum.wt, sum.wtAll)} (tokens.jsonl, every session that named the run)`);
