// Two more AT shapes a finished table is converted to (at-conversion skill; user, 2026-12-15), beside the two in
// at-convert.ts. Pure text work, as there: tested without a phone or an AT checkout.
//   pom-chain on iOS   one test file per feature (tests/<suite folder>/test_<feature>_ios.py): locators as predicates at
//                      its top, a base class with the fixture and the shared walks, one Test_<section><suffix> class per
//                      checklist section, test_NNN methods chained by dependency (Check steps are no links)
//                      → references/code-pom-chain-ios.md
//   scenario (Android) one scenario file per feature (test_<app>_SFT_Scenario_<ID>_<feature>.py): one class whose head
//                      (imports, decorators, the `initial` fixture) is copied from a sibling file of the AT checkout,
//                      then one scenario block per section, one method per check holding the [Action] lines since the
//                      previous check and one [Verify] line; new locators in a file of their own for the owner to merge
//                      → references/code-scenario-android.md
// What the suite's layout is called per product (folders, file pattern, class suffix) comes from product.json ›
// at.<platform>[0]; nothing here names a product.
import { className, dependencyOf, featureTitle, isCheckStep, camel, snake, stepLine, checkTests, type Flow, type Step } from './at-convert.ts';

const pyq = (t: string) => `'${t.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const pydq = (t: string) => `"${t.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

// ---- pom-chain on iOS -------------------------------------------------------------------------------------------------
export const iosPomFile = (flow: Flow) => `test_${flow.feature}_ios.py`;
export const iosPomClass = (suffix: string) => (title: string) => `${className(title)}${suffix}`;
/** A module-level constant name for an element's accessibility name: shortcutDemo.UILabel.title → shortcut_demo_uilabel_title. */
export const iosConst = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase().replace(/^(\d)/, 'el_$1') || 'el';
/** The predicate locator of a recorded iOS element (its name, else its label); null for a raw handle or a file path. */
export function iosPredicateOf(el: { name?: string; label?: string }): string | null {
  const name = el.name && !/^(0x|\/)/i.test(el.name) ? el.name : '';
  if (name) return `ios_predicate_(${pyq(`name == ${pydq(name)}`)})`;
  return el.label ? `ios_predicate_(${pyq(`label == ${pydq(el.label)}`)})` : null;
}
/** A recorded-action line of the recorder's wording, said for a Page Object suite: predicates instead of AppiumBy pairs. */
export const predicateLine = (line: string) => line
  .replace(/AppiumBy\.ACCESSIBILITY_ID, '((?:[^'\\]|\\.)*)'/g, (_, n) => `ios_predicate_(${pyq(`name == ${pydq(n.replace(/\\'/g, "'"))}`)})`)
  .replace(/AppiumBy\.XPATH, '\/\/XCUIElementType\w+\[@label="((?:[^"\\]|\\.)*)"\]'/g, (_, l) => `ios_predicate_(${pyq(`label == ${pydq(l)}`)})`);

export type IosPomInfo = { suffix: string; product: string; table: string; run: string; locators: { name: string; note: string }[] };
/** The feature's test file with empty bodies: the module docstring, the fixed imports, the recorded locators, the
 *  shared check, the base class, then one chained class per section. */
export function renderIosPomTest(flow: Flow, info: IosPomInfo): string {
  const base = `_${camel(flow.feature)}Base`, cls = iosPomClass(info.suffix), used = new Set<string>();
  const constOf = (n: string) => { let c = iosConst(n); while (used.has(c)) c += '_'; used.add(c); return c; };
  const out = ['"""', `iOS ${featureTitle(flow)} SFT for ${info.product}. Converted from the spec agent v2 table ${info.table}`, `(flow order from run ${info.run || '(none)'}).`, '',
    'Needs on the phone: TODO (signed in, tier, credits, album files, switches)', 'Differences from the checklist: none yet (list every TODO and adaptation here, one line each)', '"""',
    'from time import sleep', '', 'import pytest', '', 'from src.core.file_names import *', 'from src.core.locator_type import aid_, ios_class_chain_, ios_contains_ignore_case_, ios_predicate_',
    'from src.pages.base_page import BasePage', 'from src.pages.home_page import HomePage', 'from src.pages.media_picker_page import MediaPickerPage', '',
    '# --- Locators the run recorded (group them per screen; remove the ones no step uses; add none a run or the',
    "# suite's own tests did not show; shared ones are imported from src.core.ios_locators) ---",
    ...(info.locators.length ? info.locators.map(l => `${constOf(l.name)} = ios_predicate_(${pyq(`name == ${pydq(l.name)}`)})  # ${l.note}`) : ['# (no element name was recorded for the chosen cases: read them in the suite\'s test of the feature or on a phone)']),
    '', '', 'def _check(base, locator, desc, timeout=5):', '    """Presence check for a \'Check …\' row: a miss is a failure."""',
    "    assert base.is_exist(locator, timeout=timeout), f'Check FAILED: {desc} not shown'", '', '',
    `class ${base}:`, '    """The fixture and the step helpers every section shares."""', '', '    @pytest.fixture(autouse=True)', '    def _setup(self, driver):',
    '        self.driver = driver', '        self.base = BasePage(driver)', '        self.home = HomePage(driver)', '        self.media = MediaPickerPage(driver)', '',
    '    def _relaunch(self):', '        self.base.terminate_app()', '        self.base.activate_app()', '        sleep(3)', '        self.home.dismiss_dialogs()',
    "        assert self.home.is_on_home_page(), 'Launcher Home page not displayed'", '',
    '    def _go_home(self):', '        if not self.home.is_on_home_page():', '            self.base.navigate_to_home()', "        assert self.home.is_on_home_page(), 'Failed to return to the launcher'", ''];
  for (const c of flow.classes) {
    const name = cls(c.title), cases = [...new Set(c.steps.flatMap(s => s.cases ?? []))];
    out.push('', `class ${name}(${base}):`, `    """${c.title.replace(/"/g, "'")} (iOS SFT). ${c.steps.length} steps.${cases.length ? ` Cases: ${cases.join(', ')}` : ''}"""`);
    c.steps.forEach((s, i) => out.push('', dependencyOf(name, c.steps, i), `    def test_${String(i + 1).padStart(3, '0')}(self):`, `        """${stepLine(s)}"""`));
    out.push('');
  }
  return out.join('\n');
}
export const checkIosPomTests = (py: string, flow: Flow, suffix: string) => checkTests(py, flow, iosPomClass(suffix));

const NAME_OP = /\bname\s*(==|CONTAINS(?:\[c\])?|BEGINSWITH|ENDSWITH)\s*\\?"((?:[^"\\]|\\[^"])+?)\\?"/g;
/** The element names a Python text's iOS locators match: whole names (==, aid_) and fragments (CONTAINS, BEGINSWITH…). */
export function iosNamesIn(text: string): { whole: string[]; part: string[] } {
  const whole: string[] = [], part: string[] = [];
  for (const m of text.matchAll(NAME_OP)) (m[1] === '==' ? whole : part).push(m[2]);
  for (const m of text.matchAll(/\b(?:aid_|name_)\(\s*['"]([^'"]+)['"]/g)) whole.push(m[1]);
  return { whole, part };
}
/** Problems in an iOS Page Object test beyond its shape: names nothing showed, Android-only helpers, pixel taps. */
export function checkIosPomCode(files: { path: string; text: string }[], known: Set<string>): { errors: string[]; warnings: string[] } {
  const errors: string[] = [], warnings: string[] = [], all = [...known];
  for (const f of files) {
    const { whole, part } = iosNamesIn(f.text);
    for (const n of new Set(whole)) if (!known.has(n)) warnings.push(`${f.path}: element name '${n}' was not seen in any run record: confirm it in the suite's own test of the feature (check --at-repo <AT checkout>) or on a phone before relying on it`);
    for (const p of new Set(part)) if (!known.has(p) && !all.some(k => k.includes(p))) warnings.push(`${f.path}: no element name seen in a run contains '${p}': confirm it in the suite's own tests (check --at-repo <AT checkout>) or on a phone`);
    for (const m of f.text.matchAll(/(?<![\w.])(id_|text_|contains_|text_wrapped_|text_any_)\(/g)) errors.push(`${f.path}: ${m[1]}( is an Android locator helper; on iOS use ios_predicate_ / ios_class_chain_ / aid_`);
    if (/\bxpath_\(/.test(f.text)) warnings.push(`${f.path}: xpath_( is slow on iOS and breaks with the tree: use a predicate or a class chain where the element has a name or a label`);
    if (/['"]mobile: tap['"]\s*,\s*\{\s*['"]x['"]\s*:\s*\d{2,}/.test(f.text) || /\btap_by_coordinates\(\s*\d{2,}/.test(f.text)) warnings.push(`${f.path}: a tap at fixed points; it breaks on another phone, use an element or a ratio of its size`);
  }
  return { errors, warnings };
}

// ---- scenario (Android) -----------------------------------------------------------------------------------------------
export type ScenarioSpec = { id: string; suite?: string; sibling?: string; prefix?: string };
export type ScenarioFlow = Flow & { scenario?: ScenarioSpec };
export type ScenarioMethod = { section: string; slug: string; title: string; name: string; actions: string[]; verify: string; cases: string[] };
const titleCase = (t: string) => t.replace(/["'“”‘’「」`]/g, ' ').replace(/[^A-Za-z0-9 ]+/g, ' ').trim().split(/\s+/).filter(Boolean).slice(0, 4).map(w => /^[A-Z0-9]{2,}$/.test(w) ? w : w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ');
/** The sections' rows as the scenario suite's methods: every action since the previous check, then one check. A row
 *  with an action and an expected result closes a method; a `Check …` row is a method with no action of its own; a
 *  row with no expected result is carried into the next method. The title is the step's own `title` (flow.json), else
 *  the first words of the check. */
export function scenarioMethods(flow: ScenarioFlow): { methods: ScenarioMethod[]; errors: string[] } {
  const methods: ScenarioMethod[] = [], errors: string[] = [], id = flow.scenario?.id ?? '', prefix = flow.scenario?.prefix ?? 'test_';
  if (!/^[A-Za-z0-9]+(_[A-Za-z0-9]+)*$/.test(id)) errors.push(`flow.json › scenario.id 「${id}」: the scenario's id in the AT repo (letters, digits and _, e.g. G02_02_14); a feature with a scenario file there keeps that file's id`);
  const names = new Map<string, string>();
  for (const c of flow.classes ?? []) {
    const slug = snake(c.title); let actions: string[] = [], cases: string[] = [];
    const close = (s: Step & { title?: string }, verify: string) => {
      const title = (s.title?.trim() || titleCase(verify)) || 'Check', name = `${prefix}${id}_${slug}_${snake(title)}`;
      if (names.has(name)) errors.push(`「${c.title}」: 「${verify}」 and 「${names.get(name)}」 both become ${name}: give one of the steps a "title" in flow.json (2–4 words, Title Case)`); else names.set(name, verify);
      methods.push({ section: c.title, slug, title, name, actions, verify, cases: [...new Set([...cases, ...(s.cases ?? [])])] }); actions = []; cases = [];
    };
    for (const s of c.steps ?? []) {
      const action = s.action.trim(), expect = s.expect?.trim() ?? '';
      if (isCheckStep(s)) { close({ ...s, title: (s as any).title ?? titleCase(action.replace(/^check\s+(?:(?:the|that|whether|if)\s+)?/i, '')) }, expect ? `${action} → ${expect}` : action); continue; }
      actions.push(action);
      if (expect) close(s, expect); else cases.push(...(s.cases ?? []));
    }
    if (actions.length) errors.push(`「${c.title}」: its last ${actions.length} row(s) (${actions.map(a => `「${a}」`).join(', ')}) have no expected result, so no method can hold them: give the last one the screen it must reach`);
  }
  return { methods, errors };
}
export const scenarioFile = (pattern: string, flow: ScenarioFlow) => pattern.replace('{id}', flow.scenario?.id ?? '').replace('{feature}', flow.feature);
export const scenarioClass = (pattern: string, flow: ScenarioFlow) => pattern.replace('{id}', flow.scenario?.id ?? '');
/** The head of a scenario file, copied from a sibling of the AT checkout: everything up to the first test method's
 *  decorators (the imports, the class decorators and the `initial` fixture), with the sibling's id, feature and class
 *  name replaced. The fixture itself is never rewritten. */
export function scenarioHead(sibling: string, flow: ScenarioFlow, classPattern: string): string | null {
  const lines = sibling.replace(/\r\n/g, '\n').split('\n'), init = lines.findIndex(l => /^    def initial\(cls\)/.test(l));
  if (init < 0) return null;
  let end = lines.findIndex((l, i) => i > init && /^    (# -{3,}|# @pytest\.mark\.skip|@allure\.|@pytest\.mark\.|@report\.|def test_|logger\()/.test(l));
  if (end < 0) end = lines.length;
  while (end > 0 && !lines[end - 1].trim()) end--;
  let cls = -1; for (let i = init; i >= 0; i--) if (/^class \w+/.test(lines[i])) { cls = i; break; }
  if (cls < 0) return null;
  const head = lines.slice(0, end);
  head[cls] = `class ${scenarioClass(classPattern, flow)}:`;
  for (let i = cls - 1; i >= 0 && /^@/.test(head[i]); i--) {
    if (/^@allure\.sub_suite\(/.test(head[i])) head[i] = `@allure.sub_suite(${pydq(flow.scenario?.id ?? '')})`;
    if (/^@allure\.feature\(/.test(head[i])) head[i] = `@allure.feature(${pydq(featureTitle(flow))})`;
  }
  return head.join('\n');
}
/** The scenario file with scaffold bodies, in the line endings the sibling had. */
export function renderScenarioTest(flow: ScenarioFlow, head: string, eol = '\n'): string {
  const { methods } = scenarioMethods(flow), out = [head];
  let section = '', n = 0;
  for (const m of methods) {
    if (m.section !== section) { section = m.section; out.push('', `    # -----------------  Test Scenario ${++n}: ${section}  ----------------- #`); }
    out.push('', '    # @pytest.mark.skip', `    @allure.story(${pydq(m.section)})`, `    @allure.title(${pydq(m.title)})`, '    @report.exception_screenshot',
      `    def ${m.name}(self):  # AI Generated`, '        try:', ...m.actions.map(a => `            # [Action] ${a}`), `            # [Verify] ${m.verify}`,
      ...(m.cases.length ? [`            # Cases: ${m.cases.join(', ')}`] : []), '            result = None  # TODO: implement',
      `            assert result, ${pydq(`${m.section} - ${m.title} Fail`)}`, '        except Exception as e:', '            logger(f"Exception occurred: {e}", log_level="error")', '            raise');
  }
  return out.join('\n').replace(/\n/g, eol) + eol;
}
export type ParsedScenario = { name: string; tagged: boolean; story: string; title: string; skipped: boolean; actions: string[]; verify: string[]; todo: boolean; code: boolean; asserts: boolean; frame: boolean };
/** The class name and the test methods of a scenario file: decorators, the def line, the step comments, the body. */
export function parseScenarioTest(py: string): { cls: string; methods: ParsedScenario[] } {
  const lines = py.replace(/\r\n/g, '\n').split('\n'), methods: ParsedScenario[] = []; let cls = '', deco: string[] = [];
  const str = (t: string) => /\(\s*(['"])((?:\\.|(?!\1).)*)\1/.exec(t)?.[2].replace(/\\(.)/g, '$1') ?? '';
  for (let i = 0; i < lines.length; i++) {
    const cm = /^class (\w+)/.exec(lines[i]); if (cm) { cls = cm[1]; deco = []; continue; }
    if (/^    @/.test(lines[i])) { deco.push(lines[i].trim()); continue; }
    const dm = /^    def (test_\w+)\(self\):(.*)$/.exec(lines[i]);
    if (!dm) { if (/^    def /.test(lines[i])) deco = []; continue; }
    const body: string[] = [];
    for (let k = i + 1; k < lines.length && !/^    (@|def |# @pytest|# -{3,})|^\S/.test(lines[k]); k++) body.push(lines[k]);
    const comment = (tag: string) => body.map(l => new RegExp(`^\\s+# \\[${tag}\\] (.*)$`).exec(l)?.[1].trim()).filter((x): x is string => !!x);
    const real = body.filter(l => l.trim() && !l.trim().startsWith('#') && !/^\s+(try:|except\b.*:|raise\b|logger\(f?"Exception occurred)/.test(l) && !/^\s+assert\b/.test(l));
    methods.push({ name: dm[1], tagged: /#\s*AI Generated/.test(dm[2]), story: str(deco.find(d => d.startsWith('@allure.story(')) ?? ''), title: str(deco.find(d => d.startsWith('@allure.title(')) ?? ''),
      skipped: deco.some(d => d.startsWith('@pytest.mark.skip')), actions: comment('Action'), verify: comment('Verify'), todo: body.some(l => /result = None\s+# TODO: implement/.test(l)),
      code: real.some(l => !/result = None\s+# TODO: implement/.test(l)), asserts: body.some(l => /^\s+assert\b/.test(l)), frame: body.some(l => /^\s+try:/.test(l)) && body.some(l => /^\s+raise\b/.test(l)) });
    deco = [];
  }
  return { cls, methods };
}
/** Whether a scenario file still is the flow: the class, one method per check in order with its name, story, step
 *  comments (an adaptation may follow a step's text in brackets), the owner's tag and frame. Counts scaffolds left. */
export function checkScenarioTests(py: string, flow: ScenarioFlow, classPattern: string): { errors: string[]; warnings: string[]; empty: number; steps: number } {
  const want = scenarioMethods(flow), errors = [...want.errors], warnings: string[] = [], got = parseScenarioTest(py); let empty = 0;
  const cls = scenarioClass(classPattern, flow);
  if (got.cls !== cls) errors.push(`class is ${got.cls || '(none)'}, expected ${cls}`);
  if (got.methods.length !== want.methods.length) errors.push(`${got.methods.length} test methods for ${want.methods.length} checks of the checklist`);
  const starts = (line: string | undefined, text: string) => line !== undefined && (line === text || line.startsWith(`${text} (`));
  want.methods.forEach((m, i) => {
    const g = got.methods[i]; if (!g) return;
    if (g.name !== m.name) { errors.push(`method ${i + 1} is ${g.name}, expected ${m.name} (「${m.verify}」)`); return; }
    if (g.story !== m.section) errors.push(`${g.name}: @allure.story is 「${g.story}」, expected the section 「${m.section}」`);
    if (!g.title) errors.push(`${g.name}: no @allure.title`);
    if (g.actions.length !== m.actions.length || m.actions.some((a, k) => !starts(g.actions[k], a))) errors.push(`${g.name}: its # [Action] lines are not the checklist's (${m.actions.map(a => `「${a}」`).join(', ') || 'none'})`);
    if (g.verify.length !== 1 || !starts(g.verify[0], m.verify)) errors.push(`${g.name}: its # [Verify] line is not the checklist's 「${m.verify}」`);
    if (!g.tagged) errors.push(`${g.name}: no \`# AI Generated\` after the def line (the suite's rule for a method its owner did not write)`);
    if (!g.frame) errors.push(`${g.name}: the try / except … raise frame is gone`);
    if (!g.asserts) errors.push(`${g.name}: no assert`);
    if (g.skipped) warnings.push(`${g.name}: @pytest.mark.skip is active; a case that fails is asserted, not skipped (say why when the owner asked for the skip)`);
    if (g.todo || !g.code) empty++;
  });
  const numbered = got.methods.filter(g => /_\d+$/.test(g.name)).map(g => g.name);
  if (numbered.length) warnings.push(`method names ending in a number (${numbered.slice(0, 4).join(', ')}${numbered.length > 4 ? '…' : ''}): the suite names a method after what it checks; give the step a "title" in flow.json unless the number is the value checked`);
  if ([...py.matchAll(/\btime\.sleep\(\s*(\d+(?:\.\d+)?)/g)].some(x => +x[1] >= 10)) warnings.push('time.sleep of 10 s or more: wait for the element instead (is_exist / is_not_exist with a timeout)');
  return { errors, warnings, empty, steps: want.methods.length };
}
/** The file of new locators for the suite's owner to merge into the feature's class of pages/locator/. */
export const scenarioLocatorFile = (flow: Flow) => `_new_${flow.feature}.py`;
export function renderScenarioLocators(flow: Flow, locators: { id: string; note: string }[], eol = '\n'): string {
  const used = new Set<string>(), nameOf = (id: string) => { let n = snake(id.replace(/([a-z0-9])([A-Z])/g, '$1_$2')) || 'el'; if (/^\d/.test(n)) n = `el_${n}`; while (used.has(n)) n += '_'; used.add(n); return n; };
  return ['# New locators of this conversion, for the suite\'s owner to merge into the feature\'s class in pages/locator/edit.py', '# (or main.py): the tests use them as L.<file>.<class>.<name>. Not imported by the suite as it is. Keep only the',
    '# ones a method uses; add none a run or the repo did not show; say after each what it is (the text it shows).', 'from .locator_type import *', '', '',
    `class ${camel(flow.feature)}:`, ...(locators.length ? locators.map(l => `    ${nameOf(l.id)} = id(${pyq(l.id)})  # ${l.note}`) : ['    pass  # no resource-id was recorded for the chosen cases']), ''].join('\n').replace(/\n/g, eol);
}
/** The locator names a locator file defines: every `name = …` inside a class. */
export const locatorNamesIn = (text: string) => [...text.matchAll(/^\s+([A-Za-z_]\w*)\s*=/gm)].map(m => m[1]);
/** Problems in a scenario conversion beyond the test's shape: resource-ids nothing showed, L names defined nowhere. */
export function checkScenarioCode(files: { path: string; text: string }[], known: Set<string>, defined: Set<string> | null): { errors: string[]; warnings: string[] } {
  const errors: string[] = [], warnings: string[] = [], own = new Set(files.filter(f => /[\\/]locator[\\/]/.test(f.path)).flatMap(f => locatorNamesIn(f.text)));
  for (const f of files) {
    for (const m of new Set([...f.text.matchAll(/(?<![\w.])id\(\s*['"]([^'"]+)['"]/g)].map(x => x[1]))) if (!known.has(m)) warnings.push(`${f.path}: id('${m}') was not seen in any run record: confirm it on a phone (page source) before relying on it`);
    if (/[\\/]locator[\\/]/.test(f.path)) continue;
    const leaves = new Set([...f.text.matchAll(/\bL(?:\.[A-Za-z_]\w*)+\.([A-Za-z_]\w*)\b/g)].map(x => x[1]));
    if (defined) { for (const l of leaves) if (!own.has(l) && !defined.has(l)) errors.push(`${f.path}: locator …${l} is defined neither in the AT checkout's pages/locator/ nor in this conversion's new locators`); }
    else if ([...leaves].some(l => !own.has(l))) warnings.push(`${f.path}: its L.… names from the AT repo were not checked: pass --at-repo <AT checkout>`);
    if (/\b(click_coordinate|w3c_tap)\(\s*\d{2,}/.test(f.text)) warnings.push(`${f.path}: a tap at fixed pixels; it breaks on another phone, use an element`);
  }
  return { errors, warnings };
}
