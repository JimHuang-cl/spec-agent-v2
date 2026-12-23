# Segment V-MUI-B — TR261215-0049 bug verification (DEU, ITA, RUS, NLD, IND, THA)

Device: Sony Xperia 10 III (XQ-BT52), serial HQ61563393, Android 12. Build: PowerDirector 17.0.0, versionCode 2612151.
Server: Stage (「STAGE」 badge on every Launcher capture). Account: Acda Test7 (acda.test7@gmail.com), **Free** throughout
(Launcher 「Try Pro 7 days for free」 pill), 103 credits at the start and at the end. Time: 2026-12-16 15:19–15:50.

Language switching: `tools/sys-lang.py add` (de-DE, it-IT, ru-RU, nl-NL, id-ID) and `top "ไทย (ไทย)"`, each read back
(`persist.sys.locale`), PowerDirector relaunched after each. `add Russian` without a region stopped at the region list
and left en-US on top; `add Russian Russia` then worked. Helpers reused from V-MUI-A: `tools/sys-lang.py`,
`tools/pro-footer.py`, `tools/header-crop.py` (V-MUI-B added an optional second argument naming the raw captures'
segment prefix, header comment updated). Logs: `logs/V-MUI-B-20261216-155019/` (`logcat-live.txt` from 15:19, ring buffer);
capture stopped (`logcat status` = not running).

**Nothing generated**: no Generate tap. On the DEU Selfie Shake preview Generate read ◆48 with 103 credits on Free
(would have started a task), so the IAP page was reached from the Launcher's 「Try Pro 7 days for free」 pill (`tv_try`)
in every language. Christmas variant today; for the NLD badge the phone date was set to 2027-01-06 (Settings › Date &
time) for the regular page, then set back to automatic (read back `auto_time` 1, 2026-12-16 15:42).

| Bug | Lang | Verdict | One line |
|---|---|---|---|
| DRA262612P0145 | DEU | OK | fixed-photo Add Media panel 「4 Fotos auswählen (1/4)」 … 「(4/4)」, toast 「Bis zu 4 Fotos für diese Vorlage.」 |
| DRA262612P0168 | DEU | OK | Pro subtitle 「Ohne Wasserzeichen. Unbegrenzte Assets. Keine Werbung. / 50% Rabatt für alle Credit-Pakete.」 |
| DRA262612P0182 | DEU | OK | footer 「Nutzungsbedingungen \| Datenschutz \| Einkauf / wiederherstellen」, Terms whole on one line (353 px column) |
| DRA262612P0153 | ITA | OK | Launcher 「Creatore di Reel」, sheet 「Cos'è il Creatore di Reel?」, Recent Task title 「Creatore di Reel」 |
| DRA262612P0169 | ITA | OK per RD | 「Senza Filigrana. Risorse Illimitate. Senza Pubblicità. 50% di sconto su tutti i pacchetti di crediti.」 (Title Case kept by RD's ITA rule) |
| DRA262612P0154 | RUS | OK (app strings) · user to decide the CMS part | field 3 「3. Какую подсказку вы использовали?」, button 「Выбрать」; template name 「Встряхивание Селфи」 still title case (CMS; RD: separate PM ticket) |
| DRA262612P0183 | RUS | OK | footer 「Условия / обслуживания \| Политика / конфиденциальности \| Восстановить / покупку」, Privacy word whole (353 px) |
| DRA262612P0155 | NLD | **Hold (2 of 3 places)** | 「Details bekijken」 pill and SF title 「Feedback verzenden」 OK; the 「Probeer andere inhoud」 dialog could not be reached (every failed task opens 「Hulp nodig?」) |
| DRA262612P0170 | NLD | OK | regular page 「POPULAIR」 / 「59% KORTING」; Christmas page 「58% KORTING」 |
| DRA262612P0156 | IND | OK | 「Kirim Masukan」, 「3. Prompt apa yang Anda gunakan?」 |
| DRA262612P0157 | THA | OK per RD | third tab 「ปัญหาคำสั่งซื้อ」 (RD's shorter wording), one line |
| DRA262612P0143 | all six | OK (these six) | every shelf title whole, one line, 81 px box, 35 px to the cards (table below); emoji glyphs see O-1 |
| P0181–P0185 footer | all six | whole in five; **THA Terms link still splits 「ใช้ / งาน」** | table below, O-2 |

## DRA262612P0145 — OK (DEU)
Reel Creator › Übergänge › first card 「Selfie-Wackeln」 (4 Fotos) › 「Benutzen」 › Add Media 「Medien hinzufügen」: after the first pick the panel reads
**「4 Fotos auswählen (1/4)」**, then (2/4) … **(4/4)** with 「Weiter」 enabled; a fifth tap shows the toast **「Bis zu 4 Fotos für diese Vorlage.」**; preview page 「Ihre Medien」 4/4.
Screenshots: `17.0.0.2612151_DRA262612P0145_DEU_addmedia_1pick.png`, `…_DEU_addmedia_4of4.png`, `…_DEU_addmedia_maxtoast.png`; `V-MUI-B_DEU_tplpreview.png`, `V-MUI-B_DEU_preview.png`.
RD note: the fixed-photo title used a new English-only resource → composed at runtime from the translated photo prompt + selection counter; unused resource removed.
Side effects: none seen (places checked: panel title at 1/4 and 4/4 one line beside 「Weiter」, counter in the title, max toast whole over the strip, 「Weiter」 leads to the preview page). (The page title on Android is 「Medien hinzufügen」; the composed text is the panel line.)

## DRA262612P0168 — OK (DEU)
Launcher › 「Testen Sie Pro 7 Tage lang kostenlos」 › IAP page (Christmas variant): 「Ohne Wasserzeichen. **Unbegrenzte** Assets. Keine Werbung. / 50% Rabatt für alle Credit-Pakete.」
Screenshots: `17.0.0.2612151_DRA262612P0168_DEU_pro_page.png`, `…_DEU_subtitle_crop.png`.
RD note: typo in DEU → premiumIAPDlg_subtitle and premiumIAPDlg_promotion_subtitle now 「Unbegrenzte」.
Side effects: none seen (places checked: subtitle three lines above the tiles, nothing overlapping). Tile 「Video Enhancer」 stays English in DEU (not in a bug).

## DRA262612P0182 — OK (DEU)
Same page: footer 「Nutzungsbedingungen | Datenschutz | Einkauf / wiederherstellen」; page source widths **353** / 292 / 291 px (RD's fitter widened Terms); 「Nutzungsbedingungen」 whole on one line, 「Einkauf wiederherstellen」 wraps between words.
Screenshots: `17.0.0.2612151_DRA262612P0182_DEU_pro_page.png`, `…_DEU_footer_crop.png`.
RD note: equal-width footer columns broke long words → each link is laid out and checked, a failing link gets the narrowest width that fits, the others share the rest.
Side effects: none seen (places checked: separators in place, Restore wraps at the space, no link touching the edge).

## DRA262612P0153 — OK (ITA)
Launcher shortcut 「Creatore di Reel」 (CMS, now the same name), 「?」 sheet 「Cos'è il Creatore di Reel?」 with 「Scegli un modello, aggiungi i tuoi contenuti e l'AI li trasforma in un reel.」, Recent Task (history icon) title 「Creatore di Reel」.
Screenshots: `17.0.0.2612151_DRA262612P0153_ITA_launcher.png`, `…_ITA_sheet.png`, `…_ITA_recenttask.png`.
RD note: "should've been updated in newer builds already" → the strings were unified in 2612101; nothing changed in 2612151 (apk-precheck).
Side effects: none seen (places checked: sheet title one line, body two lines; Recent Task title one line, notice beside 「Seleziona」).

## DRA262612P0169 — OK per RD's Solution (ITA)
IAP page (Christmas): 「Senza Filigrana. Risorse Illimitate. Senza Pubblicità. / 50% di sconto su tutti i pacchetti di crediti.」 — article and 「di crediti」 fixed, 「Filigrana」 singular, 「Pubblicità」; capitals kept.
Screenshots: `17.0.0.2612151_DRA262612P0169_ITA_pro_page.png`, `…_ITA_footer_crop.png`.
RD note: wording updated and article fixed; "our ITA rule from the native linguist says short labels use Title Case or follow the English capitalisation".
**For the user:** RD's Solution keeps Title Case where Expect asked for 「Senza filigrana」, 「Risorse illimitate」; by verify.md the build doing what the Solution says is OK, but the capitals differ from the filed Expect.
Side effects: none seen (places checked: subtitle two lines, tiles 「Senza Filigrana」, 「Miglioratore Video」, footer 「Termini di servizio | Politica sulla / privacy | Ripristina acquisto」 whole). The 「Senza Spot」 tile (apk-precheck watch item) was not among the tiles swiped through on the Christmas page.

## DRA262612P0154 — OK for the app strings; CMS template names unchanged (RUS)
Recent Task top-right button **「Выбрать」**; Send Feedback (View › feedback icon) field 3 **「3. Какую подсказку вы использовали?」**, placeholder 「…подсказку…」. Template preview 「Встряхивание Селфи」 (Selfie Shake) still title case.
Screenshots: `17.0.0.2612151_DRA262612P0154_RUS_recenttask.png`, `…_RUS_feedback.png`, `…_RUS_template1.png` (Встряхивание Селфи), `…_RUS_template2.png`.
RD note: four RUS strings changed (Выбрать ×2, field 3, 「Моя подсказка」); "Сдвиг При Ходьбе could be in CMS. Please separate the issue and new create to PM."
**For the user:** the template names are the CMS part of the filed Result; RD left them and asks for a PM ticket. Everything RD changed is right on screen.
Side effects: none seen (places checked: 「Выбрать」 fits beside the three-line notice, field 3 one line, consent three lines). The AI tab reads 「ИИ-Проблемы」 (capital П, not in the bug).

## DRA262612P0183 — OK (RUS)
IAP page (Christmas): footer 「Условия / обслуживания | Политика / конфиденциальности | Восстановить / покупку」, widths 292 / **353** / 291 px; 「конфиденциальности」 whole on one line.
Screenshots: `17.0.0.2612151_DRA262612P0183_RUS_pro_page.png`, `…_RUS_footer_crop.png`.
RD note: as P0182 (one fix for P0181–P0185).
Side effects: none seen in the footer (all three wrap between words, separators centred). Page header see O-4.

## DRA262612P0155 — Hold: 2 of 3 places on screen (NLD)
Recent Task: the failed 「Paper Play」 task's pill reads **「Details bekijken」**; its dialog 「Hulp nodig?」 (Nu niet / **Feedback verzenden**) leads to Send Feedback titled **「Feedback verzenden」**.
Not reached: the 「Probeer andere inhoud」 dialog. Every failed task in this account's list (all of them tapped, ~30) opens 「Hulp nodig?」; none is a content-rejection failure. The APK holds 「Probeer andere inhoud」 (apk-precheck). Needs a moderation-rejected task (or the account the bug was filed on).
Screenshots: `17.0.0.2612151_DRA262612P0155_NLD_details_pill.png`, `…_NLD_dialog.png`, `…_NLD_feedback.png`.
RD note: four NLD strings set in sentence case (send_feedback, the retry content, the dialog title, btn_view_details).
Side effects: none seen (places checked: pill fits its outline, dialog button 「Feedback / verzenden」 wraps between words as before, SF title one line). Consent line: O-3.

## DRA262612P0170 — OK (NLD)
Regular page (date 2027-01-06): tag 「POPULAIR」, badge **「59%」/「KORTING」**, 「NT$ 1190/Jaar」. Christmas page (today): 「Speciale aanbieding」, **「58% KORTING」**; the longer badge leaves the tree clear of the price (the ESM overlap O-1 of V-MUI-A does not happen here).
Screenshots: `17.0.0.2612151_DRA262612P0170_NLD_pro_page.png` (regular), `…-christmas_NLD_pro_page.png`, both footer crops.
RD note: 「off」 as "switched off" → premiumIAPDlg_price_promotion_html, obon_off, summer_discount_off now 「korting」.
Side effects: none seen (places checked: badge two lines right of the divider on both variants, price whole). Tile 「Video Verbeteren」 title case (not in a bug).

## DRA262612P0156 — OK (IND)
Recent Task 「Lihat」 › feedback icon: title **「Kirim Masukan」**, field 3 **「3. Prompt apa yang Anda gunakan?」**; tabs 「Umum | Masalah AI | Masalah Pesanan」; consent line present.
Screenshot: `17.0.0.2612151_DRA262612P0156_IND_feedback.png`.
RD note: IND strings updated (changeset 7cbfbdf).
Side effects: none seen (places checked: title one line, field 3 one line, tabs one line each).

## DRA262612P0157 — OK per RD's Solution (THA)
Send Feedback tabs 「ทั่วไป | ปัญหา AI | **ปัญหาคำสั่งซื้อ**」; the tab opens 「นโยบายการสมัครสมาชิกและการคืนเงิน」 / Google Play text / 「มีคำถามเพิ่มเติมไหม? ติดต่อเรา」.
Screenshots: `17.0.0.2612151_DRA262612P0157_THA_feedback.png`, `…_THA_order_tab.png`.
RD note: "Order Problems" is now 「ปัญหาคำสั่งซื้อ」, the shorter version (RD's wording replaces the Expect's 「ปัญหาเกี่ยวกับคำสั่งซื้อ」; it means purchase-order problems, not sorting).
Side effects: none seen (places checked: tab one line with its underline, one step past: the tab's page opens). Its heading wraps 「…การคืน / เงิน」 inside 「คืนเงิน」 (not this string).

## DRA262612P0143 per language (Reel Creator Home shelf titles)

| Lang | Titles | Box / gap | Whole? | Crop |
|---|---|---|---|---|
| DEU | Beliebt · Jahresrückblick · Filmlook · Übergänge · Alltag · Sport | 81 px / 35 px | whole (Ü, g whole; 「Übergänge」 no longer 「Überaänae」) | `17.0.0.2612151_DRA262612P0143_DEU_header_crop.png` |
| ITA | Tendenze · Riepilogo Annuale · Cinematografico · Transizioni · Quotidiano · Sport | 81 / 35 | whole (p, g, Q) | `…_ITA_header_crop.png` |
| RUS | Популярное · Итоги года · Кинематографический · Переходы · Ежедневно · Спорт | 81 / 35 | whole (р, у, д) | `…_RUS_header_crop.png` |
| NLD | Populair · Eindejaarsoverzicht · Cinematisch · Overgangen · Dagelijks · Sport | 81 / 35 | whole (p, g, j) | `…_NLD_header_crop.png` |
| IND | Sedang Tren · Rekap Akhir Tahun · Sinematik · Transisi · Harian · Olahraga | 81 / 35 | whole (g, p) | `…_IND_header_crop.png` |
| THA | มาแรง · สรุปประจำปี · สไตล์ภาพยนตร์ · การเปลี่ยนฉาก · รายวัน · กีฬา | 81 / 35 | whole (marks above and below: ุ ่ ์ ี) | `…_THA_header_crop.png` |

All one line. The emoji after each title draw as CJK glyphs or a box in every language, English included (O-1): a data change, not the clipping this bug is about.
RD note: fixed 22 dp title clipped the 18 sp text → height follows the text; size, single line, spacing unchanged.
Side effects: none seen (longest: RUS 「Кинематографический」 one line with room to spare).

## IAP page footer per language (DRA262612P0181–P0185 fix)

| Lang | Footer links (page source width) | Whole? | Crop |
|---|---|---|---|
| DEU | Nutzungsbedingungen \| Datenschutz \| Einkauf / wiederherstellen (353/292/291) | whole | `17.0.0.2612151_DRA262612P0182_DEU_footer_crop.png` |
| ITA | Termini di servizio \| Politica sulla / privacy \| Ripristina acquisto (312×3) | whole, wraps between words | `…_DRA262612P0169_ITA_footer_crop.png` |
| RUS | Условия / обслуживания \| Политика / конфиденциальности \| Восстановить / покупку (292/353/291) | whole, wraps between words | `…_DRA262612P0183_RUS_footer_crop.png` |
| NLD | Servicevoorwaarden \| Privacybeleid \| Aankoop herstellen (319/309/308) | whole, one line each (both variants) | `…_DRA262612P0170_NLD_footer_crop.png`, `…-christmas_NLD_footer_crop.png` |
| IND | Syarat Layanan \| Kebijakan Privasi \| Pulihkan pembelian (312×3) | whole, one line each | `…_FOOTER_IND_footer_crop.png` |
| THA | ข้อกำหนดในการใช้ / งาน \| นโยบายความเป็น / ส่วนตัว \| คืนค่าการซื้อ (312×3) | **Terms splits 「ใช้ / งาน」 as filed in P0184**; Privacy now wraps 「เป็น / ส่วนตัว」 (was 「ส่วน / ตัว」) | `…_FOOTER_THA_footer_crop.png`, `OBS_THA_footer_terms_split.png` |

## Other observations
- **O-1** Reel Creator Home shelf titles: since ~15:20 the emoji draw as CJK glyphs (「Trending 灑」, 「Year-End Recap 嗰」, 「醶」, 「笠」, 「壘」) or a box, in all six languages and in English. The page source holds private-use code points (U+F525, U+F4C6, U+F4FD, U+F39E …) where V-MUI-A (to ~15:10) still drew real emoji (🔥 📆 📽 🎞 🧸 🥊), i.e. the leading 1 of U+1F525 etc. is lost. Titles are CMS text; cause (CMS data or the app's decoding) unknown. Evidence `OBS_ENU_shelf_emoji_pua.png`, every `…_P0143_<LANG>_header_crop.png` here. Not filed. Parked I-308.
- **O-2 (P0184, THA; not in this segment's list)** The THA Terms link still breaks 「ข้อกำหนดในการใช้ / งาน」 exactly as the filed Result; the columns stay equal (312×3), so the fitter takes ใช้|งาน as an allowed Thai break. Privacy improved (「นโยบายความเป็น / ส่วนตัว」, between words). Whoever verifies P0184 should judge from `OBS_THA_footer_terms_split.png`.
- **O-3 (pre-check watch item, NLD)** Send Feedback has no consent line under 「Verzenden」: `policy_area` is empty (47 px) on the AI-problemen and Algemeen tabs (`OBS_NLD_feedback_consent_blank.png`). Also NLD SF: contact placeholder 「Wat' je e-mailadres?」 (broken 「Wat is」) and 「Schermafbeeldingen Toevoegen (Afbeeldingen)」 title case. Not filed.
- **O-4** RUS Christmas IAP page: the header 「Рождественская / акция」 runs into the ‹ back arrow (the 「Р」 sits on it), `OBS_RUS_christmas_title_back_arrow.png`. Christmas variant only. Not filed.
- **O-5** Only 「Hulp nodig?」 dialogs on this account's failed tasks (P0155 Hold). Parked I-309.
- **O-6** An Xperia System Update page came up once over the app (15:24, DEU) and a heads-up notification once over the THA Home; Back/wait cleared them; 「UPDATE」 never tapped.
- **O-7** Small wording points not in a bug: DEU tile 「Video Enhancer」 (English), NLD 「Video Verbeteren」, RUS 「ИИ-Проблемы」 title case, IND consent 「masukan info sistem」 missing a comma, THA refund heading wraps inside 「คืนเงิน」.
- Route note: Generate on Free with credits ≥ price starts a generation (Selfie Shake ◆48 < 103); the IAP page came from the Launcher pill. Parked I-310 (with the date steps).

## State left
System languages **en-US, th-TH** (read back: `persist.sys.locale` en-US, `system_locales` en-US,th-TH); date automatic
(`auto_time` 1, 2026-12-16 15:50); PowerDirector in English on the Launcher (Stage, 「Try Pro 7 days for free」 = Free);
103 credits (log `totalRemain=103`); Wi-Fi on. Nothing generated, bought or charged. Logcat capture stopped; no
background command left. Knowledge parked: I-308 – I-310.
