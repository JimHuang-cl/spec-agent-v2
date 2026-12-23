# Writing the AT code: iOS (the recorder suite)

For an iOS table of a product whose iOS AT suite is of the `recorder` framework (`product.json` ›
`at.ios[].framework`); a `pom-chain` iOS suite is written from `code-pom-chain-ios.md`. The target is an iOS AT repo of the `recorder` framework: a recorder that drives a real iPhone through
WebDriverAgent and exports each recording as a ready-to-run pytest file (Appium XCUITest, ReportPortal). Which repo
it is for a product, its app id, phone and shared element ids: the product's profile
(`library/<product>/profile/at-conversion.ios.md`) and `product.json` › `at.ios`. What follows is how its tests are
written, read from such a repo on 2026-12-08 (its `.claude/commands/pytest.md`, `record.md`, `recorder-codegen.md`,
`pytest/conftest.py`, `pytest/driver/driver_actions.py`). When the checkout is on this computer, its own files win
over this snapshot: read `pytest.md` and `driver_actions.py` there before using a helper.

A converted test is written by hand in the shape the recorder generates, so it sits beside recorded tests and the
suite's own tools (its auto-healing, its known-issue list) treat it the same. It is not recorded here: this repo
has no recorder server. The suite's owner may re-record a step on a live phone from the checklist; the checklist's
rows are the 「ordered step list」 the recorder's own recording guide asks for.

## Layout and the rules `check` enforces

```
pytest/tests/test_<name>.py     one file per checklist section; exactly one test function, no class
pytest/driver/driver_actions.py the suite's helpers (DriverActions): never edited by a conversion
pytest/conftest.py              fixtures: driver, actions, the failure screenshot
```

No page object and no shared helper: **every case is self-contained** in its file (the suite's rule), so two
sections that open the same panel each hold those steps. `at.ts code --platform ios` writes one skeleton per section:

```python
import pytest
from appium.webdriver.common.appiumby import AppiumBy
from reportportal_client import step

from driver.driver_actions import DriverActions


@pytest.mark.name('<feature>_<NN>_<section>')
def test_<feature>_<NN>_<section>(actions: DriverActions):
    """<section title>

    Cases: TC-001, TC-010
    """
    with step("[Action] Tap 'Try now'"):
        pytest.fail('step not written')
    with step("[Verify] Enter the photo picker"):
        pytest.fail('step not written')
    with step("[Verify] Check the price → Show '5'"):
        pytest.fail('step not written')
```

- **Never change** the file name, the function name, the `@pytest.mark.name(...)` value or a top-level step label
  by hand: they are the checklist. To change one, change `flow.json`, render, run `code` (it keeps a file that
  exists) and move the bodies. `check` compares every top-level `with step(...)` label, in order.
- **The step blocks of a row.** A row with an action is `[Action] <action>` and, when it has an expected result,
  `[Verify] <expected result>`. A `Check …` row only reads the screen: one `[Verify] <row>` block. UI names are in
  single quotes inside the double-quoted label.
- **The only fixture is `actions: DriverActions`.** Never add `driver`, never call the driver in a test, never add
  the failure-screenshot fixture as a parameter (it is automatic).
- **Every `[Verify]` block has an explicit `assert`** (`check` refuses one without). Every public helper returns a
  truthy value on success and raises when its element is missing, so `assert actions.<helper>(...), '<what was
  seen>'` is always valid. `wait_until_not_show` never raises: its `assert` is the only thing that fails the step.
- An `[Action]` block calls the helper; asserting its result is allowed and is how the recorder's newer output
  reads (`assert actions.tap_by_locator(...)`).
- Steps may be nested (`with step('Sign in'):` holding `[Action]` blocks) for a group the checklist row implies;
  only the top-level labels are held to the checklist.
- Imports stay the fixed block; `from tests import testdata as TD` only for a value the suite already keeps there.
  Never write an account, a password or a token into a test.
- **One function runs to its first failure.** There is no dependency chain: a failed assert ends the section. So a
  check that is known to fail (a case that failed in the table's run) is asserted in the section's last blocks, as
  the checklist puts it (`references/checklist.md` rule 7), and what it needs is kept in a local variable at the
  moment it is seen (`toast = actions.get_text(...)`).
- The function ends with `assert True` at body level, as the recorder's generator writes it (the skeleton has it).
- A step label is a plain string. The suite has a few f-string labels; a converted test has none, since `check`
  compares labels as written.
- The recorder's own CLI (`python -m app.cli validate-steps` / `generate-test`) works on its recorded step JSON
  (coordinates, targets, pre-gesture screenshots), not on a checklist: a conversion does not go through it. It is
  the owner's tool when a step is re-recorded on the phone.
- `# TODO` lines are counted by `check` and listed in the hand-over.

## Locators

A locator is a pair: `AppiumBy.<STRATEGY>, '<value>'`. The suite's order of preference (its target selection
contract), which a conversion keeps:

1. **Accessibility id** (`AppiumBy.ACCESSIBILITY_ID`, the element's `name` attribute; never a raw `0x…` handle or a
   `/…` file path, which change between installs).
2. **An element-specific XPath** (`AppiumBy.XPATH`), structural and anchored to a stable named ancestor
   (`//XCUIElementTypeOther[@name="<ViewController>"]/…`), or on the element's label when it has no id.
3. **iOS class chain** (`AppiumBy.IOS_CLASS_CHAIN`) or predicate (`AppiumBy.IOS_PREDICATE`) when neither exists.
4. **Coordinates** (`tap_by_coordinates`, `drag_coordinates`) only as a last resort, with a comment saying why;
   `check` warns on each. A positional gesture uses percent offsets inside an element instead (below).

**Where a locator may come from**, in this order; never from a guess:

1. **The feature's AT reference**: the product's existing tests that already walk the feature
   (`node scripts/at-reference.ts <product>/<feature> ios`, SKILL.md › *The feature's reference*). A locator there
   has run on the AT phone, with its scroll container.
2. **What the table's run recorded**: `material.md` / `steps.md` give one per press (`⇒ AppiumBy.ACCESSIBILITY_ID,
   'btnNext'`), from `taps.jsonl` (the element under each press) and `activity.log` (`id NAME` presses).
3. **A saved page source** of a run (`screenshots/design/*.xml`): every element's `name`.
4. The product's locator catalogue (`library/<product>/profile/at/ios/locators.md`) for a shared screen.

`check` warns for every accessibility id that none of these shows. A step with no locator from any of them gets
`# TODO: locator not recorded (<what is pressed>)` and `pytest.fail('locator not recorded')`, never an invented id.

- **An indexed id** (`…Cell-6`, ending in `-<digits>`) is a position: the recorder marks it as one that may shift.
  Use it only where the row is about 「the Nth item」 or the item has no id of its own.
- **An id that equals the visible text** (`'Generate'`, `'Edit'`) changes with the language and may match several
  elements. Use it when the element has no other id, and scope it with its container.
- **A dropdown or album picker**: tap the opener, then the wanted item inside the opened list. Never use the label
  of the value now selected as the target; it differs from run to run.
- **An item in a list**: tap it by its own id, never by 「swipe to the next one」; list order changes.
- **`scroll_container`**: an element inside a scrolling list is tapped with the container's locator and size
  (`container_by=…, container_value=…, container_w=…, container_h=…`), so the helper looks globally, then inside the
  container, then scrolls the container until the element is at least half visible. Take the container from the
  reference; the sizes are the AT phone's points (the product's profile names the phone).

## Helpers (`DriverActions`, snapshot 2026-12-08)

Default wait 30 s (`verify_visible` 60 s, `verify_text` 5 s, the `is_…` / `try_tap` reads 3 s). `by, value` is the locator pair; `pct_x, pct_y` are 0–100 inside the element (50, 50 = centre).

| Use | Helper |
|---|---|
| Tap | `tap_by_locator(by, value, …container…)` · `tap_within_element(by, value, pct_x, pct_y, …container…)` (what the recorder generates) · `try_tap(by, value, timeout=3)` and `try_tap_any([(by, value), …])` for an element that may not be there |
| Other presses | `double_tap_within_element`, `five_tap_within_element` (debug entries), `long_press_within_element(by, value, pct_x, pct_y, duration=1.0)`, `two_finger_tap(element)` |
| Scroll | `scroll_until(scroll_by, scroll_value, target_by, target_value, direction='down', max_attempts=30)` returns the target and does **not** tap it (tap in the next line); `swipe_on_element(by, value, direction, velocity=500.0)` only where the row asks for a swipe |
| Drag | `drag_within_elements(from_by, from_value, from_pct_x, from_pct_y, to_by, to_value, to_pct_x, to_pct_y, duration=1.0)`; `paint_in_element(by, value, points_pct, duration_ms)` for a brush stroke; `pinch(element, scale)`, `rotate(element, rotation)` |
| Slider | `drag_within_elements` with the slider as source and target (never a tap or a swipe), or `set_slider_value(by, value, percent)` when the exact value matters; a readout is checked with `verify_text` (the suite allows a small numeric drift on the ids listed in its `config.TEXT_NUMERIC_TOLERANCE`) |
| Text | `type_text_by_locator(by, value, text, clear_first=True)`, `hide_keyboard()` |
| Read | `is_element_present(by, value, timeout=3)` (never raises), `is_element_enabled`, `is_element_highlighted`, `get_text(by, value)`, `get_element(by, value)` (None when absent) |
| Assert | `verify_visible(by, value, timeout=60)`, `verify_not_visible(by, value, timeout=5)`, `verify_text(by, value, expected, tolerance=None)` |
| Wait | `wait_for_visible`, `wait_for_invisible(by, value, timeout=30)`, `wait_until_not_show(by, value, appear_timeout=5, disappear_timeout=1200)` for something that appears then goes (a progress label): False when it never appeared and when it is still shown |
| Pictures | `capture_for_preview(name, 'before' \| 'after', by, value, expected_result='same' \| 'different', threshold=None)` around an action, then one `assert actions.run_screenshot_comparisons() is not False` in the section's last `[Verify]` block; `tap_then_capture_preview(…)` for capture, tap, wait, capture in one call; `capture_for_gt(name, by, value)` compares with a stored ground-truth image the suite must hold |
| App | `launch_app(bundle_id)`, `activate_app(bundle_id)`, `terminate_app(bundle_id)`, `background_app(seconds)`, `open_url(url)` |

Before turning an element into a point the helpers wait for its frame to stop moving, and after a tap or drag they
wait for the screen's structure to settle: no sleep is needed around an animation.

## Bodies

One block, one thing: the action, or the assertion of that row's expected result, with a message that says what
was seen.

```python
    with step("[Action] Tap 'Advanced'"):
        actions.tap_within_element(AppiumBy.ACCESSIBILITY_ID, 'Advanced', 50.0, 50.0)
    with step("[Verify] Info line reads 'Maximize detail and clarity with advanced AI.'"):
        assert actions.verify_text(AppiumBy.ACCESSIBILITY_ID, 'infoLabel', 'Maximize detail and clarity with advanced AI.') is not False, 'Advanced info line differs'
    with step("[Verify] Check the price → Show '5'"):
        price = actions.get_text(AppiumBy.ACCESSIBILITY_ID, '<the price label\'s recorded id>')
        assert price == '5', f"Price reads '{price}'"
```

- **The opening and closing steps** (launch, recover the Launcher, return to it at the end), the popups a launch
  may show, the tier switch and how a photo is picked are the product's: its profile gives the blocks. A section
  never assumes the fixture relaunched the app.
- **Wait, do not sleep**: `verify_visible` / `wait_for_invisible` with a timeout, `wait_until_not_show` for a
  generation (about twice what the run's `waitfor` took, the default 1200 s for a server task). `check` warns on
  `time.sleep` of 5 s or more.
- **A `Check …` block never taps, types or navigates.** It reads (`get_text`, `is_element_present`,
  `verify_visible`) and asserts.
- **No state taken for granted.** The app remembers the last album, the last tab, 「Don't show again」: read the
  state and act on it (`if actions.is_element_present(…): …`), and put a one-way step last.
- **First-use screens** (an intro dialog, a coach mark): the step that first meets one closes it when it is up
  (`try_tap`), commented so; never where a step checks that the screen does not show.
- **A picture check** (the preview changed, a mode is highlighted) is a before / after capture of the element, judged
  at the section's end; `expected_result='different'` for 「the effect is applied」, `'same'` for 「nothing changed」.
  A ground-truth comparison only when the suite's owner will keep the image.
- **Test photos and videos** are picked in the app's picker by accessibility id (the product's profile: which
  albums the AT phone has); a test never pushes a file. A case that needs a file the phone does not have names it:
  `# TODO: needs <file> on the AT phone`.
- **A case that failed in the run** (always included): assert what the spec expects, with the reason above the
  assertion: `# Fails on <build>: <eBug code>, title reads '…'`. Do not weaken the assertion.
- **One generation**: the generating button is tapped once per conversion; cases walked 「to the tap」 assert the
  settings, the price and that the button is enabled.
- **Nothing leaves the app** without the user's word: no feedback form, share or upload is submitted; such a
  section stops at the row before, and the hand-over says so.
- **Where the app and the checklist differ in something that is not a bug**: keep the label, implement what the app
  does, add `# TODO:` saying the difference.

## Export, and what the suite's owner does

`at.ts <feature> export <AT checkout> --platform ios` (only on the user's word) copies each section into
`pytest/tests/` under the suite's next sequence number (`test_<number>_<name>.py`, function and marker renamed with
it), never replaces a file that was there, and commits nothing. In the checkout, the owner's steps: run each new
file on the AT phone (`python3 -m pytest -q -p no:cacheprovider pytest/tests/<file>`), repair or re-record a step
that misses, and name a known failure in the file name with the suite's known-issue list refreshed. A converted
test **has not been run** until that happens; say so.

## Before `check`

Read each section top to bottom as the phone would run it: does every block leave the app on the screen the next
label starts from? Does the last block leave it where the next test starts? Is each assertion about its own
row's expected result?
