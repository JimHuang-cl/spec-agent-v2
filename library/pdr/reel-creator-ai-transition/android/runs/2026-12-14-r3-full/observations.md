# Observations — R3 (2026-12-14-r3-full)

- **O-1 (R3-a, TC-005).** The Stage CMS serves six Reel Creator Home rows again on 2026-12-14 (Trending, Year-End Recap,
  Cinematic, Transitions, Daily, Sport); R2 had only Cinematic and Transitions (KP-244). Cinematic's order changed:
  Micro Cinema, Handheld Camera, Fast Cut, One-Take Shot, Horror Movie, Time Lapse. Still no 「2-10 Photos」 template:
  「Photos & Videos」 templates (Paper Play, Year in Pages, Retro Poster, Cover Story) stand in. Evidence:
  screenshots/TC-005-step1.png, TC-005-step2.png, TC-015-*.
- **O-2 (R3-a, segment start).** The PDRA account reads Free (Mine 「Free」, 626 credits, purchase bucket): the Pro test
  subscription has lapsed again. On Free the Pro paywall opens by itself at some launches (KP-074), which stops replay
  lists that relaunch (TC-004, TC-008). Pro was not bought: no R3-a row needs Pro. Evidence: screenshots/R3-a-mine-start.png.
- **O-3 (R3-a, tooling).** While a Reel Creator template preview plays, every UiAutomator find / page read waited the
  10 s idle timeout (els ~11 s) and `id iv_back` / `id iv_tutorial` hung for minutes (TC-012, TC-022 replays).
  Fixed in scripts/device-android.ts: the session sets waitForIdleTimeout 0 (els 0.4 s). Takes effect for new sessions
  (`restart`); set live on this session by hand once.
- **O-4 (R3-a, TC-010 / TC-011).** The tap command reads the page source before pressing, so a press meant for the
  ~3 s first-time hint can land after it fades; use `burst X Y 1` (no source read) and long, early swipes for hint rows.
  New recipe recipes/signin-after-pm-clear.steps does the pm clear sign-in on a Free account.
- **O-5 (R3-b, TC-025).** Media access was not granted at the R3-b start (R3-a's last `pm clear` came after its
  grant-all): the first 「Use」 showed 「File access permission is required」 and the system prompts (zh-Hant phone
  locale), allowed by the run. The system prompt's buttons did not take a `lbl 允許` press (no change); a tap at their
  coordinates did. Evidence: screenshots/TC-025-step2.png, TC-025-perm.png.
- **O-6 (R3-b, fixtures).** The newest photos on the A55 (All, sorted by date) are synthetic colour-bar test images,
  so every grid pick in R3-b was one of them (no 「different subjects」). Enough for Add Media and preview rows; a
  generation row (R3-c) that needs real subjects should pick from an album such as Camera. Evidence:
  screenshots/TC-025-step2c.png.
- **O-7 (R3-b, TC-035).** On 2612101 Memory Quest's Add Media (「Photos & Videos」) shows its bottom panel at 0 picks:
  「0/40 files · Video 00:00 / 05:00」 with Next, unlike the photo-count templates (no panel until the first pick,
  DRA262612P0083). Evidence: screenshots/TC-035-step2b.png.
- **O-8 (R3-c, TC-061).** The first time ‹ was tapped on the credit page opened by 「Generate」 with too few credits (the
  open that granted 「3 Credits Received」), it opened a 「VIP Benefits」 page and then a PowerDirector Launcher stacked
  above the credit page (Project2Activity › CreditPurchaseActivity › CineStoryActivity); system Back did nothing
  there and the preview page could only be reached again by a relaunch. After the relaunch ‹ and system Back both
  returned to the preview page (TC-061, TC-132). 1 of 2; not seen in R1 / R2. Evidence: screenshots/TC-061-step1b.png,
  screenshots/TC-061-step1c.png, actions.jsonl (04:20:34Z tap on btn_back).
- **O-9 (R3-d, TC-088 / TC-091 / TC-094) contradicts KP-245.** After a Reel Creator reel generated from an editor
  entry (Global AI Magic, Photo and PIP Photo first-layer button), Back to the editor showed 「00:05/00:05」 with the
  playhead at the project's end, 3 of 3: not past the end as KP-245 and DRA262612P0191 record (00:07–00:10/00:05 in
  R2), but still moved from 00:00 where it was before the visit. Clips, selection and Undo unchanged (KP-112). Same
  build 2612101; the reels were Travel Recap (0:10) as in R2. Evidence: screenshots/TC-088-3editor.png,
  TC-091-3editor.png, TC-094-3editor.png.
- **O-10 (R3-d, TC-085, tooling).** The replay list `replay/TC-085.steps` passed (✓ 11 steps) but its screenshots were
  taken mid-transition (no wait after each tap), so steps 3–5 were checked again by hand. A replay list should wait
  for the screen to settle before each `shot` (scripts/replay.ts).
- **O-8 settled at the wrap-up (R3-d): not an app defect.** The R3-c log (logs/R3-c-20261214-122414/logcat-live.txt)
  shows an FCM push at 12:20:30.838 local (「Check out new VIP exclusive content just for you!👉」, Link
  `pdr://click_vip_room`) and, at 12:20:34.79 (the moment of the ‹ tap, 04:20:34Z in actions.jsonl), SplashActivity
  starting with `mNavigateTargetNotificationDeepLink = pdr://click_vip_room`: the tap on ‹ at the top-left landed on
  the push's heads-up banner, which opened the VIP room and the Launcher above the credit page. Nothing to draft; a run
  should close or wait out a heads-up banner before tapping the top bar.
