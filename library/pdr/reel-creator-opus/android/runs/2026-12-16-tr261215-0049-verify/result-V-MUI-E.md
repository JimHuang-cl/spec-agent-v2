# Segment V-MUI-E — TR261215-0049: DRA262612P0145 in 26 languages, DRA262612P0148 refund / wrong-account text (CHS)

Device: Sony Xperia 10 III (XQ-BT52), HQ61563393, Android 12. Build: PowerDirector 17.0.0, versionCode 2612151. Server: Stage.
Account: Acda Test7 (acda.test7@gmail.com), **Free**, 103 credits at start and end. 2026-12-16 17:12–17:29 (stopped) and 17:58–19:29.
Languages switched with `tools/sys-lang.py`, locale read back before every walk. Helpers: `tools/p0145-walk.py` (the walk),
`p0145-langs.sh` (language loop), `p0145-check.py` (screen text against the APK's translation and English), `p0145-strips.py` (composites);
texts read from the screen: `p0145-texts.json`. Nothing generated, bought or submitted.

| Bug | Verdict | One line |
|---|---|---|
| DRA262612P0145 | **OK** | Every string the bug names is in the app language in 26/26 languages; nothing left in English. Side effects S-1, S-2 |
| DRA262612P0148 | **OK** (filed steps) | 「您」 in every field label, placeholder and consent line, and in the Cancel and Refund forms. One text of RD's list was not reachable, see below |

## DRA262612P0145 — OK (26/26)
Walk per language: Launcher › Reel Creator › 「?」 › ✕ › Transitions, a 4-photo template › 「Use」 › one photo › 「Next」 (minimum toast) › four photos ›
a fifth photo (limit toast) › 「Next」 › preview 「Your media」 4/4 › ✕ on one photo (red 3/4, minimum toast again); then a Photos & Videos template:
type row, Add Media title, file / video counter, video-limit toast, minimum-files toast.
The filed steps used a 6-photo template; Stage's first Transitions template has 4 photos today, so the number is 4 (CHT and JPN: One Shot Flow; others: Selfie Shake).
DEU was walked again here, because V-MUI-B had not seen the 「?」 sheet and the minimum toast.

Columns 2–5 and 8 are the text read from the screen. The two toast columns were read by eye on the screenshots and match the wording given (the APK's).

| Lang | 「?」 sheet | Use · type | Panel title (counter) | Your media · counter | Minimum toast | Limit toast | Photos & Videos: type · title · counter | Fits | Result |
|---|---|---|---|---|---|---|---|---|---|
| CHT | 選擇範本、加入您的媒體，AI 就會將其製作成短影音。 | 使用 · 4 張圖片 | 選取 4 張圖片 (1/4) | 您的媒體 · 4/4 → 3/4 | 至少需要 4 張圖片。 | 此範本最多可使用 4 張圖片。 | 圖片和影片 · 選取圖片和影片 · 1/40 個檔案 · 影片 05:00 / 05:00 | yes | translated |
| CHS | 选择一个模板，添加您的媒体，AI 就会将其制作成短视频。 | 使用 · 4 张照片 | 选择 4 张照片 (1/4) | 您的媒体 · 4/4 → 3/4 | 至少需要 4 张照片。 | 此模板最多可添加 4 张照片。 | 照片和视频 · 选择照片和视频 · 1/40 个文件 · 视频 05:00 / 05:00 | yes | translated |
| JPN | テンプレートを選んでメディアを追加するだけで、AI がショート動画を自動作成します。 | 使用 · 画像 4 枚 | 画像を 4 枚選択 (1/4) | メディア · 4/4 → 3/4 | 画像は 4 枚以上必要です。 | このテンプレートでは、画像を最大 4 枚まで追加できます。 | 画像と動画 · 画像と動画を選択 · ファイル 1/40 · 動画 05:00/05:00 | yes | translated |
| ESP | Elige una plantilla, añade tu contenido multimedia y la IA lo convierte en un reel. | Usar · 4 fotos | Seleccionar 4 fotos (1/4) | Tu contenido multimedia · 4/4 → 3/4 | Se necesitan al menos 4 fotos. | Esta plantilla admite hasta 4 fotos. | Fotos y videos · Seleccionar fotos y videos · 1/40 archivos · Video 05:00 / 05:00 | yes | translated |
| KOR | 템플릿을 선택하고 미디어를 추가하면 AI가 릴로 만들어 드립니다. | 사용 · 사진 4장 | 사진 4장 선택 (1/4) | 내 미디어 · 4/4 → 3/4 | 사진이 최소 4장 필요합니다. | 이 템플릿에는 사진을 최대 4장까지 추가할 수 있습니다. | 사진 및 동영상 · 사진 및 동영상 선택 · 파일 1/40개 · 동영상 05:00 / 05:00 | yes | translated |
| DEU | Wählen Sie eine Vorlage, fügen Sie Ihre Medien hinzu, und die KI macht daraus ein Reel. | Benutzen · 4 Fotos | 4 Fotos auswählen (1/4) | Ihre Medien · 4/4 → 3/4 | Es sind mindestens 4 Fotos erforderlich. | Bis zu 4 Fotos für diese Vorlage. | Fotos & Videos · Fotos & Videos auswählen · 1/40 Dateien · Video 05:00 / 05:00 | yes | translated |
| FRA | Choisissez un modèle, ajoutez vos médias et l'IA les transforme en Reel. | Utiliser · 4 photos | Sélectionner 4 photos (1/4) | Vos médias · 4/4 → 3/4 | Au moins 4 photos sont requises. | Jusqu'à 4 photos pour ce modèle. | Photos et vidéos · Sélectionner des photos et des vidéos · 1/40 fichiers · Vidéo 05:00 / 05:00 | bug strings fit; **S-1**: Photos & Videos title runs under the camera button | translated |
| ITA | Scegli un modello, aggiungi i tuoi contenuti e l'AI li trasforma in un reel. | Utilizzare · 4 Foto | Seleziona 4 foto (1/4) | I tuoi contenuti · 4/4 → 3/4 | Sono necessarie almeno 4 foto. | Fino a 4 foto per questo modello. | Foto e Video · Seleziona foto e video · 1/40 file · Video 05:00 / 05:00 | yes | translated |
| RUS | Выберите шаблон, добавьте свои файлы мультимедиа, и ИИ превратит их в рилс. | Использовать · 4 фото | Выберите 4 фото (1/4) | Ваши файлы мультимедиа · 4/4 → 3/4 | Требуется не менее 4 фото. | Для этого шаблона можно добавить не более 4 фото. | Фото и видео · Выберите фото и видео · Файлы: 1/40 · Видео: 05:00 / 05:00 | bug strings fit; **S-2**: video-limit toast cut | translated |
| PTB | Escolha um modelo, adicione sua mídia e a IA transforma tudo em um reel. | Usar · 4 fotos | Selecionar 4 fotos (1/4) | Sua mídia · 4/4 → 3/4 | São necessárias pelo menos 4 fotos. | Até 4 fotos neste modelo. | Fotos e vídeos · Selecionar fotos e vídeos · 1/40 arquivos · Vídeo 05:00 / 05:00 | yes | translated |
| NLD | Kies een sjabloon, voeg je media toe en AI maakt er een reel van. | Gebruiken · 4 foto's | Selecteer 4 foto's (1/4) | Je media · 4/4 → 3/4 | Er zijn minimaal 4 foto's vereist. | Maximaal 4 foto's voor dit sjabloon. | Foto's en video's · Selecteer foto's en video's · 1/40 bestanden · Video 05:00 / 05:00 | yes | translated |
| IND | Pilih templat, tambahkan media Anda, lalu AI akan mengubahnya menjadi reel. | Gunakan · 4 Foto | Pilih 4 foto (1/4) | Media Anda · 4/4 → 3/4 | Diperlukan minimal 4 foto. | Maksimal 4 foto untuk templat ini. | Foto dan Video · Pilih foto dan video · 1/40 file · Video 05:00 / 05:00 | yes | translated |
| THA | เลือกแม่แบบ เพิ่มสื่อของคุณ แล้ว AI จะเปลี่ยนให้เป็นรีล | ใช้ · ภาพถ่าย 4 ภาพ | เลือกภาพถ่าย 4 ภาพ (1/4) | สื่อของคุณ · 4/4 → 3/4 | ต้องมีภาพถ่ายอย่างน้อย 4 ภาพ | แม่แบบนี้ใช้ภาพถ่ายได้สูงสุด 4 ภาพ | ภาพถ่ายและวิดีโอ · เลือกภาพถ่ายและวิดีโอ · 1/40 ไฟล์ · วิดีโอ 05:00 / 05:00 | yes | translated |
| MAY | Pilih templat, tambah media anda dan AI akan mengubahnya menjadi reel. | Gunakan · 4 foto | Pilih 4 foto (1/4) | Media anda · 4/4 → 3/4 | Sekurang-kurangnya 4 foto diperlukan. | Templat ini membenarkan sehingga 4 foto. | Foto dan video · Pilih foto dan video · 1/40 fail · Video 05:00 / 05:00 | yes | translated |
| HIN | एक टेम्पलेट चुनें, अपना मीडिया जोड़ें, और AI उसे रील में बदल देता है. | उपयोग करें · 4 फ़ोटो | 4 फ़ोटो चुनें (1/4) | आपका मीडिया · 4/4 → 3/4 | कम से कम 4 फ़ोटो ज़रूरी हैं. | इस टेम्पलेट के लिए अधिकतम 4 फ़ोटो. | फ़ोटो और वीडियो · फ़ोटो और वीडियो चुनें · 1/40 फ़ाइलें · वीडियो 05:00 / 05:00 | yes | translated |
| ESM | Elige una plantilla, agrega tus archivos multimedia y la IA los convierte en un reel. | Usar · 4 fotos | Elegir 4 fotos (1/4) | Tus archivos multimedia · 4/4 → 3/4 | Se necesitan al menos 4 fotos. | Hasta 4 fotos en esta plantilla. | Fotos y videos · Elegir fotos y videos · 1/40 archivos · Video 05:00 / 05:00 | yes | translated |
| ARA | اختر قالباً وأضف وسائطك، ويحوّلها الذكاء الاصطناعي إلى ريل. | استخدم · صور: ٤ | اختر ٤ من الصور (١/٤) | وسائطك · ٤/٤ → ٣/٤ | يلزم 4 من الصور على الأقل. | يتيح هذا القالب ما يصل إلى 4 من الصور. | صور وفيديوهات · اختر الصور ومقاطع الفيديو · الملفات: ١/٤٠ · الفيديو: 05:00 / 05:00 | yes | translated |
| VIT | Chọn một mẫu, thêm phương tiện của bạn và AI sẽ biến chúng thành một reel. | Sử dụng · 4 ảnh | Chọn 4 ảnh (1/4) | Phương tiện của bạn · 4/4 → 3/4 | Cần ít nhất 4 ảnh. | Mẫu này cho phép tối đa 4 ảnh. | Ảnh và video · Chọn ảnh và video · 1/40 tệp · Video 05:00 / 05:00 | yes | translated |
| PLK | Wybierz szablon, dodaj swoje multimedia, a AI zamieni je w rolkę. | Użyj · Zdjęcia: 4 | Wybierz zdjęcia: 4 (1/4) | Twoje multimedia · 4/4 → 3/4 | Wymagana liczba zdjęć: co najmniej 4. | Maksymalna liczba zdjęć w tym szablonie: 4. | Zdjęcia i wideo · Wybierz zdjęcia i wideo · Pliki: 1/40 · Wideo: 05:00 / 05:00 | bug strings fit; **S-2**: video-limit toast cut | translated |
| TRK | Bir şablon seçin, medyanızı ekleyin; yapay zekâ bunları bir reel videosuna dönüştürsün. | Uygula · 4 resim | 4 resim seç (1/4) | Medyanız · 4/4 → 3/4 | En az 4 resim gerekli. | Bu şablona en fazla 4 resim eklenebilir. | Resim ve video · Resim ve video seç · 1/40 dosya · Video 05:00 / 05:00 | yes | translated |
| FAR | یک قالب انتخاب کنید، رسانه‌های خود را اضافه کنید و AI آن را به یک ریل تبدیل می‌کند. | استفاده · ۴ عکس | انتخاب ۴ عکس (۱/۴) | رسانه‌های شما · ۴/۴ → ۳/۴ | حداقل 4 عکس لازم است. | برای این قالب حداکثر 4 عکس مجاز است. | عکس و ویدیو · انتخاب عکس‌ها و ویدیوها · ۱/۴۰ فایل · ویدیو 05:00 / 05:00 | yes | translated |
| HEB | בחרו תבנית, הוסיפו מדיה ו-AI יהפוך אותה לריל. | שימוש · 4 תמונות | בחירת 4 תמונות (1/4) | המדיה שלך · 4/4 → 3/4 | נדרשות לפחות 4 תמונות. | עד 4 תמונות בתבנית הזו. | תמונות וסרטונים · בחירת תמונות וסרטונים · 1/40 קבצים · וידאו 05:00 / 05:00 | yes | translated |
| SVE | Välj en mall och lägg till dina media, så förvandlar AI dem till en reel. | Använd · 4 foton | Välj 4 foton (1/4) | Dina media · 4/4 → 3/4 | Minst 4 foton krävs. | Upp till 4 foton i den här mallen. | Foton och videor · Välj foton och videor · 1/40 filer · Video 05:00 / 05:00 | yes | translated |
| DAN | Vælg en skabelon, tilføj dine medier, så forvandler AI dem til en reel. | Brug · 4 fotos | Vælg 4 fotos (1/4) | Dine medier · 4/4 → 3/4 | Der kræves mindst 4 fotos. | Du kan tilføje op til 4 fotos til denne skabelon. | Fotos og videoer · Vælg fotos og videoer · 1/40 filer · Video 05:00 / 05:00 | yes | translated |
| NOR | Velg en mal, legg til medier, så gjør AI dem om til en reel. | Bruk · 4 bilder | Velg 4 bilder (1/4) | Dine medier · 4/4 → 3/4 | Du trenger minst 4 bilder. | Opptil 4 bilder for denne malen. | Bilder og videoer · Velg bilder og videoer · 1/40 filer · Video 05:00 / 05:00 | yes | translated |
| UKR | Виберіть шаблон, додайте свої медіа, і AI створить із них ролик. | Використати · 4 фото | Виберіть 4 фото (1/4) | Ваші медіа · 4/4 → 3/4 | Потрібно щонайменше 4 фото. | Для цього шаблону можна додати до 4 фото. | Фото та відео · Виберіть фото та відео · Файли: 1/40 · Відео: 05:00 / 05:00 | bug strings fit; **S-2**: video-limit toast cut | translated |

Screenshots: `screenshots/17.0.0.2612151_DRA262612P0145_<LANG>_<sheet|tpl|am1|mintoast|am4|maxtoast|preview|preview3|pvtpl|pvam|pvvideotoast|pvmintoast>.png`.
For the QR: `17.0.0.2612151_DRA262612P0145_composite1_CHT-CHS-JPN-ESP-KOR-DEU-FRA.png`, `…_composite2_ITA-RUS-PTB-NLD-IND-THA-MAY.png`,
`…_composite3_HIN-ESM-ARA-VIT-PLK-TRK.png`, `…_composite4_FAR-HEB-SVE-DAN-NOR-UKR.png` (3.1–3.8 MB each).
Looked at: the text areas of all captures, in these composites (not every full-size file one by one).

RD note: the fixed-photo title used a new English-only resource → composed from the translated photo prompt and the selection counter; the other strings were already translated. Seen: 「<translated prompt> (1/4)」 … 「(4/4)」 in 26/26.

Wording: DEU shows 「Benutzen」 where the Expect's example says 「Verwenden」. The Expect asks for the app language and gives examples; both are German for 「Use」. Judged OK.
ARA / FAR digits (٤, ۴) beside Latin 「05:00」, and the unmirrored layout, are expected (KP-151).

Side effects: the strings the bug names fit in all 26 languages. Two findings on the Photos & Videos screens, which the bug does not name:
- **S-1 (FRA)** Add Media title 「Sélectionner des photos et des vidéos」 runs under the camera button and off the right edge (text box 161–1080 px, button from 910 px). `OBS_V-MUI-E_FRA_pv_title_under_camera.png`.
- **S-2 (RUS, UKR, PLK)** the video-limit toast is cut at two lines and loses the limit: 「Максимальная общая длительность видео для этого …」, 「Для цього шаблону загальна тривалість відео не може перев…」, 「Łączna długość wideo w tym szablonie może wynosić mak…」 (「05:00」 missing). Seen on Android 12 only; the bug's phone (Android 17) not checked. `OBS_V-MUI-E_<RUS|UKR|PLK>_video_limit_toast_cut.png`.

Not seen on screen (not named in the bug; translated in the APK in 26/26): 1-photo and photo-range types, the file-limit toast (40 files) and the file-and-video-limit toast.

## DRA262612P0148 — OK on the filed steps (CHS)
Recent Task › 「查看」 › feedback icon:
- AI 问题: 「请描述您的问题，然后逐步向我们说明您所做的操作。…」, 「3. 您使用了什么叙述文字？」, 「例如：在此粘贴您使用的确切提示文字或文本……」, consent 「提交即表示您同意将您的反馈…」. This is everything the filed steps name.
- 订单问题 › 「还有问题？联系我们」 › 取消: 「如果您想取消订阅…」, 「请说明您需要什么帮助*」, 「…请告诉我们如何为您提供帮助。」
- › **退款** (the gap left by V-MUI-A, opened this time): 「如果您的扣费发生在 48 小时内…」, 「请键入您的电子邮件地址。」, 「不知道您的订单号？您可以在…」, 「请在此提供有关您的问题或建议的详细信息…」.
No 「你」 on any of them. Screenshots: `17.0.0.2612151_DRA262612P0148_CHS_refund_form1.png`, `…_refund_form2.png`, `V-MUI-E_CHS_fb_ai.png`, `V-MUI-E_CHS_order2.png`; V-MUI-A's `…_CHS_feedback_*.png`.

**Not seen: the wrong-account text** (`feedback_wrong_account_desc`). It is in RD's Solution list, not in the bug's steps, Result or Expect. APK: 「您已登录到错误帐户。需要帮助找回包含您点数/文件的原始帐户吗？」 (「您」).
In the code, only LoginActivity uses it, as a prefilled description for Send Feedback. Routes tried: Send Feedback AI and Order tabs (both forms), Mine › account row (only 「删除帐户」, not tapped), Launcher ☰ menu (no sign-out row).
Reaching it most likely needs a sign-in with a different account (「Account Not Found」), so cleared app data, which is not allowed here.
If every text in RD's list must be seen on screen, this bug is a Hold for that one text.

RD note: two words for 「you」 → ten CHS feedback strings changed to 「您」; nine of the ten seen on screen.
Side effects: none seen (places checked: Cancel and Refund forms, labels, hints, links and consent line whole, red 「*」 kept).

## Other observations (not filed)
- **O-1** RUS template name 「Встряхивание Сел…」 is cut on the template preview (CMS name; long 「Использовать」 button).
- **O-2** KOR 「?」 title wraps inside the last word 「무엇인가 / 요?」 (as in V-MUI-A).
- **O-3** Wording: ESP tab 「video」 in lower case beside 「Todos」, 「Foto」; KOR tab 「비디오」 beside title 「동영상」; TRK 「Use」 is 「Uygula」 (Apply); CHS template description (CMS) says 「你的照片」 while the app says 「您」.
- **O-4** Right after a language switch the Launcher first shows its old layout, then moves the shortcuts (helper waits for it). Parked I-321, I-322.

## State left
System languages **en-US, th-TH** (read back), date automatic (`auto_time` 1), heads-up notifications back to 1 (0 during the walks, to keep the Xperia update banner off the captures),
PowerDirector in English on the Launcher, Free, 103 credits. Logs: `logs/V-MUI-E-20261216-172944/`, `logs/V-MUI-E-20261216-192831/`; logcat not running, no background command left.
