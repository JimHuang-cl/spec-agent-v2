# Result S4 — TR261211-0046 verify, MUI bugs (17.0.0.2612111, SM-A5360 / Android 15, Stage, cltqauiap2 Free)

2026-12-14 12:14–12:31. Build read 2612111 at start; media volume 0; Wi-Fi never turned off. Each language set with
`launch --lang <tag>` (per-app language; a bare `locale ja-JP` changed the app UI but left the Launcher CMS in
English, so every language was relaunched). Fixtures from S1/S3 used: I2V 「Custom 1」 (Pixverse V6, 12/09), T2V
「Custom 1–5」 (Wan 2.7), Reel Creator 「Snap & Sway 01/02」, 「Micro Cinema 01」, T2I 「A bright orange flower」.
No credits spent (27,698 throughout). Order: ja-JP, es-ES, de-DE, it-IT, ru-RU, nl-NL, th-TH, hi-IN, es-MX, then a
short return to de-DE / nl-NL / it-IT for the Text to Image tool's own history page (a place RD's Solution names).

## DRA262611P0380 [JPN] My Artwork tab 「マイ 作品集」

**Verdict: OK (proposed)** — the tab reads 「マイ作品集」 with no space.

RD note: string maintenance → `launcher_my_artwork` / `ai_video_anime_recent_task` = 「マイ作品集」 (PM Natsuko).

What I did: ja-JP › AI マジック › マイ作品集 tab; also その他表示 (Recent page, title 「最近」).

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork tab (`launcher_my_artwork`) | マイ作品集 | マイ作品集 | yes |

Not reached: `ai_video_anime_recent_task` (an AI Anime Video string, outside the filed path; not looked for).
Evidence: `17.0.0.2612111_DRA262611P0380_myartwork.png`.
Side effects: none seen (places checked: tab underline under the full word, clear of the credit pill).

## DRA262611P0400 [JPN] Reel Creator photo tips headings

**Verdict: Hold (proposed)** — the photo tips sheet no longer exists on 17.0 Reel Creator, so 「OK 例 / NG 例」 cannot
be seen.

RD note: string maintenance → `ai_scene_recommendation` / `ai_scene_avoid` (and `ai_video_anime_*`) = 「OK 例」 / 「NG 例」
(PM Natsuko's ruling).

Where I looked (ja-JP, Launcher › AI シネマ動画): the template page of every card swiped through in every row —
トレンド, 1年の振り返り (輝く1年 … 思い出探し), シネマ (ショートシネマ = Micro Cinema, 高速カット, ワンカット, タイムラプス, 手持ちカメラ,
ホラー映画), トランジション (ワンショットフロー … 旅の振り返り), 日常, スポーツ — each shows only name, description, input type,
duration and 使用; no chip or tips element in the page source. Also: ショートシネマ › 使用 photo picker (no tips), the
preview page after picking one photo (template info, メディア 1/1, 生成 48; no tips), and the ? icon (opens 「AI ショート
動画作成とは?」 help, not tips). Same in it-IT on Micro Cinema (see P0399).

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| Photo tips heading 1 (`ai_scene_recommendation`) | OK 例 | — (no photo tips sheet) | not reached |
| Photo tips heading 2 (`ai_scene_avoid`) | NG 例 | — | not reached |

Evidence: `17.0.0.2612111_DRA262611P0400_template_no_tips.png`, `17.0.0.2612111_DRA262611P0400_preview_no_tips.png`.
For the orchestrator: by the brief's rule this could also be OK as "can no longer be reached by any means"; I propose
Hold because the strings exist in the APK (RD changed them) and the AI Anime Video tool may still show
`ai_video_anime_recommendation/avoid`, which I did not open.

## DRA262611P0381 [ESP] My Artwork 「Mi dibujo artístico」

**Verdict: OK (proposed)** — My Artwork reads 「Mis creaciones」; 「video」 is unchanged, as RD's NAB (native linguist) says.

RD note: string maintenance → `launcher_my_artwork` / `ai_video_anime_recent_task` = 「Mis creaciones」; 「video」 kept (NAB).

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork tab | Mis creaciones | Mis creaciones | yes |
| I2V row | (unchanged, NAB) Imagen a video | Imagen a video | yes |
| T2V row / Recent page title | (unchanged, NAB) Texto a video | Texto a video / Texto a video | yes |

Evidence: `17.0.0.2612111_DRA262611P0381_myartwork.png`, `…_myartwork_rows.png`, `…_t2v_recent.png`.
Side effects: none seen (tab, rows, Recent page title).

## DRA262611P0383 [DEU] Cloud notices and View

**Verdict: OK (proposed)** — all three video Recent pages, the Text to Image tool history and My Artwork › Text to
Image show RD's new sentences; the card button reads 「Anzeigen」.

RD note: string maintenance → new DEU notices (`image_to_video_recent_cloud_notice`, `ai_video_anime_recent_task_message`,
`tti_history_cloud_notice`, `ai_art_history_hint_description`) and `ai_video_anime_view_button` = 「Anzeigen」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| I2V Recent notice | Vorgänge werden ein Jahr lang in der Cloud gespeichert. Laden Sie alle Ergebnisse herunter, die Sie lokal behalten möchten. | same | yes |
| T2V Recent notice | same sentence | same | yes |
| Reel Creator Recent notice | same sentence | same | yes |
| Text to Image tool › history notice (`tti_history_cloud_notice`) | same sentence | same | yes |
| My Artwork › Text to Image notice (`ai_art_history_hint_description`) | Ihre Kreationen bleiben 1 Jahr lang in der Cloud. Laden Sie rechtzeitig herunter, was Ihnen gefällt. | same | yes |
| Recent card View | Anzeigen | Anzeigen (I2V, T2V, Reel Creator) | yes |

RD's video notice differs from the bug's AI Recommendation wording (「Vorgänge … Ergebnisse … lokal」 vs 「Aufgaben … alle
Aufgaben … im lokalen Speicher」); it is grammatical and fixes 「für die Dauer 1 Jahres」, so held to RD's text.
Evidence: `17.0.0.2612111_DRA262611P0383_i2v_recent.png`, `…_t2v_recent.png`, `…_crc_recent.png`, `…_tti.png`, `…_tti_history.png`.
Side effects: none seen (notice wraps to three lines left of 「Auswählen」 with no overlap; 「Anzeigen」 fits the pill; T2I
notice centred at the bottom, two lines).

## DRA262611P0384 [ITA] My Artwork and tool names

**Verdict: OK (proposed)** — every string RD changed shows RD's (capitalised) text: 「Mie Creazioni」, 「Testo in Immagine」.

RD note: changed per the native linguist (section titles capitalised) → `launcher_my_artwork` 「Mie Creazioni」,
`tti_title` etc. 「Testo in Immagine」, `main_title_page_4` / `menu_cine_story` 「Creatore di Reel Cinematografici」; T2V /
I2V names unchanged.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork tab | Mie Creazioni | Mie Creazioni | yes |
| T2I row | Testo in Immagine | Testo in Immagine | yes |
| Text to Image tool › history title (`tti_title`) | Testo in Immagine | Testo in Immagine | yes |
| I2V row (unchanged) | Immagine in Video | Immagine in Video | yes |
| T2V row (unchanged) | Testo in Video | Testo in Video | yes |
| Reel Creator name (`main_title_page_4` / `menu_cine_story`) | Creatore di Reel Cinematografici | not shown: My Artwork row / Recent page read 「Creatore di Reel」 (17.0's own short-name string), Launcher 「Creatore di Reels」 (CMS) | not reached |

Evidence: `17.0.0.2612111_DRA262611P0384_myartwork.png`, `…_myartwork_rows.png`, `…_crc_recent.png`, `…_tti_history.png`.
Side effects: none seen (tab, rows). AI Magic cards still read 「Immagine a video」, 「Testo a video」, 「Testo a immagine」 —
CMS names (KP-012), not judged.

## DRA262611P0399 [ITA] Photo tips button 「Ho capito」

**Verdict: Hold (proposed)** — no photo tips sheet on 17.0 Reel Creator (see P0400); it-IT › Creatore di Reels ›
Cinematografico › Micro Cinema shows no 「View photo tips」 either.

RD note: `tooltips_dialog_btn_got_it` = 「Ho capito」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| Photo tips sheet button | Ho capito | — (no sheet) | not reached |

The same string is said to show on AIGC Watermark's info sheet (bug's Related note); not opened in this segment.
Evidence: `17.0.0.2612111_DRA262611P0399_template_no_tips.png`.

## DRA262611P0385 [RUS] Text to Image 「Текст в изображение」

**Verdict: OK (proposed)** — the APK's Text to Image name reads 「Текст в изображение」 on My Artwork and the tool's history page.

RD note: `shortcut_text_to_image_title`, `demo_shortcut_title_texttoimage`, `tti_title` = 「Текст в изображение」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork T2I row | Текст в изображение | Текст в изображение | yes |
| Text to Image tool › history title (`tti_title`) | Текст в изображение | Текст в изображение | yes |
| AI Magic card | (CMS, KP-012) | Текст для изображения | not judged |

Evidence: `17.0.0.2612111_DRA262611P0385_myartwork_rows.png`, `…_tti_history.png`, `…_tti_tool.png`.
Side effects: none from the fix (title and row fit one line). See Other observations for the tab under the pill.
For the orchestrator: the AI Magic card still says 「Текст для изображения」 — CMS text RD's Solution does not touch.

## DRA262611P0386 [NLD] Sentence case

**Verdict: OK (proposed)** — all four filed labels show RD's sentence-case strings.

RD note: `launcher_my_artwork` 「Mijn creaties」, `view_more` 「Meer weergeven」, `tti_title` etc. 「Tekst naar afbeelding」,
`shortcut_full_editor` 「Volledige bewerker」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork tab | Mijn creaties | Mijn creaties | yes |
| See More | Meer weergeven | Meer weergeven | yes |
| T2I row / tool history title | Tekst naar afbeelding | Tekst naar afbeelding / Tekst naar afbeelding | yes |
| I2V result › Full Editor | Volledige bewerker | Volledige bewerker | yes |

Evidence: `17.0.0.2612111_DRA262611P0386_myartwork.png`, `…_myartwork_rows.png`, `…_result.png`, `…_tti_history.png`.
Side effects: none seen (result-page button fits; Opnieuw genereren fits its box).

## DRA262611P0387 [THA] Image to Video name (+ Pixverse V6 description, CMS)

**Verdict: OK (proposed)** for the part RD fixed — Image to Video reads 「สร้างวิดีโอจากรูปภาพ」 on My Artwork and its
Recent page and tool page titles. The Pixverse V6 description is unchanged (CMS, split off by RD; not judged).

RD note: `menu_image_to_video`, `shortcut_demo_image_to_video` = 「สร้างวิดีโอจากรูปภาพ」; the description is CMS → to be
filed separately to PM/PMA.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| My Artwork I2V row | สร้างวิดีโอจากรูปภาพ | สร้างวิดีโอจากรูปภาพ | yes |
| I2V Recent page title | สร้างวิดีโอจากรูปภาพ | สร้างวิดีโอจากรูปภาพ | yes |
| I2V tool page title / intro title | สร้างวิดีโอจากรูปภาพ | สร้างวิดีโอจากรูปภาพ | yes |
| Model picker, Pixverse V6 description (CMS, record only) | — | การเคลื่อนไหวที่ดุไดสวยงามตระกูลตา เน้นความสอดคล้องของเนื้อหาและคุณภาพที่ต่อเนื่อง (old misspelt text) | not judged |
| Launcher shortcut / AI Magic card (CMS) | — | รูปภาพเป็นวิดีโอ | not judged |

Evidence: `17.0.0.2612111_DRA262611P0387_myartwork_rows.png`, `…_i2v_recent.png`, `…_i2v_page.png`, `…_models.png`.
Side effects: none seen (row, titles one line).
For the orchestrator: the Pixverse V6 misspelling still shows; RD asked for a separate ticket to PM/PMA.

## DRA262611P0388 [HIN] Cloud notice 「चाहते हैं」

**Verdict: OK (proposed)** — the notice reads 「…रखना चाहते हैं, उन्हें डाउनलोड करें।」 on all three video Recent pages.

RD note: the three notice strings now use 「चाहते हैं」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| I2V Recent notice | कार्य 1 वर्ष के लिए क्लाउड पर संग्रहीत किए जाते हैं। जो भी आप स्थानीय स्टोरेज में रखना चाहते हैं, उन्हें डाउनलोड करें। | same | yes |
| T2V Recent notice | same | same | yes |
| Reel Creator Recent notice | same | same | yes |

Not checked: `tti_history_cloud_notice` in Hindi (Text to Image tool history), not on the filed path.
Evidence: `17.0.0.2612111_DRA262611P0388_i2v_recent.png`, `…_t2v_recent.png`, `…_crc_recent.png`.
Side effects: none seen (notice two lines, clear of 「चुनें」).

## DRA262611P0389 [ESM] Regenerate 「Regenerar」

**Verdict: OK (proposed)** — the Description box button reads 「Regenerar」 on the Image to Video and Text to Video result pages.

RD note: `regenerate_btn` / `mini_drama_storyboard_scene_regenerate` = 「Regenerar」.

| Place | Expected (RD) | Shown | Match |
|---|---|---|---|
| I2V result › Description button | Regenerar | Regenerar | yes |
| T2V result › Description button | Regenerar | Regenerar | yes |

Evidence: `17.0.0.2612111_DRA262611P0389_i2v_result.png`, `17.0.0.2612111_DRA262611P0389_t2v_result.png`.
Side effects: none seen (button fits its pill, prompt text not overlapped).

## Other observations

- Russian My Artwork tab 「Мое творчество」 runs under the credit pill and shows cut as 「Мое творчеств」
  (`17.0.0.2612111_DRA262611P0385_myartwork_rows.png`, top). Not part of P0385's fix; possibly already known — check
  before drafting.
- The date badge on My Artwork's Text to Image tile reads 「Dec 14」 in every language walked (ESP, DEU, NLD, THA, HIN,
  RUS) (`17.0.0.2612111_DRA262611P0381_myartwork_rows.png`), while the Text to Image history pages localise it
  (「Dez. 14」, 「дек. 14」).
- Thai Pixverse V6 description still misspelt (CMS) — see P0387.
- Italian / Russian / Thai AI Magic cards and Launcher shortcuts keep old CMS names (「Testo a immagine」,
  「Текст для изображения」, 「รูปภาพเป็นวิดีโอ」), unlike the APK strings RD fixed.

## State at the end

`locale reset` + relaunch: UI English (Launcher 「Home / AI Magic / Template / Project / Mine」), per-app locales `[]`,
system en-US. Launcher Home tab selected. Wi-Fi on (17F_QA_Wifi_5G). No setting changed besides the per-app language
(restored). Logs pulled (`pull-logs S4`); the live capture keeps running.

## Knowledge (parked)

- I-215: 17.0 Reel Creator has no photo tips anywhere (all rows' template pages, picker, preview page; ? = help).
- I-216: Text to Image tool history (AI Magic card › iv_history) carries `tti_title` and `tti_history_cloud_notice`;
  `locale <tag>` redraws it in place.
- I-217: My Artwork's Reel Creator row uses the 17.0 short name, not `main_title_page_4`; AI Magic / Launcher names are CMS.
- I-218: 「Dec 14」 badge not localised on My Artwork's Text to Image tile; Russian tab under the credit pill.
