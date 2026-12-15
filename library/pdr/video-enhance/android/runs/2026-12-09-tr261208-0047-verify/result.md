# TR261208-0047 verify — 17.0.0.2612081, Samsung SM-A5360 / Android 15

Server: Stage. Account: cltqauiap2@gmail.com (Pro) from Segment B on; Segment A ran signed out (Free) on the re-signed debuggable APK.
Verdicts: OK 8 (P0385, P0083, P0089, P0378, P0379, P0406 with Note, P0426, P0435), Fail 0. Credits spent: 165 (B) + 94 (C).
QR: filed as [QR261210-0002](https://ecl.cyberlink.com/IF3/qr/BPM/FormView/QR261210-0002) on 2026-12-10 (OK=8, Fail=0); evidence on each eBug; receipt qr-receipt.json.

## Segment A — Samsung SM-A5360

- Build: 17.0.0.2612081 (`build`: versionName 17.0.0, versionCode 2612081), the TR's APK re-signed debuggable
- Server: Stage (yellow Launcher bar, `[AID]Stage_Server`)
- Account: signed out (Free), 0 credits. Sign-in with the phone's Google account failed (below), so no account e-mail can be given.
- App language English, portrait, font scale as found. Measurements from page-source bounds, dp = px × 160 / 450.

### Before the bugs: two environment problems
1. **Dead phone proxy (fixed by the coordinator with the user's approval).** Until 17:12 every connection on the phone went
   to `127.0.0.1:8877`. The coordinator ran `settings put global http_proxy :0` and turned Wi-Fi off and on. After that, logcat showed no 8877 errors.
2. **The re-signed debuggable build cannot sign in or buy anything.**
   - Mine › User Sign in › Google: Chrome reaches 「You Are All Set!」 on mauth-stage.cyberlink.com (no password asked).
     The app then logs `CreditSystemManager: [updateAfterLogin] bindMember failed` and stays signed out. Tried 4 times (Mine, ☰, I2V's
     「Sign in to get your credits back」), including after a fresh `launch`.
   - My Credits › Buy More › 500 credits: 「Unofficial Version — We couldn't verify your app installation. Purchases are
     unavailable.」 No Google Play sheet appears, so the test purchase can't be made either.
   - Result: the balance stays at 0 (complimentary daily credits already 「Claimed」). No reel, I2V or T2V result can be
     generated on this build.
   - Evidence: screenshots/17.0.0.2612081_BLOCKER_03_unofficial_version_purchase.png, _04_google_signin_all_set.png,
     _02_menu_signed_out_free.png; 17.0.0.2612081_SIGNIN_log.txt.

### DRA262610P0385 — FIXED
- Steps: AI Mini Drama › template 「Forbidden Office Romance」 › Make my version › English / No captions › Generate (free) ›
  Characters Result › Replace (Choose Character) › Filter icon. Filters tried: 「My characters only」, 「Other」 + 「Arab」, then Clear filters, then 「Female」.
- What happened:
  - Both no-match filters show the chip row, then the 「Create my character」 tile, then below it the empty state: 「No characters match this filter」 /
    「Try a different filter, or create your own character.」 / 「Clear filters」 (ids `…_filter_empty_title/_message/_clear`).
  - Clear filters removes the chips and brings back the full character grid; reopening Filter shows everything reset
    (My characters only unchecked, no gender or ethnicity picked).
  - 「Female」 shows its characters and no empty state.
- Evidence: screenshots/17.0.0.2612081_DRA262610P0385_01_my_characters_only_empty_state.png, _02_other_arab_empty_state.png,
  _03_clear_filters_restored.png, _04_female_matches.png
- RD note: when filters matched nothing, the grid drew only the Create tile → it now shows the Figma §13.27 empty state below the Create tile, and Clear filters clears the filters.
- Side effects: none seen. Places checked: the title is white and bold and the message is grey on the dark panel, both readable; nothing clipped
  or overlapping; the empty state sits centred below the tile; the Create tile is unchanged; the filter chip with ✕ is unchanged. One step past the fix
  (Clear filters → grid) works. The empty state's position was not compared to Figma 5014-26418 pixel by pixel (Figma not opened).

### DRA262611P0406 — HOLD (needs a decision: the template card no longer has the button)
- Steps: Cinematic Reel Creator › Trending cards (Paper Play, Color Rush, Retro Poster, Pixel Play, Fashion Edit, Show
  Time) and Cinematic cards (One-Take Shot, Handheld Camera, Micro Cinema, Time Lapse, Fast Cut, Horror Movie). Then the impact places:
  AI Magic › AI Art (Image to Image) and Image to Video › Template.
- What happened:
  - On 2612081 no Cinematic Reel Creator template card has an Import button. Every card, the 「1 Photo」 templates included, shows the blue
    「Use」 CTA (`tv_use`) of the Reel Creator layout, and 「Use」 opens Add Media.
  - The bug's lower-case symptom is gone: the APK's English string `add_a_photo` is now 「Import a Photo」, with no 「Import a photo」 left
    (`aapt2 dump strings`).
  - AI Art's import box reads 「Import a Photo」 and fits (`tv_add` 281 × 74 px, centred in the 968 px box).
  - Image to Video › Template reads its own string 「Import a Photo of 1 Character」 on Sleigh Express, Ghost Step, Dune Skating and Egg Thief.
    It fits (504 px), and the case was already right. Image to Video › Custom's import tile has no label.
- Why not FIXED: the Expect Result is a card button that reads 「Import a Photo」 (Design CineStory, arrow 108:15190
  「Import a Photo」 → Add Media), and the card now shows 「Use」. That matches neither the Design nor the old button. The user should decide whether
  「Use」 is the intended new CTA (Reel Creator Design 26.11). If it is, the ticket is OK, since the string fix is in and shows where it is still used.
- Evidence: screenshots/17.0.0.2612081_DRA262611P0406_01_crc_1photo_card_reads_Use.png, _02_crc_photos_videos_card_Use.png,
  _03_ai_art_import_a_photo.png, _04_i2v_template_own_string.png
- RD note: the shared Import button's English string was 「Import a photo」 → now 「Import a Photo」, translations unchanged.
- Side effects: none seen in AI Art (box text centred, not clipped).

### DRA262611P0426 — FIXED (reached through the editor's Add Music, same Music library home)
- Steps: the filed path (Cinematic Reel Creator › generate a reel › View › Edit Music) needs 70 credits, and this build cannot
  sign in or buy credits. So I took the other way into the same Music library home page: New Project › 3 s clip › Next ›
  Add Music. It has the same tabs (Creator Music, Meta, AI Music Generator) and the same ids (`first_recycler_view`,
  `second_recycler_view`, `first_see_all`, `personal_area`). Read bounds on Creator Music and on Meta.
- What happened:
  - **Creator Music:** By Theme and By Mood grids run x 46 → 1032 px. Left margin 46 px = 16.4 dp, right 48 px = 17.1 dp.
    「See All」 ends at 1034 (16.4 dp) and the Personal Library row's last tile at 1035 (16 dp).
  - **Meta:** By Genre and By Mood have the same bounds (46 → 1032).
  - Tiles are 306 × 173 px with even 34 px gaps. Not stretched, captions not clipped.
  - The filed build ended about 25 pt from the right; now the grids line up with See All and Personal Library within 1 dp.
- Evidence: screenshots/17.0.0.2612081_DRA262611P0426_01_creator_music_grid_17dp.png, _02_meta_grid_17dp.png; bounds in
  A/music_creator_els.txt, A/music_meta_els.txt
- RD note: the tiles had a fixed size, so the grids stopped short on wide screens → tiles now size to the width and end in line with See
  All and Personal Library.
- Side effects: none seen. Places checked: both tabs, tile images not distorted, caption text inside each tile, See All
  not overlapped, Personal Library row unchanged.
- Not checked: the Edit Music entry inside a Cinematic Reel Creator result (no reel could be generated).

### DRA262611P0378 / DRA262611P0379 — English side-effect check: HOLD
- No I2V or T2V result exists for this signed-out ID: My Artwork shows 「No creations yet」 and the Reel Creator history 「No videos yet」.
  None could be generated, because the balance is 0 and sign-in and purchases are blocked on this build (above). So the English 87 dp Regenerate button was not seen.
- RD note: the Regenerate button was a fixed 87 × 28 dp with no line limit → now wrap_content, minWidth 87 dp, 12 dp padding,
  maxLines 1, on the I2V and T2V result pages (portrait / land / sw480dp-land).

### For Segment C
No I2V or T2V result is on the phone, and none can be made on this build. Segment C needs one of these:
- the official (not re-signed) APK, so sign-in and purchases work; or
- an account already signed in with results; or
- the user signing in by hand.

When results exist, the result pages are reached from Image to Video (Launcher › Image to Video) › history icon (top right, `ivHistory`) › task › View, Text To Video should be the same (its history icon was not opened).

### Other observations (not part of any verdict)
- O-1 The Mini Drama template chat ran storyboard and characters signed out with 0 credits, then stopped at 「Not enough
  credits — 42 credits needed」. A drama 「Forbidden Office Romance」 was left at the characters stage.
- O-2 The I2V entry shows 「Sign in to get your credits back」 each time it opens while signed out.

### Restored
- Wi-Fi is on (17F_QA_Wifi_5G).
- Media permissions were granted to the app when Add Media asked (Allow); they are left granted.
- Language, orientation and appearance were not changed. No settings or debug switches were changed.
- An empty scratch project was left from the Add Music check.
- The app is on the Launcher (AI Magic › My Artwork). Logs are pulled to A/logs/.

CHECKPOINT A done 2026-12-09 17:46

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

## Segment C — Samsung SM-A5360

- Build: 17.0.0.2612081 (`build`: versionName 17.0.0, versionCode 2612081, installed 2026-12-09 17:48), the official release APK
- Server: Stage (yellow Launcher bar, `[AID]Stage_Server`)
- Account: cltqauiap2@gmail.com (Pro). At the end, Mine read 「Pro — You're on the highest plan」.
- Credits: 28069 at the start, 27975 at the end, so 94 spent:
  - I2V, Pixverse V6, 5 s: 20
  - T2V, Wan 2.7, 720p, 5 s: 25
  - Cinematic Reel Creator 「One-Take Shot」, 1 photo: 48
  - Video Enhance, 1 s clip: 1
- Measurements come from page-source bounds: dp = px × 160 / 450 (2.8125 px per dp).
- Helper: `tools/crop.py`, which crops a screenshot to a pixel box so the Regenerate / Description area can be looked at closely.

### English side-effect check (P0378 / P0379 fix): no side effect
- Steps:
  - I made one I2V result (Custom, Pixverse V6, the inspiration prompt, a gallery photo) and one T2V result (Wan 2.7, 720p, 「A red balloon floats over a quiet park at sunset」).
  - I opened each from its history icon › View, in portrait and in landscape.
- What happened:
  - **I2V portrait:** `regenerate_button` 「Regenerate」 is 756,1834 245 × 79 px, which is **87.1 × 28.1 dp**, on one line.
    `description_content` ends at x 711, so there is a 45 px (16 dp) gap before the button. The description wraps to 2 lines, nothing overlaps.
  - **I2V landscape:** the button is 245 × 79 px (87.1 × 28.1 dp) at 1873,772, and the description ends at 1828 (16 dp gap). Both are whole.
  - **T2V portrait:** same values as I2V (245 × 79 px, description ends at 711).
  - **T2V landscape:** can't be reached on a phone. TextToVideoProduceActivity is locked to portrait in the manifest
    (`screenOrientation=1`, aapt2 dump), and the screen stayed 1080 × 2400 with rotation forced to landscape. RD's land / sw480dp-land
    layouts for T2V apply only on devices that allow landscape (tablets). Parked as I-115.
- Evidence: screenshots/17.0.0.2612081_ENGLISH_01_i2v_regenerate_87dp_portrait.png, _02_i2v_regenerate_87dp_landscape.png,
  _03_t2v_regenerate_87dp_portrait.png; bounds in C/i2v_en_port_els.txt, C/i2v_en_land_els.txt, C/t2v_en_port_els.txt.

### DRA262611P0378 — FIXED
- Steps: `launch --lang pl`, then the I2V result page (history › 「Wyświetl」) in portrait and landscape, then the T2V result page in portrait. T2V landscape can't be reached on a phone (see above).
- What happened:
  - **I2V portrait:** 「Wygeneruj ponownie」 is on one line and not cut. The button grew to 382 × 79 px (135.8 × 28.1 dp, so 12 dp padding
    each side). The description narrowed to 495 px (it was 632 in English) and ends 45 px (16 dp) before the button. It wraps to 2 lines
    and doesn't overlap the button.
  - **I2V landscape:** the button is the same 382 × 79 px on one line. The description narrowed to 395 px and is not overlapped. In this width the
    English prompt needs 3 lines, so it ends in 「…th…」 after 2 lines (see Other observations).
  - **T2V portrait:** the button is 382 × 79 px on one line. The description is 495 px wide, wraps to 2 lines whole, and is not overlapped.
  - Filed symptom (the second line cut off at the bottom of a fixed 87 × 28 dp button): gone on every page that can be reached.
- Evidence: screenshots/17.0.0.2612081_DRA262611P0378_01_i2v_polish_portrait.png, _02_i2v_polish_landscape.png,
  _03_t2v_polish_portrait.png; bounds in C/i2v_pl_port_els.txt, C/i2v_pl_land_els.txt, C/t2v_pl_port_els.txt
- RD note:
  - Root cause: the Regenerate button had a fixed 87 × 28 dp size with no line limit, so the Polish label wrapped and was cut.
  - Solution: wrap_content, minWidth 87 dp, 12 dp horizontal padding and maxLines 1 in the portrait / land / sw480dp-land layouts of the I2V and T2V result pages. The description narrows as the button grows.
- Side effects: none that breaks the layout. Places checked:
  - In English, both pages keep the 87 dp button.
  - The button's height stays 28 dp.
  - The 16 dp gap from the description is kept.
  - The Description title, Full Editor / Save and the Share row are unchanged.
  - The one visible effect is the description's ellipsis in Polish landscape (below).

### DRA262611P0379 — FIXED
- Steps: `launch --lang uk`, then the I2V result page (「Перегляд」) in portrait and landscape, then the T2V result page in portrait.
- What happened:
  - **I2V portrait:** 「Перегенерувати」 is on one line, with no mid-word break. The button is 326 × 79 px (115.9 × 28.1 dp). The description narrowed to 551 px,
    2 lines, whole, ending 45 px (16 dp) before the button.
  - **I2V landscape:** the button is 326 × 79 px on one line. The description is 451 px wide, 2 lines, whole.
  - **T2V portrait:** the button is 326 × 79 px on one line. The description is 551 px wide, 2 lines, whole.
  - Filed symptom (「Перегенер-увати」 broken mid-word inside the 87 dp button): gone.
- Evidence: screenshots/17.0.0.2612081_DRA262611P0379_01_i2v_ukrainian_portrait.png, _02_i2v_ukrainian_landscape.png,
  _03_t2v_ukrainian_portrait.png; bounds in C/i2v_uk_port_els.txt, C/i2v_uk_land_els.txt, C/t2v_uk_port_els.txt
- RD note: same root cause and solution as P0378.
- Side effects: none seen. Places checked:
  - Button height and gap, as for P0378.
  - In Ukrainian landscape, 「Повний редактор」 on Full Editor fits with about 16 px on each side, tight but not cut.
  - English is unchanged (above).

### DRA262611P0426 — FIXED; this segment adds the filed path
- Steps:
  1. Cinematic Reel Creator › Cinematic › 「One-Take Shot」 (1 photo) › Use › a gallery photo (bicycle) › Generate (48 credits).
  2. The reel was done after about 10 min. I opened history › View › Quick actions 「Edit Music」, which opens Music (Creator Music / Meta / AI Music Generator).
  3. I read the bounds on Creator Music and on Meta.
- What happened:
  - **Creator Music:**
    - By Theme and By Mood (`first_recycler_view` / `second_recycler_view`) run 46 → 1034. Each row's last tile ends at 1032: a right margin of 48 px = **17.1 dp**, left 46 px = 16.4 dp.
    - Both 「See All」 end at 1034 (16.4 dp).
    - The Personal Library row's last card (`card_recent`) ends at 1035 (16 dp).
  - **Meta:** By Genre and By Mood have the same bounds: tiles 46 → 1032, See All ends at 1034.
  - Tiles are 306 × 173 px with even 34 px gaps. Captions are inside the tiles, and the art is not stretched (looked at both tabs).
  - These are the same values Segment A read on the editor's Add Music page, so both entries to the music library home agree. The grids line up with
    See All and Personal Library within 1 dp. The filed build ended about 25 pt from the right.
- Evidence: screenshots/17.0.0.2612081_DRA262611P0426_05_reel_result_edit_music_entry.png, _03_reel_edit_music_creator_grid.png,
  _04_reel_edit_music_meta_grid.png (with A's _01 and _02); bounds in C/p0426_creator_els.txt, C/p0426_meta_els.txt
- RD note: the tiles had a fixed size, so the grids stopped short on wide screens → the tiles now size to the width and end in line with See All and Personal Library.
- Side effects: none seen. Places checked: both tabs; tile art and captions; See All not overlapped; the Personal Library row
  unchanged; the reel result's Quick actions row still opens Music.

### DRA262611P0435 — stays FIXED (Segment B); 「Turn On」 branch HOLD
- Steps:
  1. Force-stopped the app.
  2. `phone-settings.ts notifications R5CTB22S05Y --feature pdr/video-enhance off` (read back: granted=false, app-op ignore).
  3. Relaunched › AI Video Enhance › Try It Now › 1 s clip › Enhance (1 credit).
- What happened:
  - The 「Turn on notifications」 prompt didn't show. After 「Video uploading… 100%」, the upload dialog closed (18:27:43.8) and Recent opened straight away
    (18:27:43.9) with no dialog window in between. Recent had ‹ (`btnBack`) and ⌂ (`btnHome`), and ‹ returned to the panel with its clip
    (logcat `onBackInvoked` on VideoEnhanceRecentTasksActivity, then VideoEnhanceSetupActivity `stopped(false)`).
  - So the prompt shows once per install (KF-020). Segment B spent it with 「Later」, and a force-stop and relaunch don't bring it back. The only
    ways to see it again are `pm clear` or a reinstall, and the brief forbids both.
- Why HOLD for 「Turn On」 only: the prompt's 「Turn On」 button could not be reached on this install. Every other branch RD names passed in B:
  after Enhance, after the prompt (「Later」), and from History. The run gave Recent with ‹ / ⌂ and ‹ back to the panel once more here.
  To close it, run 「Turn On」 on a fresh install, or accept the Later branch as covering the same code path. Both lead to the same Recent page.
- Evidence: screenshots/17.0.0.2612081_DRA262611P0435_06_no_prompt_after_relaunch_recent.png; 17.0.0.2612081_DRA262611P0435_log.txt
  (Segment C block at the end). Parked as I-116.
- RD note: after Enhance, Recent opened with the entry's back type (only ⌂ from the Launcher) and the panel closed → Recent opens as a feature page with ‹ and ⌂ after Enhance and after the notification prompt, and the panel stays behind.
- Side effects: none seen (Recent header, the panel after ‹).

### Other observations (not part of any verdict)
- **O-C1 Reel Creator card read 「Retry」 while its photo was still uploading.**
  - Right after Generate on 「One-Take Shot」 (18:23:05), Reel Creator Recent opened with the new card showing 「Retry」 and 00:08, and no Processing state.
  - Logcat shows the upload still running: `Upload to S3: start` 18:23:05, finish 18:23:10, then `apply effect … 200` 18:23:10.6.
  - By 18:23:21 the card read Processing… and later View. One task was made and charged once (48).
  - This is the Reel Creator twin of P0083's state problem, outside this TR's scope. If the user wants it filed, recheck it first.
  - Evidence: screenshots/17.0.0.2612081_OTHER_C1_reel_card_retry_during_upload.png.
- **O-C2 Long prompts are cut to 2 lines next to a long Regenerate label.** In Polish landscape, the I2V description (the English prompt
  「Gracefully moves a hand to gently brush through the hair」) shows 「…to gently brush through th…」 with an ellipsis after 2 lines. RD says long labels
  make the description narrower. Whether a 2-line limit with an ellipsis is the design for this area isn't stated. In English and Ukrainian the same prompt fits in 2 lines.
- **O-C3 Video page stalls UiAutomator.** The Reel Creator template preview (a playing video) kept Appium's `lbl` waiting past 120 s. Taps there went
  through `adb input tap`.

### Restored
- App language: back to the phone's default (`launch` without --lang; `get-app-locales` reads `[]`).
- Orientation: portrait, auto-rotate back on (accelerometer_rotation 1, user_rotation 0, as found).
- PowerDirector notifications: back on (`status`: granted, app-op allow, channel DEFAULT).
- Wi-Fi was not changed.
- Left on purpose:
  - The I2V, T2V, Reel Creator and Video Enhance results in their Recent lists.
  - An empty scratch project, opened by mistake (a 「Pro」 label tap hit 「New Project」).
- The other phone (R5CXA1FBTFJ) was not touched. Logs are in C/logs/C-20261209-183518/. The app is on the Launcher.

CHECKPOINT C done 2026-12-09 18:37
