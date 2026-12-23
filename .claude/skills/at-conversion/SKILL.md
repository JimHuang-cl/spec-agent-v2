---
name: at-conversion
description: Convert a finished agentic spec agent v2 run into automated tests (AT) for the product's AT repo on that platform (Appium + pytest) — the table's cases of the priorities the user picks (P1, P2, P3 or a combination) become a checklist in the team's sheet format (one action and one check per row), wired into continuous flows along the last completed run with repeated checks merged and a generation tapped only once, and the checklist becomes pytest code in that repo's own shape, whose locators come from what the run recorded on the phone and from the product's existing AT tests of the same feature. Each platform and AT framework has its own references (Page Object + chained test classes on Android and iOS, the scenario suite on Android, the recorder suite on iOS); each feature has its own slice of the product's AT reference. Use when the user asks to convert a table, test cases or a run plan to AT, to make an AT checklist, to write the AT code or script for a feature, to "automate" a spec agent v2 table, or to read an AT repo into the product's AT reference. Not for running the AT suite or reading its Jenkins results (Dashboard, regression.ts).
---

# Spec Agent v2 table → AT checklist → AT code

**Before starting (2026-12-08).** Team preferences: `preferences/at.md` (repo root; read it first). Knowledge:
read `node scripts/knowledge.ts <product>/<feature> <platform> --for at` once before the flow (how the app is
driven, its debug switches and quirks, automation notes); park any fact the work shows that no spec states (how the app behaves, a debug switch, a quirk, an element id, a ruling) the same turn with `node scripts/knowledge.ts <product>/<feature> inbox add "<text>" --from "<who, where>"`; never process it mid-task (the `domain-knowledge` skill does, at the wrap-up or when asked).
What an AT repo shows about the app's ids belongs in the product's AT reference, not in knowledge.

A table that an agentic run has finished is the input. The output is what the AT team's own tools produce by hand
today: a checklist (a sheet in their workbook's format, plus the same steps as a plain-text outline) and pytest code
in their repo's shape. Three things make it more than a rewrite:

- **The user picks the priorities.** P1, P2, P3 or any combination. Ask when they did not say; never pick for them.
- **The checklist is a flow**, not the table case by case: the chosen cases are wired together along the segments of
  the last completed run, repeated checks are merged, a generation is tapped once, and every row is **one action and
  one check** as in the team's sheet (`references/checklist.md`, *Turning rows into a flow*).
- **The code is written from what ran.** Every press the run made is recorded with the element it hit, and the
  product's existing AT tests of the same feature are read first (*The feature's reference*, below); locators come
  from those, never from a guess (the platform's code reference).

All commands are `node scripts/at.ts <product>/<feature> <command> [--platform android|ios]` (Android when not
said); files live in `at/<platform>/<product>/<feature>/` at the repo root, apart from the library (header of `scripts/at.ts`;
user, 2026-12-04); the `at/…` names below are inside that folder.

## Platforms and frameworks: which references to read

**Each platform is converted on its own, with its own references (user, 2026-12-08), and inside a platform each
product's suite has its own shape (user, 2026-12-15).** A platform's table, runs, AT repo and code shape share
nothing with the other platform's; only the flow rules are common. The product names its suite's framework in
`product.json` › `at.<platform>[].framework`; `at.ts status` prints it. Read the files of the table's platform and
that framework, no other:

| Platform | Framework | A section becomes | Checklist format | Code |
|---|---|---|---|---|
| Android | `pom-chain`: Page Object + chained test classes | a `Test_<title>` class of `test_NNN` methods chained by dependency, plus the feature's page object | `references/checklist-android.md` | `references/code-android.md` |
| Android | `scenario`: one scenario file per feature, one method per check | a scenario block in the feature's scenario file: methods of `[Action]` lines and one `[Verify]`, under a head copied from a sibling file; new locators in a file of their own | `references/checklist-android.md` › *A scenario suite* | `references/code-scenario-android.md` |
| iOS | `recorder`: the recorder suite | `pytest/tests/test_<feature>_<NN>_<section>.py`: one function of `[Action]` / `[Verify]` step blocks, no page object | `references/checklist-ios.md` | `references/code-ios.md` |
| iOS | `pom-chain`: Page Object + chained test classes | a `Test_<section>_sft_ios` class of `test_NNN` methods in the feature's one test file, locators at the top of the file | `references/checklist-ios.md` › *A Page Object suite* | `references/code-pom-chain-ios.md` |

On every platform: the flow rules are `references/checklist.md`; what a run recorded is `actions.jsonl`
(`device-android.ts`) on Android and `taps.jsonl` + `activity.log` (`device.ts`) on iOS; the product's own part is
`profile/at-conversion.md` and `profile/at-conversion.<platform>.md`.

`at.ts` writes and checks all four shapes (`code`, `check`, `export`); each code reference starts with what the
script does for its shape and what it needs (a scenario suite's first `code` needs the AT checkout, and its
`flow.json` names the scenario).

A platform is ready for a conversion when the product names its AT suite there (`product.json` › `at.<platform>`,
with its rules in the profile). For a product and platform with none, `at.ts` refuses everything but `status`: say
so and ask the user for the AT repo or a sample test and checklist first; do not write one platform's tests in the
other's shape, or one product's in another's. A suite of a shape none of the four rows covers is a new framework
(and a known framework on a platform it was never read on has no shape either: `at.ts` refuses its `code`):
read the repo, write its code reference (`references/code-<framework>-<platform>.md`), its checklist section and
its generator (`scripts/lib/at-shapes.ts`) first. PC and Mac have
no AT framework here yet.

**Product profile.** This skill is product-neutral; a product's own rules for it are in
`library/<product>/profile/` (`at-conversion.md` for every platform, `at-conversion.<platform>.md` for one). Before
starting, run `node scripts/profile.ts <product>/<feature> at-conversion --platform <platform>` and follow what it
prints (another platform's file is left out); where it differs from this skill, the profile wins.

## The feature's reference

**Each feature is written against its own reference, not a general one (user, 2026-12-08).** A product's AT team
already has tests; the ones that walk the same feature show its entry, its intro dialogs, its ids and its waits on
the AT phone. They are kept as the product's AT reference, `library/<product>/profile/at/<platform>/`
(`scripts/at-reference.ts`: the digest of every test's steps and locators, the locator catalogue, and
`features.json`, the hand-kept map from a feature to its tests).

- **Before the flow and before the code**, print the feature's slice and read it whole:
  `node scripts/at-reference.ts <product>/<feature> <platform>` (`--full` for every call, `--words "a,b"` to search
  other words). `at.ts status` says whether the product has a reference on the platform.
- **Use it in this order**: a locator from the feature's slice; then what the table's run recorded; then a saved
  page source; then the catalogue (`locators.md`) for the screens every feature shares. A step that still has none
  gets a TODO (*Steps with no recorded element*).
- **An empty slice** means no existing test walks the feature: say so, use the catalogue for the shared screens
  only, and take the feature's own screens from the run. When a test covers the feature under another name, add
  it to `features.json` (feature → `tests` or `words`; `not` for a look-alike test of another feature) so the next
  conversion finds it.
- **The reference is not the expected result.** It shows how the AT team reaches and reads a screen; what a step
  must check is the table's row. Never copy an existing test's assertion in place of the spec's.
- **A new or changed AT repo** is read with `node scripts/at-reference.ts <product> <platform> harvest <AT
  checkout>` (ask for the checkout's folder; never clone or pull it without the user's word). It copies no test
  file, test data or credential, only step labels and locators. Harvest again when the team adds tests.
- The reference is harvested today for the `recorder` framework only. For a `pom-chain` or `scenario` suite the
  reference is the repo itself, read in the checkout: the product's profile for the platform lists which test file
  walks which feature (keep that table current when a repo is read again), and the code reference says which of the
  repo's files hold its helpers and locators. With no checkout on this computer, ask for its folder; the snapshot
  in the code reference covers the helpers, not a feature's locators.

## What is never converted

**MUI and Figma (design) checks (user, 2026-12-01).** Only the table's functional cases become AT:

- the table's `MUI` section (translation and truncation rows) is never chosen, whatever priorities are asked for,
  and MUI runs are not a source of results or actions (`at.ts` drops both);
- nothing from the design check becomes a step: not its items, its captures' findings, its `[UI]` eBugs or its runs
  (`figma` skill, the Design tab). A functional row is still converted when its expected result is about behaviour;
  where part of a row only says how something looks against the Design (colour, spacing, size, exact position), that
  part gets no row and the case is listed in `partial` saying so.

The design captures' saved page sources remain a source of **locators** (below): that is reading the app's
element ids, not converting a design check.

## 0. Before starting

1. `at.ts <feature> status`: the platform's AT framework, the table version, whether the newest full run is
   finished, Pass / Fail / Blocked per priority, whether any run recorded elements, whether the product has an AT
   reference, and what the `at/` folder already holds. A table with no finished
   run is not converted (`material` refuses; `--anyway` only when the user says to convert what has a result).
2. **Ask the user for the priorities** (question card where there is one, else in chat), showing the counts from
   `status`: P1, P2, P3, several allowed. Skip when their request already named them.
   **Cases that failed in the run are always included (user, 2026-12-03)**, asserted as the spec expects, so AT
   reports the bug until it is fixed; do not ask. A failing step skips every later step of its class, so each
   failing check is asserted at its section's end (`references/checklist.md` rule 7). `--failed leave-out` only when
   the user asks for it for one conversion.
3. **The checklist format.** The platform's format file (`references/checklist-android.md`,
   `references/checklist-ios.md`) holds the team's sheet format (their workbook, named in the product's profile) and
   the plain-text outline. If the platform has no format file or sheet section, or the user says the checklist looks
   different now, **ask the user for one sample checklist** and write the format from it before going on; do not
   invent one. (The iOS file says no iOS sample was given yet and which layout stands in.)
4. Log the request in `library/<product>/<feature>/requests.md` (AGENTS.md, *Request ledger*).

## 1. Material

`at.ts <feature> material --priority P1,P2` writes:

- `selection.json`: the chosen cases in the order the newest full run walked them, each with its run segment, its
  newest result from any run and the eBugs that result names; `not_ready` lists cases no run walked (Blocked, never run) and, with
  `--failed leave-out`, the failed ones. MUI rows are never part of it (their own phase).
- `material.md` (generated, not committed): the cases grouped by run segment (one continuous walk each), and per
  case the row, what the run saw, and each recorded action with the locator it gives (Android `⇒ id_('tv_title')`,
  iOS `⇒ AppiumBy.ACCESSIBILITY_ID, 'btnNext'`).

Read `material.md` whole before writing the flow; for a large selection read it section by section. Read the
feature's reference slice beside it (*The feature's reference*).

## 2. The checklist

Write `at/flow.json` (shape and rules: `references/checklist.md`; wording and section shape: the platform's
format file), then `at.ts <feature> checklist`. The rules that
decide its size and shape, all from the user (2026-12-01):

1. **Wire the cases along the last completed run**: one section per run segment or per run of segments that
   continue on the same screens, never a section per case.
2. **Merge what repeats**: a check several cases share is one row naming them all; a grid of combinations is one
   walk that changes one setting at a time, one tap per combination from the screen's defaults, each checked by its
   selected options and the value they set (the price); such a case is covered (user, 2026-12-03).
3. **Generate once**: one tap that starts a generation for the whole checklist; every other generating case stops
   at the row before the tap. Such a case is **covered**, not partial, when what its row expects after the tap is the
   same check as on the one generation (same values; a picture-quality judgement no script makes is no difference);
   only a case with something different to check after the tap (another saved resolution, frame rate or debit, another
   screen) is in `partial`, naming exactly what differs (user, 2026-12-03).
4. **One action and one check per row**, in the sheet's wording; no image link.

Before writing, decide and note which task is the one generation (the one that serves the most cases), and tell the
user at hand-over. `checklist` refuses the
flow until every chosen case is in a step or in `left_out` with a reason, warns when a segment's cases are spread over
many sections or a row holds several checks, and writes `at/checklist.xlsx` (the team's
sheet: title bar, Step / Expected Result / Note, a pink row per section, one numbered row per step, the cases in
Note, no image link) and
`at/checklist.txt` (the outline). Never edit either; change `flow.json` and render again. Look at the sheet once
rendered (`qlmanage -t -s 1400 -o <scratchpad> checklist.xlsx` gives an image) before handing it over.

Show the user the checklist (send `checklist.xlsx`) with the counts: sections, rows, cases covered, cases covered
partly (and what the one generation is), left out and why. Go on
to the code in the same turn unless they asked for the checklist only.

## 3. The code

Follow the code reference of the platform and framework from here on (*Platforms and frameworks*, above). The
three steps are the same for every shape; what `code` writes and `check` holds for the iOS Page Object suite and
the scenario suite is at the top of their code references.

1. `at.ts <feature> code` writes, under `at/code/` laid out as in the AT repo:
   - **Android**: the test file as an empty skeleton (`tests/<feature>/test_<feature>.py`) and the start of the page
     object with every recorded resource-id (`src/pages/<feature>_page.py`);
   - **iOS**: one empty test per checklist section (`pytest/tests/test_<feature>_<NN>_<section>.py`, a
     `pytest.fail('step not written')` in every step block), no page object;
   - `steps.md` (generated, not committed): per step, its cases' recorded actions.
   An existing test file is kept; `--force` resets it to the skeleton.
2. Fill every body from the feature's reference slice and `steps.md`, following the platform's code reference
   (Android also the page object). Media come only from what the AT phones carry (the product's AT material, listed
   at the end of `steps.md`), never the run's own fixture files. When the AT checkout is on this computer (ask for its
   folder once; never clone or pull it yourself), read its current helpers there (Android `src/pages/` and
   `src/flows/`; iOS `pytest/driver/driver_actions.py` and its `pytest.md`); else use the snapshot in the code reference.
3. `at.ts <feature> check [--at-repo <AT checkout>]` until it prints 「No errors」: the code still equals the
   checklist (Android: classes, numbering, dependency chain with `Check …` steps as no links, docstrings; iOS: one
   file per section, the marker and signature, every top-level step label in order, an assert in every `[Verify]`
   block), every locator was seen in a run or in the product's AT reference, every media file the code names is in
   the product's AT material, the Python parses. Read every warning; a locator nothing has shown is removed or
   confirmed on a phone.

**Steps with no recorded element.** A run without an element record (Android before 2026-12-01; an iOS run with
no `taps.jsonl`) has only `activity.log`: `id` presses still give their id, `lbl` gives a text, `tap X Y` gives
nothing. **Look in the feature's reference slice, then in the runs' saved page sources**
(`runs/*/screenshots/design/*.xml`, `runs/*/design/captures/*.xml`, from the design captures): they hold every
id and text of the screens the run passed (Android resource-id, text and content-desc; iOS every element's `name`),
and `check` counts them as seen (on the first
conversion, 2026-12-01, all panel, dialog, Recent task and Result locators came from there; `HISTORY.md`). For what is still missing either
- do a **locator pass** when a phone with the same build is free and the user agrees: a run folder
  `runs/<date>-at-locators/`, the platform's device script `<run dir> case <ID>` then the row's presses again with
  `id` / `lbl` / `tap` (each is now recorded with its element), no results recorded; then `material` and `code`
  again; or
- leave `# TODO: locator not recorded (<what is pressed>)` in the body, followed by
  `pytest.fail('locator not recorded')`, never a guessed id, and list those steps in the hand-over.

## 4. Hand-over

- Say plainly what exists: the checklist, how many steps have code, how many carry a TODO, which cases are left out
  or not ready, and that **the code has not been run** (it runs in the AT repo with its own Appium and pytest, not
  here) unless a dry run was done there.
- `at.ts <feature> export <AT checkout>` copies `at/code/` into the AT repo only when the user says to; it refuses to
  replace a file that differs (`--overwrite` on their word) and commits nothing there. On iOS each section is copied
  under the suite's next sequence number and a file that was already in the checkout is never replaced.
- **The Dashboard picks the conversion up by itself** (user, 2026-12-01). `checklist` and `check` write
  `at/conversion.json`; from then on the table is listed under Regression (AT) as 「Waiting to be confirmed」 with a
  link to its AT pages (`/<product>/<feature>/<platform>/at/`: Checklist, Coverage, AT results), and its AT cell under
  Agentic runs is a 「Confirm AT」 button. Confirming is the user's step and means the checklist is accepted: it sets
  the AT mark and takes the whole table off Agentic runs, whatever priorities were converted. Never press it or run
  `regression.ts` for them. The Jenkins link is added only when they give the job or folder (`preferences/at.md`, *AT results linked by themselves*).
  Open the AT pages from the pages server for the user at hand-over; another computer sees them once `at/` is
  committed and pulled.
- Commit `selection.json`, `flow.json`, `conversion.json`, `checklist.xlsx`, `checklist.txt` and `code/`.
- **More priorities later** extend the same flow, they do not start a second one: `material` with the wider set, put
  each new case's rows where the existing walk already passes its screen (most need only `Check …` rows there, not
  new navigation), keep the one generation, render, `code`, `check`. A table already confirmed stays confirmed; the
  AT pages show the new figures.

## What the run records

**iOS (`taps.jsonl`, `activity.log`).** `device.ts` writes every press to `taps.jsonl` with the element under it
(type, `name` = its accessibility id, label, value) and the case running, and every command with its arguments to
`activity.log`; `at.ts` joins the two by time. Runs must call `case <ID>` at every row and should prefer `id NAME`
over `tap X Y`. `TAP_LOG=0` turns the tap record off.

**Android (`actions.jsonl`).** `device-android.ts` appends one JSON line per press, gesture, text entry, wait and check: time, the case running
(`case <ID>`), the command with its whole arguments, and the element as the page source had it: `id` (resource-id,
package dropped), `text`, `desc`, `cls`, `box`, `flags`, `of` / `index` when several elements share the id, `label`
(the first text inside an element that has none), `click` (the clickable element around a tapped spot).
`waitfor` / `expect` record the element they found, which is the element an assertion should read. A `tap X Y` reads
the page source first to name the element, so runs should prefer `id` and `lbl`, and must call `case <ID>` at every
row (they already do for design captures). `SPEC_AGENT_V2_NO_ACTION_LOG=1` turns the recording off.
