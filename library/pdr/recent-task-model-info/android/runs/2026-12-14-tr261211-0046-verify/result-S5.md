# Result S5 — TR261211-0046 verify, MUI bugs (17.0.0.2612111, SM-A5360 / Android 15, Stage, cltqauiap2 Free)

2026-12-14 12:33–12:45. Build read 2612111 at start; media volume 0; Wi-Fi never turned off. Same method as S4: each
language set with `launch --lang <tag>` (per-app language), then My Artwork › rows › Recent page › View › result page;
`locale <tag>` used in place only on the AI Anime Video tips page and the AIGC Watermark info sheet. Fixtures from
S1/S3: I2V 「Custom 1」 (Pixverse V6), T2V 「Custom 1–5」 (Wan 2.7), Reel Creator tasks. No credits spent (27,698
throughout). RTL (ar-SA, he-IL) layout not judged (KP-151).

## DRA262611P0390 [ARA] Image to Video name

**Verdict: OK (proposed)** — Image to Video reads 「تحويل الصورة إلى فيديو」 on My Artwork and its Recent page, matching
「تحويل النص إلى …」.

RD note: string maintenance → `menu_image_to_video` / `shortcut_demo_image_to_video` = 「تحويل الصورة إلى فيديو」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork I2V row | تحويل الصورة إلى فيديو | تحويل الصورة إلى فيديو | yes |
| I2V Recent page title | تحويل الصورة إلى فيديو | تحويل الصورة إلى فيديو | yes |
| Sibling rows (unchanged) | تحويل النص إلى صورة / فيديو | تحويل النص إلى صورة / تحويل النص إلى فيديو | yes |

Evidence: `17.0.0.2612111_DRA262611P0390_myartwork_rows.png`, `17.0.0.2612111_DRA262611P0390_i2v_recent.png`.
Side effects: none seen (row and title one line; Recent title clear of ‹).

## DRA262611P0391 [VIT] My Artwork, tool names, Home, Full Editor

**Verdict: OK (proposed)** — every string shows RD's text (Microsoft VIT rule, first word capitalised only).

RD note: string maintenance → My Artwork 「Tác phẩm của tôi」, 「Ảnh thành video」, 「Văn bản thành ảnh」, 「Văn bản thành
video」, Home 「Trang chủ」, Full Editor 「Trình chỉnh sửa đầy đủ」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork tab | Tác phẩm của tôi | Tác phẩm của tôi | yes |
| I2V row / Recent title | Ảnh thành video | Ảnh thành video / Ảnh thành video | yes |
| T2I row | Văn bản thành ảnh | Văn bản thành ảnh | yes |
| T2V row / Recent title | Văn bản thành video | Văn bản thành video / Văn bản thành video | yes |
| Bottom bar Home | Trang chủ | Trang chủ | yes |
| I2V result › Full Editor | Trình chỉnh sửa đầy đủ | Trình chỉnh sửa đầy đủ | yes |

Evidence: `17.0.0.2612111_DRA262611P0391_myartwork.png`, `…_myartwork_rows.png`, `…_t2v_recent.png`, `…_i2v_recent.png`, `…_result.png`.
Side effects: 「Trình chỉnh sửa đầy đủ」 wraps to two lines (「…đầy / đủ」) inside its button, centred, not clipped; tab,
rows, titles and bottom bar fit one line.

## DRA262611P0392 [PLK] Sentence case, 「Wyświetl」

**Verdict: OK (proposed)** — all seven filed labels show RD's strings.

RD note: string maintenance → 「Moje prace」, 「Tekst na obraz」, 「Tekst na wideo」, 「Obraz na wideo」,
`ai_video_anime_view_button` 「Wyświetl」, `share_video` 「Udostępnij wideo」, `shortcut_full_editor` 「Pełny edytor」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork tab | Moje prace | Moje prace | yes |
| T2I row | Tekst na obraz | Tekst na obraz | yes |
| T2V row / Recent title | Tekst na wideo | Tekst na wideo / Tekst na wideo | yes |
| I2V row / Recent title | Obraz na wideo | Obraz na wideo / Obraz na wideo | yes |
| Recent card View (I2V, T2V) | Wyświetl | Wyświetl | yes |
| Result share title | Udostępnij wideo | Udostępnij wideo | yes |
| Result Full Editor | Pełny edytor | Pełny edytor | yes |

Evidence: `17.0.0.2612111_DRA262611P0392_myartwork_rows.png`, `…_i2v_recent.png`, `…_t2v_recent.png`, `…_result.png`.
Side effects: none seen (「Wyświetl」 fits its pill; 「Wygeneruj ponownie」 fits its box). See Other observations
(「Ulepszanie Wideo AI」).

## DRA262611P0393 [TRK] Text to Video name, 「Görüntüle」

**Verdict: OK (proposed)** — Text to Video reads 「Metinden Videoya」 on My Artwork and its Recent page; View reads 「Görüntüle」.

RD note: string maintenance → `text_to_video_title` 「Metinden Videoya」, `ai_video_anime_view_button` / `display_mode_settings` 「Görüntüle」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork T2V row | Metinden Videoya | Metinden Videoya | yes |
| T2V Recent page title | Metinden Videoya | Metinden Videoya | yes |
| Recent card View | Görüntüle | Görüntüle (all 5 cards) | yes |
| Sibling I2V row (unchanged) | Resimden Videoya | Resimden Videoya | yes |

Evidence: `17.0.0.2612111_DRA262611P0393_myartwork_rows.png`, `17.0.0.2612111_DRA262611P0393_t2v_recent.png`.
Side effects: none seen (「Görüntüle」 fits the pill).

## DRA262611P0394 [HEB] Image to Video name

**Verdict: OK (proposed)** — Image to Video reads 「תמונה לסרטון」 on My Artwork and its Recent page.

RD note: string maintenance → `menu_image_to_video` / `shortcut_demo_image_to_video` 「תמונה לסרטון」 (+ models title, Video to Video).

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork I2V row | תמונה לסרטון | תמונה לסרטון | yes |
| I2V Recent page title | תמונה לסרטון | תמונה לסרטון | yes |

Not checked: `open_intro_image_to_video_models_title`, `template_video_to_video_title` (outside the filed path).
Evidence: `17.0.0.2612111_DRA262611P0394_myartwork_rows.png`, `17.0.0.2612111_DRA262611P0394_i2v_recent.png`.
Side effects: none seen.

## DRA262611P0395 [SVE] Cinematic Reel Creator name (+ Wan 3.0 description, CMS)

**Verdict: OK (proposed), orchestrator to decide on the CMS names** — the strings RD changed are no longer shown on 17.0:
the app's own places all use 17.0's short name 「Reelskapare」, so the APK side has one name. The AI Magic card and the
Launcher shortcut (CMS, KP-012) still read 「Cinematic Reel-skapare」 and 「Filmiska reels」.

RD note: `main_title_page_4`, `menu_cine_story`, `cine_story_notify_description`, `recent_task_delete_content_cine_story`,
`cine_story_tutorial_title` → 「Filmisk reel-skapare」; the model description is CMS → to be filed separately to PM/PMA.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork row | Filmisk reel-skapare | Reelskapare (17.0 short-name string) | not reached |
| Reel Creator Recent page title | Filmisk reel-skapare | Reelskapare | not reached |
| Recent › Välj › Ta bort dialog (`recent_task_delete_content_cine_story`) | …från Filmisk reel-skapare efter… | Du kan inte återställa resultatet från Reelskapare efter att det tagits bort. … | not reached (17.0 string) |
| Tool ? tutorial (`cine_story_tutorial_title`) | Vad är Filmisk reel-skapare? | Vad är Reelskapare? | not reached (17.0 string) |
| AI Magic card (CMS, record only) | — | Cinematic Reel-skapare | not judged |
| Launcher shortcut (CMS, record only) | — | Filmiska reels | not judged |
| I2V › Modell › Wan 3.0 description (CMS, record only) | — | filmiska videor med stark karaktärskonsekvens och livstrogna ansikten (still lower case) | not judged |

The delete dialog was cancelled (Avbryt); nothing deleted. Notification (`cine_story_notify_description`) not checked
(needs a finished generation).
Evidence: `17.0.0.2612111_DRA262611P0395_aimagic.png`, `…_myartwork_rows.png`, `…_crc_recent.png`, `…_crc_delete_dialog.png`,
`…_crc_tutorial.png`, `…_models.png`.
Side effects: none seen.
For the orchestrator: the filed "two names" symptom now lies between CMS (AI Magic 「Cinematic Reel-skapare」, Launcher
「Filmiska reels」) and the app (「Reelskapare」); RD's Solution does not touch CMS. Either OK for RD's part (as S4's
P0387/P0384 CMS parts) or a separate CMS ticket like the Wan 3.0 description.

## DRA262611P0396 [DAN] 「Billede til video」, 「Generér igen」

**Verdict: OK (proposed)** — Image to Video reads 「Billede til video」; the Description button reads 「Generér igen」 on
both I2V and T2V result pages.

RD note: `menu_image_to_video` / `shortcut_demo_image_to_video` 「Billede til video」; `regenerate_btn` (+ mini-drama
strings) 「Generér igen」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork I2V row | Billede til video | Billede til video | yes |
| I2V Recent page title | Billede til video | Billede til video | yes |
| I2V result › Description button | Generér igen | Generér igen | yes |
| T2V result › Description button | Generér igen | Generér igen | yes |

Evidence: `17.0.0.2612111_DRA262611P0396_myartwork_rows.png`, `…_i2v_recent.png`, `…_i2v_result.png`, `…_t2v_result.png`.
Side effects: none seen (button fits its pill, prompt text not overlapped). Credit pill read 「--」 on the da-DK launch
(known per-language launch quirk, no effect).

## DRA262611P0397 [UKR] Share row 「Facebook」

**Verdict: OK (proposed)** — the result page share row reads 「Facebook」 (Latin) beside 「YouTube」 on I2V and T2V results.

RD note: string maintenance → UKR `Facebook` = 「Facebook」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| I2V result share row | Facebook | Facebook | yes |
| T2V result share row | Facebook | Facebook | yes |

Evidence: `17.0.0.2612111_DRA262611P0397_i2v_result.png`, `17.0.0.2612111_DRA262611P0397_t2v_result.png`.
Side effects: none seen (label centred under its icon).

## DRA262611P0398 [KOR] Photo tips button 「확인」

**Verdict: OK (proposed)** — the shared string `tooltips_dialog_btn_got_it` reads 「확인」 on the AIGC Watermark info
sheet; the filed Cinematic Reel Creator photo tips sheet no longer exists on 17.0 (cannot be reached).

RD note: `tooltips_dialog_btn_got_it` (+ `mini_drama_got_it`, `mini_drama_generation_failed`, a Video Enhance notice) = 「확인」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| Cinematic Reel Creator photo tips sheet (filed) | 확인 | — no sheet (Micro Cinema template page: name, description, 사용, 사진 1장, 0:08 only) | not reachable |
| AIGC Watermark info sheet button | 확인 | 확인 | yes |
| AI Anime Video tips page button (different string) | — | 계속 (Continue) | n/a |

Evidence: `17.0.0.2612111_DRA262611P0398_aigc_info.png`, `17.0.0.2612111_DRA262611P0398_crc_template_no_tips.png`,
`17.0.0.2612111_DRA262611P0398_anime_tips.png`.
Side effects: none seen (button text centred).
Note: if the orchestrator wants the filed place itself, this is Hold like S4's P0399/P0400; I propose OK because the
fixed string shows RD's value where the app still uses it and the filed sheet is gone.

## DRA262611P0401 [MAY] Photo tips heading 「Cadangan」

**Verdict: OK (proposed)** — the AI Anime Video tips page's first heading (`ai_video_anime_recommendation`) reads
「Cadangan」; the Cinematic Reel Creator sheet (`ai_scene_recommendation`) cannot be reached on 17.0.

RD note: `ai_scene_recommendation` / `ai_video_anime_recommendation` = 「Cadangan」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| Cinematic Reel Creator photo tips heading 1 (`ai_scene_recommendation`) | Cadangan | — no sheet | not reachable |
| AI Anime Video tips heading 1 (`ai_video_anime_recommendation`) | Cadangan | Cadangan | yes |
| AIGC Watermark info button (record only) | — | Faham | n/a |

Evidence: `17.0.0.2612111_DRA262611P0401_anime_tips.png`, `17.0.0.2612111_DRA262611P0401_aigc_info.png`.
Side effects: none seen (heading beside its bar; tile captions wrap to two lines, not clipped).

## Shared photo tips strings for S4's held bugs

AI Anime Video tips page reached free from the editor (Project 12-14 › select the video clip › 이펙트/Effects › AI Anime
Video; nothing generated, closed with Back, project untouched). AI Magic › AI Anime Video › Try it opens the credit page
directly (「Generate for 40」), with no tips — not tapped.

| Bug | Expected (RD) | AI Anime Video tips page | AIGC Watermark info sheet button |
|---|---|---|---|
| P0399 ITA 「Ho capito」 (`tooltips_dialog_btn_got_it`) | Ho capito | headings Consiglio / Evita, button Continua (other string) | **Ho capito** — yes |
| P0400 JPN 「OK 例」「NG 例」 (`ai_video_anime_recommendation/avoid`) | OK 例 / NG 例 | **OK 例 / NG 例** — yes | OK |

Evidence: `17.0.0.2612111_DRA262611P0399_aigc_info.png`, `17.0.0.2612111_DRA262611P0399_anime_tips.png`,
`17.0.0.2612111_DRA262611P0400_anime_tips.png`, `17.0.0.2612111_DRA262611P0400_aigc_info.png`.
Proposed for the orchestrator: P0399 OK and P0400 OK on the same reasoning as P0398/P0401 (filed sheet gone; the
shared strings show RD's values where the app still uses them). `ai_scene_recommendation/avoid` (the Reel Creator
copies) cannot be seen on 17.0 in any language.

Can the filed Cinematic Reel Creator sheet be reached? No: ko-KR › 시네마 릴 크리에이터 › 시네마틱 row › 마이크로 시네마
template page shows no tips element (page source searched for tip/팁/recommend); S4 already walked every row's template
pages, the picker, the preview page and ? in ja-JP and it-IT.

## Other observations

- Polish My Artwork row for AI Video Enhance reads 「Ulepszanie Wideo AI」 (title case) while the rows P0392 fixed are
  sentence case (`17.0.0.2612111_DRA262611P0392_myartwork_rows.png`). Not part of P0392.
- Vietnamese result page share title reads 「Chia Sẻ Video」 (every word capitalised), against the VIT first-word rule RD
  cited (`17.0.0.2612111_DRA262611P0391_result.png`). Not one of P0391's filed strings.
- Swedish Wan 3.0 description still starts lower case 「filmiska videor…」 (CMS, RD asked for a separate ticket).
- Swedish Reel Creator: three names across CMS and app (see P0395).
- Credit pill 「--」 right after the da-DK and uk-UA launches (known launch quirk).

## State at the end

`locale reset` + `launch`: UI English (Launcher 「Home / AI Magic / Template / Project / Mine」, CMS in English),
per-app locales `[]`, system en-US. Launcher Home tab selected. Wi-Fi on (17F_QA_Wifi_5G). No setting changed besides
the per-app language (restored). Logs pulled with `pull-logs S5 --end`; `logcat status` = not running.

## Knowledge (parked)

- I-219: 17.0 Reel Creator in-app name is a new short-name string (sv 「Reelskapare」, da 「Reelskaber」) on My Artwork,
  Recent, delete dialog and tutorial; old cine_story strings not shown; AI Magic card / Launcher are CMS.
- I-220: AI Anime Video tips page reached free via editor › clip › Effects › AI Anime Video; ids; locale redraws in place;
  AI Magic › Try it goes straight to the credit page.
- I-221: AIGC Watermark info sheet path and button id on Android; locale closes the sheet.
- I-222: Reel Creator row titles carry emoji as HTML entities in UiAutomator text.
