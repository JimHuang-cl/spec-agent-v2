==============================================================================
DRA262611P0076  —  PDR-A 16.9.0 - [AIAgent] AI Video Enhance: Videos of exactly 1 s, 3 s, 30 s or 3:00 are billed one extra second
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    16.9.0 / build 2611091   fixed in 17.0.0.2612151
  Severity   2   Priority 2   BugBelong RD
  Creator    ETHAN_HSU   2026-11-11T09:15:12
  TR         TR261109-0041
  Reproduce  3/3   previous build: Unknown

--- Comments -----------------------------------------------------------------
  2026-11-11T11:52  SAM_CHANG: Action ID https://ecl.cyberlink.com/IF3/eclcom/BPM/FormView/22061491221
  2026-11-26T19:38  YUTUNG_LEE: The price is (selected seconds, rounded up) × rate, based on the file's container duration. Please attach the 1.000 s, 3.000 s, 30.000 s and 3:00 source videos to this ticket; without them RD cannot verify whether the files are exactly whole seconds or slightly longer (e.g. the audio track runs pas…
  2026-12-01T10:46  SAM_CHANG: Hi Ethan Please provide the source clip.
  2026-12-01T10:53  SAM_CHANG: Source clip 2026-12-01_P0076_source-clips.zip
  2026-12-01T15:36  YUTUNG_LEE: Pixel 9a 用附檔影片無法重現（1 秒收 1 點、3 秒 3 點、30 秒 30 點、3 分鐘 180 點）。這些影片檔頭長度是整秒，但影像軌比檔頭多一格（約 0.033 秒），懷疑 A53 回報的是較長的影像軌長度，進位後多算 1 秒。 請用同一台 A53、最新 16.9.0 版本，分別開啟 source_1s 與 control_1s_no-padding，記錄 Selected Length 與按鈕價格；若方便，也請用非 Samsung 手機再測一次。
  2026-12-04T18:30  ECYBERLINK: Moved from - Generic v16.9


==============================================================================
DRA262611P0403  —  PDR-A 16.9.0 - [AIAgent][UI] My Artwork: Feature row titles are Bold; Design uses Semibold (Medium on Android)
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    16.9.0 / build 2611251   fixed in 17.0.0.2612151
  Severity   3   Priority 3   BugBelong RD
  Creator    ETHAN_HSU   2026-11-30T18:01:19
  TR         TR261125-0064
  Reproduce  1/1   previous build: Unknown

--- Comments -----------------------------------------------------------------
  2026-12-02T16:45  ETHAN_HSU: Verify Fail with build (v16.9.0.2612021) on Sony Xperia 10 III (XQ-BT52) / Android 12 Result: The My Artwork feature row titles (「Text to Image」, 「Recent」) are still drawn Bold (weight 700); size and colour are unchanged. Expected Result: Feature row titles use Medium (500), the Android equivalent …
  2026-12-04T18:30  ECYBERLINK: Moved from - Generic v16.9


==============================================================================
DRA262612P0081  —  PDR-A 17.0.0 - [AIAgent][UI] Launcher/AI Magic: Reel Creator shortcut and card still read 「Cinematic Reel Creator」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041
  Severity   2   Priority 5   BugBelong PM
  Creator    ETHAN_HSU   2026-12-07T09:29:39
  TR         TR261214-0060
  Reproduce  2/2   previous build: Unknown

--- Comments -----------------------------------------------------------------
  2026-12-07T10:37  SAM_CHANG: Update: CMS issue
  2026-12-15T16:15  JASMINE_HUANG: update cms data


==============================================================================
DRA262612P0143  —  PDR-A 17.0.0 - [AIAgent][UI] Reel Creator: Home section titles are cut off at the bottom in every language
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612111
  Severity   2   Priority 2   BugBelong RD
  Creator    ETHAN_HSU   2026-12-11T09:25:47
  TR         TR261204-0027
  Reproduce  26/26   previous build: Unknown


==============================================================================
DRA262612P0145  —  PDR-A 17.0.0 - [AIAgent][MUI] Reel Creator: 「Use」, 「Your media」, Add Media titles and toasts are not translated
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   2   Priority 2   BugBelong RD
  Creator    ETHAN_HSU   2026-12-11T09:26:21
  TR         TR261204-0027
  Reproduce  26/26   previous build: Unknown


==============================================================================
DRA262612P0146  —  PDR-A 17.0.0 - [AIAgent][ARA][TRK] Reel Creator: Send Feedback field labels show raw 「<font color=…>」 markup
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:26:25
  TR         TR261204-0027
  Reproduce  2/2   previous build: Unknown


==============================================================================
DRA262612P0147  —  PDR-A 17.0.0 - [AIAgent][PLK][FAR][HEB][SVE][DAN][NOR][UKR] Reel Creator: Send Feedback 「*」 is white, not red
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:26:29
  TR         TR261204-0027
  Reproduce  7/7   previous build: Unknown


==============================================================================
DRA262612P0148  —  PDR-A 17.0.0 - [AIAgent][CHS] Reel Creator: Send Feedback mixes 「你」 and 「您」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:26:32
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0149  —  PDR-A 17.0.0 - [AIAgent][ESP] Reel Creator: Send Feedback and Recent Task switch between tú and usted
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:26:36
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0150  —  PDR-A 17.0.0 - [AIAgent][KOR] Reel Creator: feature name differs between the 「?」 sheet and its pages
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:26:40
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0152  —  PDR-A 17.0.0 - [AIAgent][FRA] Reel Creator: sheet title, Auto Pass banner and Feedback field 3 are mistranslated
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:26:47
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0153  —  PDR-A 17.0.0 - [AIAgent][ITA] Reel Creator: feature name differs between screens
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:26:50
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0154  —  PDR-A 17.0.0 - [AIAgent][RUS] Reel Creator: title case and imperative 「Выберите」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:26:54
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0155  —  PDR-A 17.0.0 - [AIAgent][NLD] Reel Creator: English title case in three strings
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:26:58
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0156  —  PDR-A 17.0.0 - [AIAgent][IND] Reel Creator: Send Feedback title and field 3 are wrong
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:27:02
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0157  —  PDR-A 17.0.0 - [AIAgent][THA] Reel Creator: 「Order Issues」 tab means sorting problems
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:27:05
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0159  —  PDR-A 17.0.0 - [AIAgent][ESM] Reel Creator: Send Feedback 「1. AI Feature Name」 is in English
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:27:13
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0160  —  PDR-A 17.0.0 - [AIAgent][ARA] Reel Creator: leave dialog 「لا يوجد」 and 「٧ يومًا」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:27:16
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0161  —  PDR-A 17.0.0 - [AIAgent][VIT] Reel Creator: Send Feedback consent line is in English
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:27:20
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0162  —  PDR-A 17.0.0 - [AIAgent][PLK] Reel Creator: leave dialog 「Czy na pewno chcesz opuścić?」 is incomplete
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:27:24
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0163  —  PDR-A 17.0.0 - [AIAgent][TRK] Reel Creator: leave dialog No reads 「Medya yok」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:27:28
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0164  —  PDR-A 17.0.0 - [AIAgent][DAN] Reel Creator: English title case on the failed-task dialog and template names
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:27:31
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0165  —  PDR-A 17.0.0 - [AIAgent][NOR] Reel Creator: English title case on the failed-task dialog and template names
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:27:35
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0166  —  PDR-A 17.0.0 - [AIAgent][UKR] Reel Creator: feature name differs between screens
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:27:38
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0167  —  PDR-A 17.0.0 - [AIAgent][CHS] IAP page: badge 「熱門」 is traditional Chinese
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:29:15
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0168  —  PDR-A 17.0.0 - [AIAgent][DEU] IAP page: subtitle 「Unbegrenze Assets」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:29:20
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0169  —  PDR-A 17.0.0 - [AIAgent][ITA] IAP page: subtitle article and capitals
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:29:25
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0170  —  PDR-A 17.0.0 - [AIAgent][NLD] IAP page: badge 「59% UIT」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:29:29
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0171  —  PDR-A 17.0.0 - [AIAgent][HIN] IAP page: subtitle 「असीमित गुण」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:29:34
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0172  —  PDR-A 17.0.0 - [AIAgent][ESM] IAP page: 「59% DESACTIVADO」 and 「Video Mejorar」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:29:38
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0173  —  PDR-A 17.0.0 - [AIAgent][ARA] IAP page: badge 「59% إيقاف」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:29:43
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0174  —  PDR-A 17.0.0 - [AIAgent][VIT] IAP page: 「59% TẮT」 and three tiles
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:29:47
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0175  —  PDR-A 17.0.0 - [AIAgent][PLK] IAP page: benefit tiles grammar
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:29:51
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0176  —  PDR-A 17.0.0 - [AIAgent][TRK] IAP page: 「59% KAPALI」 and 「Video İyileştir」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:29:56
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0177  —  PDR-A 17.0.0 - [AIAgent][SVE] IAP page: subtitle case and 「Video förbättra」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:30:00
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0178  —  PDR-A 17.0.0 - [AIAgent][DAN] IAP page: tiles 「Ingen Vandmærke」, 「Video forbedring」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:30:05
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0179  —  PDR-A 17.0.0 - [AIAgent][NOR] IAP page: badge 「59% AV」 and 「Video forbedre」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:30:11
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0180  —  PDR-A 17.0.0 - [AIAgent][UKR] IAP page: tiles 「100 Місячні кредити」, 「Покращення Відео」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 5   BugBelong PC-Doc
  Creator    ETHAN_HSU   2026-12-11T09:30:17
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0181  —  PDR-A 17.0.0 - [AIAgent][JPN] IAP page: footer link 「プライバシー ポリシー」 breaks mid-word
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 3   BugBelong RD
  Creator    ETHAN_HSU   2026-12-11T09:30:22
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0182  —  PDR-A 17.0.0 - [AIAgent][DEU] IAP page: footer link 「Nutzungsbedingungen」 breaks mid-word
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 3   BugBelong RD
  Creator    ETHAN_HSU   2026-12-11T09:30:27
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0183  —  PDR-A 17.0.0 - [AIAgent][RUS] IAP page: footer link 「Политика конфиденциальности」 breaks mid-word
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 3   BugBelong RD
  Creator    ETHAN_HSU   2026-12-11T09:30:31
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0185  —  PDR-A 17.0.0 - [AIAgent][NOR] IAP page: footer link 「Personvernerklæring」 breaks mid-word
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612041   fixed in 17.0.0.2612151
  Severity   3   Priority 3   BugBelong RD
  Creator    ETHAN_HSU   2026-12-11T09:30:43
  TR         TR261204-0027
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262612P0191  —  PDR-A 17.0.0 - [AIAgent][UI] Editor: Time reads past the project end (00:07/00:05) after a Reel Creator reel
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612101   fixed in 17.0.0.2612151
  Severity   2   Priority 2   BugBelong RD
  Creator    ETHAN_HSU   2026-12-11T15:25:19
  TR         TR261210-0057
  Reproduce  3/3   previous build: Unknown


==============================================================================
DRA262612P0217  —  PDR-A 17.0.0 - [AIAgent] Reel Creator: Opening the Micro Cinema completion notification drops back to Launcher
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612101   fixed in 17.0.0.2612151
  Severity   2   Priority 2   BugBelong RD
  Creator    ETHAN_HSU   2026-12-15T15:29:39
  TR         TR261210-0057
  Reproduce  2/2   previous build: Unknown


==============================================================================
DRA262612P0218  —  PDR-A 17.0.0 - [AIAgent] Reel Creator: First View of a completed Travel Recap closes during loading
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    17.0.0 / build 2612101   fixed in 17.0.0.2612151
  Severity   2   Priority 2   BugBelong RD
  Creator    ETHAN_HSU   2026-12-15T15:29:44
  TR         TR261210-0057
  Reproduce  2/3   previous build: Unknown


