# Result B — TR261216-0056 verify, languages (2026-12-17 11:59–12:28)

- Build: 17.0.0 (2612161). SM-A5360 (R5CTB22S05Y), Android 15. Server: Stage (badge).
- Account: cltqauiap2@gmail.com, Pro (test subscription from segment A), 24452 credits throughout; nothing generated in this segment.

## DRA262612P0145 — FIXED
- Steps: filed route in German, then Japanese, Korean, Arabic: 「?」 sheet, template preview, Add Media, minimum and maximum toasts, preview page, ✕ on one photo; plus a Photos & Videos template.
- What happened (no English string left on any of these screens):
  - DEU: 「Benutzen」, 「6 Fotos」, 「6 Fotos auswählen (1/6)」, 「Es sind mindestens 6 Fotos erforderlich.」, 「Bis zu 6 Fotos für diese Vorlage.」, 「Ihre Medien」 6/6 → 5/6, 「Wählen Sie eine Vorlage, fügen Sie Ihre Medien hinzu, und die KI macht daraus ein Reel.」; 「Fotos & Videos auswählen」, 「0/40 Dateien · Video 00:00 / 05:00」, 「Es sind mindestens 10 Dateien erforderlich.」
  - JPN: 「使用」, 「画像 6 枚」, 「画像を 6 枚選択 (1/6)」, 「画像は 6 枚以上必要です。」, 「このテンプレートでは、画像を最大 6 枚まで追加できます。」, 「メディア」
  - KOR (3-photo template): 「사용」, 「사진 3장」, 「사진 3장 선택 (1/3)」, 「사진이 최소 3장 필요합니다.」, 「이 템플릿에는 사진을 최대 3장까지 추가할 수 있습니다.」, 「내 미디어」
  - ARA: 「استخدم」, 「صور: ٦」, 「اختر ٦ من الصور (١/٦)」, both toasts and 「وسائطك」 in Arabic
- Other 22 languages: not opened on the phone for this bug; apk-strings.md lists 0 of 64 strings missing in 26 languages.
- Not seen on screen: the file-limit toast (40 files) and the files-and-video toast.
- Evidence: screenshots/17.0.0.2612161_DRA262612P0145_01 … _04 (German); JPN / KOR / ARA in B/screenshots/B-jpn-*, B-kor-*, B-ara-*
- RD note: the fixed-photo title used an English-only resource → title composed from the translated prompt and the counter.
- Side effects: none on the named strings (checked: 「Use」 button, type label, panel title and counter, both photo toasts, Your media row, 「?」 sheet). One toast the bug does not name is cut in German, see Other observations 1.

## DRA262612P0148 — FIXED
- Steps: CHS, AI 魔法 › 我的作品 › 图像转短视频 › 查看 › feedback icon; all three tabs, Cancel and Refund forms, leave dialog. Nothing submitted.
- What happened: 「请描述您的问题，然后逐步向我们说明您所做的操作。」, 「3. 您使用了什么叙述文字？」, 「例如：在此粘贴您使用的确切提示文字或文本……」, 「您可以通过 Google Play 商店管理订阅并申请退款。」, 「如果您想取消订阅…」, 「如果您的扣费发生在 48 小时内…」, 「不知道您的订单号？您可以在…」, 「您确定要离开吗？」; consent line 「您」. No 「你」 on the page.
- Not seen on screen: feedback_wrong_account_desc (APK: 「您已登录到错误帐户…」).
- Evidence: screenshots/17.0.0.2612161_DRA262612P0148_01 … _04
- RD note: mixed words for 「you」 → CHS strings changed to 「您」.
- Side effects: none seen (checked: the three tabs, both order forms, leave dialog; no clipping or overlap).

## DRA262612P0155 — HOLD (one of three strings seen, and it is right)
- Steps: NLD, AI Magie › Mijn creaties › Reelmaker › Weergeven › feedback icon; Launcher ☰ menu.
- What happened: page title 「Feedback verzenden」 (right); menu 「Veelgestelde vragen & Feedback verzenden」. The 「Details bekijken」 pill and the 「Probeer andere inhoud」 dialog could not be opened: no failed task on this account.
- Tried: Reel Creator's Recent Task scrolled to its end (every card 「View」); the Recent › View More list; the task lists of Image to Video, Character Motion Swap, Video Edit by Chat, Text to Video and AI Storytelling (all empty). My Artwork has only Reel Creator and AI Video Enhance groups.
- APK only: 「Details bekijken」, 「Probeer andere inhoud」.
- Evidence: screenshots/17.0.0.2612161_DRA262612P0155_01 (title), _02 (task list, no failed card)
- RD note: NLD strings updated. Side effects: none seen on the feedback page and menu.

## DRA262612P0164 — HOLD (dialog not seen) and a decision needed on the template names
- Steps: DAN, Launcher › Reelskaber › 「Overgange」 row, each of its six templates.
- What happened: template names still 「Selfie Rystelse」 and 「Gående Forskydning」 (Expect: 「Selfie-rystelse」, 「Gående forskydning」). The names come in the CMS template list the app saves on the phone, as RD says. Dialog title not seen (no failed task, as P0155); APK only: 「Prøv andet indhold」.
- Evidence: screenshots/17.0.0.2612161_DRA262612P0164_01, _02
- RD note: DAN string updated; the two names are CMS text, asks for a separate ticket to PM. Side effects: not judged (the changed strings were not on the screens opened).

## DRA262612P0165 — HOLD (dialog not seen) and a decision needed on the template names
- Steps: NOR, Launcher › Reelskaper › 「Overganger」 row, each of its six templates.
- What happened: template names still 「Selfie Rystelse」 and 「Gående Forskyvning」 (Expect: 「Selfie-rystelse」, 「Gående forskyvning」), also from the CMS list. Dialog title not seen; APK only: 「Prøv annet innhold」.
- Evidence: screenshots/17.0.0.2612161_DRA262612P0165_01, _02
- RD note: NOR string updated; same request to split the names. Side effects: not judged.

## Other observations (not deduped against the pool)
1. DEU: tapping a greyed over-limit video shows 「Videos dürfen für diese Vorlage insgesamt bis zu 05:…」; the toast is cut at two lines, so the limit is not readable. B/screenshots/B-deu-pvlong.png. JPN, KOR and ARA fit.
2. KOR: Reel Creator is still called 「시네마 릴 크리에이터」 (Cinematic Reel Creator) on the Launcher tile and the 「?」 sheet. B/screenshots/B-kor-demo.png
3. NLD Send Feedback: 「Schermafbeeldingen Toevoegen (Afbeeldingen)」 keeps the English capitals. B/screenshots/B-nld-feedback.png
4. More DAN / NOR template names in title case in the CMS list, e.g. DAN 「Mode Redigering」, 「Fuld Bevægelse」, 「Hurtigt Klip」; NOR 「Mote Redigering」, 「Rask Klipp」, 「Full Bevegelse」.
5. Text to Video stayed on its loading spinner for over a minute once (network round trip 350–1400 ms then); it opened normally on the next launch.

## Restored
English; the five clips and both folders removed and gone from MediaStore; log captures stopped; nothing submitted, no reel generated.
Left: media volume at 0; the Pro monthly test subscription (not cancelled); one finished AI Video Enhance task (「AI Video Enhance 1217」) in the account's list.
