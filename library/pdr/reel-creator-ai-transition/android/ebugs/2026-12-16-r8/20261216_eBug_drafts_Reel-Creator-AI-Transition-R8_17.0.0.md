# Reel Creator AI Transition · Android R8 · My Artwork

**Source:** Spec Agent v2 run `library/pdr/reel-creator-ai-transition/android/runs/2026-12-16-r8-full/`, 2026-12-16, Stage, Samsung Galaxy A55 (SM-A5560), Android 17, PowerDirector 17.0.0.2612101, TR261210-0057. Confirm Creator before filing.

One UI finding for RD, S3 because the task remains accessible. Review only. This updates the evidence for unfiled ISS-RCAT6A-01. File at most one of the two.

## 1. ISS-RCAT8-01 — Missing thumbnails after moving source photos  ·  Class: UI  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-085  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** R8 confirms unfiled ISS-RCAT6A-01. Micro Cinema 05 and 04 still had thumbnails inside Recent Task. Both gaps in My Artwork filled after restoring the album and reopening the tab. Glide logged missing source files. Design shows a thumbnail row but leaves fallback behavior unspecified.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][UI] My Artwork: moving the original photos leaves two Reel Creator thumbnails blank
```

**Description:**

```
Repro Steps:
1. Launch the APP on Stage with two finished Micro Cinema reels whose source photos have been moved
2. Complete a Travel Recap reel
3. Tap AI Magic
4. Tap My Artwork
5. Tap the gap after the first Reel Creator thumbnail
6. Check the thumbnails in Recent Task
7. Tap Back
8. Check the Reel Creator row
9. Tap the Pro tab
10. Restore the source photos to their original paths
11. Tap AI Magic
12. Tap My Artwork
13. Check the result

Result:
Two thumbnails stay blank until the source photos return, although Recent Task shows both throughout.
摘要：移走原始照片後，兩張縮圖會持續空白，直到還原照片才恢復。最近任務仍可顯示兩張縮圖。
{17.0.0_blank.jpg} {17.0.0_recent.jpg} {17.0.0_restored.jpg} {17.0.0_blank_log.txt}

Expect Result:
Show a thumbnail for each visible Reel Creator task even when the source photo has moved.
摘要：移走原始照片後，我的作品仍應顯示每個可見任務的縮圖。
Spec string: 「Reel Creator 一排縮圖」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Design, Entry Points board (My Artwork thumbnail row) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-37789
<GPT Reviewed>
```

**Images:** `20261216_eBug_drafts_Reel-Creator-AI-Transition-R8_17.0.0_images/01_ISS-RCAT8-01/`

## Not raised

| Item | Reason |
|---|---|
| TC-013 | DRA262612P0092 |
| TC-017 | Q-7 brief drag lag (215 ms), no sustained freeze. Threshold unspecified. |
| TC-018 | Carried, not run. DRA262612P0188 · last run in 2026-12-11-r2-full |
| TC-027 | DRA262612P0083 |
| TC-028 | DRA262612P0090 |
| TC-029 | DRA262612P0090 |
| TC-033 | DRA262612P0083 |
| TC-034 | DRA262612P0089, DRA262612P0111 |
| TC-038 | Q-16 determined, no settings card. |
| TC-043 | Q-14 determined, last photo can be deleted. |
| TC-045 | Q-16 determined, no settings card. |
| TC-047 | DRA262612P0115 |
| TC-054 | DRA262612P0216 |
| TC-058 | Carried, not run. DRA262612P0212 · last run in 2026-12-15-recheck-tc058 |
| TC-062 | DRA262612P0189 |
| TC-071 | DRA262612P0217 |
| TC-075 | Carried, not run. DRA262612P0098 · last run in 2026-12-11-r2-full |
| TC-079 | DRA262612P0099 |
| TC-080 | DRA262612P0190 |
| TC-081 | Q-3 names are not required on these screens. Q-19 minimum determined by template. |
| TC-082 | DRA262612P0081 |
| TC-088 | DRA262612P0191 |
| TC-089 | DRA262612P0088 |
| TC-091 | DRA262612P0191 |
| TC-092 | DRA262612P0088 |
| TC-094 | DRA262612P0191 |
| O-1 | none — Account state only. No paid action or Pro-only check in R8-a. |
| O-2 | none — Transient, recovered using same Google login. |
| O-3 | ticket — DRA262612P0093 verified on newer 2612111. |
| O-4 | none — Unrelated shared account movements, reconciled from timed ledger rows. |
| O-5 | ticket — DRA262612P0216 Assigned on 2612101. |
| O-6 | ticket — DRA262612P0093 verified on newer 2612111. |
| O-7 | fixed — Scoped local replay through screenshot 5 only. Original replay preserved. |
| O-8 | none — Shared activity, matched separately from this run. |
| O-9 | none — Known notification overlay, repeated with no banner. |
| O-10 | ticket — DRA262612P0093, older build than the verified fix. |

## Reconciliation against the report

27 failed cases (19 defect, 8 question, including 3 carried), 7 blocked cases (test-data) and 10 observations. One entry.

### Delta

| Decision | Remaining |
|---|---|
| Failed cases and observations | 37 |
| Carried forward, not run (3) | 34 |
| Existing tickets (18) | 16 |
| Determined or threshold unspecified (5) | 11 |
| Observations with outcomes (10) | 1 |

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-013 | Fail | defect | DRA262612P0092 |
| TC-017 | Fail | question | Q-7 brief drag lag (215 ms), no sustained freeze. Threshold unspecified. |
| TC-018 | Fail | defect | Carried, not run. DRA262612P0188 · last run in 2026-12-11-r2-full |
| TC-027 | Fail | defect | DRA262612P0083 |
| TC-028 | Fail | defect | DRA262612P0090 |
| TC-029 | Fail | defect | DRA262612P0090 |
| TC-033 | Fail | defect | DRA262612P0083 |
| TC-034 | Fail | question | DRA262612P0089, DRA262612P0111 |
| TC-038 | Fail | question | Q-16 determined, no settings card. |
| TC-043 | Fail | question | Q-14 determined, last photo can be deleted. |
| TC-045 | Fail | question | Q-16 determined, no settings card. |
| TC-047 | Fail | question | DRA262612P0115 |
| TC-054 | Fail | defect | DRA262612P0216 |
| TC-058 | Fail | defect | Carried, not run. DRA262612P0212 · last run in 2026-12-15-recheck-tc058 |
| TC-062 | Fail | defect | DRA262612P0189 |
| TC-071 | Fail | defect | DRA262612P0217 |
| TC-075 | Fail | defect | Carried, not run. DRA262612P0098 · last run in 2026-12-11-r2-full |
| TC-079 | Fail | defect | DRA262612P0099 |
| TC-080 | Fail | defect | DRA262612P0190 |
| TC-081 | Fail | defect | Q-3 names are not required on these screens. Q-19 minimum determined by template. |
| TC-082 | Fail | defect | DRA262612P0081 |
| TC-085 | Fail | defect | 1. ISS-RCAT8-01 |
| TC-088 | Fail | defect | DRA262612P0191 |
| TC-089 | Fail | question | DRA262612P0088 |
| TC-091 | Fail | defect | DRA262612P0191 |
| TC-092 | Fail | question | DRA262612P0088 |
| TC-094 | Fail | defect | DRA262612P0191 |
| O-1 | observation | — | none — Account state only. No paid action or Pro-only check in R8-a. |
| O-2 | observation | — | none — Transient, recovered using same Google login. |
| O-3 | observation | — | ticket — DRA262612P0093 verified on newer 2612111. |
| O-4 | observation | — | none — Unrelated shared account movements, reconciled from timed ledger rows. |
| O-5 | observation | — | ticket — DRA262612P0216 Assigned on 2612101. |
| O-6 | observation | — | ticket — DRA262612P0093 verified on newer 2612111. |
| O-7 | observation | — | fixed — Scoped local replay through screenshot 5 only. Original replay preserved. |
| O-8 | observation | — | none — Shared activity, matched separately from this run. |
| O-9 | observation | — | none — Known notification overlay, repeated with no banner. |
| O-10 | observation | — | ticket — DRA262612P0093, older build than the verified fix. |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1 |

### Filing order

**1** only after review. Nothing filed. Do not also file ISS-RCAT6A-01.
