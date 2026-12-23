# Segment V-MUI-A — TR261215-0049 bug verification (CHS, JPN, KOR, ESP, ESM, FRA)

Device: Sony Xperia 10 III (XQ-BT52), serial HQ61563393, Android 12. Build: PowerDirector 17.0.0, versionCode 2612151.
Server: Stage (yellow 「STAGE」 badge on every Launcher capture). Account: Acda Test7 (acda.test7@gmail.com). **Pro** at the
start (Mine 「Pro」, 202 credits); the Google Play test subscription lapsed by itself at ~14:53, after which Mine showed
**Free** and 103 credits (see O-8). Time: 2026-12-16 14:24–15:17.

Language switching: Android Settings › System › Languages through `tools/sys-lang.py` (new, header comment; `add`,
`top`, `restore`, `status`), read back with `getprop persist.sys.locale` / `settings get system system_locales` at
every switch (zh-Hans-CN, ko-KR, fr-FR, es-ES, es-MX, ja-JP), PowerDirector relaunched after each. Other helpers
written here: `tools/header-crop.py` (P0143 crops per language), `tools/pro-footer.py` (IAP page footer and badge from the
page source + crop); `tools/mui-screen.py` copied from the 12-10 MUI run (not used in the end). Logs:
`logs/V-MUI-A-20261216-151607/` (`logcat-live.txt` from 14:39, `logcat-live-part1-to-1438-system-restart.txt` before
the phone's restart, ring buffer); capture stopped (`logcat status` = not running).

**Nothing generated**: the only Generate tap (JPN, One Shot Flow ◆120 with 103 credits, Free) opened the IAP page; no
task created in the log, balance 103 before and after.

**Route to the PowerDirector Pro (IAP) page.** On Pro no route opens it: Mine/Pro tab card (tap does nothing), Launcher ☰
Menu (no Upgrade row), the Menu's 「QA: show all subscription plans」 (a debug page: SKU / Type monthly / Credit 100 /
Trial Credit 35, `V-MUI-A_CHS_qa_allplans.png`). After the test subscription lapsed (Free): Mine's top pill 「Try Pro 7
days for free」 (`free_trial_banner`) and 「Claim offer」 open it, and Generate below the price opens the same page
(`V-MUI-A_JPN_propage_generate.png`). Today (Christmas window, 12/11–12/27) that page is the **Christmas Special
variant**: the yearly tag is 「Special Offer」 (iap_tag), not the 「Popular」 badge (premiumIAPDlg_popular) P0167 is about,
and the badge reads 58%. To see the **regular page** the bugs were filed on, the phone date was set to 2027-01-06
(Settings › Date & time, automatic off; christmas-new-year-sale KF-003) for the CHS / ESM / JPN regular-page captures,
then set back to automatic (read back 2026-12-16 15:14, `auto_time` 1).

| Bug | Lang | Verdict | One line |
|---|---|---|---|
| DRA262612P0148 | CHS | OK | Send Feedback uses 「您」 everywhere (AI Issues, General, Order Problems › cancel) |
| DRA262612P0167 | CHS | OK | regular IAP page badge 「热门」 (simplified) |
| DRA262612P0181 | JPN | OK | footer 「サービス規約 \| プライバシー ポリシー \| 購入履歴を復元」 on one line, Privacy column widened |
| DRA262612P0150 | KOR | OK | one name 「시네마 릴 크리에이터」 on Launcher, AI Magic, My Artwork, 「?」 sheet, Recent Task, Feedback |
| DRA262612P0149 | ESP | OK | tú in the Recent Task notice, Feedback consent line and leave dialog |
| DRA262612P0159 | ESM | OK | 「1. Nombre de la función de IA*」 (red *), tú in notice and consent |
| DRA262612P0172 | ESM | OK | 「59% DE DESCUENTO」 (regular) / 「58% DE DESCUENTO」 (Christmas), tile 「Mejora de video」; side effect O-1 |
| DRA262612P0152 | FRA | OK | 「Qu'est-ce que le Créateur de Reels ?」, 「Réduction annuelle Auto Pass」, 「3. Quel prompt avez-vous utilisé ?」 |
| DRA262612P0143 | all six | OK (these six) | every Home shelf title whole, one line, 81 px box, 35 px to the cards (table below) |
| DRA262612P0181–P0185 footer | all six | whole in all six | table below |

## DRA262612P0148 — OK (CHS)
My Artwork › 「图像转短视频」 row › Recent Task › 「查看」 › feedback icon. AI 问题 tab: 「2. 问题是什么？*」 hint 「请描述您的问题，然后逐步向我们说明您所做的操作。…」,
「3. 您使用了什么叙述文字？」, hint 「例如：在此粘贴您使用的确切提示文字或文本……」, consent 「提交即表示您同意将您的反馈…」. 订单问题 tab: 「您可以通过 Google Play
商店管理订阅并申请退款。」; 「还有问题？联系我们」 › cancel form: 「如果您想取消订阅…」, 「在取消过程中，请告诉我们如何为您提供帮助。」. 一般 tab: no 你/您. No 「你」 on any tab.
Screenshots: `17.0.0.2612151_DRA262612P0148_CHS_feedback_ai.png`, `…_feedback_order_cancel.png`, `…_feedback_general.png`
(+ `V-MUI-A_CHS_feedback_order*.png`, `…_refund.png`).
RD note: different terms for "you" in CHS → ten CHS feedback strings changed to 「您」 (RD kept its own wording of the hint, only the pronoun changed).
Side effects: none seen (places checked: three tabs, hint boxes and labels fit, consent line two lines, no truncation). The refund radio did not switch on my tap, so the refund texts (APK: 您) were not seen on screen.

## DRA262612P0167 — OK (CHS, regular IAP page)
Phone date 2027-01-06, Free, Mine › 「Pro」 pill › 「威力导演 Pro」 page: yearly plan tag **「热门」** (iap_tag), 「$1190/年」, 「59% OFF」.
In today's Christmas variant the same place shows 「特价优惠」 (Special Offer) and 「58% OFF」, so 「热门」 is not shown before 12/28.
Screenshots: `17.0.0.2612151_DRA262612P0167_CHS_pro_page.png`, `…_CHS_badge_crop.png`; Christmas variant `17.0.0.2612151_FOOTER_CHS_pro_page.png`.
RD note: CHS used CHT characters → premiumIAPDlg_popular (and 7 other CHS strings) now simplified 「热门」.
Side effects: none seen (places checked: badge box fits 「热门」, regular and Christmas page). 「OFF」 stays English in CHS (O-4, not this bug).

## DRA262612P0181 — OK (JPN)
Christmas page (Mine › 「Pro を 7 日間無料でお試し」, and the filed route Generate ◆120 > 103 credits) and regular page (date 2027-01-06):
footer 「サービス規約 | プライバシー ポリシー | 購入履歴を復元」 on one line each, nothing broken; page source widths 290 / **357** / 289 px (RD's
fitter gave Privacy the wider column; the other languages here keep the equal 312 / 312 / 312).
Screenshots: `17.0.0.2612151_DRA262612P0181_JPN_pro_page.png`, `…_JPN_footer_crop.png`, `17.0.0.2612151_DRA262612P0181-regular_JPN_pro_page.png`, `…-regular_JPN_footer_crop.png`, `V-MUI-A_JPN_propage_generate.png`.
RD note: equal-width footer columns broke long words and the katakana line breaker split 「ポリシー」 → after layout each link is checked (whole, wraps only at a space / allowed break) and a failing link gets the narrowest width that fits, the others share the rest.
Side effects: none seen (places checked: footer on both page variants, separators in place, links not touching the edges). A benefit tile wraps 「毎月 100 クレジ / ット」 (O-5, tile, not the footer).

## DRA262612P0150 — OK (KOR)
One name everywhere: Launcher shortcut 「시네마 릴 크리에이터」, AI Magic card 「시네마 릴 크리에이터」, My Artwork row, 「?」 sheet 「시네마 릴 크리에이터란 무엇인가요?」,
Recent Task title 「시네마 릴 크리에이터」, Send Feedback field 1 「시네마 릴 크리에이터」. (RD's glossary name, not the Expect's examples; Expect asks for one name.)
Screenshots: `17.0.0.2612151_DRA262612P0150_KOR_launcher.png`, `…_KOR_aimagic.png`, `…_KOR_sheet.png`, `…_KOR_recenttask.png`, `…_KOR_feedback.png`.
RD note: official KOR name is 시네마 릴 크리에이터 (glossary); "should've been fixed already" → no string changed in 2612151 (already unified in 2612101, apk-precheck).
Side effects: none seen (places checked: sheet title wraps 「…무엇인가 / 요?」 to two lines, whole, not touching the subtitle; Recent Task title one line).

## DRA262612P0149 — OK (ESP)
Recent Task notice 「Las tareas se almacenan en la nube durante un año. Descarga las que quieras guardar en el almacenamiento local.」;
Send Feedback consent 「Al enviar, aceptas que tus comentarios, la información del sistema y tu dirección de correo electrónico se envíen a CyberLink Corp. y aceptas nuestra Política de privacidad.」;
leave dialog (system Back) 「Advertencia / ¿Seguro que quieres salir? Se perderán todos los cambios existentes.」 No / Salir. Hints use tú (「Describe tu problema…」, 「¿Qué indicación usaste?」).
Screenshots: `17.0.0.2612151_DRA262612P0149_ESP_notice_feedback_leave.png` (three screens), `…_ESP_recenttask.png`, `…_ESP_feedback.png`, `…_ESP_leave.png`.
RD note: tú/usted mixed → consent, leave dialog and four cloud notices rewritten in tú.
Side effects: none seen (places checked: notice three lines beside 「Seleccionar」, consent three lines under 「Enviar」, dialog text three lines, buttons whole). 「Salir」 leaves Send Feedback to the result page (one step past).

## DRA262612P0159 — OK (ESM)
Send Feedback field 1 **「1. Nombre de la función de IA*」** with a red 「*」; consent 「Al enviar, aceptas que tus comentarios… tu dirección… se envíen a CyberLink Corp. y aceptas nuestra Política de privacidad.」;
Recent Task notice 「…Descarga las que quieras conservar en el almacenamiento local.」; leave dialog 「Aviso / ¿Estás seguro de que deseas salir? Se perderán todos tus cambios existentes.」 (tú).
Screenshots: `17.0.0.2612151_DRA262612P0159_ESM_notice_feedback_leave.png`, `…_ESM_feedback.png`, `…_ESM_recenttask.png`, `…_ESM_leave.png`.
RD note: field 1 untranslated and usted in consent/notice → field 1 translated with the red-span asterisk, consent and notices in tú.
Side effects: none seen (places checked: field 1 label one line, asterisk red and beside the text, consent and notice fit). Title case 「Adjuntar Capturas de Pantalla (Imágenes)」 noted (O-6).

## DRA262612P0172 — OK (ESM), side effect O-1
Regular page (date 2027-01-06): badge 「59%」/「DE DESCUENTO」, tag 「POPULAR」, tile 「Mejora de / video」. Christmas page (today): 「58%」/「DE DESCUENTO」,
tag 「Oferta Especial」, same tile.
Screenshots: `17.0.0.2612151_DRA262612P0172_ESM_pro_page_regular.png`, `…_ESM_footer_crop_regular.png`, `…_ESM_badge_and_legal_crop.png` (Christmas badge + footer), `…_ESM_pro_page_scrolled.png`.
RD note: 「OFF」 translated as "switched off" → summer_discount_off / premiumIAPDlg_price_difference now 「de descuento」, video tile 「Mejora de\nvideo」 (and the 「off」 badge fixed in 10 other languages).
Side effects: **O-1** — on the Christmas page the longer badge pushes the divider left and the Christmas-tree art now sits on the price: 「1210 TWD/Año」 is overlapped at 「ño」 (`…_ESM_badge_and_legal_crop.png`; FRA 「DE REMISE」, ESP 「MENOS」, KOR 「OFF」 keep the tree clear, `OBS_christmas_badge_tree_FRA_ESP_KOR.png`). On the regular page (no tree) the badge fits. Not filed.

## DRA262612P0152 — OK (FRA)
「?」 sheet 「Qu'est-ce que le Créateur de Reels ?」 (two lines, whole); credit pill › Mes Crédits › 「Acheter plus」: banner 「🎁 Réduction annuelle Auto Pass 🎁」 above the
1000 +1000 / NT$2490 card (on Pro the Auto Pass card is on 「Acheter plus」, not on Mes Crédits); Send Feedback 「3. Quel prompt avez-vous utilisé ?」.
Screenshots: `17.0.0.2612151_DRA262612P0152_FRA_sheet.png`, `…_FRA_sheet_crop.png`, `…_FRA_buymore.png`, `…_FRA_creditpage.png`, `…_FRA_feedback.png`.
RD note: three FRA strings → the article added, 「Réduction annuelle Auto Pass」 (RD keeps the product name instead of the Expect's wording; the 「automobile」 error is gone), 「3.」 added.
Side effects: none seen (places checked: banner one line between the gift icons, sheet title wraps between words, field 3 one line).

## DRA262612P0143 per language (Reel Creator Home shelf titles)

| Lang | Titles | Box / gap | Whole? | Crop |
|---|---|---|---|---|
| CHS | 热门 🔥 · 年终回顾 📆 · 电影感 📽 · 转场 🎞 · 每日 🧸 · 运动 🥊 | 81 px / 35 px | whole (电 no longer reads 申) | `17.0.0.2612151_DRA262612P0143_CHS_header_crop.png` |
| JPN | トレンド · 1年の振り返り · シネマ · トランジション · 日常 · スポーツ | 81 / 35 | whole | `…_JPN_header_crop.png` |
| KOR | 인기 · 연말 결산 · 시네마틱 · 전환 효과 · 일상 · 스포츠 | 81 / 35 | whole | `…_KOR_header_crop.png` |
| ESP | Tendencias · Resumen anual · Cinematográfico · Transiciones · Día a día · Deporte | 81 / 35 | whole (descenders p, g) | `…_ESP_header_crop.png` |
| ESM | Tendencias · Resumen de fin de año · Cinemático · Transiciones · Diario · Deporte | 81 / 35 | whole | `…_ESM_header_crop.png` |
| FRA | Tendances · Rétrospective de fin d'année · Cinématographique · Transitions · Quotidien · Sport | 81 / 35 | whole (Q tail, p, g) | `…_FRA_header_crop.png` |

All one line, emoji whole. RD note: fixed 22 dp title clipped the 18 sp text → height follows the text; size, single line, spacing unchanged.
Side effects: none seen (longest: FRA 「Rétrospective de fin d'année 📆」 one line with room to spare).

## IAP page footer per language (DRA262612P0181–P0185 fix applies to every language)

| Lang | Footer links (page source width) | Whole? | Crop |
|---|---|---|---|
| CHS | 服务条款 \| 隐私政策 \| 恢复购买物品 (312/312/312) | whole, one line each (Christmas and regular) | `17.0.0.2612151_FOOTER_CHS_footer_crop.png`, `…_DRA262612P0167_CHS_footer_crop.png` |
| JPN | サービス規約 \| プライバシー ポリシー \| 購入履歴を復元 (290/357/289) | whole, one line (both variants) | `…_DRA262612P0181_JPN_footer_crop.png`, `…-regular_JPN_footer_crop.png` |
| KOR | 서비스 약관 \| 개인정보 보호정책 \| 구매 복원 (312×3) | whole, one line | `…_FOOTER_KOR_footer_crop.png` |
| ESP | Términos del / servicio \| Política de / privacidad \| Restaurar compra (312×3) | whole, wraps between words | `…_FOOTER_ESP_footer_crop.png` |
| ESM | Términos de / servicio \| Aviso de privacidad \| Restaurar compra (312×3) | whole, wraps between words (both variants) | `…_DRA262612P0172_ESM_footer_crop_regular.png`, `…_ESM_badge_and_legal_crop.png` |
| FRA | Conditions de / service \| Politique de / confidentialité \| Restaurer l'achat (312×3) | whole, wraps between words | `…_FOOTER_FRA_footer_crop.png` |

## Other observations
- **O-1 (side effect of P0172)** ESM Christmas IAP page: the tree art overlaps the price 「1210 TWD/Año」 (badge 「58% DE DESCUENTO」 is 329 px wide). Christmas variant only (until 12/27).
- **O-2** Christmas IAP page: the legal text above the footer is a 3½-line scroll box, so its 4th line shows half cut at the box edge (ESP 「antes de que termine la prueba…」, ESM, FRA 「éviter d'être facturé」). Scrollable, so readable; looks clipped.
- **O-3** Feature name differs in CHS: Launcher shortcut, My Artwork row, Recent Task title and Feedback field 1 read 「图像转短视频」 while the AI Magic › AI 创作 card reads 「AI电影感运镜」 (card name comes from the CMS, as in P0081). ESM: Launcher shortcut 「Creador de reel」 (singular, CMS) vs 「Creador de reels」 in the app.
- **O-4** CHS and KOR IAP badge keeps English 「OFF」 (「58% OFF」 / 「59% OFF」; premiumIAPDlg_price_difference = 「%s\nOFF」 in both builds). Not in a bug; for the user (translation doubt).
- **O-5** JPN IAP benefit tile 「毎月 100 クレジ / ット」 wraps inside the katakana word (Christmas page; tile, not footer).
- **O-6** Title case left in ESM: 「Adjuntar Capturas de Pantalla (Imágenes)」 (Send Feedback), 「Sin / Marca de agua」 (IAP tile). Not in a bug.
- **O-7** The phone soft-rebooted at 14:38 (system_server restart; DeadSystemException in other apps) while the app was idle on Recent Task (FRA). Session and logcat restarted; the first capture is kept as `logcat-live-part1-to-1438-system-restart.txt`.
- **O-8** The Pro test subscription (bought 14:17 in V-EN) lapsed at ~14:53: Mine Free, `updateSubscribingStatus: false`, balance 202 → 103 (history row −99). Not rebought (no Pro row in this segment).
- **O-9** Once (KOR, right after a language switch) Settings' Languages page came to the front over Send Feedback; the helper now force-stops Settings after each switch.
- **O-10** Stage price: One Shot Flow (Transitions, 4 photos) ◆120.
- Nothing left in English on the walked screens beyond CMS task names (Selfie Shake 18, Travel Recap 02, …) and O-4.
- For later segments: NLD and ARA Send Feedback consent line likely blank (apk-precheck); not in these languages.

## State left
System languages **en-US, th-TH** (read back: `persist.sys.locale` en-US, `system_locales` en-US,th-TH); date automatic again;
PowerDirector in English on the Launcher (Stage, 「Try Pro 7 days for free」 pill = Free); account Free, 103 credits; Wi-Fi on.
One Shot Flow preview page left (picks cleared on leaving); nothing generated, bought or charged in this segment. Knowledge parked: I-303 – I-307.
