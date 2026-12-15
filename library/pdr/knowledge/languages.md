# Languages (MUI)

## KP-151 Right-to-left languages are not supported: the layout follows the normal format
- kind: decision · platform: both · use: analysis, run, ebug · tags: mui, rtl, layout, ara, far, heb
- source: user 2026-12-01 (chat: 「RTL is not supported so they would follow the normal format」); seen on AIGC Watermark Android run 2026-11-25-mui O-8 (TC-147, TC-151, TC-152) and Recent Task Model Info Android run 2026-11-30-mui O-10 (TC-064, TC-068, TC-069); RD's resolve note on DRA262610P0316 (「full RTL mirroring is not changed」); Reel Creator AI Transition and Reel Creator Opus Android runs 2026-12-10-mui (ARA, FAR, HEB) · verified: 17.0.0 build 2612041 (2026-12-10)

PowerDirector does not support right-to-left layout. In Arabic, Persian and Hebrew every screen keeps the English
(left-to-right) order: tabs, lists, tiles, cards (thumbnail left, 「View」 right), the bottom tab bar, close X,
chevrons, switches and dialog buttons; only the text inside a label runs right to left and the system bars mirror.
That is the expected result: an unmirrored layout is never a fail, doubt, question or eBug. Translation, truncation
and overlap are still checked in these languages as in any other.

## KP-152 My Artwork dates stay in English
- kind: fact · platform: android · use: run, ebug · tags: mui, my-artwork, date
- source: Recent Task Model Info Android run 2026-11-30-mui O-2 (TC-048 – TC-052) · verified: 16.9.0 build 2611251 (2026-11-30)

My Artwork's tile date badge reads 「Nov 30」 in English in CHT, CHS, JPN, ESP and KOR while the rest of the tab is
translated. Not in any table's string list yet; whether dates should be localized is for the user at review.

## KP-153 My Artwork's category rows change order by language
- kind: quirk · platform: android · use: run · tags: mui, my-artwork, layout, automation
- source: Recent Task Model Info Android run 2026-11-30-mui O-3 and the MUI-DEU-PTB / MUI-NLD-ESM checkpoints · verified: 16.9.0 build 2611251 (2026-11-30)

The rows (Cinematic Reel Creator, Image to Video, Text to Image, Text to Video) come in a different order per language
(EN alphabetical; CHT Text to Video first; ESP, KOR, FRA, THA Cinematic first…), and their y positions shift with the
label height. Read the order on each language before tapping a row by place.

## KP-154 Thai lines break inside words
- kind: fact · platform: android · use: run, ebug · tags: mui, tha, line-break
- source: Recent Task Model Info Android run 2026-11-30-mui O-8 (TC-060, Text to Image cloud notice) · verified: 16.9.0 build 2611251 (2026-11-30)

Thai has no spaces, so a wrapped line can break inside a compound (「…ดาวน์โหลดผล」 / 「งานที่คุณชอบ…」 splits 「ผลงาน」).
Every glyph shows; this is not a truncation.

## KP-178 Filipino is not a supported PowerDirector language
- kind: decision · platform: both · use: analysis, run, ebug · tags: mui, fil, filipino, cms, language
- source: Cinematic Reel Recommendation Android R4 wrap-up 2026-12-01, eBug comments on DRA262611P0319 (QA Propose Won't Fix; RD REMUS_CHIANG 「We don't support Filipino now.」, PM SAM_CHANG 「WF per FPO is not support language」) and run 2026-12-01-r4-full R4-f (inbox I-042) · verified: 16.9.0 build 2611301 (2026-12-01)

PowerDirector does not support Filipino: the APK has no Filipino app strings (only 240 library strings under `tl`)
and `fil` is not in its localeConfig, and it is not in `product.json` › `mui`. The CMS may still serve Filipino
template names, descriptions and captions; a half-translated Filipino screen is never a finding or eBug, and Filipino
rows are dropped at the next draft (Cinematic Reel Recommendation TC-062 / TC-063).

## KP-232 Reel Creator's intro sheet and completion notice still carry the Cinematic Reel translations
- kind: fact · platform: android · use: analysis, run, ebug · tags: mui, reel-creator, strings, apk
- source: Reel Creator AI Transition Android run 2026-12-10-mui MUI-apk, TC-095; Reel Creator Opus Android run 2026-12-10-mui MUI-apk, TC-099 (aapt2 dump of the APK; inbox I-172) · verified: 17.0.0 build 2612041 (2026-12-10)

Reel Creator's 「What is Reel Creator?」 sheet and its completion notice reuse the old Cinematic Reel keys
cine_story_tutorial_title / cine_story_tutorial_content / cine_story_notify_description with new English; their 26
translations are still the old Cinematic Reel texts (one photo to a cinematic video). Shared by every Reel Creator
template family.

## KP-233 Reel Creator Home's section titles clip the bottom of the line
- kind: risk · platform: android · use: run, ebug · tags: mui, reel-creator, home, clipping, screenshot
- source: Reel Creator AI Transition Android run 2026-12-10-mui TC-096 – TC-121 (crops TC-0xx-home-header-crop.png; R1 English rc-home2.png; inbox I-177, I-178, I-182); Reel Creator Opus Android run 2026-12-10-mui MUI walks (same titles) · verified: 17.0.0 build 2612041 (2026-12-10)

The Home section titles (text_theme_name, a 62 px box on the SM-A5560, CMS names with an emoji) cut off the bottom of
the line in every language, English too (「Trending」 g, 「Recap」 p, emojis cut flat): descenders (DEU 「Übergänge」, NLD
g, PTB ç), CJK bottom strokes, Thai loops, Hindi subscript ra, Arabic / Persian tails, VIT dots below (「Điện」 reads
「Điên」), TRK cedillas. The page source shows the text whole: only a crop of the title rows in a screenshot catches it.

## KP-237 Reel Creator's CMS texts are English in Malay
- kind: fact · platform: android · use: run, ebug · tags: mui, may, cms, reel-creator, stage
- source: Reel Creator AI Transition Android run 2026-12-10-mui TC-109 / TC-111 (Stage CMS 2026-12-10; inbox I-179) · verified: 17.0.0 build 2612041 (2026-12-10)

On the Stage CMS of 2026-12-10, Reel Creator's CMS content (Home section titles, template names and descriptions) is
served in English for MAY (ms-MY), while CHT…THA, HIN and ESM get translations. CMS data: check again on each CMS.

## KP-238 Arabic and Persian put their own digits into English strings
- kind: quirk · platform: android · use: run, ebug · tags: mui, ara, far, digits, automation, reel-creator
- source: Reel Creator AI Transition Android run 2026-12-10-mui MUI-ARA-FAR (TC-112, TC-116; recipes/mui-walk-2.steps fixed; inbox I-180) · verified: 17.0.0 build 2612041 (2026-12-10)

In Arabic and Persian the app formats every count with Arabic-Indic / Persian digits, even inside untranslated
English strings (Reel Creator: 「Select ٦ photos」, 「٦ Photos」, counter 「٦/٦」, toast 「At least ۶ photos are required.」).
A recipe step that expects Western digits (`expect 6/6`) fails there: make it optional (`?expect`) or read the digits.

## KP-239 Send Feedback's required-field asterisk by language
- kind: fact · platform: android · use: run, ebug · tags: mui, send-feedback, strings, apk, asterisk
- source: Reel Creator AI Transition Android run 2026-12-10-mui MUI-ARA-FAR, MUI-HEB-UKR TC-117 / TC-118, MUI-NLD-ESM TC-111 and an aapt2 dump of the APK (inbox I-179, I-181, I-183) · verified: 17.0.0 build 2612041 (2026-12-10)

Send Feedback's required labels (feedback_contact_information_required, feedback_ai_feature_name_label,
feedback_ai_issue_label) are styled strings with a red (font color #F44056) asterisk in English and most languages.
ar and tr hold the font tag as plain text, so the label shows the raw markup (「…<font color="#F44056">*」); da, fa, nb,
uk, pl, sv and iw keep a font span without the colour (white asterisk); es-MX's 「1. AI Feature Name」 is English (ESP
is translated). Check for a red asterisk in every MUI walk's feedback screenshots.

## KP-240 Send Feedback's leave dialog 「No」 is mistranslated in several languages
- kind: fact · platform: android · use: run, ebug · tags: mui, send-feedback, dialog, translation
- source: Reel Creator AI Transition Android run 2026-12-10-mui MUI-ARA-FAR (TD-28, TD-30, TD-33; inbox I-182) · verified: 17.0.0 build 2612041 (2026-12-10)

The leave dialog's No button reads ARA 「لا يوجد」 (there is none), TRK 「Medya yok」 (no media) and VIT 「Ko」 (shorthand);
the strings are shared with other screens. Judged as translation doubts on the MUI review page.
