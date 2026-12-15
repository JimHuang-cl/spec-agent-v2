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
