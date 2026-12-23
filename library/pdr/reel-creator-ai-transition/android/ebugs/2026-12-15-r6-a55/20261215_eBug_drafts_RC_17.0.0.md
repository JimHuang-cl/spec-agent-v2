# Android Reel Creator AI Transition · A55 R6 review

**Source:** Spec Agent v2 run `library/pdr/reel-creator-ai-transition/android/runs/2026-12-15-r6-full/`, 2026-12-15, Stage, Samsung SM-A5560, Android 17, 17.0.0.2612101, TR261210-0057.

Draft only. Confirm Creator before filing. UI covers visible text. S3 is moderate. PM confirms the proposed wording.

## 1. ISS-RCAT6A-01 — Blank Reel Creator thumbnails in My Artwork  ·  Class: UI  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-085  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** Two grey Recent tiles line up with the two gaps in Reel Creator between the street and +7. The thumbnails appeared inside Recent Task. The gaps persisted after viewing a result and returning. The two missing images correspond to Micro Cinema 04 and 03. Both used temporary copies hidden after TC-056 and TC-057. Glide logged ENOENT for both paths at 20:39:11. Recent Task provides a working fallback reference. The design does not specify moved inputs.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][UI] My Artwork: two Reel Creator thumbnails are blank although Recent Task shows both
```

**Description:**

```
Repro Steps:
1. Launch the APP on Stage with ten finished reels and the source copies for Micro Cinema 04 and 03 moved out of Gallery
2. Tap AI Magic
3. Tap My Artwork
4. Check the Reel Creator row
5. Tap the blank middle area
6. Compare the thumbnails in Recent Task
7. Tap Back
8. Check the result

Result:
Two Reel Creator thumbnails stay blank in My Artwork even though Recent Task shows both pictures.
摘要：我的作品中有兩張縮圖空白，但最近任務可正常顯示兩張圖片。
{17.0.0_blank.jpg} {17.0.0_recent.jpg} {17.0.0_blank_log.txt}

Expect Result:
Show a thumbnail for each visible Reel Creator task in My Artwork.
摘要：我的作品應顯示每個可見任務的縮圖。
Spec string: 「Reel Creator 一排縮圖」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Design, Entry Points board (My Artwork thumbnail row) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-37789
<GPT Reviewed>
```

**Images:** `20261215_eBug_drafts_RC_17.0.0_images/01_ISS-RCAT6A-01/`

## 2. ISS-RCAT6A-02 — Daily credit message exposes a placeholder  ·  Class: UI  ·  Severity: S3  ·  Owner: PM

**Report step:** O-2 (TC-008)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** First My Credits visit after reset and offline launch on Free. The page showed 184 total credits and Claimed after dismissal. Neither value determines the daily allowance. Design shows the credit page but does not specify this popup. PM to confirm fallback copy. No charge attempted.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][UI] My Credits: daily credit popup shows “-- free credits are available daily”
```

**Description:**

```
Repro Steps:
1. Launch the APP on Stage with a fresh Free account session
2. Turn off Wi-Fi on a phone without mobile data
3. Relaunch the APP
4. Open Reel Creator
5. Restore Wi-Fi
6. Relaunch the APP
7. Open Reel Creator
8. Tap the credit balance
9. Check the result

Result:
The popup shows “-- free credits are available daily. Remember to check back tomorrow!”
摘要：每日免費點數提示顯示「--」，沒有顯示可領取的點數。
{17.0.0_daily.jpg}

Expect Result:
Proposal: omit the amount until the daily allowance is available (PM to confirm).
摘要：建議：取得每日額度前先省略數量（請 PM 確認）。
[AI Recommendation]
Free credits are available daily. Remember to check back tomorrow!

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Design, Alternative & Exception board (My Credits page, no spec describes this popup) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278
Basis: In-product — My Credits: “Complimentary daily credits” omits the amount (Alternative & Exception, creditsB8.png)
<GPT Reviewed>
```

**Images:** `20261215_eBug_drafts_RC_17.0.0_images/02_ISS-RCAT6A-02/`

# Not raised

| Item | Reason |
|---|---|
| TC-017 | Q-7. Initial 399 ms delay with later catch-up, no sustained freeze and no specified threshold. |
| TC-018 | DRA262612P0188 · last run in 2026-12-11-r2-full |
| TC-027 | Fixed-count substitute only. Zero panel verified on a newer build. |
| TC-028 | Existing Android ticket in dedupe.txt |
| TC-029 | Existing Android ticket in dedupe.txt |
| TC-033 | Same fixture limit as TC-027. |
| TC-034 | Existing Android ticket in dedupe.txt |
| TC-038 | Q-16 determined. No settings in the Design state with neither option. |
| TC-043 | Q-14 determined. Last removal allowed, Generate disabled. |
| TC-045 | Q-16 determined. Single-photo template has no settings. |
| TC-047 | Existing Android ticket in dedupe.txt |
| TC-058 | DRA262612P0212 · last run in 2026-12-15-recheck-tc058 |
| TC-062 | Existing Android ticket in dedupe.txt |
| TC-072 | Existing Android ticket in dedupe.txt |
| TC-075 | DRA262612P0098 · last run in 2026-12-11-r2-full |
| TC-076 | Existing Android ticket in dedupe.txt |
| TC-079 | Existing Android ticket in dedupe.txt |
| TC-080 | Existing Android ticket in dedupe.txt |
| TC-081 | Q-19 ruling and minimum disclosure match. Picker and result mockups omit names. |
| TC-082 | Existing Android ticket in dedupe.txt |
| TC-088 | Existing Android ticket in dedupe.txt |
| TC-089 | Existing Android ticket in dedupe.txt |
| TC-091 | Existing Android ticket in dedupe.txt |
| TC-092 | Existing Android ticket in dedupe.txt |
| TC-094 | Existing Android ticket in dedupe.txt |
| O-1 | Replay recovered by hand. |
| O-3 | KF-010 correction in I-259. |
| O-4 | Variable Stage price. No gated charge. |
| O-5 | Android tap proof unavailable. Coverage counts by case only. |

## Reconciliation against the report

26 failed cases (9 question, 17 defect), 5 blocked cases and 5 observations. Two findings for review.

### Delta

| Decision | Remaining |
|---|---|
| Failed cases and observations | 31 |
| Exclude TC-017 | 30 |
| Exclude TC-018 | 29 |
| Exclude TC-027 | 28 |
| Exclude TC-028 | 27 |
| Exclude TC-029 | 26 |
| Exclude TC-033 | 25 |
| Exclude TC-034 | 24 |
| Exclude TC-038 | 23 |
| Exclude TC-043 | 22 |
| Exclude TC-045 | 21 |
| Exclude TC-047 | 20 |
| Exclude TC-058 | 19 |
| Exclude TC-062 | 18 |
| Exclude TC-072 | 17 |
| Exclude TC-075 | 16 |
| Exclude TC-076 | 15 |
| Exclude TC-079 | 14 |
| Exclude TC-080 | 13 |
| Exclude TC-081 | 12 |
| Exclude TC-082 | 11 |
| Exclude TC-088 | 10 |
| Exclude TC-089 | 9 |
| Exclude TC-091 | 8 |
| Exclude TC-092 | 7 |
| Exclude TC-094 | 6 |
| Exclude O-1 | 5 |
| Exclude O-3 | 4 |
| Exclude O-4 | 3 |
| Exclude O-5 | 2 |

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-017 | Fail | question | Q-7. Initial 399 ms delay with later catch-up, no sustained freeze and no specified threshold. |
| TC-018 | Fail | defect | DRA262612P0188 · last run in 2026-12-11-r2-full |
| TC-027 | Fail | defect | Fixed-count substitute only. Zero panel verified on a newer build. |
| TC-028 | Fail | defect | Existing Android ticket in dedupe.txt |
| TC-029 | Fail | defect | Existing Android ticket in dedupe.txt |
| TC-033 | Fail | defect | Same fixture limit as TC-027. |
| TC-034 | Fail | question | Existing Android ticket in dedupe.txt |
| TC-038 | Fail | question | Q-16 determined. No settings in the Design state with neither option. |
| TC-043 | Fail | question | Q-14 determined. Last removal allowed, Generate disabled. |
| TC-045 | Fail | question | Q-16 determined. Single-photo template has no settings. |
| TC-047 | Fail | question | Existing Android ticket in dedupe.txt |
| TC-058 | Fail | defect | DRA262612P0212 · last run in 2026-12-15-recheck-tc058 |
| TC-062 | Fail | defect | Existing Android ticket in dedupe.txt |
| TC-072 | Fail | defect | Existing Android ticket in dedupe.txt |
| TC-075 | Fail | defect | DRA262612P0098 · last run in 2026-12-11-r2-full |
| TC-076 | Fail | defect | Existing Android ticket in dedupe.txt |
| TC-079 | Fail | defect | Existing Android ticket in dedupe.txt |
| TC-080 | Fail | defect | Existing Android ticket in dedupe.txt |
| TC-081 | Fail | question | Q-19 ruling and minimum disclosure match. Picker and result mockups omit names. |
| TC-082 | Fail | defect | Existing Android ticket in dedupe.txt |
| TC-085 | Fail | defect | 1. ISS-RCAT6A-01 |
| TC-088 | Fail | defect | Existing Android ticket in dedupe.txt |
| TC-089 | Fail | question | Existing Android ticket in dedupe.txt |
| TC-091 | Fail | defect | Existing Android ticket in dedupe.txt |
| TC-092 | Fail | question | Existing Android ticket in dedupe.txt |
| TC-094 | Fail | defect | Existing Android ticket in dedupe.txt |
| O-1 | Observation | tooling | Replay recovered by hand. |
| O-2 | Observation | finding | 2. ISS-RCAT6A-02 |
| O-3 | Observation | knowledge | KF-010 correction in I-259. |
| O-4 | Observation | environment | Variable Stage price. No gated charge. |
| O-5 | Observation | tooling | Android tap proof unavailable. Coverage counts by case only. |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1 |
| PM | 2 |

### Filing order

**1**, **2** only after reviewer approval. Nothing filed.
