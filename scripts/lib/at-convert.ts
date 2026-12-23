// Conversion of a finished spec agent v2 table to automated tests (AT) (at-conversion skill, scripts/at.ts). Two AT
// frameworks are written, named per product and platform in product.json › at.<platform>[].framework (frameworkOf):
//   pom-chain  Page Object + chained test classes (the Android AT repo): one Test_<title> class per section, test_NNN
//              methods chained with pytest.mark.dependency, a page object per feature
//   recorder   the iOS recorder suite: one flat test function per section in its own file, `with step("[Action] …")` /
//              `with step("[Verify] …")` blocks calling the suite's DriverActions helpers, no page object
// Two more shapes are written in lib/at-shapes.ts (codeShape names all four): pom-chain on iOS (one test file per
// feature, locators as predicates at its top) and scenario on Android (one method per check, locators in the repo's
// locator classes). The flow, the selection and the checklist are the same for every shape.
// The flow, the checklist and the selection are the same for both; the skeleton, the locators and the checks differ.
// Everything here is pure text work so it can be tested without a phone or the AT repo:
// - the flow (at/flow.json, written by the agent): classes of steps in the order one continuous walk does them, each
//   step naming the spec agent v2 cases it checks;
// - the checklist rendered from it in the team's sheet format (at/checklist.xlsx, as the PDR-A SFT workbook: a title bar,
//   Step / Expected Result / Note, one coloured row per entry, numbered steps, UI names in double quotes), and the same
//   steps as the AT repo's outline (at/checklist.txt: a class title on a line with no indent, then one tab-indented line
//   per step, 「action → expected result」, UI names in single quotes as the docstrings need them);
// - the pytest skeleton in the AT repo's shape (one Test_<title> class per class, test_001… chained with
//   pytest.mark.dependency (each step on the last step that acted: Check steps are no links), the step text as the docstring), and the checks that a filled-in test file still matches;
// - what a run recorded per case (actions.jsonl, else the commands in activity.log) and the locator each press gives.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readRecords } from './csv.ts';

export type Step = { action: string; expect?: string; cases?: string[] };
export type FlowClass = { title: string; steps: Step[] };
export type PageRef = { module: string; class: string; attr: string };
export type Flow = { feature: string; title?: string; pages?: PageRef[]; classes: FlowClass[]; partial?: { case: string; why: string }[]; left_out?: { case: string; why: string }[] };
export type Picked = { id: string; priority: string; section: string; result: string; run: string; segment?: string; ebugs: string[] };
export type Selection = { feature: string; platform: string; priorities: string[]; table_version: number | null; order_from: string; failed?: string; made: string;
  cases: Picked[]; not_ready: { case: string; why: string }[] };
export type Action = { at?: string; case?: string; cmd: string; args: string[]; el?: any; note?: string };

export type Framework = 'pom-chain' | 'recorder' | 'scenario';
/** The AT framework a product's tests on a platform are written in: product.json › at.<platform>[0].framework, else the
 *  platform's usual one (ios: the recorder suite; every other platform: Page Object + chained classes).
 *  scenario: one scenario file per feature, one method per check, locators in the repo's locator classes (user,
 *  2026-12-15: at-conversion references/code-scenario-android.md). */
export function frameworkOf(product: any, platform: string): Framework {
  const suites = product?.at?.[platform], f = (Array.isArray(suites) ? suites[0] : suites)?.framework;
  return f === 'recorder' || f === 'pom-chain' || f === 'scenario' ? f : platform === 'ios' ? 'recorder' : 'pom-chain';
}
/** The shape a platform and framework's code is written in, its code reference (under
 *  .claude/skills/at-conversion/references/), and whether at.ts writes and checks it. pom-android and recorder are in
 *  this file; pom-ios and scenario in lib/at-shapes.ts (user, 2026-12-15). A framework on a platform it was never read
 *  on (a recorder suite on Android) has no shape: at.ts refuses rather than write another suite's. */
export type Shape = 'pom-android' | 'pom-ios' | 'recorder' | 'scenario';
export function codeShape(framework: Framework, platform: string): { shape: Shape; reference: string; written: boolean } {
  if (framework === 'recorder') return { shape: 'recorder', reference: 'code-ios.md', written: platform === 'ios' };
  if (framework === 'scenario') return { shape: 'scenario', reference: 'code-scenario-android.md', written: platform === 'android' };
  return platform === 'ios' ? { shape: 'pom-ios', reference: 'code-pom-chain-ios.md', written: true } : { shape: 'pom-android', reference: 'code-android.md', written: platform === 'android' };
}

export const snake = (t: string) => t.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
export const className = (title: string) => `Test_${snake(title)}`;
const classNameOf = className;
export const camel = (name: string) => name.split('_').filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join('');
/** A step as the outline and the test's docstring hold it: the sheet's double quotes become single quotes (a docstring ends at three double quotes). */
export const stepLine = (s: Step) => (s.expect ? `${s.action.trim()} → ${s.expect.trim()}` : s.action.trim()).replace(/"/g, "'");
const num = (i: number) => String(i + 1).padStart(3, '0');
/** A 「Check …」 step only reads the screen (checklist.md: one Check row per thing shown), so it is no link of the
 *  chain (user, 2026-12-07): the step after it depends on the last step that acted. A failed check then skips nothing;
 *  a failed action still skips the rest, since the walk cannot go on from the wrong screen. */
export const isCheckStep = (s: Step) => /^check\b/i.test(s.action.trim());
/** The index of the step a step depends on: the nearest earlier step that is not a Check step (step 1 has none). */
export function linkOf(steps: Step[], i: number): number | null {
  if (!i) return null;
  for (let j = i - 1; j > 0; j--) if (!isCheckStep(steps[j])) return j;
  return 0;
}
/** The dependency decorator of step i, as the skeleton writes it and check expects it. */
export const dependencyOf = (cls: string, steps: Step[], i: number) => {
  const j = linkOf(steps, i);
  return j === null ? '    @pytest.mark.dependency()' : `    @pytest.mark.dependency(depends=['${cls}::test_${num(j)}'])`;
};

/** The pages every test class gets, then the feature's own page object (src/pages/<feature>_page.py) unless flow.pages names others. */
export const DEFAULT_PAGES: PageRef[] = [
  { module: 'base_page', class: 'BasePage', attr: 'base' }, { module: 'home_page', class: 'HomePage', attr: 'home' },
  { module: 'timeline_page', class: 'TimelinePage', attr: 'timeline' }, { module: 'media_picker_page', class: 'MediaPickerPage', attr: 'media' }];
export const featurePage = (flow: Flow): PageRef => ({ module: `${flow.feature}_page`, class: `${camel(flow.feature)}Page`, attr: flow.feature });
export function pagesOf(flow: Flow): PageRef[] {
  const all = [...DEFAULT_PAGES, ...(flow.pages ?? [featurePage(flow)])];
  return all.filter((p, i) => all.findIndex(o => o.module === p.module) === i);
}

/** What the pages show of a conversion without reading its files again (at/conversion.json, written by at.ts): the
 *  Dashboard lists a table under Regression (AT) as 「waiting to be confirmed」 from the moment this file exists. */
export type Conversion = { made: string; table_version: number | null; priorities: string[]; failed?: string; order_from: string; sections: number; steps: number;
  cases: { chosen: number; in_steps: number; partial: number; left_out: number; not_ready: number }; code?: { steps: number; with_body: number; todo: number; checked: string; ok: boolean } };
export function conversionOf(flow: Flow, sel: Selection, code?: Conversion['code']): Conversion {
  const used = new Set(flow.classes.flatMap(c => c.steps.flatMap(s => s.cases ?? [])));
  return { made: sel.made, table_version: sel.table_version, priorities: sel.priorities, failed: sel.failed, order_from: sel.order_from, sections: flow.classes.length,
    steps: flow.classes.reduce((n, c) => n + c.steps.length, 0),
    cases: { chosen: sel.cases.length + sel.not_ready.length, in_steps: sel.cases.filter(c => used.has(c.id)).length, partial: flow.partial?.length ?? 0, left_out: flow.left_out?.length ?? 0, not_ready: sel.not_ready.length },
    ...(code ? { code } : {}) };
}

/** Problems of a flow against the cases chosen for it. Errors stop the checklist; warnings are for the agent to weigh. */
export function checkFlow(flow: Flow, sel: Selection | null): { errors: string[]; warnings: string[] } {
  const errors: string[] = [], warnings: string[] = [];
  if (!/^[a-z][a-z0-9_]*$/.test(flow.feature ?? '')) errors.push(`feature "${flow.feature}": lower-case snake name wanted (it names tests/<feature>/test_<feature>.py)`);
  if (!flow.classes?.length) errors.push('no classes');
  const names = new Map<string, string>(), used = new Map<string, string>();
  const picked = new Map((sel?.cases ?? []).map(c => [c.id, c]));
  for (const c of flow.classes ?? []) {
    const where = `「${c.title}」`;
    if (!c.title?.trim() || /^\s/.test(c.title) || /[\t\n"]/.test(c.title)) errors.push(`class title ${where}: one line, no leading space, tab or double quote`);
    const n = className(c.title ?? '');
    if (names.has(n)) errors.push(`${where} and 「${names.get(n)}」 both become ${n}`); else names.set(n, c.title);
    if (!c.steps?.length) { errors.push(`${where}: no steps`); continue; }
    if (!/^launch (ap|app)\b/i.test(c.steps[0].action ?? '')) errors.push(`${where}: step 1 must be 「Launch AP → Enter launcher」 (the app is relaunched for every class)`);
    if (c.steps.length > 500) warnings.push(`${where}: ${c.steps.length} steps in one chain; a failed step skips every later one, so split where the run's next segment starts`);
    let failedAt = ''; const warned = new Set<string>();   // failed cases that other cases' steps follow
    c.steps.forEach((s, i) => {
      const at = `${where} step ${i + 1}`;
      for (const [k, v] of [['action', s.action], ['expected result', s.expect ?? '']] as const) {
        if (k === 'action' && !v?.trim()) errors.push(`${at}: no action`);
        if (/[\t\n\r]/.test(v)) errors.push(`${at}: the ${k} must be one line`);
        if (/(?<![A-Za-z0-9])'[^']*[A-Za-z0-9][^']*'(?![A-Za-z0-9])/.test(v)) errors.push(`${at}: single-quoted name in the ${k}; the checklist writes UI names in double quotes ("Try It Now"), the docstrings get single quotes by themselves`);
        if (/[「」『』]/.test(v)) errors.push(`${at}: 「」 in the ${k}; the AT checklist quotes UI names with single quotes`);
        if (v.includes('→')) errors.push(`${at}: 「→」 inside the ${k}; it separates action and expected result`);
        if (/^\s*step\s*\d+\s*[:.]/i.test(v)) errors.push(`${at}: no 「Step N:」 prefix`);
        if (/[^\x00-\x7F‘’“”…–—×°·]/.test(v)) warnings.push(`${at}: non-English characters in the ${k}`);
      }
      // the team's sheet: one action and one short expected result per row; text inside quotes (a message) does not count
      const bare = (s.expect ?? '').replace(/"[^"]*"/g, '""');
      if (bare.length > 60 || (bare.match(/""/g)?.length ?? 0) > 3) warnings.push(`${at}: the expected result holds several checks or is long (「${(s.expect ?? '').slice(0, 70)}…」); give each check its own row`);
      if (s.cases?.length && !s.expect?.trim()) errors.push(`${at}: checks ${s.cases.join(', ')} but has no expected result`);
      // later steps that check another case are the ones a failure would hide (once per failed case)
      // (a Check step is no link of the chain: a failure there hides nothing)
      if (failedAt && s.cases?.some(id => id !== failedAt)) { warned.add(failedAt); failedAt = ''; }
      for (const id of s.cases ?? []) {
        if (sel && !picked.has(id)) warnings.push(`${at}: ${id} is not among the chosen cases (${sel.priorities.join(', ')})`);
        if (/^fail/i.test(picked.get(id)?.result ?? '') && !isCheckStep(s)) failedAt = id;
        used.set(id, at);
      }
    });
    if (warned.size) warnings.push(`${where}: ${warned.size} case(s) that failed in the run are followed by other cases' steps (${[...warned].slice(0, 6).join(', ')}${warned.size > 6 ? '…' : ''}); a failing action step skips the rest of its section, so make their failing check a 「Check …」 step of its own (no link of the chain), or the section's last step`);
  }
  // The run walked each segment as one continuous flow: its cases belong in one section (two or three when the walk
  // must restart), not one section per case with a fresh launch each.
  const sectionsOf = new Map<string, Set<string>>(), casesOf = new Map<string, Set<string>>();
  for (const c of flow.classes ?? []) for (const s of c.steps ?? []) for (const id of s.cases ?? []) {
    const seg = picked.get(id)?.segment; if (!seg) continue;
    sectionsOf.set(seg, (sectionsOf.get(seg) ?? new Set()).add(c.title)); casesOf.set(seg, (casesOf.get(seg) ?? new Set()).add(id));
  }
  for (const [seg, secs] of sectionsOf) if (secs.size > 3 && secs.size * 2 > casesOf.get(seg)!.size)
    warnings.push(`segment ${seg}: its ${casesOf.get(seg)!.size} cases are spread over ${secs.size} sections; the run walked them as one flow, so wire them into one section in the run's order (linking steps between cases, no relaunch per case)`);
  const left = new Map((flow.left_out ?? []).map(l => [l.case, l.why ?? '']));
  for (const [id, why] of left) {
    if (why.trim().length < 10) errors.push(`left_out ${id}: say why it is not automated`);
    if (used.has(id)) errors.push(`${id} is both in ${used.get(id)} and in left_out`);
  }
  for (const p of flow.partial ?? []) {
    if ((p.why ?? '').trim().length < 10) errors.push(`partial ${p.case}: say what is not checked and why`);
    if (!used.has(p.case)) errors.push(`partial ${p.case} is in no step: a case with no step belongs in left_out`);
  }
  for (const c of sel?.cases ?? []) if (!used.has(c.id) && !left.has(c.id)) errors.push(`${c.id} (${c.priority}, ${c.result}) is in no step and not in left_out`);
  return { errors, warnings };
}

export type SheetRow = { kind: 'title' | 'header' | 'section' | 'step'; cells: (string | number)[] };
const words = (slug: string) => slug.split('_').map(w => w.length <= 2 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)).join(' ');
export const featureTitle = (flow: Flow) => flow.title?.trim() || words(flow.feature);
/** The checklist as the team's sheet (PDR-A SFT workbook, read 2026-12-01): columns B number, C step, D expected result,
 *  E note. One sheet per feature, named after it; steps are numbered from 1 in every section; the Note of a step names
 *  the spec agent v2 cases it checks. */
export function checklistSheet(flow: Flow, product = 'PowerDirector Android'): { name: string; rows: SheetRow[] } {
  const rows: SheetRow[] = [{ kind: 'title', cells: [`${product} ${featureTitle(flow)} Standard Functional Test`, '', '', ''] }, { kind: 'header', cells: ['Step', '', 'Expected Result', 'Note'] }];
  for (const c of flow.classes) {
    rows.push({ kind: 'section', cells: [c.title.trim(), '', '', ''] });
    c.steps.forEach((s, i) => rows.push({ kind: 'step', cells: [i + 1, s.action.trim(), s.expect?.trim() ?? '', (s.cases ?? []).join(', ')] }));
  }
  return { name: featureTitle(flow).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31), rows };
}

/** The checklist in the AT outline format: a class title per unindented line, its steps tab-indented below it. */
export const renderChecklist = (flow: Flow) => flow.classes.map(c => [c.title.trim(), ...c.steps.map(s => `\t${stepLine(s)}`)].join('\n')).join('\n') + '\n';

/** The pytest file with empty bodies, exactly the AT repo's skeleton shape (its test-case-transition output). */
export function renderSkeleton(flow: Flow): string {
  const pages = pagesOf(flow), out: string[] = ['import pytest', '', 'from src.core.locator_type import *', 'from src.core.file_names import *',
    ...pages.map(p => `from src.pages.${p.module} import ${p.class}`), ''];
  for (const c of flow.classes) {
    const cls = className(c.title);
    out.push('', `class ${cls}:`, '    @pytest.fixture(autouse=True)', '    def _setup(self, driver):', '        self.driver = driver',
      ...pages.map(p => `        self.${p.attr} = ${p.class}(driver)`));
    c.steps.forEach((s, i) => out.push('', dependencyOf(cls, c.steps, i),
      `    def test_${num(i)}(self):`, `        """${stepLine(s)}"""`));
    out.push('');
  }
  return out.join('\n');
}

export type ParsedTest = { name: string; depends: string | null; doc: string; body: boolean; marks: string[] };
/** Classes and test methods of a pytest file in the AT shape (decorators, def test_NNN, a one-line docstring, the body). */
export function parseTests(py: string): { name: string; tests: ParsedTest[] }[] {
  const classes: { name: string; tests: ParsedTest[] }[] = []; const lines = py.split('\n'); let marks: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const cm = /^class (\w+)/.exec(lines[i]); if (cm) { classes.push({ name: cm[1], tests: [] }); marks = []; continue; }
    const dm = /^    @(.*)$/.exec(lines[i]); if (dm) { marks.push(dm[1].trim()); continue; }
    const tm = /^    def (test_\w+)\(self/.exec(lines[i]);
    if (!tm) { if (/^    def /.test(lines[i])) marks = []; continue; }
    if (!classes.length) continue;
    const dep = marks.map(m => /^pytest\.mark\.dependency\((?:depends=\[['"]([^'"]+)['"]\])?\)/.exec(m)).find(Boolean);
    let j = i + 1; while (j < lines.length && !lines[j].trim()) j++;
    const doc = /^\s+"""(.*)"""\s*$/.exec(lines[j] ?? '')?.[1] ?? '';
    let body = false;
    for (let k = j + 1; k < lines.length && !/^    (@|def )|^class |^\S/.test(lines[k]); k++) if (lines[k].trim() && !lines[k].trim().startsWith('#')) body = true;
    classes.at(-1)!.tests.push({ name: tm[1], depends: dep ? dep[1] ?? '' : null, doc, body, marks: marks.filter(m => !m.startsWith('pytest.mark.dependency')) });
    marks = [];
  }
  return classes;
}

/** Whether a test file still is the flow: same classes, numbering, dependency chain and docstrings. Also counts empty bodies. */
export function checkTests(py: string, flow: Flow, className: (title: string) => string = classNameOf): { errors: string[]; warnings: string[]; empty: number; steps: number } {
  const errors: string[] = [], warnings: string[] = []; const got = parseTests(py).filter(c => c.name.startsWith('Test_')); let empty = 0, steps = 0;
  for (const c of flow.classes) {
    const cls = className(c.title), g = got.find(x => x.name === cls);
    if (!g) { errors.push(`class ${cls} (「${c.title}」) is missing`); continue; }
    if (g.tests.length !== c.steps.length) errors.push(`${cls}: ${g.tests.length} test methods for ${c.steps.length} checklist steps`);
    c.steps.forEach((s, i) => {
      const t = g.tests[i]; if (!t) return; steps++;
      if (t.name !== `test_${num(i)}`) errors.push(`${cls}: method ${i + 1} is ${t.name}, expected test_${num(i)} (number only, no description)`);
      const link = linkOf(c.steps, i), want = link === null ? '' : `${cls}::test_${num(link)}`;
      if (t.depends === null) errors.push(`${cls}::${t.name}: no @pytest.mark.dependency`);
      else if (t.depends !== want) errors.push(`${cls}::${t.name}: depends on 「${t.depends || '(nothing)'}」, expected 「${want || '(nothing: bare decorator)'}」`);
      if (t.doc !== stepLine(s)) errors.push(`${cls}::${t.name}: docstring 「${t.doc}」 is not the checklist step 「${stepLine(s)}」`);
      if (!t.body) empty++;
    });
  }
  for (const g of got) if (!flow.classes.some(c => className(c.title) === g.name)) errors.push(`class ${g.name} is not in the checklist`);
  if (/\bpytest\.skip\(/.test(py)) warnings.push('pytest.skip( inside a test: with the dependency chain a skip skips every later step; check both states instead');
  if (/\btime\.sleep\(\s*(\d+)/.test(py) && [...py.matchAll(/\btime\.sleep\(\s*(\d+(?:\.\d+)?)/g)].some(m => +m[1] >= 5)) warnings.push('time.sleep of 5 s or more: wait for the element instead (wait_visible / wait_gone / is_exist with a timeout)');
  return { errors, warnings, empty, steps };
}

// ---- what a run recorded ---------------------------------------------------------------------------------------
const NOISE = new Set(['els', 'texts', 'file', 'shot', 'run-log', 'record', 'source', 'status', 'pull-logs', 'logcat', 'build', 'wait', 'sleep', 'case',
  'design', 'restart', 'start', 'stop', 'appstate', 'bottom', 'debug-info', 'debug-export']);
/** Actions of a run folder by case: actions.jsonl (with the elements), else the commands in activity.log (no elements). */
export function runActions(runDir: string): { source: 'actions.jsonl' | 'activity.log' | 'none'; byCase: Map<string, Action[]> } {
  const byCase = new Map<string, Action[]>(); const add = (a: Action) => { if (a.case && !NOISE.has(a.cmd)) byCase.set(a.case, [...(byCase.get(a.case) ?? []), a]); };
  const jf = join(runDir, 'actions.jsonl'), af = join(runDir, 'activity.log');
  if (existsSync(jf)) { for (const l of readFileSync(jf, 'utf8').split('\n')) { if (!l.trim()) continue; try { add(JSON.parse(l)); } catch {} } }
  // activity.log, for the cases actions.jsonl has nothing on (a run from before the recording, or its earlier segments)
  if (existsSync(af)) {
    const seen = new Set(byCase.keys()); let kase = '';
    for (const l of readFileSync(af, 'utf8').split('\n')) {
      const m = /^(\S+) (\S+) ?(.*)$/.exec(l); if (!m) continue;
      if (m[2] === 'case') { kase = m[3].trim() === '-' ? '' : m[3].trim(); continue; }
      if (kase && !seen.has(kase)) add({ at: m[1], case: kase, cmd: m[2], args: m[3] ? [m[3]] : [] });
    }
  }
  // iOS (device.ts): the element each press hit is in taps.jsonl (type, name, label, value), by time. Give it to the
  // command of the same name that activity.log has just before it.
  const tf = join(runDir, 'taps.jsonl');
  if (existsSync(tf)) {
    const taps = readFileSync(tf, 'utf8').split('\n').flatMap(l => { try { const j = JSON.parse(l); return j?.el && j.t ? [j] : []; } catch { return []; } });
    const used = new Set<number>();
    for (const list of byCase.values()) for (const a of list) {
      if (a.el || !a.at) continue; const t = Date.parse(a.at);
      const k = taps.findIndex((p, i) => !used.has(i) && p.cmd === a.cmd && Date.parse(p.t) >= t - 500 && Date.parse(p.t) - t < 30000);
      if (k >= 0) { used.add(k); const e = taps[k].el; a.el = { ios: true, cls: `XCUIElementType${e.type}`, type: e.type, name: e.name, label: e.label, value: e.value }; }
    }
  }
  return { source: existsSync(jf) ? 'actions.jsonl' : existsSync(af) ? 'activity.log' : 'none', byCase };
}

const q = (t: string) => `'${t.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
/** The AT locator a recorded element gives: resource-id first, then content-desc, then text; null when it has none. */
export function locatorOf(el: any): string | null {
  if (!el) return null;
  if (el.ios) return iosLocatorOf(el);
  const many = el.of > 1 ? `  # ${el.of} on screen, this is index ${el.index}${el.label || el.text ? `: pick it by its text ${q(el.text || el.label)}` : ''}` : '';
  if (el.id) return `id_(${q(el.id)})${many}`;
  if (el.desc) return `aid_(${q(el.desc)})`;
  if (el.text) return `text_(${q(el.text)})`;
  return el.click ? locatorOf(el.click) : null;
}
const dq = (t: string) => `"${t.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
/** The recorder suite's locator for an iOS element: its accessibility id (the `name` attribute, unless it is a raw
 *  0x… handle or a /file path, which change between installs: the recorder's selector rule), else an
 *  element-specific XPath on its label; null when it has neither. An id ending in -<digits> is positional. */
export function iosLocatorOf(el: { type?: string; name?: string; label?: string }): string | null {
  const name = el.name && !/^(0x|\/)/i.test(el.name) ? el.name : '';
  if (name) return `AppiumBy.ACCESSIBILITY_ID, ${q(name)}${name === el.label ? '  # the id is the visible text: it changes with the language' : /-\d+$/.test(name) ? '  # an indexed id: the position may shift, pick the item by what it is where it has another id' : ''}`;
  if (el.label) return `AppiumBy.XPATH, ${q(`//XCUIElementType${el.type ?? 'Any'}[@label=${dq(el.label)}]`)}  # no accessibility id: found by its label`;
  return null;
}
const PRESS = new Set(['tap', 'hold', 'burst', 'id', 'lbl', 'tapif', 'clear', 'setval']);
/** One line per recorded action for the agent: the command, then what it hit and the locator to use. */
export function actionLine(a: Action, ios = false): string {
  const cmd = `${a.cmd} ${a.args.join(' ')}`.trim(), el = a.el;
  if (ios && !el) {
    if (a.cmd === 'id' || ((a.cmd === 'clear' || a.cmd === 'setval') && a.args[0])) return `${cmd}  ⇒ AppiumBy.ACCESSIBILITY_ID, ${q(a.args.join(' ').split(' ')[0])}`;
    if (a.cmd === 'lbl' || a.cmd === 'tapif' || a.cmd === 'scrollto') return `${cmd}  ⇒ name or label ${a.cmd === 'scrollto' ? 'is' : 'contains'} ${q(a.args.join(' '))} (element not recorded: take its accessibility id from the AT reference or a page source)`;
  }
  if (el) {
    const what = [el.cls, el.text ? q(el.text) : el.label ? `label ${q(el.label)}` : '', el.flags].filter(Boolean).join(' ');
    return `${cmd}  ⇒ ${locatorOf(el) ?? '(no id, text or content-desc)'}${what ? `  [${what}]` : ''}${el.click && el.id ? `  inside clickable ${locatorOf(el.click)}` : ''}`;
  }
  if (a.cmd === 'id' || ((a.cmd === 'clear' || a.cmd === 'setval') && a.args[0])) return `${cmd}  ⇒ id_(${q(a.args.join(' ').split(' ')[0])})`;
  if (a.cmd === 'lbl' || a.cmd === 'tapif') return `${cmd}  ⇒ text or content-desc contains ${q(a.args.join(' '))} (element not recorded)`;
  if (PRESS.has(a.cmd)) return `${cmd}  ⇒ coordinates only${a.note ? ` (${a.note})` : ''}: find the element on a phone before coding it`;
  return cmd + (a.note ? `  (${a.note})` : '');
}

/** Every resource-id the runs saw: recorded elements, `id` commands, page-source files, and ids named in results. */
export function knownIds(runDirs: string[]): Set<string> {
  const ids = new Set<string>(); const short = (id: string) => id.replace(/^[\w.]+:id\//, '');
  const walk = (d: string): string[] => existsSync(d) ? readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; }) : [];
  for (const dir of runDirs) {
    const { byCase } = runActions(dir);
    for (const list of byCase.values()) for (const a of list) {
      for (const e of [a.el, a.el?.click]) if (e?.id) ids.add(short(e.id));
      if (a.el?.ios && a.el.name) ids.add(a.el.name);
      if (['id', 'clear', 'setval'].includes(a.cmd) && a.args[0]) ids.add(short(a.args.join(' ').split(' ')[0]));
    }
    for (const f of walk(dir)) {
      if (f.endsWith('.xml')) { const xml = readFileSync(f, 'utf8');
        for (const m of xml.matchAll(/resource-id="[\w.]+:id\/([\w.]+)"/g)) ids.add(m[1]);
        // an iOS page source: every element's accessibility id (its name attribute)
        if (xml.includes('<XCUIElementType')) for (const m of xml.matchAll(/<XCUIElementType\w+[^>]*?\sname="([^"]+)"/g)) ids.add(m[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')); }
      else if (f.endsWith('results.csv')) for (const r of readRecords(readFileSync(f, 'utf8'))) for (const m of `${r.Actual ?? ''} ${r.Evidence ?? ''}`.matchAll(/\b([a-z][a-z0-9]*(?:_[a-z0-9]+)+|[a-z]+(?:[A-Z][a-z0-9]+)+)\b/g)) ids.add(m[1]);
    }
  }
  return ids;
}

/** The product's AT test material: the album the AT phones carry (product.json › at.material). */
export type Material = { album: string; url?: string; read?: string; files: { name: string; size?: string; size_px?: string; seconds?: number; fps?: number }[] };
const MEDIA = /\.(mp4|mov|mkv|3gp|webm|avi|m4v|jpe?g|png|gif|bmp|webp|heic|heif|mp3|wav|m4a|aac|flac|ogg|ttf|otf)$/i;

/** Media files the code names that are not in the AT material album. A line saying `# TODO: add <file> to the AT
 *  material` (a case no album file can serve) or `# not test material` (a name the app writes, not one the test picks)
 *  is let through; docstrings and comments are not read. */
export function checkMaterial(files: { path: string; text: string }[], material: Material | null): { errors: string[]; warnings: string[] } {
  const errors: string[] = [], warnings: string[] = [];
  if (!material?.files?.length) return { errors, warnings: ['the product has no AT material list (product.json › at.material): the test files the code names are not checked'] };
  const album = new Set(material.files.map(f => f.name));
  for (const f of files) {
    const lines = f.text.replace(/("""|''')[\s\S]*?\1/g, m => m.replace(/[^\n]/g, ' ')).split('\n');
    lines.forEach((line, i) => {
      if (/#\s*(TODO: add .* AT material|not test material)/i.test(line)) return;
      const code = line.replace(/#(?=(?:[^'"]*['"][^'"]*['"])*[^'"]*$).*/, '');
      for (const m of code.matchAll(/(['"])([^'"\n{}]+?)\1/g)) {
        const name = m[2].split('/').at(-1)!;
        if (MEDIA.test(name) && !album.has(name)) errors.push(`${f.path}:${i + 1}: '${name}' is not in the AT material album ${material.album}: use one of its files (material.md › Test material), or mark the line \`# TODO: add ${name} to the AT material\` when none can serve`);
      }
    });
  }
  return { errors, warnings };
}

/** Problems in the code folder's Python beyond the test file's shape: unseen resource-ids, pages importing pages, pixel taps. */
export function checkCode(files: { path: string; text: string }[], known: Set<string>): { errors: string[]; warnings: string[] } {
  const errors: string[] = [], warnings: string[] = []; const unseen = new Map<string, string[]>();
  for (const f of files) {
    for (const m of f.text.matchAll(/\bid_\(\s*['"]([^'"]+)['"]/g)) if (!known.has(m[1])) unseen.set(m[1], [...(unseen.get(m[1]) ?? []), f.path]);
    if (/[\\/]pages[\\/]/.test(f.path)) for (const m of f.text.matchAll(/^\s*(?:from src\.pages\.(\w+) import|import src\.pages\.(\w+))/gm)) {
      const mod = m[1] ?? m[2]; if (mod !== 'base_page') errors.push(`${f.path}: a page imports another page (${mod}); only BasePage is allowed, cross-page work goes in the test or a flow`);
    }
    if (/\b(?:driver\.tap|tap_point|click_point)\(\s*\[?\s*\(?\s*\d{2,}/.test(f.text)) warnings.push(`${f.path}: a tap at fixed pixels; it breaks on another phone, use an element or a ratio of the window`);
  }
  for (const [id, where] of unseen) warnings.push(`id_('${id}') in ${[...new Set(where)].join(', ')} was not seen in any run record: confirm it on a phone (page source) before relying on it`);
  return { errors, warnings };
}

// ---- the recorder framework (iOS): one flat test function per section, in its own file ------------------------------
// The recorder suite's rules (its pytest guide, read 2026-12-08): pytest/tests/test_<name>.py holds exactly one
// `def test_<name>(actions: DriverActions)` with `@pytest.mark.name('<name>')`; every logical step is a
// `with step("[Action] …")` or `with step("[Verify] …")` block; every [Verify] block has an explicit assert; a case is
// self-contained (no shared case-flow helper, no page object). A checklist section is one such case.
/** A section's case name: <feature>_<NN>_<its title in snake case, without the feature's own words in front>. */
export function recorderName(flow: Flow, i: number): string {
  const t = snake(flow.classes[i].title), rest = t.startsWith(`${flow.feature}_`) ? t.slice(flow.feature.length + 1) : t;
  return `${flow.feature}_${String(i + 1).padStart(2, '0')}_${rest}`.replace(/_+$/, '');
}
export const recorderFile = (flow: Flow, i: number) => `test_${recorderName(flow, i)}.py`;
const label = (t: string) => t.trim().replace(/"/g, "'");
/** The step blocks a section's steps give, in order: an action row is `[Action] <action>` then, when it has an expected
 *  result, `[Verify] <expected>`; a 「Check …」 row only reads the screen, so it is one `[Verify] <row>` block. */
export function recorderLabels(steps: Step[]): { label: string; step: number }[] {
  const out: { label: string; step: number }[] = [];
  steps.forEach((s, i) => {
    if (isCheckStep(s)) { out.push({ label: `[Verify] ${stepLine(s)}`, step: i }); return; }
    out.push({ label: `[Action] ${label(s.action)}`, step: i });
    if (s.expect?.trim()) out.push({ label: `[Verify] ${label(s.expect)}`, step: i });
  });
  return out;
}
export const NOT_WRITTEN = "pytest.fail('step not written')";
/** One section as an empty recorder test: the fixed imports, the marker, the function and one block per step. */
export function renderRecorderTest(flow: Flow, i: number): string {
  const c = flow.classes[i], name = recorderName(flow, i), cases = [...new Set(c.steps.flatMap(s => s.cases ?? []))];
  return ['import pytest', 'from appium.webdriver.common.appiumby import AppiumBy', 'from reportportal_client import step', '', 'from driver.driver_actions import DriverActions', '', '',
    `@pytest.mark.name('${name}')`, `def test_${name}(actions: DriverActions):`, `    """${c.title.trim().replace(/"/g, "'")}`, '',
    ...(cases.length ? [`    Cases: ${cases.join(', ')}`] : []), '    """',
    ...recorderLabels(c.steps).flatMap(l => [`    with step("${l.label.replace(/\\/g, '\\\\')}"):`, `        ${NOT_WRITTEN}`]), '    assert True', ''].join('\n');   // the recorder's generator ends every test so
}
/** The top-level step blocks of a recorder test: label, and whether the block has code and an assert. */
export function parseRecorderTest(py: string): { label: string; body: boolean; asserts: boolean }[] {
  const lines = py.split('\n'), out: { label: string; body: boolean; asserts: boolean }[] = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^    with step\(\s*(["'])(.*)\1\s*\):\s*$/.exec(lines[i]); if (!m) continue;
    let body = false, asserts = false;
    for (let k = i + 1; k < lines.length && (!lines[k].trim() || /^ {5,}/.test(lines[k])); k++) {
      const t = lines[k].trim(); if (!t || t.startsWith('#') || t === NOT_WRITTEN) continue;
      body = true; if (/^assert\b/.test(t) || /\bpytest\.fail\(/.test(t)) asserts = true;
    }
    out.push({ label: m[2].replace(/\\(['"\\])/g, '$1'), body, asserts });
  }
  return out;
}
/** Whether the recorder test files still are the flow: one file per section, the marker and signature, the same step
 *  blocks in the same order, an assert in every [Verify] block. Also counts the checklist steps that have code. */
export function checkRecorderTests(files: Map<string, string>, flow: Flow): { errors: string[]; warnings: string[]; empty: number; steps: number } {
  const errors: string[] = [], warnings: string[] = []; let empty = 0, steps = 0;
  const want = new Set(flow.classes.map((_, i) => recorderFile(flow, i)));
  flow.classes.forEach((c, i) => {
    const file = recorderFile(flow, i), name = recorderName(flow, i), py = files.get(file); steps += c.steps.length;
    if (py === undefined) { errors.push(`${file} (「${c.title}」) is missing`); empty += c.steps.length; return; }
    if (!new RegExp(`^@pytest\\.mark\\.name\\((['"])${name}\\1\\)\\s*$`, 'm').test(py)) errors.push(`${file}: no @pytest.mark.name('${name}') on the test`);
    if (!py.includes(`\ndef test_${name}(actions: DriverActions):`)) errors.push(`${file}: the test must be \`def test_${name}(actions: DriverActions):\` (the only fixture is actions; never driver)`);
    if ((py.match(/^def test_\w+\(/gm) ?? []).length !== 1) errors.push(`${file}: one test function per file (a section is one self-contained case)`);
    const got = parseRecorderTest(py), exp = recorderLabels(c.steps);
    if (got.length !== exp.length) errors.push(`${file}: ${got.length} top-level step blocks for the ${exp.length} the checklist gives`);
    const filled = new Map<number, boolean>();
    exp.forEach((e, k) => {
      const g = got[k]; if (!g) { filled.set(e.step, false); return; }
      if (g.label !== e.label) errors.push(`${file}: step block ${k + 1} is 「${g.label}」, the checklist gives 「${e.label}」`);
      if (g.body && e.label.startsWith('[Verify]') && !g.asserts) errors.push(`${file}: 「${e.label}」 has no assert (every [Verify] block asserts its helper's result)`);
      filled.set(e.step, (filled.get(e.step) ?? true) && g.body);
    });
    empty += c.steps.filter((_, k) => !filled.get(k)).length;
    if ([...py.matchAll(/\btime\.sleep\(\s*(\d+(?:\.\d+)?)/g)].some(m => +m[1] >= 5)) warnings.push(`${file}: time.sleep of 5 s or more: wait for the element instead (wait_until_not_show / wait_for_invisible / verify_visible with a timeout)`);
    if (/\bactions\.(tap_by_coordinates|drag_coordinates|long_press_drag_coordinates)\(/.test(py)) warnings.push(`${file}: a gesture at fixed screen points; it breaks on another phone, use the *_within_element form with percent offsets`);
    if (/^\s*(?:from|import)\s+(?!pytest\b|appium\b|reportportal_client\b|driver\.driver_actions\b|tests\b)/m.test(py.replace(/^\s*"""[\s\S]*?"""/m, ''))) warnings.push(`${file}: an import beyond the suite's fixed block (pytest, AppiumBy, step, DriverActions, tests.testdata): a case keeps to DriverActions`);
  });
  for (const f of files.keys()) if (!want.has(f)) errors.push(`${f} is not a section of the checklist`);
  return { errors, warnings, empty, steps };
}
/** Accessibility ids and names the recorder tests use that neither a run nor the product's AT reference has shown. */
export function checkRecorderCode(files: { path: string; text: string }[], known: Set<string>): { errors: string[]; warnings: string[] } {
  const unseen = new Map<string, string[]>();
  for (const f of files) for (const m of f.text.matchAll(/AppiumBy\.(?:ACCESSIBILITY_ID|NAME|ID)\s*,\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) {
    const v = (m[1] ?? m[2]).replace(/\\(.)/g, '$1'); if (!known.has(v)) unseen.set(v, [...(unseen.get(v) ?? []), f.path]);
  }
  return { errors: [], warnings: [...unseen].map(([v, where]) => `accessibility id '${v}' in ${[...new Set(where)].join(', ')} was seen in no run record and is not in the AT reference: confirm it on a phone (page source) before relying on it`) };
}
