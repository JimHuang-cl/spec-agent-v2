# Reel Creator — AI Transition (Android) — R5 eBug drafts

**Source:** Spec Agent v2 run `library/pdr/reel-creator-ai-transition/android/runs/2026-12-15-r5-full/` on 2026-12-15, Stage, 17.0.0.2612101, TR261210-0057. Samsung SM-A5560, Android 17, Pro.

Review only: nothing is filed. Functional covers broken behaviour; S3 is moderate. RD owns the implementation.

## 1. ISS-RCAT5-01 — Generate waits about 10 s on the preview page before Recent Task opens  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-052  ·  **Reproduce:** 2/5  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** R-072 (Design Main Flow 「Generate 後直接進這頁，不跳 toast」「取代原本 loading 頁」). Memory Quest (Year-End Recap, 「Photos & Videos」, ten photos): after 「Generate」 the preview page stayed 10.7 s (12:20:00.5 → 12:20:11.2, recordings/c52open.mp4) and 10.1 s (TC-054's first try, 12:43:34.5 → 12:43:44.6, ping ~30 ms) with 「Generate ◆70」 greyed and a spinner on one photo cell; TC-054's retry and TC-080 #3 opened Recent Task in 2–3 s. Micro Cinema (one photo, TC-056) also stayed ~12 s while it created the session and uploaded (Create session / Upload to S3 13:19:22–28). The task cache shows the task created only when Recent Task opens (12:20:11), so the upload runs on the preview page. Not the network: ping was ~30 ms on the second case. No existing ticket covers it (DRA262612P0095, now Close, was about leaving Recent Task during upload).

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: Generate waits about 10 s on the preview page before Recent Task opens
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Open Reel Creator from the Launcher
3. Tap Memory Quest under Year-End Recap
4. Tap Use
5. Tap Photo
6. Select ten photos
7. Tap Next
8. Tap Generate

Result:
The preview page waits about 10 seconds, Generate greyed, before Recent Task opens (2 of 5 tries).
摘要：點 Generate 後預覽頁停留約 10 秒（Generate 變灰、一張照片上轉圈）才進入 Recent Task。
{17.0.0_r5_generate.jpg} {17.0.0_r5_waiting.jpg}

Expect Result:
Generate opens Recent Task at once with the new task Processing, with no toast and no loading page.
摘要：點 Generate 後直接進入 Recent Task，不出現等待或 loading 頁。

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Main Flow board (Generate opens Recent Task directly) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261215_eBug_drafts_Reel-Creator-AI-Transition-R5_17.0.0_images/01_ISS-RCAT5-01/`

## 2. ISS-RCAT5-02 — View on the completion notice drops Reel Creator's back stack  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-084  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** R-085 (Design Alternative & Exception 「App 在前景：In-app notify」「點 View → 結果頁」), O-7. Entered from AI Magic › AI Creation card › Travel Recap (three photos) › Generate 14:22:05; the in-app 「Good news!」 notice came at 14:26:04 while Recent Task was in front; its 「View」 opened the result page; ‹ returned to Recent Task, and Recent Task's ‹ (btnBack) went straight to the Launcher's Home tab. With the notice closed and the card's 「View」 tapped instead (Travel Recap 03, 04, 05, 06: TC-084, TC-088, TC-091, TC-094), ‹ always walked back result › Recent Task › preview page › Add Media › template preview › Reel Creator Home › the entry (AI Magic tab or the editor). Seen once; the run took the card route afterwards to keep the rows' own path. Not the same as R6's ISS-RCAT6-02 (unfiled draft: a background push that closes the result with 「An error has occurred」).

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: After View on the done notice, Back from Recent Task exits to the Launcher
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap AI Magic
3. Tap Cinematic Reel Creator under AI Creation
4. Tap Travel Recap under Transitions
5. Tap Use
6. Select three photos
7. Tap Generate
8. Wait on Recent Task for the completion notice
9. Tap View on the notice
10. Tap Back on the result page
11. Tap Back on Recent Task

Result:
Back from Recent Task exits to the Launcher Home tab, skipping the preview page, Reel Creator Home and AI Magic.
摘要：點通知 View 後，在 Recent Task 按返回直接回到首頁，跳過預覽頁與 AI Magic。
{17.0.0_r5_notice.jpg} {17.0.0_r5_launcher.jpg}

Expect Result:
Back steps through Recent Task, the preview page and Reel Creator Home to AI Magic, as after the card's View.
摘要：返回路徑應與點卡片 View 相同，逐頁回到 AI Magic。

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Alternative & Exception board (in-app completion notice, View opens the result) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
<Claude Reviewed>
```

**Images:** `20261215_eBug_drafts_Reel-Creator-AI-Transition-R5_17.0.0_images/02_ISS-RCAT5-02/`

## Reconciliation against the report

108 rows: 78 Pass, 24 Fail, 6 Blocked. Three carried failures (TC-018, TC-058, TC-075) were not run and get no draft or dedupe line; TC-001 and TC-082 ran again (carry cleared).

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-052 | Fail | defect | ISS-RCAT5-01 |
| O-7 (TC-084) | observation | finding | ISS-RCAT5-02 |
| TC-018 | Fail (carried) | defect | known DRA262612P0188 |
| TC-058 | Fail (carried) | defect | known DRA262612P0212 |
| TC-075 | Fail (carried) | defect | known DRA262612P0098 |
| TC-013 | Fail | defect | dedupe DRA262612P0137 |
| TC-027, TC-033 | Fail | defect | dedupe DRA262612P0083 (no panel / counter / Next at 0 picks) |
| TC-028, TC-029 | Fail | defect | dedupe DRA262612P0090 (panel wording, counter) |
| TC-034 | Fail | question | dedupe DRA262612P0089 / DRA262612P0111 (Q-11) |
| TC-038, TC-045 | Fail | question | not raised (Q-16 determined) |
| TC-043 | Fail | question | not raised (Q-14 determined) |
| TC-047 | Fail | question | dedupe DRA262612P0115 (Q-17) |
| TC-056 | Fail | defect | dedupe DRA262612P0093 (「Retry」 before 「Processing…」); the 1:1 output is not raised: R6's TC-056 on the same build gave 1080 × 1920 from a portrait photo, so a template without an Aspect Ratio row follows the source photo's shape (R-071 「default ratio」 unstated); knowledge inbox |
| TC-062 | Fail | defect | dedupe DRA262612P0189 |
| TC-072, TC-076 | Fail | defect | dedupe DRA262612P0097 |
| TC-079 | Fail | defect | dedupe DRA262612P0099 |
| TC-080 | Fail | defect | dedupe DRA262612P0190 |
| TC-081 | Fail | question | not raised (Q-19 / DRA262612P0087 NAB) |
| TC-082 | Fail | defect | dedupe DRA262612P0081 (AI Magic card still 「Cinematic Reel Creator」) |
| TC-089, TC-092 | Fail | question | dedupe DRA262612P0088 (Q-21) |
| TC-088, TC-091, TC-094 | Pass | — | editor time 00:09/00:05 after the round trip: dedupe DRA262612P0191 |
| O-1 | observation | knowledge | Launcher tile now 「Reel Creator」 with NEW: knowledge inbox (contradicts KP-012 / KP-184) |
| O-2 | observation | environment | shared-account spend; none |
| O-3 | observation | tooling | scrollto in an open dropdown; none (rule noted) |
| O-4 | observation | environment | slow CL-WiFi 12:27–12:31; none |
| O-5 | observation | tooling | replay flow R5-c-02 cannot play from the result page; none |
| O-6 | observation | finding | same finding as R6's draft ISS-RCAT6-01 (Memory Quest ApplyFail, View Details shows only 「Need Help?」), drafted there on the A53; not drafted twice |
| O-8 | observation | knowledge | 「Retry」 flash after Generate: knowledge inbox (DRA262612P0093) |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1, 2 |
| PM | — |
