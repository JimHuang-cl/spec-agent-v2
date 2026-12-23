# The AT checklist: flow rules

The checklist is the same thing on every platform: sections of numbered steps, one action and one expected result
per row, rendered from `at/flow.json`. What differs per platform is the **format the team reads it in** and what a
section becomes in the code:

| Platform | Format | A section becomes (by the suite's framework, `product.json` › `at.<platform>[].framework`) |
|---|---|---|
| Android | `checklist-android.md` (the team's sheet and the AT repo's outline; a scenario suite's step list) | `pom-chain`: one chained test class (`code-android.md`) · `scenario`: one scenario block of methods, one per check (`code-scenario-android.md`) |
| iOS | `checklist-ios.md` (the sheet, and the recorder's ordered step list) | `recorder`: one flat test function in its own file (`code-ios.md`) · `pom-chain`: one chained test class (`code-pom-chain-ios.md`) |

Read the platform's format file before writing `flow.json`; a product's own sheet, title row and wording are in its
profile. The rules below hold for both.

## `flow.json`

The checklist is rendered from `at/flow.json`, which also keeps the trace from each step to its spec agent v2 cases:

```json
{
  "feature": "video_enhance",
  "classes": [
    { "title": "AI Video Enhance from launcher",
      "steps": [
        { "action": "Launch AP", "expect": "Enter launcher" },
        { "action": "Tap shortcut \"Video Enhance\"", "expect": "Demo page title is \"AI Video Enhance\"", "cases": ["TC-001"] },
        { "action": "Tap \"Try It Now\"", "expect": "Enter \"Add Media\" with only the \"Video\" tab", "cases": ["TC-010"] }
      ] }
  ],
  "left_out": [ { "case": "TC-096", "why": "needs a credit balance below the price; the test account cannot be put there by a script" } ]
}
```

- `title` (optional): the feature's name on the sheet and in its title row (`"AI Art"`); left out, it is made from
  `feature` (`video_enhance` → `Video Enhance`).
- `feature`: the snake name the test files carry (Android: the AT test folder and file,
  `tests/video_enhance/test_video_enhance.py`; iOS: the start of every section's file,
  `test_video_enhance_01_from_launcher.py`). When the AT repo already has a folder for the feature, use its name; a
  look-alike is not the same feature (a folder named after a similar tool is that other tool's; known look-alikes
  are in the product's profile and knowledge).
- `cases`: the spec agent v2 IDs the step's expected result checks. A step without `cases` is a linking step (launch,
  navigation, setup, cleanup). One step may check several cases; a case may be checked by several steps.
- `pages` (optional, the Android `pom-chain` shape only): `[{ "module": "ai_magic_page", "class": "AiMagicPage", "attr": "ai_magic" }]`, the page
  objects beside the four default ones. Left out, the feature's own `<feature>_page.py` is assumed. The other
  shapes have no feature page object.
- `scenario` and a step's `title` (the `scenario` shape only): which scenario file the flow becomes and what each
  method is called (`checklist-android.md` › *A scenario suite*). In the other shapes `feature` alone names the
  files: an iOS `pom-chain` suite's one file is `test_<feature>_ios.py`.
- `partial`: cases that have steps but not for everything their row expects, each saying what is not checked. A
  check the case shares with another case and that is made there (a merged row, the one generation's results when
  they are the same for this case) is checked, not missing; such a case is not partial.
- `left_out`: chosen cases that get no step, each with the real reason.

## Turning rows into a flow

The table is written for a person or an agent reading one row at a time; a chained test class is one continuous
walk. So:

1. **Wire the cases together along the last completed run (user, 2026-12-01).** The run plan walked the table in
   segments, each one continuous flow; `material.md` lists the chosen cases under their segment, in the order the run
   walked them, with the presses it made between them. A section of the checklist is that walk: the cases of one
   segment, or of several consecutive segments that continue on the same screens, joined by linking steps taken from
   the recorded actions. **Never one section per case with a launch each.** Start a new section only where the walk
   itself restarts: another entry point, another account tier, a fresh install or cleared app data. `checklist` warns
   when a segment's cases are spread over many sections.
1b. **Merge what repeats (user, 2026-12-01).** A check several cases share is one row naming all of them in Note
   (the switch at 02:20 that three rows of the table each ask for). Cases that differ only by a value (a combination
   grid) are one walk on the same screen that changes one setting at a time and checks what that setting changes;
   settings already in place are not tapped again, and steps the grid's rows all repeat (opening the panel, the
   trim) are done once.
   **The grid walk (user, 2026-12-03).** Start at the closest point to the screen the grid lives on (the screen's
   default values count as the first combination) and order the combinations so that each next one is **one tap**
   away (a snake: the last setting runs up, then back down after the next setting changes), so every option is
   pressed and N combinations take N − 1 taps. At each combination check, each its own row: the tapped option
   selected, the full set of selected options, that no option is disabled, and what proves the combination is
   applied (the price and the rate line, a value the app derives from all the settings). A grid case walked this
   way is **covered** even when its row goes on to generate: the generation is the one generation's, and what the
   walk checks is enough for the rest (not in `partial`).
1c. **Generate once (user, 2026-12-01).** Anything that starts a generation (an upload, an AI task: time and
   credits) is tapped **once** in the whole checklist, for one task that completes; everything a row expects after the
   tap (processing, notification, Recent task, Result, saved file, debit) is checked on that one task, its rows naming
   every case they settle. Every other case that generates is walked **to the row just before the tap** (settings,
   price, the button enabled) and stops there. Pick the one generation so it serves the most cases (the shortest
   input, the settings a result case needs). A case about another outcome of the tap (cancelling the upload) may tap
   again when that tap generates nothing; say so in the step's Note.
   **Covered or partial (user, 2026-12-03).** A generating case stopped before the tap is **covered** when everything
   its row expects after the tap is the same check, with the same values, as the one generation makes (the same
   screens, saved length, resolution, frame rate, debit). A judgement of picture or sound quality is no difference:
   no script makes it on any case (*What is left out*). Only a case with something different to check after the tap
   (another saved resolution or frame rate, another debit amount, another screen or outcome) goes in `partial`, its
   `why` naming exactly what differs from the one generation, not a blanket "what follows the tap".
2. **Every section starts with `Launch AP → Enter launcher`.** On Android the AT fixture relaunches the app for
   each class, and a class that works in the editor uses the AT repo's fixed opening steps word for word
   (`checklist-android.md`). On iOS the test itself launches the app and recovers the Launcher, and its **last step
   returns to the Launcher** so the next test starts there (`checklist-ios.md`).
3. **A row's Precondition becomes steps or the class's start**, not a comment: what an earlier step can produce is
   an earlier step; what must already be on the phone or account (a file, a tier, a credit balance) is said in the
   class title (「… as a Free user」) and in the test module's docstring.
4. **A row's numbered Action becomes one step per action, and each expected line its own step.** The first expected
   line goes with the action that produces it (`Tap "Try It Now"` → `Enter "Add Media" room`); every further line is a
   `Check …` step right after it. Never join expected lines with 「and」. Add linking steps so that every step starts
   on the screen the previous step ended on, including going back. In the code, a `Check` step that judges something
   seen at an earlier tap (a toast, a saved file) reads what that step kept (Android: on the test class; iOS: in a
   local variable of the function).
5. **Each case is checked once**, where the walk first reaches its screen in its state.
6. **One-way state last.** A step that leaves a state the UI cannot undo (「Don't show again」) comes after every
   step that needs the old state, or (Android) in a class that resets the app (`reset_app`, `code-android.md`).
7. **Failed cases, when included**, keep the spec's expected result. A failing step skips the rest of its section
   (Android: every later step of the chain; iOS: the function ends at its first failed assert),
   so the failing check itself is a row at the section's end (`Check the save toast` → `Toast showed "Saved to your
   device"`): the walk sees the thing where it happens and the last rows judge it. `checklist` names the failed cases
   that other cases' steps follow, to be checked against this.
8. **Section length follows the team's sheets**: on Android one long section per entry is normal (theirs pass 100
   steps); on iOS a section is one function that stops at its first failure, so keep it to a run segment
   (`checklist-ios.md` › *Sections*). `checklist` warns past 500.

## What is left out, and how

Put a chosen case in `left_out` (with the reason a colleague would accept) when a script cannot do or judge it:

- it needs a purchase, a real payment sheet, or a state of the shared account no script can set (a low balance);
- its expected result is a judgement of picture or sound quality with no element or value behind it;
- it needs the network or a server fault switched by hand, a second device, or a fresh install mid-class;
- it takes longer than a test step should (a generation of many minutes) and a shorter input does not show the
  same thing; when a shorter input does, use it and say so in the step.

Wording differences between the table and the app are not a reason: the step states what the table expects.
Cases in `selection.json` › `not_ready` need no entry; they return when a run has walked them.

## Before rendering

Read the flow once as the AT engineer who will run it: could each step be done from the screen the previous one
left, with nothing assumed? Does each expected result name something visible? Then `at.ts <feature> checklist`.
