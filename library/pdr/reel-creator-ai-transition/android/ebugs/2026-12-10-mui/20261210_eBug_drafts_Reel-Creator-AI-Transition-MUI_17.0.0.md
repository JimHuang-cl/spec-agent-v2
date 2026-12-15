# Reel Creator — AI Transition (Android) — eBug drafts, MUI run, PDR-A 17.0.0 build 2612041

**Source:** pdr-spec-agent-v2 run `library/pdr/reel-creator-ai-transition/android/runs/2026-12-10-mui/` — MUI phase of draft `drafts/20261204-153133` (approved v1, TC-095 – TC-121; REQ-006), 2026-12-10 16:45 → 19:40 (UTC+8): TC-095 from the APK of 17.0.0 (2612041), TC-096 – TC-121 walked on Samsung SM-A5560 (Galaxy A55) / Android 17 (adb R5CXA1FBTFJ), build 17.0.0 (2612041), TR261204-0027, Stage server, account PDRA (qaapp.pdra@gmail.com). Tally: `runs/2026-12-10-mui/report.md`.

**Status:** reviewed 2026-12-11 (`decisions.md`, 「file all of them」); all 24 entries filed over the API on TR261204-0027 (build 2612041), source tag [AIAgent]: DRA262612P0143 – P0166 (`filed_bugcodes.md`).

**Filed by:** ETHAN_HSU on 2026-12-11 (Creator read back on every ticket).

Rules: spec-agent-v2 `ebugs.md` step 1, `references/mui.md` §4 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line and an image on every entry, no video). None is failure-related (no generation was started; the sliced logs hold no failure line of this feature and no crash), so no log excerpt is attached. There is no translation sheet (`mui.json` sheet null): each Spec Link is the Design board that draws the English string, and the translations were judged by the run (`mui.md` §3).

**What is drafted:** two layout / truncation bugs for RD (the Home section titles cut in every language, English included; the Polish template name), and translation bugs for PC-Doc: the 18 untranslated Reel Creator strings (`[MUI]`, every language), the Send Feedback label markup (ARA, TRK) and colourless asterisks (seven languages), then one bug per language for the strings left in English there and the translation doubts with a plainly better wording that a walk showed on screen (`mui.md` §4 *Better translations are filed*). Doubts that may be an intended name, or that no walk showed, wait for your call in the Translation doubts panel.

**Grouping (mui.md §4).** Strings that are missing or wrong in the same set of languages are one bug: so a language's English leftovers (MAY CMS content, ESM field 1, VIT consent line) and its filed doubts are one bug, while ARA + TRK (markup) and the seven-language asterisk set are bugs of their own. The Home title clipping is not split per language: its cause is the title box, which clips English too (ISS-RCAT-12, QA note).

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD, PM or PC-Doc.

---

## 1. ISS-RCAT-12 — Reel Creator Home's section titles are cut off at the bottom in every language, English included  ·  Class: UI  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-096 – TC-098, TC-100 – TC-106, TC-108, TC-110, TC-112 – TC-121 (all 26 walks show it; IND, MAY, ESM only on the emojis); English: R1 rc-home2.png  ·  **Reproduce:** 26/26 languages + English  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** The Home's section title (text_theme_name) sits in a 62 px box ([45,258][1035,320] / [45,1021][1035,1083] on the A55) that is shorter than its line, so everything below the baseline is cut at the same row (y 319) in every language: the English Home of R1 already loses the tails of 「Trending」 g and 「Recap」 p and the bottom of each emoji; translated titles lose letters that change the word (DEU 「Übergänge」 reads 「Überaänae」, VIT 「Điện ảnh」 loses the dot below ệ and reads 「Điên」, ARA 「سينمائي」 reads 「سنمائ」, HIN 「ट्रांज़िशन」 loses the subscript ra, TRK 「Geçişler」 loses its cedillas, HEB 「קולנועי」 loses the tail of ק). Drafted as **one layout bug for every language, not per-language [MUI] truncation bugs**, because the cause is the box height, not any translation: it clips in English too and one fix (a taller box or no fixed height) clears all 27 languages; mui.md's one-truncation-bug-per-language rule is for a string too long for its control. Page source shows the text whole; only the screenshots show it (crops TC-1xx-home-header-crop.png). On screen: Every section title is cut off at the bottom of its box: in English the tails of 「g」 (「Trending」) and 「p」 (「Recap」) and the bottom of each emoji are missing; in other languages letters lose their lower parts (German 「Übergänge」 reads 「Überaänae」, Vietnamese 「Điện ảnh」 reads 「Điên ảnh」, Arabic 「سينمائي」 reads 「سنمائ」, Hindi 「ट्रांज़िशन」 loses its subscript ra). The same in all 26 languages tested. Expected in full: Each section title shows whole, descenders, marks below the line and emojis included, in English and in every language.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][UI] Reel Creator: Home section titles are cut off at the bottom in every language
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Check the title above each row (「Trending」, 「Year-End Recap」)
4. Set PowerDirector's app language to German (de-DE) in Android's per-app language settings
5. Tap 「Reel Creator」 on the Launcher
6. Check the title 「Übergänge」

Result:
Every Home section title loses its bottom: 「Trending」 g, 「Übergänge」 reads 「Überaänae」, 「Điện」 reads 「Điên」.
摘要：首頁分區標題底部被切掉（含英文）。
{17.0.0_rcat12_en_home_titles_cut.jpg} {17.0.0_rcat12_deu_ubergange_cut.jpg} {17.0.0_rcat12_vit_dien_anh_cut.jpg} {17.0.0_rcat12_ara_title_cut.jpg} {17.0.0_rcat12_hin_title_cut.jpg}

Expect Result:
Each section title shows whole, letters, marks and emojis included, in every language.
摘要：分區標題應完整顯示（含下伸部、下方符號與 emoji）。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
Spec Link: Reel Creator Design spec, Main Flow board (Home: one row per theme, title above each row) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/01_ISS-RCAT-12/`

---

## 2. ISS-RCAT-13 — PLK: the template name 「Przesunięcie podczas chodzenia」 is truncated on the template preview  ·  Class: UI  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-114  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** Walking Shift's Polish name (CMS) is cut on its one line with 「…」 on the template preview; the preview page shows the same name whole on two lines (TC-114-preview.png). Only the name is new here: the description cut with 「…」 and no 「More」 on the same screen is TC-019's defect, DRA262612P0082 (dedupe.txt). No other language cuts a template name (all 26 walked). On screen: The name shows as 「Przesunięcie podczas chodze…」: 「chodzenia」 is cut off.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][PLK] Reel Creator: 「Przesunięcie podczas chodzenia」 template name is truncated
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Polish (pl-PL) in Android's per-app language settings
3. Tap 「Filmowe rolki」 on the Launcher
4. Tap the first template of the 「Przejścia」 row
5. Swipe up four times
6. Check the template name

Result:
The name shows as 「Przesunięcie podczas chodze…」: 「chodzenia」 is cut off.
摘要：波蘭文介面中，模板預覽頁的模板名稱被截斷為「Przesunięcie podczas chodze…」。
{17.0.0_rcat13_plk_name_cut.jpg} {17.0.0_rcat13_plk_name_whole_on_preview.jpg}

Expect Result:
The whole name 「Przesunięcie podczas chodzenia」 shows, as the preview page shows it.
摘要：模板名稱應完整顯示。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: truncation — PLK
Spec Link: Reel Creator Design spec, Template Preview board (name, description, info row 「1 Photo」, 「Use」) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1424-36606
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/02_ISS-RCAT-13/`

---

## 3. ISS-RCAT-14 — Reel Creator's own strings are not translated in any language (「Use」, 「Your media」, Add Media titles, counters, toasts)  ·  Class: UI  ·  Severity: S2  ·  Owner: PC-Doc

**Report step:** TC-095 (APK), seen on every walk TC-096 – TC-121  ·  **Reproduce:** 26/26 languages  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** mui-strings.ts on the 17.0.0 (2612041) APK: all 18 reel_creator_* string resources have no translation in any of the 26 languages (468 missing; mui/mui-strings.md); every walk shows them in English. ARA and FAR format the counts in these English strings with Arabic-Indic / Persian digits (「Select ٦ photos」, 「۶/۶」). Also the What is Reel Creator? body (cine_story_tutorial_content, TD-1): its English is new but all 26 translations are still the old one-photo Cinematic Reel text (e.g. DEU 「Fotos in szenisches Video verwandeln.」), i.e. the new English was translated in no language; grouped here because it is the same set of languages (mui.md §4: a wrong translation is grouped like a missing one). No translation sheet: the Spec Link is the Design board that draws the English strings. The same strings are shared with Reel Creator Opus (its MUI run of 2026-12-10): file once. On screen: These Reel Creator strings stay in English in every language: 「Use」, the type labels 「1 Photo」 / 「N Photos」 / 「N–M Photos」 / 「Photos & Videos」, the Add Media titles 「Select N photos」 / 「Select N–M photos (n/M)」 / 「Select photos & videos」, 「Your media」, 「Language」, the counters 「n/N」 and 「n/N files · Video …」, and the toasts 「At least N photos are required.」 and 「Up to N photos for this template.」 (18 strings, 26 languages). The What is Reel Creator? text still says the old feature in every language (German 「Fotos in szenisches Video verwandeln.」 for 「Pick a template, add your media, and AI turns it into a reel.」). Expected in full: Each string shows in the app language, e.g. German 「Verwenden」, 「Deine Medien」, 「6 Fotos auswählen」, 「Mindestens 6 Fotos erforderlich.」, and the What is Reel Creator? text translates 「Pick a template, add your media, and AI turns it into a reel.」

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][MUI] Reel Creator: 「Use」, 「Your media」, Add Media titles and toasts are not translated
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to German (de-DE) in Android's per-app language settings
3. Tap 「Reel Creator」 on the Launcher
4. Tap 「?」 at the top right
5. Tap ✕
6. Tap the first template of the 「Übergänge」 row
7. Swipe up four times
8. Tap 「Use」
9. Tap one photo
10. Tap 「Weiter」
11. Tap six more photos
12. Tap 「Weiter」
13. Tap ✕ on one photo
14. Check the texts on each screen

Result:
「Use」, 「6 Photos」, 「Select 6 photos」, 「Your media」 and the toasts stay in English in all 26 languages.
摘要：Reel Creator 字串在 26 種語系皆未翻譯。
{17.0.0_rcat14_deu_use_6_photos.jpg} {17.0.0_rcat14_deu_select_6_photos.jpg} {17.0.0_rcat14_jpn_min_toast.jpg} {17.0.0_rcat14_kor_max_toast.jpg} {17.0.0_rcat14_deu_your_media_counter.jpg} {17.0.0_rcat14_ara_select_arabic_digits.jpg} {17.0.0_rcat14_deu_demo_old_text.jpg}

Expect Result:
Every Reel Creator string shows in the app language, e.g. German 「Verwenden」, 「6 Fotos auswählen」.
摘要：所有字串應依介面語系翻譯；說明文字應翻譯新的英文內容。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — all
Spec Link: Reel Creator Design spec, Add Media board (title, panel 「Select … photos (n/max)」, limit and minimum toasts) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1425-37201
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/03_ISS-RCAT-14/`

---

## 4. ISS-RCAT-15 — ARA, TRK: Send Feedback's required-field labels show raw 「<font color=…>」 markup  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-112, TC-115  ·  **Reproduce:** 2/2 languages  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** aapt2 on the 2612041 APK: feedback_contact_information_required, feedback_ai_feature_name_label and feedback_ai_issue_label are styled strings (font;color=#F44056 on the 「*」) in English and the other languages, but plain strings holding the literal markup in ar and tr (tr's third reads 「<font color=\#F44056\>*」), so the tags are printed. Fixed in the translated resources, so PC-Doc. Send Feedback opens from Reel Creator's result page (Design: Alternative & Exception board). On screen: The three required-field labels end in raw markup instead of a red 「*」: 「معلومات الاتصال<font color="#F44056">*"<」, 「1. اسم ميزة AI<font color="#F44056">*"<」, 「2. ما المشكلة؟<font color="#F44056">*"<」. Turkish the same: 「İletişim bilgileri<font color="#F44056">*」, 「1. AI Özellik Adı<font color="#F44056">*」, 「2. Sorun nedir?<font color=\#F44056\>*」. Expected in full: Each label ends in a red 「*」 with no markup, as in English and the other languages.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][ARA][TRK] Reel Creator: Send Feedback field labels show raw 「<font color=…>」 markup
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Arabic (ar-SA) in Android's per-app language settings
3. Tap 「سحر AI」 on the bottom bar
4. Tap 「أعمالي الفنية」
5. Tap the first thumbnail of the 「منشئ الريلز」 row
6. Tap 「عرض」 on the first task
7. Tap the feedback icon at the top right of the result page
8. Check the labels above the fields

Result:
The required-field labels end in raw markup: 「معلومات الاتصال<font color="#F44056">*"<」.
摘要：必填欄位標籤顯示 <font> 原始碼。
{17.0.0_rcat15_ara_feedback_markup.jpg} {17.0.0_rcat15_trk_feedback_markup.jpg}

Expect Result:
Each label ends in a red 「*」 with no markup.
摘要：標籤應只顯示紅色星號，不應出現原始碼。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — ARA, TRK
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/04_ISS-RCAT-15/`

---

## 5. ISS-RCAT-16 — PLK, FAR, HEB, SVE, DAN, NOR, UKR: Send Feedback's required-field asterisks are white, not red  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-114, TC-116 – TC-121  ·  **Reproduce:** 7/7 languages  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** Same three resources as ISS-RCAT-15: in pl, fa, iw, sv, da, nb and uk the styled string keeps a font span on the 「*」 but without the colour (aapt2: 「font:19,19」 where English has 「font;color=#F44056:18,18」), so the asterisk is drawn in the label's white. Every other language walked (CHT … ESM, VIT) shows it red. A different symptom and set of languages from ISS-RCAT-15, so its own bug. On screen: The 「*」 of the three required fields is white like the label, in Polish, Persian, Hebrew, Swedish, Danish, Norwegian and Ukrainian.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][PLK][FAR][HEB][SVE][DAN][NOR][UKR] Reel Creator: Send Feedback 「*」 is white, not red
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Swedish (sv-SE) in Android's per-app language settings
3. Tap 「Ai-magi」 on the bottom bar
4. Tap 「Min konst」
5. Tap the first thumbnail of the 「Filmisk reel-skapare」 row
6. Tap 「Visa」 on the first task
7. Tap the feedback icon at the top right of the result page
8. Check the 「*」 after 「Kontaktuppgifter」, 「1. Namn på AI-funktionen」 and 「2. Vad är problemet?」

Result:
The 「*」 of the three required fields is white, like the label text.
摘要：必填星號為白色而非紅色。
{17.0.0_rcat16_sve_white_asterisk.jpg} {17.0.0_rcat16_heb_white_asterisk.jpg} {17.0.0_rcat16_plk_white_asterisk.jpg} {17.0.0_rcat16_cht_red_asterisk_reference.jpg}

Expect Result:
The 「*」 is red (#F44056), as in English and the other languages.
摘要：必填星號應為紅色。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — PLK, FAR, HEB, SVE, DAN, NOR, UKR
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/05_ISS-RCAT-16/`

---

## 6. ISS-RCAT-17 — CHS: Send Feedback mixes 「你」 and 「您」 on one page  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-097 (TD-17)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-17. CHT uses 「您」 throughout the same page. On screen: 字段与提示文字用「你」（「请描述你的问题，然后逐步向我们说明你所做的操作。」「3. 你使用了什么叙述文字？」），同一页的同意说明与离开对话框却用「您」（「提交即表示您同意…」「您确定要离开吗？」）. The page addresses the user two ways. Expected in full: One form of address on the page, 「您」 as on the consent line: 「请描述您的问题，并逐步说明您当时的操作。」, 「3. 您使用了什么叙述文字？」, 「例如：在此粘贴您使用的完整提示文字或原文……」

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][CHS] Reel Creator: Send Feedback mixes 「你」 and 「您」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Simplified Chinese (zh-Hans-CN) in Android's per-app language settings
3. Tap 「AI 魔法」 on the bottom bar
4. Tap 「我的作品」
5. Tap the first thumbnail of the 「AI 电影感运镜」 row
6. Tap 「查看」 on the first task
7. Tap the feedback icon at the top right of the result page
8. Check the field labels, placeholders and the consent line

Result:
The labels say 「你」 (「你使用了什么叙述文字？」) but the consent line says 「您」.
摘要：簡體中文「发送反馈」頁同時使用「你」與「您」。
{17.0.0_rcat17_chs_feedback_ni_nin.jpg}

Expect Result:
One form of address on the page, 「您」 (「3. 您使用了什么叙述文字？」)
摘要：同一頁應統一使用「您」。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — CHS
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/06_ISS-RCAT-17/`

---

## 7. ISS-RCAT-18 — ESP: Send Feedback and the Recent Task notice switch between tú and usted  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-099 (TD-15, TD-18)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-15, TD-18. On screen: Reel Creator speaks tú (「Describe tu problema…」, 「¿Qué indicación usaste?」, 「Elige」, 「Te avisaremos」) but these strings use usted: Recent Task 「… Descargue aquellas que desee guardar en el almacenamiento local.」, the consent line 「Al enviar, usted acepta enviarnos sus comentarios … y usted acepta nuestra Política de privacidad.」 (「usted acepta」 twice) and the leave dialog 「¿Seguro que desea salir?」. Expected in full: tú throughout: 「… Descarga las que quieras guardar en el almacenamiento local.」, 「Al enviar, aceptas enviarnos tus comentarios, la información del sistema y tu dirección de correo electrónico a CyberLink Corp, y aceptas nuestra Política de privacidad.」, 「¿Seguro que quieres salir? Se perderán todos los cambios.」

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][ESP] Reel Creator: Send Feedback and Recent Task switch between tú and usted
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Spanish (es-ES) in Android's per-app language settings
3. Tap 「Magia con IA」 on the bottom bar
4. Tap 「Mis creaciones」
5. Tap the first thumbnail of the 「Creador de Reels」 row
6. Check the notice under the title
7. Tap 「Ver」 on the first task
8. Tap the feedback icon at the top right of the result page
9. Check the placeholders and the consent line
10. Tap the system Back key
11. Check the dialog text

Result:
The notice, consent line and leave dialog use usted (「Descargue」, 「usted acepta」) while the rest uses tú.
摘要：西班牙文介面在同一流程中混用 tú 與 usted（雲端通知、同意說明、離開對話框）。
{17.0.0_rcat18_esp_notice_usted.jpg} {17.0.0_rcat18_esp_feedback_usted.jpg} {17.0.0_rcat18_esp_leave_usted.jpg}

Expect Result:
tú throughout: 「Descarga las que quieras…」, 「Al enviar, aceptas…」, 「¿Seguro que quieres salir?」.
摘要：應統一使用 tú。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — ESP
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/07_ISS-RCAT-18/`

---

## 8. ISS-RCAT-19 — KOR: the 「?」 sheet calls the feature 「시네마 릴 크리에이터」, its pages 「시네마틱 릴 크리에이터」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-100 (TD-3)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-3. Whether the name keeps 「Cinematic」 at all is TD-2 (your call on the review page); the two forms differ either way. On screen: The What is Reel Creator? title reads 「시네마 릴 크리에이터란 무엇인가요?」 while the page title and My Artwork read 「시네마틱 릴 크리에이터」: one feature, two names.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][KOR] Reel Creator: feature name differs between the 「?」 sheet and its pages
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Korean (ko-KR) in Android's per-app language settings
3. Tap 「시네마 릴 크리에이터」 on the Launcher
4. Tap 「?」 at the top right
5. Check the sheet title
6. Tap ✕
7. Tap the history icon at the top right
8. Check the page title

Result:
The sheet title reads 「시네마 릴 크리에이터란 무엇인가요?」 but the page title 「시네마틱 릴 크리에이터」.
摘要：韓文介面同一功能有兩種名稱（시네마 / 시네마틱）。
{17.0.0_rcat19_kor_sheet_title.jpg} {17.0.0_rcat19_kor_page_title.jpg}

Expect Result:
One name on every screen (「릴 크리에이터」, or 「시네마틱 릴 크리에이터」 if the long name stays).
摘要：功能名稱應統一。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — KOR
Spec Link: Reel Creator Design spec, Entry Points board (Launcher shortcut 「Reel Creator」, Demo 「What is Reel Creator?」) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-37789
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/08_ISS-RCAT-19/`

---

## 9. ISS-RCAT-20 — DEU: the feature is 「Reel Creator」 on the Launcher but 「Reel-Creator」 on its sheet  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-101 (TD-7)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-7 (the completion notice uses the hyphen too; not reached on Stage). On screen: The sheet title reads 「Was ist Reel-Creator?」 (hyphenated) while the Launcher, My Artwork and the page title read 「Reel Creator」.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][DEU] Reel Creator: feature name 「Reel-Creator」 vs 「Reel Creator」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to German (de-DE) in Android's per-app language settings
3. Tap 「Reel Creator」 on the Launcher
4. Tap 「?」 at the top right
5. Check the sheet title

Result:
The sheet title reads 「Was ist Reel-Creator?」 while every other screen reads 「Reel Creator」.
摘要：德文介面功能名稱一處有連字號、其他處沒有。
{17.0.0_rcat20_deu_reel_hyphen.jpg}

Expect Result:
「Was ist Reel Creator?」: one spelling of the name everywhere.
摘要：名稱拼寫應一致。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — DEU
Spec Link: Reel Creator Design spec, Entry Points board (Launcher shortcut 「Reel Creator」, Demo 「What is Reel Creator?」) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-37789
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/09_ISS-RCAT-20/`

---

## 10. ISS-RCAT-21 — FRA: three wrong strings: sheet title without article, 「abonnement automobile」, field 3 without 「3.」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-102 (TD-19, TD-20, TD-21)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-19, TD-20, TD-21. TD-20 is a shared credit-page string (Generate below the price opens it). Send Feedback is reached from the result page as in ISS-RCAT-15. On screen: Sheet title 「Qu'est-ce que Créateur de Reels ?」 has no article; the credit page's Auto Pass banner reads 「Réduction annuelle pour l'abonnement automobile」 (a car subscription); on Send Feedback the third field reads 「Quel prompt avez-vous utilisé ?」 without its number while fields 1 and 2 keep 「1.」 and 「2.」. Expected in full: 「Qu'est-ce que le Créateur de Reels ?」; 「Réduction sur le pass annuel à renouvellement automatique」; 「3. Quel prompt avez-vous utilisé ?」

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][FRA] Reel Creator: sheet title, Auto Pass banner and Feedback field 3 are mistranslated
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to French (fr-FR) in Android's per-app language settings
3. Tap 「Créateur de Reels」 on the Launcher
4. Tap 「?」 at the top right
5. Check the sheet title
6. Tap ✕
7. Tap the credit pill at the top right
8. Check the banner above the Auto Pass card
9. Tap the system Back key
10. Tap the system Back key
11. Tap 「Magique IA」 on the bottom bar
12. Tap 「Mon œuvre d’art」
13. Tap the first thumbnail of the 「Créateur de Reels」 row
14. Tap 「Afficher」 on the first task
15. Tap the feedback icon at the top right of the result page
16. Check the third field label

Result:
「Qu'est-ce que Créateur de Reels ?」, 「abonnement automobile」 and 「Quel prompt…」 without 「3.」.
摘要：法文介面三處翻譯有誤（缺冠詞、Auto 譯成「汽車」、第 3 欄缺編號）。
{17.0.0_rcat21_fra_sheet_title.jpg} {17.0.0_rcat21_fra_auto_pass_automobile.jpg} {17.0.0_rcat21_fra_field3_number.jpg}

Expect Result:
「Qu'est-ce que le Créateur de Reels ?」, 「…pass annuel à renouvellement automatique」, 「3. Quel prompt…」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — FRA
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate opens the Credit page) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/10_ISS-RCAT-21/`

---

## 11. ISS-RCAT-22 — ITA: the feature is 「Creatore di Reels」 on its 「?」 sheet but 「Creatore di Reel Cinematografici」 on its pages  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-103 (TD-4)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-4. The Launcher's shorter name alone would not be raised (DRA262611P0402, NAB: shorter Launcher names avoid truncation); here the 「?」 sheet and the page title, two screens in a row, disagree. On screen: The Launcher and sheet read 「Creatore di Reels」 (with an English plural 「Reels」), the page title and My Artwork 「Creatore di Reel Cinematografici」. Expected in full: 「Creatore di Reel」 on every screen.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][ITA] Reel Creator: feature name differs between screens
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Italian (it-IT) in Android's per-app language settings
3. Tap 「Creatore di Reels」 on the Launcher
4. Tap 「?」 at the top right
5. Check the sheet title
6. Tap ✕
7. Tap the history icon at the top right
8. Check the page title

Result:
The 「?」 sheet reads 「Cos'è il Creatore di Reels?」, the page title 「Creatore di Reel Cinematografici」.
摘要：義大利文介面同一功能有兩種名稱，且使用英文複數 Reels。
{17.0.0_rcat22_ita_page_title.jpg} {17.0.0_rcat22_ita_sheet_title.jpg}

Expect Result:
One name on both, 「Creatore di Reel」.
摘要：功能名稱應統一。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — ITA
Spec Link: Reel Creator Design spec, Entry Points board (Launcher shortcut 「Reel Creator」, Demo 「What is Reel Creator?」) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-37789
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/11_ISS-RCAT-22/`

---

## 12. ISS-RCAT-23 — RUS: English title case in Feedback field 3 and the template names; 「Выберите」 on a button  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-104 (TD-22)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-22 (the template names are CMS text). On screen: Field 3 reads 「3. Какую Подсказку вы использовали?」 (capital П mid-sentence); the template names are 「Встряхивание Селфи」 and 「Сдвиг При Ходьбе」 (title case, CMS); the Recent Task button reads 「Выберите」 (imperative) where Russian buttons take the infinitive. Expected in full: 「3. Какую подсказку вы использовали?」, 「Встряхивание селфи」, 「Сдвиг при ходьбе」, 「Выбрать」

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][RUS] Reel Creator: title case and imperative 「Выберите」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Russian (ru-RU) in Android's per-app language settings
3. Tap 「Шаблон」 on the bottom bar
4. Tap 「Мое творчество」
5. Tap the first thumbnail of the 「Создатель рилсов」 row
6. Check the button at the top right
7. Tap 「Просмотреть」 on the first task
8. Tap the feedback icon at the top right of the result page
9. Check the third field label

Result:
「3. Какую Подсказку…」 and 「Сдвиг При Ходьбе」 keep English capitals; the button reads 「Выберите」.
摘要：俄文介面沿用英文標題大小寫，且按鈕用祈使句。
{17.0.0_rcat23_rus_field3_case.jpg} {17.0.0_rcat23_rus_select_imperative.jpg} {17.0.0_rcat23_rus_template_name_case.jpg}

Expect Result:
「3. Какую подсказку вы использовали?」, 「Сдвиг при ходьбе」, 「Выбрать」.
摘要：應改為句首大寫與不定式。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — RUS
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/12_ISS-RCAT-23/`

---

## 13. ISS-RCAT-24 — NLD: English title case on the failed-task dialog, the 「View Details」 pill and Send Feedback's title  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-106 (TD-23)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-23. On screen: 「Probeer Andere Inhoud」, 「Details Bekijken」 and 「Feedback Verzenden」 keep the English capitals; Dutch writes titles and buttons in sentence case, as 「Mijn creaties」 and 「Meer weergeven」 on the same screens do.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][NLD] Reel Creator: English title case in three strings
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Dutch (nl-NL) in Android's per-app language settings
3. Tap 「AI Magie」 on the bottom bar
4. Tap 「Mijn creaties」
5. Tap the first thumbnail of the 「Cinematische reelmaker」 row
6. Check the pill of the fourth task
7. Tap 「Details Bekijken」
8. Check the dialog title
9. Tap 「OK」
10. Tap 「Weergeven」 on the first task
11. Tap the feedback icon at the top right of the result page
12. Check the page title

Result:
「Probeer Andere Inhoud」, 「Details Bekijken」 and 「Feedback Verzenden」 keep the English capitals.
摘要：荷蘭文介面三處沿用英文的標題大小寫。
{17.0.0_rcat24_nld_details_pill.jpg} {17.0.0_rcat24_nld_dialog_title.jpg} {17.0.0_rcat24_nld_feedback_title.jpg}

Expect Result:
「Probeer andere inhoud」, 「Details bekijken」, 「Feedback verzenden」
摘要：應改為句首大寫。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — NLD
Spec Link: Reel Creator Design spec, Main Flow board (Recent Task: title, cloud notice, 失敗 / View Details) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/13_ISS-RCAT-24/`

---

## 14. ISS-RCAT-25 — IND: Send Feedback is titled 「Layanan Pelanggan」 and field 3 reads 「Prom」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-107 (TD-24, TD-25)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-24, TD-25. On screen: The page title reads 「Layanan Pelanggan」 (Customer Service), not Send Feedback; field 3 reads 「3. Prom apa yang Anda gunakan?」, a cut spelling of 「prompt」 (the placeholder below writes 「prompt」).

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][IND] Reel Creator: Send Feedback title and field 3 are wrong
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Indonesian (id-ID) in Android's per-app language settings
3. Tap 「AI Ajaib」 on the bottom bar
4. Tap 「Karya Seni Saya」
5. Tap the first thumbnail of the 「Pembuat Reel Sinematik」 row
6. Tap 「Lihat」 on the first task
7. Tap the feedback icon at the top right of the result page
8. Check the page title and the third field label

Result:
The page is titled 「Layanan Pelanggan」 (Customer Service) and field 3 reads 「3. Prom apa…」.
摘要：印尼文「傳送意見回饋」頁標題譯成「客服」，第 3 欄「prompt」拼成「Prom」。
{17.0.0_rcat25_ind_title_prom.jpg}

Expect Result:
「Kirim Masukan」; 「3. Prompt apa yang Anda gunakan?」
摘要：應修正標題與拼字。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — IND
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/14_ISS-RCAT-25/`

---

## 15. ISS-RCAT-26 — THA: Send Feedback's 「Order Issues」 tab reads 「problems with sorting」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-108 (TD-26)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-26. On screen: The third tab reads 「ปัญหาเกี่ยวกับเรียงลำดับ」: 「เรียงลำดับ」 is order as in sorting, not a purchase order.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][THA] Reel Creator: 「Order Issues」 tab means sorting problems
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Thai (th-TH) in Android's per-app language settings
3. Tap 「เมจิก AI」 on the bottom bar
4. Tap 「งานศิลปะของฉัน」
5. Tap the first thumbnail of the 「เครื่องสร้างรีลสไตล์ภาพยนตร์」 row
6. Tap 「ดู」 on the first task
7. Tap the feedback icon at the top right of the result page
8. Check the third tab

Result:
The third tab reads 「ปัญหาเกี่ยวกับเรียงลำดับ」 (problems with sorting).
摘要：泰文第三個分頁把「訂單」譯成「排序」。
{17.0.0_rcat26_tha_order_tab.jpg}

Expect Result:
「ปัญหาเกี่ยวกับคำสั่งซื้อ」
摘要：應改為「訂單問題」。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — THA
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/15_ISS-RCAT-26/`

---

## 16. ISS-RCAT-27 — MAY: Reel Creator's Home titles, template names and descriptions are in English; consent line ends in 「..」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-109 (TD-27)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** The titles, names and descriptions are CMS data (KP-012): the fix is a Malay entry in the CMS, the double stop a resource. TD-27. On screen: The Home titles 「Cinematic」 / 「Transitions」, the template names 「Selfie Shake」 / 「Walking Shift」 and their descriptions show in English, while every other language gets them translated. Also on Send Feedback the consent line ends in a double full stop: 「… dan anda menerima Dasar Privasi kami..」. Expected in full: Malay titles, names and descriptions (as the other 25 languages get), and 「… dan anda menerima Dasar Privasi kami.」

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][MAY] Reel Creator: Home titles, template names and descriptions are in English
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Malay (ms-MY) in Android's per-app language settings
3. Tap 「Pencipta Reel Sinematik」 on the Launcher
4. Check the section titles
5. Tap the first template of the 「Transitions」 row
6. Check the name and description
7. Tap the system Back key
8. Tap the system Back key
9. Tap 「Ajaib AI」 on the bottom bar
10. Tap 「Karya Seni Saya」
11. Tap the first thumbnail of the 「Pencipta Reel Sinematik」 row
12. Tap 「Lihat」 on the first task
13. Tap the feedback icon at the top right of the result page
14. Check the line under 「Serahkan」

Result:
Home titles, template names and descriptions show in English; the consent line ends in 「kami..」.
摘要：馬來文介面 Reel Creator 首頁標題、模板名稱與說明都是英文；同意說明結尾多一個句點。
{17.0.0_rcat27_may_home_english.jpg} {17.0.0_rcat27_may_template_english.jpg} {17.0.0_rcat27_may_consent_double_stop.jpg}

Expect Result:
Malay titles, names and descriptions, and 「… Dasar Privasi kami.」.
摘要：應提供馬來文內容並修正標點。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — MAY
Spec Link: Reel Creator Design spec, Template Preview board (name, description, info row 「1 Photo」, 「Use」) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1424-36606
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/16_ISS-RCAT-27/`

---

## 17. ISS-RCAT-28 — ESM: Send Feedback field 1 is in English; usted in the notice and consent line  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-111 (TD-15)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** es-MX feedback_ai_feature_name_label is the English text (aapt2). TD-15. On screen: Field 1 reads 「1. AI Feature Name*」 in English (Spanish has 「1. Nombre de la función de IA*」). The consent line 「Al enviar, acepta que sus comentarios…」 and the Recent Task notice 「… Descargue aquellas que desee guardar…」 use usted while the rest of the page uses tú (「Describe tu problema…」, 「¿Qué prompt usaste?」). Expected in full: 「1. Nombre de la función de IA*」; tú throughout: 「Al enviar, aceptas que tus comentarios…」, 「… Descarga las que quieras guardar en el almacenamiento local.」

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][ESM] Reel Creator: Send Feedback 「1. AI Feature Name」 is in English
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Spanish (Mexico) (es-MX) in Android's per-app language settings
3. Tap 「Magia con IA」 on the bottom bar
4. Tap 「Mis obras」
5. Tap the first thumbnail of the 「Creador de reels」 row
6. Check the notice under the title
7. Tap 「Ver」 on the first task
8. Tap the feedback icon at the top right of the result page
9. Check the first field label and the consent line

Result:
Field 1 reads 「1. AI Feature Name*」 in English; the notice and consent line use usted.
摘要：墨西哥西文「傳送意見回饋」第 1 欄為英文；同意說明與雲端通知用 usted，其他用 tú。
{17.0.0_rcat28_esm_field1_english.jpg} {17.0.0_rcat28_esm_notice_usted.jpg}

Expect Result:
「1. Nombre de la función de IA*」, and tú throughout (「Descarga las que quieras…」).
摘要：應翻譯第 1 欄並統一使用 tú。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — ESM
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/17_ISS-RCAT-28/`

---

## 18. ISS-RCAT-29 — ARA: the leave dialog's No reads 「لا يوجد」 and the credit expiry line uses the wrong plural  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-112 (TD-28, TD-29)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-28, TD-29. The raw markup on the same page is ISS-RCAT-15 (ARA and TRK, another set of languages). On screen: The leave dialog's left button reads 「لا يوجد」 (there is none) as the answer to 「هل أنت متأكد أنك تريد المغادرة؟」. On the credit page (Generate below the price) the expiry line reads 「ستنتهي خلال ٧ يومًا」: 3–10 take the plural 「أيام」. Expected in full: 「لا」 (or 「إلغاء」); 「ستنتهي خلال ٧ أيام: ٠ رصيد」 (plural forms by count)

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][ARA] Reel Creator: leave dialog 「لا يوجد」 and 「٧ يومًا」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Arabic (ar-SA) in Android's per-app language settings
3. Tap 「سحر AI」 on the bottom bar
4. Tap 「أعمالي الفنية」
5. Tap the first thumbnail of the 「منشئ الريلز」 row
6. Tap 「عرض」 on the first task
7. Tap the feedback icon at the top right of the result page
8. Tap the system Back key
9. Check the dialog buttons
10. Tap 「مغادرة」
11. Tap the system Back key
12. Tap 「الرئيسية」 on the bottom bar
13. Tap 「منشئ الريلز」 on the Launcher
14. Tap the credit pill at the top right
15. Check the line above the Auto Pass card

Result:
The No button reads 「لا يوجد」 (there is none); the credit page reads 「خلال ٧ يومًا」.
摘要：阿拉伯文離開對話框的「否」譯成「沒有」；點數到期說明的複數形式錯誤。
{17.0.0_rcat29_ara_leave_no.jpg} {17.0.0_rcat29_ara_expiry_plural.jpg}

Expect Result:
「لا」 on the button and 「خلال ٧ أيام」 (plural by count).
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — ARA
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/18_ISS-RCAT-29/`

---

## 19. ISS-RCAT-30 — VIT: Send Feedback's consent line is in English; 「Ko」 and 「Mọi」 are not UI wording  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-113 (TD-30, TD-31)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-30, TD-31. On screen: The consent line under 「Gửi」 is English: 「By submitting, you agree to send your feedback, system info, and e-mail address to CyberLink Corp. and you accept our Privacy Policy.」. The leave dialog's No reads 「Ko」 (chat shorthand) beside 「Thoát」, and Add Media's album tab reads 「Mọi」 (a determiner) for All. Expected in full: A Vietnamese consent line; 「Không」; 「Tất cả」

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][VIT] Reel Creator: Send Feedback consent line is in English
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Vietnamese (vi-VN) in Android's per-app language settings
3. Tap 「AI Kỳ Diệu」 on the bottom bar
4. Tap 「Tác phẩm của tôi」
5. Tap the first thumbnail of the 「Trình tạo reel điện ảnh」 row
6. Tap 「Xem」 on the first task
7. Tap the feedback icon at the top right of the result page
8. Check the line under 「Gửi」
9. Tap the system Back key
10. Check the dialog buttons
11. Tap 「Thoát」
12. Tap the system Back key
13. Tap 「Trang chủ」 on the bottom bar
14. Tap 「Trình tạo reel điện ảnh」 on the Launcher
15. Tap the first template of the 「Chuyển cảnh」 row
16. Tap 「Use」
17. Check the album tab under 「Ảnh」

Result:
The consent line under 「Gửi」 is in English; the leave dialog reads 「Ko」; Add Media reads 「Mọi」.
摘要：越南文同意說明為英文；離開對話框「Ko」為口語縮寫；新增媒體「全部」譯成「Mọi」。
{17.0.0_rcat30_vit_consent_english.jpg} {17.0.0_rcat30_vit_leave_ko.jpg} {17.0.0_rcat30_vit_all_moi.jpg}

Expect Result:
A Vietnamese consent line, 「Không」 and 「Tất cả」.
摘要：應翻譯同意說明並修正用字。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — VIT
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/19_ISS-RCAT-30/`

---

## 20. ISS-RCAT-31 — PLK: Send Feedback's leave dialog asks 「opuścić?」 with no object  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-114 (TD-32)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-32. TD-6 (Launcher 「Filmowe rolki」 vs 「Kreator filmowych rolek」) is not filed: RD ruled the shorter Launcher name intentional, to avoid truncation (DRA262611P0402, NAB 2026-12-01, citing DRA262607-0122).

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][PLK] Reel Creator: leave dialog 「Czy na pewno chcesz opuścić?」 is incomplete
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Polish (pl-PL) in Android's per-app language settings
3. Tap 「Magia AI」 on the bottom bar
4. Tap 「Moje prace」
5. Tap the first thumbnail of the 「Filmowe rolki」 row
6. Tap 「Wyświetl」 on the first task
7. Tap the feedback icon at the top right of the result page
8. Tap the system Back key
9. Check the dialog text

Result:
The dialog reads 「Czy na pewno chcesz opuścić?」: 「opuścić」 needs an object (leave what?).
摘要：波蘭文離開對話框的句子缺受詞。
{17.0.0_rcat31_plk_leave_opuscic.jpg}

Expect Result:
「Czy na pewno chcesz wyjść? …」 (or 「opuścić tę stronę?」)
摘要：應補足句子。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — PLK
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/20_ISS-RCAT-31/`

---

## 21. ISS-RCAT-32 — TRK: the leave dialog's No reads 「Medya yok」 (no media)  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-115 (TD-33)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-33. The raw markup on the same page is ISS-RCAT-15. On screen: The left button of 「Ayrılmak istediğinizden emin misiniz?」 reads 「Medya yok」 (No media), a text taken from an empty-media string.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][TRK] Reel Creator: leave dialog No reads 「Medya yok」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Turkish (tr-TR) in Android's per-app language settings
3. Tap 「AI Büyüsü」 on the bottom bar
4. Tap 「Sanat eserlerim」
5. Tap the first thumbnail of the 「Sinematik Reel Oluşturucu」 row
6. Tap 「Görüntüle」 on the first task
7. Tap the feedback icon at the top right of the result page
8. Tap the system Back key
9. Check the dialog buttons

Result:
The left button of the leave dialog reads 「Medya yok」 (No media).
摘要：土耳其文離開對話框的「否」顯示為「沒有媒體」。
{17.0.0_rcat32_trk_leave_medya_yok.jpg}

Expect Result:
「Hayır」
摘要：應改為「Hayır」。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — TRK
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/21_ISS-RCAT-32/`

---

## 22. ISS-RCAT-33 — DAN: English title case on the failed-task dialog and the template names  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-119 (TD-35)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-35 (new in this segment; the template names are CMS text). On screen: The dialog title reads 「Prøv Andet Indhold」 and the template names 「Selfie Rystelse」 / 「Gående Forskydning」, keeping the English capitals; Danish writes titles and names in sentence case (「Send tilbagemelding」, 「Filmiske reels」 on the same screens).

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][DAN] Reel Creator: English title case on the failed-task dialog and template names
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Danish (da-DK) in Android's per-app language settings
3. Tap 「AI Magi」 on the bottom bar
4. Tap 「Mit kunstværk」
5. Tap the first thumbnail of the 「Filmiske reels」 row
6. Tap 「Se detaljer」 on the fourth task
7. Check the dialog title
8. Tap 「Godkend」
9. Tap the system Back key
10. Tap the system Back key
11. Tap 「Hjem」 on the bottom bar
12. Tap 「Filmiske reels」 on the Launcher
13. Tap the first template of the 「Overgange」 row
14. Check the template name

Result:
「Prøv Andet Indhold」 and 「Gående Forskydning」 keep the English capitals.
摘要：丹麥文對話框標題與模板名稱沿用英文的標題大小寫。
{17.0.0_rcat33_dan_dialog_title_case.jpg} {17.0.0_rcat33_dan_template_name_case.jpg}

Expect Result:
「Prøv andet indhold」, 「Selfie-rystelse」, 「Gående forskydning」
摘要：應改為句首大寫。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — DAN
Spec Link: Reel Creator Design spec, Main Flow board (Recent Task: title, cloud notice, 失敗 / View Details) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/22_ISS-RCAT-33/`

---

## 23. ISS-RCAT-34 — NOR: English title case on the failed-task dialog and the template names  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-120 (TD-36)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-36 (new in this segment; the template names are CMS text). On screen: The dialog title reads 「Prøv Annet Innhold」 and the template names 「Selfie Rystelse」 / 「Gående Forskyvning」, keeping the English capitals; Norwegian writes titles and names in sentence case (「Send tilbakemelding」, 「Filmatiske reels」 on the same screens).

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][NOR] Reel Creator: English title case on the failed-task dialog and template names
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Norwegian Bokmål (nb-NO) in Android's per-app language settings
3. Tap 「AI Magi」 on the bottom bar
4. Tap 「Mitt kunstverk」
5. Tap the first thumbnail of the 「Filmatiske reels」 row
6. Tap 「Vis detaljer」 on the fourth task
7. Check the dialog title
8. Tap 「OK」
9. Tap the system Back key
10. Tap the system Back key
11. Tap 「Hjem」 on the bottom bar
12. Tap 「Filmatiske reels」 on the Launcher
13. Tap the first template of the 「Overganger」 row
14. Check the template name

Result:
「Prøv Annet Innhold」 and 「Gående Forskyvning」 keep the English capitals.
摘要：挪威文對話框標題與模板名稱沿用英文的標題大小寫。
{17.0.0_rcat34_nor_dialog_title_case.jpg} {17.0.0_rcat34_nor_template_name_case.jpg}

Expect Result:
「Prøv annet innhold」, 「Selfie-rystelse」, 「Gående forskyvning」
摘要：應改為句首大寫。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — NOR
Spec Link: Reel Creator Design spec, Main Flow board (Recent Task: title, cloud notice, 失敗 / View Details) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/23_ISS-RCAT-34/`

---

## 24. ISS-RCAT-35 — UKR: the 「?」 sheet calls the feature 「створювач кінематографічних роликів」 (lower case), the pages 「Кінематографічні рилси」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-121 (TD-5)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-5 (the completion notice, not reached on Stage, adds 「Cinematic Reel Creator」 in English). The Launcher form 「Кінематичні рилси」 is not the APK's menu_cine_story (「Кінематографічні рилси」), so it likely comes from the CMS (KP-184); a shorter Launcher name alone is not raised (DRA262611P0402, NAB). On screen: The Launcher reads 「Кінематичні рилси」, Recent Task, My Artwork and Send Feedback 「Кінематографічні рилси」, and the What is Reel Creator? title 「Що таке створювач кінематографічних роликів?」, a third name that starts lower-case and says 「роликів」 where the others say 「рилси」. Expected in full: One name on every screen, e.g. 「Створювач рилсів」 (「Що таке Створювач рилсів?」).

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][UKR] Reel Creator: feature name differs between screens
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Ukrainian (uk-UA) in Android's per-app language settings
3. Tap 「Кінематичні рилси」 on the Launcher
4. Tap 「?」 at the top right
5. Check the sheet title
6. Tap ✕
7. Tap the history icon at the top right
8. Check the page title

Result:
The 「?」 sheet reads 「Що таке створювач кінематографічних роликів?」, the page 「Кінематографічні рилси」.
摘要：烏克蘭文同一功能有三種名稱，其中一個以小寫開頭。
{17.0.0_rcat35_ukr_page_title.jpg} {17.0.0_rcat35_ukr_sheet_title.jpg}

Expect Result:
One name, capitalised, on both, e.g. 「Створювач рилсів」.
摘要：功能名稱應統一。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — UKR
Spec Link: Reel Creator Design spec, Entry Points board (Launcher shortcut 「Reel Creator」, Demo 「What is Reel Creator?」) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-37789
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/24_ISS-RCAT-35/`

---

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-099, TC-103 – TC-107, TC-109, TC-111, TC-114, TC-115, TC-121 | Template description over two lines cut with 「…」, no 「… More」 (ESP, ITA, RUS, PTB, NLD, IND, MAY, ESM, PLK, TRK, UKR) | TC-019's defect, open same-OS ticket DRA262612P0082 (dedupe.txt): the missing 「More」 is the bug, the language only makes the text long enough to need it. |
| TC-114, TC-115, TC-117 – TC-121 | Add Media 「Premium」 source badge runs past the right edge (PLK, TRK, HEB, SVE, DAN, NOR, UKR) | The gettyimages \| iStock \| Premium source row scrolls sideways; the row itself was ruled NAB on Android (DRA262612P0085, closed: 「Android: Local + 3rd party」). |
| TC-102 – TC-104, TC-118 – TC-121 | Result page Quick actions: the 4th / 5th tile half past the right edge | Sideways-scrolling row (as in English), not a truncation. |
| TC-096 – TC-121 | Launcher tile / AI Magic card names from the CMS (e.g. SVE 「Cinematic Reel-skapare」, DAN 「Cinematic Reel-skaber」) | CMS text (KP-184); the English card is DRA262612P0081 (dedupe.txt). The app's own name forms are filed per language. |
| TC-114, TC-118 (TD-6, TD-34) | PLK Launcher 「Filmowe rolki」, SVE 「Filmiska reels」: shorter than the name on the feature's pages | Ruled: RD keeps shorter Launcher names to avoid truncation (DRA262611P0402, NAB 2026-12-01, citing DRA262607-0122; dedupe.txt). ITA, UKR are filed only for their 「?」 sheet vs page names. |
| TC-112, TC-116 | ARA / FAR show Arabic-Indic / Persian digits inside the English strings (「Select ٦ photos」, 「۶/۶」) | Part of the untranslated strings (ISS-RCAT-14); localised digits are right once the strings are translated. |
| TC-112, TC-116, TC-117 | Layout keeps the English order in ARA / FAR / HEB | Expected (KP-151): not a fail, doubt or eBug. |
| Credits | Balance moved 22 → 18 → 6 → 2 → 48 → 44 during the walks with no task or credit call from this phone | Another session on the PDRA account; nothing was generated or charged by the walks (every Generate opened the credit page). Not a finding. |

## Translation doubts

9 doubts wait for your call (File or Fine as is). The other 25 were filed above because a walk showed the string and the better wording is plain (`mui.md` §4): TD-1 → ISS-RCAT-14 ([MUI], all 26), TD-3 → ISS-RCAT-19 (KOR), TD-4 → ISS-RCAT-22 (ITA), TD-5 → ISS-RCAT-35 (UKR), TD-7 → ISS-RCAT-20 (DEU), TD-15 → ISS-RCAT-18 (ESP), ISS-RCAT-28 (ESM), TD-17 → ISS-RCAT-17 (CHS), TD-18 → ISS-RCAT-18 (ESP), TD-19 → ISS-RCAT-21 (FRA), TD-20 → ISS-RCAT-21 (FRA), TD-21 → ISS-RCAT-21 (FRA), TD-22 → ISS-RCAT-23 (RUS), TD-23 → ISS-RCAT-24 (NLD), TD-24 → ISS-RCAT-25 (IND), TD-25 → ISS-RCAT-25 (IND), TD-26 → ISS-RCAT-26 (THA), TD-27 → ISS-RCAT-27 (MAY), TD-28 → ISS-RCAT-29 (ARA), TD-29 → ISS-RCAT-29 (ARA), TD-30 → ISS-RCAT-30 (VIT), TD-31 → ISS-RCAT-30 (VIT), TD-32 → ISS-RCAT-31 (PLK), TD-33 → ISS-RCAT-32 (TRK), TD-35 → ISS-RCAT-33 (DAN), TD-36 → ISS-RCAT-34 (NOR). Why each of these is left: TD-2 possible intended name (whether the local names keep 「Cinematic」): your call; TD-8 not shown on any walk (processing notice and first-time hint not reached on Stage); TD-9 not shown (first-time hint not reached); TD-10 not shown (first-time hint not reached); TD-11 not shown (「Create another one」 not on the walked screens); TD-12 not shown (same); TD-13 not shown (same); TD-14 not shown (same); TD-16 not shown (「Attach Screenshots」 below the walked part of Send Feedback).

| ID | Language | Screen | English | App shows | Why it seems off | Better wording |
|---|---|---|---|---|---|---|
| TD-2 | CHT, CHS, JPN, KOR, ITA, NLD, IND, THA, MAY, HIN, VIT, PLK, TRK, FAR, HEB, SVE, DAN, NOR, UKR | Feature name: Launcher / page title (`menu_cine_story`, `main_title_page_4`), What is Reel Creator? title, completion notice | Reel Creator | e.g. CHT 「AI 電影感運鏡」, JPN 「AI シネマ動画」, KOR 「시네마틱 릴 크리에이터」, NLD 「Cinematische reelmaker」, SVE 「Filmisk reel-skapare」, UKR 「Кінематографічні рилси」 | The English name dropped "Cinematic" (17.0.0), but these languages keep the old Cinematic Reel Creator name; ESP, FRA, RUS, PTB, ESM, ARA, DEU already read as "Reel Creator". May be an intended local brand name: the user's call. | Local equivalent of "Reel Creator" without "Cinematic" (e.g. NLD 「Reelmaker」, SVE 「Reel-skapare」, IND 「Pembuat Reel」) — or keep, if PM wants the old name |
| TD-8 | NLD | Processing notice (`ai_storytelling_processing_notify_hint`); Don't show again (`dont_show_message_again`) | We'll let you know when it's ready! / Don't show again | 「We' laten je weten wanneer het' klaar is!」 / 「Niet' meer weergeven」 | Stray apostrophes copied from the English contractions (We'll, it's, Don't): plain spelling errors. | 「We laten je weten wanneer het klaar is!」 / 「Niet meer weergeven」 |
| TD-9 | ARA | Don't show again (`dont_show_message_again`) | Don't show again | 「لا' تظهر مرة أخرى」 | Stray apostrophe from "Don't"; `ai_video_anime_checkbox` has the same text without it. | 「لا تظهر مرة أخرى」 |
| TD-10 | HEB | Don't show again (both keys) | Don't show again | 「אל להציג שוב」 | Ungrammatical: 「אל」 takes a future-tense verb, the infinitive takes 「לא」. | 「אל תציג שוב」 (or 「לא להציג שוב」) |
| TD-11 | ESM | Create another one (`image_to_video_create_another_one` vs `recent_task_edit_another_one`) | Create another one | 「Crea otro」 vs 「Crear otro」 | The same button reads as an imperative on one screen and an infinitive on the other (ESP uses 「Crear otro」 in both). | 「Crear otro」 in both |
| TD-12 | FAR | Create another one (same two keys) | Create another one | 「یکی دیگر بسازید」 vs 「ایجاد مورد دیگر」 | Two wordings for the same button. | 「ایجاد مورد دیگر」 in both |
| TD-13 | UKR | Create another one (same two keys) | Create another one | 「Створити ще одну」 vs 「Створіть ще один」 | Infinitive vs imperative and feminine vs masculine for the same button. | 「Створити ще один」 in both |
| TD-14 | TRK | Create another one (both keys) | Create another one | 「Tekrar oluştur」 | Means "Create again / regenerate", not a new, different one. | 「Bir tane daha oluştur」 |
| TD-16 | NLD, PLK, VIT, ITA, PTB, ESM, IND, MAY | Feedback, attach screenshots (`feedback_attach_screenshots`) | Attach Screenshots (Images) | e.g. NLD 「Schermafbeeldingen Toevoegen (Afbeeldingen)」, PLK 「Załącz Zrzuty Ekranu (Obrazy)」, VIT 「Đính Kèm Ảnh Chụp Màn Hình (Hình Ảnh)」 | English title case copied into languages that write labels in sentence case (DEU, FRA, SVE, DAN, NOR, TRK already do). | Sentence case: NLD 「Schermafbeeldingen toevoegen (afbeeldingen)」, PLK 「Załącz zrzuty ekranu (obrazy)」, VIT 「Đính kèm ảnh chụp màn hình (hình ảnh)」 … |

## Reconciliation against the run

Every row of the MUI phase (27) and every translation doubt (TD-1 – TD-36).

### Row-by-row map

| Row | Lang | Result | Where it went |
|---|---|---|---|
| TC-095 | all | Fail (defect) | ISS-RCAT-14 (18 strings × 26 languages; TD-1 – TD-16 from the APK) |
| TC-096 | CHT | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings) |
| TC-097 | CHS | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-17 |
| TC-098 | JPN | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings) |
| TC-099 | ESP | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-18 |
| TC-100 | KOR | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-19 |
| TC-101 | DEU | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-20 |
| TC-102 | FRA | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-21 |
| TC-103 | ITA | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-22 |
| TC-104 | RUS | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-23 |
| TC-105 | PTB | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt) |
| TC-106 | NLD | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-24 |
| TC-107 | IND | Fail (defect) | ISS-RCAT-12 (emojis only), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-25 |
| TC-108 | THA | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-26 |
| TC-109 | MAY | Fail (defect) | ISS-RCAT-12 (emojis only), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-27 |
| TC-110 | HIN | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings) |
| TC-111 | ESM | Fail (defect) | ISS-RCAT-12 (emojis only), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-28 |
| TC-112 | ARA | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-15, ISS-RCAT-29 |
| TC-113 | VIT | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-30 |
| TC-114 | PLK | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-13 (name), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-16, ISS-RCAT-31 |
| TC-115 | TRK | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-15, ISS-RCAT-32 |
| TC-116 | FAR | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-16 |
| TC-117 | HEB | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-16 |
| TC-118 | SVE | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-16 |
| TC-119 | DAN | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-16, ISS-RCAT-33 |
| TC-120 | NOR | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-16, ISS-RCAT-34 |
| TC-121 | UKR | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-16, ISS-RCAT-35 |

### Owner split

| Owner | Entries |
|---|---|
| RD | ISS-RCAT-12 (Home titles, every language), ISS-RCAT-13 (PLK name) |
| PC-Doc | ISS-RCAT-14 – ISS-RCAT-16, and one per language from ISS-RCAT-17 on |
| PM | — |

### Open questions

The MUI rows assert R-100 / R-101 (REQ-002), which carry no Q-id. Q-1 – Q-23 of `requirements.md` are all settled by R1 (determined or filed, `question-status.json`); this phase touches none of them and opens none. Nothing is left open.

### Filing order

On TR261204-0027 (17.0.0.2612041; the R1 batch was filed there), after your decisions: ISS-RCAT-12, 13 (RD), then 14 – 16 and the per-language entries (PC-Doc). ISS-RCAT-14 is the same strings as the Reel Creator Opus MUI run: file it once.
