## Segment B — Samsung SM-A5360

- Build: 17.0.0.2612081 (`build`: versionName 17.0.0, versionCode 2612081, installed 2026-12-09 17:48), the official release APK, installed fresh
- Server: Stage (yellow Launcher bar, `[AID]Stage_Server`; `/sdcard/cyberlink/PDR/testserver.config` present, empty)
- Account: cltqauiap2@gmail.com (Pro)
  - It was Free after sign-in. I bought the Pro test subscription from the app's own page (Mine › Claim offer › NT$1190/Year ›
    Continue). The Google Play sheet showed 「Test card, always approves」 and 「This is a test subscription … You will not be charged」
    (SKU `yearly_sub_usd34.99_yfree_202307`).
  - After that, Mine reads 「Pro — You're on the highest plan」 and 100 monthly credits were added.
- Setup:
  - First launch: 「Get Started」, notifications Allow, the IAP page closed.
  - Sign-in: Mine › User Sign in › Google signed in straight away, with no password and no Chrome sheet (「You're signed in」).
  - Permissions: File access › Next › music Allow, photos and videos 「Allow all」.
- Credits: 28234 after Pro → 28069 at the end. 165 spent: five 2-credit tasks on a 1.0 s clip, and five 31-credit tasks on a 30 s
  720p clip. Of the 31-credit tasks, two succeeded and three failed and are still charged. The server refunds failed tasks about 3 h later (KF-003).
  The sixth run, failed before the session, cost nothing.
- Evidence of setup: screenshots/17.0.0.2612081_SETUP_01_play_test_sheet.png, _SETUP_02_mine_pro_tier.png
- Helper: `tools/wifi-off-on-upload.sh`. It turns Wi-Fi off through `device-android.ts wifi off` the moment logcat prints
  「Upload to S3: start」. Used for DRA262611P0083 (b).

### DRA262611P0089 — FIXED
- Steps: Launcher › AI Video Enhance › Try It Now › Add Media. I tapped these from folder `spec-agent-v2-ve`, sorted by Name ascending:
  - ve-000050 (0.500 s)
  - ve-000090 (0.900 s)
  - ve-000100 (1.000 s)
  
  Then folder `QA-TC307-nonmp4` › TC307-nonmp4.mkv. Lengths are from ffprobe on the files pulled from the phone.
- What happened:
  - **0.5 s and 0.9 s:** the toast 「This video is too short. Try to import another one.」 shows and Add Media stays (Setup not opened).
  - **1.0 s:** opens the Setup panel (30fps · 720p, 00:00/00:01).
  - **MKV:** opens the Setup panel (30fps · 360p, 00:00/00:30, Enhance 30).
  - **Thumbnails:** none is greyed, the < 1 s clips and the MKV included, as the updated spec E1 says (Figma 405-1108).
- Evidence: screenshots/17.0.0.2612081_DRA262611P0089_01_0.5s_too_short_toast.png, _02_0.9s_too_short_toast.png,
  _03_1.0s_opens_setup.png, _04_mkv_opens_setup.png; 17.0.0.2612081_DRA262611P0089_log.txt
- RD note: Add Media had no minimum-length check, so a < 1 s video opened Setup below its 1 s trim minimum → tapping one now shows the
  too-short toast and doesn't open Setup. Thumbnails are not greyed and MKV stays allowed (E1).
- Side effects: none seen.
  - Places checked: the toast is readable on the grey toast background and is not clipped (2 lines).
  - The grid's thumbnails and durations are unchanged, and Add Media scrolls and takes taps after the toast.
  - A ≥ 1 s clip and an MKV still open Setup.
  - The 1.0 s file reads 「Selected Length 00:02」 and Enhance costs 2. That is the known padded-track rounding (KF-001, a
    ffmpeg file whose track is 1.033 s), not this fix.

### DRA262611P0435 — FIXED
- Steps:
  - Launcher › AI Video Enhance › Try It Now › 1.0 s clip › Enhance, three times. After each, Recent opened and I left it once each way:
    ‹, system Back, ⌂.
  - With PowerDirector notifications off (`phone-settings.ts … off`): Enhance › 「Turn on notifications」 prompt › Later › Recent › ‹.
  - The panel's History icon › Recent › ‹.
- What happened:
  - After Enhance, Recent opens by itself with ‹ (`btnBack`) top left and ⌂ (`btnHome`) top right, plus 「Manage」, the 1 Year notice
    and the Processing… card.
  - ‹ and system Back both return to the panel with its clip and settings kept. The panel stayed behind: logcat shows
    `onBackInvoked` on VideoEnhanceRecentTasksActivity, then VideoEnhanceSetupActivity `stopped(false)`.
  - ⌂ opens the Launcher.
  - Notification-prompt path: after 「Later」, Recent opens with ‹ and ⌂, and ‹ returns to the panel.
  - The History icon path is unchanged: ‹ and ⌂, and ‹ returns to the panel.
- Evidence: screenshots/17.0.0.2612081_DRA262611P0435_01_recent_after_enhance_back_home.png, _02_back_returns_to_panel.png,
  _03_home_opens_launcher.png, _04_recent_after_notification_prompt.png, _05_notification_prompt.png;
  17.0.0.2612081_DRA262611P0435_log.txt
- RD note: after Enhance, Recent opened with the entry's back type (only ⌂ from the Launcher) and the panel closed → Recent now opens as a
  feature page with ‹ and ⌂ after Enhance and after the notification prompt, and the panel stays open behind it.
- Side effects: none seen. Places checked:
  - Recent's header: ‹ and ⌂ are not overlapping, the title is not clipped, and 「Manage」 and the notice are placed as before.
  - The History icon path, and the panel after returning (clip, Selected Length and the Enhance price are kept).
  - The Launcher after ⌂.
- Not checked: the prompt's 「Turn On」 button. The prompt showed only once per app session (after 「Later」, the next Enhance went straight
  to Recent). The Later branch reaches the same Recent.

### DRA262611P0083 — FIXED
- Steps: all on a 30 s 720p clip (31 credits). The Recent list was read after every step.
  - (a) Enhance › Cancel during 「Video uploading… 0%」 › Leave (18:05:50).
  - (b1) Enhance › Home during the upload, back after 30 s.
  - (b2) Enhance with Wi-Fi turned off at 「Upload to S3: start」, then Wi-Fi back on.
  - (b3) Enhance with Wi-Fi off 2 s after the tap, before the session call.
- What happened:
  - **(a) Leave:** back on the panel. The History icon 5 s later shows the task at the top as a failed card: Error icon,
    「2026/12/09」, 「AI Video Enhance 1209」 and 「View Details」. It has no Retry and no length (no 「3961:06:40」).
    View Details › 「An Error Has Occurred — Credits have been refunded…」.
  - **(b1) Home:**
    - In the background, the upload ended in `SocketException: Broken pipe`.
    - On return, the panel shows. Recent has the failed card with View Details and no Retry, the case the 2611301 verify failed (Retry).
  - **(b2) Upload failed by Wi-Fi off:**
    - The upload failed (`Broken pipe`, then `Failed to connect`).
    - Recent opened by itself with the failed card on top: Error, date, View Details, no Retry.
  - **(b3) Session call failed:** same failed card (`UnknownHostException`), no charge.
  - **Other failed cards:** all four look the same (Error, date only, View Details), with no Retry anywhere in the list.
  - **Normal tasks:** the two successful 31-credit tasks went Processing… → 「View」 with 「0:31」. 「View」 opens Original/Result 00:30 with
    Save Result / Add to Timeline / Enhance More. The five 1 s tasks also ended with 「View」.
- Evidence: screenshots/17.0.0.2612081_DRA262611P0083_01_failed_card_after_leave.png, _02_failed_card_after_home.png,
  _03_failed_card_after_wifi_off_upload.png, _04_recent_all_failed_cards_and_successes.jpg; 17.0.0.2612081_DRA262611P0083_log.txt
- RD note:
  - Root cause: Leave during upload marked the task failed only after the upload finished, and a session call or upload that failed in
    the background (Home) left Retry.
  - Solution: the task is marked failed at once on Leave and when the run ends, and a failed call or upload marks it failed before
    Recent opens: a failed card (Error, date, View Details) with no Retry.
- Side effects: none seen. Places checked:
  - Failed cards: the Error icon, date and View Details button are aligned and not clipped, and the card height matches the other cards.
  - View Details › error dialog › OK.
  - Successful cards and their result page.
  - Recent list order (newest first) and the panel after each failure.

### Other observations (not part of any verdict)
- **O-B1 Failed tasks stay charged; the dialog says refunded.** The tasks failed by Leave, Home and Wi-Fi at upload stayed charged
  (−31 each; log `totalRemain` 28193 → 28162 → 28131, 28100 → 28069, no refund by 18:12). Their View Details already says
  「Credits have been refunded.」 This is the known delayed server refund (KF-003, about 3 h later); read the ledger again later.
  The Leave dialog itself warns 「the credits will not be restored」, which contradicts View Details for the same task.
- **O-B2 The upload keeps running after Leave.** After Leave, the cancelled upload kept running and finished with `upload response
  code->200` at 18:06:04, 14 s after Leave. The card stayed Error. Parked as I-113.
- **O-B3 A completed upload closes the open Leave dialog.** On the first Leave try, the upload finished (8.6 s for 4.4 MB) while
  「Sure You Want to Leave?」 was open. Recent then opened by itself and the dialog was gone, and the task went on processing normally.

### Restored
- PowerDirector notifications: back on (`phone-settings.ts … status`: granted, app-op allow).
- Wi-Fi: on, connected to 17F_QA_Wifi_5G.
- Add Media sort: back to Date / Descending (changed to Name / Ascending for the fixtures).
- Left on purpose:
  - Signed in as cltqauiap2@gmail.com, Pro test subscription active (renews on the test schedule).
  - Media, music and notification permissions granted.
- The app is on the Launcher. Logs are in B/logs/B-20261209-181229/.
- No language, orientation or appearance change. The other phone (R5CXA1FBTFJ) was not touched.

CHECKPOINT B done 2026-12-09 18:16
