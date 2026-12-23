# TR261211-0046 — bugs in scope (verify)

TR: 17.0.0.2612111 (PowerDirector Mobile for Android), due 2026-12-16. Verify list: 46 eBugs; in scope (Creator ETHAN_HSU): 33. Filed descriptions below, copied from the local filing drafts.

Out of scope (other creators): DRA262611P0012 (JAMIE_YEH), P0192 (JACKSON_CHEN), P0207, P0266, P0304, P0306, P0313, P0328, P0329, P0332 (ANGOL_HUANG), P0247, DRA262612P0134 (SAM_CHANG), P0251 (ALLENCW_CHEN).

######## DRA262610P0362 | library/pdr/ai-mini-drama/android/ebugs/2026-10-27-a2
[AIAgent] AI Mini Drama: First video on a fresh install skips the 「Get notified」 pre-prompt
```

**Description:**

```
Repro Steps:
1. Uninstall PowerDirector
2. Install PowerDirector 16.8.0 (2610212)
3. Launch the APP
4. Sign in
5. Tap AI Mini Drama on the Launcher
6. Tap the Glad We Came template
7. Tap Make my version
8. Tap English
9. Tap Yes, include captions
10. Tap Generate
11. Wait for the Create storyboard card
12. Tap Generate on the Create storyboard card
13. Wait for the Storyboard Preview
14. Tap Fast
15. Tap Preview - 30 sec
16. Tap Generate video
17. Check the result

Result:
The first Generate video goes straight to 「Thinking…」 with no notification pre-prompt (nor on the second video).
摘要：安裝後第一次產生影片直接進入「Thinking…」，未顯示通知預先提示（第二支影片亦無）。
{16.8.0_amda45_video_settings.jpg} {16.8.0_amda45_no_preprompt.jpg} {16.8.0_amda45_log.txt}

Expect Result:
The first Generate video shows 「Get notified when your video is ready?」 with 「Notify me」 and 「Not now」.
摘要：首次產生影片時應先顯示通知預先提示（Notify me / Not now）。
Spec string: 「Get notified when your video is ready?」 / 「Videos take a few minutes. We'll let you know as soon as yours is done.」

Note:
Device: Sony Xperia 10 III (XQ-BT52) / Android 12
Spec Link: AI Mini Drama PM spec (AI Mini Drama - PM Spec 20261021.pdf), 0930 updated board - https://www.figma.com/design/44RyrcOcWi2MvhGci9bO5F/AI-Mini-Drama?node-id=2016-2
<Claude Reviewed>
```

**Images:** `20261027_eBug_drafts_AI-Mini-Drama-A2_16.8.0_images/39_ISS-AMDA-45/`

---


######## DRA262611P0354 | library/pdr/recent-task-model-info/android/ebugs/2026-11-27-r1
[AIAgent] Text to Video: ‹ on Recent tasks after Generate skips the Text to Video page
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap Text To Video in the Launcher's shortcuts
3. Type a short prompt
4. Tap the model row
5. Tap Wan 2.7
6. Tap Generate
7. Tap ‹ at the top left of the Recent tasks

Result:
The app goes back to the Launcher, skipping the Text to Video page. Image to Video returns to its tool page.
摘要：生成後在最近任務按 ‹ 直接回到 Launcher，略過 Text to Video 頁面。
{16.9.0_rtm03_t2v_recent.jpg} {16.9.0_rtm03_after_back.jpg}

Expect Result:
‹ on the Recent tasks returns to the Text to Video page, one step back, as in Image to Video.
摘要：在最近任務按 ‹ 應回到 Text to Video 頁面（返回上一層，同 Image to Video）。

Note:
Device: Sony XQ-BT52 (Xperia 10 III) / Android 12
Spec Link: AI Magic Design Figma, Video board (Recent task opened from the tool, ‹ back) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261127_eBug_drafts_Recent-Task-Model-Info-R1_16.9.0_images/03_ISS-RTM-03/`

---


######## DRA262611P0380 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][JPN] Recent task: My Artwork tab 「マイ 作品集」 has a stray space
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Japanese (ja-JP) in Android's per-app language settings
3. Tap 「AI マジック」 on the bottom bar
4. Tap 「マイ 作品集」
5. Check the tab title

Result:
The My Artwork tab reads 「マイ 作品集」 with a space inside the name.
摘要：日文介面中，「我的作品」分頁標題「マイ 作品集」中間多了一個空格。
{16.9.0_rtm13_jpn_myartwork_tab.jpg}

Expect Result:
The tab reads 「マイ作品集」 with no space.
摘要：分頁標題應為「マイ作品集」，不含空格。

[AI Recommendation]
My Artwork tab: 「マイ 作品集」 → 「マイ作品集」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — JPN
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (My Artwork tab 「My Artwork」) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/01_ISS-RTM-13/`

---

######## DRA262611P0381 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][ESP] Recent task: 「Mi dibujo artístico」 and 「video」 in tool names need Spain Spanish wording
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Spanish (Spain) (es-ES) in Android's per-app language settings
3. Tap 「Magia con IA」 on the bottom bar
4. Tap 「Mi dibujo artístico」
5. Check the tab title and the 「Imagen a video」 row
6. Scroll down My Artwork
7. Tap 「Texto a video」
8. Check the page title

Result:
My Artwork reads 「Mi dibujo artístico」; tool names say 「video」 but the result page says 「vídeo」.
摘要：西班牙文中「我的作品」譯成「我的藝術畫」，工具名稱用 video，結果頁卻用 vídeo。
{16.9.0_rtm14_esp_myartwork.jpg} {16.9.0_rtm14_esp_t2v_title.jpg}

Expect Result:
My Artwork reads 「Mis creaciones」 and the tool names use Spain Spanish 「vídeo」.
摘要：「我的作品」應譯為「Mis creaciones」，工具名稱應與結果頁一致使用「vídeo」。

[AI Recommendation]
My Artwork tab: 「Mi dibujo artístico」 → 「Mis creaciones」
Image to Video (My Artwork row, Recent page title): 「Imagen a video」 → 「Imagen a vídeo」
Text to Video (My Artwork row, Recent page title): 「Texto a video」 → 「Texto a vídeo」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — ESP
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (My Artwork tab, card rows 「Image to Video」 and 「Text to Video」) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/02_ISS-RTM-14/`

---

######## DRA262611P0383 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][DEU] Recent task: Cloud notices read 「für die Dauer 1 Jahres」 and View reads 「Ansicht」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to German (de-DE) in Android's per-app language settings
3. Tap 「KI-Magic」 on the bottom bar
4. Tap 「Mein Artwork」
5. Tap 「Bild zu Video」
6. Check the notice and the 「Ansicht」 buttons
7. Tap the close button at the top left
8. Tap 「Text zu Bild」
9. Check the notice at the bottom of the page

Result:
The notices say 「für die Dauer 1 Jahres」 and 「Laden Sie die herunter」; View reads the noun 「Ansicht」.
摘要：德文的雲端保存提示文法錯誤，「檢視」按鈕譯為名詞「Ansicht」。
{16.9.0_rtm16_deu_i2v_notice_view.jpg} {16.9.0_rtm16_deu_tti_notice.jpg}

Expect Result:
The notices read 「1 Jahr lang」 in full sentences and the button reads the verb 「Anzeigen」.
摘要：提示應改為文法正確的句子（「1 Jahr lang」），按鈕應為動詞「Anzeigen」。

[AI Recommendation]
Recent page notice (Image to Video, Text to Video, Cinematic Reel Creator): 「Aufgaben werden für die Dauer 1 Jahres in der Cloud gespeichert. Laden Sie die herunter, die im lokalen Speicher gespeichert werden sollen.」 → 「Aufgaben werden 1 Jahr lang in der Cloud gespeichert. Laden Sie alle Aufgaben herunter, die Sie im lokalen Speicher behalten möchten.」
Text to Image page notice: 「Ihre Kreationen bleiben für die Dauer 1 Jahres in der Cloud. Laden Sie rechtzeitig herunter, was Ihnen gefällt.」 → 「Ihre Kreationen bleiben 1 Jahr lang in der Cloud. Laden Sie rechtzeitig herunter, was Ihnen gefällt.」
Recent card button: 「Ansicht」 → 「Anzeigen」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — DEU
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (Recent page notice 「Tasks are stored on the cloud for 1 Year. …」 and 「View」) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/04_ISS-RTM-16/`

---

######## DRA262611P0384 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][ITA] Recent task: My Artwork 「Grafiche」 and tool names need better Italian wording
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Italian (it-IT) in Android's per-app language settings
3. Tap 「Magic AI」 on the bottom bar
4. Tap 「Grafiche」
5. Scroll down My Artwork
6. Check the tab title and the card rows

Result:
My Artwork reads 「Grafiche」; tool names mix 「a」 / 「in」, capitals and gender (「Reel Cinematografiche」).
摘要：義大利文「我的作品」譯成「圖形」，工具名稱的介系詞、大小寫與詞性不一致。
{16.9.0_rtm17_ita_myartwork.jpg}

Expect Result:
My Artwork reads 「Le mie creazioni」 and the tool names follow one pattern (list below).
摘要：「我的作品」應譯為「Le mie creazioni」，工具名稱應統一句型與大小寫（見建議）。

[AI Recommendation]
My Artwork tab: 「Grafiche」 → 「Le mie creazioni」
Text to Image: 「Testo a immagine」 → 「Testo in immagine」
Text to Video: 「Testo in Video」 → 「Testo in video」
Image to Video: 「Immagine in Video」 → 「Immagine in video」
Cinematic Reel Creator: 「Creatore di Reel Cinematografiche」 → 「Creatore di reel cinematografici」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — ITA
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (My Artwork tab and the four card rows) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/05_ISS-RTM-17/`

---

######## DRA262611P0385 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][RUS] Recent task: Text to Image reads 「Текст для изображения」, not 「Текст в изображение」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Russian (ru-RU) in Android's per-app language settings
3. Tap 「Волшебный ИИ」 on the bottom bar
4. Tap 「Мое творчество」
5. Scroll down My Artwork
6. Check the 「Текст для изображения」 row

Result:
Text to Image reads 「Текст для изображения」 (text for an image), unlike 「Текст в видео」.
摘要：俄文「文字轉圖片」譯成「給圖片的文字」，與「Текст в видео」句型不一致。
{16.9.0_rtm18_rus_tti_name.jpg}

Expect Result:
Text to Image reads 「Текст в изображение」, as 「Текст в видео」 does.
摘要：「文字轉圖片」應譯為「Текст в изображение」。

[AI Recommendation]
Text to Image (My Artwork row and every other place the name shows): 「Текст для изображения」 → 「Текст в изображение」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — RUS
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (card row 「Text to Image」) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/06_ISS-RTM-18/`

---

######## DRA262611P0386 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][NLD] Recent task: My Artwork and result page labels use English title case
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Dutch (nl-NL) in Android's per-app language settings
3. Tap 「AI Magie」 on the bottom bar
4. Tap 「Mijn Ontwerp」
5. Check the tab title, 「Meer Weergeven」 and the card rows
6. Tap 「Afbeelding naar video」
7. Tap 「Weergeven」 on a finished task
8. Check the 「Volledige Bewerker」 button

Result:
Labels use English title case: 「Mijn Ontwerp」, 「Meer Weergeven」, 「Tekst naar Afbeelding」, 「Volledige Bewerker」.
摘要：荷蘭文多個標籤沿用英文的每字大寫，荷蘭文只有首字大寫。
{16.9.0_rtm19_nld_myartwork.jpg} {16.9.0_rtm19_nld_result_full_editor.jpg}

Expect Result:
Dutch sentence case, and 「Mijn creaties」 for My Artwork.
摘要：應只首字大寫；「我的作品」建議譯為「Mijn creaties」。

[AI Recommendation]
My Artwork tab: 「Mijn Ontwerp」 → 「Mijn creaties」
See More: 「Meer Weergeven」 → 「Meer weergeven」
Text to Image (My Artwork row, Recent page title): 「Tekst naar Afbeelding」 → 「Tekst naar afbeelding」
Result page Full Editor: 「Volledige Bewerker」 → 「Volledige bewerker」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — NLD
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (My Artwork tab, 「View more」, card row 「Text to Image」; 「View」 opens the result page, which this spec does not draw) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/07_ISS-RTM-19/`

---

######## DRA262611P0387 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][THA] Recent task: Pixverse V6 description is misspelt and Image to Video name differs
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Thai (th-TH) in Android's per-app language settings
3. Tap 「เมจิก AI」 on the bottom bar
4. Tap 「งานศิลปะของฉัน」
5. Check the 「รูปภาพเป็นวิดีโอ」 row
6. Tap 「เมจิก AI」 at the top of the page
7. Tap the Image to Video card, the first in the list
8. Tap the Try It Now button on the intro page
9. Tap the 「โมเดล」 row
10. Check the Pixverse V6 description

Result:
Pixverse V6 reads 「ดุได…ตระกูลตา」 (misspelt); Image to Video is 「รูปภาพเป็นวิดีโอ」 unlike its siblings.
摘要：泰文介面中，Pixverse V6 說明有錯字（ดุได、ตระกูลตา），「圖片轉影片」名稱與其他工具句型不一致。
{16.9.0_rtm20_tha_pixverse_desc.jpg} {16.9.0_rtm20_tha_i2v_name.jpg}

Expect Result:
The description is spelt correctly (「ตระการตา」) and Image to Video reads 「สร้างวิดีโอจากรูปภาพ」.
摘要：說明應修正錯字（ตระการตา），「圖片轉影片」應譯為「สร้างวิดีโอจากรูปภาพ」。

[AI Recommendation]
Model picker, Pixverse V6 description: 「การเคลื่อนไหวที่ดุไดสวยงามตระกูลตา เน้นความสอดคล้องของเนื้อหาและคุณภาพที่ต่อเนื่อง」 → 「การเคลื่อนไหวที่ไดนามิก ภาพสวยงามตระการตา เน้นความสอดคล้องของเนื้อหาและคุณภาพที่ต่อเนื่อง」
Image to Video (My Artwork row, Recent page title): 「รูปภาพเป็นวิดีโอ」 → 「สร้างวิดีโอจากรูปภาพ」 (as 「สร้างภาพจากข้อความ」, 「สร้างวิดีโอจากข้อความ」)

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — THA
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (card row 「Image to Video」; the model tag names the model as the Image to Video picker shows it, and this spec does not draw the picker) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/08_ISS-RTM-20/`

---

######## DRA262611P0388 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][HIN] Recent task: Cloud notice reads 「चाहता हैं」, not 「चाहते हैं」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Hindi (hi-IN) in Android's per-app language settings
3. Tap 「AI मैजिक」 on the bottom bar
4. Tap 「मेरा आर्टवर्क」
5. Tap 「इमेज टू वीडियो」
6. Check the notice under the title

Result:
The notice says 「जो भी आप … रखना चाहता हैं」; with आप the verb is 「चाहते हैं」.
摘要：印地文介面中，雲端保存提示的動詞與主詞 आप 不一致（चाहता हैं 應為 चाहते हैं）。
{16.9.0_rtm21_hin_notice.jpg}

Expect Result:
The notice reads 「जो भी आप स्थानीय स्टोरेज में रखना चाहते हैं, उन्हें डाउनलोड करें।」
摘要：提示應改為「चाहते हैं」。

[AI Recommendation]
Recent page notice (Image to Video, Text to Video, Cinematic Reel Creator): 「…जो भी आप स्थानीय स्टोरेज में रखना चाहता हैं, उन्हें डाउनलोड करें।」 → 「…जो भी आप स्थानीय स्टोरेज में रखना चाहते हैं, उन्हें डाउनलोड करें।」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — HIN
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (Recent page notice 「Tasks are stored on the cloud for 1 Year. Please download any you want to keep in local storage.」) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/09_ISS-RTM-21/`

---

######## DRA262611P0389 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][ESM] Image to Video: Result page button reads 「Regenera」, not 「Regenerar」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Spanish (Mexico) (es-MX) in Android's per-app language settings
3. Tap 「Magia con IA」 on the bottom bar
4. Tap 「Mis obras」
5. Tap 「Imagen a video」
6. Tap 「Ver」 on a finished task
7. Check the button in the 「Descripción」 box

Result:
The Description box button reads 「Regenera」 (imperative) beside infinitives such as 「Guardar」.
摘要：西班牙文（墨西哥）介面中，結果頁「重新生成」按鈕為命令式「Regenera」，其他按鈕皆為原形動詞。
{16.9.0_rtm22_esm_regenerate.jpg}

Expect Result:
The button reads 「Regenerar」, an infinitive like the other buttons.
摘要：按鈕應為「Regenerar」。

[AI Recommendation]
Image / Text to Video result page, Description button: 「Regenera」 → 「Regenerar」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — ESM
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (the Recent card's 「View」, which opens the result page; this spec does not draw the Image to Video result page) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/10_ISS-RTM-22/`

---

######## DRA262611P0390 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][ARA] Recent task: Image to Video name 「صورة إلى فيديو」 differs from its sibling tools
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Arabic (ar-SA) in Android's per-app language settings
3. Tap 「سحر AI」 on the bottom bar
4. Tap 「أعمالي الفنية」
5. Check the card rows

Result:
Image to Video reads 「صورة إلى فيديو」; the text tools read 「تحويل النص إلى …」.
摘要：阿拉伯文介面中，「圖片轉影片」少了「تحويل」，與其他兩個工具名稱句型不一致。
{16.9.0_rtm23_ara_i2v_name.jpg}

Expect Result:
Image to Video reads 「تحويل الصورة إلى فيديو」, like the other tools.
摘要：「圖片轉影片」應譯為「تحويل الصورة إلى فيديو」。

[AI Recommendation]
Image to Video (My Artwork row, Recent page title): 「صورة إلى فيديو」 → 「تحويل الصورة إلى فيديو」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — ARA
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (card rows 「Image to Video」, 「Text to Video」, 「Text to Image」) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/11_ISS-RTM-23/`

---

######## DRA262611P0391 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][VIT] Recent task: My Artwork, tool names, Home and Full Editor need better Vietnamese wording
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Vietnamese (vi-VN) in Android's per-app language settings
3. Tap 「AI Kỳ Diệu」 on the bottom bar
4. Tap 「Tác Phẩm Tôi」
5. Check the tab title, the card rows and the bottom bar
6. Scroll down My Artwork
7. Tap the Text to Video row
8. Check the page title
9. Tap the close button at the top left
10. Tap 「Ảnh Thành Video」
11. Tap 「Xem」 on a finished task
12. Check the 「Chế Độ Đầy Đủ」 button

Result:
My Artwork reads 「Tác Phẩm Tôi」, tool names use an arrow, Home is 「Nhà」, Full Editor 「Chế Độ Đầy Đủ」.
摘要：越南文「我的作品」缺 của，工具名稱用箭頭，「首頁」譯成「房子」，「完整編輯器」譯成「完整模式」。
{16.9.0_rtm24_vit_myartwork.jpg} {16.9.0_rtm24_vit_t2v_title.jpg} {16.9.0_rtm24_vit_result_full_editor.jpg}

Expect Result:
Natural Vietnamese for each string, e.g. 「Tác Phẩm Của Tôi」 and 「Trang chủ」 (list below).
摘要：各字串應為自然的越南文（見建議）。

[AI Recommendation]
My Artwork tab: 「Tác Phẩm Tôi」 → 「Tác Phẩm Của Tôi」
Image to Video (My Artwork row, Recent page title): 「Ảnh Thành Video」 → 「Ảnh thành video」
Text to Image (My Artwork row): 「Văn Bản → Ảnh」 → 「Văn bản thành ảnh」
Text to Video (My Artwork row, Recent page title): 「Văn Bản → Video」 → 「Văn bản thành video」
Bottom bar Home: 「Nhà」 → 「Trang chủ」
Result page Full Editor: 「Chế Độ Đầy Đủ」 → 「Trình chỉnh sửa đầy đủ」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — VIT
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (My Artwork tab, card rows, bottom bar 「Home」; 「View」 opens the result page, which this spec does not draw) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/12_ISS-RTM-24/`

---

######## DRA262611P0392 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][PLK] Recent task: Labels use English title case and View reads 「Widok」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Polish (pl-PL) in Android's per-app language settings
3. Tap 「Magia AI」 on the bottom bar
4. Tap 「Moje Prace」
5. Scroll down My Artwork
6. Check the tab title and the card rows
7. Tap 「Obraz na Wideo」
8. Check the page title and the 「Widok」 buttons
9. Tap 「Widok」 on a finished task
10. Check the share row and the 「Pełny Edytor」 button

Result:
Labels use English title case (「Moje Prace」, 「Tekst Na Obraz」…) and View reads the noun 「Widok」.
摘要：波蘭文多個標籤沿用英文的每字大寫，「檢視」按鈕譯為名詞「Widok」。
{16.9.0_rtm25_plk_myartwork.jpg} {16.9.0_rtm25_plk_i2v_title_view.jpg} {16.9.0_rtm25_plk_result.jpg}

Expect Result:
Polish sentence case (「Moje prace」) and the verb 「Wyświetl」 on the View button.
摘要：應只首字大寫，「檢視」按鈕應為動詞「Wyświetl」。

[AI Recommendation]
My Artwork tab: 「Moje Prace」 → 「Moje prace」
Text to Image (My Artwork row): 「Tekst Na Obraz」 → 「Tekst na obraz」
Text to Video (My Artwork row, Recent page title): 「Tekst na Wideo」 → 「Tekst na wideo」
Image to Video (My Artwork row, Recent page title): 「Obraz na Wideo」 → 「Obraz na wideo」
Recent card button: 「Widok」 → 「Wyświetl」
Result page share title: 「Udostępnij Wideo」 → 「Udostępnij wideo」
Result page Full Editor: 「Pełny Edytor」 → 「Pełny edytor」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — PLK
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (My Artwork tab, card rows, Recent page 「View」; 「View」 opens the result page, which this spec does not draw) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/13_ISS-RTM-25/`

---

######## DRA262611P0393 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][TRK] Recent task: Text to Video has two names and View reads 「Görünüm」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Turkish (tr-TR) in Android's per-app language settings
3. Tap 「AI Büyüsü」 on the bottom bar
4. Tap 「Sanat eserlerim」
5. Check the 「Metinden Video Oluştur」 row
6. Tap 「Metinden Video Oluştur」
7. Check the page title and the 「Görünüm」 button

Result:
Text to Video is 「Metinden Video Oluştur」 on My Artwork, 「Metinden Videoya」 on its page; View is 「Görünüm」.
摘要：土耳其文介面中，「文字轉影片」在我的作品與最近任務頁名稱不同；「檢視」按鈕譯為名詞「Görünüm」。
{16.9.0_rtm26_trk_t2v_name.jpg} {16.9.0_rtm26_trk_t2v_view.jpg}

Expect Result:
One name, 「Metinden Videoya」, and the verb 「Görüntüle」 on the View button.
摘要：名稱應統一為「Metinden Videoya」，「檢視」按鈕應為動詞「Görüntüle」。

[AI Recommendation]
Text to Video (My Artwork row): 「Metinden Video Oluştur」 → 「Metinden Videoya」 (as the Recent page title and 「Resimden Videoya」)
Recent card button: 「Görünüm」 → 「Görüntüle」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — TRK
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (card row 「Text to Video」 and the Recent page title, Recent page 「View」) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/14_ISS-RTM-26/`

---

######## DRA262611P0394 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][HEB] Recent task: Image to Video name 「מתמונה לסרטון」 differs from its sibling tools
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Hebrew (he-IL) in Android's per-app language settings
3. Tap 「קסם AI」 on the bottom bar
4. Tap 「היצירות שלי」
5. Scroll down My Artwork
6. Check the card rows

Result:
Image to Video reads 「מתמונה לסרטון」 (from image); the text tools read 「טקסט ל…」 without 「מ」.
摘要：希伯來文介面中，「圖片轉影片」多了「מ」（從），與其他兩個工具名稱句型不一致。
{16.9.0_rtm27_heb_i2v_name.jpg}

Expect Result:
Image to Video reads 「תמונה לסרטון」, in the pattern of 「טקסט לסרטון」.
摘要：「圖片轉影片」應譯為「תמונה לסרטון」。

[AI Recommendation]
Image to Video (My Artwork row, Recent page title): 「מתמונה לסרטון」 → 「תמונה לסרטון」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — HEB
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (card rows 「Image to Video」, 「Text to Video」, 「Text to Image」) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/15_ISS-RTM-27/`

---

######## DRA262611P0395 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][SVE] Recent task: Cinematic Reel Creator has two names and a model description is lower case
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Swedish (sv-SE) in Android's per-app language settings
3. Tap 「Ai-magi」 on the bottom bar
4. Check the 「Cinematic Reel-skapare」 card
5. Tap 「Min konst」
6. Check the 「Filmiska reels」 row
7. Tap 「Ai-magi」 at the top of the page
8. Tap 「Bild till video」
9. Tap 「Prova nu」
10. Tap the 「Modell」 row
11. Check the Wan 3.0 description

Result:
The tool is 「Cinematic Reel-skapare」 on AI Magic, 「Filmiska reels」 on My Artwork; 「filmiska videor」 starts small.
摘要：瑞典文的 Cinematic Reel Creator 在兩處名稱不同，Wan 3.0 說明開頭小寫。
{16.9.0_rtm28_sve_aimagic_card.jpg} {16.9.0_rtm28_sve_crc_name.jpg} {16.9.0_rtm28_sve_wan_desc.jpg}

Expect Result:
One Swedish name, 「Filmisk reel-skapare」, and 「Filmiska videor」 with a capital.
摘要：名稱應統一為「Filmisk reel-skapare」，模型說明應大寫開頭。

[AI Recommendation]
Cinematic Reel Creator, AI Magic card: 「Cinematic Reel-skapare」 → 「Filmisk reel-skapare」
Cinematic Reel Creator, My Artwork row and Recent page title: 「Filmiska reels」 → 「Filmisk reel-skapare」
Model picker, Wan 3.0 description: 「filmiska videor med stark karaktärskonsekvens och livstrogna ansikten」 → 「Filmiska videor med stark karaktärskonsekvens och livstrogna ansikten」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — SVE
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (AI Magic tab and card row 「Cinematic Reel Creator」; the model tag names the model as the Image to Video picker shows it, and this spec does not draw the picker) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/16_ISS-RTM-28/`

---

######## DRA262611P0396 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][DAN] Recent task: 「Billede til Video」 is capitalised and Regenerate reads 「Gendan」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Danish (da-DK) in Android's per-app language settings
3. Tap 「AI Magi」 on the bottom bar
4. Tap 「Mit kunstværk」
5. Check the 「Billede til Video」 row
6. Tap 「Billede til Video」
7. Tap 「Vis」 on a finished task
8. Check the button in the 「Beskrivelse」 box

Result:
Image to Video reads 「Billede til Video」 (capital V) and Regenerate reads 「Gendan」 (restore).
摘要：丹麥文介面中，「Billede til Video」的 Video 大寫，「重新生成」譯為「Gendan」（還原）。
{16.9.0_rtm29_dan_i2v_name.jpg} {16.9.0_rtm29_dan_regenerate.jpg}

Expect Result:
「Billede til video」, as 「Tekst til billede」, and 「Generér igen」 on the button.
摘要：應為「Billede til video」，按鈕應譯為「Generér igen」。

[AI Recommendation]
Image to Video (My Artwork row, Recent page title): 「Billede til Video」 → 「Billede til video」
Image / Text to Video result page, Description button: 「Gendan」 → 「Generér igen」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — DAN
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (card row 「Image to Video」; 「View」 opens the result page, which this spec does not draw) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/17_ISS-RTM-29/`

---

######## DRA262611P0397 | library/pdr/recent-task-model-info/android/ebugs/2026-11-30-mui-translations
[AIAgent][UKR] Image to Video: Result page share row reads 「Фейсбук」, not 「Facebook」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Ukrainian (uk-UA) in Android's per-app language settings
3. Tap 「AI Магія」 on the bottom bar
4. Tap 「Моя робота」
5. Tap 「Зображення у відео」
6. Tap 「Перегляд」 on a finished task
7. Check the share row

Result:
The share row reads 「Фейсбук」 in Cyrillic beside 「YouTube」 in Latin letters.
摘要：烏克蘭文介面中，結果頁分享列的 Facebook 被音譯為「Фейсбук」，YouTube 則保留原文。
{16.9.0_rtm30_ukr_facebook.jpg}

Expect Result:
The brand reads 「Facebook」, as 「YouTube」 does.
摘要：品牌名稱應保留原文「Facebook」。

[AI Recommendation]
Image / Text to Video result page, share row: 「Фейсбук」 → 「Facebook」

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — UKR
Spec Link: Recent Task Model Info Design Figma, 2026_10_My Artwork section, Video board (the Recent card's 「View」 opens the result page; the board's result page draws the share brands in Latin letters (「Youtube」, 「TikTok」, 「Instagram」)) -
https://www.figma.com/design/1LZzcJyrhE2DjB8a8b92rt/AI-Magic?node-id=1794-3214
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Recent-Task-Model-Info-MUI-Translations_16.9.0_images/18_ISS-RTM-30/`

---

######## DRA262611P0398 | library/pdr/cinematic-reel-recommendation/android/ebugs/2026-11-30-mui-translations
[AIAgent][KOR] Cinematic Reel Creator: Photo tips sheet button 「알았음」 should read 「확인」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Korean (ko-KR) in Android's per-app language settings
3. Tap 「시네마틱 릴 크리에이터」 on the Launcher
4. Tap 「View photo tips」 on the first template card
5. Check the button at the bottom of the sheet

Result:
The button reads 「알았음」 (English 「Got it」), a clipped note-style form that sounds blunt on a button.
摘要：韓文介面中，拍照建議面板底部按鈕顯示「알았음」，為筆記式簡寫，用於按鈕語氣生硬。
{16.9.0_cra08_kor_got_it.jpg}

Expect Result:
The button reads 「확인」, a natural acknowledgement for 「Got it」 on a Korean button.
摘要：按鈕應顯示「확인」。

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — KOR
Spec Link: Cinematic Reel Creator Design spec (CineStory, frame 26.07_v2), 0820 add photo tips board (button drawn 「Got it」) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Cinematic-Reel-Creator--CineStory-?node-id=1106-5162
Related: the same 「Got it」 string is shown on AIGC Watermark's info sheet (its MUI doubt TD-5, 2026-11-25); one fix covers both.
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Cinematic-Reel-Recommendation-MUI-Translations_16.9.0_images/01_ISS-CRA-08/`

---


######## DRA262611P0399 | library/pdr/cinematic-reel-recommendation/android/ebugs/2026-11-30-mui-translations
[AIAgent][ITA] Cinematic Reel Creator: Photo tips sheet button 「Fatto」 should read 「Ho capito」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Italian (it-IT) in Android's per-app language settings
3. Tap 「Creatore di Reel Cinematografiche」 on the Launcher
4. Tap 「View photo tips」 on the first template card
5. Check the button at the bottom of the sheet

Result:
The button reads 「Fatto」 (English 「Got it」), which means "Done", not an acknowledgement of the tips just read.
摘要：義大利文介面中，拍照建議面板底部按鈕顯示「Fatto」（意為「完成」），並非「知道了」之意。
{16.9.0_cra09_ita_got_it.jpg}

Expect Result:
The button reads 「Ho capito」, the Italian for 「Got it」.
摘要：按鈕應顯示「Ho capito」。

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — ITA
Spec Link: Cinematic Reel Creator Design spec (CineStory, frame 26.07_v2), 0820 add photo tips board (button drawn 「Got it」) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Cinematic-Reel-Creator--CineStory-?node-id=1106-5162
Related: the same 「Got it」 string is shown on AIGC Watermark's info sheet (its MUI doubt TD-8, 2026-11-25); one fix covers both.
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Cinematic-Reel-Recommendation-MUI-Translations_16.9.0_images/02_ISS-CRA-09/`

---


######## DRA262611P0400 | library/pdr/cinematic-reel-recommendation/android/ebugs/2026-11-30-mui-translations
[AIAgent][JPN] Cinematic Reel Creator: Photo tips heading 「NG」 should read 「非推奨」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Japanese (ja-JP) in Android's per-app language settings
3. Tap 「AI シネマ動画」 on the Launcher
4. Tap 「View photo tips」 on the first template card
5. Check the two headings on the sheet

Result:
The second heading reads 「NG」 (「Avoid」), casual slang beside the formal first heading 「推奨」.
摘要：日文介面中，拍照建議面板第二個標題顯示口語的「NG」，與第一個正式標題「推奨」不一致。
{16.9.0_cra10_jpn_ng_heading.jpg}

Expect Result:
The second heading reads 「非推奨」, matching the first heading 「推奨」.
摘要：第二個標題應顯示「非推奨」，與「推奨」對應。

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — JPN
Spec Link: Cinematic Reel Creator Design spec (CineStory, frame 26.07_v2), 0820 add photo tips board (headings drawn 「Recommendation」 and 「Avoid」) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Cinematic-Reel-Creator--CineStory-?node-id=1106-5162
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Cinematic-Reel-Recommendation-MUI-Translations_16.9.0_images/03_ISS-CRA-10/`

---


######## DRA262611P0401 | library/pdr/cinematic-reel-recommendation/android/ebugs/2026-11-30-mui-translations
[AIAgent][MAY] Cinematic Reel Creator: Photo tips heading 「Syor」 should read 「Cadangan」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Malay (ms-MY) in Android's per-app language settings
3. Tap 「Pencipta Reel Sinematik」 on the Launcher
4. Tap 「View photo tips」 on the first template card
5. Check the first heading on the sheet

Result:
The first heading reads 「Syor」 (English 「Recommendation」), a formal word that is rare in app text.
摘要：馬來文介面中，拍照建議面板第一個標題顯示「Syor」，用語過於正式、App 中少見。
{16.9.0_cra11_may_syor_heading.jpg}

Expect Result:
The first heading reads 「Cadangan」, the usual Malay word for 「Recommendation」 in apps.
摘要：第一個標題應顯示「Cadangan」。

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — MAY
Spec Link: Cinematic Reel Creator Design spec (CineStory, frame 26.07_v2), 0820 add photo tips board (first heading drawn 「Recommendation」) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Cinematic-Reel-Creator--CineStory-?node-id=1106-5162
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Cinematic-Reel-Recommendation-MUI-Translations_16.9.0_images/04_ISS-CRA-11/`

---


######## DRA262611P0418 | library/pdr/cinematic-reel-recommendation/android/ebugs/2026-11-30-design
[AIAgent][UI] Cinematic Reel Creator: Task list storage note and task card start 16 pt lower than drawn
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher Home tab
3. Tap ✕ on 「What is Cinematic Reel Creator?」 if it opens
4. Swipe the template cards to the 「Micro Cinema」 card
5. Tap 「Import a photo」
6. Tap a photo in Add Media
7. Tap 「Generate」 on the preview
8. Tap 「I Agree」 if a notice opens
9. Wait until the task list opens with the task 「Processing…」
10. Check where the storage note starts
11. Wait until the task shows 「View」
12. Check where the storage note starts
13. Tap ‹ at the top left
14. Tap the history button at the top right of the template page
15. Check where the storage note starts

Result:
On all three states the storage note starts at about 118 pt (Design 102 pt) and the task card follows 16 pt lower.
摘要：三種狀態下，雲端儲存說明第一行約在 118 pt（Design 102 pt），任務卡片也隨之下移 16 pt。
{16.9.0_cra19_note_offset_done.jpg}
{16.9.0_cra19_note_offset_processing.jpg}
{16.9.0_cra19_note_offset_history.jpg}

Expect Result:
The note's first line starts at about 102 pt under the same title bar, with the task card below it as drawn.
摘要：說明第一行應如 Design 位於約 102 pt，任務卡片位置隨之相同。

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
Spec Link: Cinematic Reel Creator Design spec, CineStory 26.07_v2 board (task list, done) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Cinematic-Reel-Creator--CineStory-?node-id=107-2653
Spec Link: Cinematic Reel Creator Design spec, CineStory 26.07_v2 board (task list, processing) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Cinematic-Reel-Creator--CineStory-?node-id=110-15624
Spec Link: Cinematic Reel Creator Design spec, CineStory 26.07_v2 board (task list from history) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Cinematic-Reel-Creator--CineStory-?node-id=240-6516
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Cinematic-Reel-Recommendation-Design_16.9.0_images/07_ISS-CRA-19/`

---


######## DRA262611P0422 | library/pdr/cinematic-reel-recommendation/android/ebugs/2026-11-30-design
[AIAgent][UI] Cinematic Reel Creator: 「Share to」 has no Shorts button although YouTube is installed
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher Home tab
3. Tap ✕ on 「What is Cinematic Reel Creator?」 if it opens
4. Swipe the template cards to the 「Micro Cinema」 card
5. Tap 「Import a photo」
6. Tap a photo in Add Media
7. Tap 「Generate」 on the preview
8. Tap 「I Agree」 if a notice opens
9. Wait until the task shows 「View」 in the task list
10. Tap 「View」
11. Check 「Share to」 on the result page

Result:
With YouTube and Facebook installed, 「Share to」 shows only YouTube, Facebook and More, with no Shorts button.
摘要：已裝 YouTube 與 Facebook，「Share to」卻沒有 Shorts 按鈕。
{16.9.0_cra21_share_to.jpg}

Expect Result:
With YouTube installed, 「Share to」 shows Shorts before YouTube, as the Design draws it.
摘要：已安裝 YouTube 時，「Share to」應如 Design 在 YouTube 前顯示 Shorts。

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
Spec Link: Cinematic Reel Creator Design spec, CineStory 26.07_v2 board (result page) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Cinematic-Reel-Creator--CineStory-?node-id=107-2675
Related: DRA262607-0155 (closed, 16.5.5): Shorts, IG Reels, FB Reels and More missing when the apps are installed; fixed in 2607241.
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Cinematic-Reel-Recommendation-Design_16.9.0_images/09_ISS-CRA-21/`

---


######## DRA262611P0424 | library/pdr/cinematic-reel-recommendation/android/ebugs/2026-11-30-design
[AIAgent][UI] Cinematic Reel Creator: Add Text from the result page shows a black preview, not the reel
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher Home tab
3. Tap ✕ on 「What is Cinematic Reel Creator?」 if it opens
4. Swipe the template cards to the 「Micro Cinema」 card
5. Tap 「Import a photo」
6. Tap a photo in Add Media
7. Tap 「Generate」 on the preview
8. Tap 「I Agree」 if a notice opens
9. Wait until the task shows 「View」 in the task list
10. Tap 「View」
11. Tap 「Add Text」 under Quick actions
12. Check the preview behind 「Tap to Edit」

Result:
The preview behind 「Tap to Edit」 is black, with only the PowerDirector watermark.
摘要：從結果頁開啟 Add Text 時，「Tap to Edit」後方的預覽全黑，只有 PowerDirector 浮水印。
{16.9.0_cra22_black_preview.jpg}

Expect Result:
The preview shows the generated reel's frame behind 「Tap to Edit」, as the Design draws it.
摘要：預覽應如 Design 在「Tap to Edit」後方顯示生成影片的畫面。

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
Spec Link: Cinematic Reel Creator Design spec, CineStory 26.07_v2 board (Title_template) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Cinematic-Reel-Creator--CineStory-?node-id=111-24942
<Claude Reviewed>
```

**Images:** `20261130_eBug_drafts_Cinematic-Reel-Recommendation-Design_16.9.0_images/10_ISS-CRA-22/`

---


######## DRA262612P0080 | library/pdr/reel-creator-opus/android/ebugs/2026-12-04-r1
[AIAgent] Reel Creator: Generate always shows 「An error has occurred」 and starts no reel
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Tap the first card of 「Trending」 (Paper Play)
4. Tap 「Use」
5. Tap 「Video」
6. Tap four 5-second clips
7. Tap 「Photo」
8. Tap six photos
9. Tap 「Next」
10. Tap 「Generate」

Result:
Every Generate tap shows the toast 「An error has occurred」; no task is created and nothing is charged.
摘要：每次點 Generate 都跳出「An error has occurred」，不會建立任務，也不扣點。
{17.0.0_rco01_generate_error_launcher.jpg} {17.0.0_rco01_generate_error_ai_magic.jpg}
{17.0.0_rco01_generate_error_log.txt}

Expect Result:
Generate with enough credits opens Recent Task at once with the new task 「Processing...」, with no toast.
摘要：點數足夠時點 Generate 應直接進 Recent Task 並顯示新任務，不跳 toast。
Spec string: 「Generate 後直接進這頁，不跳 toast」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Main Flow · 2-10 Photos board (Generate opens Recent Task directly, no toast) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261204_eBug_drafts_Reel-Creator-Opus-R1_17.0.0_images/01_ISS-RCO-01/`

---


######## DRA262612P0082 | library/pdr/reel-creator-opus/android/ebugs/2026-12-04-r1
[AIAgent] Reel Creator: Long template description is cut with 「…」 but has no 「More」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Tap the first card of 「Trending」 (Paper Play)
4. Check the description under the template name

Result:
The description is cut at the end of line 2 with 「…」 and no 「More」, and nothing expands it.
摘要：說明在第二行結尾以「…」截斷，沒有「More」，也無法展開。
{17.0.0_rco03_description_no_more.jpg}

Expect Result:
A description over two lines ends line 2 with 「… More」, and 「More」 shows the full description.
摘要：超過兩行的說明應在第二行結尾顯示「… More」，點 More 顯示完整說明。
Spec string: 「… More」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Template Preview board (說明超過兩行 · 收合 with 「… More」) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1424-36606
<Claude Reviewed>
```

**Images:** `20261204_eBug_drafts_Reel-Creator-Opus-R1_17.0.0_images/03_ISS-RCO-03/`

---


######## DRA262612P0083 | library/pdr/reel-creator-opus/android/ebugs/2026-12-04-r1
[AIAgent][UI] Reel Creator: Add Media has no panel or counter until a file is picked
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Tap the first card of 「Trending」 (Paper Play)
4. Tap 「Use」
5. Check the bottom of Add Media

Result:
With nothing picked there is no bottom panel: no 「Select photos & videos」, no file and video counter, no Next.
摘要：未選素材時下方沒有面板：沒有「Select photos & videos」、檔案與影片計數，也沒有 Next。
{17.0.0_rco04_no_panel_at_0.jpg}

Expect Result:
The panel shows 「Select photos & videos」 and 「0/40 files · Video 00:00 / 05:00」 before any pick.
摘要：未選素材時就應顯示面板標題，以及檔案與影片計數。
Spec string: 「Select photos & videos」
Spec string: 「0/20 files · Video 00:00 / 01:00」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Add Media board (Photos & Videos · 0/20: panel title and zero counter) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1425-37201
<Claude Reviewed>
```

**Images:** `20261204_eBug_drafts_Reel-Creator-Opus-R1_17.0.0_images/04_ISS-RCO-04/`

---


######## DRA262612P0086 | library/pdr/reel-creator-opus/android/ebugs/2026-12-04-r1
[AIAgent][UI] Reel Creator: Preview page hides the ＋ cell at the file limit instead of fading it
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Tap the first card of 「Trending」 (Paper Play)
4. Tap 「Use」
5. Tap 40 photos
6. Tap 「Next」
7. Check the first cell of 「Your media」

Result:
At 40/40 the ＋ cell is gone from 「Your media」, so there is nothing to tap and no full-limit toast.
摘要：40/40 時「Your media」的 ＋ 格消失，無法點擊，也看不到已達上限的 toast。
{17.0.0_rco07_full_no_plus_cell.jpg}

Expect Result:
At 40/40 the ＋ cell stays at 30% opacity; tapping it shows the full-limit toast and Add Media stays closed.
摘要：40/40 時 ＋ 格應以 30% 透明度保留，點擊跳出上限 toast，不開啟 Add Media。
Spec string: 「＋ 格 disable（30% 透明度），刪掉任一個後恢復」
Spec string: 「You can add up to 40 files for this template.」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Preview board (達到上限: ＋ cell disabled at 30% opacity, toast as Add Media) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-42078
<Claude Reviewed>
```

**Images:** `20261204_eBug_drafts_Reel-Creator-Opus-R1_17.0.0_images/07_ISS-RCO-07/`

---


######## DRA262612P0091 | library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-07-r1
[AIAgent][UX] Reel Creator: Template preview frame does not follow a fast timeline drag
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Tap the first card of 「Trending」 (Paper Play)
4. Hold the blue timeline at the bottom
5. Drag it quickly to the right and back to the left without lifting the finger
6. Lift the finger

Result:
A fast drag shows one picture for about 2.7 s, until release; a slow drag follows within about 0.5 s.
摘要：快速拖曳時間軸時畫面約 2.7 秒停在同一張，放開才更新；慢拖約 0.5 秒內會跟上。
{17.0.0_rcat02_fast_drag_frames.jpg}

Expect Result:
Proposal: the frame follows the drag within about 0.5 s at any speed, as a slow drag already does (PM to confirm).
摘要：建議任何拖曳速度下畫面都在約 0.5 秒內跟上（請 PM 確認）。

Note:
Device: Samsung SM-A5560 / Android 17
Basis: In-product — a slow drag of the same timeline follows within about 0.5 s; the spec states no lag (Q-7)
Spec Link: Reel Creator Design spec, Template Preview board (拖曳時間軸) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1424-36606
<Claude Reviewed>
```

**Images:** `20261207_eBug_drafts_Reel-Creator-AI-Transition-R1_17.0.0_images/02_ISS-RCAT-02/`

---


######## DRA262612P0095 | library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-07-r1
[AIAgent] Reel Creator: Leaving Recent Task during upload stops the task until Recent Task is reopened
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Swipe the 「Transitions」 row to 「Snap & Sway」
4. Tap 「Snap & Sway」
5. Tap 「Use」
6. Tap six photos
7. Tap 「Next」
8. Tap 「Generate」
9. Within 5 s, tap the home icon on Recent Task
10. Tap 「Image to Video」 on the Launcher
11. Wait 1 minute
12. Tap Back
13. Tap 「AI Magic」
14. Tap 「My Artwork」
15. Tap a 「Reel Creator」 thumbnail

Result:
Nothing was uploaded or generated while away; the task started (photos sent again) only when Recent Task reopened.
摘要：離開期間沒有上傳也沒有生成；直到重新開啟 Recent Task，App 才重新上傳六張相片並開始任務。
{17.0.0_rcat06_processing_after_return.jpg}
{17.0.0_rcat06_upload_stops_log.txt}

Expect Result:
The generation goes on in the cloud while the user is outside Reel Creator.
摘要：離開 Reel Creator 後生成應在雲端繼續進行。
Spec string: 「生成在雲端進行」「使用者可以離開 Reel Creator 做其他事」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Alternative & Exception board (生成中離開) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261207_eBug_drafts_Reel-Creator-AI-Transition-R1_17.0.0_images/06_ISS-RCAT-06/`

---


######## DRA262612P0096 | library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-07-r1
[AIAgent] Reel Creator: Offline task card never shows 「Retry」 and stays 「Processing…」 after reconnecting
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Swipe the 「Transitions」 row to 「Snap & Sway」
4. Tap 「Snap & Sway」
5. Tap 「Use」
6. Tap six photos
7. Tap 「Next」
8. Tap 「Generate」
9. Turn Wi-Fi off when the photos have uploaded
10. Wait 5 minutes on Recent Task
11. Turn Wi-Fi on
12. Wait 1 minute on Recent Task

Result:
Offline the card stays 「Processing…」 over 5 min with no 「Retry」, and stays so online until Recent Task is reopened.
摘要：斷網超過 5 分鐘仍是 Processing，無 Retry；恢復網路後也不更新，需重開頁面。
{17.0.0_rcat07_offline_processing.jpg} {17.0.0_rcat07_back_online_processing.jpg}
{17.0.0_rcat07_offline_no_retry_log.txt}

Expect Result:
A network error shows 「Retry」 on the card; 「Retry」 brings back the result, and online the card turns 「View」.
摘要：網路錯誤時卡片應顯示「Retry」，點 Retry 可取回完整成品；恢復網路後應更新為「View」。
Spec string: 「Retry（網路）」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Main Flow board (失敗 / Retry / View Details) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261207_eBug_drafts_Reel-Creator-AI-Transition-R1_17.0.0_images/07_ISS-RCAT-07/`

---

