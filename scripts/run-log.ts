// Record and summarise case results for an on-device run of a table.
// Usage:
//   node scripts/run-log.ts <run dir> init <table csv> [--phase <phases.json> <P1>]
//                                                                  copy the case list (or one phase of it) into results.csv
//                                                                  and start <run dir>/run-state.md
//   node scripts/run-log.ts <run dir> checkpoint "<state>"         append a timestamped checkpoint to run-state.md
//   node scripts/run-log.ts <run dir> next                         where to resume: segment, next case, last checkpoint
//   node scripts/run-log.ts <run dir> time [--idle 15]             test time vs idle time (gaps over --idle minutes with no
//                                                                  activity, e.g. a usage-limit wait), per segment and case
//   node scripts/run-log.ts <run dir> set <ID> <Result> "<what happened>" [--as <disposition>] [evidence files...]
//   node scripts/run-log.ts <run dir> summary                      counts by result and disposition, then the open cases
//   node scripts/run-log.ts <run dir> gate <need> pass|fail "<evidence>"
//                                                                  record a phase preflight (e.g. video). fail: every Not run
//                                                                  case that needs it becomes Blocked (defect) "Gate <need>
//                                                                  failed …" and joins the retest queue
//   node scripts/run-log.ts <run dir> retest                       cases Blocked by a gate (and listed upstream), to re-run
//   node scripts/run-log.ts <run dir> carry [--dry]                 after init, on a repeat run: record the cases that failed
//                                                                  last time on a defect whose eBug eCL still shows open as
//                                                                  known failures, not run (lib/carry-forward.ts has the
//                                                                  conditions; --dry only lists what it would do and why,
//                                                                  and keeps the list in carry-dry.json for carry-check.ts).
//                                                                  Not for a recheck, a verification or a release candidate.
//   node scripts/run-log.ts <run dir> observe "<what was seen>" --as <category> [--case TC-…] [--segment <id>] [evidence files...]
//                                                                  record an off-case finding in observations.md under the
//                                                                  next O-id. Categories: finding, knowledge, environment,
//                                                                  tooling, spec (lib/run-finish.ts OBS_CATEGORIES)
//   node scripts/run-log.ts <run dir> observe <O-n> --outcome <kind> "<note>" [--as <category>]
//                                                                  say what became of it: ebug, ticket, knowledge, table,
//                                                                  fixed, none, each with which or why. No arguments: list
//   node scripts/run-log.ts <run dir> usage [--write]              AI usage per segment from the run's ledgers: tokens.jsonl
//                                                                  (Claude) and tokens-codex.jsonl (Codex). --write first
//                                                                  adds this computer's Codex sessions of the run to
//                                                                  tokens-codex.jsonl (lib/codex-usage.ts)
//   node scripts/run-log.ts <run dir> wrapup [<step> done|not-done|n/a "<note>"]
//                                                                  record a step of the phase wrap-up in wrapup.json (no
//                                                                  arguments: list the steps). A step that could not be
//                                                                  done (a refused command, a page not looked at) is
//                                                                  recorded `not-done` with what stopped it, not only
//                                                                  written in prose
//   node scripts/run-log.ts <run dir> report-tables [--write]      the report's tables from the records (tally per segment,
//                                                                  carried failures, Fail and Blocked by disposition,
//                                                                  replay, Open questions, observations, time, AI usage,
//                                                                  wrap-up steps), each
//                                                                  between `<!-- run-tables:<name> -->` markers. --write
//                                                                  puts them into report.md (replaced in place, new ones
//                                                                  at the end); the narrative around them is the agent's
//   node scripts/run-log.ts <run dir> finish [--plan <RUN-PLAN.md>] [--strict]
//                                                                  the last command of a phase wrap-up: exit 1 with a list
//                                                                  of what the run still lacks (a case Not run or
//                                                                  Inconclusive, an empty Actual, a Fail that does not name
//                                                                  each step, the plan's Status or Segments table, report.md
//                                                                  or one of its tables, an Open question with no outcome,
//                                                                  an observation with no category or outcome, Codex
//                                                                  usage not yet in the ledger,
//                                                                  a wrap-up step not recorded). It writes nothing. A run
//                                                                  started before 2026-12-15 is held to the content only;
//                                                                  --strict holds it to the current rule (lib/run-finish.ts)
// phases.json may tag cases: top-level "needs": { "<case>": ["video" | "purchase" | …] } and "unavailable":
// { "<need>": "<why this run can't provide it>" }. `init` records cases needing an unavailable fixture as Blocked
// (test-data, or the disposition a reason starts with, e.g. "observability: …") right away, so nobody walks to them; a merged phase lists "origin": { "<case>": "P2" } for the report.
// "while_waiting": ["<case>", …] names the rows that may run while a generation another row started is in progress,
// and "wait_plan": { "<generating case>": { "minutes": <last run>, "rows": ["<case>", …] } } the rows to run during
// each generation long enough to leave (run.md step 9 › *Use the wait*; lib/wait-plan.ts); `init` notes the phases
// file in run-state.md so the segment's brief can say so under each row.
//   node scripts/run-log.ts <run dir> wait <ID> start|end [left|in-place]
//                                                                  a generation's start (right after its Generate
//                                                                  press) and end (its result is ready), kept in
//                                                                  waits.jsonl; `end` prints which rows ran meanwhile
//                                                                  and the report's wait table counts the time used
// Results: Pass, Fail, Blocked, Inconclusive, Not run.
// Dispositions (required for Fail and Blocked, optional otherwise):
//   defect          the build misses or breaks applicable required behavior (Fail; missing behavior is a Fail, not Blocked)
//   spec-addition   behavior seen at runtime that no spec covers; ask PM/Design to add it
//   question        the spec covers it but its meaning is unclear; queued and asked only after the full run
//   observability   the claim can't be observed or forced with current controls; ask RD for a diagnostic/fixture
//   test-data       a fixture, account state or device setting this run can't provide
// Inconclusive means the evidence is incomplete: it goes to the recovery queue and is re-run, never counted as a pass.
// results.csv columns: ID, Segment, Section, Action, Expected Result, Result, Disposition, Actual, Evidence, Carried, Recorded At
// Carried: empty for a case this run exercised; for a known failure carried forward, its eBug code(s) and the run it was
// last really run in. The case keeps the result it had (Fail or Blocked, defect), so every tally still counts it.
// A segment (phases.json) is the unit of work between context resets: finish it, `checkpoint`, then continue in a
// fresh context that starts with `next`. The checkpoint text must hold everything the next context needs that the
// files don't: Pink toggles currently on, tier, the drama/chat in use and its stage, credit balance, last log pull.
import './lib/legacy-names.ts';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { readRecords, writeRecords } from './lib/csv.ts';
import { carriedRecord, caseBugs, decide, previousResults } from './lib/carry-forward.ts';
import { bugStatus, refreshBugs } from './lib/ebug-status.ts';
import { PLATFORMS } from './lib/library.ts';
import { featureOf, kickPush } from './lib/hub.ts';
import { hm, runTime } from './lib/run-ledger.ts';

const COLS = ['ID', 'Phase', 'Segment', 'Needs', 'Section', 'Action', 'Expected Result', 'Result', 'Disposition', 'Actual', 'Evidence', 'Carried', 'Recorded At'];
const RESULTS = ['Pass', 'Fail', 'Blocked', 'Inconclusive', 'Not run'];
const DISPOSITIONS = ['defect', 'spec-addition', 'question', 'observability', 'test-data'];
const [runDir, cmd, ...rest] = process.argv.slice(2);
if (!runDir || !cmd) { console.error('Usage: node scripts/run-log.ts <run dir> init|carry|set|wait|summary|checkpoint|next|time|gate|retest|observe|usage|wrapup|report-tables|finish ...'); process.exit(2); }
const file = join(runDir, 'results.csv');
const STATE = join(runDir, 'run-state.md');
const load = () => readRecords(readFileSync(file, 'utf8'));
const stampAct = (what: string) => { try { appendFileSync(join(runDir, 'activity.log'), `${new Date().toISOString()} run-log ${what}\n`); } catch {} };
const save = (rows: Record<string, string>[]) => writeFileSync(file, writeRecords(COLS, rows));

if (cmd === 'init') {
  mkdirSync(runDir, { recursive: true });
  if (existsSync(file)) { console.error(`${file} exists; not overwriting.`); process.exit(1); }
  let cases = readRecords(readFileSync(rest[0], 'utf8')).filter(r => r.Change !== 'removed');
  const seg: Record<string, string> = {}; let phaseName = 'all cases';
  let needs: Record<string, string[]> = {}, unavailable: Record<string, string> = {}, origin: Record<string, string> = {}, phaseId = '';
  const pi = rest.indexOf('--phase');
  if (pi >= 0) {
    const all = JSON.parse(readFileSync(rest[pi + 1], 'utf8'));
    needs = all.needs ?? {}; unavailable = all.unavailable ?? {};
    const ph = all.phases.find((p: any) => p.id === rest[pi + 2]);
    if (!ph) throw new Error(`No phase ${rest[pi + 2]} in ${rest[pi + 1]}`);
    if (ph.skip) { console.error(`Phase ${ph.id} is marked skip: ${ph.skip}`); process.exit(3); }
    if (ph.hold && !process.env.SPEC_AGENT_V2_RELEASE_HOLD) { console.error(`Phase ${ph.id} is on hold: ${ph.hold}`); process.exit(4); }
    if (ph.merged_into) { console.error(`Phase ${ph.id} runs inside ${ph.merged_into}; init that phase instead.`); process.exit(5); }
    phaseName = `${ph.id} ${ph.name}`; phaseId = ph.id; origin = ph.origin ?? {};
    for (const sg of ph.segments) for (const id of sg.cases) seg[id] = sg.id;
    const order = ph.segments.flatMap((sg: any) => sg.cases);
    cases = order.map((id: string) => cases.find(c => c.ID === id)!).filter(Boolean);
  }
  writeFileSync(STATE, `# Run state — ${phaseName}\n\nTable: ${rest[0]}\n${pi >= 0 ? `Phases: ${rest[pi + 1]} ${rest[pi + 2]}\n` : ''}Started: ${new Date().toISOString()}\n\n` +
    `## Environment\n(build, server, device, tier, credit balance, Pink toggles, Log stage timings, Write Log)\n\n## Checkpoints\n`);
  const now = new Date().toISOString(); let pre = 0;
  save(cases.map(c => {
    const nd = needs[c.ID] ?? []; const miss = nd.filter(n => unavailable[n]);
    const row = { ID: c.ID, Phase: origin[c.ID] ?? phaseId, Segment: seg[c.ID] ?? '', Needs: nd.join(' '), Section: c.Section, Action: c.Action, 'Expected Result': c['Expected Result'], Result: 'Not run', Disposition: '', Actual: '', Evidence: '', 'Recorded At': '' };
    // A reason may start with its disposition ("observability: no fault switch…"); the default is test-data.
    const as = miss.map(n => unavailable[n].match(/^([a-z-]+):\s/)?.[1]).find(d => d && DISPOSITIONS.includes(d)) ?? 'test-data';
    if (miss.length) { pre++; Object.assign(row, { Result: 'Blocked', Disposition: as, Actual: `Not run by policy: needs ${miss.map(n => `${n} (${unavailable[n]})`).join('; ')}`, 'Recorded At': now }); }
    return row;
  }));
  console.log(`${cases.length} cases → ${file}${pre ? `; ${pre} recorded Blocked up front because they need an unavailable fixture` : ''}`);
  // the hub sees a run from its start, not from its first recorded case (user, 2026-12-17): the feature's small files,
  // so the new run folder arrives with the phase it runs; nothing where no hub is named (lib/hub.ts › kickPush)
  const feature = featureOf(runDir);
  kickPush(feature ? { scope: feature, tier: 'light' } : { run: runDir, tier: 'light' });
} else if (cmd === 'set') {
  const args = [...rest];
  const ai = args.indexOf('--as');
  const disposition = ai >= 0 ? args.splice(ai, 2)[1] : '';
  const [id, result, actual, ...evidence] = args;
  if (!RESULTS.includes(result)) throw new Error(`Result must be one of ${RESULTS.join(', ')}`);
  if (disposition && !DISPOSITIONS.includes(disposition)) throw new Error(`--as must be one of ${DISPOSITIONS.join(', ')}`);
  if ((result === 'Fail' || result === 'Blocked') && !disposition) throw new Error(`${result} needs --as <${DISPOSITIONS.join('|')}>`);
  const rows = load(); const r = rows.find(x => x.ID === id);
  if (!r) throw new Error(`No case ${id} in ${file}`);
  Object.assign(r, { Result: result, Disposition: disposition, Actual: actual ?? '', Evidence: evidence.join(' '), Carried: '', 'Recorded At': new Date().toISOString() });
  save(rows); stampAct(`set ${id} ${result}`); console.log(`${id}: ${result}${disposition ? ` (${disposition})` : ''}`);
  // what `finish` will hold against the run, said now while the case is fresh (a note, never a refusal)
  if (result !== 'Not run' && !(actual ?? '').trim()) console.log(`  note: ${id} has an empty Actual; \`finish\` fails on it. Record what was seen.`);
  if (result === 'Fail') { const { expectedSteps, missingSteps } = await import('./lib/run-finish.ts'), miss = missingSteps(r['Expected Result'] ?? '', actual ?? '');
    if (miss.length) console.log(`  note: ${id} fails a row with steps ${expectedSteps(r['Expected Result']).join(', ')} and its text names no Step ${miss.join(', ')}; \`finish\` fails on it (run step 2: 「Step N: …」 per step).`); }
  // the hub sees a run while it is going (2026-12-17): the small files and small copies of the screenshots, in the
  // background, at most every 2 minutes; nothing where no hub is named (lib/hub.ts › kickPush)
  kickPush({ run: runDir, tier: 'light', gapMs: 2 * 60_000 });
} else if (cmd === 'wait') {
  const [id, what, how] = rest;
  if (!id || !['start', 'end'].includes(what) || (how && !['left', 'in-place'].includes(how))) { console.error('Usage: node scripts/run-log.ts <run dir> wait <ID> start|end [left|in-place]'); process.exit(2); }
  if (!load().some(r => r.ID === id)) throw new Error(`No case ${id} in ${file}`);
  appendFileSync(join(runDir, 'waits.jsonl'), JSON.stringify({ at: new Date().toISOString(), case: id, what, ...(how ? { how } : {}) }) + '\n');
  stampAct(`wait ${id} ${what}`);
  if (what === 'start') console.log(`${id}: generation started${how ? ` (${how})` : ''}`);
  else {
    const { loadWaits } = await import('./lib/wait-plan.ts'), w = loadWaits(runDir).filter(x => x.case === id && x.end !== null).pop();
    console.log(w ? `${id}: generation took ${Math.round((w.end! - w.start) / 1000)} s; ${w.rows.length ? `${w.rows.join(', ')} worked on meanwhile for ${Math.round(w.usedS)} s (name them in this row's result)` : 'no other row worked on meanwhile'}` : `${id}: no start was recorded for this generation (\`wait ${id} start\` goes right after the Generate press)`);
  }
} else if (cmd === 'carry') {
  const m = new RegExp(`library/([a-z0-9-]+/[a-z0-9-]+)/(${PLATFORMS.join('|')})/runs/([^/]+)$`).exec(resolve(runDir).replace(/\\/g, '/'));
  if (!m) throw new Error(`carry needs a run folder of a table (library/<product>/<feature>/<platform>/runs/<run>): ${runDir}`);
  const [, feature, platform, run] = m, dry = rest.includes('--dry');
  const rows = load(), prev = previousResults(join(runDir, '..'), run), links = caseBugs(feature, platform);
  // only the bugs of cases that could be carried are asked for; eCL is read now, never taken from an older reading
  const maybe = decide(rows, prev, links, () => 'assigned').filter(d => d.carry);
  const codes = [...new Set(maybe.flatMap(d => d.codes))];
  const asked = codes.length ? await refreshBugs(codes) : { error: undefined };
  if (asked.error) { console.log(`Nothing carried forward: eCL could not be read (${asked.error}). Every case runs.`); process.exit(0); }
  const FRESH = 10 * 60_000, status = (c: string) => { const s = bugStatus(c); return s && Date.now() - s.at < FRESH ? s.status : undefined; };
  const all = decide(rows, prev, links, status), carry = all.filter(d => d.carry), today = new Date().toISOString().slice(0, 10), now = new Date().toISOString();
  for (const d of carry) console.log(`carry ${d.id}: ${d.prev!.row.Result} in ${d.prev!.run} · ${d.why}`);
  for (const d of all.filter(d => !d.carry && d.prev && ['Fail', 'Blocked'].includes(d.prev.row.Result) && d.prev.row.Disposition === 'defect')) console.log(`run   ${d.id}: ${d.why}`);
  // a dry list is kept, so scripts/carry-check.ts can set it against what the run then records (the trial of the rule)
  if (dry) writeFileSync(join(runDir, 'carry-dry.json'), JSON.stringify({ at: now, carried: carry.map(d => ({ id: d.id, result: d.prev!.row.Result, run: d.prev!.run, bugs: d.codes.map(c => ({ code: c, status: status(c) })) })) }, null, 1));
  if (!dry && carry.length) {
    for (const d of carry) Object.assign(rows.find(r => r.ID === d.id)!, carriedRecord(d, status, today), { 'Recorded At': now });
    save(rows); stampAct(`carry ${carry.length}`);
  }
  console.log(`${carry.length} of ${rows.filter(r => r.Result === 'Not run' || carry.some(d => d.id === r.ID)).length} open cases ${dry ? 'would be' : 'are'} carried forward as known failures (not run); ${all.length - carry.length} run.`);
} else if (cmd === 'summary') {
  const rows = load(); const c: Record<string, number> = {}; const d: Record<string, number> = {};
  for (const r of rows) { c[r.Result] = (c[r.Result] ?? 0) + 1; if (r.Disposition) d[r.Disposition] = (d[r.Disposition] ?? 0) + 1; }
  console.log(JSON.stringify(c));
  if (Object.keys(d).length) console.log(JSON.stringify({ dispositions: d }));
  const carried = rows.filter(r => r.Carried);
  if (carried.length) console.log(`Carried forward, not run on this build (known failures, eBug still open): ${carried.length} — ${carried.map(r => r.ID).join(', ')}`);
  for (const r of rows.filter(r => ['Fail', 'Blocked', 'Inconclusive'].includes(r.Result)))
    console.log(`${r.Result.padEnd(12)} ${(r.Disposition || '-').padEnd(13)} ${r.ID} ${r.Actual}`);
} else if (cmd === 'checkpoint') {
  const rows = load(); const c: Record<string, number> = {};
  for (const r of rows) c[r.Result] = (c[r.Result] ?? 0) + 1;
  const open = rows.find(r => r.Result === 'Not run' || r.Result === 'Inconclusive');
  appendFileSync(STATE, `\n### ${new Date().toISOString()}${open ? ` · next ${open.ID} (${open.Segment || '-'})` : ' · all recorded'}\n` +
    `${JSON.stringify(c)}\n\n${rest.join(' ')}\n`);
  console.log(`checkpoint written to ${STATE}`);
  kickPush({ run: runDir, tier: 'full' });   // a checkpoint ends a stretch of work: the originals and logs follow (2026-12-17)
} else if (cmd === 'next') {
  const rows = load(); const c: Record<string, number> = {};
  for (const r of rows) c[r.Result] = (c[r.Result] ?? 0) + 1;
  const pending = rows.filter(r => r.Result === 'Not run');
  const recover = rows.filter(r => r.Result === 'Inconclusive');
  console.log(JSON.stringify(c));
  if (existsSync(STATE)) { const st = readFileSync(STATE, 'utf8'); const i = st.lastIndexOf('\n### '); console.log('\nLast checkpoint:' + (i >= 0 ? st.slice(i) : ' none')); }
  if (pending.length) {
    const n = pending[0]; const segLeft = pending.filter(r => r.Segment === n.Segment).length;
    console.log(`\nNext: ${n.ID} in segment ${n.Segment || '-'} (${segLeft} left in it, ${pending.length} left in this run)\n  ${n.Section}: ${n.Action}\n  Expected: ${n['Expected Result']}`);
  } else console.log('\nNo Not run cases left.');
  if (recover.length) console.log(`Recovery queue (Inconclusive): ${recover.map(r => r.ID).join(', ')}`);
} else if (cmd === 'time') {
  // Activity points: activity.log lines, results' Recorded At, and evidence file times (screenshots, logs, ledger);
  // evidence times are stamped into activity.log once, so every computer gets the same points (lib/run-ledger.ts).
  const idleMin = Number(rest[rest.indexOf('--idle') + 1]) || 15;
  const t = runTime(runDir, load(), idleMin);
  if (!t) { console.log('Not enough activity yet.'); }
  else {
    console.log(`wall ${hm(t.wall)} (${new Date(t.from).toISOString()} → ${new Date(t.to).toISOString()})`);
    console.log(`test time ${hm(t.active)} · idle ${hm(t.idle.reduce((s, [a, b]) => s + b - a, 0))} in ${t.idle.length} gap(s) over ${idleMin} min`);
    for (const [a, b] of t.idle) console.log(`  idle ${new Date(a).toISOString()} → ${new Date(b).toISOString()} (${hm(b - a)})`);
    console.log('per segment (test time up to each recorded case):'); for (const [k, v] of t.segments) console.log(`  ${k.padEnd(5)} ${hm(v)}`);
    if (rest.includes('--cases')) { console.log('per case:'); for (const c of t.cases) console.log(`  ${c.id} ${c.segment.padEnd(5)} ${hm(c.ms)}`); }
  }
} else if (cmd === 'gate') {
  // A phase preflight, e.g. one Seedance 2.0 preview before any video case. Recorded in run-state.md either way.
  const [need, verdict, ...ev] = rest; const evidence = ev.join(' ');
  if (!need || !['pass', 'fail'].includes(verdict)) throw new Error('gate <need> pass|fail "<evidence>"');
  const rows = load(); const now = new Date().toISOString(); const hit: string[] = [];
  if (verdict === 'fail') for (const r of rows) if (r.Result === 'Not run' && (r.Needs ?? '').split(' ').includes(need)) {
    Object.assign(r, { Result: 'Blocked', Disposition: 'defect', Actual: `Gate ${need} failed ${now.slice(0, 16)}Z: ${evidence} — retest queue`, 'Recorded At': now }); hit.push(r.ID);
  }
  save(rows); stampAct(`gate ${need} ${verdict}`);
  appendFileSync(STATE, `\n### ${now} · gate ${need} ${verdict}\n${hit.length ? `Blocked: ${hit.join(', ')}` : 'no cases changed'}\n\n${evidence}\n`);
  console.log(`gate ${need}: ${verdict}${hit.length ? ` — ${hit.length} cases Blocked: ${hit.join(', ')}` : ''}`);
} else if (cmd === 'retest') {
  const rows = load().filter(r => r.Result === 'Blocked' && /^Gate \S+ failed|upstream|video failure|retest/i.test(r.Actual));
  console.log(rows.length ? rows.map(r => `${r.ID} ${(r.Segment || '-').padEnd(5)} ${r.Actual.slice(0, 140)}`).join('\n') : 'No gate-blocked cases.');
} else if (['finish', 'report-tables', 'wrapup', 'usage', 'observe'].includes(cmd)) {
  // The run's deliverables (lib/run-finish.ts), loaded only here: `set` and the other commands of a segment stay light.
  const F = await import('./lib/run-finish.ts');
  const pi = rest.indexOf('--plan'), plan = pi >= 0 ? rest.splice(pi, 2)[1] : undefined;
  if (cmd === 'finish') {
    const f = F.checkRun(runDir, { plan, strict: rest.includes('--strict') });
    console.log(F.printFinish(f)); process.exit(f.missing.length ? 1 : 0);
  } else if (cmd === 'report-tables') {
    if (rest.includes('--write')) { const { syncCodex } = await import('./lib/codex-usage.ts'), r0 = F.loadRun(runDir, plan); syncCodex(r0.dir, r0.feature, r0.rows); }
    const run = F.loadRun(runDir, plan);
    if (rest.includes('--write')) { const w = F.writeBlocks(run); console.log(`${w.file}: ${[w.replaced.length && `replaced ${w.replaced.join(', ')}`, w.added.length && `added ${w.added.join(', ')} at the end (move each block where it reads best)`, w.removed.length && `removed ${w.removed.join(', ')}`].filter(Boolean).join(' · ') || 'nothing to write'}`); }
    else console.log(F.reportBlocks(run).map(b => b.text).join('\n\n'));
  } else if (cmd === 'usage') {
    const C = await import('./lib/codex-usage.ts'), run = F.loadRun(runDir, plan);
    if (rest.includes('--write')) { const s = C.syncCodex(run.dir, run.feature, run.rows); console.log(`${C.CODEX_LEDGER}: ${s.lines} line(s), ${s.added} new from this computer's Codex sessions`); }
    console.log(F.block(F.loadRun(runDir, plan), 'usage').split('\n').slice(1, -1).join('\n'));
  } else if (cmd === 'observe') {
    const opt = (n: string) => { const i = rest.indexOf(n); return i < 0 ? undefined : rest.splice(i, 2)[1]; };
    const as = opt('--as'), cases = opt('--case'), segment = opt('--segment'), outcome = opt('--outcome'), [first, ...more] = rest;
    try {
      if (first && /^O-\d+$/.test(first)) { if (!outcome) throw new Error('observe <O-n> --outcome <kind> "<note>" [--as <category>]'); F.settleObservation(runDir, first, outcome, more.join(' '), as); console.log(`${first}: ${outcome}`); }
      else if (first) { const open = load().find(r => r.Result === 'Not run'); console.log(`${F.addObservation(runDir, { category: as ?? '', text: first, cases, segment: segment ?? (open ? open.Segment : 'wrap-up'), evidence: more })} recorded (${as})`); }
      else for (const o of F.loadObservations(runDir)) console.log(`${o.id.padEnd(5)} ${(o.category || '(no category)').padEnd(13)} ${(o.outcome ? `${o.outcome}: ${o.note}` : 'open').slice(0, 60).padEnd(60)} ${o.text.slice(0, 90)}`);
    } catch (e) { console.error((e as Error).message); process.exit(2); }
  } else {
    const [step, state, ...note] = rest;
    if (step) { try { F.setWrapup(runDir, step, state, note.join(' ')); } catch (e) { console.error((e as Error).message); process.exit(2); } }
    const w = F.loadWrapup(runDir).steps;
    for (const s of F.WRAPUP_STEPS) console.log(`${(w[s.id]?.state ?? 'not recorded').padEnd(12)} ${s.id.padEnd(17)} ${w[s.id]?.note || s.what}`);
    for (const [id, s] of Object.entries(w)) if (!F.WRAPUP_STEPS.some(x => x.id === id)) console.log(`${s.state.padEnd(12)} ${id.padEnd(17)} ${s.note}`);
  }
} else { console.error(`Unknown command ${cmd}`); process.exit(2); }
