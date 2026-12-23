# PowerDirector iOS: tables to AT

Read with `at-conversion` (`node scripts/profile.ts pdr at-conversion --platform ios`), for iOS tables only
(`node scripts/at.ts pdr/<feature> <command> --platform ios`). Everything here was read from the checkout the user
pointed to on 2026-12-15: `AT_PDRi` (`BiaggiLi-cl/AT_PDRi`) at commit `2de7025` (2026-10-07, 「Fix the SFT iOS rows
from the final 16.8.0 run」). Where the checkout on this computer is newer, its own files win; read this again from
it and update the table below. What both platforms share (the workbook, look-alike names) is in `at-conversion.md`.

## The AT repo

- **`AT_PDRi`** (`product.json` › `at.ios`): Appium 3 + XCUITest + pytest, Page Object + Flow, Allure and
  ReportPortal. Its README, `docs/` and comments are in Traditional Chinese and English. Android branches survive
  in `conftest.py` and `locator_type.py`, but the Android tests were removed (2026-09): only iOS is kept.
- **Framework: `pom-chain`, the iOS shape.** How its tests are written is
  `at-conversion/references/code-pom-chain-ios.md`; the checklist format is `references/checklist-ios.md` › *A Page
  Object suite*. `at.ts … --platform ios` writes the skeleton into `tests/new_sft_ios/` with the class suffix
  `_sft_ios` (`product.json` › `at.ios[0]`), and checks it; pass `--at-repo <the AT_PDRi folder>` to `check` so the
  suite's own locators count as seen.
- **Two suites**, both collected by `pytest tests`:
  - `tests/new_sft_ios/` (SFT): `test_00` … `test_19`, one file per feature, each following one sheet of the
    workbook row by row; `test_99` clears My Artwork at the end. **A converted feature goes here**, as
    `test_<next number>_<feature>_ios.py` (`test_20` at `2de7025`; the number is the suite owner's to settle).
  - `tests/new_bft_ios/` (BFT): `test_00` … `test_27`, one basic walk per feature. The SFT tests took their first
    locators from the BFT test of the same feature: read it too when a feature has one.
- **No secret is copied.** `pytest.ini` holds a ReportPortal key and `config/secrets.json` a sandbox purchase
  password; neither is read into this repo or written into a converted test.

## Which test walks which feature (at `2de7025`)

The feature's reference is its own test file: read it whole before the flow and before the code (its module
docstring lists how iOS differs from the Android sheet; its top holds the locators).

| Feature | SFT file (`tests/new_sft_ios/`) | Classes · steps | BFT file (`tests/new_bft_ios/`) |
|---|---|---|---|
| Install, first launch, preferences, second launch | `test_00_install_from_testflight_ios.py`, `test_01_launch_preference_ios.py`, `test_02_second_launch_ios.py` | 4 · 43 | `test_00` … `test_02` |
| Image to Video | `test_03_image_to_video_ios.py` | 5 · 427 | `test_03_image_to_video_ios.py` |
| Text to Image | `test_04_text_to_image_ios.py` | 6 · 807 | `test_21_text_to_image_ios.py` |
| AI Art | `test_05_ai_art_ios.py` | 4 · 299 | `test_05_ai_art_ios.py` |
| AI Anime Video | `test_06_ai_anime_video_ios.py` | 4 · 343 | `test_07_ai_anime_video_ios.py` |
| AI Anime | `test_07_ai_anime_ios.py` | 2 · 67 | `test_22_ai_anime_ios.py` |
| AI Cartoon | `test_08_ai_cartoon_ios.py` | 3 · 97 | `test_23_ai_cartoon_ios.py` |
| AI Sketch | `test_09_ai_sketch_ios.py` | 3 · 174 | `test_24_ai_sketch_ios.py` |
| AI Video Upscaler | `test_10_ai_video_upscaler_ios.py` | 4 · 450 | `test_13_ai_video_upscaler_ios.py` |
| HQ Audio Denoise | `test_11_hq_audio_denoise_ios.py` | 3 · 80 | `test_25_hq_audio_denoise_ios.py` |
| Video Enhance (`pdr/video-enhance`) | `test_12_video_enhance_ios.py` | 4 · 239 (shortcut, AI Magic, timeline master, timeline PiP) | `test_06_video_enhance_ios.py` |
| Super Slow Motion | `test_13_super_slow_motion_ios.py` | 3 · 85 | `test_27_super_slow_motion_ios.py` |
| VIP Benefits | `test_14_vip_benefits_ios.py` | 1 · 80 | |
| Replace Background | `test_15_replace_background_ios.py`, `test_19_replace_bg_favorites_ios.py` | 6 · 136 | `test_10_replace_bg_ios.py` |
| Text to Video | `test_16_text_to_video_ios.py` | 3 · 387 | |
| Talking Avatar | `test_17_talking_avatar_ios.py` | 1 · 346 | |
| Photo Enhance | `test_18_photo_enhance_ios.py` | 1 · 30 | `test_09_photo_enhance_ios.py` |
| BFT only | | | Character Motion Swap (`test_04`), Auto Captions (`08`), Adjust Speed (`11`), Trim (`12`), Voice Changer (`14`), Fix Shake (`15`), Facial Mosaic (`16`), Facial Reshape (`17`), Body Effect (`18`), AI Magic entries (`19`), AI Music Generator (`20`), Speech Enhancer (`26`) |

No test walks Reel Creator, AI Mini Drama, the AIGC watermark, the Recent task model info or the sale pages: for
those the shared screens come from `src/core/ios_locators.py` and the feature's own from the table's run. A feature
with a test already (Video Enhance) is extended **in that file's shape**, as new classes for the suite's owner to
merge; never replace the owner's file (`at.ts export` refuses when the feature's file is already in the checkout
with other content: the classes are then merged by hand, on the user's word).

## How a test starts and ends

- The class fixture terminates and activates the app before every class but runs **no onboarding on iOS**
  (`LaunchFlow` is Android-only). The first step of every section, `Launch AP → Enter launcher`, is the file's own
  `_relaunch()`: `terminate_app`, `activate_app`, `self.home.dismiss_dialogs()`, then assert
  `self.home.is_on_home_page()`.
- A section returns to the Launcher with the file's `_go_home()` (`BasePage.navigate_to_home()`, which answers the
  「Sure You Want to Leave?」 dialog while a generation runs).
- An autouse guard brings the app under test back to the front before every test; a step that drives another app
  on purpose (the store sheet, TestFlight) is marked `@pytest.mark.allow_foreign_app`.
- Markers the suite registers: `perf`, `reset_app`, `allow_foreign_app`. `pytest-dependency` drives the chains.
- **The run line:** `PLATFORM=ios pytest ./tests/new_sft_ios/<file> --device=iphone17Air` (without `PLATFORM=ios`
  the conftest falls back to Android). A whole SFT run takes about 20 hours.

## The phone

- **iPhone 17 Air, iOS 26.1** (`--device=iphone17Air`; five older iPhones are also in `config/capabilities.json`).
- **Signed in to a Pro+ account with AI credits.** The Mine tab showing 「Free」 and 「Claim offer」 means the sandbox
  subscription lapsed and hundreds of tests stop at the paywall. A full run's `test_02` tops credits up with a
  sandbox purchase; a converted test buys nothing. A section 「… as a Free user」 cannot be set up by the suite
  today: say so in `left_out` or under 「Needs on the phone」, and ask before depending on it.
- **File names are shown in the media room** (Preferences › File Name in Media Library; `test_01` turns it on in a
  full run). Without it every pick by name fails: a section run alone says so under 「Needs on the phone」.
- For the QA iPhone follow `preferences.md` › *QA app resets*. The suite's `test_00` reinstalls from TestFlight on the AT phone; that is the owner's run.

## Test files

- Album **`00PDRa_Testing_Material`**, shown in the picker as **AT** (`album_at`,
  `mediaRoom.collectionViewCell.tab=album_indicator_AT`; `MediaPickerPage.select_album(test_folder)` maps the
  name). It has the Android album's name but **not its files**: the list is `product.json` › `at.ios[0].material`
  (only what the repo says is on the phone; the album was not read on the phone).
- Names come from `src/core/file_names.py`: `video_ai_source` (`ai_source.mov`, 4 s, 9:16, with audio) is the
  default source video; `video_mp4`, `video_mov`, `video_slow_motion` (no audio) for the longer ones;
  `video_short_9_16` / `video_short_16_9` are the shortest AI Video Upscaler accepts (it refuses 5 s and under);
  `photo_jpg`, `photo_png`, `photo_bmp`, `photo_gif`, `photo_test_face`, `photo_test_full_body`.
  `video_9_16`, `video_16_9`, `video_speech` and `video_noise` are **not on the iPhone**: never name them.
- A cell is picked by file name, case-insensitively (the picker shows `mp4.MP4`):
  `self.media.select_file_name(name)`, or the file's own `_select_photo` / `_select_source_video` helper, which
  falls back to the first cell only where the row does not depend on which file it is.

## Elements the suite shares (`src/core/ios_locators.py`)

| What | Locator | Notes |
|---|---|---|
| Back, on any screen | `btn_back` | a long OR of every back / close button name the suite has met; reuse it, do not write another |
| Home | `btn_home` | |
| Leave while generating | `btn_leave_confirm` | both dialog buttons share one name: told apart by label |
| Media room | `media_room_open`, `tab_photo`, `video_switch`, `album_indicator`, `album_at`, `btn_next`, `media_picker_ok` | the album chip carries the album in its element **name**, not its label |
| Feature entry on the Launcher or the AI tool list | a predicate on the cell title's name **and** label, in the feature's file (`entry_<feature>`) | the cell name changed in 16.6.0: keep both names |
| Demo page | `shortcutDemo.UILabel.title`, `shortcutDemo.UIButton.action` (「Try it Now」) | not every feature has one on iOS |
| System dialogs | `btn_allow`, `btn_allow_access_to_all_photos` | |

Element names are structural (`<viewController>.<Class>.<property>`), so they do not change with the language;
labels do. A screen under a dialog stays in the tree with `visible == false`.

## Not known yet (ask before depending on it)

- **The album's full contents** on the AT iPhone, and whether `photo_9_16.jpg`, `9_16.jpg`, `photo_16_9.jpg` and
  `hdr.jpg` are in it.
- **Where the iOS results are read**: no Jenkins job address was given, and the iOS suite shares the Android
  suite's ReportPortal project and launch name, so the Dashboard's Regression (AT) tab does not read it.
- **Who settles a new file's number** and merges converted classes into a file that exists: the suite's owner.
- **Which iOS tables can be converted** (2026-12-15): `pdr/ai-mini-drama` and `pdr/aigc-watermark` have a finished
  full run; the other iOS tables have none, and `material` refuses until one has. Neither feature has a test in the
  suite, so both would be new files.
