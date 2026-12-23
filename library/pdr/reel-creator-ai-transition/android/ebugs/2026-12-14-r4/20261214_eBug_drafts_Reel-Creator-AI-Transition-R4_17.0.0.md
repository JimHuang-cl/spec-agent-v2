# Reel Creator — AI Transition (Android) — R4 eBug drafts

**Source:** Spec Agent v2 run `library/pdr/reel-creator-ai-transition/android/runs/2026-12-14-r4-full/` on 2026-12-14, Stage, 17.0.0.2612101, TR261210-0057. Samsung SM-A5560, Android 17.

## 1. ISS-RCAT4-01 — Memory Quest omits the tenth photo  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-058  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** R-058, Design Preview. One complete playback of the TC-052 result was checked. The 10/40 preview includes a color-bar pattern. Playback showed picks 2, 3, 5, 1, 4, 7, 9, 6, 8 and 2 again. The final grid shows nine. No input mapping in the logs. Other generations were not scored for this check.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: Memory Quest repeats one photo and omits another from a ten-photo reel
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Open Reel Creator from the Launcher
3. Tap Memory Quest under Year-End Recap
4. Tap Use
5. Tap Photo
6. Select nine distinct photos
7. Select a color-bar test image as the tenth photo
8. Tap Next
9. Tap Generate
10. Wait for completion
11. Tap View
12. Play the entire reel

Result:
The one-minute reel repeats the lake photo, omits the tenth photo and ends with a nine-photo grid.
摘要：湖景照片重複出現，第十張彩條圖全程未出現，片尾只顯示九張照片。
{17.0.0_r4_preview.jpg} {17.0.0_r4_grid.jpg}

Expect Result:
AI determines the order and uses all ten selected photos.
摘要：素材順序由 AI 決定，所有素材都會用到。

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Preview board (common rules for all three template types) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-42078
<Claude Reviewed>
```

**Images:** `20261214_eBug_drafts_Reel-Creator-AI-Transition-R4_17.0.0_images/01_ISS-RCAT4-01/`

## Reconciliation against the report

108 rows, 77 Pass, 25 Fail, 6 Blocked. Four carried failures received no new draft or dedupe line.

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-058 | Fail | defect | ISS-RCAT4-01 |
| TC-001, TC-082 | Fail (carried) | defect | known DRA262612P0081 |
| TC-013 | Fail | defect | dedupe DRA262612P0137 |
| TC-018 | Fail (carried) | defect | known DRA262612P0188 |
| TC-027, TC-033 | Fail | defect | dedupe DRA262612P0083 (still seen) |
| TC-028, TC-029 | Fail | defect | dedupe DRA262612P0090 |
| TC-034 | Fail | question | dedupe DRA262612P0089 (Q-11) |
| TC-038, TC-045 | Fail | question | not raised (Q-16 determined) |
| TC-043 | Fail | question | not raised (Q-14 determined) |
| TC-047 | Fail | question | not raised (Q-17 determined; DRA262612P0115) |
| TC-052, TC-056 | Fail | defect | dedupe DRA262612P0093 |
| TC-062 | Fail | defect | dedupe DRA262612P0189 |
| TC-072, TC-076 | Fail | defect | dedupe DRA262612P0097 |
| TC-075 | Fail (carried) | defect | known DRA262612P0098 |
| TC-079 | Fail | defect | dedupe DRA262612P0099 |
| TC-080 | Fail | defect | dedupe DRA262612P0190 |
| TC-081 | Fail | question | not raised (Q-3; Q-19 / DRA262612P0087 NAB) |
| TC-089, TC-092 | Fail | question | dedupe DRA262612P0088 (Q-21) |
| O-1, O-3 | observation | — | DRA262612P0081, Launcher changed mid-run while AI Magic retained the old name |
| O-2 | observation | — | Shared-account changes matched separate ledger items |
| TC-088, TC-091, TC-094 | observation | — | DRA262612P0191, editor returned past 00:05 |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1 |
| PM | — |
