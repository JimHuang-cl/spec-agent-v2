# Reel Creator — AI Transition (Android) — RE1 eBug drafts (recheck of TC-058)

Filed by: ETHAN_HSU on 2026-12-15 (DRA262612P0212, TR261210-0057)

**Source:** Spec Agent v2 run `library/pdr/reel-creator-ai-transition/android/runs/2026-12-15-recheck-tc058/` on 2026-12-15, Stage, 17.0.0.2612101, TR261210-0057. Samsung SM-A5560, Android 17.

This batch supersedes entry ISS-RCAT4-01 of `ebugs/2026-12-14-r4/` (same defect, one generation): file this entry, not R4's.

## 1. ISS-RCATRE1-01 — Memory Quest leaves a colour-bar image out of a ten-photo reel  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-058  ·  **Reproduce:** 2/2 with a colour-bar image among the ten picks (R4 once, RE1 reel C once); 0/2 with ten ordinary photos  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** R-058, Design Preview (「AI uses all of them」). Supersedes R4's ISS-RCAT4-01. Three generations in RE1, each result recorded playing in full and matched pick by pick at one frame a second. Reel C: reel A's nine photos with the colour-bar test image `rc-photo-21.jpg` (1080 × 1920, 32 KB, album rc-opus, first tile of All) as pick 5 of 10. All ten uploaded (task cache `uploadedMediaIds` 1–10) and 70 credits were charged. Playback: bird, sunflower, teapot, tulip, duck, bicycle, snowy village, lake, sailboat, then bird, snowy village and sailboat a second time in 「FINAL LEVEL BEST MEMORIES」; the colour bars never appear, the star counter ends at ×9 and the final grid has nine tiles. R4 (2026-12-14, same build): colour bars as pick 10 missing, the lake twice, grid of nine. Positive controls: reel A (ten ordinary photos) and reel B (the same ten in reverse order) each show all ten, grid of ten, so neither a pick position nor the count of ten is the cause: the dropped file is the synthetic colour-bar image both times. Logcat has no line about a file skipped, rejected or failing analysis (Photos & Videos tasks log nothing, KP-125). Reviewer's call: whether an image the AI finds unusable may be left out is not stated by the spec; as written (「uses all of them」) it is a defect, and the user is charged for ten and told nothing. Severity kept at R4's S3. Recordings (not attached, no video asked): `runs/2026-12-15-recheck-tc058/recordings/TC-058-C.mp4`, `TC-058-A.mp4`, `TC-058-B.mp4`.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: Memory Quest leaves one of ten selected photos out of the reel and repeats others
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Open Reel Creator from the Launcher
3. Tap Memory Quest under Year-End Recap
4. Tap Use
5. Tap Photo
6. Select four distinct photos
7. Select a color-bar test image as the fifth photo
8. Select five more distinct photos
9. Tap Next
10. Tap Generate
11. Wait for completion
12. Tap View
13. Play the entire reel

Result:
The color-bar image never appears; three other photos are shown twice and the final grid has nine photos.
摘要：彩條圖全程未出現，另有三張照片重複出現，片尾只顯示九張照片。
{17.0.0_re1_pick5.jpg} {17.0.0_re1_preview.jpg} {17.0.0_re1_grid.jpg}

Expect Result:
AI determines the order and uses all ten selected photos.
摘要：素材順序由 AI 決定，所有素材都會用到。

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Preview board (common rules for all three template types) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-42078
<Claude Reviewed>
```

**Images:** `20261215_eBug_drafts_Reel-Creator-AI-Transition-RE1_17.0.0_images/01_ISS-RCATRE1-01/`

## Reconciliation against the report

1 row, 0 Pass, 1 Fail, 0 Blocked. Nothing carried.

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-058 | Fail | defect | ISS-RCATRE1-01 (supersedes R4's ISS-RCAT4-01) |
| O-1 | observation | — | not raised: a 「Retry」 flash on a new card is DRA262612P0093 |
| O-2 | observation | — | not raised: two failed uploads on 17F_QA_Wifi_5G, nothing charged, Retry worked (network, KP-105) |
| O-3 | observation | — | not raised: shared-account ledger items from outside the run (KP-173) |
| O-4 | observation | — | not raised: the run's own stray tap, nothing changed |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1 |
| PM | — |
