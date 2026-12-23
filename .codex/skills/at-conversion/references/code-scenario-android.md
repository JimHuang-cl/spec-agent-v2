# Writing the AT code: Android (the scenario suite)

For an Android table of a product whose Android AT suite is of the `scenario` framework (`product.json` ›
`at.android[].framework`): Appium UiAutomator2 + pytest + Allure, one scenario file per feature holding one class,
whose methods each do the actions up to one check. An Android suite of the `pom-chain` framework is written from
`code-android.md` instead. Which repo it is for a product, its suites, phone, albums and which scenario file walks
which feature: the product's profile (`library/<product>/profile/at-conversion.android.md`). What follows is how
such a suite's tests are written, read from one on 2026-12-15 (its own agent guides under `.claude/skills/`:
`sft-step-to-testcase`, `sft-testcase-implement`, `sft-test-refactor`, `sft-test-debug`; its `SFT/conftest.py`,
`pages/`, `pages/locator/` and its scenario files). When the checkout is on this computer, its own guides and files
win over this snapshot: read the two `sft-…` guides named first, the feature's locator class and the nearest
implemented scenario block there before writing.

## What `at.ts` does for this shape

1. **Say which scenario it is in `flow.json`**: `"scenario": { "id": "<ID>", "suite": "<suite id>", "sibling":
   "<file>" }`. `id` is the scenario's id in the repo (the profile says how ids run; a feature with a scenario file
   keeps that file's id); `suite` one of the product's suites (`product.json` › `at.android[0].suites[]`; the first
   when left out); `sibling` the file whose head is copied (left out: the suite's last file written from
   `[Action]` / `[Verify]` lines). A step may carry `"title"`: its method's `@allure.title` (below).
2. `at.ts <feature> code --at-repo <AT checkout>` writes, under `at/code/` laid out as in the repo:
   - the scenario file, `<suite>/SFT/test_<app>_SFT_Scenario_<ID>_<feature>.py`: **the head copied from the
     sibling** (imports, class decorators, the `initial` fixture; only the id, the feature and the class name are
     replaced), then one scenario block per section, one scaffold method per check
     (`result = None  # TODO: implement`), in the sibling's line endings;
   - `<suite>/pages/locator/_new_<feature>.py`: every resource-id the run recorded for the chosen cases, as the
     start of the new locators (*Locators*, below);
   - `at/steps.md`: per method, its `[Action]` / `[Verify]` lines and its cases' recorded presses.
   The first `code` needs the checkout (ask for its folder; never clone or pull it without the user's word); once
   the file exists it is kept (`--force` resets it, and needs the checkout again). `code` refuses a flow that
   cannot become methods and says which rows (*From the checklist to methods*).
3. Fill every body; keep in `_new_<feature>.py` only the locators a method uses, named and commented.
4. `at.ts <feature> check [--at-repo <AT checkout>]` until it prints 「No errors」: the class; one method per check
   in order with its name, its `@allure.story`, its `# [Action]` / `# [Verify]` lines, `# AI Generated`, the
   `try` / `except` frame and an assert; scaffolds still left; every `id('…')` seen in a run; with `--at-repo`,
   every `L.….<name>` defined in the checkout's `pages/locator/` or in `_new_<feature>.py`; every media name in
   the albums; the Python parses. **Pass `--at-repo` whenever the checkout is on this computer.**
5. `at.ts <feature> export <AT checkout>` on the user's word (*Hand-over*, below).

## Layout

```
<suite>/<framework folder>/SFT/test_<app>_SFT_Scenario_<ID>_<feature>.py   one file per feature, one class
<suite>/<framework folder>/SFT/conftest.py                                 report, package, album names, driver caps
<suite>/<framework folder>/pages/base_page.py, main_page.py, edit.py       page objects (from PageFactory)
<suite>/<framework folder>/pages/locator/main.py, edit.py, …               every locator, as nested classes
<suite>/<framework folder>/pages/locator/locator_type.py                   the locator helpers
```

The repo may hold more than one suite of this layout (the profile says which one a feature belongs to). A feature
that already has a scenario file gets a **new scenario block in that file**; a feature with none gets a new file
with the next scenario id of its group (the profile). The file is a copy of its nearest sibling's head: the same
imports, the same class decorators and the same `initial` class fixture, which creates the driver, starts the app
and makes `cls.main` and `cls.edit` (page objects). Never rewrite that fixture.

```python
@allure.suite("<suite name>")
@allure.sub_suite("<ID>")
@allure.feature("<Feature>")
class Test_SFT_Scenario_<ID>:
    @pytest.fixture(scope="class", autouse=True)
    @classmethod
    def initial(cls):
        ...   # as the sibling file has it

    # -----------------  Test Scenario 1: <section title>  ----------------- #

    # @pytest.mark.skip
    @allure.story("<Section>")
    @allure.title("Show Intro Page")
    @report.exception_screenshot
    def test_<ID>_<section>_show_intro_page(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Action] Tap "AI photos"
            # [Action] Tap "<Feature>"
            # [Verify] Intro page displays
            self.main.enter_ai_photos(L.main.main_ui.ai_magic.<feature>)
            result = self.edit.check_text_match(L.edit.<feature>.try_title, '<Feature>')
            assert result, "Intro page does not display"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise
```

## From the checklist to methods

The suite's own unit is a flat list of `[Action]` / `[Verify]` lines; **one method is every `[Action]` since the
previous `[Verify]`, plus that one `[Verify]`**. The checklist gives exactly that list (`checklist-android.md` ›
*A scenario suite*): a row's action is an `[Action]` line and its expected result the `[Verify]` line; a `Check …`
row is a `[Verify]` line with no action of its own.

- **A checklist section is a scenario block**: a `# ----- Test Scenario N: <section title> -----` comment, then its
  methods in the checklist's order. Methods run in file order and share the app's state; there is no dependency
  marker, so a failed method does not skip the next one. Never reorder methods.
- `@allure.story` is the **section name, the same for every method of the block**; never the check's text.
- `@allure.title` is a short Title Case label of the check (2–4 words: `Select Tab`, `Info Button`, `Generate`,
  `Wait for Generation Finish`). **`code` takes it from the step's `"title"` in `flow.json`**, else from the first
  four words of the check, which is rarely a good label: give every step that ends a method a title before `code`.
  Two checks of one section may not share a title (`code` refuses; add a qualifier from the step: `Thinking UI
  (Suggest)` / `Thinking UI (Generate)`). Checks of the same kind take the same title as the sibling block's, so
  blocks line up. A title changed later changes the method's name: change `flow.json`, run `code --force` on a
  copy or rename the method to what `check` asks.
- The method name is `test_<ID>_<section slug>_<title slug>` (the prefix the file already uses: `test_` or
  `test_sce_`; the title lowercased, spaces to `_`, punctuation dropped), **no sequence number**. Python silently
  drops the first of two methods with one name: `python -m pytest <file> --collect-only -q` in the checkout shows it.
- The `# [Action]` / `# [Verify]` comments stay verbatim above the code, UI names in double quotes as the checklist
  sheet writes them. The cases a method checks go on one more comment line: `# Cases: TC-001, TC-010`.
- `# @pytest.mark.skip` stays commented out above every method; `@report.exception_screenshot` and the
  `try` / `except … logger(…) … raise` frame are kept exactly.
- The assert message prints only on failure, so it says the check did **not** hold: the negated check (`Intro page
  displays` → `"Intro page does not display"`; `Go to artwork` → `"Did not go to artwork"`). The scaffold's
  `"<Section> - <Title> Fail"` is the suite's other accepted form; replace it where the negation reads better.
- **Every method a conversion writes carries `  # AI Generated`** after its `def` line (the suite's rule, so its
  owner can find and re-verify them); never add it to, or remove it from, a method that was there.
- The suite's older scenario files number each case with a UUID (`_start('<UUID>')` … `_end('<UUID>', result)`,
  `@allure.title("… [UUID: …]")`). The UUIDs are the owner's: a converted method has none, in the newer shape above.
- These files have Windows line endings: edit in place, never rewrite a whole file through a script.

## Locators

Every locator lives in `pages/locator/<main|edit|camera|system>.py`, as a class per screen or feature with nested
classes, and is used as `L.<file>.<class>.<name>` (`L.edit.ai_hairstyle.male_tab`, `L.main.main_ui.ai_magic.…`).
Helpers (`locator_type.py`): `id('x')` (resource-id, the package added), `xpath('…')`, `find_string('Text')`
(contains-text), `aid('desc')` (content-desc), `class_name('android.widget.Toast')`.

**Where a locator may come from**, in this order; never from a guess (the suite's first rule):

1. **The feature's own locator class** in the checkout, and the scenario file that already walks the feature (the
   profile's table): its entry, its intro dialogs, its waits. A comment after a locator usually gives the text shown.
2. **A sibling feature with the same flow** (reference photo + prompt, generate → artwork → processing): the suite
   reuses UI patterns heavily; copy the idiom, not the other feature's ids.
3. **What the table's run recorded**: `material.md` gives one per press (`⇒ id_('tv_title')`: the same resource-id,
   written here `id('tv_title')`), and `waitfor` / `expect` lines give the element a check should read.
4. **A saved page source** of a run (`screenshots/design/*.xml`, `design/captures/*.xml`).

- **New locators go in `pages/locator/_new_<feature>.py`** of the conversion's `code/`: one class named after the
  feature, each locator with a trailing `# <text shown>` comment. The suite's owner merges them into the feature's
  class in `edit.py` or `main.py`; a test uses them as they will be after that
  (`L.edit.<feature class>.<name>`), and `check` accepts a name the file defines. They are listed at hand-over,
  each with what it is for. A conversion never edits the repo's own locator files.
- Prefer `id()`. Use `xpath()` to scope inside a container or to match a text; a toast is
  `//android.widget.Toast[@text="…"]`.
- **The Nth item of a grid** is an indexed XPath over the **list's own item-container id**, never over a leaf id
  other screens reuse: `(//X)[n]` counts every match on screen, so a shared leaf id points at another screen's
  element during a transition and reads as flakiness. A container-scoped index also waits for the real list.
- Coordinates: none. A press the run made by position has no locator yet (SKILL.md, *Steps with no recorded
  element*).

A step with no locator from any source gets `# TODO: locator not recorded (<what is pressed>)` and
`result = None  # TODO: implement`, never an invented id.

## Building blocks (`base_page`, reached through `self.main` / `self.edit`; snapshot 2026-12-15)

| Need | Call |
|---|---|
| Enter a feature from the Launcher | `self.main.enter_ai_photos(L.main.main_ui.ai_magic.<feature>)`, `enter_ai_videos(…)`, `enter_edit_mode()`, `enter_mode(entry, verify=…)` |
| Album, then the Nth photo | `self.main.select_an_album(<name>)`, `self.main.select_a_photo_of_album(n, '<mode>')` |
| A tap that must land | `self.edit.click(<locator>)` |
| A tap on something that may not be there (a dialog) | `self.edit.exist_click(<locator>)` |
| Presence | `self.edit.is_exist(<locator>, timeout=3)` |
| Text | `self.edit.check_text_match(<locator>, '<exact text>')`, `get_text(<locator>)` |
| Selected / enabled | `self.edit.check_element_selected(<locator>)`, `check_element_enabled(<locator>)` |
| Something shown, then gone (processing, a generation) | `if self.edit.is_exist(<busy>): self.edit.is_not_exist(<busy>)` (`is_not_exist` waits up to 150 s by default); `wait_artwork_ready(timeout=420)`, `wait_video_ready(timeout=600)`, `wait_generate_processing()` |
| Picture changed | `CompareImage(before, after, 7).mix_compare('different', tr_number)` on `self.driver.save_pic(<locator>)` captures |
| Text entry, slider | `type_text(<locator>, text)`, `set_slider(<slider>, percentage)` |
| Back to the Launcher | `self.main.go_to_main_page()`; a method that starts a new walk begins with `self.driver.start_app(self.main.package_name)` |
| Tier and credits for a run | `self.main.enable_subscriber()` / `disable_subscriber()`, `enable_fake_credit_uuid()` (the app's debug switches; restore what a method changed) |

## Bodies

- **One `result_*` per assertion**, asserted after all are collected; the names follow the sibling block's.
- **`check_element_selected` reads once**: after a tap that selects a grid or list tile, `time.sleep(1)` before it
  (the tile's selected state lands a beat later; tabs do not need it). `is_exist` and `check_text_match` poll.
- **A method that may meet a leftover dialog** from the one before opens with `exist_click` on its dismiss button.
- **Never tap a 「Don't show again」 checkbox** unless the checklist row is that tap: the setting persists and
  changes every later run.
- **Albums**: the app's built-in sample album and the AT phone's material albums are different things with
  different photos; the profile names them. A wrong album gives the wrong photo (and a 「no face」 dialog on a
  portrait feature). Test photos come only from those albums; a case that needs another names it
  `# TODO: add <file> to the AT material`.
- **A case that failed in the run** (always included): assert what the spec expects, with the reason above the
  assertion: `# Fails on <build>: <eBug code>, title reads '…'`. Do not weaken it, and do not `skip` it.
- **Where the app and the checklist differ in something that is not a bug**: keep the step comment, note the
  difference inline (`# [Action] Tap "Next" (no "Next" button, the picker applies on tap)`), implement what the app
  does, and list it at hand-over. The suite's own rule for its owner is to stop and ask; a conversion lists.
- **One generation** per conversion; a generation costs credits and minutes. Cases walked 「to the tap」 assert the
  settings, the price and that the button is enabled.
- **Nothing leaves the app** without the user's word (share, feedback, upload), and no account or password is
  typed in a test.

## Before `check`

Read each block top to bottom as the phone would run it: does every method leave the app where the next one's
first `[Action]` starts? Is each assertion about its own `[Verify]`? `check` does not read that.

## Hand-over, and what the suite's owner does

`at.ts <feature> export <AT checkout>` (only on the user's word) copies the scenario file and
`_new_<feature>.py` into the checkout and commits nothing. **When the checkout already holds the scenario's id in a
file** (the feature has a test there), export refuses: the new blocks are merged into that file by hand, by its
owner or on the user's word. The suite's rule is that a case is not finished
until it ran on the phone: its owner runs the block there (`python -m pytest "<file>" -k "<section slug>" -s` from
the repo root, with Appium up), probes any locator still missing with the repo's own explorer template, and re-reads
every `# AI Generated` method. A converted block **has not been run** until then; say so.
