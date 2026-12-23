// Convert a finished spec agent v2 table into automated tests (AT) for the product's AT repo on that platform:
// the cases of the chosen priorities → a checklist in the AT outline format, ordered as one continuous flow → pytest
// code whose locators come from what the agentic run recorded (at-conversion skill; user, 2026-12-01).
// Everything is kept in at/<platform>/<product>/<feature>/ at the repo root (atDir, lib/library.ts; user, 2026-12-04/18):
//   selection.json   the priorities chosen, the cases they give with their newest result, and the ones no run walked
//   material.md      per case: the row, what the run saw, and every action the run recorded with its locator (not committed)
//   flow.json        written by the agent: classes → steps (action, expected result, the cases each step checks), left_out
//   checklist.xlsx   rendered from flow.json in the team's sheet format (PDR-A SFT workbook): one sheet for the feature
//   checklist.txt    the same steps as the AT repo's outline: class title, then tab-indented 「action → expected result」
//   conversion.json  the conversion in figures, written by `checklist` and `check`: the pages read it (the Dashboard lists
//                    the table under Regression (AT), waiting to be confirmed, from the moment it exists)
//   steps.md         per checklist step: its cases' recorded actions, the brief for writing the code (not committed)
//   code/            laid out as in the AT repo. pom-chain (Android): tests/<feature>/test_<feature>.py and
//                    src/pages/<feature>_page.py. recorder (iOS): pytest/tests/test_<feature>_<NN>_<section>.py, one flat
//                    test per checklist section, no page object
//                    pom-chain on iOS: tests/<suite folder>/test_<feature>_ios.py, one file, locators at its top.
//                    scenario (Android): <suite>/SFT/test_<app>_SFT_Scenario_<ID>_<feature>.py, its head copied from a
//                    sibling of the AT checkout (code --at-repo), and <suite>/pages/locator/_new_<feature>.py
//                    (lib/at-shapes.ts; lib/at-convert.ts codeShape; user, 2026-12-15)
// Every command takes --platform android|ios (default android): each platform's table is converted on its own, into
// the AT framework product.json › at.<platform>[].framework names (lib/at-convert.ts frameworkOf; user, 2026-12-08).
// Usage: node scripts/at.ts <product>/<feature> status
//        node scripts/at.ts <product>/<feature> material --priority P1[,P2,P3] [--failed include|leave-out] [--anyway]
//            --failed: cases that failed in the run are always included (user, 2026-12-03); leave-out only when the user asks
//        node scripts/at.ts <product>/<feature> checklist          check flow.json, write checklist.txt
//        node scripts/at.ts <product>/<feature> code [--force] [--at-repo <AT checkout>]   write the skeleton, the locators' start and
//            steps.md; a scenario suite's first skeleton needs --at-repo (its head is a sibling file's)
//        node scripts/at.ts <product>/<feature> check [--at-repo <AT checkout>]
//        node scripts/at.ts <product>/<feature> export <AT checkout> [--overwrite]
//            recorder: the files get the suite's next five-digit sequence numbers (test_00229_…); never replaces a file
// What a run recorded: Android actions.jsonl (device-android.ts); iOS taps.jsonl + activity.log (device.ts).
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { readRecords } from './lib/csv.ts';
import { LIBRARY, ROOT, arg, atDir, platformName, readManifest, tableDir, writeJson } from './lib/library.ts';
import { PYTHON } from './lib/python.ts';
import { productJson } from './lib/profile.ts';
import ExcelJS from 'exceljs';
import { actionLine, checkCode, checkFlow, checkMaterial, checkRecorderCode, checkRecorderTests, checkTests, checklistSheet, className, codeShape, conversionOf, featurePage, frameworkOf, knownIds, locatorOf, recorderFile, recorderLabels, recorderName,
  renderChecklist, renderRecorderTest, renderSkeleton, runActions, stepLine,
  type Action, type Flow, type Material, type Picked, type Selection } from './lib/at-convert.ts';
import { checkIosPomCode, checkIosPomTests, checkScenarioCode, checkScenarioTests, iosNamesIn, iosPomFile, locatorNamesIn, predicateLine, renderIosPomTest, renderScenarioLocators,
  renderScenarioTest, scenarioClass, scenarioFile, scenarioHead, scenarioLocatorFile, scenarioMethods, type ScenarioFlow } from './lib/at-shapes.ts';

const [feature, cmd, target] = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !['--priority', '--at-repo', '--failed', '--platform'].includes(all[i - 1]));
const has = (f: string) => process.argv.includes(f);
const fail = (m: string): never => { console.error(m); process.exit(1); };
if (!feature || !cmd) fail('Usage: node scripts/at.ts <product>/<feature> status | material --priority P1[,P2,P3] | checklist | code | check | export <AT checkout>');
const PLATFORM = arg('platform') ?? 'android';
if (!['android', 'ios'].includes(PLATFORM)) fail('--platform android | ios (the platforms an AT framework is known for)');
const PRODUCT = productJson(feature.split('/')[0]), FRAMEWORK = frameworkOf(PRODUCT, PLATFORM), IOS = PLATFORM === 'ios', PNAME = platformName(PLATFORM), P = IOS ? ' --platform ios' : '';
const TABLE = tableDir(feature, PLATFORM), AT = atDir(feature, PLATFORM), CODE = join(AT, 'code');
if (!existsSync(join(TABLE, 'cases.csv'))) fail(`${feature} has no approved ${PNAME} table (${relative(ROOT, TABLE)}/cases.csv). Each platform's table is converted on its own: --platform android | ios.`);
// the product's AT reference on this platform: what its existing tests already use (scripts/at-reference.ts)
const REFERENCE = join(LIBRARY, feature.split('/')[0], 'profile', 'at', PLATFORM, 'suite.json');
const rel = (p: string) => relative(ROOT, p);
// the product's AT test material: the album the AT phones carry; converted tests pick their files only from it (user, 2026-12-04)
// a platform's own album (at.<platform>[0].material) comes first; the product-wide at.material is the Android phones'
const SUITE0 = ((a: any) => Array.isArray(a) ? a[0] : a)((PRODUCT?.at as any)?.[PLATFORM]);
// a product with no AT suite named on this platform has no AT shape to write in: never borrow the other platform's or
// another product's (at-conversion SKILL.md › Platforms). status still reads the table.
if (!SUITE0 && cmd !== 'status') fail(`${PRODUCT?.name ?? feature.split('/')[0]} has no AT suite on ${PNAME} (product.json › at.${PLATFORM}): ask the user for the AT repo or a sample test and checklist first, then name it there and in the product's profile.`);
// the shape the code is written in: pom-android and recorder below, pom-ios and scenario at the end of this file
const SHAPE = codeShape(FRAMEWORK, PLATFORM);
if (SUITE0 && !SHAPE.written && ['code', 'check', 'export'].includes(cmd)) fail(`${cmd}: no ${FRAMEWORK} suite was ever read on ${PNAME}, so at.ts has no shape to write. Read the AT repo first and write its code reference (at-conversion SKILL.md › Platforms and frameworks).`);
const MATERIAL = (SUITE0?.material ?? (IOS ? null : (PRODUCT?.at as any)?.material) ?? null) as Material | null;
const readJson = <T,>(p: string): T | null => existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;

// ---- the table and its runs ----
const rows = readRecords(readFileSync(join(TABLE, 'cases.csv'), 'utf8')).filter(r => r.ID && r.Section !== 'MUI');
const runsDir = join(TABLE, 'runs');
// MUI and design (Figma) checks are never converted (user, 2026-12-01): the table's MUI rows are left out above, and the
// MUI and design-check runs are not a source of results or recorded actions
const allRuns = existsSync(runsDir) ? readdirSync(runsDir).filter(n => !n.startsWith('_') && statSync(join(runsDir, n)).isDirectory()).sort() : [];
const runs = allRuns.filter(n => !/(^|-)(mui|design)(-|$)/i.test(n));   // every run folder's saved page sources still count as seen locators (check)
const results = (run: string) => { const f = join(runsDir, run, 'results.csv'); return existsSync(f) ? readRecords(readFileSync(f, 'utf8')).filter(r => r.ID && r.Section !== 'MUI') : []; };
const ran = (r: Record<string, string>) => !!r.Result && !/^not run/i.test(r.Result);
// the newest result of each case from any run (as the Dashboard counts them)
const latest = new Map<string, { run: string; at: number; rec: Record<string, string> }>();
for (const run of runs) for (const r of results(run)) if (ran(r)) { const at = Date.parse(r['Recorded At']) || 0; if ((latest.get(r.ID)?.at ?? -1) <= at) latest.set(r.ID, { run, at, rec: r }); }
// the walk order: the newest full run's order (its plan's segments), else the run with the most rows
const fullRuns = runs.filter(n => /full/i.test(n) && results(n).length);
// (rows with a result, not rows listed: a one-row recheck's results.csv may list the whole table as 「Not run」)
const ranIn = (n: string) => results(n).filter(ran).length;
const orderRun = fullRuns.at(-1) ?? [...runs].sort((a, b) => ranIn(a) - ranIn(b)).at(-1) ?? '';
const order = new Map(results(orderRun).map((r, i) => [r.ID, i]));
const bugsIn = (t: string) => [...new Set(t.match(/\b[A-Z]{3}\d{6}P\d{4}\b/g) ?? [])];
const planOf = (run: string) => { const f = existsSync(runsDir) ? readdirSync(runsDir).filter(n => /^RUN-PLAN.*\.md$/.test(n)).map(n => join(runsDir, n)).find(p => readFileSync(p, 'utf8').includes(run)) : undefined;
  const t = f ? readFileSync(f, 'utf8') : ''; return { phone: /^- Phone: ([^\n.(,]+)/m.exec(t)?.[1]?.trim() ?? '', build: /^- Build: ([\d.]+ \([^)]*\))/m.exec(t)?.[1] ?? '' }; };
const byPriority = (p: string) => rows.filter(r => r.Priority === p);
const state = (id: string) => latest.get(id)?.rec.Result.split(/[\s:(]/)[0] ?? 'Not run';

function selection(): Selection { return readJson<Selection>(join(AT, 'selection.json')) ?? fail(`No selection yet: node scripts/at.ts ${feature} material --priority P1[,P2,P3]${P}`); }
function flow(): Flow { return readJson<Flow>(join(AT, 'flow.json')) ?? fail(`No ${rel(join(AT, 'flow.json'))} yet: write it from material.md (at-conversion skill, references/checklist.md)`); }
const report = (r: { errors: string[]; warnings: string[] }) => { for (const w of r.warnings) console.log(`  warning: ${w}`); for (const e of r.errors) console.log(`  ERROR: ${e}`); };
const actionsCache = new Map<string, ReturnType<typeof runActions>>();
const actionsOf = (run: string) => actionsCache.get(run) ?? actionsCache.set(run, runActions(join(runsDir, run))).get(run)!;
/** A case's recorded actions: from the run its newest result came from, else the newest run that recorded any for it. */
function recorded(id: string): { run: string; source: string; list: Action[] } {
  for (const run of [latest.get(id)?.run, ...[...runs].reverse()].filter(Boolean) as string[]) {
    const a = actionsOf(run), list = a.byCase.get(id); if (list?.length) return { run, source: list.some(x => x.el?.ios) ? 'taps.jsonl + activity.log' : list.some(x => x.el) ? 'actions.jsonl' : 'activity.log', list };
  }
  return { run: '', source: 'none', list: [] };
}

switch (cmd) {
  case 'status': {
    const m = readManifest(feature, PLATFORM);
    if (!SUITE0) console.log(`No AT suite is named for this product on ${PNAME} (product.json › at.${PLATFORM}): the table cannot be converted until the user gives its AT repo.`);
    console.log(`${feature} ${PLATFORM} (AT framework: ${SUITE0 ? `${FRAMEWORK}, code reference ${SHAPE.reference}` : 'none named'}): table v${m?.version ?? '?'}, ${rows.length} cases (MUI rows left out), ${runs.length} run folders, flow order from ${orderRun || '(no run)'}`);
    const refLine = existsSync(REFERENCE) ? `  AT reference: node scripts/at-reference.ts ${feature} ${PLATFORM}   (the existing tests that walk this feature, and their locators)` : FRAMEWORK === 'recorder' ? `  No AT reference for this product on ${PNAME} (scripts/at-reference.ts harvest <AT checkout>): locators come from the runs only.`
      : `  AT reference: the AT repo itself, read in its checkout; the product's profile says which test file walks which feature (node scripts/profile.ts ${feature} at-conversion --platform ${PLATFORM}).`;
    if (!runs.length || !latest.size) { console.log('No run has results: the table is not ready for the conversion (run it first).'); console.log(refLine); break; }
    const notRun = results(orderRun).filter(r => !ran(r)).length;
    console.log(notRun ? `  ${orderRun} still has ${notRun} rows 「Not run」: the run is not finished.` : `  ${orderRun}: every row has a result.`);
    for (const p of ['P1', 'P2', 'P3']) { const c = byPriority(p), n = (re: RegExp) => c.filter(r => re.test(state(r.ID))).length;
      console.log(`  ${p}: ${c.length} cases · Pass ${n(/^pass/i)} · Fail ${n(/^fail/i)} · Blocked ${n(/^block/i)} · no result ${n(/^not/i)}`); }
    const other = rows.filter(r => !['P1', 'P2', 'P3'].includes(r.Priority)).length; if (other) console.log(`  other priorities: ${other} cases`);
    const withEls = runs.filter(r => existsSync(join(runsDir, r, IOS ? 'taps.jsonl' : 'actions.jsonl')));
    if (IOS) console.log(withEls.length ? `  Elements recorded (taps.jsonl) in: ${withEls.join(', ')}` : '  No run has taps.jsonl: only the commands in activity.log are known, so `id` presses give accessibility ids, `lbl` gives a text and `tap X Y` gives nothing; take those from the AT reference or a page source.');
    else console.log(withEls.length ? `  Elements recorded (actions.jsonl) in: ${withEls.join(', ')}` : '  No run has actions.jsonl (recorded since 2026-12-01): only the commands in activity.log are known, so `id` presses give locators, `lbl` gives a text and `tap X Y` gives nothing; those steps need the element looked up on a phone.');
    const sel = readJson<Selection>(join(AT, 'selection.json'));
    console.log(sel ? `  Selection: ${sel.priorities.join(', ')} → ${sel.cases.length} cases (${sel.not_ready.length} not walked), made ${sel.made}` : '  No selection yet (material --priority …).');
    for (const f of ['flow.json', 'checklist.txt']) console.log(`  ${f}: ${existsSync(join(AT, f)) ? 'present' : 'not yet'}`);
    console.log(`  code/: ${existsSync(CODE) ? pyFiles().map(f => relative(CODE, f)).join(', ') || 'empty' : 'not yet'}`);
    console.log(refLine);
    break;
  }
  case 'material': {
    const want = (arg('priority') ?? '').toUpperCase().split(/[,+\s]+/).filter(Boolean);
    if (!want.length || want.some(p => !['P1', 'P2', 'P3'].includes(p))) fail('--priority P1, P2, P3 or a combination (P1,P2): ask the user which when they did not say.');
    if (!latest.size) fail('No run has results for this table: nothing to convert yet.');
    const notRun = results(orderRun).filter(r => !ran(r)).length;
    if (notRun && !has('--anyway')) fail(`${orderRun} still has ${notRun} rows 「Not run」: the agentic run is not finished. Finish it, or pass --anyway to convert what has a result.`);
    const failed = arg('failed') ?? 'include'; if (!['include', 'leave-out'].includes(failed)) fail('--failed include | leave-out');
    const chosen = rows.filter(r => want.includes(r.Priority)).sort((a, b) => (order.get(a.ID) ?? 1e6) - (order.get(b.ID) ?? 1e6));
    const cases: Picked[] = [], not_ready: Selection['not_ready'] = [];
    for (const r of chosen) {
      const l = latest.get(r.ID), res = l?.rec.Result ?? '';
      if (!l) { not_ready.push({ case: r.ID, why: 'no run has a result for it' }); continue; }
      if (/^fail/i.test(res) && failed === 'leave-out') { const b = bugsIn(`${l.rec.Actual} ${l.rec.Disposition} ${l.rec.Evidence}`); not_ready.push({ case: r.ID, why: `failed in ${l.run}${b.length ? ` (${b.join(', ')})` : ''}: left out until it is fixed (user's choice)` }); continue; }
      if (!/^(pass|fail)/i.test(res)) { not_ready.push({ case: r.ID, why: `${res.split(/[:(]/)[0].trim()} in ${l.run}: the run did not walk it, so nothing is recorded` }); continue; }
      cases.push({ id: r.ID, priority: r.Priority, section: r.Section, result: res.split(/[\s:(]/)[0], run: l.run, segment: results(orderRun).find(x => x.ID === r.ID)?.Segment || undefined, ebugs: bugsIn(`${l.rec.Actual} ${l.rec.Disposition} ${l.rec.Evidence}`) });
    }
    const sel: Selection = { feature, platform: PLATFORM, priorities: want, table_version: readManifest(feature, PLATFORM)?.version ?? null, order_from: orderRun, failed, made: new Date().toISOString().slice(0, 10), cases, not_ready };
    mkdirSync(AT, { recursive: true }); writeJson(join(AT, 'selection.json'), sel);
    const byId = new Map(rows.map(r => [r.ID, r])); let elems = 0, coords = 0;
    const out = [`# AT material: ${feature} ${PLATFORM}, ${want.join(' + ')} (table v${sel.table_version}, order of ${orderRun})`, '',
      'Generated by `scripts/at.ts material`; do not edit. Cases are in the order the run walked them, under the segment that',
      'walked them: a segment is one continuous flow and becomes one section of the checklist. Each case lists what the run',
      `recorded on the phone: \`⇒\` is the locator the press gives (${IOS ? 'accessibility ids as the page source had them' : 'resource-ids as the page source had them'}).`,
      ...(existsSync(REFERENCE) ? [`The product's existing AT tests that walk this feature, with the locators they use: \`node scripts/at-reference.ts ${feature} ${PLATFORM}\`.`] : []), ''];
    // grouped by the run's segments: each segment was one continuous walk, and becomes one section of the checklist
    let segment: string | undefined = '';
    for (const c of cases) {
      const r = byId.get(c.id)!, l = latest.get(c.id)!, rec = recorded(c.id), plan = planOf(c.run);
      if (c.segment !== segment) { segment = c.segment; const n = cases.filter(x => x.segment === segment).length;
        out.push(`## Segment ${segment ?? '(none)'} of ${orderRun}: ${n} chosen case${n === 1 ? '' : 's'}, walked in this order as one flow`, ''); }
      out.push(`### ${c.id} · ${r.Section} · ${c.priority} · ${c.result} (${c.run}${l.rec.Segment ? `, ${l.rec.Segment}` : ''}${plan.build ? `, ${plan.build}` : ''})`);
      if (c.ebugs.length) out.push(`eBugs named in the result: ${c.ebugs.join(', ')}`);
      for (const k of ['Precondition', 'Action', 'Expected Result']) if (r[k]) out.push(`**${k}**`, r[k]);
      if (l.rec.Actual) out.push('**Seen in the run**', l.rec.Actual.length > 900 ? `${l.rec.Actual.slice(0, 900)}…` : l.rec.Actual);
      out.push(`**Recorded actions** (${rec.source === 'none' ? 'none recorded for this case' : `${rec.source}, ${rec.run}`})`);
      for (const a of rec.list) { out.push(`- ${brief(a)}`); if (locatorOf(a.el) || a.cmd === 'id') elems++; else if (['tap', 'hold', 'burst', 'lbl', 'tapif'].includes(a.cmd)) coords++; }
      out.push('');
    }
    if (not_ready.length) out.push('## Not in the checklist (not walked by a run, or failed and left out)', '', ...not_ready.map(n => `- ${n.case}: ${n.why}`), '');
    out.push(...materialSection());
    writeFileSync(join(AT, 'material.md'), out.join('\n'));
    console.log(`${want.join(' + ')}: ${cases.length} cases to convert (${cases.filter(c => c.result === 'Fail').length} failed in the run), ${not_ready.length} not ready → ${rel(join(AT, 'selection.json'))}`);
    console.log(`Material → ${rel(join(AT, 'material.md'))} · presses with a locator ${elems}, without ${coords}`);
    if (coords) console.log(`Presses without a locator came from \`tap X Y\` / \`lbl\` with no element recorded (${IOS ? 'no taps.jsonl for them' : 'a run made before actions.jsonl'}): their steps get a TODO in the code until the element is read on a phone${IOS ? ' or found in the AT reference' : ''}.`);
    break;
  }
  case 'checklist': {
    const f = flow(), sel = selection(), r = checkFlow(f, sel); report(r);
    if (r.errors.length) fail(`${r.errors.length} error(s) in flow.json: fix them, then run checklist again.`);
    writeFileSync(join(AT, 'checklist.txt'), renderChecklist(f));
    await writeSheet(f);
    writeJson(join(AT, 'conversion.json'), conversionOf(f, sel, readJson<{ code?: any }>(join(AT, 'conversion.json'))?.code));
    const steps = f.classes.reduce((n, c) => n + c.steps.length, 0), covered = new Set(f.classes.flatMap(c => c.steps.flatMap(s => s.cases ?? []))).size;
    console.log(`Checklist → ${rel(join(AT, 'checklist.xlsx'))} (sheet) and checklist.txt (outline): ${f.classes.length} classes, ${steps} steps, ${covered} of ${sel.cases.length} chosen cases in steps, ${f.partial?.length ?? 0} of them partly (reasons in flow.json), ${f.left_out?.length ?? 0} left out with a reason, ${sel.not_ready.length} not ready (no walk recorded, or failed and left out).`);
    break;
  }
  case 'code': {
    const f = flow(), sel = selection(), r = checkFlow(f, sel); report(r);
    if (r.errors.length) fail('flow.json has errors: run checklist first.');
    if (SHAPE.shape === 'recorder') { recorderCode(f); break; }
    if (SHAPE.shape === 'pom-ios') { iosPomCode(f, sel); break; }
    if (SHAPE.shape === 'scenario') { scenarioCode(f); break; }
    const test = join(CODE, 'tests', f.feature, `test_${f.feature}.py`), fp = featurePage(f), page = join(CODE, 'src', 'pages', `${fp.module}.py`);
    mkdirSync(dirname(test), { recursive: true }); mkdirSync(dirname(page), { recursive: true });
    if (existsSync(test) && !has('--force')) console.log(`Kept ${rel(test)} (it exists; --force rewrites it as an empty skeleton). \`check\` says where it no longer matches the checklist.`);
    else { writeFileSync(test, renderSkeleton(f)); console.log(`Skeleton → ${rel(test)}`); }
    // steps.md: each step with its cases' recorded actions; the page object's first locators come from the same record
    const out = [`# AT steps: ${feature} ${PLATFORM}`, '', 'Generated by `scripts/at.ts code`; do not edit. One block per checklist step: the cases it checks and what the run', 'recorded for them. Write each test body and the page object from this (at-conversion skill, references/code-android.md).', ''];
    const locs = new Map<string, { loc: string; note: string }>(); const byId = new Map(rows.map(x => [x.ID, x]));
    for (const c of f.classes) {
      out.push(`## ${className(c.title)}`, '');
      c.steps.forEach((s, i) => {
        out.push(`### test_${String(i + 1).padStart(3, '0')} — ${stepLine(s)}`);
        if (!s.cases?.length) out.push('(a linking step: no case of its own)');
        for (const id of s.cases ?? []) {
          const rec = recorded(id), l = latest.get(id);
          out.push(`${id} · ${state(id)}${l ? ` in ${l.run}` : ''} · recorded: ${rec.source}${rec.run ? ` (${rec.run})` : ''}`);
          const named = [...new Set([...(l?.rec.Actual ?? '').matchAll(/\(([a-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)*)\)/g)].map(m => m[1]).filter(n => /[_A-Z]/.test(n)))];
          if (named.length) out.push(`  ids the run's result names: ${named.join(', ')}`);
          if (byId.get(id)?.['Expected Result']) out.push(`  expected (table): ${byId.get(id)!['Expected Result'].replace(/\n/g, ' / ')}`);
          for (const a of rec.list) { out.push(`  - ${actionLine(a)}`);
            const el = a.el?.id ? a.el : a.el?.click?.id ? a.el.click : a.cmd === 'id' ? { id: a.args.join(' ').split(' ')[0] } : null;
            // ids no locator can use: obfuscated resource names (0_resource_name_obfuscated) and 'null'
            if (el?.id && /^[A-Za-z_][\w.:/]*$/.test(el.id) && el.id !== 'null' && !/obfuscated/i.test(el.id) && !locs.has(el.id)) locs.set(el.id, { loc: `id_('${el.id}')`, note: [el.cls, el.text ? `'${el.text}'` : el.label ? `'${el.label}'` : '', id].filter(Boolean).join(', ') }); }
        }
        out.push('');
      });
    }
    out.push(...materialSection());
    writeFileSync(join(AT, 'steps.md'), out.join('\n')); console.log(`Step brief → ${rel(join(AT, 'steps.md'))}`);
    if (!existsSync(page) && !(f.pages && !f.pages.some(p => p.module === fp.module))) {
      const plan = planOf(sel.order_from), used = new Set<string>();
      const constName = (id: string) => { let n = id.replace(/[^A-Za-z0-9]+/g, '_').replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase(); while (used.has(n)) n += '_'; used.add(n); return n; };
      writeFileSync(page, ['from src.pages.base_page import BasePage', 'from src.core.locator_type import *', '', '', `class ${fp.class}(BasePage):`, '    """',
        `    Page object for ${feature.split('/')[1]} (spec agent v2 table v${sel.table_version}).`, '', '    Note:',
        `        Locators are the resource-ids recorded in the spec agent v2 run ${sel.order_from}`, `        (${[plan.build && `PowerDirector ${plan.build}`, plan.phone].filter(Boolean).join(', ') || 'build and phone: see the run plan'}).`,
        '        Remove the ones no method uses; add none that a run or a phone did not show.', '    """', '',
        ...(locs.size ? [...locs].map(([id, v]) => `    ${constName(id)} = ${v.loc}  # ${v.note}`) : ['    # No resource-id was recorded for the chosen cases: read them on a phone before adding locators.']), ''].join('\n'));
      console.log(`Page object start → ${rel(page)} (${locs.size} recorded locators)`);
    }
    break;
  }
  case 'check': {
    const f = flow(), sel = selection(); let errors = 0;
    const a = checkFlow(f, sel); console.log('flow.json'); report(a); errors += a.errors.length;
    const cl = join(AT, 'checklist.txt');
    if (!existsSync(cl) || readFileSync(cl, 'utf8') !== renderChecklist(f)) { console.log('  ERROR: checklist.txt is not what flow.json gives: change flow.json and run `checklist` again (never edit checklist.txt by hand)'); errors++; }
    const xl = join(AT, 'checklist.xlsx');
    if (!existsSync(xl) || statSync(xl).mtimeMs < statSync(join(AT, 'flow.json')).mtimeMs) { console.log('  ERROR: checklist.xlsx is missing or older than flow.json: run `checklist` again'); errors++; }
    const known = knownIds(allRuns.map(r => join(runsDir, r)));
    let t: ReturnType<typeof checkTests>;
    if (FRAMEWORK === 'recorder') {
      const dir = join(CODE, 'pytest', 'tests'), map = new Map<string, string>(existsSync(dir) ? readdirSync(dir).filter(n => n.endsWith('.py') && n !== '__init__.py').map(n => [n, readFileSync(join(dir, n), 'utf8')] as [string, string]) : []);
      if (!map.size) { console.log(`No code yet (${rel(dir)}/): run \`code\`.`); process.exit(errors ? 1 : 0); }
      t = checkRecorderTests(map, f); console.log(`${rel(dir)}/`); report(t); errors += t.errors.length;
      // a locator the product's existing AT tests use has run on the AT phone: it counts as seen
      for (const x of readJson<{ tests: { steps: { calls: { by?: string; v?: string }[] }[] }[] }>(REFERENCE)?.tests ?? []) for (const st of x.steps) for (const c of st.calls) if (c.v && ['aid', 'name', 'id'].includes(c.by ?? '')) known.add(c.v);
    } else if (SHAPE.shape === 'pom-ios') {
      const test = join(CODE, iosTests(), iosPomFile(f));
      if (!existsSync(test)) { console.log(`No code yet (${rel(test)}): run \`code\`.`); process.exit(errors ? 1 : 0); }
      t = checkIosPomTests(readFileSync(test, 'utf8'), f, iosSuffix()); console.log(rel(test)); report(t); errors += t.errors.length;
      // a name the suite's own tests and shared locators use has run on the AT phone: it counts as seen
      const repo = arg('at-repo');
      if (repo) for (const p of [...walkPy(join(repo, 'src', 'core')), ...walkPy(join(repo, 'tests'))]) { const n = iosNamesIn(readFileSync(p, 'utf8')); for (const x of [...n.whole, ...n.part]) known.add(x); }
    } else if (SHAPE.shape === 'scenario') {
      const s = scenarioPaths(f);
      if (!existsSync(s.test)) { console.log(`No code yet (${rel(s.test)}): run \`code\`.`); process.exit(errors ? 1 : 0); }
      t = checkScenarioTests(readFileSync(s.test, 'utf8'), f, s.classPattern); console.log(rel(s.test)); report(t); errors += t.errors.length;
    } else {
      const test = join(CODE, 'tests', f.feature, `test_${f.feature}.py`);
      if (!existsSync(test)) { console.log(`No code yet (${rel(test)}): run \`code\`.`); process.exit(errors ? 1 : 0); }
      t = checkTests(readFileSync(test, 'utf8'), f); console.log(rel(test)); report(t); errors += t.errors.length;
    }
    console.log(`  ${t.steps - t.empty} of ${t.steps} steps have a body${t.empty ? ` (${t.empty} still empty)` : ''}`);
    const files = pyFiles().map(p => ({ path: rel(p), text: readFileSync(p, 'utf8') }));
    const c = SHAPE.shape === 'recorder' ? checkRecorderCode(files, known) : SHAPE.shape === 'pom-ios' ? checkIosPomCode(files, known)
      : SHAPE.shape === 'scenario' ? checkScenarioCode(files, known, scenarioDefined(f)) : checkCode(files, known); console.log('code/'); report(c); errors += c.errors.length;
    // recorder tests pick photos in the app's picker by accessibility id, not by file name: there is no file list to hold them to
    const m = FRAMEWORK === 'recorder' ? { errors: [], warnings: [] } : checkMaterial(files, MATERIAL); report(m); errors += m.errors.length;
    const todo = files.reduce((n, x) => n + (x.text.match(/# TODO/g)?.length ?? 0), 0); if (todo) console.log(`  ${todo} TODO line(s) in the code: list them in the hand-over`);
    for (const p of pyFiles()) { try { execFileSync(PYTHON, ['-I', '-c', 'import ast,sys; ast.parse(open(sys.argv[1], encoding="utf-8").read(), sys.argv[1])', p], { stdio: ['ignore', 'pipe', 'pipe'] }); }
      catch (e: any) { console.log(`  ERROR: ${rel(p)} is not valid Python: ${String(e?.stderr ?? e).trim().split('\n').slice(-3).join(' ')}`); errors++; } }
    const repo = arg('at-repo');
    if (repo) for (const x of files) for (const m of x.text.matchAll(/^from src\.(pages|flows|core)\.(\w+) import/gm)) {
      const p = join('src', m[1], `${m[2]}.py`); if (!existsSync(join(repo, p)) && !existsSync(join(CODE, p))) { console.log(`  ERROR: ${x.path} imports ${p}, which is neither in ${repo} nor in code/`); errors++; } }
    writeJson(join(AT, 'conversion.json'), conversionOf(f, sel, { steps: t.steps, with_body: t.steps - t.empty, todo, checked: new Date().toISOString(), ok: !errors }));
    console.log(errors ? `${errors} error(s).` : 'No errors.'); process.exit(errors ? 1 : 0);
  }
  case 'export': {
    if (SHAPE.shape === 'recorder') { recorderExport(); break; }
    if (SHAPE.shape === 'pom-ios') { iosPomExport(); break; }
    if (SHAPE.shape === 'scenario') { scenarioExport(); break; }
    if (!target || !existsSync(join(target, 'src', 'pages', 'base_page.py'))) fail('export <AT checkout>: the folder of the AT repo (it holds src/pages/base_page.py and tests/).');
    const clash = pyFiles().filter(p => { const to = join(target, relative(CODE, p)); return existsSync(to) && readFileSync(to, 'utf8') !== readFileSync(p, 'utf8'); });
    if (clash.length && !has('--overwrite')) fail(`Already in the AT checkout with other content (nothing copied):\n${clash.map(p => `  ${relative(CODE, p)}`).join('\n')}\nMerge by hand, or pass --overwrite when the user said to replace them.`);
    for (const p of pyFiles()) { const to = join(target, relative(CODE, p)); mkdirSync(dirname(to), { recursive: true }); copyFileSync(p, to); console.log(`copied ${relative(CODE, p)}`); }
    console.log('Nothing is committed or pushed in the AT checkout: that is its owner\'s step.');
    break;
  }
  default: fail(`Unknown command ${cmd}`);
}
// The team's sheet (PDR-A SFT workbook): a black bar down column A, the title in white on black, a grey header, a pink
// bold row per section with its steps grouped under it.
async function writeSheet(f: Flow) {
  // the sheet's title names the product as its product.json does (library/<product>/product.json › name)
  const sheet = checklistSheet(f, `${PRODUCT?.name ?? feature.split('/')[0]} ${PNAME}`), wb = new ExcelJS.Workbook(), ws = wb.addWorksheet(sheet.name, { properties: { outlineProperties: { summaryBelow: false, summaryRight: false } } });
  ws.columns = [{ width: 1.5 }, { width: 4.5 }, { width: 46 }, { width: 62 }, { width: 14 }];
  const fill = (argb: string) => ({ type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb } });
  const line = { style: 'thin' as const, color: { argb: 'FF000000' } }, box = { top: line, bottom: line, left: line, right: line };
  sheet.rows.forEach((r, i) => {
    const row = ws.getRow(i + 1); row.getCell(1).fill = fill('FF000000');
    r.cells.forEach((v, k) => { if (v !== '') row.getCell(k + 2).value = v; });
    const cells = [2, 3, 4, 5].map(k => row.getCell(k));
    if (r.kind === 'title') cells.forEach(c => { c.fill = fill('FF000000'); c.font = { color: { argb: 'FFFFFFFF' } }; });
    if (r.kind === 'header') cells.forEach(c => { c.fill = fill('FFD9D9D9'); c.border = box; });
    if (r.kind === 'section') cells.forEach(c => { c.fill = fill('FFF2CEEF'); c.font = { bold: true }; });
    if (r.kind === 'step') { row.outlineLevel = 1; row.getCell(3).alignment = row.getCell(4).alignment = { wrapText: true, vertical: 'top' }; row.getCell(2).alignment = row.getCell(5).alignment = { vertical: 'top' }; }
    else ws.mergeCells(i + 1, 2, i + 1, r.kind === 'header' ? 3 : 4);   // title and section span the step columns, 「Step」 its two
  });
  await wb.xlsx.writeFile(join(AT, 'checklist.xlsx'));
}
// the album's files by kind, for material.md and steps.md: the run's own fixture files are replaced by these in the code
function materialSection(): string[] {
  if (FRAMEWORK === 'recorder') {
    // the recorder tests pick photos in the app's picker by accessibility id, not by file name: the product says which
    // album and sample photos the AT phone has (product.json › at.<platform>[].material)
    const m = SUITE0?.material as { album?: string; samples?: string[]; note?: string } | undefined;
    return ['## Test material', '', ...(m ? [m.album ? `- Album on the AT phone: **${m.album}**` : '', m.samples?.length ? `- In-app samples: ${m.samples.map(x => `\`${x}\``).join(', ')}` : '', m.note ? `- ${m.note}` : ''].filter(Boolean)
      : [`The product names no AT test material for ${PNAME} (product.json › at.${PLATFORM}[].material): ask the user which album the AT phone carries before picking a photo.`]), ''];
  }
  if (!MATERIAL?.files?.length) return ['## Test material', '', 'The product has no AT material list (product.json › at.material): ask the user for the AT phones\' album before naming a file.', ''];
  const kinds: [string, RegExp][] = [['Video', /\.(mp4|mov|mkv|3gp|webm|avi|m4v)$/i], ['Photo', /\.(jpe?g|png|gif|bmp|webp|heic|heif)$/i], ['Audio', /\.(mp3|wav|m4a|aac|flac|ogg)$/i], ['Other', /./]];
  const out = ['## Test material', '', `The tests pick every file from the AT phones' album **${MATERIAL.album}**${MATERIAL.url ? ` (${MATERIAL.url}` : ''}${MATERIAL.read ? `, list read ${MATERIAL.read})` : MATERIAL.url ? ')' : ''},`,
    'through the AT repo\'s names in src/core/file_names.py where it has one. The spec agent v2\'s own fixture files are not on the AT phones: use the',
    'album file that serves the case; when none can, name the file it needs with `# TODO: add <file> to the AT material` (`check` refuses any other).', ''];
  // a platform's own album says how its files are picked and what was not read (its _note)
  if ((SUITE0?.material as any)?._note) out.push(`Note for ${PNAME}: ${(SUITE0.material as any)._note}`, '');
  const left = [...MATERIAL.files];
  for (const [kind, re] of kinds) { const these = left.filter(f => re.test(f.name)); if (!these.length) continue; these.forEach(f => left.splice(left.indexOf(f), 1));
    out.push(`- ${kind}: ${these.map(f => { const p = [f.seconds != null && `${f.seconds >= 60 ? `${Math.floor(f.seconds / 60)}:${(f.seconds % 60).toFixed(1).padStart(4, '0')}` : `${f.seconds} s`}`, f.fps && `${f.fps} fps`, f.size_px, f.size].filter(Boolean);
      return `\`${f.name}\`${p.length ? ` (${p.join(', ')})` : ''}`; }).join(', ')}`); }
  return [...out, ''];
}
function pyFiles(): string[] {
  const walk = (d: string): string[] => existsSync(d) ? readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? (n === '__pycache__' ? [] : walk(p)) : p.endsWith('.py') ? [p] : []; }) : [];
  return walk(CODE);
}

// ---- recorder framework (iOS): one flat test per checklist section, in pytest/tests/ as the recorder suite lays it out ----
function recorderCode(f: Flow) {
  const dir = join(CODE, 'pytest', 'tests'); mkdirSync(dir, { recursive: true });
  f.classes.forEach((_, i) => { const p = join(dir, recorderFile(f, i));
    if (existsSync(p) && !has('--force')) console.log(`Kept ${rel(p)} (it exists; --force rewrites it as an empty skeleton). \`check\` says where it no longer matches the checklist.`);
    else { writeFileSync(p, renderRecorderTest(f, i)); console.log(`Skeleton → ${rel(p)}`); } });
  const byId = new Map(rows.map(x => [x.ID, x]));
  const out = [`# AT steps: ${feature} ${PLATFORM}`, '', 'Generated by `scripts/at.ts code`; do not edit. One block per checklist step: the step blocks it becomes in the test, the', 'cases it checks and what the run recorded for them. Write each block from this (at-conversion skill, references/code-ios.md).',
    ...(existsSync(REFERENCE) ? [`The existing AT tests that walk this feature, with their locators: \`node scripts/at-reference.ts ${feature} ${PLATFORM}\`.`] : []), ''];
  f.classes.forEach((c, i) => {
    out.push(`## ${recorderFile(f, i)} — ${c.title}`, '');
    c.steps.forEach((s, k) => {
      out.push(`### ${k + 1}. ${stepLine(s)}`, `blocks: ${recorderLabels([s]).map(l => `\`${l.label}\``).join(' then ')}`);
      if (!s.cases?.length) out.push('(a linking step: no case of its own)');
      for (const id of s.cases ?? []) {
        const rec = recorded(id), l = latest.get(id);
        out.push(`${id} · ${state(id)}${l ? ` in ${l.run}` : ''} · recorded: ${rec.source}${rec.run ? ` (${rec.run})` : ''}`);
        if (byId.get(id)?.['Expected Result']) out.push(`  expected (table): ${byId.get(id)!['Expected Result'].replace(/\n/g, ' / ')}`);
        for (const a of rec.list) out.push(`  - ${actionLine(a, true)}`);
      }
      out.push('');
    });
  });
  out.push(...materialSection());
  writeFileSync(join(AT, 'steps.md'), out.join('\n')); console.log(`Step brief → ${rel(join(AT, 'steps.md'))}`);
}
/** Copy the section tests into the recorder checkout's pytest/tests/, each under the suite's next five-digit sequence
 *  number (test_00229_<name>.py, the function and marker renamed with it). A file the checkout already has is never
 *  replaced, except this conversion's own earlier export on --overwrite. Nothing is committed there. */
function recorderExport() {
  const to = target ? join(target, 'pytest', 'tests') : '';
  if (!to || !existsSync(join(target, 'pytest', 'driver', 'driver_actions.py'))) fail('export <AT checkout>: the folder of the recorder AT repo (it holds pytest/driver/driver_actions.py and pytest/tests/).');
  const f = flow(), from = join(CODE, 'pytest', 'tests'), there = readdirSync(to);
  let next = Math.max(0, ...there.map(n => +(/^(?:defeature_)?test_(\d{5})_/.exec(n)?.[1] ?? 0))) + 1;
  const plan = f.classes.map((_, i) => { const name = recorderName(f, i), src = join(from, recorderFile(f, i));
    if (!existsSync(src)) fail(`${rel(src)} is missing: run \`code\` and \`check\` first.`);
    const old = there.find(n => new RegExp(`^test_\\d{5}_${name}\\.py$`).test(n)), numbered = old ? old.slice(5, -3) : `${String(next++).padStart(5, '0')}_${name}`;
    const text = readFileSync(src, 'utf8').replace(`@pytest.mark.name('${name}')`, `@pytest.mark.name('${numbered}')`).replace(`def test_${name}(`, `def test_${numbered}(`);
    return { file: `test_${numbered}.py`, text, same: !!old && readFileSync(join(to, old), 'utf8') === text, clash: !!old }; });
  const clash = plan.filter(x => x.clash && !x.same);
  if (clash.length && !has('--overwrite')) fail(`An earlier export of this conversion is in the AT checkout with other content (nothing copied):\n${clash.map(x => `  pytest/tests/${x.file}`).join('\n')}\nPass --overwrite when the user said to replace them.`);
  for (const x of plan) { if (x.same) { console.log(`unchanged pytest/tests/${x.file}`); continue; } writeFileSync(join(to, x.file), x.text); console.log(`copied pytest/tests/${x.file}`); }
  console.log('Nothing is committed or pushed in the AT checkout: that is its owner\'s step. A case known to fail gets its reason in the file name there (…_NeedRDLocator.py) and a refresh of known_issue.json: the suite owner\'s call.');
}

// ---- the two shapes of lib/at-shapes.ts ------------------------------------------------------------------------------
/** A recorded action for material.md and steps.md, in the locator wording of the suite's shape. */
function brief(a: Action): string {
  if (SHAPE.shape === 'pom-ios') return predicateLine(actionLine(a, true));
  if (SHAPE.shape === 'scenario') return actionLine(a).replace(/\b(id|aid)_\(/g, '$1(');
  return actionLine(a, IOS);
}
function walkPy(d: string): string[] { return existsSync(d) ? readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? (n === '__pycache__' || n.startsWith('.') ? [] : walkPy(p)) : p.endsWith('.py') ? [p] : []; }) : []; }
/** steps.md for a shape whose unit is not the Android test_NNN: a heading per section, a block per unit. */
function stepsBrief(reference: string, sections: { title: string; units: { head: string; lines?: string[]; cases: string[] }[] }[]) {
  const byId = new Map(rows.map(x => [x.ID, x]));
  const out = [`# AT steps: ${feature} ${PLATFORM}`, '', 'Generated by `scripts/at.ts code`; do not edit. One block per unit of the test: the cases it checks and what the run', `recorded for them. Write each body from this (at-conversion skill, references/${reference}).`, ''];
  for (const s of sections) { out.push(`## ${s.title}`, '');
    for (const u of s.units) { out.push(`### ${u.head}`, ...(u.lines ?? []));
      if (!u.cases.length) out.push('(a linking step: no case of its own)');
      for (const id of u.cases) { const rec = recorded(id), l = latest.get(id);
        out.push(`${id} · ${state(id)}${l ? ` in ${l.run}` : ''} · recorded: ${rec.source}${rec.run ? ` (${rec.run})` : ''}`);
        if (byId.get(id)?.['Expected Result']) out.push(`  expected (table): ${byId.get(id)!['Expected Result'].replace(/\n/g, ' / ')}`);
        for (const a of rec.list) out.push(`  - ${brief(a)}`); }
      out.push(''); } }
  out.push(...materialSection());
  writeFileSync(join(AT, 'steps.md'), out.join('\n')); console.log(`Step brief → ${rel(join(AT, 'steps.md'))}`);
}
function allCases(f: Flow): string[] { return [...new Set(f.classes.flatMap(c => c.steps.flatMap(s => s.cases ?? [])))]; }

// pom-chain on iOS: the suite's folder and class suffix are the product's (product.json › at.ios[0].tests, .class_suffix)
function iosTests(): string { return String(SUITE0?.tests ?? 'tests'); }
function iosSuffix(): string { return String(SUITE0?.class_suffix ?? ''); }
function iosPomCode(f: Flow, sel: Selection) {
  const test = join(CODE, iosTests(), iosPomFile(f)); mkdirSync(dirname(test), { recursive: true });
  const names = new Map<string, string>();
  for (const id of allCases(f)) for (const a of recorded(id).list) { const e = a.el;
    if (e?.ios && e.name && !/^(0x|\/)/i.test(e.name) && !names.has(e.name)) names.set(e.name, [e.type, e.label && e.label !== e.name && !/^[0-9A-F]{8}[ -]/.test(e.label) ? `'${e.label}'` : '', id].filter(Boolean).join(', ')); }
  if (existsSync(test) && !has('--force')) console.log(`Kept ${rel(test)} (it exists; --force rewrites it as an empty skeleton). \`check\` says where it no longer matches the checklist.`);
  else { writeFileSync(test, renderIosPomTest(f, { suffix: iosSuffix(), product: String(PRODUCT?.name ?? feature.split('/')[0]), table: `v${sel.table_version}`, run: sel.order_from, locators: [...names].map(([name, note]) => ({ name, note })) }));
    console.log(`Skeleton → ${rel(test)} (${names.size} recorded element names at its top)`); }
  stepsBrief(SHAPE.reference, f.classes.map(c => ({ title: `${className(c.title)}${iosSuffix()}`, units: c.steps.map((s, i) => ({ head: `test_${String(i + 1).padStart(3, '0')} — ${stepLine(s)}`, cases: s.cases ?? [] })) })));
}
/** Copy the feature's test file into the checkout's suite folder under the suite's next sequence number
 *  (test_<NN>_<feature>_ios.py). A file of the feature that is already there with other content may be the owner's own
 *  test: it is replaced only on --overwrite. Nothing is committed there. */
function iosPomExport() {
  const to = target ? join(target, iosTests()) : '';
  if (!to || !existsSync(join(target, 'src', 'pages', 'base_page.py')) || !existsSync(to)) fail(`export <AT checkout>: the folder of the AT repo (it holds src/pages/base_page.py and ${iosTests()}/).`);
  const f = flow(), src = join(CODE, iosTests(), iosPomFile(f)); if (!existsSync(src)) fail(`${rel(src)} is missing: run \`code\` and \`check\` first.`);
  const digits = Number((SUITE0?.sequence as any)?.digits ?? 2), there = readdirSync(to), text = readFileSync(src, 'utf8');
  const old = there.find(n => new RegExp(`^test_\\d+_${f.feature}_ios\\.py$`).test(n));
  // the suite keeps its teardown at the top of the range (test_99): number below it
  const next = Math.max(-1, ...there.map(n => +(/^test_(\d+)_/.exec(n)?.[1] ?? -1)).filter(n => n < 10 ** digits - 10)) + 1;
  const name = old ?? `test_${String(next).padStart(digits, '0')}_${f.feature}_ios.py`;
  if (old && readFileSync(join(to, old), 'utf8') === text) { console.log(`unchanged ${iosTests()}/${old}`); return; }
  if (old && !has('--overwrite')) fail(`${iosTests()}/${old} is already in the AT checkout with other content (nothing copied). It may be the suite's own test of this feature: merge the new classes into it by hand, or pass --overwrite when the user said to replace it.`);
  writeFileSync(join(to, name), text); console.log(`copied ${iosTests()}/${name}`);
  console.log('Nothing is committed or pushed in the AT checkout: that is its owner\'s step, as is the file\'s number.');
}

// scenario (Android): which of the repo's suites, and its file and class patterns, are the product's
// (product.json › at.android[0].suites[], .file, .class); the scenario's id is the flow's (flow.json › scenario.id)
function scenarioPaths(f: ScenarioFlow) {
  const suites = (SUITE0?.suites ?? []) as { id: string; folder: string; tests: string }[], suite = suites.find(s => s.id === f.scenario?.suite) ?? suites[0];
  if (!suite?.tests || !SUITE0?.file || !SUITE0?.class) fail(`product.json › at.${PLATFORM}[0] must name the scenario suite's layout: suites[] (id, folder, tests), file and class patterns.`);
  if (f.scenario?.suite && suite.id !== f.scenario.suite) fail(`flow.json › scenario.suite 「${f.scenario.suite}」 is not one of the product's suites (${suites.map(s => s.id).join(', ')}).`);
  return { suite, classPattern: String(SUITE0.class), test: join(CODE, suite.tests, scenarioFile(String(SUITE0.file), f)), locators: join(CODE, suite.folder, 'pages', 'locator', scenarioLocatorFile(f)) };
}
/** The scenario files of a checkout's suite that hold this scenario id under any feature name. */
function sameScenario(dir: string, f: ScenarioFlow): string[] { return existsSync(dir) ? readdirSync(dir).filter(n => new RegExp(`_Scenario_${f.scenario?.id}(_[a-z]\\w*)?\\.py$`).test(n)) : []; }
function scenarioCode(f: ScenarioFlow) {
  const m = scenarioMethods(f); if (m.errors.length) { for (const e of m.errors) console.log(`  ERROR: ${e}`); fail('The flow cannot become scenario methods yet: fix flow.json (references/code-scenario-android.md › From the checklist to methods).'); }
  const s = scenarioPaths(f), repo = arg('at-repo'); mkdirSync(dirname(s.test), { recursive: true }); mkdirSync(dirname(s.locators), { recursive: true });
  let eol = existsSync(s.test) && readFileSync(s.test, 'utf8').includes('\r\n') ? '\r\n' : '\n';
  if (existsSync(s.test) && !has('--force')) console.log(`Kept ${rel(s.test)} (it exists; --force rewrites it as scaffolds). \`check\` says where it no longer matches the checklist.`);
  else {
    // the head (imports, class decorators, the initial fixture) is a sibling file's, never written from memory
    const dir = repo ? join(repo, s.suite.tests) : '';
    if (!dir || !existsSync(dir)) fail(`code --at-repo <AT checkout>: a scenario file's head is copied from a sibling file of the checkout (${s.suite.tests}/). Ask the user for the checkout's folder; never clone or pull it without their word.`);
    const files = readdirSync(dir).filter(n => /^test_.*Scenario_.*\.py$/.test(n)).sort();
    const sibling = f.scenario?.sibling ?? [...files].reverse().find(n => readFileSync(join(dir, n), 'utf8').includes('# [Verify]')) ?? files.at(-1);
    if (!sibling || !existsSync(join(dir, sibling))) fail(`No sibling scenario file${f.scenario?.sibling ? ` ${f.scenario.sibling}` : ''} in ${dir}: name one in flow.json › scenario.sibling.`);
    const text = readFileSync(join(dir, sibling!), 'utf8'), head = scenarioHead(text, f, s.classPattern) ?? '';
    if (!head) fail(`${sibling} has no class with an \`initial\` fixture to copy: name another sibling in flow.json › scenario.sibling.`);
    eol = text.includes('\r\n') ? '\r\n' : '\n';
    writeFileSync(s.test, renderScenarioTest(f, head, eol)); console.log(`Scaffold → ${rel(s.test)} (${m.methods.length} methods; head from ${sibling})`);
  }
  if (repo) { const there = sameScenario(join(repo, s.suite.tests), f);
    if (there.length) console.log(`  note: the checkout already has ${there.join(', ')}: these blocks are for its owner to merge into that file (export will not replace it).`); }
  if (!existsSync(s.locators) || has('--force')) {
    const locs = new Map<string, string>();
    for (const id of allCases(f)) for (const a of recorded(id).list) { const e = a.el?.id ? a.el : a.el?.click?.id ? a.el.click : a.cmd === 'id' ? { id: a.args.join(' ').split(' ')[0] } : null;
      if (e?.id && /^[A-Za-z_][\w.:/]*$/.test(e.id) && e.id !== 'null' && !/obfuscated/i.test(e.id) && !locs.has(e.id)) locs.set(e.id, [e.cls, e.text ? `'${e.text}'` : e.label ? `'${e.label}'` : '', id].filter(Boolean).join(', ')); }
    writeFileSync(s.locators, renderScenarioLocators(f, [...locs].map(([id, note]) => ({ id, note })), eol)); console.log(`New locators' start → ${rel(s.locators)} (${locs.size} recorded resource-ids)`);
  }
  const sections = new Map<string, { head: string; lines: string[]; cases: string[] }[]>();
  for (const x of m.methods) sections.set(x.section, [...(sections.get(x.section) ?? []), { head: `${x.name} — ${x.title}`, lines: [...x.actions.map(a => `[Action] ${a}`), `[Verify] ${x.verify}`], cases: x.cases }]);
  stepsBrief(SHAPE.reference, [...sections].map(([title, units]) => ({ title, units })));
}
/** The locator names the checkout's suite defines (pages/locator/*.py), when --at-repo names it; else null. */
function scenarioDefined(f: ScenarioFlow): Set<string> | null {
  const repo = arg('at-repo'); if (!repo) return null;
  const dir = join(repo, scenarioPaths(f).suite.folder, 'pages', 'locator'); if (!existsSync(dir)) fail(`--at-repo ${repo}: no ${relative(repo, dir)}/ there.`);
  return new Set(walkPy(dir).flatMap(p => locatorNamesIn(readFileSync(p, 'utf8'))));
}
/** Copy the scenario file and the new-locators file into the checkout. Never when the checkout already holds this
 *  scenario id in a file (its owner merges the blocks by hand); a copy of this conversion's own earlier export is
 *  replaced only on --overwrite. Nothing is committed there. */
function scenarioExport() {
  const f = flow() as ScenarioFlow, s = scenarioPaths(f);
  if (!target || !existsSync(join(target, s.suite.tests, 'conftest.py'))) fail(`export <AT checkout>: the folder of the AT repo (it holds ${s.suite.tests}/conftest.py).`);
  if (!existsSync(s.test)) fail(`${rel(s.test)} is missing: run \`code\` and \`check\` first.`);
  const mine = relative(CODE, s.test).split('/').at(-1)!, other = sameScenario(join(target, s.suite.tests), f).filter(n => n !== mine);
  if (other.length) fail(`The AT checkout already holds scenario ${f.scenario?.id} in ${other.join(', ')} (nothing copied): the new blocks are merged into that file by hand, by its owner or on the user's word.`);
  const files = [s.test, s.locators].filter(p => existsSync(p));
  const clash = files.filter(p => { const to = join(target, relative(CODE, p)); return existsSync(to) && readFileSync(to, 'utf8') !== readFileSync(p, 'utf8'); });
  if (clash.length && !has('--overwrite')) fail(`Already in the AT checkout with other content (nothing copied):\n${clash.map(p => `  ${relative(CODE, p)}`).join('\n')}\nMerge by hand, or pass --overwrite when the user said to replace them.`);
  for (const p of files) { const to = join(target, relative(CODE, p)); mkdirSync(dirname(to), { recursive: true }); copyFileSync(p, to); console.log(`copied ${relative(CODE, p)}`); }
  console.log(`Nothing is committed or pushed in the AT checkout: that is its owner's step, as is merging ${relative(CODE, s.locators).split('/').at(-1)} into the feature's locator class.`);
}
