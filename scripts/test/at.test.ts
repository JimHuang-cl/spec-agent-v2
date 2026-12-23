// at-conversion: the flow checks, the checklist and skeleton renderers, the test-file check and the locator rules
// (scripts/lib/at-convert.ts). No phone, no AT repo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { actionLine, checkCode, linkOf, checkFlow, checkTests, checklistSheet, className, knownIds, locatorOf, parseTests, renderChecklist, renderSkeleton, runActions, type Flow, type Selection } from '../lib/at-convert.ts';

const sel: Selection = { feature: 'pdr/demo', platform: 'android', priorities: ['P1'], table_version: 3, order_from: 'r1-full', made: '2026-12-01', not_ready: [],
  cases: [{ id: 'TC-001', priority: 'P1', section: 'Entry', result: 'Pass', run: 'r1-full', ebugs: [] }, { id: 'TC-002', priority: 'P1', section: 'Entry', result: 'Fail', run: 'r1-full', ebugs: ['DRA262611P0001'] },
    { id: 'TC-003', priority: 'P1', section: 'Entry', result: 'Pass', run: 'r1-full', ebugs: [] }] };
const flow: Flow = { feature: 'video_enhance', classes: [{ title: 'AI Video Enhance from launcher', steps: [
  { action: 'Launch AP', expect: 'Enter launcher' },
  { action: 'Tap shortcut "AI Video Enhance"', expect: 'Demo page title is "AI Video Enhance"', cases: ['TC-001'] },
  { action: 'Tap "Try It Now"', expect: 'Enter "Add Media"', cases: ['TC-003'] },
  { action: 'Check the "Don\'t show again" box', expect: 'Only the "Video" tab is shown', cases: ['TC-002'] }] }] };

test('a complete flow has no errors and renders the outline', () => {
  assert.deepEqual(checkFlow(flow, sel), { errors: [], warnings: [] });
  assert.equal(renderChecklist(flow), "AI Video Enhance from launcher\n\tLaunch AP → Enter launcher\n\tTap shortcut 'AI Video Enhance' → Demo page title is 'AI Video Enhance'\n\tTap 'Try It Now' → Enter 'Add Media'\n\tCheck the 'Don't show again' box → Only the 'Video' tab is shown\n");
  const sheet = checklistSheet(flow);
  assert.equal(sheet.name, 'Video Enhance');
  assert.deepEqual(sheet.rows.slice(0, 5).map(r => [r.kind, ...r.cells]), [['title', 'PowerDirector Android Video Enhance Standard Functional Test', '', '', ''], ['header', 'Step', '', 'Expected Result', 'Note'],
    ['section', 'AI Video Enhance from launcher', '', '', ''], ['step', 1, 'Launch AP', 'Enter launcher', ''], ['step', 2, 'Tap shortcut "AI Video Enhance"', 'Demo page title is "AI Video Enhance"', 'TC-001']]);
});

test('flow errors: uncovered case, quotes, missing launch, failed case before others', () => {
  const bad: Flow = { feature: 'Video Enhance', left_out: [{ case: 'TC-003', why: 'no' }], classes: [{ title: 'A', steps: [
    { action: 'Tap 「Try It Now」', expect: "Opens 'Add Media'", cases: ['TC-002'] }, { action: 'Step 2: Tap x → y', cases: ['TC-001'] }] }] };
  const r = checkFlow(bad, sel), has = (t: string) => assert.ok(r.errors.some(e => e.includes(t)), `${t}\n${r.errors.join('\n')}`);
  has('lower-case snake name'); has('step 1 must be'); has('single-quoted name'); has('「」'); has('「→」 inside'); has('no 「Step N:」'); has('has no expected result'); has('say why');
  assert.ok(r.warnings.some(w => w.includes('failed in the run are followed by other cases') && w.includes('TC-002')));
  assert.ok(checkFlow({ ...flow, classes: [{ ...flow.classes[0], steps: flow.classes[0].steps.slice(0, 3) }] }, sel).errors.some(e => e.startsWith('TC-002')));
});

test('a run segment split into a section per case is warned about; partial cases need a step and a reason', () => {
  const ids = ['TC-010', 'TC-011', 'TC-012', 'TC-013'];
  const s: Selection = { ...sel, cases: ids.map(id => ({ id, priority: 'P1', section: 'Grid', result: 'Pass', run: 'r1-full', segment: 'R1-g', ebugs: [] })) };
  const one = (id: string, n: number) => ({ title: `Grid ${n}`, steps: [{ action: 'Launch AP', expect: 'Enter launcher' }, { action: 'Check the price', expect: 'Show "4"', cases: [id] }] });
  const split = checkFlow({ feature: 'grid', classes: ids.map(one) }, s);
  assert.ok(split.warnings.some(w => w.includes('segment R1-g: its 4 cases are spread over 4 sections')));
  const wired: Flow = { feature: 'grid', classes: [{ title: 'Grid from shortcut', steps: [{ action: 'Launch AP', expect: 'Enter launcher' }, ...ids.map(id => ({ action: 'Check the price', expect: 'Show "4"', cases: [id] }))] }],
    partial: [{ case: 'TC-011', why: 'walked to the row before the generation only' }, { case: 'TC-099', why: 'x' }] };
  const r = checkFlow(wired, s);
  assert.equal(r.warnings.length, 0);
  assert.ok(r.errors.some(e => e.includes('partial TC-099: say what')) && r.errors.some(e => e.includes('partial TC-099 is in no step')));
});

test('the skeleton matches the flow, and a changed test file is caught', () => {
  const py = renderSkeleton(flow), cls = className('AI Video Enhance from launcher');
  assert.equal(cls, 'Test_ai_video_enhance_from_launcher');
  assert.match(py, /from src\.pages\.video_enhance_page import VideoEnhancePage/);
  assert.match(py, /    @pytest\.mark\.dependency\(\)\n    def test_001\(self\):\n        """Launch AP → Enter launcher"""/);
  assert.match(py, /depends=\['Test_ai_video_enhance_from_launcher::test_003'\]\)\n    def test_004/);
  assert.deepEqual(checkTests(py, flow), { errors: [], warnings: [], empty: 4, steps: 4 });
  const filled = py.replace('"""Launch AP → Enter launcher"""', '"""Launch AP → Enter launcher"""\n        assert self.home.is_on_home_page(), "Not on home page"');
  assert.equal(checkTests(filled, flow).empty, 3);
  assert.equal(parseTests(filled)[0].tests[0].body, true);
  const broken = filled.replace("test_004(self)", "test_004_tabs(self)").replace("Enter 'Add Media'\"\"\"", "Enter Add Media\"\"\"\n        pytest.skip('x')");
  const r = checkTests(broken, flow);
  assert.ok(r.errors.some(e => e.includes('test_004_tabs')) && r.errors.some(e => e.includes('is not the checklist step')));
  assert.ok(r.warnings.some(w => w.includes('pytest.skip')));
});

test('a Check step is no link of the chain: the next step depends on the last step that acted', () => {
  const steps = [{ action: 'Launch AP', expect: 'Enter launcher' }, { action: 'Tap "Try It Now"', expect: 'Enter "Add Media"' },
    { action: 'Check the title', expect: 'Show "Add Media"' }, { action: 'Check the tab', expect: 'Show "Video"' }, { action: 'Tap "Next"', expect: 'Enter timeline' }];
  assert.deepEqual(steps.map((_, i) => linkOf(steps, i)), [null, 0, 1, 1, 1]);
  const f: Flow = { feature: 'video_enhance', classes: [{ title: 'Walk', steps }] }, py = renderSkeleton(f);
  assert.match(py, /depends=\['Test_walk::test_002'\]\)\n    def test_005/);
  assert.deepEqual(checkTests(py, f).errors, []);
  assert.ok(checkTests(py.replace("depends=['Test_walk::test_002'])\n    def test_005", "depends=['Test_walk::test_004'])\n    def test_005"), f).errors.some(e => e.includes('test_005: depends on')));
  // a case that failed on a Check step hides nothing; on an action step it does
  const failed: Flow = { feature: 'video_enhance', classes: [{ title: 'Walk', steps: [{ action: 'Launch AP', expect: 'Enter launcher' },
    { action: 'Check the box', expect: 'Not ticked', cases: ['TC-002'] }, { action: 'Tap "Next"', expect: 'Enter "Add Media"', cases: ['TC-001', 'TC-003'] }] }] };
  assert.ok(!checkFlow(failed, sel).warnings.some(w => w.includes('followed by other cases')));
});

test('recorded actions give locators; activity.log fills in for runs without actions.jsonl', () => {
  assert.equal(locatorOf({ id: 'tv_title', text: 'AI Video Enhance' }), "id_('tv_title')");
  assert.equal(locatorOf({ desc: 'Back' }), "aid_('Back')");
  assert.equal(locatorOf({ text: "Don't show again" }), "text_('Don\\'t show again')");
  assert.equal(locatorOf({ cls: 'View', click: { id: 'card' } }), "id_('card')");
  assert.match(locatorOf({ id: 'item', of: 4, index: 2, label: '1080p' })!, /4 on screen, this is index 2: pick it by its text '1080p'/);
  assert.match(actionLine({ cmd: 'tap', args: ['540', '1500'] }), /coordinates only/);
  assert.match(actionLine({ cmd: 'tap', args: ['540', '1500'], el: { id: 'btn_ok', cls: 'Button', text: 'OK' } }), /⇒ id_\('btn_ok'\)  \[Button 'OK'\]/);
  const dir = mkdtempSync(join(tmpdir(), 'at-'));
  writeFileSync(join(dir, 'activity.log'), ['2026-11-26T08:24:17.917Z case TC-317', '2026-11-26T08:24:18.042Z id btnBack', '2026-11-26T08:24:19.000Z els ', '2026-11-26T08:24:28.276Z case TC-020', '2026-11-26T08:24:30.000Z back ', '2026-11-26T08:24:31.000Z tap 5 6'].join('\n'));
  let a = runActions(dir);
  assert.equal(a.source, 'activity.log'); assert.deepEqual(a.byCase.get('TC-317')!.map(x => x.cmd), ['id']); assert.deepEqual(a.byCase.get('TC-020')!.map(x => x.cmd), ['back', 'tap']);
  writeFileSync(join(dir, 'actions.jsonl'), JSON.stringify({ case: 'TC-020', cmd: 'tap', args: ['5', '6'], el: { id: 'sort_button' } }) + '\n');
  a = runActions(dir);
  assert.equal(a.source, 'actions.jsonl'); assert.equal(a.byCase.get('TC-020')!.length, 1); assert.equal(a.byCase.get('TC-317')!.length, 1);
  const known = knownIds([dir]); assert.ok(known.has('sort_button') && known.has('btnBack'));
  const c = checkCode([{ path: 'code/src/pages/x_page.py', text: "from src.pages.base_page import BasePage\nfrom src.pages.home_page import HomePage\nA = id_('sort_button')\nB = id_('made_up')\n" }], known);
  assert.ok(c.errors.some(e => e.includes('imports another page (home_page)')));
  assert.deepEqual(c.warnings.filter(w => w.includes('not seen')).length, 1);
});

test('checkMaterial: media names outside the AT album are refused, TODO lines and docstrings let through', async () => {
  const { checkMaterial } = await import('../lib/at-convert.ts');
  const album = { album: 'ALBUM', files: [{ name: 'photo.jpg' }, { name: 'video_9_16.mp4' }] };
  const text = ['"""Uses own.mp4 in a docstring."""', "A = 'photo.jpg'", "B = 've-1230.mp4'", "C = 'x-60fps.mp4'  # TODO: add x-60fps.mp4 to the AT material",
    "D = f'[AID]TimeLinePhoto_{photo_jpg}'", "E = '/sdcard/DCIM/video_9_16.mp4'", "# 'old.mp4' in a comment", "F = 'Saved.mp4'  # not test material"].join('\n');
  const r = checkMaterial([{ path: 't.py', text }], album);
  assert.deepEqual(r.errors.map(e => e.split(':')[1]), ['3']);
  assert.match(r.errors[0], /'ve-1230\.mp4' is not in the AT material album ALBUM/);
  assert.match(checkMaterial([], null).warnings[0], /no AT material list/);
});

// ---- the recorder framework (iOS) and per-platform frameworks (2026-12-08) ----
import { checkIosPomCode, checkIosPomTests, checkScenarioCode, checkScenarioTests, iosNamesIn, iosPredicateOf, locatorNamesIn, predicateLine, renderIosPomTest, renderScenarioLocators, renderScenarioTest, scenarioHead, scenarioMethods } from '../lib/at-shapes.ts';
import { checkRecorderCode, checkRecorderTests, codeShape, frameworkOf, iosLocatorOf, parseRecorderTest, recorderFile, recorderLabels, renderRecorderTest } from '../lib/at-convert.ts';

test('the AT framework comes from product.json, else from the platform', () => {
  assert.equal(frameworkOf(null, 'android'), 'pom-chain');
  assert.equal(frameworkOf({}, 'ios'), 'recorder');
  assert.equal(frameworkOf({ at: { ios: [{ framework: 'pom-chain' }] } }, 'ios'), 'pom-chain');
  assert.equal(frameworkOf({ at: { android: [{ id: 'core' }] } }, 'android'), 'pom-chain');
});

test('recorder: a section is one test file of [Action] / [Verify] blocks, and a changed file is caught', () => {
  assert.equal(recorderFile(flow, 0), 'test_video_enhance_01_ai_video_enhance_from_launcher.py');
  assert.equal(recorderFile({ ...flow, feature: 'ai_video_enhance' }, 0), 'test_ai_video_enhance_01_from_launcher.py');   // the feature's own words are not said twice
  assert.deepEqual(recorderLabels(flow.classes[0].steps).map(l => l.label), ['[Action] Launch AP', '[Verify] Enter launcher', "[Action] Tap shortcut 'AI Video Enhance'", "[Verify] Demo page title is 'AI Video Enhance'",
    "[Action] Tap 'Try It Now'", "[Verify] Enter 'Add Media'", "[Verify] Check the 'Don't show again' box → Only the 'Video' tab is shown"]);
  const file = recorderFile(flow, 0), py = renderRecorderTest(flow, 0);
  assert.match(py, /^@pytest\.mark\.name\('video_enhance_01_ai_video_enhance_from_launcher'\)\ndef test_video_enhance_01_ai_video_enhance_from_launcher\(actions: DriverActions\):/m);
  assert.match(py, /Cases: TC-001, TC-003, TC-002/); assert.match(py, /\n    assert True\n$/);
  assert.equal(parseRecorderTest(py).length, 7);
  const empty = checkRecorderTests(new Map([[file, py]]), flow);
  assert.deepEqual([empty.errors, empty.steps, empty.empty], [[], 4, 4]);
  // one step written: its two blocks have code; a [Verify] block with code but no assert is refused
  const one = py.replace("    with step(\"[Action] Launch AP\"):\n        pytest.fail('step not written')", "    with step(\"[Action] Launch AP\"):\n        actions.launch_app('x')")
    .replace("    with step(\"[Verify] Enter launcher\"):\n        pytest.fail('step not written')", "    with step(\"[Verify] Enter launcher\"):\n        actions.verify_visible(AppiumBy.ACCESSIBILITY_ID, 'btnSettings')");
  const r1 = checkRecorderTests(new Map([[file, one]]), flow);
  assert.equal(r1.empty, 3); assert.match(r1.errors.join('\n'), /Enter launcher」 has no assert/);
  const ok = checkRecorderTests(new Map([[file, one.replace('        actions.verify_visible(', '        assert actions.verify_visible(')]]), flow);
  assert.deepEqual(ok.errors, []);
  // a label changed by hand, a second test function, a driver parameter, a file of no section, a missing file
  const bad = checkRecorderTests(new Map([[file, py.replace("[Action] Tap 'Try It Now'", "[Action] Tap 'Try now'").replace('(actions: DriverActions)', '(driver, actions: DriverActions)') + '\ndef test_other(actions):\n    pass\n'], ['test_extra.py', py]]), flow).errors.join('\n');
  assert.match(bad, /step block 5 is 「\[Action\] Tap 'Try now'」/); assert.match(bad, /never driver/); assert.match(bad, /one test function per file/); assert.match(bad, /test_extra\.py is not a section/);
  assert.match(checkRecorderTests(new Map(), flow).errors.join('\n'), /is missing/);
  // warnings: a long sleep and a gesture at fixed points
  const w = checkRecorderTests(new Map([[file, py.replace("pytest.fail('step not written')", 'time.sleep(8); actions.tap_by_coordinates(10, 20)')]]), flow).warnings.join('\n');
  assert.match(w, /time\.sleep of 5 s or more/); assert.match(w, /fixed screen points/);
});

test('recorder: iOS locators prefer the accessibility id, and an id nothing has shown is warned about', () => {
  assert.equal(iosLocatorOf({ type: 'Button', name: 'btnNext', label: 'Next' }), "AppiumBy.ACCESSIBILITY_ID, 'btnNext'");
  assert.match(iosLocatorOf({ type: 'Button', name: 'Generate', label: 'Generate' })!, /^AppiumBy\.ACCESSIBILITY_ID, 'Generate'  # the id is the visible text/);
  assert.match(iosLocatorOf({ type: 'StaticText', name: '0x1234', label: 'It\'s "new"' })!, /^AppiumBy\.XPATH, '\/\/XCUIElementTypeStaticText\[@label="It\\'s \\\\"new\\\\""\]'/);
  assert.equal(iosLocatorOf({ type: 'Other', name: '', label: '' }), null);
  assert.equal(iosLocatorOf({ type: 'Image', name: '/var/containers/Bundle/x.png', label: '' }), null);   // a file path is no id
  assert.match(iosLocatorOf({ type: 'Cell', name: 'photoCell-6', label: '' })!, /'photoCell-6'  # an indexed id/);
  assert.equal(actionLine({ cmd: 'id', args: ['btnAlbum'] }, true), "id btnAlbum  ⇒ AppiumBy.ACCESSIBILITY_ID, 'btnAlbum'");
  const files = [{ path: 't.py', text: "actions.tap_by_locator(AppiumBy.ACCESSIBILITY_ID, 'btnNext')\nactions.verify_visible(AppiumBy.ACCESSIBILITY_ID, \"guessedId\")\nactions.tap_by_locator(AppiumBy.XPATH, '//x')" }];
  const c = checkRecorderCode(files, new Set(['btnNext']));
  assert.equal(c.warnings.length, 1); assert.match(c.warnings[0], /'guessedId'/);
});

test('an iOS run: taps.jsonl gives each logged press its element, and page sources give known ids', () => {
  const dir = mkdtempSync(join(tmpdir(), 'at-ios-'));
  writeFileSync(join(dir, 'activity.log'), ['2026-12-08T01:00:00.000Z case TC-001', '2026-12-08T01:00:01.000Z lbl Try now', '2026-12-08T01:00:05.000Z tap 100 200', '2026-12-08T01:00:09.000Z waitfor Generate', '2026-12-08T01:00:12.000Z tap 5 5', ''].join('\n'));
  writeFileSync(join(dir, 'taps.jsonl'), [{ t: '2026-12-08T01:00:01.900Z', cmd: 'lbl', case: 'TC-001', el: { type: 'Button', name: 'tryNowButton', label: 'Try now', value: '' } },
    { t: '2026-12-08T01:00:05.800Z', cmd: 'tap', case: 'TC-001', x: 100, y: 200, el: { type: 'Cell', name: 'PhDM_example_1', label: '', value: '' } }, { t: '2026-12-08T01:00:12.500Z', cmd: 'tap', case: 'TC-001', x: 5, y: 5 }].map(x => JSON.stringify(x)).join('\n') + '\n');
  writeFileSync(join(dir, 'screen.xml'), '<XCUIElementTypeApplication name="App"><XCUIElementTypeButton type="XCUIElementTypeButton" name="btnAlbum" label="Albums"/></XCUIElementTypeApplication>');
  const list = runActions(dir).byCase.get('TC-001')!;
  assert.deepEqual(list.map(a => [a.cmd, a.el?.name ?? null]), [['lbl', 'tryNowButton'], ['tap', 'PhDM_example_1'], ['waitfor', null], ['tap', null]]);
  assert.match(actionLine(list[0], true), /⇒ AppiumBy\.ACCESSIBILITY_ID, 'tryNowButton'  \[XCUIElementTypeButton label 'Try now'\]/);
  assert.match(actionLine(list[3], true), /coordinates only/);
  const ids = knownIds([dir]); for (const id of ['tryNowButton', 'PhDM_example_1', 'btnAlbum']) assert.ok(ids.has(id), id);
});

test('every framework has a shape and a code reference; one never read on a platform is not written', () => {
  assert.equal(frameworkOf({ at: { android: [{ framework: 'scenario' }] } }, 'android'), 'scenario');
  assert.deepEqual(codeShape('pom-chain', 'android'), { shape: 'pom-android', reference: 'code-android.md', written: true });
  assert.deepEqual(codeShape('recorder', 'ios'), { shape: 'recorder', reference: 'code-ios.md', written: true });
  assert.deepEqual(codeShape('pom-chain', 'ios'), { shape: 'pom-ios', reference: 'code-pom-chain-ios.md', written: true });
  assert.deepEqual(codeShape('scenario', 'android'), { shape: 'scenario', reference: 'code-scenario-android.md', written: true });
  assert.equal(codeShape('scenario', 'ios').written, false);
  assert.equal(codeShape('recorder', 'android').written, false);
});

const SHAPES_FLOW = { feature: 'ai_demo', title: 'AI Demo', scenario: { id: 'G09_01_01' }, classes: [
  { title: 'AI Demo from shortcut', steps: [
    { action: 'Launch AP', expect: 'Enter launcher' },
    { action: 'Tap "AI photos"' },
    { action: 'Tap shortcut "AI Demo"', expect: 'Intro page displays', cases: ['TC-001'] },
    { action: 'Check the price', expect: 'Show "5"', cases: ['TC-002'] },
    { action: 'Tap home button', expect: 'Back to launcher' }] }] };

test('the iOS Page Object skeleton is the flow: suffixed classes, a chain that skips Check steps, recorded names on top', () => {
  const py = renderIosPomTest(SHAPES_FLOW, { suffix: '_sft_ios', product: 'Demo', table: 'v3', run: 'r1', locators: [{ name: 'shortcutDemo.UILabel.title', note: 'StaticText' }] });
  assert.match(py, /^shortcut_demo_uilabel_title = ios_predicate_\('name == "shortcutDemo\.UILabel\.title"'\)  # StaticText$/m);
  assert.match(py, /^class Test_ai_demo_from_shortcut_sft_ios\(_AiDemoBase\):$/m);
  assert.match(py, /depends=\['Test_ai_demo_from_shortcut_sft_ios::test_003'\]\)\n    def test_005/);   // test_004 is a Check: no link
  const r = checkIosPomTests(py, SHAPES_FLOW, '_sft_ios');
  assert.deepEqual(r.errors, []); assert.equal(r.empty, 5);
  assert.ok(checkIosPomTests(py.replace('test_005', 'test_006'), SHAPES_FLOW, '_sft_ios').errors.length);
  assert.ok(checkIosPomTests(py, SHAPES_FLOW, '').errors.some(e => e.includes('is missing')));
});

test('iOS locators are held to what was seen; Android helpers are refused', () => {
  const file = (text: string) => [{ path: 't.py', text }], known = new Set(['shortcutDemo.UILabel.title', 'settings.UIButton.backButton']);
  assert.deepEqual(iosNamesIn(`x = ios_predicate_('name == "a.b" OR name CONTAINS "UIButton.back"')\ny = aid_('Done')`), { whole: ['a.b', 'Done'], part: ['UIButton.back'] });
  assert.deepEqual(checkIosPomCode(file(`a = ios_predicate_('name == "shortcutDemo.UILabel.title" OR name CONTAINS "UIButton.back"')`), known), { errors: [], warnings: [] });
  assert.equal(checkIosPomCode(file(`a = ios_predicate_('name == "made.up"')`), known).warnings.length, 1);
  assert.equal(checkIosPomCode(file(`a = id_('btn_ok')`), known).errors.length, 1);
  assert.equal(iosPredicateOf({ name: '0x1234', label: 'Next' }), `ios_predicate_('label == "Next"')`);
  assert.equal(predicateLine(`id btnNext  ⇒ AppiumBy.ACCESSIBILITY_ID, 'btnNext'`), `id btnNext  ⇒ ios_predicate_('name == "btnNext"')`);
});

const SIBLING = ['import allure', 'from pages.locator import locator as L', '', '@allure.suite("SFT Scenario GAI")', '@allure.sub_suite("G01_01_08")', '@allure.feature("AI Hairstyle")', 'class Test_SFT_Scenario_G01_01_08:',
  '    @pytest.fixture(scope="class", autouse=True)', '    @classmethod', '    def initial(cls):', '        cls.driver = None', '        yield', '', '    # -----------------  Test Scenario 1: Template  ----------------- #', '',
  '    @allure.story("Enter Feature")', '    def test_G01_01_08_show_intro_page(self):', '        pass', ''].join('\r\n');

test('a scenario file is one method per check, under a head copied from a sibling', () => {
  const m = scenarioMethods(SHAPES_FLOW);
  assert.deepEqual(m.errors, []);
  assert.deepEqual(m.methods.map(x => [x.name, x.actions.length, x.verify]), [
    ['test_G09_01_01_ai_demo_from_shortcut_enter_launcher', 1, 'Enter launcher'],
    ['test_G09_01_01_ai_demo_from_shortcut_intro_page_displays', 2, 'Intro page displays'],
    ['test_G09_01_01_ai_demo_from_shortcut_price', 0, 'Check the price → Show "5"'],
    ['test_G09_01_01_ai_demo_from_shortcut_back_to_launcher', 1, 'Back to launcher']]);
  const head = scenarioHead(SIBLING, SHAPES_FLOW, 'Test_SFT_Scenario_{id}')!;
  assert.match(head, /@allure\.sub_suite\("G09_01_01"\)\n@allure\.feature\("AI Demo"\)\nclass Test_SFT_Scenario_G09_01_01:/);
  assert.ok(head.endsWith('        yield') && !head.includes('Test Scenario 1'));
  const py = renderScenarioTest(SHAPES_FLOW, head, '\r\n');
  assert.ok(py.includes('\r\n') && !/[^\r]\n/.test(py));
  const r = checkScenarioTests(py, SHAPES_FLOW, 'Test_SFT_Scenario_{id}');
  assert.deepEqual(r.errors, []); assert.equal(r.empty, 4); assert.equal(r.steps, 4);
  const filled = py.replace('            # [Verify] Enter launcher\r\n            result = None  # TODO: implement', '            # [Verify] Enter launcher (the home button shows)\r\n            result = self.main.is_exist(L.main.main_ui.home)');
  assert.equal(checkScenarioTests(filled, SHAPES_FLOW, 'Test_SFT_Scenario_{id}').empty, 3);
  assert.ok(checkScenarioTests(py.replace('  # AI Generated', ''), SHAPES_FLOW, 'Test_SFT_Scenario_{id}').errors.some(e => e.includes('AI Generated')));
  assert.ok(checkScenarioTests(py.replace('# [Action] Tap "AI photos"', '# [Action] Tap "AI videos"'), SHAPES_FLOW, 'Test_SFT_Scenario_{id}').errors.some(e => e.includes('[Action]')));
});

test('a scenario flow that cannot become methods says why', () => {
  const twice = { ...SHAPES_FLOW, classes: [{ title: 'A', steps: [{ action: 'Launch AP', expect: 'Enter launcher' }, { action: 'Tap back', expect: 'Enter launcher' }, { action: 'Tap x' }] }] };
  const e = scenarioMethods(twice).errors;
  assert.ok(e.some(x => x.includes('both become')) && e.some(x => x.includes('no expected result')));
  assert.ok(scenarioMethods({ ...SHAPES_FLOW, scenario: undefined }).errors.some(x => x.includes('scenario.id')));
});

test('scenario locators: new ones in their own file, L names defined somewhere', () => {
  const loc = renderScenarioLocators(SHAPES_FLOW, [{ id: 'generateBtn', note: "TextView, 'Generate'" }]);
  assert.match(loc, /^class AiDemo:\n    generate_btn = id\('generateBtn'\)  # TextView, 'Generate'$/m);
  assert.deepEqual(locatorNamesIn(loc), ['generate_btn']);
  const files = [{ path: 'x/pages/locator/_new_ai_demo.py', text: loc }, { path: 'x/SFT/test.py', text: 'self.edit.click(L.edit.ai_demo.generate_btn)\nself.edit.click(L.main.main_ui.home)\nself.edit.click(L.edit.ai_demo.nope)' }];
  assert.equal(checkScenarioCode(files, new Set(['generateBtn']), new Set(['home'])).errors.length, 1);
  assert.equal(checkScenarioCode(files, new Set(), null).warnings.length, 2);   // the id nothing showed, and L names not checked
});
