# Writing the AT code: Android (Page Object + chained classes)

For Android tables of a product whose Android AT suite is of the `pom-chain` framework (`product.json` ›
`at.android[].framework`); a `scenario` suite is written from `code-scenario-android.md`, an iOS table from the iOS
files. The target is the Android AT repo `rdqe-android-autotest-pdrm` (Appium + pytest, Page Object + Flow). What follows
is how its tests are written, read from the repo on 2026-12-01. When the checkout is on this computer, its own files
win over this snapshot: read `src/pages/base_page.py`, the default pages and `src/flows/` there before using a method.

## Layout and the rules `check` enforces

```
tests/<feature>/test_<feature>.py     one file per feature; one Test_<title> class per checklist class
src/pages/<feature>_page.py           the feature's page object (inherits BasePage)
src/flows/<name>_flow.py              only for a routine several tests share across pages
```

- The test file is the skeleton `at.ts code` wrote plus bodies. Never change a class name, a method name (number
  only: `test_005`, never `test_005_tap_x`), a dependency decorator or a docstring by hand: they are the checklist.
  To change one, change `flow.json`, render, and move the bodies.
- `test_001` has a bare `@pytest.mark.dependency()`; every later method depends on the **last step before it that
  acted**: a `Check …` step only reads the screen, so it is no link of the chain (user, 2026-12-07). A failed check
  then skips nothing; a failed or skipped action skips every later step, since the walk cannot go on from the wrong
  screen. So a `Check …` body never taps, types or navigates (do that in the step before it), and **no `pytest.skip`
  inside a chain**; read the state and assert against it. `at.ts code` writes the decorators and `check` holds them.
- Quoting: docstrings `"""…"""` with UI names in single quotes (the skeleton turns the sheet's double quotes into
  single ones); every other string in single quotes where it has no apostrophe.
- **A page never imports another page**, only `BasePage` (not even inside a method). Cross-page work is done in the
  test, or in a flow. When a page needs to know about another screen, it checks that screen's resource-id itself in
  a small private helper with a comment saying why.
- Tests may use as many pages as they need; the skeleton's `_setup` fixture creates them. Add a page to `flow.json`
  › `pages` rather than editing the imports.
- No helper functions in the test file beyond small private methods of the class (as `test_sticker.py` does for a
  repeated assertion); reusable behaviour belongs to the page that owns the screen.

## Locators

Helpers (`src/core/locator_type.py`): `id_('btn_ok')` (resource-id, package added from the environment),
`aid_('Back')` (content-desc), `text_('Try It Now')` (exact text), `contains_('up to')`, `text_wrapped_('Image to
Video')` (labels that carry a line break), `text_any_('Split')` (matches registered translations), `xpath_('…')`.

- **Only locators a run recorded.** `steps.md` gives one per press (`⇒ id_('tv_try_it_now')`). Prefer the
  resource-id; content-desc next; text only for Compose screens with no ids or for a label that is itself the thing
  under test. `check` warns for every `id_()` that no run record shows.
- The page object's docstring says where the locators were seen: run, build, phone (the generated start has it).
- **`of N, index i`** in `steps.md` means several elements share the id (a list). Never rely on the first match:
  scope it (`xpath_('//*[@resource-id="…:id/list"]//*[@text="1080p"]')`) or pick by the recorded text or label.
- An overlay's page source still holds the page under it: an "am I on X" check confirms the overlay's own element
  is gone, not only that X's element exists.
- **A press the run made by position** (`tap X Y` that hit a `card_view` in a list) gives the element's id, not which
  item it was. Pick the item by its own recorded text, else by geometry in Python (the tile below a title: compare
  `rect`s), never an invented XPath axis: UiAutomator2's XPath engine crashes on `(…)/following::…`
  (ClassCastException in FollowingAxis). An id recorded on another screen (a launcher tile's `tv_name`) is not the
  locator of a look-alike element elsewhere (an AI Magic card's title): take the id the run saw on that screen.
- `waitfor` / `expect` lines in `steps.md` show the element the run waited for or checked: use it for the wait and
  the assertion of that step.
- Coordinates: none. A press recorded as 「coordinates only」 has no locator yet (SKILL.md, *Steps with no recorded
  element*). Gestures that are positional by nature (a drag on the preview, a timeline scroll) use ratios of the
  element's or window's size, as `BasePage.swipe_up` and `TimelinePage.tap_screen(x_ratio, y_ratio)` do.

## Bodies

One step, one body: do the action, then assert the expected result, with a message that says what was seen.

```python
    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher::test_001'])
    def test_002(self):
        """Tap shortcut 'Video Enhance' → Demo page title is 'AI Video Enhance'"""
        assert self.home.find_shortcut('Video Enhance'), "Shortcut 'Video Enhance' not found on the launcher"
        assert self.video_enhance.open_from_shortcut(), 'Demo page not opened'
        title = self.base.find(self.video_enhance.TV_TITLE).text
        assert title == 'AI Video Enhance', f"Demo page title is '{title}'"
```

- The fixed opening steps are written as the repo writes them:
  `assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'`;
  `assert self.home.new_project()` then `assert self.media.is_on_media_picker()`;
  `self.media.switch_to_video_mode(); self.media.select_album(test_folder); assert self.media.select_media(0)`;
  `assert self.media.confirm_selection()` then `assert self.timeline.is_on_timeline_page(timeout=30)`.
- **One assertion per expected result**, each with a message reporting the actual value.
- **Wait, do not sleep.** `wait_visible`, `wait_gone(target, timeout)`, `is_exist(target, timeout=…)`. The run's
  `waitfor … --timeout` and the seconds between recorded actions say how long the app took; give the wait about
  twice that. `check` warns on `time.sleep` of 5 s or more.
- **Lists redraw** after a preview, favourite or filter: wrap find-then-act in a retry that catches
  `StaleElementReferenceException`. `swipe_up()` flings past rows; count or search a list with a shorter swipe.
- **No state taken for granted.** The app remembers sort order, last tab, 「Don't show again」: read the state and
  act on it, or start the class with `@pytest.mark.reset_app` (clears app data before the class; then the launch
  flow's onboarding runs again). `@pytest.mark.relaunch_if_prev_failed` relaunches before a step when the previous
  one failed; use it only on a step that starts from the Launcher.
- **The AT phones are not the run phone.** They carry the album's files (a 4K first video: 「Converting for Better
  Performance」 before the timeline) and may never have passed a first-use screen the run phone passed (an intro, an
  advice sheet, a coach mark). Where the module's 「Needs on the phone」 asks the screen passed, the step that first
  meets it closes it when it is up (`if is_exist(…): click(…)`, the texts from an AT screenshot or page source,
  commented so); never where a step checks that the screen does not show.
- **Never confirm a destructive system dialog** from a script (MediaStore 「Allow … to delete N files?」): detect it
  and fail the step.
- **Test files come only from the AT material album** (user, 2026-12-04). The AT phones carry the team's album of
  fixed files, the source every AT test uses; the product names it, its link and its file list in `product.json` ›
  `at.material` (each video's length, frame rate and pixel size too), and `material.md` / `steps.md` end with that list
  by kind (*Test material*). The repo names the files
  in `src/core/file_names.py` (`test_folder`, `video_9_16`, `video_16_9`, `video_mp4`, `video_speech`, `video_noise`,
  `photo_9_16`, `photo_jpg`, …): use those names where it has one, else the album file's own name. The spec agent
  v2's own fixture files (the run's pushed test videos) are **not** on the AT phones: for each case pick the album
  file that serves it (its ratio, length, frame rate, resolution, speech or noise), and say in the module docstring
  which file stands in for which fixture. A file stands in only when it has every property the fixture's steps
  check (a label, a default chip, a charge line); never change an expected value to fit an album file the run did
  not walk. Only a case no album file can serve (a 12:30 60 fps video) names the file
  it needs, on its own line marked `# TODO: add <file> to the AT material`, and under 「Needs on the phone」. `check`
  refuses any other media file name not in the album (`# not test material` on a line for a name the app writes,
  such as a saved file). Do not push files from the test. A file is picked by name with `select_file_name`: the
  launch flow (conftest `launch_app` › `onboarding_flow` › `enable_file_name`) turns 「Display file name in library」
  on for every class except one marked `skip_relaunch`, so a class that picks by name never takes that marker and
  the docstring does not list the switch as a phone need. When the list may be stale (the team added files), read
  the album's folder again in the browser pane and update `product.json`.
- **Account and tier**: say in the module docstring what the class needs (signed in, Free or Pro, credits). Use what
  `LaunchFlow` offers in the checkout (`login`, `handle_subscribe`); do not type credentials in a test.
- **A case that failed in the run** (always included, user 2026-12-03): assert what the spec expects, and put
  the reason above the assertion: `# Fails on 16.9.0 (2611251): <eBug code>, title reads 'Video Enhance'`.
  Do not weaken the assertion to what the app does today.
- **A known-failing check in the middle of a walk** (the save toast's wording, read at the moment of the tap): do the
  action in its step, keep what was seen on the test class (`type(self).save_toast = …`; a new page object is made
  for every method, so nothing survives on `self`), and assert it in the class's last step, whose checklist line
  says so (`Check the toast shown after saving → Toast read 'Saved to your device'`). The later steps then still run.
- **A grid of near-identical classes** (one per setting combination) may be produced by a one-off script that writes
  `flow.json` and the bodies; the script is scratch, `flow.json` and the test file are what is kept and checked.
- **One generation.** The test taps the generating button once for a task that completes; cases walked only to the
  row before it assert the settings, the price and that the button is enabled, and never tap it.
- **Where the app and the checklist differ in something that is not a bug** (a renamed button the table already
  questions): keep the docstring, implement what the app does, add `# TODO:` saying the difference, and list it in
  the module docstring.
- Every `# TODO` is reported in the hand-over; `check` counts them.

## The page object

- Class `<Feature>Page(BasePage)`, locators as class constants in groups with a comment per screen, then methods
  named for what the user does (`open_from_shortcut`, `tap_try_it_now`, `select_resolution('1080p')`,
  `is_on_demo_page`). Methods return `True` / `False` (or the value read) so tests can assert on them.
- Comments say what a locator is when its id does not (`SEARCH_CHECK = id_('searchCheck')  # the 'V' right of the
  search bar, closes the panel`). The repo's pages are commented in Traditional Chinese or English; either is fine,
  be consistent within the file.
- Remove the generated constants no method uses.

## BasePage (snapshot, 2026-12-01)

`find(locator, timeout=5, retries=1)`, `finds(locator, timeout=5)`, `wait_visible(target, timeout=10)`,
`wait_clickable(target, timeout=10)`, `wait_gone(target, timeout=120)`, `wait_element_stable(…)`,
`is_exist(target, timeout=2)`, `is_enable(target, timeout=2)`, `is_selected(target, timeout=2)`,
`click(target, timeout=2, retries=1)`, `press_back()`, `shot(name)`, `screenshot_element(target)`,
`capture_element_signature(target)`, `swipe_up(times=1, ratio=0.7, duration=300)`, `swipe_left(…)`,
`drag_slider_to_percent(target, percent)`, `drag_slider_to_min/max(target)`,
`swipe_element_to_element(from_el, to_el)`, `self.driver`, `self.logger`, `self.gestures`. A `target` is a locator
tuple or an element.

Default pages: `HomePage` (`is_on_home_page(close_inapp_noti=False)`, `is_on_launcher`, `new_project`,
`navigate_to_menu`, `navigate_to_ai_magic`, `navigate_to_projects`, `find_shortcut(name)`, `dismiss_dialogs`),
`MediaPickerPage` (`is_on_media_picker`, `switch_to_video_mode`, `switch_to_photo_tab`, `select_album(name)`,
`select_media(index)`, `select_file_name(name, scroll=True)`, `confirm_selection`, `click_back`,
`select_stock_tab`), `TimelinePage` (`is_on_timeline_page(timeout)`, `select_master_clip`, `find_toolbar(name)`,
`open_ai_magic_toolbar`, `click_play`, `get_playing_time`, `is_preview_playing`, `tap_screen(x_ratio, y_ratio)`,
`go_back_to_home`, `delete_clip`, `open_settings`). Flows: `TimelineFlow` (`add_single_video_to_timeline`,
`delete_project_and_return_home`), `MediaPickerFlow` (`new_project_with_video`, `new_project_with_photo`),
`LaunchFlow` (onboarding, `login`, `handle_subscribe`, `relaunch`). Picture comparison:
`src.core.compare.ImageComparator(before, after).changed_ratio()`.

## Before `check`

Read each class top to bottom as the phone would run it: does every body leave the app on the screen the next
docstring starts from? Is each assertion about the step's own expected result, not the next step's?
