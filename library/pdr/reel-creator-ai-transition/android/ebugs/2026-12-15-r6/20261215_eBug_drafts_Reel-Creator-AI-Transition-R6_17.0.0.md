# Reel Creator AI Transition Android R6 eBug drafts

**Source:** Spec Agent v2 run `library/pdr/reel-creator-ai-transition/android/runs/2026-12-15-r6-full`, 2026-12-15, Samsung Galaxy A53 SM-A5360 / Android 15, Free, English, Stage, 17.0.0.2612101, TR261210-0057. Creator to confirm. Review only.

Functional covers failed actions. S2 is important, S3 moderate. RD owns implementation. ISS IDs identify entries.

## 1. ISS-RCAT6-01 — Memory Quest fails after upload  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-052  ·  **Reproduce:** 1/6  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** Stage only. The first attempt reached ApplyFail after ten uploads. The ledger shows Creative Reel −70 at 12:26 and +70 at 12:27. Five subsequent Memory Quest attempts finished. The log confirms the balance recovery and gives no reason for the first failure. DRA262612P0080 covered immediate refusal before a task was created.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: Memory Quest fails after ten uploads and View Details only offers support
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Open Reel Creator on Stage
3. Tap Memory Quest in Year-End Recap
4. Tap Use
5. Tap Photo
6. Select ten photos
7. Tap Next
8. Tap Generate
9. Wait for processing to finish
10. Tap View Details

Result:
Memory Quest fails after upload and View Details shows only Need Help?
摘要：上傳完成後 Memory Quest 生成失敗，點選 View Details 只顯示求助對話框。
{17.0.0_memory_error.jpg} {17.0.0_memory_log.txt}

Expect Result:
A valid ten-photo selection should produce a playable reel accessible through View.
摘要：選取十張有效照片後應生成影片，可點選 View 播放。

Note:
Device: Samsung SM-A5360 / Android 15
Spec Link: Design, Main Flow board (Generate through View) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261215_eBug_drafts_Reel-Creator-AI-Transition-R6_17.0.0_images/01_ISS-RCAT6-01/`

## 2. ISS-RCAT6-02 — Result closes after a completion notification  ·  Class: Functional  ·  Severity: S2  ·  Owner: RD

**Report step:** TC-071, TC-057  ·  **Reproduce:** 2/2  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** Micro Cinema 02 and 03 both dropped back to Launcher from the push. The second recording shows the toast at 14 seconds. The first manual View of 03 also returned to Recent Task. Reopening View eventually played both reels. Both cost 48 once. The activity detached after the download callback on 02 and the manual attempt on 03. Cause unknown.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: Opening the Micro Cinema completion notification drops back to Launcher
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Allow notifications
3. Open Reel Creator on Stage
4. Tap Micro Cinema
5. Tap Use
6. Select a photo
7. Tap Generate
8. Press Android Home while the task is processing
9. Wait for the completion notification
10. Tap the notification
11. Wait for the result to load

Result:
The result closes during loading and the Launcher shows “An error has occurred”.
摘要：結果頁載入時自動關閉，回到首頁並顯示「An error has occurred」。
{17.0.0_push_error.jpg} {17.0.0_push_log.txt}

Expect Result:
Opening the completion notification should show the playable result.
摘要：點選完成通知後應顯示可播放影片的結果頁。

Note:
Device: Samsung SM-A5360 / Android 15
Spec Link: Design, Alternative & Exception board (background notification opens the result) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261215_eBug_drafts_Reel-Creator-AI-Transition-R6_17.0.0_images/02_ISS-RCAT6-02/`

## 3. ISS-RCAT6-03 — First View can return to Recent Task  ·  Class: Functional  ·  Severity: S2  ·  Owner: RD

**Report step:** TC-057, TC-084, TC-091, TC-094  ·  **Reproduce:** 3/4  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** Travel Recap 01 from AI Magic, 03 from the main photo toolbar and 04 from the overlay toolbar failed on first View. All eventually played. 04 took four attempts. In all three cases the result activity detached before the download callback. Global AI Magic 02 opened successfully after its callback. The URI error also appeared on the successful task, so causality is unknown. The attachment shows 03. TC-057 had a similar manual View failure after a push, outside the Travel Recap sample. ISS-RCAT6-02 covers entering via push.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: First View of a completed Travel Recap closes during loading
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Open a project on Stage
3. Select a main-track photo
4. Tap Reel Creator
5. Scroll to Transitions
6. Tap Travel Recap
7. Tap Use
8. Tap Photo
9. Select three photos
10. Tap Next
11. Tap Generate
12. Wait for the task card to show View
13. Tap View on the task card
14. Wait for playback to become available

Result:
The loading page closes and Recent Task shows “An error has occurred”.
摘要：載入頁面自動關閉，回到最近任務並顯示「An error has occurred」。
{17.0.0_view_error.jpg} {17.0.0_view_log.txt}

Expect Result:
Tapping View should open the result page and allow playback on the first attempt.
摘要：首次點選 View 就應開啟結果頁並能播放影片。

Note:
Device: Samsung SM-A5360 / Android 15
Spec Link: Design, Main Flow board (Recent Task View opens result) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-41324
<Claude Reviewed>
```

**Images:** `20261215_eBug_drafts_Reel-Creator-AI-Transition-R6_17.0.0_images/03_ISS-RCAT6-03/`

## Not raised

| Item | Reason |
|---|---|
| TC-013 | DRA262612P0092, subsequent build verified |
| TC-017 | Q-7, DRA262612P0091. Frames now follow the drag after an initial delay. No lag tolerance specified. |
| TC-018 | Carried DRA262612P0188 |
| TC-031 | Q-20. The mixed picker counts files. The photo-only toast comparison requires a photo-only fixture. |
| TC-034 | Q-11, DRA262612P0089 and DRA262612P0111 |
| TC-043 | Q-14 determined. Update the next table draft for deletion to zero. |
| TC-045 | R-065 allows hidden Aspect Ratio for fixed templates. Check CMS eligibility in next draft. |
| TC-058 | Carried DRA262612P0212 |
| TC-062 | DRA262612P0189 |
| TC-072 | DRA262612P0097, later build verified. Installed share targets vary. |
| TC-075 | Carried DRA262612P0098 |
| TC-076 | DRA262612P0097, later build verified. Installed share targets vary. |
| TC-079 | DRA262612P0099, later build verified |
| TC-080 | DRA262612P0190 |
| TC-081 | R-099 lists CMS fields. Main Flow mockups omit metadata on the picker and result. Clarify next table to compare fields where displayed. |
| TC-082 | DRA262612P0081 |
| TC-089 | Q-21, DRA262612P0088 |
| TC-092 | Q-21, DRA262612P0088 |
| O-1 | knowledge — I-248 |
| O-2 | knowledge — I-249 |
| O-3 | none — Used current label and English prompts, selected Photo explicitly. Generated replay lists retained as evidence. |
| O-4 | knowledge — I-250. Use id tv_view to avoid the non-button title match. |
| O-5 | table — Use 1080×1920 and 1920×1080 inputs as fixtures for TC-056 and TC-057. |
| O-6 | knowledge — I-252. Compare first View with the download callback before attributing a playback failure. |
| O-7 | none — Report control and arrow statuses separately from matched tap proof. |

## Reconciliation against the report

24 failed cases (12 defect and 12 question) including three carried, 19 Blocked, 7 observations, three new drafts. Several cases share a defect.

### Delta

| Change | Running total |
|---|---|
| Failed cases and observations | 31 |
| Excluded TC-013 | 30 |
| Excluded TC-017 | 29 |
| Excluded TC-018 | 28 |
| Excluded TC-031 | 27 |
| Excluded TC-034 | 26 |
| Excluded TC-043 | 25 |
| Excluded TC-045 | 24 |
| Excluded TC-058 | 23 |
| Excluded TC-062 | 22 |
| Excluded TC-072 | 21 |
| Excluded TC-075 | 20 |
| Excluded TC-076 | 19 |
| Excluded TC-079 | 18 |
| Excluded TC-080 | 17 |
| Excluded TC-081 | 16 |
| Excluded TC-082 | 15 |
| Excluded TC-089 | 14 |
| Excluded TC-092 | 13 |
| Recorded O-1 separately | 12 |
| Recorded O-2 separately | 11 |
| Recorded O-3 separately | 10 |
| Recorded O-4 separately | 9 |
| Recorded O-5 separately | 8 |
| Recorded O-6 separately | 7 |
| Recorded O-7 separately | 6 |
| Split TC-057 push and View | 7 |
| Merged TC-057 push with TC-071 | 6 |
| Merged TC-084 first View with TC-057 | 5 |
| Merged TC-091 first View with TC-057 | 4 |
| Merged TC-094 first View with TC-057 | 3 |

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-013 | Fail | defect | DRA262612P0092, subsequent build verified |
| TC-017 | Fail | question | Q-7, DRA262612P0091. Frames now follow the drag after an initial delay. No lag tolerance specified. |
| TC-018 | Fail | defect | Carried DRA262612P0188 |
| TC-031 | Fail | question | Q-20. The mixed picker counts files. The photo-only toast comparison requires a photo-only fixture. |
| TC-034 | Fail | question | Q-11, DRA262612P0089 and DRA262612P0111 |
| TC-043 | Fail | question | Q-14 determined. Update the next table draft for deletion to zero. |
| TC-045 | Fail | question | R-065 allows hidden Aspect Ratio for fixed templates. Check CMS eligibility in next draft. |
| TC-052 | Fail | defect | 1. ISS-RCAT6-01 |
| TC-057 | Fail | defect | 2. ISS-RCAT6-02 and 3. ISS-RCAT6-03 |
| TC-058 | Fail | defect | Carried DRA262612P0212 |
| TC-062 | Fail | question | DRA262612P0189 |
| TC-071 | Fail | defect | 2. ISS-RCAT6-02 |
| TC-072 | Fail | question | DRA262612P0097, later build verified. Installed share targets vary. |
| TC-075 | Fail | defect | Carried DRA262612P0098 |
| TC-076 | Fail | question | DRA262612P0097, later build verified. Installed share targets vary. |
| TC-079 | Fail | question | DRA262612P0099, later build verified |
| TC-080 | Fail | defect | DRA262612P0190 |
| TC-081 | Fail | question | R-099 lists CMS fields. Main Flow mockups omit metadata on the picker and result. Clarify next table to compare fields where displayed. |
| TC-082 | Fail | defect | DRA262612P0081 |
| TC-084 | Fail | defect | 3. ISS-RCAT6-03 |
| TC-089 | Fail | question | Q-21, DRA262612P0088 |
| TC-091 | Fail | defect | 3. ISS-RCAT6-03 |
| TC-092 | Fail | question | Q-21, DRA262612P0088 |
| TC-094 | Fail | defect | 3. ISS-RCAT6-03 |
| O-1 | observation | — | knowledge — I-248 |
| O-2 | observation | — | knowledge — I-249 |
| O-3 | observation | — | none — Used current label and English prompts, selected Photo explicitly. Generated replay lists retained as evidence. |
| O-4 | observation | — | knowledge — I-250. Use id tv_view to avoid the non-button title match. |
| O-5 | observation | — | table — Use 1080×1920 and 1920×1080 inputs as fixtures for TC-056 and TC-057. |
| O-6 | observation | — | knowledge — I-252. Compare first View with the download callback before attributing a playback failure. |
| O-7 | observation | — | none — Report control and arrow statuses separately from matched tap proof. |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1, 2, 3 |

### Filing order

**1**, **2**, **3**. Nothing filed. Await reviewer decisions.
