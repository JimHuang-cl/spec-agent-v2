# The AT checklist: iOS format (the recorder suite)

The flow rules (what goes in a section, merging, the one generation) are in `checklist.md`; this file is how the
result is laid out and worded for an iOS AT repo of the `recorder` framework, and what such a suite asks of a
checklist. Read from the recorder repo's own recording guide (`.claude/commands/record.md`) on 2026-12-08.

## What the recorder takes

The recorder's input is, per test case, **a unique name and an ordered step list**: step number, the intended
action, the semantic target (which element, named as a person would), and the expected verification. Each case
becomes one test file with one test function. A checklist section is exactly that:

| The checklist | The recorder suite |
|---|---|
| a section (`classes[]` in `flow.json`): one continuous walk | one case: `pytest/tests/test_<feature>_<NN>_<section>.py`, one function |
| a row with an action | `with step("[Action] <action>")`, then `with step("[Verify] <expected result>")` |
| a `Check …` row | one `with step("[Verify] Check … → <expected result>")` |
| Note: the spec agent v2 cases | the function's docstring (`Cases: TC-001, TC-010`) |

`at.ts checklist --platform ios` writes `at/checklist.xlsx` and `at/checklist.txt`.

## A Page Object suite (`pom-chain` on iOS)

Read from such a suite on 2026-12-15. Its tests are written **row for row from the Android team's sheets**: the
suite keeps the workbook and a CSV export of each feature's sheet, and every test file names the sheet it follows.
So the format is the Android one (`checklist-android.md`: the sheet's layout, `Launch AP` → `Enter launcher` first,
UI names in double quotes, one action and one check per row), titled `<Product> iOS <Feature> Standard Functional
Test`, and:

| The checklist | The suite |
|---|---|
| a section: one continuous walk | one `Test_<section>_sft_ios` class in the feature's test file (`code-pom-chain-ios.md`) |
| a row | one `test_NNN` method, the row as its docstring (`action → expected result`, UI names in single quotes) |
| a `Check …` row | a method that only reads the screen, and is no link of the dependency chain |
| Note: the spec agent v2 cases | the class docstring (`Cases: TC-001, TC-010`) |

- **Word a row for what iOS shows**, not what the Android sheet says where the two differ (one press-and-hold
  compare button instead of two buttons, no demo page before the picker): the table's iOS row and the run decide.
- A class is relaunched by the fixture, but each section still starts with `Launch AP` → `Enter launcher` and ends
  on the Launcher, so a section can run alone.
- Sections may be long (the suite's own run to 100 rows and more): a failed action skips the rest of its class, so
  keep a section to one entry's walk.

## The sheet

**No iOS team sheet has been given as a sample for a recorder suite** (2026-12-08). Until the user gives one, `checklist.xlsx` is laid
out as the Android team's sheet (`checklist-android.md`: title bar, `Step` / `Expected Result` / `Note`, a pink row
per section, steps numbered from 1 in every section), titled `<Product> iOS <Feature> Standard Functional Test`.
When the iOS team's sheet differs, ask for one sample, write its layout here, dated, and change `checklistSheet`
(`scripts/lib/at-convert.ts`) and `writeSheet` (`scripts/at.ts`) for the platform. Say at hand-over that the layout
is the Android one.

`checklist.txt` is the same steps as plain text: a section title on a line with no indent, then one tab-indented
line per step, `<action> → <expected result>`, UI names in single quotes. It is the step list to hand to whoever
records a section on a live phone.

## Wording

- **Section title**: `<Feature> from <entry>`, with the tier or state it needs (`AI Enhance from the editor as a Free
  user`). The title becomes the file and function name, so titles must differ.
- **UI names in double quotes** in `flow.json`, as the app shows them: `Tap "Try now"`, `Show "Generate" button`.
  An element without a visible name is described by what it is (`Tap the back button`, `Tap the album dropdown`),
  never by its accessibility id: the id belongs in the code.
- **The target is the semantic one.** `Select album "Sample Photos"`, not 「tap the second row」; `Tap the album
  dropdown`, not the label of the album now shown. The recorder's rule: an item is tapped by what it is, a swipe is
  written only where the row itself is about swiping.
- **One action and one check per row**, as on every platform. Actions: `Tap`, `Select`, `Switch to`, `Input`,
  `Set … to`, `Drag … to`, `Long press`, `Wait for …`, `Check …`. Expected results a script can check: an element
  shown or gone, a text, a value, a state, a picture that changed.
- **A slider row** says the value (`Drag the "Intensity" slider to 50` → `Value shows "50"`); the suite checks a
  slider readout within a few units, so do not write a row that depends on the exact digit unless the case is about
  it (then `Set the slider to exactly 50`).
- **A picture check** is written as what must change or stay: `Check the preview` → `Preview differs from before
  the tap`; `Check the mode switch` → `"Advanced" is highlighted`. The code makes it a before / after capture.

## Sections

- **First step**: `Launch AP` → `Enter launcher`. The test launches the app itself and recovers the Launcher (the
  product's profile gives the block); do not write the recovery as rows.
- **Tier or account state** the section needs is set in its first rows after the launch when the app has a debug
  switch for it (the product's profile says how: `Set the subscription plan to "Free" in the debug page` →
  `Plan shows "Free"`), and named in the title.
- **Last step returns to the Launcher** (`Tap the home button` → `Back to launcher`, with `Discard` when the editor
  asks): the suite runs its tests one after another with no relaunch between them. `checklist` does not check this;
  read each section's end.
- **Sections stay moderate.** One function stops at its first failed assert and nothing after it runs, so where the
  Android sheet has one 100-step section per entry, prefer a section per run segment (20–60 rows) on iOS, each
  starting from the Launcher. Still never one section per case.
- **A failing check goes last in its section** (`checklist.md` rule 7), and a section holds at most the failing
  checks of one screen, so a known bug hides as little as possible.
- **Nothing leaves the app**: a row that would submit feedback, share or upload stops before the submit unless the
  user said to replay it; the case is `partial`, naming the submit.

## Before rendering

Read each section as the person recording it on a phone: could every row be done from the screen the previous one
left, is every target named so it cannot be mistaken, and does the last row leave the Launcher?
