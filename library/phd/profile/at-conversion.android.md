# PhotoDirector Android: tables to AT

Read with `at-conversion` (`node scripts/profile.ts phd at-conversion --platform android`), for Android tables only
(`node scripts/at.ts phd/<feature> <command>`). Everything here was read from the AT repo the user gave on
2026-12-15: `CyberLink-Team/qadm-phd-android` at commit `c84404a` (2026-12-03), cloned for the reading only. Where a
checkout on this computer is newer, its own files win; read this again from it and update the tables below. The
iOS suite is another repo of another shape (`at-conversion.ios.md`); nothing is shared.

## The AT repo

- **`qadm-phd-android`** (`product.json` › `at.android`): Appium (UiAutomator2) + pytest + Allure on the team's
  older ATFramework layout, run on a Windows Jenkins agent against one phone. It holds **two suites of the same
  layout**, each with its own copy of the framework, pages and locators (a locator added to one is not in the other):
  - **`phda_sft_gai/`**: the GenAI features (the Launcher's AI photos / AI videos entries, credits, My AI
    Artwork), 27 scenario files `test_aPHD_SFT_Scenario_G<NN>_<NN>_<NN>_<feature>.py`. **Spec agent v2 tables are
    mostly these features: a conversion goes here unless the table below says the other suite.**
  - **`phda_sft/`**: the editor (adjustments, beautify, text, collage, camera, IAP), 38 scenario files
    `test_aPHD_SFT_Scenario_<NN>_<NN>[_<NN>].py`, several features in one file.
- **Framework: `scenario`.** How its tests are written is `at-conversion/references/code-scenario-android.md`; the
  checklist format is `references/checklist-android.md` › *A scenario suite*. `at.ts` writes the scenario file from
  `flow.json` › `scenario` (`id`, `suite`: `gai` or `sft`, `sibling`) with the file and class patterns of
  `product.json` › `at.android[0]`; its first `code` and every `check` take `--at-repo <the checkout's folder>`.
- **Its own agent guides** are in the repo (`.claude/skills/`): `sft-step-to-testcase` (a step list to method
  scaffolds), `sft-testcase-implement` (filling a scaffold, probing the phone for a missing locator),
  `sft-test-refactor`, `sft-test-debug`. With a checkout on this computer, read the first two before writing:
  they are newer than the snapshot in the code reference. They answer in Traditional Chinese by their own rule;
  that rule is the repo owner's and does not change how this repo reports.
- **No secret is copied.** The repo holds a network-share password in `SFT/test_material/update_materials.bat`
  and an ECL token file name in `.gitignore`; neither is read into this repo or written into a converted test.
- Besides tests the repo carries its own copies of `ebug-draft-generator` and `ebug-tr-filer`; this repo's are the
  ones to use here.

## Which scenario file walks which feature (at `c84404a`)

The feature's reference is its scenario file and its locator class (`pages/locator/edit.py` or `main.py`, a class
named after the feature): read both whole before the flow and before the code.

**`phda_sft_gai/ATFramework_aPHD/SFT/`**

| Feature (`@allure.feature`) | Scenario file | Methods | Table in this repo |
|---|---|---|---|
| Installation, Permission | `…_01_01_installation.py`, `…_03_01_permission.py` | 9 | |
| Credit | `…_G00_01_01_credit.py` | 15 | |
| AI Headshot (create, in the editor, edit / select) | `…_G00_01_02_ai_headshot_create.py`, `…_G01_01_09_ai_headshot.py`, `…_G02_01_02_ai_headshot.py` | 39 | |
| AI Anime Video (create, save / full view) | `…_G00_01_04_ai_anime_video_create.py`, `…_G02_01_04_ai_anime_video.py` | 16 | |
| Character Motion Swap | `…_G00_01_05_character_motion_swap.py` | 16 | |
| AI Video Try On | `…_G00_01_06_ai_video_try_on.py` | 35 | |
| AI Group Shot | `…_G00_01_07_ai_group_shot.py` | 24 | |
| Cinematic Reel Creator | `…_G00_01_08_cinematic_reel_creator.py` | 33 | (not `phd/creative-reel`, which is a different feature: user, 2026-12-17) |
| AI Scene | `…_G01_01_01_ai_scene.py` | 13 | |
| AI Replace | `…_G01_01_05_ai_replace.py` | 29 | `phd/ai-replace-ref-image-ux` |
| AI Background | `…_G01_01_06_ai_background.py` | 14 | `phd/ai-background` |
| AI Expand | `…_G01_01_07_ai_expand.py` | 29 | |
| AI Hairstyle | `…_G01_01_08_ai_hairstyle.py` | 52 | (not AI Hair Color: `phd/ai-hair-color-custom` has no test) |
| AI Face Swap | `…_G02_02_03_ai_face_swap.py` | 34 | |
| Style Transfer | `…_G02_02_04_style_transfer.py` | 17 | |
| AI Hair Volume | `…_G02_02_05_ai_hair_volume.py` | 22 | |
| AI Art | `…_G02_02_06_ai_art.py` | 54 | |
| Image to Video | `…_G02_02_07_image_to_video.py` | 183 | `phd/i2v-reuse`, `phd/i2v-bgm-info-tooltip` |
| AI Glow Up | `…_G02_02_08_ai_glow_up.py` | 20 | |
| AI Try On | `…_G02_02_09_ai_try_on.py` | 48 | |
| AI Creative Studio | `…_G02_02_11_ai_creative_studio.py` | 35 | `phd/ai-creative-studio`, `phd/ai-creative-studio-inspiration` |
| AI Edit Agent | `…_G02_02_13_ai_agent.py` | 60 | `phd/ai-edit-agent` |
| My AI Artwork | `…_G03_01_my_ai_artwork.py` | 211 | `phd/my-ai-artwork-category-list` |

**`phda_sft/ATFramework_aPHD/SFT/`** (the editor; a file holds several features, found by `@allure.feature`)

| Area | Scenario files | Table in this repo |
|---|---|---|
| Installation; Permission, Settings, Feedback; Camera | `…_01_01`, `…_03_01`, `…_04_01`, `…_04_02` | |
| Edit: Adjustment, Fisheye, Perspective, Removal; Clone, Crop & Rotate, Move; AI Enhance, Deblur, Denoise; Quick Action | `…_05_01_01` … `…_05_01_04` | `phd/ai-enhance` → `…_05_01_03` |
| Adjustment (Curve, Saturation, Sharpness, HSL, Dehaze, HDR, Grain, Temperature & Tint, Vignette) | `…_05_03_01` … `…_05_03_03` | |
| Filter, Glitch, Splash; Blur Tool, Mosaic; InstaFill, Invert, Mirror, VHS; Overlays | `…_05_04`, `…_05_04a_01`, `…_05_04a_02`, `…_05_05` | |
| Beautify (all), Body Reshape, AI Relight | `…_05_07_01` … `…_05_07_04` | |
| Text; Add Image; Frame; Sticker, Save; Live (Dispersion, Sky, Elements, Bokeh…); Background; Focus | `…_05_08_01`, `…_05_08_02`, `…_05_11` … `…_05_19` | |
| Text Bubble; Cutout, Pen Tools; Animation; Collage | `…_06_01_01`, `…_06_01_02`, `…_06_02`, `…_06_03` | `phd/cutout` → `…_06_01_02`; `phd/scrollable-collage`, `phd/swipe-collage`, `phd/swipe-collage-custom` → `…_06_03` |
| IAP; ID Photo; Subscribed Item Test | `…_07_01`, `…_09_01`, `…_11_01` | |

No test walks batch editing, C2PA, the autosave dialog, the feature room title or the sale pages: those take the
shared screens from the nearest sibling scenario and their own from the table's run. A feature with a file gets a
**new scenario block in that file**, written as added lines for the suite's owner to merge; a feature with none
gets a new file whose id is the owner's to settle (the next free `G<group>_<NN>_<NN>` of its group). Never replace
the owner's file (`at.ts export` refuses when the checkout already holds the scenario's id in a file: the blocks
are then merged by hand, on the user's word).

## How a scenario runs

- Each class's `initial` fixture creates the driver and starts the app once; **methods run in file order on that
  one session, with no dependency markers**: a failed method does not skip the next, so a method that starts a new
  walk begins with `self.driver.start_app(self.main.package_name)` and its entry sequence, and one that may find a
  leftover dialog opens with `exist_click` on its dismiss button.
- **Entry from the Launcher:** `self.main.enter_ai_photos(L.main.main_ui.ai_magic.<feature>)` (it closes an ad,
  the IAP page and the 「continue editing」 dialog, opens AI photos and scrolls to the tile), `enter_ai_videos(…)`
  for the video features, `enter_edit_mode()` and the `toolbar_enter_…` methods of `self.edit` for the editor.
- **Tier and credits are debug switches**, never a purchase or a sign-in: `self.main.enable_subscriber()` /
  `disable_subscriber()` and `enable_fake_credit_uuid()` in the app's debug settings (the files that need them
  keep small `_set_subscriber` helpers). A section 「… as a subscriber」 sets the switch in its first steps, the
  checklist says so, and the last step restores the free state for the scenarios after it.
- **「Don't show again」 is never ticked** unless the row is that tap: the suite's own first-run checks depend on
  a clean state (its files note which case ticks one).
- The older files number each case with a UUID for the owner's TR report (`_start` / `_end`); a converted method
  has none. Every converted method carries `# AI Generated` after its `def` line, the suite's rule.
- **The run line**, from the repo root with Appium 1.x up (`localhost:4723/wd/hub`):
  `python -m pytest "phda_sft_gai/ATFramework_aPHD/SFT/<file>.py" -k "<section slug>" -s`. A full run is each
  suite's `main.py` (it takes the TR's build and mails a report); that is the owner's.

## The phone and its photos

- One phone (serial `R5CX30YHZHV`, the default `--udid`), the app started in English (US). Its model was not
  given.
- **Three albums, three different things:**
  - **`00PHDa_Testing_Material`** (`self.main.test_material_folder`, on `/sdcard/DCIM/`): `jpg.jpg`, `png.png`,
    `bmp.bmp`, `gif.gif`, `red-eye.jpg`, `2023-09-22-18-09-31-043.jpg`.
  - **`00PHDa_Testing_Material_Avatar`**: `1.jpg` … `10.jpg`, the portraits.
  - **「Sample Photos」**: the app's built-in album. When a row says 「sample photos」 it is this one, by its
    name; picking from the material album instead gives another photo (and 「No face detected.」 on a portrait
    feature).
- Photos are picked **by album and position**, not by file name: `self.main.select_an_album(<name>)`, then
  `self.main.select_a_photo_of_album(<n>, '<mode>')`; take the mode word and the index from the feature's own
  scenario. A case that needs a photo none of the albums has names it `# TODO: add <file> to the AT material`.
- `01PHDa_Testing_Material` holds ground-truth pictures the older editor cases compare with
  (`ground_truth_photo`); a converted check uses a before / after `CompareImage` instead, which needs no stored
  picture.

## Not known yet (ask before depending on it)

- **The team's checklist sheet for PhotoDirector Android.** None was given: the suite's input is an `[Action]` /
  `[Verify]` step list. `checklist.xlsx` uses the same sheet layout as the other suites, titled
  `PhotoDirector Android <Feature> Standard Functional Test`.
- **Where results are read.** Allure per TR on the Jenkins agent and an HTML report per TR in `SFT/check_list/`;
  no job address was given, so the Dashboard's Regression (AT) tab does not read it.
- **The phone's model and Android version**, and which of the two suites' owners takes a converted block.

## Converted tables (P1, 2026-12-17)

New files, ids proposed here and the owner's to settle: `G00_01_09` creative-reel, `G02_02_16` ai-hair-color-custom,
`G03_02` genai-autosave-dialog (suite `gai`); `06_04` batch-editing, `07_02` xmas-ny-sale (suite `sft`). Blocks to merge into
an existing file: `G01_01_05` ai-replace-ref-image-ux, `G02_02_07` i2v-reuse, `G03_01` my-ai-artwork-category-list,
`06_01_02` cutout, `06_03` swipe-collage. None has run on the AT phone.

- **Pick a free id by class name, not file name:** the `gai` suite's class names do not all match their files
  (`…_G00_01_07_ai_group_shot.py` holds `Test_SFT_Scenario_G02_02_14`, and Cinematic Reel Creator's class is `…_G02_02_15`).
