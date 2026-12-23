# Reel Creator — Opus5.5 templates (Android) — eBug drafts, round R4, PDR-A 17.0.0 build 2612151

**Source:** pdr-spec-agent-v2 run `library/pdr/reel-creator-opus/android/runs/2026-12-16-r4-full/` — round R4 (full run of the approved v1 table, MUI aside: 112 rows, REQ-025), 2026-12-16 10:56 → 17:09 (UTC+8) on Samsung SM-A5360 (Galaxy A53) / adb R5CTB22S05Y, Android 15, build 17.0.0 (2612151, adb install from TR261215-0049), Stage server, account qau2 CLT (Free; 25660 credits at the end). Tally: 88 Pass, 12 Fail, 12 Blocked.

**Status:** drafts only, nothing filed. Filing waits for the reviewer's decisions, the account and the TR (TR261215-0049, build 2612151: confirm its header before filing). No existing ticket was commented on.

**What is drafted:** 3 entries (ISS-RCO-40, the broken emoji in the Home row titles, was drafted and dropped at dedupe: DRA262612P0232, filed the same day; its ID is not reused). Failures that repeat a same-OS ticket are in `dedupe.txt` only; TC-077 / TC-081 (TikTok) and TC-093 / TC-096 (Q-21) stay questions.

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD. The ISS-ID, not the number, identifies an entry.

---

## 1. ISS-RCO-37 — Add Media dims 5-s clips as if they did not fit, yet a tap selects them  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-035 (seen also in TC-033, TC-036)  ·  **Reproduce:** 3/3  ·  **Verified on:** 17.0.0.2612151

> **QA note — not pasted into eBug.** With 「Video 04:55 / 05:00」 every other 「00:05」 clip is drawn dimmed like the 6-s clip, but a tap on one is accepted (「Video 05:00 / 05:00」, no toast); at 0/40 the 「05:00」 clip is dimmed and selectable the same way (TC-036). Cause seen: the phone reads these clips as 5.021 s and 300.021 s (their audio track); the dimming compares the exact length, the tap and the counter whole seconds. Copies without audio that read exactly 5.000 s and 300.000 s behave the same in both checks. Ordinary phone clips are rarely a whole number of seconds, so users meet it at the limit. Which of the two checks is right is RD's choice; they must agree (Q-27 settled only the counter). No log line exists for the dimming.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: Add Media dims 5-s clips with 5 s of video left, but tapping one still selects it
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Reel Creator」 on the Launcher
3. Tap the 「Paper Play」 card
4. Tap 「Use」
5. Tap the Video tab
6. Tap a 04:50 clip that has sound
7. Tap a 5-second clip that has sound
8. Check the other 5-second clips while the counter reads 「Video 04:55 / 05:00」
9. Tap one of the dimmed 5-second clips

Result:
With 5 s left the 5-second clips are dimmed as not fitting, yet a tap on a dimmed one selects it (05:00 / 05:00).
摘要：剩 5 秒時 5 秒影片呈灰色不可選，但點下去仍會被選取。
{17.0.0_rco37_5s_clips_dimmed_0455.jpg} {17.0.0_rco37_dimmed_clip_selected_0500.jpg}

Expect Result:
Only videos that do not fit the time left are dimmed, and a clip that a tap accepts is not dimmed.
摘要：只有放不下的影片才變灰，點了能選取的影片不應變灰。
Spec string: 「只有放不下的影片 disable，照片仍可選」

Note:
Device: Samsung SM-A5360 / Android 15
Spec Link: Reel Creator Design spec, Add Media board (video time left: only the videos that do not fit are disabled) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1425-37201
<Claude Reviewed>
```

**Images:** `20261216_eBug_drafts_Reel-Creator-Opus-R4_17.0.0_images/01_ISS-RCO-37/`

---

## 2. ISS-RCO-38 — A reel made in Traditional Chinese mixes English captions into the Chinese text  ·  Class: Functional  ·  Severity: S2  ·  Owner: RD

**Report step:** TC-059, TC-060  ·  **Reproduce:** 2/2  ·  **Verified on:** 17.0.0.2612151

> **QA note — not pasted into eBug.** Paper Play, 4 clips + 6 photos, Language 「中文 (台灣)」, two reels (tasks 28707499 and 28707706, 13:23 and 13:35). The main lines are Traditional Chinese, but titles, labels and stamps are English: 「colour notes」, 「COLOR NOTE」, 「(01) grey test card」, 「the notebook, closed」 in the first; 「NO.07 — STILL TESTING」, 「colour」, 「COLOR TEST」, 「test complete — see you tomorrow」 in the second. The text comes from the generated content (server side); RD may forward it to the AI server team. The test media are colour bars, so the wording itself is not judged. Some English may be meant as decoration by the template; the PM spec makes no such exception. The narration was not listened to. Other languages and templates were not checked.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: Paper Play reel set to 「中文 (台灣)」 still has English titles and captions
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Reel Creator」 on the Launcher
3. Tap the 「Paper Play」 card
4. Tap 「Use」
5. Select four 5-second clips and six photos
6. Tap 「Next」
7. Tap the 「Language」 menu
8. Tap 「中文 (台灣)」
9. Tap 「Generate」
10. Wait until the task card shows 「View」
11. Tap 「View」
12. Play the reel to the end
13. Check the text in the reel

Result:
Titles and captions such as 「colour notes」 and 「STILL TESTING」 are English beside the Traditional Chinese lines.
摘要：語言設為中文（台灣），影片中的標題與標籤仍夾雜英文。
{17.0.0_rco38_language_set.jpg} {17.0.0_rco38_reel1_colour_notes.jpg} {17.0.0_rco38_reel1_labels.jpg} {17.0.0_rco38_reel2_still_testing.jpg}

Expect Result:
All text in the reel is in the language chosen in 「Language」, here Traditional Chinese.
摘要：影片中的文字應全部使用所選語言（繁體中文）。
Spec string: 「Language（旁白配音 + 文字）」

Note:
Device: Samsung SM-A5360 / Android 15
Spec Link: Reel Creator PM spec, Preview board (Language sets the narration and the text of the reel) -
https://www.figma.com/design/ITGFcSoXzw6dAXYBY3GMGR/CineStory?node-id=899-2
<Claude Reviewed>
```

**Images:** `20261216_eBug_drafts_Reel-Creator-Opus-R4_17.0.0_images/02_ISS-RCO-38/`

---

## 3. ISS-RCO-39 — The task card has no 「Downloading...」 state; 「View」 then waits on a bare spinner for up to 54 s  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-067 step 2, O-16 (TC-092, TC-095)  ·  **Reproduce:** 3/3  ·  **Verified on:** 17.0.0.2612151

> **QA note — not pasted into eBug.** The card went from 「Processing…」 straight to 「View」 in every task watched (TC-067, TC-061 in a recording, TC-095) while the app was still downloading the reel. 「View」 tapped in that time showed only a spinner: 54 s for a 64 MB reel (TC-092), 36 s in TC-095, no text and no percentage; over the team's 10-s wait rule (verdict rule 2). Related, not duplicates: DRA262612P0217 and DRA262612P0218 (TRCreated, fixed in 2612151), whose fix makes the result page wait for the running download and says it 「may show the loading spinner longer」; DRA262612P0189 (QA Propose Wont Fix) covers the missing time left and the empty bar during processing, not the download. The Design board draws no download state of its own; the PM spec names it. Network 17F-QAAPP-2.4G, 0 % loss.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: Task card never shows 「Downloading...」; 「View」 waits on a bare spinner up to 54 s
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Reel Creator」 on the Launcher
3. Tap the 「Paper Play」 card
4. Tap 「Use」
5. Select two 5-second clips and eight photos
6. Tap 「Next」
7. Tap 「Generate」
8. Wait on Recent Task until the card changes from 「Processing…」
9. Tap 「View」 at once
10. Check the result page

Result:
The card turns to 「View」 while the reel is still downloading; the result page shows only a spinner for 36 to 54 s.
摘要：影片仍在下載時卡片已顯示 View，點入後只有轉圈 36 至 54 秒。
{17.0.0_rco39_view_while_downloading.jpg} {17.0.0_rco39_view_spinner.jpg} {17.0.0_rco39_view_spinner_log.txt}

Expect Result:
After 「Processing...」 the card shows 「Downloading...」 until the reel is on the phone, then 「View」 opens it.
摘要：處理完成後卡片應先顯示 Downloading，下載完才顯示 View。
Spec string: 「Processing → Downloading」

Note:
Device: Samsung SM-A5360 / Android 15
Spec Link: Reel Creator PM spec, Recent Task board (Processing, then Downloading) -
https://www.figma.com/design/ITGFcSoXzw6dAXYBY3GMGR/CineStory?node-id=899-2
<Claude Reviewed>
```

**Images:** `20261216_eBug_drafts_Reel-Creator-Opus-R4_17.0.0_images/03_ISS-RCO-39/`

---

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-017 | Volume icon shows sound on after a mute and a swipe | Same-OS ticket DRA262612P0188 (Assigned). |
| TC-067 step 1 and the still bar | No 「N minutes left」, empty bar for the whole wait | Same-OS ticket DRA262612P0189 (QA Propose Wont Fix; bug review 2026-12-15: the server gives no estimate, PM agreed to close). The missing 「Downloading...」 is ISS-RCO-39. |
| TC-080 | Back from Add Text / Edit Music does not return to the result page | Same-OS ticket DRA262612P0098 (NewCreated; RD asks PM for the expected behaviour). |
| TC-084 | Processing 13 min 17 s on average, limit 5 min | Same-OS ticket DRA262612P0190 (Assigned; Memory Quest 12 min 51 s on 2612101, same limit and template family). |
| TC-086 | AI Magic card still 「Cinematic Reel Creator」 | Same-OS ticket DRA262612P0081 (status Fail: CMS data updated 2026-12-15, verified Fail on 2612151 by ANGOL_HUANG 2026-12-16). |
| TC-093, TC-096 | Reel Creator on the first layer, not under Effects (Q-21) | Same-OS ticket DRA262612P0088 (NewCreated; PM will reconsider the entry). |
| TC-077, TC-081 | No 「TikTok」 under 「Share to」 while TikTok is not installed | Question, not a draft. RD's note on DRA262612P0097 calls hiding an app that is not installed 「the intended install check」 (said of Instagram); R3's phone listed TikTok. Recheck with TikTok installed. |
| O-1 | Demo video crawled for 45 s on first entry | Slow Wi-Fi (17F_QA_Wifi_5G, KP-105); normal afterwards, not seen on the other network. |
| O-2 | A card image that failed to load stays an empty tile | Same network. The closed ticket DRA262612P0133's fix states that a failed load leaves the card plain. |
| O-3 | Example videos stall on 17F_QA_Wifi_5G | Network (KP-105). |
| O-4 | Timeline drag follows the finger now | Fixed behaviour (DRA262612P0091, Close). |
| O-5 | Clip lengths with audio read 21 ms long | The cause of ISS-RCO-37; fixture note. |
| O-6, O-7, O-8, O-9, O-13, O-14, O-17, O-19, O-20, O-21, O-22 | How the app, the server and the account behave | Knowledge, not defects. |
| O-10 | 「Save」 writes to the 「Video Enhance」 folder | Same-OS ticket DRA262611P0369 (NewCreated, PM; filed on 16.9 for the same tool). |
| O-11 | Toast 「PiP video was enabled before.」 over the splash | Same toast in DRA252508-0017, closed NAB without a reason; no spec basis. For the reviewer. |
| O-12 | Recent Task's home icon leads to the Launcher | Answers Q-6; a table change. |
| O-18 (corrects O-15) | Broken emoji in the Home row titles | Same-OS ticket DRA262612P0232 (NewCreated, PM, project 「content from CMS」, 2612151, filed 2026-12-16). Evidence points to the Stage CMS data. |
| 12 Blocked rows | Not tested | test-data: TC-039, TC-043, TC-052, TC-053, TC-054, TC-058, TC-135 (no such Stage template), TC-071 (no moderation fixture), TC-064, TC-065, TC-066, TC-136 (account with 25610 credits). |

## Reconciliation against the report

112 rows: 88 Pass, 12 Fail (8 `defect`, 4 `question`), 12 Blocked (all test-data); 22 observations. 3 entries; the run counts failed cases and this file defects, so the numbers differ by design.

### Delta

| Change | Cases | Running total |
|---|---|---|
| Start: failed cases | 12 | 12 |
| Drop: same-OS tickets | TC-017, TC-080, TC-084, TC-086, TC-093, TC-096 | 6 |
| Drop: question kept as a question | TC-077, TC-081 | 4 |
| Merge: one defect | TC-059 with TC-060 | 3 |

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-017 | Fail | defect | not raised (DRA262612P0188) |
| TC-035 | Fail | defect | 1. ISS-RCO-37 |
| TC-059 | Fail | defect | 2. ISS-RCO-38 |
| TC-060 | Fail | defect | 2. ISS-RCO-38 |
| TC-067 | Fail | defect | 3. ISS-RCO-39 (step 2, 「Downloading...」); the rest not raised (DRA262612P0189) |
| TC-077 | Fail | question | not raised (question) |
| TC-080 | Fail | defect | not raised (DRA262612P0098) |
| TC-081 | Fail | question | not raised (question) |
| TC-084 | Fail | defect | not raised (DRA262612P0190) |
| TC-086 | Fail | defect | not raised (DRA262612P0081) |
| TC-093 | Fail | question | not raised (DRA262612P0088) |
| TC-096 | Fail | question | not raised (DRA262612P0088) |
| O-1 | observation | — | not raised |
| O-2 | observation | — | not raised |
| O-3 | observation | — | not raised |
| O-4 | observation | — | not raised |
| O-5 | observation | — | folded into 1. ISS-RCO-37 |
| O-6 | observation | — | not raised |
| O-7 | observation | — | not raised |
| O-8 | observation | — | not raised |
| O-9 | observation | — | not raised |
| O-10 | observation | — | not raised (DRA262611P0369) |
| O-11 | observation | — | not raised |
| O-12 | observation | — | not raised |
| O-13 | observation | — | not raised |
| O-14 | observation | — | not raised |
| O-15 | observation | — | not raised (DRA262612P0232) |
| O-16 | observation | — | folded into 3. ISS-RCO-39 |
| O-17 | observation | — | not raised |
| O-18 | observation | — | not raised (DRA262612P0232) |
| O-19 | observation | — | not raised |
| O-20 | observation | — | not raised |
| O-21 | observation | — | not raised |
| O-22 | observation | — | not raised |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1, 2, 3 |

### Filing order

**2**, **3**, **1**. Nothing is filed until the review page's decisions come back.
