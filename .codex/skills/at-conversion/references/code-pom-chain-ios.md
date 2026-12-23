# Writing the AT code: iOS (Page Object + chained classes)

For an iOS table of a product whose iOS AT suite is of the `pom-chain` framework (`product.json` ›
`at.ios[].framework`): Appium XCUITest + pytest, Page Object + Flow, one chained test class per checklist section.
An iOS suite of the `recorder` framework is written from `code-ios.md` instead. Which repo it is for a product, its
phone, its album and which of its tests walks which feature: the product's profile
(`library/<product>/profile/at-conversion.ios.md`). What follows is how such a suite's tests are written, read from
one on 2026-12-15 (its `README.md`, `docs/`, `conftest.py`, `src/` and its SFT tests). When the checkout is on this
computer, its own files win over this snapshot: read `src/pages/base_page.py`, `src/core/ios_locators.py`,
`src/core/locator_type.py` and the feature's nearest existing test there before using a method or a locator.

## What `at.ts` does for this shape

All with `--platform ios`:

1. `at.ts <feature> code` writes `at/code/<suite folder>/test_<feature>_ios.py` (the suite folder: `product.json` ›
   `at.ios[0].tests`): the module docstring, the fixed imports, **every element name the run recorded for the
   chosen cases** as a predicate constant, `_check`, the base class with `_setup`, `_relaunch` and `_go_home`, and
   one chained class per section with empty methods. It also writes `at/steps.md`: per step, its cases' recorded
   presses with the predicate each gives. An existing file is kept; `--force` resets it.
2. Fill every body, group the constants per screen, and remove the ones no step uses.
3. `at.ts <feature> check [--at-repo <AT checkout>]` until it prints 「No errors」: classes (with the product's class
   suffix), numbering, the dependency chain with `Check …` steps as no links, docstrings; every element name in a
   locator seen in a run (or, with `--at-repo`, in the checkout's `src/core/` and `tests/`: a name the suite itself
   uses counts as seen); no Android locator helper; every media name in the phone's album; the Python parses.
   **Pass `--at-repo` whenever the checkout is on this computer**, or every locator taken from the suite's own test
   is warned about.
4. `at.ts <feature> export <AT checkout>` on the user's word (*Hand-over*, below).

## Layout

```
tests/<suite folder>/test_<NN>_<feature>_ios.py   one file per feature; the suite folder and the next number: the profile
src/pages/<name>_page.py                           page objects (BasePage and the shared screens)
src/flows/<name>_flow.py                           routines several tests share across pages (BaseFlow, declared PAGES)
src/core/ios_locators.py                           locators several tests share
src/core/locator_type.py                           the locator helpers
src/core/file_names.py                             the album's file names
```

A converted feature is **one test file**, as the suite's own feature tests are:

```python
"""
iOS <Feature> SFT for <product>.  Converted from the spec agent v2 table v<N> (run <run>, build <build>).

Needs on the phone: <signed in, tier, credits, album files, switches>.
Differences from the checklist: <each `# TODO` and adaptation, one line each>.
"""
from time import sleep

import pytest

from src.core.file_names import *
from src.core.locator_type import ios_predicate_, ios_class_chain_
from src.core.ios_locators import album_indicator, btn_back, btn_next
from src.pages.base_page import BasePage
from src.pages.home_page import HomePage
from src.pages.media_picker_page import MediaPickerPage

# --- <screen> ---------------------------------------------------------------
entry_feature = ios_predicate_('name == "<cell id>" AND label == "<Feature>"')   # seen: <run or existing test>
...


def _check(base, locator, desc, timeout=5):
    """Presence check for a `Check …` row: a miss is a failure."""
    assert base.is_exist(locator, timeout=timeout), f'Check FAILED: {desc} not shown'


class _FeatureBase:
    """The fixture and the step helpers every section shares."""

    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.media = MediaPickerPage(driver)

    def _relaunch(self):
        self.base.terminate_app()
        self.base.activate_app()
        self.home.dismiss_dialogs()
        assert self.home.is_on_home_page(), 'Launcher Home page not displayed'


class Test_<section>_sft_ios(_FeatureBase):
    """<Section title> (iOS SFT). <N> steps. Cases: TC-001, TC-010"""

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        self._relaunch()

    @pytest.mark.dependency(depends=['Test_<section>_sft_ios::test_001'])
    def test_002(self):
        """Tap shortcut '<Feature>' → Enter Demo page"""
        ...
```

- **Locators are module-level constants at the top of the test file**, grouped per screen with a comment, each
  saying where it was seen. A locator several features share is imported from `src/core/ios_locators.py`; a
  conversion adds none there and edits no page or flow (the suite's owner moves a locator when a second test needs
  it). The suite's own `image_to_video_page.py` shows the other shape, a feature page object: use it only when the
  profile says the feature has one.
- **One `Test_<section>_sft_ios` class per checklist section**, all inheriting the file's `_<Feature>Base`; methods
  are `test_001`, `test_002`… (number only), each a step of the checklist with the step's line as its docstring.
  Never change a class name, a method name, a dependency decorator or a docstring by hand: they are the checklist.
- **The chain links only actions (user, 2026-12-07).** `test_001` has a bare `@pytest.mark.dependency()`; every
  later method depends on the last step before it that acted, so a `Check …` step is no link and a failed check
  skips nothing. (The suite's own files chain every step to the one before; a converted file follows the user's
  rule.) A `Check …` body never taps, types or navigates. `--class-failfast` is the suite's own switch and is not
  relied on.
- The fixture relaunches the app before every class (`launch_app`, class scope) but runs no onboarding on iOS: the
  first step of every section recovers the Launcher itself (`_relaunch`, above).
- Shared walks are private methods of the base class (`_enter_feature`, `_select_photo`, `_go_home`), small
  module-level functions for a repeated assertion (`_check`); no helper is imported from another test file.
- Quoting: docstrings `"""…"""` with UI names in single quotes; a predicate is a single-quoted Python string with
  double quotes inside (`'name == "…"'`).

## Locators

Helpers (`src/core/locator_type.py`): `ios_predicate_('name == "x" AND label == "y"')` (the suite's default, about
nine in ten of its locators), `ios_class_chain_('**/XCUIElementTypeCell[`name CONTAINS "…"`][1]')` for the Nth item
or a scoped search, `aid_('name')` for a bare accessibility id, `ios_contains_ignore_case_('text')` for a label that
varies in case, `xpath_('…')` as the last resort (slow on iOS). `id_`, `text_`, `contains_` are Android-only.

**Where a locator may come from**, in this order; never from a guess:

1. **The product's existing test of the same feature** in the checkout (the profile's table says which file): its
   module-level locators have run on the AT phone, with comments saying what each is and when it was verified.
2. **`src/core/ios_locators.py`** for the shared screens (back, home, the media room, the album chip, Next).
3. **What the table's run recorded**: `material.md` gives the element under each press (`taps.jsonl`: type, `name`,
   label, value). An element's `name` becomes `ios_predicate_('name == "<name>"')`; add `AND label == "<text>"`
   when several elements share the name (a list's cells, a dialog's two buttons).
4. **A saved page source** of a run (`screenshots/design/*.xml`): every element's `name` and label.

- **Names are structural**: `<viewController>.<Class>.<property>` (`shortcutDemo.UILabel.title`,
  `mediaItemContainer.UIButton.add`). Match the whole name with `==`; `CONTAINS` only for a family the suite already
  matches that way, since a short fragment also matches look-alike elements on other screens.
- **Several builds, one locator**: where the suite's locator ORs an old and a new name, keep both; where a run saw a
  name the existing test does not have, add it with `OR`, commented with the build.
- **Presence is not visibility.** A covered screen stays in the tree with `visible == false`, and a click on it is a
  silent no-op: check `el.get_attribute('visible') == 'true'` (or put `visible == 1` in the predicate) before
  acting on an element a dialog or a pushed page may be covering, and answer 「am I on X」 by X's own element being
  visible, not merely found.
- **An item in a list**: by its own name or label, never by position. A media cell is found by its file name (the
  media room's cells carry it; the profile gives the pattern and the switch that turns file names on).
- Coordinates: none. A positional gesture uses ratios of the element's or window's size (`BasePage.swipe_up`,
  `tap_center`), or `mobile:` gestures on an element's `rect`.

A step with no locator from any source gets `# TODO: locator not recorded (<what is pressed>)` followed by
`pytest.fail('locator not recorded')`, never an invented name.

## BasePage and the shared pages (snapshot, 2026-12-15)

`find(locator, timeout=5, retries=1)` (None when absent), `finds(locator, timeout=5)`, `wait_visible(target,
timeout=10)`, `wait_clickable`, `wait_gone(target, timeout=120)`, `is_exist(target, timeout=2)`, `click(target,
timeout=2, retries=1)` (True when the tap landed), `swipe_up / swipe_down / swipe_left / swipe_right(target=None,
times=1, ratio=…)`, `scroll_to_top()`, `swipe_to_click(locator, max_swipes=8)`, `scroll_into_view(locator)`,
`drag_slider_to_percent(target, percent)`, `drag_slider_to_min / max`, `tap_center()`, `long_press_center()`,
`go_back()`, `navigate_to_home(timeout=5, max_attempts=8)` (leaves any screen, answering the 「leave?」 dialog),
`open_ai_tools()`, `open_my_artwork()`, `confirm_generation()`, `wait_for_task_complete(view_locator,
time_remaining_locator=None, max_wait=300, interval=10)`, `hide_keyboard()`, `activate_app()`, `terminate_app()`,
`ensure_app_foreground()`, `grant_system_permission_alert()`, `handle_alert(accept=True)`, `shot(name)`.
Pictures: `capture_view(target)` gives a 「before」 path, then `assert_view_changed(target, before, desc)` or
`assert_view_unchanged(target, before, desc)` (SSIM on the element's pixels).

Pages: `HomePage` (`is_on_home_page()`, `dismiss_dialogs()`, `new_project()`, `find_shortcut(name)`,
`tap_shortcut(locator, name)`, `navigate_to_menu()`), `MediaPickerPage` (`switch_to_photo_mode()`,
`switch_to_video_mode()`, `current_album()`, `select_album(name)`, `select_file_name(name)`,
`select_first_media()`, `confirm_selection()`, `cancel_and_go_back()`), `TimelinePage` (`is_on_timeline_page()`,
`select_master_clip()`, `open_tool_menu_item(label)`, `go_back_to_home()`), `MyArtworkPage` (`open()`,
`section_titles()`, `clear_all()`), `CreditsPage` (`get_credit_count()`), `LaunchPage` (first-launch dialogs),
`SettingsPage`, `MenuPage`. Flow: `MediaPickerFlow` (`new_project_with_photo(folder, name)`,
`new_project_with_video(folder, name)`, `open_clip_tool(submenu, label)`). `LaunchFlow` is Android-only.

## Bodies

One step, one body: do the action, then assert the expected result with a message that says what was seen.

- **Wait, do not sleep** for anything longer than a settle: `wait_visible`, `wait_gone`, `is_exist(…, timeout=…)`,
  `wait_for_task_complete` for a generation, with about twice what the run's wait took. The suite's own tests use
  `sleep(1)`–`sleep(3)` after a tap that animates; that much is fine.
- **Every tap is asserted**: `assert self.base.click(x, timeout=10), 'Failed to tap …'`. `click` returns False
  rather than raising.
- **No state taken for granted.** The app remembers the last album, the last tab and 「Don't show again」: read the
  state and act on it. A step that may or may not meet a first-use screen (a demo page, a hint) closes it when it
  is up, commented so; never where a step checks that the screen does not show.
- **No `pytest.skip` inside a chain**, and never a soft check for a row the spec states: a soft (logged, not
  failed) check is only for text that truly varies by build or locale, and the docstring says so.
- **Test files come only from the AT phone's album** (the profile lists them; `src/core/file_names.py` names them):
  pick by file name, say in the module docstring which album file stands in for which fixture of the run, and name
  a missing one `# TODO: add <file> to the AT material`. Never push a file from a test.
- **Account, tier and credits**: say in the module docstring what the class needs. Never type an account, a
  password or a sandbox purchase secret in a test; a purchase sheet is checked and closed.
- **A case that failed in the run** (always included): assert what the spec expects, with the reason above the
  assertion: `# Fails on <build>: <eBug code>, title reads '…'`. A known-failing check in the middle of a walk keeps
  what it saw on the class (`type(self).toast = …`; `self` is new for every method) and asserts it in the section's
  last step, as the checklist puts it.
- **One generation**: the generating button is tapped once per conversion; cases walked 「to the tap」 assert the
  settings, the price and that the button is enabled.
- **Another app on purpose** (the system photo picker, the store sheet): mark the method
  `@pytest.mark.allow_foreign_app`, or the fixture brings the app under test back to the front before it.
- **Where the app and the checklist differ in something that is not a bug**: keep the docstring, implement what
  the app does, add `# TODO:` saying the difference, and list it in the module docstring.

## Before `check`

Read each class top to bottom as the phone would run it: does every body leave the app on the screen the next
docstring starts from? Is each assertion about the step's own expected result? `check` does not read that, nor
whether a name it has seen is the right element for the step.

## Hand-over, and what the suite's owner does

`at.ts <feature> export <AT checkout> --platform ios` (only on the user's word) copies the file into the suite
folder under the suite's next number (`test_<NN>_<feature>_ios.py`, below the suite's teardown file), and commits
nothing. A file of the feature that is already there with other content may be the owner's own test: export
refuses, and the new classes are merged into it by hand (`--overwrite` only when the user said to replace it).
There the owner runs it on the AT phone (the run line is in the profile), and the
suite's case registry dates the new cases by itself at the next run. A converted test **has not been run** until
then; say so.
