# APK pre-check — TR261215-0049 string eBugs (no phone)

Read 2026-12-16 from the APKs only, before the phone walk. New build **17.0.0.2612151**
(`~/.spec-agent-v2/android/apks/2612151/…2612151.apk`), compared with **2612101** (`…/2612101/…2612101.apk`).
Tool: `aapt2 dump resources` (build-tools 35.0.0) through `tools/apk-strings.ts` (keeps styled-string spans, which
`scripts/mui-strings.ts` drops). Language tags map to APK qualifiers through `library/pdr/product.json` › mui.

Bug texts (Result / Expect) come from the filed drafts, since `bugs.md` holds only the headers:
P0145–P0166 → `library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-10-mui/20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0.md`
(ISS-RCAT-14 – 35); P0167–P0180 → `../../ebugs/2026-12-10-mui/20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0.md`
(ISS-RCO-18 – 31). P0151 (DEU) and P0158 (MAY) are on another TR and not in this one.

**Verdicts.** LIKELY FIXED = the APK now holds what Expect asks for (or what RD's Solution says, where RD changed the
expectation). STILL WRONG = the APK still holds the wrong text. NEEDS SCREEN = the text comes from the CMS / server or
is put together at runtime, so the APK can't settle it. Every verdict still needs the phone to confirm what the
screen actually shows.

**Where it shows** (abbreviations used below):
- **SF** = Send Feedback: AI Magic › My Artwork › Reel Creator row › 「View」 a task › feedback icon at the top right.
- **SF-leave** = the leave dialog on SF (system Back).
- **RT** = Recent Task (My Artwork › Reel Creator row): cloud notice under the title, the 「Select」 button, the
  「View Details」 pill and the failed-task dialog.
- **?-sheet** = Reel Creator Home › 「?」 (What is Reel Creator?). **Page title** = Reel Creator Home / RT title.
- **AM** = template preview 「Use」 › Add Media (title, type label, panel, counters, toasts, album tab).
- **Credit** = Reel Creator › credit pill (Auto Pass banner, expiry line).
- **Pro** = 「PowerDirector Pro」 (IAP) page: Generate on a Free account below the price. Badge on the yearly plan,
  subtitle, benefit tiles.

## Summary

| Bug | Lang | Pre-verdict | Screen |
|---|---|---|---|
| P0145 | all 26 | LIKELY FIXED (strings) · NEEDS SCREEN (fixed-photo title is now composed at runtime; ARA/FAR digits) | AM, ?-sheet |
| P0146 | ARA, TRK | LIKELY FIXED | SF |
| P0147 | PLK FAR HEB SVE DAN NOR UKR | LIKELY FIXED | SF |
| P0148 | CHS | LIKELY FIXED | SF |
| P0149 | ESP | LIKELY FIXED | RT notice, SF consent, SF-leave |
| P0150 | KOR | LIKELY FIXED (APK; already in 2612101) · NEEDS SCREEN (Launcher name is CMS) | ?-sheet, page title, Launcher |
| P0152 | FRA | LIKELY FIXED | ?-sheet, Credit, SF |
| P0153 | ITA | LIKELY FIXED (APK; already in 2612101) · NEEDS SCREEN (Launcher 「Creatore di Reels」 is CMS) | ?-sheet, page title, Launcher |
| P0154 | RUS | LIKELY FIXED (field 3, 「Выбрать」) · NEEDS SCREEN (template names are CMS, not changed by RD) | SF, RT button, template preview |
| P0155 | NLD | LIKELY FIXED | RT pill + dialog, SF title |
| P0156 | IND | LIKELY FIXED | SF |
| P0157 | THA | LIKELY FIXED (RD's shorter wording) | SF tabs |
| P0159 | ESM | LIKELY FIXED | SF field 1 + consent, RT notice |
| P0160 | ARA | LIKELY FIXED | SF-leave, Credit expiry line |
| P0161 | VIT | LIKELY FIXED | SF consent, SF-leave, AM album tab |
| P0162 | PLK | LIKELY FIXED | SF-leave |
| P0163 | TRK | LIKELY FIXED | SF-leave |
| P0164 | DAN | LIKELY FIXED (dialog title) · NEEDS SCREEN (template names CMS, not changed) | RT failed-task dialog, template preview |
| P0165 | NOR | LIKELY FIXED (dialog title) · NEEDS SCREEN (template names CMS, not changed) | RT failed-task dialog, template preview |
| P0166 | UKR | LIKELY FIXED (APK; already in 2612101) · NEEDS SCREEN (Launcher 「Кінематичні рилси」 is CMS) | ?-sheet, page title, Launcher |
| P0167 | CHS | LIKELY FIXED | Pro badge |
| P0168 | DEU | LIKELY FIXED | Pro subtitle |
| P0169 | ITA | LIKELY FIXED per RD (article fixed; RD keeps Title Case) | Pro subtitle |
| P0170 | NLD | LIKELY FIXED · NEEDS SCREEN (badge is composed) | Pro badge |
| P0171 | HIN | LIKELY FIXED | Pro subtitle |
| P0172 | ESM | LIKELY FIXED · NEEDS SCREEN (badge composed) | Pro badge, tile |
| P0173 | ARA | LIKELY FIXED · NEEDS SCREEN (badge order) | Pro badge |
| P0174 | VIT | LIKELY FIXED · NEEDS SCREEN (badge order) | Pro badge, tiles |
| P0175 | PLK | LIKELY FIXED | Pro tiles |
| P0176 | TRK | LIKELY FIXED · NEEDS SCREEN (badge 「%59」 order, Turkish 「İ」 upper-casing) | Pro badge, tile |
| P0177 | SVE | LIKELY FIXED | Pro subtitle, tiles |
| P0178 | DAN | LIKELY FIXED | Pro tiles |
| P0179 | NOR | LIKELY FIXED · NEEDS SCREEN (badge 「59 %」 spacing) | Pro badge, tiles |
| P0180 | UKR | LIKELY FIXED | Pro tiles |

No bug is STILL WRONG in the APK. The open points are CMS text (template names in RUS/DAN/NOR, Launcher names) and
text the app puts together at runtime (the Pro badge, the fixed-photo Add Media title).

### Things to watch on the walk (outside the bugs' Expect)

- **NLD and ARA consent lines are empty in both builds.** `feedback_policy_message` is 2 characters in `nl` (spans
  `Gegevens:0,1 vertaalde:1,1`) and `ar` (`Data:0,1 نص:1,1`): the `<Data>` wrapper was translated, the same fault
  RD fixed for VIT in P0161. Expect a blank line under Submit on SF in Dutch and Arabic. Not filed; not in this TR.
- **RD's notes for P0164, P0165 and P0166 are copies of P0178, P0179 and P0180** (the Pro-page strings). The DAN/NOR
  dialog titles did change anyway (`error_dialog_title_try_different_content` is in RD's DAN/NOR lists). For UKR, no
  feature-name string changed in 2612151: the APK name was already unified in 2612101.
- **P0145: the resource RD says they removed is still in the APK.** No `reel_creator_*` resource is gone between 2612101
  and 2612151 (the only removed strings are the library's `m3c_*`). Every `reel_creator_*` string was already
  translated in 2612101.
- **ITA tile 「Senza\nSpot」** (`premiumIAPDlg_iap_item_noAds`) is unchanged while the subtitle now says 「Senza
  Pubblicità」. The two wordings sit on the same Pro page.
- **Untouched Pro tiles in the same languages:** VIT 「100 Tín Dụng Hàng Tháng」 (title case), TRK 「%d Aylık krediler」.
  Neither is in a bug.

---

## P0145 — [MUI] 「Use」, 「Your media」, Add Media titles and toasts not translated (all 26)

Expect: every Reel Creator string in the app language (e.g. DEU 「Verwenden」, 「6 Fotos auswählen」), and the
What is Reel Creator? text translates the new English 「Pick a template, add your media, and AI turns it into a reel.」
RD: the fixed-photo title used a new English-only resource; it is now **composed from the existing translated
photo prompt and selection counter**; the unused resource is removed; the other strings were already translated.

Resources: `reel_creator_use`, `_your_media`, `_language`, `_input_type_one_photo|fixed_photos|range_photos|photos_and_videos`,
`_select_fixed_photos|select_range_photos|select_photos_and_videos`, `_preview_counter`, `_file_and_video_counter`,
`_toast_minimum_photos|minimum_files|photo_limit|file_limit|video_limit|file_and_video_limit`, `cine_story_tutorial_content`.

| | 2612041 (filed, from the 12-10 MUI read) | 2612101 | 2612151 |
|---|---|---|---|
| 18 `reel_creator_*` strings | English in all 26 | own translation in 26/26 for all 18 | same as 2612101 (unchanged) |
| `cine_story_tutorial_content` | old one-photo text | new text in 26/26 | unchanged |

Samples in 2612151: DEU 「Benutzen」, 「Ihre Medien」, 「%1$d Fotos auswählen」, 「Es sind mindestens %1$d Fotos
erforderlich.」, 「Wählen Sie eine Vorlage, fügen Sie Ihre Medien hinzu, und die KI macht daraus ein Reel.」;
KOR 「사용」, 「내 미디어」, 「사진 %1$d장 선택」; ARA 「استخدم」, 「اختر %1$d من الصور」. Only `reel_creator_preview_counter`
(「%1$d/%2$d」) equals English, as it should.

Pre-verdict: **LIKELY FIXED** for the strings (the wording differs from the bug's examples, 「Benutzen」/「Ihre Medien」
rather than 「Verwenden」/「Deine Medien」, but Expect only gave examples). **NEEDS SCREEN** for the fixed-photo
Add Media title: RD now composes it at runtime, so check e.g. DEU 「6 Fotos auswählen」 and the counter on AM.
Arabic-Indic and Persian digits inside these strings (「٦」, 「۶/۶」) depend on locale formatting, so they also need the screen.
Screen: AM (template preview 「Use」, type label, title/panel, 「Your media」, counters, min/max toasts) and ?-sheet body.

## P0146 — [ARA][TRK] SF labels show raw `<font color=…>` markup

Expect: each label ends in a red 「*」 with no markup. RD: tags were stored escaped in ar/tr; fixed.

| Resource | Lang | 2612101 | 2612151 |
|---|---|---|---|
| `feedback_contact_information_required` | ARA | plain 「معلومات الاتصال<font color="#F44056">*」 | styled 「معلومات الاتصال*」 `font;color=#F44056` on 「*」 |
| | TRK | plain 「İletişim bilgileri<font color="#F44056">*」 | styled, red span on 「*」 |
| `feedback_ai_feature_name_label` | ARA | plain 「1. اسم ميزة AI<font color="#F44056">*」 | styled, red span |
| | TRK | plain 「1. AI Özellik Adı<font color="#F44056">*」 | styled, red span |
| `feedback_ai_issue_label` | ARA | plain 「2. ما المشكلة؟<font color="#F44056">*」 | styled, red span |
| | TRK | plain 「2. Sorun nedir?<font color=\#F44056\>*」 | styled, red span |

No string in 2612151 has an uncoloured `font` span or literal `<font color="#F44056">` left. Pre-verdict: **LIKELY FIXED**. Screen: SF.

## P0147 — [PLK][FAR][HEB][SVE][DAN][NOR][UKR] SF 「*」 white, not red

Expect: red 「*」 (#F44056). RD: restored `color` on the 7 languages.

The same three resources. In 2612101 all 7 languages had a bare `font:N,N` span (no colour); in 2612151 each has
`font;color=#F44056:N,N` on the 「*」, e.g. SVE 「Kontaktuppgifter*」 `font;color=#F44056:16,16`. Pre-verdict: **LIKELY FIXED**. Screen: SF.

## P0148 — [CHS] SF mixes 「你」 and 「您」

Expect: 「您」 throughout (「3. 您使用了什么叙述文字？」).

| Resource | 2612101 | 2612151 |
|---|---|---|
| `feedback_ai_issue_hint` | 请描述**你**的问题，然后逐步向我们说明**你**所做的操作。… | 请描述**您**的问题，然后逐步向我们说明**您**所做的操作。… |
| `feedback_ai_prompt_label` | 3. **你**使用了什么叙述文字？ | 3. **您**使用了什么叙述文字？ |
| `feedback_ai_prompt_hint` | 例如：在此粘贴**你**使用的… | 例如：在此粘贴**您**使用的… |
| `feedback_wrong_account_desc`, `_refund_order_number_help`, `_refund_description_hint`, `_refund_faq_title`, `_cancel_faq_title`, `_cancel_description_hint`, `_order_manage_desc` | 你 | 您 |

No `feedback_*` string in CHS holds 「你」 in 2612151. The SF-leave dialog (`intro_video_exit_message`) is 「您确定要离开吗？」.
The bug's suggested wording was 「请描述您的问题，并逐步说明您当时的操作」; RD kept its own sentence and changed only the pronoun. That still meets Expect, which asks for one form of address.
Pre-verdict: **LIKELY FIXED**. Screen: SF (all three tabs: AI Issues fields; Order Problems and cancel/refund texts).

## P0149 — [ESP] tú / usted mixed

Expect: tú throughout: 「Descarga las que quieras…」, 「Al enviar, aceptas…」, 「¿Seguro que quieres salir?」.

| Resource (screen) | 2612101 | 2612151 |
|---|---|---|
| RT cloud notice: `ai_video_anime_recent_task_message`, `tti_history_cloud_notice`, `image_to_video_recent_cloud_notice` | …Descargue aquellas que desee guardar… | …Descarga las que quieras guardar en el almacenamiento local. |
| `ai_art_history_hint_description` | Sus creaciones… Descargue… le gusten. | Tus creaciones… Descarga… te gusten. |
| SF consent `feedback_policy_message` | Al enviar, usted acepta enviarnos sus comentarios… y usted acepta… | Al enviar, aceptas que tus comentarios, la información del sistema y tu dirección de correo electrónico se envíen a CyberLink Corp. y aceptas nuestra Política de privacidad. |
| SF-leave `intro_video_exit_message` | ¿Seguro que desea salir?\nSe perderán todos los cambios existentes. | ¿Seguro que quieres salir?\nSe perderán todos los cambios existentes. |

(The SF leave dialog is `intro_video_exit_message`: its TRK/ARA/PLK/CHS text matches what the bugs quote;
`leave_produce_dialog_content` does not.) Pre-verdict: **LIKELY FIXED**. Screen: RT notice, SF consent line, SF-leave.

## P0150 — [KOR] feature name differs (「?」 sheet vs pages)

Expect: one name on every screen (「릴 크리에이터」, or 「시네마틱 릴 크리에이터」 if the long name stays).
RD: the official KOR name is 「시네마 릴 크리에이터」 (glossary); "should've been fixed already. Check again."

| Resource | 2612101 | 2612151 |
|---|---|---|
| `cine_story_tutorial_title` (?-sheet) | 시네마 릴 크리에이터란 무엇인가요? | same |
| `menu_cine_story`, `main_title_page_4` (page title) | 시네마 릴 크리에이터 | same |
| `open_intro_reel_creator_title` | English 「Reel Creator」 (no KOR) | 시네마 릴 크리에이터 |
| `cine_story_notify_description` | …시네마 릴 크리에이터 작업이… | same |

RD's Solution differs from the Expect's examples: RD keeps 「시네마 릴 크리에이터」 (the glossary name), not 「릴 크리에이터」
or 「시네마틱…」. Every APK string uses that one name, so Expect's "one name" is met. RD is right that this was already
fixed: 2612101 had it. Pre-verdict: **LIKELY FIXED** in the APK; **NEEDS SCREEN** for the Launcher tile and any
page title that comes from the CMS (KP-184). Screen: ?-sheet title, Home/RT page title, Launcher, My Artwork row.

## P0152 — [FRA] sheet title, Auto Pass banner, SF field 3

Expect: 「Qu'est-ce que le Créateur de Reels ?」, 「…pass annuel à renouvellement automatique」, 「3. Quel prompt…」.

| Resource (screen) | 2612101 | 2612151 |
|---|---|---|
| `cine_story_tutorial_title` (?-sheet) | Qu'est-ce que Créateur de Reels ? | Qu'est-ce que le Créateur de Reels ? |
| `annual_auto_pass_discount` (Credit banner) | Réduction annuelle pour l'abonnement automobile | Réduction annuelle Auto Pass |
| `feedback_ai_prompt_label` (SF field 3) | Quel prompt avez-vous utilisé ? | 3. Quel prompt avez-vous utilisé ? |

RD's banner wording 「Réduction annuelle Auto Pass」 (keeps the product name) differs from Expect's
「…pass annuel à renouvellement automatique」, but it removes the 「automobile」 error, which was the bug.
Pre-verdict: **LIKELY FIXED** (banner per RD). Screen: ?-sheet, Credit page banner above Auto Pass, SF field 3.

## P0153 — [ITA] feature name differs between screens

Expect: 「Creatore di Reel」 on both the 「?」 sheet and the page title. RD: "should've been updated in newer builds
already": 「Cos'è il Creatore di Reel?」 and the new body text.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `cine_story_tutorial_title` | Cos'è il Creatore di Reel? | same |
| `cine_story_tutorial_content` | Scegli un modello, aggiungi i tuoi contenuti e l'AI li trasforma in un reel. | same |
| `menu_cine_story`, `main_title_page_4` | Creatore di Reel | same |
| `open_intro_reel_creator_title` | English (no ITA) | Creatore di Reel |

RD's quoted strings match the APK exactly, and the fix was already in 2612101. Pre-verdict: **LIKELY FIXED**.
**NEEDS SCREEN**: the bug also noted the Launcher 「Creatore di Reels」. That name comes from the CMS, and a shorter
Launcher name alone is NAB (DRA262611P0402). Screen: ?-sheet, page title, Launcher.

## P0154 — [RUS] title case and 「Выберите」

Expect: 「3. Какую подсказку вы использовали?」, 「Сдвиг при ходьбе」, 「Выбрать」.
RD: updated 4 strings. "Сдвиг При Ходьбе could be in CMS. Please separate the issue and new create to PM."

| Resource (screen) | 2612101 | 2612151 |
|---|---|---|
| `feedback_ai_prompt_label` (SF) | 3. Какую Подсказку вы использовали? | 3. Какую подсказку вы использовали? |
| `project_item_select`, `ai_style_history_select` (RT button) | Выберите | Выбрать |
| `image_to_video_my_prompt` | Моя Подсказка | Моя подсказка |
| template names 「Встряхивание Селфи」, 「Сдвиг При Ходьбе」 | not in the APK (CMS) | not in the APK (CMS) |

Pre-verdict: **LIKELY FIXED** for field 3 and the button. **NEEDS SCREEN** for the template names: they are CMS text,
RD didn't change them and asked for a separate PM ticket, so expect them unchanged.
Screen: SF field 3, RT top-right button, template preview name.

## P0155 — [NLD] English title case in three strings

Expect: 「Probeer andere inhoud」, 「Details bekijken」, 「Feedback verzenden」.

| Resource (screen) | 2612101 | 2612151 |
|---|---|---|
| `error_dialog_title_try_different_content` (RT failed-task dialog) | Probeer Andere Inhoud | Probeer andere inhoud |
| `btn_view_details` (RT pill) | Details Bekijken | Details bekijken |
| `send_feedback` (SF title) | Feedback Verzenden | Feedback verzenden |

Pre-verdict: **LIKELY FIXED**. Screen: RT 4th task pill and its dialog; SF title. (Watch item: the NLD consent line
is empty in both builds. See the watch list at the top.)

## P0156 — [IND] SF title and field 3

Expect: 「Kirim Masukan」; 「3. Prompt apa yang Anda gunakan?」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `send_feedback` | Layanan Pelanggan | Kirim Masukan |
| `feedback_ai_prompt_label` | 3. Prom apa yang Anda gunakan? | 3. Prompt apa yang Anda gunakan? |

Pre-verdict: **LIKELY FIXED**. Screen: SF title, field 3.

## P0157 — [THA] 「Order Issues」 tab means sorting

Expect: 「ปัญหาเกี่ยวกับคำสั่งซื้อ」. RD: chose the shorter 「ปัญหาคำสั่งซื้อ」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `feedback_tab_order_problem` | ปัญหาเกี่ยวกับเรียงลำดับ | ปัญหาคำสั่งซื้อ |

RD's Solution differs from Expect: it drops 「เกี่ยวกับ」 ("about"). It still means "order problems" as in purchase orders, which fixes the "sorting" error.
Pre-verdict: **LIKELY FIXED** (per RD's wording). Screen: SF third tab.

## P0159 — [ESM] SF field 1 in English; usted

Expect: 「1. Nombre de la función de IA*」, tú throughout (「Descarga las que quieras…」, 「Al enviar, aceptas…」).

| Resource (screen) | 2612101 | 2612151 |
|---|---|---|
| `feedback_ai_feature_name_label` (SF field 1) | 「1. AI Feature Name*」 (English) | 「1. Nombre de la función de IA*」, red span on 「*」 |
| `feedback_policy_message` (SF consent) | Al enviar, acepta que sus comentarios… sean enviados… y acepta… | Al enviar, aceptas que tus comentarios… tu dirección… se envíen a CyberLink Corp. y aceptas nuestra Política de privacidad. |
| `tti_history_cloud_notice`, `image_to_video_recent_cloud_notice` (RT notice) | …Descargue aquellas que desee guardar… | …Descarga las que quieras conservar en el almacenamiento local. |
| `ai_video_anime_recent_task_message` | already tú (「Descarga las que quieras conservar…」) | same |

Pre-verdict: **LIKELY FIXED**. Screen: SF field 1 and consent; RT notice.

## P0160 — [ARA] leave dialog 「لا يوجد」 and 「٧ يومًا」

Expect: 「لا」 on the button; 「خلال ٧ أيام」 (plural by count).

| Resource (screen) | 2612101 | 2612151 |
|---|---|---|
| `btn_no` (SF-leave left button) | لا يوجد | لا |
| plurals `my_credit_expiring_within_7_days` (Credit expiry line) | one/other = ستنتهي خلال %1$d **يومًا**: %2$d رصيد | one/other = ستنتهي خلال %1$d **أيام**: %2$d رصيد |

Only `one` and `other` are defined, so every count uses 「أيام」. That is right for 7 (the count this line shows) but
wrong for 11+. Not a concern for this screen. Pre-verdict: **LIKELY FIXED**. Screen: SF-leave buttons; Credit page line above Auto Pass.
(Watch item: the ARA consent line is empty in both builds.)

## P0161 — [VIT] SF consent line in English; 「Ko」, 「Mọi」

Expect: a Vietnamese consent line, 「Không」 and 「Tất cả」. RD: the wrapper tag was translated to `<Dữ>`; fixed.

| Resource (screen) | 2612101 | 2612151 |
|---|---|---|
| `feedback_policy_message` (SF consent) | English text, wrapper span 「Dữ」 | 「Bằng cách gửi, bạn đồng ý cung cấp phản hồi, thông tin hệ thống và địa chỉ e-mail của bạn cho CyberLink Corp. và chấp nhận Chính Sách Bảo Mật của chúng tôi.」, span 「Data」 |
| `btn_no` (SF-leave) | Ko | Không |
| `all`, `see_all_short`, `category_name_all`, `shutter_stock_music_tab_all` (AM album tab) | Mọi | Tất cả |

Pre-verdict: **LIKELY FIXED**. Screen: SF consent, SF-leave, AM album tab under 「Ảnh」.

## P0162 — [PLK] leave dialog 「opuścić?」 incomplete

Expect: 「Czy na pewno chcesz wyjść? …」 (or 「opuścić tę stronę?」).

| Resource | 2612101 | 2612151 |
|---|---|---|
| `intro_video_exit_message` (SF-leave) | Czy na pewno chcesz opuścić?\nWszystkie wprowadzone zmiany zostaną utracone. | Czy na pewno chcesz wyjść?\nWszystkie wprowadzone zmiany zostaną utracone. |
| `leave_produce_dialog_content`, `video_enhance_v2_leave_title` | Czy na pewno chcesz opuścić? | Czy na pewno chcesz wyjść? |

Pre-verdict: **LIKELY FIXED**. Screen: SF-leave.

## P0163 — [TRK] leave dialog No reads 「Medya yok」

Expect: 「Hayır」. `btn_no` TRK: 2612101 「Medya yok」 → 2612151 「Hayır」. Pre-verdict: **LIKELY FIXED**. Screen: SF-leave.

## P0164 — [DAN] title case: failed-task dialog and template names

Expect: 「Prøv andet indhold」, 「Selfie-rystelse」, 「Gående forskydning」. RD's note is a copy of P0178's (Pro-page strings),
with the line `error_dialog_title_try_different_content` 「Prøv andet indhold」 and: "'Selfie Rystelse' and 'Gående Forskydning'
… probably come from CMS server. Please separate and new create to PM."

| Resource | 2612101 | 2612151 |
|---|---|---|
| `error_dialog_title_try_different_content` (RT failed-task dialog) | Prøv Andet Indhold | Prøv andet indhold |
| template names | not in the APK (CMS) | not in the APK (CMS) |

Pre-verdict: **LIKELY FIXED** for the dialog title. **NEEDS SCREEN** for the template names: they are CMS text RD did not
change, so they are probably still title case. Screen: RT 「Se detaljer」 › dialog title; template preview name.

## P0165 — [NOR] title case: failed-task dialog and template names

Expect: 「Prøv annet innhold」, 「Selfie-rystelse」, 「Gående forskyvning」. RD's note is a copy of P0179's, with
`error_dialog_title_try_different_content` 「Prøv annet innhold」; template names are CMS, so RD asks for a separate PM ticket.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `error_dialog_title_try_different_content` | Prøv Annet Innhold | Prøv annet innhold |
| template names | CMS | CMS |

Pre-verdict: **LIKELY FIXED** (dialog title) · **NEEDS SCREEN** (template names, probably unchanged). Screen: as P0164.

## P0166 — [UKR] feature name differs between screens

Expect: one name, capitalised, on both (e.g. 「Створювач рилсів」). RD's Solution only lists the video-enhance / credit
strings of P0180; it says nothing about the feature name.

| Resource | 2612041 (filed) | 2612101 | 2612151 |
|---|---|---|---|
| `cine_story_tutorial_title` | Що таке створювач кінематографічних роликів? | Що таке Творець роликів? | same |
| `menu_cine_story`, `main_title_page_4` | (page showed 「Кінематографічні рилси」) | Творець роликів | same |
| `open_intro_reel_creator_title` | — | English (no UKR) | Творець роликів |
| `cine_story_notify_description` | — | …Завдання Творець роликів завершено… | same |

In the APK the name is now one, capitalised 「Творець роликів」 (different wording from Expect's example, which was only an "e.g.").
Pre-verdict: **LIKELY FIXED** in the APK (since 2612101); **NEEDS SCREEN** for the Launcher 「Кінематичні рилси」 (CMS).
Screen: ?-sheet title, page title, Launcher.

## P0167 — [CHS] Pro badge 「熱門」 traditional

Expect: 「热门」. `premiumIAPDlg_popular` CHS: 熱門 → **热门**. Pre-verdict: **LIKELY FIXED**. Screen: Pro badge above the yearly plan.

## P0168 — [DEU] Pro subtitle 「Unbegrenze Assets」

Expect: 「Unbegrenzte Assets」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `premiumIAPDlg_subtitle` | Ohne Wasserzeichen. Unbegrenze Assets. Keine Werbung.\n50% Rabatt für alle Credit-Pakete. | …Unbegrenzte Assets… |
| `premiumIAPDlg_promotion_subtitle` | …Unbegrenze Assets… | …Unbegrenzte Assets… |

Pre-verdict: **LIKELY FIXED**. Screen: Pro subtitle.

## P0169 — [ITA] Pro subtitle article and capitals

Expect: 「Senza filigrana」, 「Risorse illimitate」, 「Senza pubblicità」, 「su tutti i pacchetti di crediti」.
RD: article fixed; "our ITA rule from the native linguist says short labels use Title Case or follow the English capitalisation".

| Resource | 2612101 | 2612151 |
|---|---|---|
| `premiumIAPDlg_subtitle` | Senza Filigrane. Risorse Illimitate. Senza Spot.\n50% di sconto su tutti pacchetti crediti. | Senza Filigrana. Risorse Illimitate. Senza Pubblicità.\n50% di sconto su tutti i pacchetti di crediti. |
| `premiumIAPDlg_promotion_subtitle` | (same, one line) | (same fix, one line) |
| `ad_free`, `inspiredList_premium_iap_title_no_ads` | Senza Spot | Senza Pubblicità |
| `premiumIAPDlg_iap_item_noAds` (tile) | Senza\nSpot | **unchanged** Senza\nSpot |

RD's Solution differs from Expect on the capitals: RD keeps Title Case under its native-linguist rule. The article,
「Filigrana」 and 「Pubblicità」 match Expect. Pre-verdict: **LIKELY FIXED per RD's Solution**. Whether Title Case is
acceptable is the tester's call. Watch the 「Senza Spot」 tile beside the new 「Senza Pubblicità」. Screen: Pro subtitle and tiles.

## P0170 — [NLD] Pro badge 「59% UIT」

Expect: 「59% korting」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `summer_discount_off` | uit | korting |
| `premiumIAPDlg_price_difference` | %s\nUit | %s\nkorting |
| `premiumIAPDlg_price_promotion_html` | <big>%s</big> uit | <big>%s</big> korting |

Which resource the badge uses: the old screens (NLD 「UIT」, ESM 「DESACTIVADO」, ARA 「إيقاف」, VIT 「TẮT」, TRK 「KAPALI」,
NOR 「AV」) match `summer_discount_off` (upper-cased by the app) and `premiumIAPDlg_price_difference`. They do not match `abc_capital_off`
(TRK 「KAPAT」) or `premiumIAPDlg_price_promotion` (NLD 「%s korting」 already). Both candidates changed. Pre-verdict:
**LIKELY FIXED**; **NEEDS SCREEN** because the badge is put together at runtime (probably 「59% KORTING」, upper-cased).
Screen: Pro badge on the yearly plan.

## P0171 — [HIN] Pro subtitle 「असीमित गुण」

Expect: 「कोई वॉटरमार्क नहीं। असीमित एसेट्स। विज्ञापन नहीं। सभी क्रेडिट पैक पर 50% की छूट।」

`premiumIAPDlg_subtitle` / `premiumIAPDlg_promotion_subtitle` HIN: 「…असीमित गुण…」 → 「कोई वॉटरमार्क नहीं। असीमित एसेट्स। विज्ञापन नहीं।(\n| )सभी क्रेडिट पैक पर 50% की छूट।」, exactly Expect.
Pre-verdict: **LIKELY FIXED**. Screen: Pro subtitle.

## P0172 — [ESM] Pro 「59% DESACTIVADO」 and 「Video Mejorar」

Expect: 「59% DE DESCUENTO」 and 「Mejora de video」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `summer_discount_off` | desactivado | de descuento |
| `premiumIAPDlg_price_difference` | %s\nDesactivado | %s\nde descuento |
| `premiumIAPDlg_iap_item_video_enhancer`, `menu_video_enhancer` | Video\nMejorar | Mejora de\nvideo |
| `video_enhance` (falls back to es) | Potenciador de\nvideo | same |

Pre-verdict: **LIKELY FIXED**; **NEEDS SCREEN** for the composed badge. Screen: Pro badge, tiles.

## P0173 — [ARA] Pro badge 「59% إيقاف」

Expect: 「خصم 59%」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `summer_discount_off` | إيقاف | خصم |
| `premiumIAPDlg_price_difference` | %s\nإيقاف | %s\nخصم |

The word is fixed. The order (「59% خصم」 from `%s` + word, against Expect's 「خصم 59%」) is decided at runtime and by RTL
display. Pre-verdict: **LIKELY FIXED** (word) · **NEEDS SCREEN** (order). Screen: Pro badge.

## P0174 — [VIT] Pro 「59% TẮT」 and three tiles

Expect: 「Giảm 59%」, 「Không dấu chìm」, 「Cải thiện video」, 「Xuất 4K」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `summer_discount_off` | tắt | giảm giá |
| `premiumIAPDlg_price_difference` | %s\nTắt | Giảm\n%s |
| `premiumIAPDlg_iap_item_removeWaterMark` | Ko\nDấu chìm | Không\ndấu chìm |
| `premiumIAPDlg_iap_item_video_enhancer`, `menu_video_enhancer`, `video_enhance` | Video\nCải thiện | Cải thiện\nvideo |
| `premiumIAPDlg_iap_item_4K_output` | 4K Đầu Ra | Xuất 4K |
| `premiumIAPDlg_iap_item_HD_output` | HD Đầu Ra | Xuất HD |
| `premiumIAPDlg_iap_item_noAds` | Ko\nQC | Không\nquảng cáo |

Tiles: exactly Expect. Badge: 「59% GIẢM GIÁ」 if it uses `summer_discount_off`, 「GIẢM 59%」 if `price_difference`.
Either fixes 「TẮT」, but only the second gives Expect's order. Pre-verdict: **LIKELY FIXED** (tiles) · **NEEDS SCREEN** (badge).
Untouched: `premiumIAPDlg_iap_item_credits` 「100 Tín Dụng Hàng Tháng」 (title case, not in the bug). Screen: Pro badge, tiles.

## P0175 — [PLK] Pro benefit tiles grammar

Expect: 「Brak znaku wodnego」, 「Ulepszanie wideo」, 「100 kredytów miesięcznie」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `premiumIAPDlg_iap_item_removeWaterMark` | Brak\nZnak wodny | Brak\nznaku wodnego |
| `premiumIAPDlg_iap_item_video_enhancer`, `menu_video_enhancer`, `video_enhance` | Wideo\nUlepszenie | Ulepszanie\nwideo |
| `premiumIAPDlg_iap_item_n_credits` | %d Miesięczne Kredyty | %d kredytów miesięcznie |
| `premiumIAPDlg_iap_item_credits` | 100 Kredytów miesięcznie | 100 kredytów miesięcznie |
| `premiumIAPDlg_subtitle` | Brak Znaku Wodnego. Nielimitowane Zasoby. Brak Reklam.\n50% Zniżki Na Pakiet Kredytów. | Brak znaku wodnego. Nielimitowane zasoby. Brak reklam.\n50% zniżki na pakiet kredytów. |
| `description_remove_watermark_ads` | Usuń\nZnak wodny & Reklamy | Usuń\nznak wodny i reklamy |

Pre-verdict: **LIKELY FIXED**. Screen: Pro tiles.

## P0176 — [TRK] Pro 「59% KAPALI」 and 「Video İyileştir」

Expect: 「%59 İNDİRİM」 and 「Video İyileştirme」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `summer_discount_off` | kapalı | indirim |
| `premiumIAPDlg_price_difference` | %s\nKapalı | %s\nİndirim |
| `premiumIAPDlg_price_promotion_html` | <big>%s</big> kapalı | <big>%s</big> indirim |
| `premiumIAPDlg_iap_item_video_enhancer`, `menu_video_enhancer`, `video_enhance` | Video\nİyileştir | Video\nİyileştirme |

The tile is fixed. Badge: the word is fixed, but two things need the screen. First, the number format: Turkish writes
「%59」, while the app's `%s` likely gives 「59%」. Second, the dotted capital: 「indirim」 upper-cased outside a Turkish
locale gives 「INDIRIM」, not 「İNDİRİM」. Pre-verdict: **LIKELY FIXED** (tile, word) · **NEEDS SCREEN** (badge).
Untouched: `premiumIAPDlg_iap_item_n_credits` 「%d Aylık krediler」 (not in the bug). Screen: Pro badge, tiles.

## P0177 — [SVE] Pro subtitle case and 「Video förbättra」

Expect: 「Obegränsade resurser」, 「Ingen reklam」, 「Ingen vattenstämpel」, 「Videoförbättring」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `premiumIAPDlg_subtitle` | Ingen vattenstämpel. obegränsade resurser. ingen reklam.\n50% rabatt på kreditpaket. | Ingen vattenstämpel. Obegränsade resurser. Ingen reklam.\n50 % rabatt på kreditpaket. |
| `premiumIAPDlg_promotion_subtitle` | …obegränsade… ingen reklam… | …Obegränsade… Ingen reklam… |
| `premiumIAPDlg_iap_item_removeWaterMark` | Ingen\nVattenstämpel | Ingen\nvattenstämpel |
| `premiumIAPDlg_iap_item_video_enhancer`, `menu_video_enhancer`, `video_enhance` | Video\nförbättra | Videoförbättring (one word, no line break) |
| `premiumIAPDlg_iap_item_credits` / `_n_credits` | 100 / %d Månatliga krediter | 100 / %d krediter per månad |

Pre-verdict: **LIKELY FIXED**. Check on screen that the one-word 「Videoförbättring」 fits its tile, since the line
break is gone. Screen: Pro subtitle, tiles.

## P0178 — [DAN] Pro tiles 「Ingen Vandmærke」, 「Video forbedring」

Expect: 「Ingen vandmærke」, 「100 kreditter om måneden」, 「Videoforbedring」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `premiumIAPDlg_iap_item_removeWaterMark` | Ingen\nVandmærke | Ingen\nvandmærke |
| `premiumIAPDlg_iap_item_credits` / `_n_credits` | 100 / %d Månedlige kreditter | 100 / %d kreditter om måneden |
| `premiumIAPDlg_iap_item_video_enhancer`, `menu_video_enhancer`, `video_enhance` | Video\nforbedring | Videoforbedring |

Pre-verdict: **LIKELY FIXED** (check 「Videoforbedring」 fits on one line). Screen: Pro tiles.

## P0179 — [NOR] Pro 「59% AV」 and 「Video forbedre」

Expect: 「59 % RABATT」, 「100 kreditter i måneden」, 「Videoforbedring」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `summer_discount_off` | av | rabatt |
| `premiumIAPDlg_price_difference` | %s\nav | %s\nrabatt |
| `premiumIAPDlg_iap_item_credits` / `_n_credits` | 100 / %d Månedlige kreditter | 100 / %d kreditter i måneden |
| `premiumIAPDlg_iap_item_video_enhancer`, `menu_video_enhancer`, `video_enhance` | Video\nforbedre | Videoforbedring |

Pre-verdict: **LIKELY FIXED**; **NEEDS SCREEN** for the badge (word fixed; 「59 %」 with a space depends on runtime formatting).
Screen: Pro badge, tiles.

## P0180 — [UKR] Pro tiles 「100 Місячні кредити」, 「Покращення Відео」

Expect: 「100 кредитів щомісяця」 and 「Покращення відео」.

| Resource | 2612101 | 2612151 |
|---|---|---|
| `premiumIAPDlg_iap_item_n_credits` | %d Місячні кредити | %d кредитів щомісяця |
| `premiumIAPDlg_iap_item_credits` | 100 Кредитів на місяць | 100 кредитів щомісяця |
| `premiumIAPDlg_iap_item_video_enhancer`, `menu_video_enhancer`, `video_enhance` | Покращення\nВідео | Покращення\nвідео |

Pre-verdict: **LIKELY FIXED**. Screen: Pro tiles.

---

Reproduce: `node tools/apk-strings.ts --old <2612101.apk> --new <2612151.apk> --names <a,b> --langs <TAGS>` (or
`--grep <regex>` to find a resource by its text). The APK file names contain spaces; pass them quoted or through a symlink.
