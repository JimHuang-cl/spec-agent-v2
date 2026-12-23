# Segment V-MUI-D — TR261215-0049 bug verification (PLK, SVE, DAN, NOR, UKR)

Device: Sony Xperia 10 III (XQ-BT52), serial HQ61563393, Android 12. Build: PowerDirector 17.0.0, versionCode 2612151.
Server: Stage (「STAGE」 badge on every Launcher capture). Account: Acda Test7 (acda.test7@gmail.com), **Free** throughout
(Launcher 「Try Pro 7 days for free」 pill), 103 credits at the start and at the end (log `totalRemain=103`). Time: 2026-12-16 16:29–17:03.

Language switching: `tools/sys-lang.py` — `add Polish Poland` stopped at the search box (Polish has no region list), then
`top "Polski (Polska)"`; `add Swedish Sweden`, `add Danish Denmark`, `add Ukrainian` worked; `add "Norwegian Bokmål"`
failed (adb `input text` cannot type 「å」), so the picker was searched for 「Nor」, 「Norsk bokmål」 › 「Norge」 tapped, then
`top "Norsk bokmål (Norge)"`. Each read back (`persist.sys.locale`), PowerDirector relaunched after each. Helpers reused
unchanged: `tools/header-crop.py <LANG> V-MUI-D`, `tools/pro-footer.py`, `tools/mui-screen.py`.
Logs: `logs/V-MUI-D-20261216-170310/` (`logcat-live.txt` from 16:29, ring buffer); capture stopped (`logcat status` = not running).

**Nothing generated**: no Generate tap; the IAP page came from the Launcher pill (`tv_try`). The template previews
(DAN, NOR) were only opened, 「Brug」/「Bruk」 never tapped. **Regular vs Christmas page:** the phone date was set to
2027-01-06 without the Settings UI (`settings put global auto_time 0` + `cmd alarm set-time`, read back with `date`) for
the regular page in every language, and set back to automatic after each (`auto_time` 1, read back 2026-12-16 17:02).
All Home crops were taken on the automatic date.

| Bug | Lang | Verdict | One line |
|---|---|---|---|
| DRA262612P0147 | PLK | OK | 「Dane Kontaktowe*」, 「1. Nazwa Funkcji AI*」, 「2. Jaki jest problem?*」, every 「*」 red |
| DRA262612P0147 | SVE | OK | 「Kontaktuppgifter*」, 「1. Namn på AI-funktionen*」, 「2. Vad är problemet?*」, red |
| DRA262612P0147 | DAN | OK | 「Kontaktoplysninger*」, 「1. AI Funktionsnavn*」, 「2. Hvad er problemet?*」, red (also the General tab) |
| DRA262612P0147 | NOR | OK | 「Kontaktinformasjon*」, 「1. AI Funksjonsnavn*」, 「2. Hva er problemet?*」, red |
| DRA262612P0147 | UKR | OK | 「Контактні дані*」, 「1. Назва AI-функції*」, 「2. У чому проблема?*」, red |
| DRA262612P0162 | PLK | OK | leave dialog 「Czy na pewno chcesz wyjść? Wszystkie wprowadzone zmiany zostaną utracone.」 |
| DRA262612P0175 | PLK | OK | tiles 「Brak / znaku wodnego」, 「100 kredytów / miesięcznie」, 「Ulepszanie / wideo」 on both page variants |
| DRA262612P0177 | SVE | OK | subtitle 「Ingen vattenstämpel. Obegränsade resurser. Ingen reklam. / 50 % rabatt på kreditpaket.」; tiles 「Ingen / vattenstämpel」, 「Videoförbättring」 |
| DRA262612P0164 | DAN | **Hold** (dialog) · CMS names for the user | 「Prøv andet indhold」 dialog not reachable (failed tasks open 「Brug for hjælp?」); template names still 「Selfie Rystelse」, 「Gående Forskydning」 (CMS) |
| DRA262612P0178 | DAN | OK | tiles 「Ingen / vandmærke」, 「100 kreditter om / måneden」, 「Videoforbedring」 one line |
| DRA262612P0165 | NOR | **Hold** (dialog) · CMS names for the user | as DAN: 「Trenger du hjelp?」 only; 「Selfie Rystelse」, 「Gående Forskyvning」 unchanged (CMS) |
| DRA262612P0179 | NOR | OK for the word and tile · **「59 %」 for the user** | badge 「59%」/「RABATT」, tiles 「100 kreditter i / måneden」, 「Videoforbedring」; Expect wrote 「59 % RABATT」 |
| DRA262612P0185 | NOR | OK | footer 「Vilkår for bruk \| Personvernerklæring \| Gjenopprett kjøp」, Privacy whole on one line (326 px column) |
| DRA262612P0166 | UKR | OK | one name 「Творець роликів」 on the Launcher, page title, 「?」 sheet 「Що таке Творець роликів?」 and SF field 1 |
| DRA262612P0180 | UKR | OK | tiles 「Без / водяного знака」, 「100 кредитів / щомісяця」, 「Покращення / відео」 |
| DRA262612P0143 | all five | OK (these five) | every shelf title whole, one line, 81 px box, 35 px to the cards; emoji see O-1 |
| P0181–P0185 footer | all five | whole in all five | table below |

## DRA262612P0147 — OK (PLK, SVE, DAN, NOR, UKR)
Reel Creator › history icon › 「Wyświetl / Visa / Vis / Перегляд」 on the first task › feedback icon, AI tab. Labels as in the table above; in every language the 「*」 after the three required labels is red (#F44056 look, same as FAR/HEB in C), not white.
DAN was also opened from the failed task's 「Brug for hjælp?」 › 「Send tilbagemelding」 (General tab: 「Kontaktoplysninger*」, 「Feedbackindhold*」, red).
Screenshots: `17.0.0.2612151_DRA262612P0147_PLK_feedback.png`, `…_SVE_feedback.png`, `…_DAN_feedback.png`, `…_DAN_feedback_general.png`, `…_NOR_feedback.png`, `…_UKR_feedback.png` (+ `.xml`).
RD note: the 7 newer languages had a bare `<font>` without colour → `color="#F44056"` restored.
Side effects: none seen (places checked: three labels per language, asterisk right after the text, field 3 without asterisk, consent line present under 「Wyślij / Skicka / Send / Надіслати」, tabs whole — PLK 「Problemy z / zamówieniami」 wraps between words).

## DRA262612P0162 — OK (PLK)
Send Feedback › system Back: 「Ostrzeżenie / **Czy na pewno chcesz wyjść?** Wszystkie wprowadzone zmiany zostaną utracone.」, buttons 「Nie」 / 「Opuść」. 「Nie」 kept Send Feedback; 「Opuść」 left to the result page.
Screenshots: `17.0.0.2612151_DRA262612P0162_PLK_leave.png`, `…_PLK_leave_crop.png`.
RD note: 「opuścić?」 had no object → four PLK strings now 「Czy na pewno chcesz wyjść?」 (the Expect's first wording).
Side effects: none seen (places checked: three-line body centred, buttons whole, one step past both buttons). After 「Nie」 a quick second Back brought the dialog back up once before 「Opuść」 (cf. C O-4, not stacked here).

## DRA262612P0175 — OK (PLK)
Launcher 「Wypróbuj Pro za darmo przez 7 dni」 › IAP page. Christmas (today) and regular page (2027-01-06, 「POPULARNE」, 「59% / TANIEJ」): tiles **「Brak / znaku wodnego」**, **「100 kredytów / miesięcznie」**, **「Ulepszanie / wideo」**, 「Wyjście 4K」. Subtitle 「Brak znaku wodnego. Nielimitowane zasoby. Brak reklam. / 50% zniżki na pakiet kredytów.」 (sentence case now).
Screenshots: `17.0.0.2612151_DRA262612P0175_PLK_pro_page.png`, `…_PLK_tiles_crop.png`, `…_PLK_footer_crop.png`, `…-christmas_PLK_pro_page.png`, `…-christmas_PLK_footer_crop.png`.
RD note: word-for-word tiles → eight PLK strings rewritten (tiles, subtitle, remove-watermark line).
Side effects: none seen (places checked: each tile two lines wrapped between words inside its card, subtitle three lines above the carousel, badge two lines right of the divider).

## DRA262612P0177 — OK (SVE)
Christmas page: 「Julens erbjudande」, promotion subtitle **「Ingen vattenstämpel. Obegränsade resurser. Ingen reklam. / 50 % rabatt på kreditpaket.」**; regular page (2027-01-06, 「POPULÄR」, 「59% / RABATT」): the same subtitle (premiumIAPDlg_subtitle). Tiles **「Ingen / vattenstämpel」**, 「100 krediter per / månad」, **「Videoförbättring」**, 「4K-utgång」.
Screenshots: `17.0.0.2612151_DRA262612P0177_SVE_pro_page.png`, `…_SVE_subtitle_tiles_crop.png`, `…_SVE_footer_crop.png`, `…-christmas_SVE_pro_page.png`, `…-christmas_SVE_footer_crop.png`.
RD note: lower case after full stops and split 「Video förbättra」 → subtitles, tiles and `video_enhance` rewritten, one word 「Videoförbättring」.
Side effects: none seen (places checked: the one-word 「Videoförbättring」 has no line break now and fits its tile on one line with ~10 px to spare on both variants; subtitle sentence starts upper case on both variants). The 「Ingen vattenstämpel」 regular-page capture has an Xperia update heads-up over the hero image (not tapped, O-5).

## DRA262612P0164 — Hold for the dialog; CMS template names for the user (DAN)
Filed Expect: 「Prøv andet indhold」, 「Selfie-rystelse」, 「Gående forskydning」.
- **Dialog:** the failed task's 「Se detaljer」 opens **「Brug for hjælp? / Kontakt venligst kundeservice for yderligere hjælp.」** (Ikke nu / Send tilbagemelding), not the try-different-content dialog the bug names. That dialog follows a moderation rejection (KF Stage note: 4000/4002 → 「Try Different Content」); this account has none (B tried ~30 failed tasks, O-5 there), and nothing may be generated here. The APK holds 「Prøv andet indhold」 (apk-precheck: `error_dialog_title_try_different_content` was 「Prøv Andet Indhold」 in 2612101). **Hold — needs a moderation-rejected task.**
- **Template names (CMS):** Overgange › first card preview 「**Selfie Rystelse**」, and 「**Gående Forskydning**」 (swiped to it) — unchanged title case. RD: not in the app's strings, "separate and new create to PM". For the user: accept the app part and raise the CMS names to PM separately, as with RUS P0154 in B.
Screenshots: `17.0.0.2612151_DRA262612P0164_DAN_failed_dialog.png`, `…_DAN_tplpreview.png`, `…_DAN_tplpreview2.png`.
RD note (a copy of P0178's): Pro-page strings + `error_dialog_title_try_different_content` 「Prøv andet indhold」; template names are CMS.

## DRA262612P0178 — OK (DAN)
Christmas page (「Julens Særtilbud」, 「58% / RABAT」) and regular page (「Populær」, 「59% / RABAT」): tiles **「Ingen / vandmærke」**, **「100 kreditter om / måneden」**, **「Videoforbedring」**, 「4K-output」.
Screenshots: `17.0.0.2612151_DRA262612P0178_DAN_pro_page.png`, `…_DAN_tiles_crop.png`, `…_DAN_footer_crop.png`, `…-christmas_DAN_pro_page.png`, `…-christmas_DAN_footer_crop.png`.
RD note: English title case and split word → tiles rewritten, one word 「Videoforbedring」.
Side effects: none seen (places checked: 「Videoforbedring」 one line inside its tile; 「100 kreditter om」 fills its tile line with a few px to spare; badge clear of the price).

## DRA262612P0165 — Hold for the dialog; CMS template names for the user (NOR)
Same as DAN: 「Vis detaljer」 opens **「Trenger du hjelp? / For ytterligere hjelp, vennligst kontakt kundeservice.」** (Ikke nå / Send tilbakemelding); the try-different-content dialog (APK 「Prøv annet innhold」) not reachable → **Hold**. Template names still 「**Selfie Rystelse**」 and 「**Gående Forskyvning**」 (CMS; RD asks for a PM ticket).
Screenshots: `17.0.0.2612151_DRA262612P0165_NOR_failed_dialog.png`, `…_NOR_tplpreview.png`, `…_NOR_tplpreview2.png`.
RD note (a copy of P0179's): Pro-page strings + `error_dialog_title_try_different_content` 「Prøv annet innhold」; template names CMS.

## DRA262612P0179 — OK for the word and tile; 「59 %」 for the user (NOR)
Regular page (2027-01-06): tag 「POPULÆR」, badge **「59%」/「RABATT」**; tiles 「Uten / vannmerke」, **「100 kreditter i / måneden」**, **「Videoforbedring」**, 「4K-utgang」. Christmas page: 「Spesialtilbud」, 「58% / RABATT」.
Screenshots: `17.0.0.2612151_DRA262612P0179_NOR_pro_page.png`, `…_NOR_badge_tiles_crop.png`, `…_NOR_footer_crop.png`, `…-christmas_NOR_pro_page.png`, `…-christmas_NOR_footer_crop.png`.
RD note: 「av」 (switched off) and 「Video forbedre」 → `premiumIAPDlg_price_difference` `%s\nrabatt` (shared P0173 fix), tiles rewritten.
**For the user:** the word is fixed (「RABATT」). The Expect wrote 「59 % RABATT」; the badge shows 「59%」 without the space Norwegian uses, while the subtitle on the same page writes 「50 % rabatt」. RD's Solution does not mention the number format (same situation as TRK 「%59」 in C).
Side effects: none seen (places checked: badge two lines right of the divider on both variants, clear of the tree; 「Videoforbedring」 one line in its tile).

## DRA262612P0185 — OK (NOR)
Footer on both variants: 「Vilkår for bruk | **Personvernerklæring** | Gjenopprett kjøp」; page-source widths 305 / **326** / 305 px (RD's fitter widened Privacy); 「Personvernerklæring」 whole on one line, no mid-word break.
Screenshots: `17.0.0.2612151_DRA262612P0185_NOR_footer_crop.png`, `…-christmas_NOR_footer_crop.png` (copies of the P0179 footer crops), full pages under P0179.
RD note: equal-width columns broke long single words → each link laid out and checked; a failing link gets the narrowest width that fits.
Side effects: none seen (places checked: all three links one line, separators in place; the gap between 「Personvernerklæring」 and the second 「|」 is narrower than the others but the text does not touch it).

## DRA262612P0166 — OK (UKR)
Launcher shortcut **「Творець роликів」** (the CMS name 「Кінематичні рилси」 is gone), Reel Creator page and Recent Task title 「Творець роликів」, 「?」 sheet **「Що таке Творець роликів?」** / 「Виберіть шаблон, додайте свої медіа, і AI створить із них ролик.」, SF field 1 「Творець роликів」. One name, capitalised, on every screen.
Screenshots: `17.0.0.2612151_DRA262612P0166_UKR_launcher.png`, `…_UKR_sheet.png`, `…_UKR_recenttask.png`, plus `…_DRA262612P0147_UKR_feedback.png`.
RD note: a copy of P0180's (Pro-page strings); the name strings were unified already in 2612101 (apk-precheck). The wording differs from the Expect's example 「Створювач рилсів」, which was only an "e.g.".
Side effects: none seen (places checked: sheet title one line, body two lines; Launcher label one line).

## DRA262612P0180 — OK (UKR)
Christmas page (「Різдвяна пропозиція」, 「58% / ЗНИЖКА」) and regular page (「ПОПУЛЯРНЕ」, 「59% / ЗНИЖКА」): tiles 「Без / водяного знака」, **「100 кредитів / щомісяця」**, **「Покращення / відео」**, 「Вивід у 4K」.
Screenshots: `17.0.0.2612151_DRA262612P0180_UKR_pro_page.png`, `…_UKR_tiles_crop.png`, `…_UKR_footer_crop.png`, `…-christmas_UKR_pro_page.png`, `…-christmas_UKR_footer_crop.png`.
RD note: word-for-word / title case → five UKR strings rewritten.
Side effects: none seen in the tiles (two lines each, between words). The Christmas page's trial button is cut (O-3).

## DRA262612P0143 per language (Reel Creator Home shelf titles)

| Lang | Titles | Box / gap | Whole? | Crop |
|---|---|---|---|---|
| PLK | Popularne · Podsumowanie Roku · Filmowy · Przejścia · Codziennie · Sport | 81 px / 35 px | whole (ś, p/j/y descenders) | `17.0.0.2612151_DRA262612P0143_PLK_header_crop.png` |
| SVE | Trendande · Årssammanfattning · Cinematisk · Övergångar · Daglig · Sport | 81 / 35 | whole (Å, Ö, g descenders) | `…_SVE_header_crop.png` |
| DAN | Populært · Årets tilbageblik · Filmisk · Overgange · Dagligt · Sport | 81 / 35 | whole (æ, Å) | `…_DAN_header_crop.png` |
| NOR | Populært · Årssammendrag · Kinematisk · Overganger · Daglig · Sport | 81 / 35 | whole (first crop had the Xperia heads-up over 「Populært」; retaken) | `…_NOR_header_crop.png` |
| UKR | У тренді · Підсумки року · Кінематограф · Переходи · Щоденне · Спорт | 81 / 35 | whole (Щ, ф, р, у descenders) | `…_UKR_header_crop.png` |

All one line, taken on the automatic date. The emoji are still CJK glyphs / a box (O-1).
RD note: fixed 22 dp title clipped the 18 sp text → height follows the text; size, single line, spacing unchanged.
Side effects: none seen (longest: SVE 「Årssammanfattning」, PLK 「Podsumowanie Roku」 one line with room).

## IAP page footer per language (DRA262612P0181–P0185 fix)

| Lang | Footer links (page source width) | Whole? | Crop |
|---|---|---|---|
| PLK | Warunki / korzystania z usługi \| Polityka / Prywatności \| Przywróć zakup (312×3) | whole, wraps between words | `17.0.0.2612151_DRA262612P0175_PLK_footer_crop.png`, `…-christmas_PLK_footer_crop.png` |
| SVE | Användarvillkor \| Integritetspolicy \| Återställ köp (312×3) | whole, one line each | `…_DRA262612P0177_SVE_footer_crop.png`, `…-christmas_SVE_footer_crop.png` |
| DAN | Servicevilkår \| Privatlivspolitik \| Gendan køb (312×3) | whole, one line each | `…_DRA262612P0178_DAN_footer_crop.png`, `…-christmas_DAN_footer_crop.png` |
| NOR | Vilkår for bruk \| Personvernerklæring \| Gjenopprett kjøp (305/326/305) | whole, one line each | `…_DRA262612P0185_NOR_footer_crop.png`, `…-christmas_NOR_footer_crop.png` |
| UKR | Умови / використання \| Політика / конфіденційності \| Відновити покупку (312×3) | whole, wraps between words | `…_DRA262612P0180_UKR_footer_crop.png`, `…-christmas_UKR_footer_crop.png` |

## Other observations
- **O-1** Shelf-title emoji still draw as CJK glyphs (灑 嗰 醶 笠 壘) or a box in all five languages (private-use code points, as B O-1 / C O-1). Not filed.
- **O-2** Failed tasks on this account open only the Need-help dialog in DAN and NOR (「Brug for hjælp?」, 「Trenger du hjelp?」), as in B (I-309); the try-different-content dialog needs a moderation-rejected task. P0164/P0165 Hold.
- **O-3 (UKR, Christmas page)** The trial button reads 「Отримайте 7-денний безкоштовний пробний」: the text is 「…пробний період」 in the page source (`continueBtn_text`, 940×78 px) but only the first line shows, top-aligned in the button; 「період」 is cut. Regular page 「Продовжити」 fine. Shared IAP page (christmas-new-year-sale), not in a bug of this TR; dedupe before any filing. `OBS_V-MUI-D_UKR_christmas_cta_crop.png`, `17.0.0.2612151_DRA262612P0180-christmas_UKR_pro_page.png/.xml`.
- **O-4** Wording not in a bug: PLK SF labels Title Case 「Dane Kontaktowe」, 「Nazwa Funkcji AI」, 「Załącz Zrzuty Ekranu (Obrazy)」 and the trial button 「Uzyskaj 7-dniowy Bezpłatny Okres Próbny」, PLK Christmas tag 「Oferta Specjalna」, footer 「Polityka Prywatności」; DAN Christmas title 「Julens Særtilbud」; NOR Christmas title 「Jule- tilbud」 (hyphen then a line break, reads as a broken compound 「Juletilbud」); UKR SF tab 「AI Проблеми」, field 3 「Яку підказку…」 vs its hint 「точний запит」; NOR tile 「Uten vannmerke」 vs subtitle 「Ingen vannmerke」, UKR tile 「водяного знака」 vs subtitle 「знаку」; SVE/NOR subtitle 「50 %」 vs badge 「59%」 on the same page. The 「?」 sheet illustration labels 「Shot 1/2/3」 are English (image asset).
- **O-5** Xperia system update heads-up notifications came over the app three times (SVE, DAN regular page captures, NOR Home); none tapped, they cleared on their own.
- **O-6** Helper notes: `sys-lang.py add` cannot type non-ASCII names (「Norwegian Bokmål」) and Polish has no region list; `restore` run while Ukrainian was still the UI language stopped at the More options / Remove menu and left the five languages in the list; a second `restore` from English finished it. Parked I-318 (and I-316 for the adb date change, I-317 for the UKR Launcher / DAN-NOR template names).

## State left
System languages **en-US, th-TH** (read back: `persist.sys.locale` en-US, `system_locales` en-US,th-TH); date automatic
(`auto_time` 1, `date` 2026-12-16 17:02); PowerDirector in English on the Launcher (Stage, 「Try Pro 7 days for free」 = Free);
103 credits (`totalRemain=103`); Wi-Fi on. Nothing generated, bought, claimed or charged. Logcat capture stopped
(`pull-logs V-MUI-D --end`, `logcat status` = not running); no background command left. Knowledge parked: I-316 – I-318.
