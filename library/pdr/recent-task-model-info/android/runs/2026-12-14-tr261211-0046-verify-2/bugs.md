
######## DRA262610P0388 | library/pdr/ai-mini-drama/android/ebugs/2026-10-28-a4
[AIAgent] AI Mini Drama: Failed scene images in a chat update show no 「!」 and keep their 6 credits
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap AI Mini Drama on the Launcher
3. Tap History
4. Tap a drama with a finished storyboard
5. Type 「Make Scene 2 and Scene 4 heavy rain」
6. Tap Send
7. Tap Generate on the update card
8. Turn Wi-Fi off while the images are updating
9. Wait 1 minute
10. Turn Wi-Fi on
11. Read Iris's reply in the chat
12. Tap Scene 2 on the Storyboard Result card
13. Tap ✕
14. Read the balance on the credit pill
15. Tap the credit pill
16. Tap Details
17. Check the result

Result:
Both main scene images fail (log) while Location images update; chat claims success, no 「!」 or Edit; 6 credits kept.
摘要：地點圖已更新但兩張場景主圖失敗；聊天宣稱成功、無「!」與訊息，6 點未退。
{16.8.0_amda55_success_claim.jpg} {16.8.0_amda55_no_message.jpg} {16.8.0_amda55_old_image.jpg} {16.8.0_amda55_log.txt}

Expect Result:
Failed images show 「!」 and 「…image couldn't be updated. Your credits have been refunded…」 with Edit; 6 refunded.
摘要：失敗圖片應標示「!」並顯示退款訊息與 Edit，6 點應退回。

Note:
Device: Sony Xperia 10 III (XQ-BT52) / Android 12
Spec Link: AI Mini Drama PM spec (AI Mini Drama - PM Spec 20261021.pdf), Update board 3 board J5 - https://www.figma.com/design/44RyrcOcWi2MvhGci9bO5F/AI-Mini-Drama?node-id=2016-2
<Claude Reviewed>
```

**Images:** `20261028_eBug_drafts_AI-Mini-Drama-A4_16.8.0_images/09_ISS-AMDA-55/`

---


######## DRA262610P0415 | library/pdr/ai-mini-drama/android/ebugs/2026-10-30-a7
[AIAgent] AI Mini Drama: Failed storyboard images claim a refund, but the 15 credits never return
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap AI Mini Drama on the Launcher
3. Tap History
4. Tap a drama at 「Ready to create the storyboard?」
5. Read the balance on the credit pill
6. Tap Generate on the Create storyboard card
7. Turn Wi-Fi off while the scene images are being created
8. Wait 30 seconds
9. Turn Wi-Fi on
10. Wait for the storyboard to finish
11. Tap a failed scene on the Storyboard Result card
12. Tap ✕
13. Wait 30 minutes
14. Tap the credit pill
15. Tap Details
16. Check the result

Result:
5 scene images fail after a charge of 3 each; each says credits were refunded, but none come back after 35 min.
摘要：5 張場景圖扣點後失敗並顯示已退款，35 分鐘後仍未退回 15 點。
{16.8.0_amda60_failed_scene_refunded.jpg} {16.8.0_amda60_details_2023_no_return.jpg} {16.8.0_amda60_details_2040_no_return.jpg} {16.8.0_amda60_log.txt}

Expect Result:
Each failed image's 3 credits are returned and Credit Details shows 「Generation failed, credits returned」.
摘要：每張失敗圖片退回 3 點，Credit Details 顯示退款紀錄。

Note:
Device: Sony Xperia 10 III (XQ-BT52) / Android 12
Spec Link: AI Mini Drama PM spec (AI Mini Drama - PM Spec 20261021.pdf), Update board 6 (Error) board - https://www.figma.com/design/44RyrcOcWi2MvhGci9bO5F/AI-Mini-Drama?node-id=2016-2
Spec Link: AI Mini Drama Design spec, Storyboard board - https://www.figma.com/design/dZk5HLzZTdcZwWwvN9aZfZ/AI-Mini-Drama?node-id=116-7873
Related: DRA262610P0308 (5 of 6 storyboard images fail, only 2 refunds)
<Claude Reviewed>
```

**Images:** `20261030_eBug_drafts_AI-Mini-Drama-A7_16.8.0_images/01_ISS-AMDA-60/`

---


######## DRA262611P0080 | library/pdr/video-enhance/android/ebugs/2026-11-10-r1
[AIAgent] AI Video Enhance: Completion banner's View opens a black Result page that never loads or plays
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Video Enhance」 on the Launcher
3. Tap a 3 s video in Add Media
4. Tap 「Enhance」
5. Tap ⌂ on Recent task
6. Wait on the Launcher for the completion banner
7. Tap 「View」 on the banner
8. Tap play
9. Check the result

Result:
The Result page stays black with a spinner, no time and no tab selected for over 75 s; play and 「Original」 do nothing.
摘要：從完成通知點 View 進入結果頁一直黑畫面轉圈，無法播放。
{16.9.0_vea10_black_result.jpg} {16.9.0_vea10_play_nothing.jpg} {16.9.0_vea10_same_task_from_recent.jpg} {16.9.0_vea10_log.txt}

Expect Result:
The Result of that task opens and its video plays.
摘要：應開啟該任務結果並可正常播放。

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
Spec Link: AI Video Enhance Design spec (Video Enhance, section AI Video Enhance_26.09_v2), Alternative & Exception board (arrow 3293-15875: banner View → Result) - https://www.figma.com/design/HceGLJVaxnKsv7gXSXzKWh/Video-Enhance?node-id=3293-15875
Spec Link: AI Video Enhance Design spec (Video Enhance, section AI Video Enhance_26.09_v2), Main Flow (Free user → IAP) board (result) - https://www.figma.com/design/HceGLJVaxnKsv7gXSXzKWh/Video-Enhance?node-id=3293-13054
<Claude Reviewed>
```

**Images:** `20261110_eBug_drafts_Video-Enhance-R1_16.9.0_images/10_ISS-VEA-10/`

---


######## DRA262612P0090 | library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-07-r1
[AIAgent][UI] Reel Creator: Add Media panel reads 「N clips selected」, not 「Select … photos (n/max)」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Swipe the 「Transitions」 row to 「Snap & Sway」
4. Tap 「Snap & Sway」
5. Tap 「Use」
6. Tap one photo
7. Tap five more photos

Result:
The panel reads 「1 clip selected」 … 「6 clips selected」: photos are called clips, with no (n/max) counter.
摘要：面板顯示「N clips selected」，把相片稱為 clip，且沒有 (n/max) 計數。
{17.0.0_rcat01_one_clip_selected.jpg} {17.0.0_rcat01_six_clips_selected.jpg}

Expect Result:
The panel reads 「Select … photos (n/max)」 and counts each pick, e.g. 「Select 6 photos (1/6)」 … 「(6/6)」.
摘要：面板應顯示「Select … photos (n/max)」並即時計數。
Spec string: 「Select 2–10 photos (0/10)」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Add Media board (2-10 Photos · 0/10 panel) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1425-37201
<Claude Reviewed>
```

**Images:** `20261207_eBug_drafts_Reel-Creator-AI-Transition-R1_17.0.0_images/01_ISS-RCAT-01/`

---


######## DRA262612P0092 | library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-07-r1
[AIAgent][UI] Reel Creator: Template preview flashes a black page before the cover picture
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Tap the first card of 「Trending」 (Paper Play)

Result:
For about 0.2-0.3 s the preview area is black with only the info row, before the cover picture appears.
摘要：開啟範本預覽時，封面出現前約 0.2-0.3 秒畫面全黑，只有下方資訊列。
{17.0.0_rcat03_black_frame_before_cover.jpg}

Expect Result:
The cover picture shows at once and stays until the example video has loaded.
摘要：應立即顯示封面圖，直到範例影片載入完成。

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Template Preview board (播放中: cover until the video loads) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1424-36606
<Claude Reviewed>
```

**Images:** `20261207_eBug_drafts_Reel-Creator-AI-Transition-R1_17.0.0_images/03_ISS-RCAT-03/`

---


######## DRA262612P0093 | library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-07-r1
[AIAgent][UI] Reel Creator: New task card shows 「Retry」 for about 1 s before 「Processing…」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Swipe the 「Cinematic」 row to 「Micro Cinema」
4. Tap 「Micro Cinema」
5. Tap 「Use」
6. Tap one photo
7. Tap 「Next」
8. Tap 「Generate」
9. Watch the new card in Recent Task

Result:
The new card shows a 「Retry」 button for about 0.5-1 s before it changes to 「Processing…」; no error happened.
摘要：新任務卡片先顯示「Retry」約 0.5-1 秒才變成「Processing…」，期間沒有錯誤。
{17.0.0_rcat04_new_card_retry.jpg}
{17.0.0_rcat04_new_card_retry_log.txt}

Expect Result:
Recent Task opens with the new task already 「Processing...」; 「Retry」 shows only after a network error.
摘要：Recent Task 應直接顯示新任務「Processing...」；只有網路錯誤時才顯示「Retry」。
Spec string: 「Generate 後直接進這頁，不跳 toast」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Main Flow board (Recent Task · Processing) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261207_eBug_drafts_Reel-Creator-AI-Transition-R1_17.0.0_images/04_ISS-RCAT-04/`

---


######## DRA262612P0094 | library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-07-r1
[AIAgent] Reel Creator: Task card stays at 「7 minutes left…」 and half progress for 9.5 min
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Swipe the 「Cinematic」 row to 「Micro Cinema」
4. Tap 「Micro Cinema」
5. Tap 「Use」
6. Tap one photo
7. Tap 「Next」
8. Tap 「Generate」
9. Wait on Recent Task until the card shows 「View」

Result:
The card stayed at 「7 minutes left…」 with the bar at half from 09:27 to 09:36 (9.5 min), then turned to 「View」 at 09:37.
摘要：卡片停在「7 minutes left…」與一半進度約 9.5 分鐘，09:37 才變成 View。
{17.0.0_rcat05_countdown_stuck.jpg}
{17.0.0_rcat05_countdown_stuck_log.txt}

Expect Result:
The time left and the progress bar keep moving until 「Downloading...」 and 「View」.
摘要：剩餘時間與進度條應持續更新，直到「Downloading...」與「View」。

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Main Flow board (Recent Task · Processing / 完成) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261207_eBug_drafts_Reel-Creator-AI-Transition-R1_17.0.0_images/05_ISS-RCAT-05/`

---


######## DRA262612P0097 | library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-07-r1
[AIAgent][UI] Reel Creator: Result page 「Share to」 lacks 「IG Reels」 and 「Instagram」
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Tap the history icon at the top right
4. Tap 「View」 on a finished task
5. Look at 「Share to」

Result:
「Share to」 shows YouTube, TikTok, Facebook and More; there is no 「IG Reels」 or 「Instagram」.
摘要：「Share to」沒有 IG Reels 與 Instagram。
{17.0.0_rcat08_share_to_targets.jpg}

Expect Result:
「Share to」 shows 「Shorts」, 「Youtube」, 「TikTok」, 「IG Reels」 and 「Instagram」.
摘要：「Share to」應有 Shorts、Youtube、TikTok、IG Reels、Instagram。

Note:
Device: Samsung SM-A5560 / Android 17
Related: DRA262611P0422 (Shorts missing)
Spec Link: Reel Creator Design spec, Main Flow board (Share to ＋ Quick actions) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261207_eBug_drafts_Reel-Creator-AI-Transition-R1_17.0.0_images/08_ISS-RCAT-08/`

---


######## DRA262612P0099 | library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-07-r1
[AIAgent] Reel Creator: Send Feedback from the result page attaches no result screenshot
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Tap the history icon at the top right
4. Tap 「View」 on a finished task
5. Tap the feedback icon at the top right
6. Look at 「Attach Screenshots (Images)」

Result:
No screenshot is attached: 「0 MB of 5 MB used」 with only the empty ＋ tile.
摘要：沒有自動附上截圖，只顯示「0 MB of 5 MB used」與空白的 ＋。
{17.0.0_rcat10_no_screenshot_attached.jpg}

Expect Result:
Send Feedback opens on 「AI Issues」 with a screenshot of the result already attached.
摘要：Send Feedback 應自動附上成品截圖。
Spec string: 「自動附上成品截圖」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Alternative & Exception board (Send Feedback) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261207_eBug_drafts_Reel-Creator-AI-Transition-R1_17.0.0_images/10_ISS-RCAT-10/`

---

