# Reel Creator — Opus5.5 templates (Android) — eBug drafts, round R5, PDR-A 17.0.0 build 2612151

**Source:** pdr-spec-agent-v2 run `library/pdr/reel-creator-opus/android/runs/2026-12-16-r5-full/` — round R5 (full run of the approved v1 table, MUI aside: 112 rows, REQ-027), 2026-12-16 17:45 → 22:53 (UTC+8) on Samsung SM-A5360 (Galaxy A53) / adb R5CTB22S05Y, Android 15, build 17.0.0 (2612151, adb install from TR261215-0049), Stage server, account qau2 CLT (Free; 24183 credits at the end). Tally: 88 Pass, 10 Fail, 14 Blocked.

**Status:** draft only, nothing filed. Filing waits for the reviewer's decisions, the account and the TR (TR261215-0049, build 2612151: confirm its header before filing). No existing ticket was commented on.

**What is drafted:** 1 entry (ISS-RCO-41). TC-035, TC-059, TC-060 and TC-067 fail as in R4 and already have the drafts ISS-RCO-37, 38 and 39 in `../2026-12-16-r4/`, which wait for the same reviewer: no second draft here. Failures that repeat a same-OS ticket are in `dedupe.txt` only. ISS-RCO-40 is not reused.

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD. The ISS-ID, not the number, identifies an entry.

---

## 1. ISS-RCO-41 — The first template's example video stops for about 4 to 5 s right after it starts  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-009 step 2 (seen also in TC-010)  ·  **Reproduce:** 3/4  ·  **Verified on:** 17.0.0.2612151

> **QA note — not pasted into eBug.** Each try was the first template opened after clearing the app's data and signing in again. The example starts, reaches 1.6 to 1.7 s and stands still, with nothing on screen to say it is loading, for 3.7 s, 3.9 s and 5.0 s; then it goes on by itself. The stop starts as the first-time hint fades, so the user's first look at a template is a still picture. The one try that played through was opened after more than 25 s on the untouched Home; the others were opened sooner. TC-010 (hint closed by a tap) showed the same stop, 4.0 s. Likely cause, not proven: on the 5.0-s try the phone was downloading at 10 to 20 Mbps from the Home's opening until after the stop, more than the 6.6 Mbps the example needs, so the example seems to compete with the app's other downloads; which downloads was not read, and the other tries have no rate reading. Wi-Fi 17F-QAAPP-2.4G, 0 % loss on the tries where it was measured. Logcat has no player or buffering line at the stop. The stop is at or under the team's 5-s wait rule: the reviewer may judge it minor. The PM spec covers the time before the video has loaded (a still cover), not a stop once it is playing. R4 passed this row on one try with no stop. Seen on Paper Play and a cleared app only; other templates and a phone used before were not checked for it. Related, closed: DRA262612P0137 (the preview stayed on its cover until swiped, verified OK on 2612151) is another symptom.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: First template preview's example video stops for 4 to 5 s just after it starts
```

**Description:**

```
Repro Steps:
1. Launch the APP right after its data was cleared
2. Sign in
3. Tap 「Reel Creator」 on the Launcher
4. Tap ✕ on the Demo page
5. Tap the 「Paper Play」 card within about 15 seconds
6. Wait without touching the screen until the hint 「Swipe up and down to switch templates」 fades
7. Watch the example video for 10 seconds

Result:
The example video stops at about 1.6 s for 3.7 to 5.0 s with no loading sign, then plays on by itself.
摘要：範例影片播到約 1.6 秒就停住 3.7 至 5 秒，且無載入提示，之後才繼續。
{17.0.0_rco41_example_stopped_start.jpg} {17.0.0_rco41_example_stopped_still.jpg} {17.0.0_rco41_playback_and_download_log.txt}

Expect Result:
A still cover shows until the example video has loaded; once it starts, it plays on without stopping.
摘要：載入完成前顯示靜態封面，開始播放後應連續播放不中斷。
Spec string: 「影片載入前用靜態封面圖擋著」

Note:
Device: Samsung SM-A5360 / Android 15
Spec Link: Reel Creator PM spec, Template Preview (photos & videos) board (example video full screen, still cover until it has loaded) -
https://www.figma.com/design/ITGFcSoXzw6dAXYBY3GMGR/CineStory?node-id=947-2996
<Claude Reviewed>
```

**Images:** `20261216_eBug_drafts_Reel-Creator-Opus-R5_17.0.0_images/01_ISS-RCO-41/`

---

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-035 | Add Media dims 5-s clips that a tap still selects | Draft ISS-RCO-37 (`../2026-12-16-r4/`, not filed yet). Same failure again. |
| TC-059, TC-060 | English captions in a Traditional Chinese reel | Draft ISS-RCO-38 (`../2026-12-16-r4/`, not filed yet). Same failure, two more reels. |
| TC-067 | No 「Downloading...」, no time left, still bar | Draft ISS-RCO-39 (`../2026-12-16-r4/`, not filed yet) for 「Downloading...」; same-OS ticket DRA262612P0189 for the time left and the empty bar (KP-272). |
| TC-017 | Volume icon against the sound after a swipe | Carried forward, not run: known failure DRA262612P0188. |
| TC-080 | Back from Add Text / Edit Music | Carried forward, not run: known failure DRA262612P0098. |
| TC-084 | Processing 9 min 56 s on average, limit 5 min | Same-OS ticket DRA262612P0190. |
| TC-093, TC-096 | Reel Creator on the first layer, not under Effects (Q-21) | Same-OS ticket DRA262612P0088. |
| O-1 | The Home row titles show the right emoji again | The CMS data of DRA262612P0232 was corrected: verified OK and closed the same day (18:40). Information only. |
| O-2 | Downloads for more than 30 s after a first entry | Folded into ISS-RCO-41 as the likely cause. |
| O-3 | The phone can rejoin 17F_QA_Wifi_5G after Wi-Fi off and on | Test environment. |
| O-4, O-12, O-14 | Replay lists and a recipe | Test tooling. |
| O-5, O-6, O-7, O-8, O-9, O-11, O-13 | How the app, the server, the CMS and the fixtures behave | Knowledge, not defects. |
| O-10 | TC-077 and TC-081 need TikTok installed | Test data and a table change (KP-273). |
| 14 Blocked rows | Not tested | test-data: TC-039, TC-043, TC-052, TC-053, TC-054, TC-058, TC-135 (no such Stage template), TC-064, TC-065, TC-066, TC-136 (account with over 24,000 credits), TC-071 (no moderation fixture), TC-077, TC-081 (TikTok not installed). |

## Reconciliation against the report

112 rows: 88 Pass, 10 Fail (8 `defect`, 2 `question`), 14 Blocked (all test-data); 14 observations. 1 entry; the run counts failed cases and this file new defects, so the numbers differ by design.

### Delta

| Change | Cases | Running total |
|---|---|---|
| Start: failed cases | 10 | 10 |
| Drop: carried forward, known eBug | TC-017, TC-080 | 8 |
| Drop: same-OS tickets | TC-084, TC-093, TC-096 | 5 |
| Drop: R4's drafts, not filed yet | TC-035, TC-059, TC-060, TC-067 | 1 |

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-009 | Fail | defect | 1. ISS-RCO-41 |
| TC-017 | Fail | defect | not raised (carried, DRA262612P0188) |
| TC-035 | Fail | defect | not raised (R4 draft ISS-RCO-37) |
| TC-059 | Fail | defect | not raised (R4 draft ISS-RCO-38) |
| TC-060 | Fail | defect | not raised (R4 draft ISS-RCO-38) |
| TC-067 | Fail | defect | not raised (R4 draft ISS-RCO-39; DRA262612P0189) |
| TC-080 | Fail | defect | not raised (carried, DRA262612P0098) |
| TC-084 | Fail | defect | not raised (DRA262612P0190) |
| TC-093 | Fail | question | not raised (DRA262612P0088) |
| TC-096 | Fail | question | not raised (DRA262612P0088) |
| O-1 | observation | — | not raised |
| O-2 | observation | — | folded into 1. ISS-RCO-41 |
| O-3 | observation | — | not raised |
| O-4 | observation | — | not raised |
| O-5 | observation | — | not raised |
| O-6 | observation | — | not raised |
| O-7 | observation | — | not raised |
| O-8 | observation | — | not raised |
| O-9 | observation | — | not raised |
| O-10 | observation | — | not raised |
| O-11 | observation | — | not raised |
| O-12 | observation | — | not raised |
| O-13 | observation | — | not raised |
| O-14 | observation | — | not raised |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1 |

### Filing order

**1**. Nothing is filed until the review page's decisions come back.
