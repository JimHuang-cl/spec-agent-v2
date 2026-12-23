# PhotoDirector iOS: tables to AT

Read with `at-conversion` (`node scripts/profile.ts phd at-conversion`), for iOS tables only
(`node scripts/at.ts phd/<feature> <command> --platform ios`). Everything here was read from the AT repo the user
passed on (2026-12-08): `DebbyChen-cl/iosRecorder_v2` at commit `d63f1e8`. Where the checkout on this computer is
newer, its own files win; harvest it again (`node scripts/at-reference.ts phd ios harvest <checkout>`).

## The AT repo

- **`iosRecorder_v2`** (`product.json` › `at.ios`): a recorder for iOS apps (web UI and CLI on port 8888, driving the
  phone through WebDriverAgent) plus the suite it exports, `pytest/` (Appium XCUITest + pytest, ReportPortal). The
  PhotoDirector suite is `pytest/tests/`: 226 test files, most of them converted from the older iOS SFT suite
  (`rdqe-ios-autotest-phdm`, cases named `main_05_07_08_1`), the newer ones recorded per feature.
- **Framework: `recorder`.** How its tests are written is `at-conversion/references/code-ios.md`; the checklist
  format is `references/checklist-ios.md`. A converted section is one test file with one test function.
- **The build under test** is installed from TestFlight by the suite itself (`pytest/installbuild.py`, app
  「PhotoDirector: AI Photo Editor」); a conversion installs nothing.
- **Its own agent guides** are in the repo (`CLAUDE.md`, `.claude/commands/pytest.md`, `record.md`,
  `recorder-codegen.md`). With the checkout on this computer, read `pytest.md` and `pytest/driver/driver_actions.py`
  there before using a helper: they are newer than the snapshot in `code-ios.md`.

## The reference for each feature

`library/phd/profile/at/ios/` is the digest of the suite (`scripts/at-reference.ts`; no test file, test data or
credential is copied):

- **Before writing a feature's flow or code**, print its slice: `node scripts/at-reference.ts phd/<feature> ios`
  (`--full` for every call, `--words "a,b"` for other search words). It lists the suite's tests that walk the
  feature, their steps in order and the locator each step uses: the entry from the Launcher, the intro dialogs, the
  panel's ids, the wait after Generate. Reuse those locators before any other source.
- `features.json` (kept by hand) maps a feature whose name the tests do not carry (`i2v-reuse` → the
  `image_to_video` tests). Add a line when a slice comes back empty but a test does cover the feature.
- `locators.md` is every locator the suite uses, most shared first, with its scroll container: the catalogue for
  the shared screens (Launcher, photo picker, editor bars, sliders, IAP) and for a feature no test walks yet.
- `node scripts/at-reference.ts phd ios locator <text>` shows where one id is used.

## File and test names

- In the suite: `pytest/tests/test_<5-digit sequence>_<case name>[_<YYYYMMDD_HHMMSS>][_<reason>].py`, the function
  and `@pytest.mark.name(...)` carrying the same name without the reason. The time stamp is the recorder's export
  time. `00228` was the last sequence number at `d63f1e8`.
- A converted section is `test_<feature>_<NN>_<section>.py` in `at/ios/phd/<feature>/code/pytest/tests/`;
  `at.ts … export <checkout> --platform ios` gives each the checkout's next sequence number and never replaces a
  file that was there.
- **A known issue is named in the file name** (`…_NeedRDLocator.py`, `…_NeedRecordAgain.py`, `…_needRecorderUpdate.py`,
  `…_NeedCheckQA_NewChecklist.py`): `pytest/known_issue.json` is rebuilt from the names
  (`python3 pytest/refresh_known_issue.py`), and a repeat of the recorded failure then skips the suite's auto-healing.
  A converted case that failed in the table's run is exported under its plain name; renaming it with a reason and
  an eBug code (`known_issue.json` › `bug_code`) is the suite owner's step: say which sections hold failing cases.
- A file renamed `defeature_test_….py` is no longer collected (a removed feature).

## How a test starts

- **Every test starts on the Launcher and returns to it.** At `d63f1e8` the `driver` fixture creates the session
  and does nothing else (its restart, onboarding and popup-closing flow is commented out in `pytest/conftest.py`),
  so a test cannot count on a relaunch. The first step of every converted section (`Launch AP → Enter launcher`) is
  written as the newer tests write it:

  ```python
      with step("[Action] Launch AP"):
          actions.launch_app('com.cyberlink.photodirector')
          if not actions.is_element_present(AppiumBy.ACCESSIBILITY_ID, 'btnSettings', timeout=3):
              # Recover the Launcher after an interrupted run (as test_00194 does)
              for name in ('Discard', 'btnClose', 'btn_cancel_n', 'homeButton', 'Discard', 'chevron.left', 'btnBack', 'btnBack'):
                  if actions.is_element_present(AppiumBy.ACCESSIBILITY_ID, 'btnSettings', timeout=1):
                      break
                  actions.try_tap(AppiumBy.ACCESSIBILITY_ID, name, timeout=1)
      with step("[Verify] Enter launcher"):
          assert actions.verify_visible(AppiumBy.ACCESSIBILITY_ID, 'btnSettings'), 'Launcher (btnSettings) not shown'
  ```

  The last step of every section returns to the Launcher (`homeButton`, `btnBack`, `navBackButton`, `Discard` when
  the editor asks), so the next test finds it.
- **Popups after a launch** (the fixture's list, for the step that meets one): 「Would you like to continue
  editing?」 → `Cancel`; `closeButton`; IAP or trial → `navCloseButton`; promotion → `wdlOfferCloseButton`; AI
  Creation banner and generic close → `btnClose`; avatar → `backButton`; interstitial → `interstitialCloseButton`.
  First run only: onboarding `Next` › `Start Testing` › `Next` › `Next` › `Let's go`, then `Allow` twice (tracking,
  notifications). Close one where the section's needs ask it passed, never where a step checks it does not show.
- **Feature intro dialogs** differ per feature (`btn close outline n` on AI Enhance, `Try now` › `Continue` on
  Image to Video, `chatWelcomeBannerDialog-closeButton` on AI Edit Agent): take them from the feature's slice.

## Tier: Free, Pro, Pro+

The suite switches the tier in the app's debug page, never by a purchase or a sign-in (`test_00194`–`test_00196`,
`test_00224`–`test_00226`): `btnSettings` › `About` › five taps on `developerButton` › the button after
「Debug Subscription Plan」 › `Free` / `Pro` / `Pro+` › back with `chevron.left`, `btnBack`, `btnBack`.
A section 「… as a Free user」 does this as its first steps after the launch, and the checklist says so
(`Set the subscription plan to "Free" in the debug page`). The debug page also holds the screenshot switch the
fixture turns on.

## Photos

- Photos are picked in the app's picker **by accessibility id**, not by file name: `btnAlbum` (always the opener,
  never the album label now shown) › the album inside `albumCollectionView` (`scroll_until` when it is off screen) ›
  the photo inside `photoCollectionView`.
- **「Sample Photos」** (`PhDM_example_1` … `PhDM_example_10`) is in the app on every phone: the default for a
  converted test. Which sample has a face, several faces or none is in the suite's use of them (the slice of a
  portrait feature shows the one it picks); confirm on the run's screenshot before relying on it.
- **「_AT」** is the phone album with the team's own photos (164 tests, picked by position: `photoCell-6`,
  `photoCell-0`). Its contents were not given: a test that needs one particular photo there names the need under
  `# TODO: needs <what> in the _AT album` and in the hand-over. Never push files from a test.

## Elements the suite shares

| What | Accessibility id | Notes |
|---|---|---|
| Launcher | `btnSettings`, `Edit`, feature tiles by their label (`Image to Video`, `AI Edit Agent`) | tiles sit in the Launcher's scroll view: pass the recorded `container_*` so the helper scrolls to them |
| Picker | `btnAlbum`, `albumCollectionView`, `photoCollectionView`, `btnNext` | |
| Editor | `ScrollableMenuView` (tabs), `EditViewControllerBottomBarCollectionView` (tools), `EditingImageView_ImageView` (the preview), `homeButton` | |
| Panel | `btn_ok_n` (apply), `btn_cancel_n` (cancel), `ic_undo`, `ic_redo`, `cpSlider`, `valueLabel` | |
| Navigation | `btnBack`, `navBackButton`, `chevron.left`, `btnClose`, `closeButton`, `Discard`, `OK`, `Cancel` | |
| Store | `btnIAP`, `navCloseButton`, `Restore purchase` | a Free user's premium action lands on the IAP page: check it, close it, buy nothing |
| Generation | `Generate`, `processingLabel`, `Thinking`, `lblTitle` | wait with `wait_until_not_show` |

Many visible texts are their own accessibility id (`Edit`, `Advanced`, `Generate`): fine for the English suite,
wrong under another language. Prefer the non-text id where the element has one (`aiEnhanceStandardModeButton`).

## What the suite checks, and how

- **Text and presence**: `verify_text`, `verify_visible`, `verify_not_visible`.
- **Sliders**: `cpSlider` dragged with `drag_within_elements` (source and target both `cpSlider`), the readout
  `valueLabel` checked with `verify_text`; the suite allows 3 units of drift on `valueLabel`
  (`config.TEXT_NUMERIC_TOLERANCE`). `set_slider_value` when the exact value matters more than the gesture.
- **Pictures**: `capture_for_preview(name, 'before' | 'after', …)` around an action, judged by
  `run_screenshot_comparisons()` in the test's last step; this needs no stored image. `capture_for_gt` compares with
  a stored ground-truth image (`pytest/screenshots/ground_truth/`, the folder in `testdata.GT_FOLDER`), which is not
  in the repo: use it only when the suite's owner will add the image, and say so in the hand-over. It is the older
  tests' main check (1,903 captures, most from the converted SFT cases); the recorded feature tests use before /
  after captures.
- **Generation**: `assert actions.wait_until_not_show(<progress element>, appear_timeout=5, disappear_timeout=1200)`.
  A generation spends credits on the AT account: the skill's 「generate once」 rule holds per conversion.

## What a converted test never does

- **Types no account or password.** The suite keeps a test account in `pytest/tests/testdata.py` and its report
  token in `pytest/pytest.ini`; neither is copied into this repo or written into a converted test. A section that
  needs a signed-in app says so in its docstring (「Needs: signed in」) and starts by checking it.
- **Sends nothing outside the app** without the user's word: no feedback form, share sheet or upload is submitted
  (the repo's own conversion rule); the test stops at the row before, as with a generation walked 「to the tap」.
- Buys nothing: the IAP page is checked and closed.

## Not known yet (ask before depending on it)

- **The team's checklist sheet for PhotoDirector iOS.** None was given; the recorder takes an ordered step list.
  Until a sample arrives, `checklist.xlsx` uses the same sheet layout as the other suites, titled
  `PhotoDirector iOS <Feature> Standard Functional Test`.
- **Where results are read.** The suite reports to ReportPortal (`pytest/pytest.ini`, launch 「iOS Recorder Tests」);
  no job, project or token was given, so the Dashboard's Regression (AT) section does not read it.
- **The `_AT` album's photos**, and whether the AT phone is signed in and at which tier between runs.
- **No PhotoDirector iOS table has a finished run** (2026-12-08): `material` refuses until one has. iOS runs record
  each press's element in `taps.jsonl` when `case <ID>` is called at every row.
