# Segment V-MUI-C — TR261215-0049 bug verification (HIN, VIT, TRK, ARA, FAR, HEB)

Device: Sony Xperia 10 III (XQ-BT52), serial HQ61563393, Android 12. Build: PowerDirector 17.0.0, versionCode 2612151.
Server: Stage (「STAGE」 badge on every Launcher capture). Account: Acda Test7 (acda.test7@gmail.com), **Free** throughout
(Launcher 「Try Pro 7 days for free」 pill), 103 credits at the start and at the end (log `totalRemain=103`). Time: 2026-12-16 15:53–16:27.

Language switching: `tools/sys-lang.py add` (Hindi India → `top "हिन्दी (भारत)"` after the add stopped at the search box,
Vietnamese, Turkish Turkey, Arabic "Saudi Arabia", Persian Iran, Hebrew), each read back (`persist.sys.locale`),
PowerDirector relaunched after each. **Helper change:** with Arabic as the system language the Languages list puts the
drag handle on the left, so `top` (and the first step of `add`) did nothing (「drag did not take」); `sys-lang.py` now
drags at the row's own `dragHandle` x (comment in the code). `tools/header-crop.py <LANG> V-MUI-C` and
`tools/pro-footer.py` reused. Logs: `logs/V-MUI-C-20261216-162702/` (`logcat-live.txt` from 15:53, ring buffer);
capture stopped (`logcat status` = not running).

**Nothing generated**: no Generate tap; the IAP page came from the Launcher pill (`tv_try`). The one Add Media visit
(VIT, Paper Play 「Sử dụng」) picked nothing. **Regular vs Christmas page:** the phone date was set to 2027-01-06
(HIN, VIT) / 2027-01-07 (TRK, ARA; the picker in those languages landed one cell later, still after 12/27) for the
regular page the badge bugs were filed on, and set back to automatic in each language for the Christmas page and
the Home crops (read back `auto_time` 1, 2026-12-16 16:26). FAR and HEB ran on the automatic date only.

| Bug | Lang | Verdict | One line |
|---|---|---|---|
| DRA262612P0171 | HIN | OK | Pro subtitle 「कोई वॉटरमार्क नहीं। असीमित एसेट्स। विज्ञापन नहीं। / सभी क्रेडिट पैक पर 50% की छूट।」 on both page variants |
| DRA262612P0146 | ARA | OK | Send Feedback labels 「معلومات الاتصال*」, 「1. اسم ميزة AI*」, 「2. ما المشكلة؟*」, red 「*」, no markup |
| DRA262612P0146 | TRK | OK | 「İletişim bilgileri*」, 「1. AI Özellik Adı*」, 「2. Sorun nedir?*」, red 「*」, no markup |
| DRA262612P0160 | ARA | OK | leave dialog left button 「لا」; My Credits line 「ستنتهي خلال ٧ أيام: ٠ رصيد」 |
| DRA262612P0173 | ARA | OK per RD's Solution · **order for the user** | badge 「59%」 / 「خصم」 (RD: `%s\nخصم`); Expect asked 「خصم 59%」 |
| DRA262612P0147 | FAR | OK | 「اطلاعات تماس*」, 「1. نام ویژگی AI*」, 「2. مشکل چیست؟*」 with a red 「*」 |
| DRA262612P0147 | HEB | OK | 「פרטי קשר*」, 「1. שם תכונת ה-AI*」, 「2. מה הבעיה?*」 with a red 「*」 |
| DRA262612P0161 | VIT | OK | consent line in Vietnamese; leave dialog 「Không」; Add Media tab 「Tất cả」 |
| DRA262612P0174 | VIT | OK | badge 「GIẢM」/「59%」 (Christmas 「GIẢM 58%」); tiles 「Không dấu chìm」, 「Cải thiện video」, 「Xuất 4K」 |
| DRA262612P0163 | TRK | OK | leave dialog 「Hayır」 / 「Çık」 |
| DRA262612P0176 | TRK | OK for the word and tile · **「%59」 for the user** | badge 「59%」/「İNDİRİM」 (dotted İ right), tile 「Video / İyileştirme」; Expect wrote 「%59 İNDİRİM」 |
| DRA262612P0143 | all six | OK (these six) | every shelf title whole, one line, 81 px box, 35 px to the cards; emoji see O-1 |
| P0181–P0185 footer | all six | whole in all six | table below |

## DRA262612P0171 — OK (HIN)
Launcher › 「7 दिनों के लिए Pro मुफ़्त में आज़माएँ」 › IAP page. Christmas page (today): 「कोई वॉटरमार्क नहीं। असीमित एसेट्स। विज्ञापन नहीं। सभी क्रेडिट पैक पर 50% की छूट।」 (promotion subtitle,
wraps after 「नहीं।」). Regular page (2027-01-06): the same text in two lines (premiumIAPDlg_subtitle with \n), 「लोकप्रिय」, 「59% छूट」. Exactly the Expect; 「गुण」 gone.
Screenshots: `17.0.0.2612151_DRA262612P0171_HIN_pro_page.png`, `…-regular_HIN_pro_page.png`, `…-regular_HIN_subtitle_crop.png`, both footer crops.
RD note: wrong word for "assets" → both HIN subtitle strings rewritten (`असीमित एसेट्स`).
Side effects: none seen (places checked: subtitle two lines under the title on both variants, matras whole, tiles and badge below untouched).

## DRA262612P0146 — OK (ARA, TRK)
Recent Task 「عرض」 / 「Görüntüle」 › feedback icon, AI tab. ARA: 「معلومات الاتصال*」, 「1. اسم ميزة AI*」, 「2. ما المشكلة؟*」; TRK: 「İletişim bilgileri*」, 「1. AI Özellik Adı*」,
「2. Sorun nedir?*」. Each ends in a red 「*」 (#F44056 look, same as VIT/ESM), no `<font …>` text anywhere.
Screenshots: `17.0.0.2612151_DRA262612P0146_ARA_feedback.png`, `…_TRK_feedback.png`.
RD note: the colour tag was stored as escaped text in ar/tr (and the closing tag missing) → strings stored as real markup.
Side effects: none seen (places checked: all three labels per language, the asterisk beside the text (left of it in ARA, as RTL text runs), field 3 label without asterisk, tabs one line). ARA consent line blank: O-3.

## DRA262612P0160 — OK (ARA)
Send Feedback › system Back: 「تحذير / هل أنت متأكد أنك تريد المغادرة؟ سيتم فقدان جميع التغييرات التي أجريتها.」 buttons **「لا」** / 「مغادرة」; 「لا」 keeps Send Feedback open.
Reel Creator credit pill › 「رصيدي」: **「ستنتهي خلال ٧ أيام: ٠ رصيد」** (Expect 「خلال ٧ أيام」).
Screenshots: `17.0.0.2612151_DRA262612P0160_ARA_leave.png`, `…_ARA_leave_crop.png`, `…_ARA_credits.png`, `…_ARA_credits_crop.png`.
RD note: wrong word on btn_no and singular 「يومًا」 → 「لا」 and the plural 「أيام」 (one/other only; right for 7, would be wrong for 11+, apk-precheck).
Side effects: none seen (places checked: dialog buttons whole, one step past: 「لا」 stays, 「مغادرة」 leaves to the result page; credit line one line under the balance). See O-4 for repeated Back on this dialog.

## DRA262612P0173 — OK per RD's Solution; word order for the user (ARA)
Regular page (2027-01-07): tag 「شائع」, badge **「59%」 over 「خصم」**, 「NT$١١٩٠/سنة」. Christmas page: 「عرض خاص」, 「58%」/「خصم」.
Screenshots: `17.0.0.2612151_DRA262612P0173_ARA_pro_page.png`, `…_ARA_footer_crop.png`, `…-christmas_ARA_pro_page.png`, `…-christmas_ARA_badge_crop.png`.
RD note: 「إيقاف」 ("stopped") → `premiumIAPDlg_price_difference` = `%s\nخصم` (one fix listed for ara, esm, nor, nld, trk, vit).
**For the user:** the word is fixed; the order is the number first, then 「خصم」, as RD's Solution builds it. The Expect wrote 「خصم 59%」 (word first). Read top to bottom it says "59% / discount", understandable but not the Expect's order. The number uses Latin 「59%」 while the prices beside it use Arabic-Indic digits (O-5).
Side effects: none seen (places checked: badge two lines right of the divider, clear of the price and of the Christmas tree on both variants).

## DRA262612P0147 — OK (FAR, HEB)
FAR: 「اطلاعات تماس*」, 「1. نام ویژگی AI*」, 「2. مشکل چیست؟*」; HEB: 「פרטי קשר*」, 「1. שם תכונת ה-AI*」, 「2. מה הבעיה?*」. Every 「*」 red, none white.
Screenshots: `17.0.0.2612151_DRA262612P0147_FAR_feedback.png`, `…_HEB_feedback.png`.
RD note: the 7 newer languages had a bare `<font>` without colour → `color="#F44056"` restored.
Side effects: none seen (places checked: three labels per language, consent line present in both, Send button and tabs whole). FAR consent underline see O-6.

## DRA262612P0161 — OK (VIT)
Send Feedback consent: **「Bằng cách gửi, bạn đồng ý cung cấp phản hồi, thông tin hệ thống và địa chỉ e-mail của bạn cho CyberLink Corp. và chấp nhận Chính Sách Bảo Mật của chúng tôi.」** (link underlined, blue);
leave dialog 「Cảnh báo / Bạn có chắc chắn muốn rời khỏi? …」 **「Không」** / 「Thoát」; Add Media (Paper Play › 「Sử dụng」) tabs **「Tất cả」** | Video | Ảnh.
Screenshots: `17.0.0.2612151_DRA262612P0161_VIT_feedback.png`, `…_VIT_leave.png`, `…_VIT_leave_crop.png`, `…_VIT_addmedia.png`, `…_VIT_addmedia_crop.png`.
RD note: the wrapper tag translated to `<Dữ>` made the consent fall back to English → `<Data>` restored; btn_no 「Không」, 「Tất cả」.
Side effects: none seen (places checked: consent three lines under 「Gửi」, link works as a span; dialog buttons whole, 「Không」 stays on SF; 「Tất cả」 tab one line).

## DRA262612P0174 — OK (VIT)
Regular page (2027-01-06): tag 「PHỔ BIẾN」, badge **「GIẢM」/「59%」**; tiles **「Không / dấu chìm」**, 「100 tín dụng / hàng tháng」, **「Cải thiện / video」**, **「Xuất 4K」** (carousel swiped). Christmas page: 「Ưu Đãi Đặc Biệt」, 「GIẢM 58%」.
Screenshots: `17.0.0.2612151_DRA262612P0174_VIT_pro_page.png`, `…_VIT_tiles_crop.png`, `…_VIT_tiles4k_crop.png`, `…_VIT_footer_crop.png`, `…-christmas_VIT_pro_page.png`, `…-christmas_VIT_badge_crop.png`.
RD note: 「tắt」 ("off") and word-for-word tiles → `Giảm\n%s` and the three tiles rewritten.
Side effects: none seen (places checked: badge two lines right of the divider on both variants, tree clear of the price, tiles wrap between words). Subtitle still Title Case 「Không Dấu Chìm. Tài Nguyên Vô Hạn. …」 (O-7, not in this bug).

## DRA262612P0163 — OK (TRK)
Send Feedback › Back: 「Uyarı / Ayrılmak istediğinizden emin misiniz? Yaptığınız tüm değişiklikler kaybolacak.」 **「Hayır」** / 「Çık」; 「Hayır」 keeps SF open.
Screenshots: `17.0.0.2612151_DRA262612P0163_TRK_leave.png`, `…_TRK_leave_crop.png`.
RD note: wrong translation 「Medya yok」 → 「Hayır」.
Side effects: none seen (places checked: both buttons whole, one step past works).

## DRA262612P0176 — OK for the filed word and tile; 「%59」 for the user (TRK)
Regular page (2027-01-07): tag 「Popüler」, badge **「59%」/「İNDİRİM」**, tile **「Video / İyileştirme」**; Christmas page 「Özel Teklif」, 「58% İNDİRİM」.
Screenshots: `17.0.0.2612151_DRA262612P0176_TRK_pro_page.png`, `…_TRK_badge_tiles_crop.png`, `…_TRK_footer_crop.png`, `…-christmas_TRK_pro_page.png`, `…-christmas_TRK_badge_crop.png`.
RD note: tile strings set to 「Video\nİyileştirme」; the badge word comes from the shared P0173 fix (`%s\nİndirim`).
The dotted capital is right (「İNDİRİM」, not 「INDIRIM」). **For the user:** the Expect wrote 「%59 İNDİRİM」; the app shows 「59%」 (Turkish puts % first; the subtitle on the same page writes 「%50 indirimli」). RD's Solution does not mention the number format.
Side effects: none seen (places checked: badge 170 px two lines right of the divider, clear of the tree; tile two lines).

## DRA262612P0143 per language (Reel Creator Home shelf titles)

| Lang | Titles | Box / gap | Whole? | Crop |
|---|---|---|---|---|
| HIN | लोकप्रिय · वर्षांत सारांश · सिनेमैटिक · ट्रांज़िशन · दैनिक · खेल | 81 px / 35 px | whole (ि ़ ं ै marks) | `17.0.0.2612151_DRA262612P0143_HIN_header_crop.png` |
| VIT | Xu hướng · Nhìn lại năm qua · Điện ảnh · Chuyển cảnh · Đời thường · Thể thao | 81 / 35 | whole (ể ờ ệ stacked marks) | `…_VIT_header_crop.png` |
| TRK | Trendler · Yıl Sonu Özeti · Sinematik · Geçişler · Günlük · Spor | 81 / 35 | whole (Ö, ç, ş, ğ) | `…_TRK_header_crop.png` |
| ARA | الرائج · ملخص نهاية العام · سينمائي · الانتقالات · يومي · رياضة | 81 / 35 | whole (ي ج ة tails), right-aligned (KP-151) | `…_ARA_header_crop.png` |
| FAR | پرطرفدار · خلاصه پایان سال · سینمایی · ترانزیشن‌ها · روزانه · ورزش | 81 / 35 | whole | `…_FAR_header_crop.png` |
| HEB | חם · סיכום סוף השנה · קולנועי · מעברים · יומי · ספורט | 81 / 35 | whole (ף ק descenders) | `…_HEB_header_crop.png` |

All one line. VIT, TRK, ARA crops taken with the date automatic (O-2). The emoji are still CJK glyphs / a box (O-1).
RD note: fixed 22 dp title clipped the 18 sp text → height follows the text; size, single line, spacing unchanged.
Side effects: none seen (longest: VIT 「Nhìn lại năm qua」, ARA 「ملخص نهاية العام」 one line with room).

## IAP page footer per language (DRA262612P0181–P0185 fix)

| Lang | Footer links (page source width) | Whole? | Crop |
|---|---|---|---|
| HIN | सेवा की शर्तें \| गोपनीयता नीति \| खरीदारी बहाल करें (312×3) | whole, one line each (both variants) | `17.0.0.2612151_DRA262612P0171_HIN_footer_crop.png`, `…-regular_HIN_footer_crop.png` |
| VIT | Điều Khoản Dịch Vụ \| Chính Sách Bảo / Mật \| Khôi Phục Mua / Hàng (312×3) | whole, wraps between words | `…_DRA262612P0174_VIT_footer_crop.png`, `…-christmas_VIT_footer_crop.png` |
| TRK | Hizmet şartları \| Gizlilik politikası \| Satın almayı geri / yükle (312×3) | whole, wraps between words | `…_DRA262612P0176_TRK_footer_crop.png`, `…-christmas_TRK_footer_crop.png` |
| ARA | شروط الخدمة \| سياسة الخصوصية \| استعادة الشراء (312×3) | whole, one line each | `…_DRA262612P0173_ARA_footer_crop.png`, `…-christmas_ARA_footer_crop.png` |
| FAR | شرایط خدمات \| سیاست حفظ حریم / خصوصی \| بازیابی خرید (312×3) | whole, wraps between words | `…_FOOTER_FAR_footer_crop.png` |
| HEB | תנאי השירות \| מדיניות פרטיות \| שחזר רכישה (312×3) | whole, one line each | `…_FOOTER_HEB_footer_crop.png` |

Footer order stays English left-to-right in ARA/FAR/HEB (KP-151, expected).

## Other observations
- **O-1** Shelf-title emoji still draw as CJK glyphs (灑 嗰 醶 笠 壘) or a box in all six languages (private-use code points, as V-MUI-B O-1 / I-308). Not filed.
- **O-2** With the phone date set to 2027 the Reel Creator Home kept the previous language's CMS shelf titles: Hindi titles with the app in Vietnamese (`V-MUI-C_VIT_where.png`, and the Hindi template name/description beside 「Thêm」 in `V-MUI-C_VIT_tplpreview.png`; the first VIT crop was overwritten by the later one). With the date automatic the titles came in Vietnamese. Test artefact of the date change (CMS refresh fails or is skipped), not a product finding. Parked I-313.
- **O-3 (pre-check watch item, ARA)** Send Feedback has no consent line under 「إرسال」: `policy_area` text "" (47 px), `17.0.0.2612151_DRA262612P0146_ARA_feedback.png` + `V-MUI-C_ARA_feedback.xml`. Same fault RD fixed for VIT in P0161. Not filed.
- **O-4** ARA Send Feedback: pressing Back again while the leave dialog was up stacked further dialogs; 「مغادرة」 had to be tapped three times (`V-MUI-C_ARA_stuck.png`). Seen once after quick repeated Back; not rechecked in other languages. Not filed.
- **O-5** ARA IAP page mixes digits: badge 「59%」 / 「58%」 and subtitle 「50%」 in Latin digits, prices 「NT$١١٩٠/سنة」 and the renewal line in Arabic-Indic; the price reads 「NT$سنة/١١٩٠」 (bidi order of a currency + slash string). Also SF 「0.1 MB 5 من MB مستخدم」 (ARA) and 「0.1 MB 5 از MB استفاده شده」 (FAR) are bidi-scrambled. Not in a bug.
- **O-6** FAR SF consent: the underline runs past the link 「سیاست حفظ حریم خصوصی」 under 「ما را می‌پذیرید.」.
- **O-7** Wording not in a bug: VIT Pro subtitle Title Case 「Không Dấu Chìm. Tài Nguyên Vô Hạn. Không Quảng Cáo. Giảm 50% Gói Tín Dụng.」 and footer links Title Case; TRK tile 「100 Aylık krediler」; TRK SF hint wraps 「3. O」 then 「[C] noktasında hata oluştu…」 on its own line though it would fit (looks like a forced break); VIT SF field labels Title Case (「Thông Tin Liên Hệ」, 「Đính Kèm Ảnh Chụp Màn Hình (Hình Ảnh)」).
- **O-8** An Xperia System Update page came over the app once (FAR, 16:19; `OBS_FAR_xperia_update_page.png`) and Android's Internet panel once (HEB, `OBS_HEB_internet_panel.png`); Back cleared them, 「Update」 never tapped.
- **O-9** `sys-lang.py add Hindi India`: Hindi has no region list, so the region search failed (「search box did not open」) after adding hi-IN; `top "हिन्दी (भारत)"` finished it. `add` with Arabic on top could not drag (fixed, see header).

## State left
System languages **en-US, th-TH** (read back: `persist.sys.locale` en-US, `system_locales` en-US,th-TH); date automatic
(`auto_time` 1, 2026-12-16 16:26); PowerDirector in English on the Launcher (Stage, 「Try Pro 7 days for free」 = Free);
103 credits; Wi-Fi on. Nothing generated, bought, claimed or charged. Logcat capture stopped (`not running`); no
background command left. Knowledge parked: I-313 – I-315.
