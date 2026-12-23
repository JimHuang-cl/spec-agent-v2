// Write the replay flows of a run: for each case still Not run that passed last time on an unchanged row, the commands
// that passed it, joined with the cases the last run did right before and after it into one `do` list per stretch
// (<run dir>/replay/<segment>-<nn>.steps), which the segment plays back instead of finding its way again (lib/replay.ts has what a
// list holds and when a case has none; the rule: spec-agent-v2/references/run.md step 3 › *Replay*). The orchestrator
// runs it after `run-log.ts init` (and `carry`) on a repeat run, before the first segment's brief; it costs no AI usage.
// Usage: node scripts/replay.ts <run dir> [--dry]              write <run dir>/replay/<segment>-<nn>.steps (--dry: only list them)
// It also writes <run dir>/replay/routes/<segment>.md: for each case that passed last time and has no list, the commands
// that passed it, as a reference the segment plays in stretches (lib/replay.ts buildRoute).
//        node scripts/replay.ts --backtest [<product>/<feature> <ios|android|pc|mac>] [--runs <regex>]
// --backtest reads past runs and writes nothing: for every run, the cases that had passed before and would have had
// a list, and of those how many the run then passed pressing the same things: every press of the old list (the
// element it hit) appears among the run's own presses for that case, in the same order. That shows the old route was
// still there on the new build; it cannot show that the list would have played through (the app's state at the start
// of the case, timing), which only a replay on a phone does. Runs made before actions were recorded (2026-12-01) give
// no list, so the share is taken over the cases whose last pass was recorded.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { readRecords } from './lib/csv.ts';
import { previousResults } from './lib/carry-forward.ts';
import { PLATFORMS, ROOT, arg, listFeatures, tableDir } from './lib/library.ts';
import { NO_REPLAY_NEEDS, buildRoute, caseLogs, chooseReplays, flowFile, flows, routeFile, target, type CaseLog, type Route } from './lib/replay.ts';
import { readWaitPlan } from './lib/wait-plan.ts';

const argv = process.argv.slice(2), pos = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--runs');
const memo = new Map<string, Map<string, CaseLog>>(), logsOf = (runsDir: string) => (run: string) => memo.get(join(runsDir, run)) ?? memo.set(join(runsDir, run), caseLogs(join(runsDir, run))).get(join(runsDir, run))!;
const tally = (why: string[]) => { const c = new Map<string, number>(); for (const w of why) { const k = w.replace(/`[^`]*`/g, 'a command').replace(/\d+ s\b/, 'N s').replace(/^it needs .*/, 'it needs a fixture'); c.set(k, (c.get(k) ?? 0) + 1); } return [...c].sort((a, b) => b[1] - a[1]); };

if (argv.includes('--backtest')) {
  const only = arg('runs') ? new RegExp(arg('runs')!) : null;
  const tables = pos.length >= 2 ? [[pos[0], pos[1]]] : listFeatures().flatMap(f => PLATFORMS.map(p => [f, p])).filter(([f, p]) => existsSync(join(tableDir(f, p), 'runs')));
  const sum = { runs: 0, cases: 0, passed: 0, recorded: 0, listed: 0, same: 0 }, whyNot: string[] = [];
  for (const [feature, platform] of tables) {
    const runsDir = join(tableDir(feature, platform), 'runs'), logs = logsOf(runsDir);
    for (const run of readdirSync(runsDir).filter(d => !d.startsWith('_') && existsSync(join(runsDir, d, 'results.csv')) && existsSync(join(runsDir, d, 'actions.jsonl')) && (!only || only.test(d))).sort()) {
      const rows = readRecords(readFileSync(join(runsDir, run, 'results.csv'), 'utf8')).filter(r => r.Result !== 'Not run' && !r.Carried);
      const start = Math.min(...rows.map(r => Date.parse(r['Recorded At'])).filter(Boolean)); if (!Number.isFinite(start)) continue;
      const prev = previousResults(runsDir, run, start);
      const choices = chooseReplays(rows.map(r => ({ ...r, Result: 'Not run' })), prev, logs);
      const passed = choices.filter(c => c.why !== 'no earlier record' && !c.why.startsWith('last record')), listed = choices.filter(c => c.replay);
      if (!passed.length) continue;
      const got = new Map(rows.map(r => [r.ID, r]));
      const pressesOf = (ts: string[]) => ts.filter(t => !/^(waitfor|tapif|expect|expect-not)\b/.test(t));
      const same = listed.filter(c => {
        if (got.get(c.id)!.Result !== 'Pass') return false;
        const now = (logs(run).get(c.id)?.actions ?? []).map(target); let i = 0;
        for (const t of pressesOf(c.built!.targets)) { i = now.indexOf(t, i) + 1; if (!i) return false; }
        return true;
      });
      const recorded = passed.filter(c => !/before actions\.jsonl/.test(c.why));
      console.log(`${feature} ${platform} ${run}: ${rows.length} cases · passed before ${passed.length}, ${recorded.length} of them recorded · with a list ${listed.length} · passed again pressing the same things ${same.length}`);
      sum.runs++; sum.cases += rows.length; sum.passed += passed.length; sum.recorded += recorded.length; sum.listed += listed.length; sum.same += same.length; whyNot.push(...passed.filter(c => !c.replay).map(c => c.why));
    }
  }
  const pct = (a: number, b: number) => b ? `${(a / b * 100).toFixed(0)}%` : 'n/a';
  console.log(`\n${sum.runs} runs with recorded actions, ${sum.cases} case results: ${sum.passed} had passed before (${pct(sum.passed, sum.cases)}), the last pass of ${sum.recorded} was recorded; ${sum.listed} of those would have had a replay list (${pct(sum.listed, sum.recorded)}), and ${sum.same} then passed pressing the same things in the same order (${pct(sum.same, sum.listed)} of the lists).`);
  console.log('No list, by reason:'); for (const [w, n] of tally(whyNot.filter(w => !/before actions\.jsonl/.test(w)))) console.log(`  ${String(n).padStart(4)}  ${w}`);
  process.exit(0);
}

const runDir = pos[0], dry = argv.includes('--dry');
if (!runDir || pos.length > 1) { console.error('Usage: node scripts/replay.ts <run dir> [--dry] | --backtest [<product>/<feature> <platform>] [--runs <regex>]'); process.exit(2); }
const dir = resolve(runDir), m = new RegExp(`library/[a-z0-9-]+/[a-z0-9-]+/(${PLATFORMS.join('|')})/runs/([^/]+)$`).exec(dir.replace(/\\/g, '/'));
if (!m || !existsSync(join(dir, 'results.csv'))) { console.error(`Not a started run folder of a table (library/<product>/<feature>/<platform>/runs/<run> with results.csv): ${runDir}`); process.exit(2); }
const runsDir = join(dir, '..'), rows = readRecords(readFileSync(join(dir, 'results.csv'), 'utf8'));
const phasesFile = resolve(ROOT, /^Phases: (\S+)/m.exec(existsSync(join(dir, 'run-state.md')) ? readFileSync(join(dir, 'run-state.md'), 'utf8') : '')?.[1] ?? 'none');
// needs that keep a row out of a list: the built-in ones and the table's own (`phases.json` › `no_replay_needs`)
let own: string[] = []; try { own = JSON.parse(readFileSync(phasesFile, 'utf8')).no_replay_needs ?? []; } catch {}
const choices = chooseReplays(rows, previousResults(runsDir, m[2]), logsOf(runsDir), new Set([...NO_REPLAY_NEEDS, ...own])), yes = choices.filter(c => c.replay);
const out = join(dir, 'replay'), segOf = new Map(rows.map(r => [r.ID, r.Segment ?? '']));
// the lists of cases the last run did one after another become one flow (lib/replay.ts flows)
// and a flow breaks around the rows planned for a generation's wait, which are played during it, out of the last run's order
const wp = readWaitPlan(phasesFile);
const fl = flows(choices.map(c => ({ ...c, segment: segOf.get(c.id) ?? '' })), c => c.from ? logsOf(runsDir)(c.from).get(c.id)?.lines[0]?.t : undefined, wp.pairedTo, new Set(wp.plan.keys()));
if (!dry) {
  // every list is written again: a flow is only for cases still to run
  if (existsSync(out)) for (const f of readdirSync(out).filter(f => f.endsWith('.steps'))) rmSync(join(out, f));
  if (fl.length) mkdirSync(out, { recursive: true });
  for (const f of fl) writeFileSync(join(out, `${f.name}.steps`), flowFile(f));
}
// a row that passed last time and has no list still gets its last route (lib/replay.ts buildRoute), a file per segment
const routed = new Map<string, { from: string; cases: { id: string; why: string; route: Route }[] }>();
for (const c of choices) {
  if (c.replay || !c.from || c.why === 'no earlier record' || c.why.startsWith('last record') || c.why === 'the row changed since it passed') continue;
  const route = buildRoute(c.id, logsOf(runsDir)(c.from).get(c.id)); if (!route) continue;
  const seg = segOf.get(c.id) ?? '', e = routed.get(seg) ?? routed.set(seg, { from: c.from, cases: [] }).get(seg)!;
  e.cases.push({ id: c.id, why: c.why, route });
}
if (!dry) {
  const rd = join(out, 'routes');
  if (existsSync(rd)) for (const f of readdirSync(rd).filter(f => f.endsWith('.md'))) rmSync(join(rd, f));
  if (routed.size) mkdirSync(rd, { recursive: true });
  for (const [seg, e] of routed) writeFileSync(join(rd, `${(seg || 'routes').replace(/[^A-Za-z0-9._-]+/g, '_')}.md`), routeFile(seg, e.from, e.cases));
}
for (const f of fl) { const paged = f.cases.reduce((n, c) => n + c.built.steps.filter(s => s.startsWith('page ')).length, 0);
  console.log(`flow ${f.name}: ${f.cases.map(c => c.id).join(', ')} · passed in ${f.from} · ${f.cases.reduce((n, c) => n + c.built.presses, 0)} presses, ${paged ? `${paged} page checks` : 'no page recorded in that run (element checks only)'}`); }
const passedBefore = choices.filter(c => !c.replay && c.why !== 'no earlier record' && !c.why.startsWith('last record'));
console.log(`${yes.length} of ${choices.length} open cases ${dry ? 'would be' : 'are'} in ${fl.length} replay flow${fl.length === 1 ? '' : 's'}${yes.length && !dry ? ` in ${relative(ROOT, out)}/` : ''}; ${passedBefore.length} more passed last time but have none:`);
for (const [w, n] of tally(passedBefore.map(c => c.why))) console.log(`  ${String(n).padStart(4)}  ${w}`);
const nRouted = [...routed.values()].reduce((n, e) => n + e.cases.length, 0);
if (nRouted) console.log(`${nRouted} of those ${passedBefore.length} ${dry ? 'would have' : 'have'} their last route${dry ? '' : ` in ${relative(ROOT, join(out, 'routes'))}/`} (the commands that passed them, to play in stretches by hand: run.md step 3, *Last route*).`);
