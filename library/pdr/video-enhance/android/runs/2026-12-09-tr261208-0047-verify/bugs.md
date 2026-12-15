==============================================================================
DRA262610P0385  —  PDR-A 16.8.0 - [AIAgent][UI] AI Mini Drama: Character filter with no match shows a blank grid and no empty-state message
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v16.9
  Version    16.8.0 / build 2610212   fixed in 17.0.0.2612081
  Severity   2   Priority 2   BugBelong RD
  Creator    ETHAN_HSU   2026-10-29T11:36:34
  TR         TR261021-0082
  Reproduce  2/2   previous build: Unknown

--- Comments -----------------------------------------------------------------
  2026-10-29T16:43  JANEWC_LEE: 目前尚未定義無符合篩選時要呈現什麼，請協助定義，謝謝
  2026-11-06T10:17  ALLENCW_CHEN: PM spec update https://www.figma.com/design/44RyrcOcWi2MvhGci9bO5F/AI-Mini-Drama?node-id=5014-26418&t=Ux5depMmkS1uOQgF-4
  2026-11-06T11:44  REMUS_CHIANG: ProposrPostpone to next build
  2026-11-06T11:44  REMUS_CHIANG: Propose to move this bug to: PowerDirector Mobile for Android - (23176)Generic v16.9
  2026-11-09T16:44  SAM_CHANG: Postpone to v16.9
  2026-11-23T14:55  GARY_HSIEH: Resume to RD.
  2026-12-01T17:38  ECYBERLINK: Moved from - Generic v16.8


==============================================================================
DRA262611P0083  —  PDR-A 16.9.0 - [AIAgent][UI] AI Video Enhance: Cancelled task leaves a card of length 「3961:06:40」 with Retry
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    16.9.0 / build 2611091   fixed in 17.0.0.2612081
  Severity   2   Priority 2   BugBelong RD
  Creator    ETHAN_HSU   2026-11-11T09:15:41
  TR         TR261109-0041
  Reproduce  2/2   previous build: Unknown

--- Comments -----------------------------------------------------------------
  2026-11-11T15:41  SAM_CHANG: https://www.figma.com/design/HceGLJVaxnKsv7gXSXzKWh/Video-Enhance?node-id=3293-15910&t=udzzMYmzihsC2Jai-4
  2026-12-01T15:59  ETHAN_HSU: Verify Fail with build (v16.9.0.2611301) on Samsung Galaxy A55 (SM-A5560) / Android 17 (Video Enhance); Sony Xperia 10 III (XQ-BT52) / Android 12 (AI Mini Drama, Export, languages) Result: A task left with Home during upload keeps 「Retry」, not 「View Details」. A task cancelled during upload shows th…
  2026-12-04T18:23  ECYBERLINK: Moved from - Generic v16.9


==============================================================================
DRA262611P0089  —  PDR-A 16.9.0 - [AIAgent] AI Video Enhance: Videos under 1 s and MKV files are not greyed; they open the panel
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    16.9.0 / build 2611091   fixed in 17.0.0.2612081
  Severity   2   Priority 2   BugBelong RD
  Creator    ETHAN_HSU   2026-11-11T12:02:24
  TR         TR261109-0041
  Reproduce  3/3   previous build: Unknown

--- Comments -----------------------------------------------------------------
  2026-11-11T16:29  SAM_CHANG: Per E1, need RD's comment
  2026-11-26T19:34  YUTUNG_LEE: Greying under 1 s makes sense, since the trim minimum is 1 s (P0087) and the same grey-out + toast as P0101 is easy to add. MKV is fine: the API accepts MKV(MP4/FLV/TS/AVI/MOV/WMV/MKV), and the app converts every clip to MP4 before upload anyway, so it doesn't need greying.
  2026-12-01T11:35  SAM_CHANG: SPEC changed https://www.figma.com/design/mppB4GYkuVMVvHrdBeSAAU/AI-Video-Enhance?node-id=405-1108&t=qVAQzHQnkYj84kUt-4
  2026-12-04T18:23  ECYBERLINK: Moved from - Generic v16.9


==============================================================================
DRA262611P0378  —  PDR-A 16.9.0 - [AIAgent][PLK] Image to Video: 「Wygeneruj ponownie」 button label is truncated on the result page
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v16.9
  Version    16.9.0 / build 2611251   fixed in 17.0.0.2612081
  Severity   3   Priority 3   BugBelong RD
  Creator    ETHAN_HSU   2026-11-30T11:53:08
  TR         TR261125-0064
  Reproduce  2/2   previous build: Unknown


==============================================================================
DRA262611P0379  —  PDR-A 16.9.0 - [AIAgent][UKR] Image to Video: 「Перегенерувати」 button label breaks mid-word on the result page
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v16.9
  Version    16.9.0 / build 2611251   fixed in 17.0.0.2612081
  Severity   3   Priority 3   BugBelong RD
  Creator    ETHAN_HSU   2026-11-30T11:53:12
  TR         TR261125-0064
  Reproduce  2/2   previous build: Unknown


==============================================================================
DRA262611P0406  —  PDR-A 16.9.0 - [AIAgent][UI] Cinematic Reel Creator: Template card button reads 「Import a photo」, not 「Import a Photo」
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    16.9.0 / build 2611251   fixed in 17.0.0.2612081
  Severity   3   Priority 3   BugBelong RD
  Creator    ETHAN_HSU   2026-11-30T18:01:29
  TR         TR261125-0064
  Reproduce  1/1   previous build: Unknown

--- Comments -----------------------------------------------------------------
  2026-12-02T16:45  ETHAN_HSU: Verify Fail with build (v16.9.0.2612021) on Samsung Galaxy A55 (SM-A5560) / Android 17 Result: The template card button still reads 「Import a photo」 with a lower-case p on every template. Expected Result: The button reads 「Import a Photo」. Evidence: {16.9.0.2612021_DRA262611P0406_01_import_a_photo_…
  2026-12-04T18:30  ECYBERLINK: Moved from - Generic v16.9


==============================================================================
DRA262611P0426  —  PDR-A 16.9.0 - [AIAgent][UI] Cinematic Reel Creator: Music library grids end 25 pt from the right, not 16 pt
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v16.9
  Version    16.9.0 / build 2611251   fixed in 2612041
  Severity   3   Priority 3   BugBelong RD
  Creator    ETHAN_HSU   2026-11-30T18:02:21
  TR         TR261125-0064
  Reproduce  1/1   previous build: Unknown


==============================================================================
DRA262611P0435  —  PDR-A 16.9.0 - [AIAgent] AI Video Enhance: Recent task opened after 「Enhance」 has no ‹; its ⌂ goes to the Launcher
==============================================================================
  Status     TRCreated
  Product    PowerDirector Mobile for Android  ·  Generic v17.0
  Version    16.9.0 / build 2611301   fixed in 17.0.0.2612081
  Severity   2   Priority 2   BugBelong RD
  Creator    ETHAN_HSU   2026-12-02T08:51:26
  TR         TR261130-0104
  Reproduce  3/3   previous build: Unknown

--- Comments -----------------------------------------------------------------
  2026-12-04T18:30  ECYBERLINK: Moved from - Generic v16.9


