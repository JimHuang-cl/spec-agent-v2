# PowerDirector: spec agent v2 (analysis and runs)

Read with `spec-agent-v2` (`node scripts/profile.ts pdr/<feature> spec-agent-v2`). The skill and its references name
no product; what follows is PowerDirector's own, moved out of them on 2026-12-01 word for word. Where it differs
from the skill, this file wins. The section names say which reference each part belongs to.

## Analysis (`analysis.md`, `analysis-variants.md`, `analysis-controls.md`)

- **Jira projects by platform (user, 2026-12-08).** `PDRIOS-…` tickets are iOS and change only the iOS table;
  `PDRA-…` tickets are Android and change only the Android table (`reading-the-spec.md` › *Jira ticket as the spec*).
- **Tier and quota setup (verdict rule 5).** Switch the app tier through Launcher › Pink › ☰ › [0] IAP › Status
  (Follow account / Free / Pro / Pro+), verify it in Mine, and restore the previous value after the tier group; no
  purchase or extra account is needed. Daily chat limits are server-configured (the spec agent v1's MX source gives
  10 / 30 / 100 as examples; Android: Free 10, Pro 100). While the Developer Server limit is 9999, quota cases are
  recorded as accepted assumptions, not passes. First-use credits and trial banners need a fresh install.
- **Android baseline (verdict rule 10).** No Pink menu (`run-android.md`, below), Pro instead of Pro+, Google Play
  billing, chat limits Free 10 / Pro 100.
- **Appearance (pass 10).** The app's own Appearance setting overrides the system switch: Android ☰ › Preferences ›
  Appearance. A row with an appearance sets it there in its Precondition.
- **Entry points (pass 12).** `node scripts/entry-points.ts pdr fetch` reads the newest dated tab of the toolbar
  sheet (`product.json` › `entry_points`, KP-107). Other places to list: Launcher big and small shortcuts, the AI
  Magic tab, Mine › demos, banners, notifications and push, deep links, another tool's 「You might also like」, the
  tool's own task list or history. The sheet marks iOS-only and Android-only places (「4/E IOS」, 「(iOS)」,
  「Android沒有」, 「only Android」): `preferences.md`, *Toolbar sheet per platform*.
- **Reference comparison page (`spec-agent-v1-comparison.md`).** The design to copy is
  `library/pdr/ai-mini-drama/ios/comparisons/20261027_spec-agent-v2-vs-spec-agent-v1.html`.
- **MUI (`mui.md` §1).** `product.json` › `mui` lists 27 languages, ENU the base, 26 tested; there is no
  translation sheet (user, 2026-11-24), so the run judges each translation itself. RTL is not supported (KP-151).

### AI Mini Drama

- **Jobs (pass 2).** outline, characters, Create my character, chat revision, storyboard, scene image and Location,
  chat image update, Storyboard Preview, scene video, video regeneration, full video, captions, download/export.
- **Sheets with their own exits (pass 8).** Make your character, Finish your characters.
- **Board-date answers (pass 7).** Earlier answers decided by board dates (Q-12, REQ-028) stand until the user
  re-decides them.
- **Template journeys (verdict rule 6).** Template journeys use Seedance 2.0 and generate the full episode (user,
  2026-10-19). One journey costs about 300 credits: below that balance, stop the template rows. **2026-10-21
  (REQ-019):** the template journey rows stay in the table but are recorded Blocked (`needs: full-generation`,
  listed under `unavailable` in `phases.json`): the user was asked not to run that many full generations. Card rows
  (cover, preview, Make my version, format card) still run.
- **Sample AI text (reading step 4).** Iris's replies in mockups are sample AI text (rules about them — chip count,
  order — are spec; their wording is not).

### Video Enhance

The spec agent v1's cases as an input (REQ-008, REQ-011) and the one Design source (REQ-010, page 2974:19965) are in
`preferences.md`.

## Runs on the iPhone (`run.md`)

- **QA app resets.** Follow `preferences.md` › *QA app resets* for fresh installs and one-way-state resets.
- **Setup tools.** `scripts/app-setup.ts` was adapted from the user's AT_PDRi suite at
  `~/Desktop/PDRA AT QE/AT_PDRi`; never run that suite itself, it can buy credits and consume generations.
  `fresh` restores Developer Server, signs in, sets the tier, turns Log stage timings and Write Log on and
  screenshots the Launcher; what it removed (local History, Pink toggles) goes in the checkpoint.
- **No sign-in on iOS; buy sandbox credits as needed (user, 2026-12-16).** PowerDirector iOS runs, rechecks and
  verifies work signed out (`Account: Not signed in (Free)`): a signed-out app is never a blocker and never a user
  step. When a row needs credits the agent buys the sandbox packs itself (`app-setup.ts <run dir> topup --need auto
  --confirm`, before the run's first segment; only when Apple's sheet says 「You will not be charged」; at
  Apple's password prompt it waits for the user, then exit 3), with no separate go-ahead.
- **Segment start.** `device.ts <run dir> restart` brings PowerDirector back in front, with a fresh WDA when the live one is over 3 h old or gone.
- **Pink debug overlay (run steps 3 and 4).** Fault injection (PDR builds): on the Launcher scrolled to the top,
  `burst 267 95 10` reveals the Pink debug overlay; tap its bubble (37, 95) › ☰ tweaks › `[z] <feature>`. Record
  every toggle you change in the result text, and set them all back to Off before the run ends. Pink's simulated
  failures do not replace a real one: offline cases need real network loss.
  Commands: `pink open "[z] AI Mini Drama"`, `pink set "<row>" on|off|<option>`, `pink tap "<row>"`, `pink show`,
  `pink close`, `pink tier Free|Pro|Pro+|System` (set and tier read the row back and screenshot it; `pink tier` is
  slow, ~6 min, fix pending). Never start a drag on the Pink panel or bubble. A Pink row is a `Switch` for
  `scrollto`. Inside the Pink panel (use the `pink` commands) taps below the band hit the Dismiss bar or the
  Launcher, and picking an option in a value list pops back one level by itself (do not tap Back again).
- **Checkpoint state (segments).** Pink toggles on, tier, Unlimited daily chat on/off, the drama in use (History
  title) and its stage, credit balance and when it was read, last log pull, anything half-done.
- **Debug page.** On the ⋯ page never tap Delete Database, Delete files in sandbox, Reset user default or Trigger
  Crash, and never capture the token rows.

### AIGC Watermark runs on the iPhone

- **Use the wait is on (user, 2026-12-18, REQ-037; run step 9).** A segment runs its `phases.json` ›
  `while_waiting` rows (entry-opening and source rows of the next entries) during a generation, then goes back to
  the result. Each AI tool keeps its tasks in its own task list (AI Magic › My Artwork › <tool>, or the tool's
  history), where the result is found again. **Checked on iOS 16.9.0 (R4, 2026-12-21, KP-297)** for Image to
  Video, Video Edit by Chat and Cinematic Reel Creator; for other tools the first generation a segment leaves is
  checked to finish with one charge; if one is lost, failed or charged twice after its page was left, record it on
  the row that started it (「left during the wait」) and wait in place for the rest of the segment.
- **Waited for in place:** a generation whose row looks at where the result lands (the tool page, the editor
  timeline) before it is ready, a generation started from the editor (its result goes into the project), and any
  row with Wi-Fi off. A row that is left once the task shows in its list says where it landed in its result.

### AI Mini Drama runs

- **Segments.** A segment is about 10–40 cases sharing one area and usually one drama; merged phases are ordered by
  stage so each drama is walked once.
- **Video preflight (the gate).** When a phase has `video` cases, its first step after setup is one template drama
  straight to a Seedance 2.0 preview (`waitfor` with the success and failure texts), then
  `run-log.ts <run dir> gate video pass|fail "<time, duration, log cause>"`; keep the preflight drama for the
  storyboard and video segments.
- **Logs (run step 7).** Before the first test action: Pink › ☰ › `[z] AI Mini Drama` › **Log stage timings** ON
  (without it the `[AMDPerf]` timings are missing), screenshot it; on the Launcher's ⋯ debug page check General ›
  **Write Log** ON. Re-check both after any relaunch, reinstall or server change. In the sliced logs,
  `workflow step failed … error="…"` is the real failure behind a silent UI; `[AIDrama Toast]` lists toasts;
  `authorized, credit=N` is each charge.
- **Refund check (run step 8).** Read the credit pill right before the charged action, after the failure shows, and
  again after leaving and reopening the chat (the pill can be stale). Then open Mine › Credits › Details and run
  `device.ts <run dir> ledger <case ID>`: the charge rows (Text to Image / Text to Speech / AI Video Generator) and
  a refund row 「Generation failed, credits returned +N」 must match; the log shows what was charged
  (`[AIDrama Permission] … authorized, credit=N`).
- **Always generate the video (run step 9; user, 2026-10-19, until further notice).** Every journey that reaches
  the video settings card generates the video with Seedance 2.0 and then the full episode, even when the case under
  test ended earlier. Record whether each video finished, how long it took, its credits and any failed scenes (with
  logs). Template rows follow their own stop rule (verdict rule 6); AI Mini Drama template journeys are Blocked
  (REQ-019).
- **Order of a run (verdict rule 9).** input → outline → character → storyboard → video → History.

## Runs on Android (`run-android.md`)

- **Accessibility ids.** PowerDirector's accessibility ids are content-descs starting `[AID]` (e.g.
  `[AID]IAP_Back`).
- **Logs.** The app logs to logcat with tags such as `CreditSystemManager`, `SplashActivity`.
- **Debug controls (rechecked on 16.8.0 build 2610212, 2026-10-27).** No Pink, fault switches, tier switch, Write
  Log or developer-server switch. The Launcher ☰ › Menu ends with a QA block (download all contents, scoped-storage
  migration, 「QA: consume all non-consumables」, 「QA: show all subscription plans」, 「QA: purchase SKU test」,
  region): never tap the consume or purchase rows. Fault rows stay Blocked `--as observability` until fault switches
  ship (planned for a later build, user 2026-10-28; recheck each new build and update this paragraph); failure cases
  otherwise need real failures (network loss). The tier comes from the signed-in account.
- **Android tier (user, 2026-12-08).** At each segment start read the tier in Mine. When the table's rows run on Pro
  and Mine shows Free (the test subscription lapsed), buy the Pro test subscription from the app's own subscription
  page before the next Pro row (never the Launcher's 「QA: purchase SKU test」 row), only on a Google Play sheet showing a
  test purchase (`preferences.md` › *Test purchases in the app*); then check Mine shows Pro, screenshot it and record
  the tier in the checkpoint. A sheet with a real payment method, or a password prompt, stops for the user. Free rows
  that need the Free tier are run before the purchase or on another account named in the table's `fixtures.md`.
- **Builds.** From the TR's OneDrive folder (`CL_Deluxe.<build>_<SR>_R9.zip`, APK + `Cyberlink.MD5`), installed
  with `adb install -r`.
- **Server: Stage vs Production (user, 2026-10-28).** An empty `testserver.config` in `/sdcard/cyberlink/PDR/` means
  Stage at the next launch, absent means Production (`/sdcard/cyberlink/tester.config` holds the SR code and is not
  the switch). A fresh install keeps the file (shared storage); if it is missing the app comes up on Production with
  no templates: `adb shell mv` (or `cp`) it into `PDR/`, force-stop and relaunch. Put it in place **before the first
  launch** of a fresh install: a first launch on Production creates the credit ID there and Stage then rejects every
  signed-out turn (`403 "Fail to verify uuid"`); `adb shell pm clear <package>` makes a new ID on Stage. On Stage the
  Launcher's **top bar is yellow**, on Production dark: confirm it at every segment start and after every (re)install;
  don't rely on the `[AID]…_Server` content-desc.

### AIGC Watermark runs on Android

- **Known ways (2026-12-21, REQ-057).** R6 and R7 took about nine AI steps a case, three times the Reel Creator
  tables. From the next run: `credits`, `c2pa-tool`, `share-app` and `observability-asset` rows are in the replay
  flows like any other, the rows with no flow have their last route, and `recipes/reel-templates-walk.steps` and
  `recipes/music-controls.steps` are drafts from R7 (read each and finish its comment before its first use). The
  first run on them is the check: compare it with R7 (`run-compare.ts`).
- **Use the wait is on (user, 2026-12-18, REQ-039; run step 9).** A segment runs its `phases.json` ›
  `while_waiting` rows (entry-opening and source rows of the next entries) during a generation, then goes back to
  the result. Each AI tool keeps its tasks in its own task list (☰ Menu or Mine › My Artwork › <tool>, or the tool's
  own list), where the result is found again (R6 on 2612161: results land only there and in My Artwork, the timeline
  is not touched). **Not yet checked on Android:** the first generation a segment leaves is checked to finish with
  one charge (logcat `totalRemain`); if one is lost, failed or charged twice after its page was left, record it on
  the row that started it (「left during the wait」) and wait in place for the rest of the segment.
- **Editor-started generations are left too (user, 2026-12-21, REQ-046).** R6 and R7 on 2612161 both recorded that
  a generation started from the editor with Reel Creator (Cinematic), AI Anime Video, Image to Video, Video Edit by
  Chat or Talking Avatar lands only in the tool's task list and My Artwork, with a 「Good news!」 notice over the
  editor, and adds nothing to the timeline. So these are left during the wait like the Launcher ones (R7 sat
  through about 57 min of them: Micro Cinema ×3, AI Anime Video ×2). The row's 「where the result lands」 step is
  answered on the way back: reopen the same project and read its tracks against what they held at Generate (note
  them before leaving, and what the rows run meanwhile added). If a result is ever found on the timeline, record it
  on the row and wait in place for that tool from then on.
- **The wait plan (2026-12-21).** `phases.json` › `wait_plan` pairs each of those generations with the opening,
  source and 「press every control」 rows of the next entry (run.md › *Rows for the wait*). Every AI tool here
  charges at its Generate press (AI Anime Video at 「Generate for ~N」, before the trim page), so the controls row's
  「no credits are taken」 holds beside it. **If the pill differs between that row's first and last reading (user,
  2026-12-21, REQ-047):** open Mine › credit pill › 「Credit Details」 and account for every line since the first
  reading (a failed generation reads 「Generation failed, credits returned +N」 against the tool's 「−N」 line), and
  check logcat `totalRemain` agrees; the row passes that step only when no line is from its own presses.
  The next entry's generation is not
  started inside it when both are Reel Creator (one generation at a time, as *Reel Creator on Android*).
- **Waited for in place:** a generation whose row looks at the progress page or at the tool page before the result
  is ready, a generation that writes to the timeline (Text to Speech, AI Voice Changer, AI Cartoon, AI Sketch and
  the other style effects, AI Anime on a clip: all under a minute), Text to Image and AI Art (under 90 s), timing
  rows, and any row with Wi-Fi off. A row that is left once the task shows in its list says where it landed in its
  result.

### Reel Creator on Android

- **Use the wait is on for Opus only (user, 2026-12-16; run step 9).** For Reel Creator Opus a segment runs its
  `phases.json` › `while_waiting` rows during a generation. For **Reel Creator AI Transition it stays off**: wait for
  every generation in place and run no other row meanwhile; its rows stay parked in `while_waiting_off`, and the
  bullets below do not apply to it.
- **A generation goes on after its page is left (user, 2026-12-16; run step 9, *Use the wait*).** Reel Creator (AI
  Transition and Opus) generates on the server: the task finished after its page was left, and after the app was
  closed from the app switcher, with one charge. So a segment runs its `while_waiting` rows during a wait, except in
  a round whose note says 「no rows during the wait」. Not checked on iOS.
- **Finding the result.** Recent Task (the history icon on the Reel Creator Home), or AI Magic › My Artwork › Reel
  Creator: the new card shows 「View」 when it is done. The 「Good news!」 notice can come up over any page: note the
  time, tap Close and finish the row in hand. Do not tap its View, which opens the result with a new back stack.
- **One generation at a time.** Start the next one only when the last shows 「View」: two at once take longer.
- **The five-generation timing rows may use the wait.** Their upload and processing times come from the app's task
  cache and logcat, never from when the card was looked at, so this replaces 「timing rows wait in place」 for them.
  Wait for the first of the five in place and say in the result which generations had rows running meanwhile. If
  those are clearly slower than the first, say so and do not judge the average from them.
- **Waited for in place:** rows that watch the card, the notice or the push; rows with Wi-Fi off or the app closed;
  and generations started from the editor or the AI Magic tab, whose rows check the way back.

### AI Mini Drama on Android

- **New messages below the screen (user, 2026-11-06, REQ-107).** The AI Mini Drama chat pins the sent message to the
  top and lets the reply and its cards grow below it without following (R-250, R-485; ↓ R-088, R-274), so a new card
  or its lower lines can be off screen and missing from the page source. Every wait or check for something new in a
  chat taps ↓ first: `waitfor "…" --bottom` (taps ↓ each round it shows), `expect "…" --bottom`, or `bottom` on its
  own (seen on 2611061: `button_mini_drama_scroll_bottom`, no content-desc). Leave `--bottom` off only in the rows
  that test the scrolling itself (R-088, R-250, R-274, R-279, R-457, R-485), where tapping ↓ is a step of the case.
- **Drags taken as taps (2026-10-30, REQ-066).** The AI Mini Drama description box opened its editor instead of
  scrolling under `drag` and `adb input swipe`: use `fingerdrag`.
- **Debug info and session export (user, 2026-11-03, REQ-068).** AI Mini Drama has a Pink-like switch: on the 「Hi I'm
  your AI Drama Assistant」 page, keep tapping the top row with two fingers between Back and the credit icon until the
  toast 「Tap for debug info: ON」; the Create Your Drama page's top bar then turns yellow (like Stage). Tapping the top
  of a chat box (Storyboard Result, Story Outline…) opens a menu whose download button exports the session; the
  popup asks whether to include media (bigger file), EXPORT shows a toast with the path (default under Download).
  This is how to get a session's `blueprint.json` (the app's private files are not readable over adb). Scripted
  (2026-11-03): `debug-info on|off` (from the assistant page; reads the toast), `debug-export [OUT] [--media]` (from a
  drama chat; pulls the zip the toast names into OUT, default `<run dir>/exports/`), and the recipe
  `do library/pdr/ai-mini-drama/android/recipes/export-session.steps "<History title>" [OUT]` (assistant page →
  drama → export). The zip holds `blueprint.json`, `blueprint_versions/V*.json`, `host_inputs/`, `engine_events/`,
  `chat_history.json`, `perf/`; attach it (or its blueprint) to the eBug batch folder. Export without media unless
  the media is needed.
  Debug info stays off in test runs unless a case needs it. Export a finding's session when the finding is made,
  before any reinstall or `pm clear`: both wipe History (the A7 blueprints for DRA262610P0420 / P0421 were lost to
  the A7-j reinstalls, 2026-11-03).

## eBug drafts from a run (`ebugs.md`)

- **`ecl_product` example.** iOS: "PowerDirector Mobile for iOS" (`product.json`).
- **Feature name in the pool.** Video Enhance tickets are filed as 「AI Video Enhance」 and as 「Video Enhance」:
  search both (`dedupe` does).
