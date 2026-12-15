# Reel Creator — AI Transition (Android) — eBug drafts, round R2, PDR-A 17.0.0 build 2612101

**Source:** pdr-spec-agent-v2 run `library/pdr/reel-creator-ai-transition/android/runs/2026-12-11-r2-full/` — round R2 (second full run of the approved table, MUI aside: 108 rows), 2026-12-11 11:27 → 14:49 (UTC+8), Samsung SM-A5560 (A55) / adb R5CXA1FBTFJ, Android 17, build 17.0.0 (2612101, TR261210-0057), Stage server, account PDRA (qaapp.pdra@gmail.com). Tally: see `runs/2026-12-11-r2-full/report.md`.

**Status:** reviewed 2026-12-11 (`decisions.md`: all four filed, Severity S2 on ISS-RCAT2-02 and ISS-RCAT2-04); filed over the API on TR261210-0057 (build 2612101), source tag [AIAgent]: DRA262612P0188 – P0191 (`filed_bugcodes.md`).

**Filed by:** ETHAN_HSU on 2026-12-11 (Creator read back on every ticket).

Rules: spec-agent-v2 `ebugs.md` step 1 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line, an image on every entry, the log excerpt on a failure-related entry, no video). The pool (PowerDirector Mobile for Android) was searched; findings that match an open same-OS ticket are kept off these drafts and listed only in `dedupe.txt` (R1's DRA262612P0081, P0083, P0088 – P0090, P0092 – P0094, P0097 – P0100 and DRA262612P0137 from the Reel Creator design-check batch).

**What is drafted:** 4 entries, all defects for RD: three new on 2612101 (ISS-RCAT2-01 – 03) and one seen only on this run's editor entries (ISS-RCAT2-04).

**Fixed on 2612101 (from R1, not drafted):** DRA262612P0080 (「Photos & Videos」 Generate error: Memory Quest generates, TC-052 gate passed), P0082 (「… More」 shown, TC-019 – TC-021, TC-125), P0086 (＋ cell faded at the maximum, TC-044), P0091 (fast timeline drag follows, TC-017), P0096 (offline card shows 「Retry」 and resumes, TC-065), P0095 (task goes on while Recent Task is left, TC-063, on a 「Photos & Videos」 task), DRA262611P0422 (「Shorts」 now in 「Share to」, on 「Photos & Videos」 and Travel Recap results). All are 「TRCreated · fixed in 2612101」 in eCL. **Fixed in eCL but still seen:** DRA262612P0083 (no panel or Next at 0 picks, TC-027, TC-033) — for the TR's verification, not a new card.

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD or PM.

---

## 1. ISS-RCAT2-01 — After a swipe between templates the preview's volume icon and the sound disagree  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-018  ·  **Reproduce:** 3/3  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** R-030 (Design ds-main-flow volume icon; Q-6 determined: the icon mutes and unmutes, kept per template, KF-002). Walking Shift → One Shot Flow (Transitions; no 「2-10 Photos」 template on Stage), media volume 8; the sound was read from `dumpsys media.audio_flinger` (the app's AudioTrack volume 0 dB = sound, -inf = muted) beside the icon. Walking Shift muted with its icon (track -inf) — correct. After a swipe up, a tap on One Shot Flow's icon changed nothing (icon unmuted, track 0 dB); a second tap muted it. Back on Walking Shift the icon showed muted while its sound played (0 dB); swiping from Walking Shift (muted) to One Shot Flow showed the unmuted icon over a silent track (-inf). New on 2612101 (R1 saw the mute kept per template with the icon in step). Screenshots: Walking Shift with the muted icon while its track played at 0 dB; One Shot Flow with the unmuted icon (silent at -inf after the swipe from muted Walking Shift).

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: Template preview volume icon and sound disagree after swiping templates
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Swipe the 「Transitions」 row to 「Walking Shift」
4. Tap 「Walking Shift」
5. Tap the volume icon
6. Swipe up to the next template
7. Tap the volume icon
8. Swipe down to 「Walking Shift」

Result:
After a swipe the icon no longer matches the sound (muted icon with sound, or the reverse); the next tap does nothing.
摘要：切換範本後音量圖示與實際聲音不一致：靜音圖示下仍有聲音、未靜音圖示下卻無聲，且切換後第一次點擊沒有反應。
{17.0.0_r2_01_walking_shift_muted_icon_with_sound.jpg} {17.0.0_r2_01_one_shot_flow_unmuted_icon.jpg}

Expect Result:
The icon always shows the template's real sound state, and each tap mutes or unmutes at once.
摘要：音量圖示應永遠反映該範本實際的聲音狀態，每次點擊都立即切換靜音 / 有聲。

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Main Flow board (template preview volume icon) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261211_eBug_drafts_Reel-Creator-AI-Transition-R2_17.0.0_images/01_ISS-RCAT2-01/`

---

## 2. ISS-RCAT2-02 — A 「Photos & Videos」 task card shows no time left and an empty progress bar for the whole 12 minutes  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-062  ·  **Reproduce:** 5/5  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** R-078 / R-083 (Design Main Flow 「Recent Task · Processing」: thumbnail, 「Processing...」, 「N minutes left ...」 and a moving bar; no wait without a moving indicator over 10 s). On TC-052's Memory Quest task (Generate 12:26:42, push 12:38:58, 「View」 12:39:08) the card was read every 25–40 s: 「Processing…」 with ProgressBar 0.0 and no 「N minutes left …」 at every reading; the same on the four other Memory Quest runs (TC-054, TC-063, TC-064, TC-071). Transitions cards on the same build do show it (Travel Recap 「6 minutes left…」 → 「3 minutes left…」, bar 41 after 3 min, TC-088 / TC-091 / TC-094). The app logs nothing between Generate and the push for this template family (excerpt attached). Related, not the same: DRA262612P0094 (Micro Cinema card stood still at 「7 minutes left…」, half bar, on 2612041); here there is no countdown or bar at all.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: 「Photos & Videos」 task card shows no time left and an empty bar for 12 min
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Swipe the 「Year-End Recap」 row to 「Memory Quest」
4. Tap 「Memory Quest」
5. Tap 「Use」
6. Tap 「Photo」
7. Tap ten photos
8. Tap 「Next」
9. Tap 「Generate」
10. Watch the new task card until it shows 「View」

Result:
For 12 minutes the card shows only 「Processing…」 and an empty bar, never 「N minutes left …」, then jumps to 「View」.
摘要：12 分鐘內任務卡只顯示「Processing…」與空進度條，從未顯示剩餘時間。
{17.0.0_r2_02_card_1227_no_time_left.jpg} {17.0.0_r2_02_card_1237_still_empty.jpg}
{17.0.0_r2_02_generate_to_push_log.txt}

Expect Result:
The card shows 「N minutes left ...」 and a progress bar that moves while the reel is made, as Transitions task cards do.
摘要：生成期間應顯示「N minutes left ...」與前進中的進度條。
Spec string: 「N minutes left ...」

Note:
Device: Samsung SM-A5560 / Android 17
Related: DRA262612P0094 (Micro Cinema card stood still at 7 minutes left on 2612041)
Spec Link: Reel Creator Design spec, Main Flow board (Recent Task · Processing) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261211_eBug_drafts_Reel-Creator-AI-Transition-R2_17.0.0_images/02_ISS-RCAT2-02/`

---

## 3. ISS-RCAT2-03 — A 「Photos & Videos」 reel takes 12 min 51 s on average, over the 5-minute limit  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-080  ·  **Reproduce:** 5/5  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** R-098, team rule KP-140 (a GAI task's processing averages under 5 minutes over five runs on a stable network, measured as KP-141). Five Memory Quest generations with the same ten photos, Wi-Fi CL-WiFi (0 % loss, 12–29 ms), release-signed build so times count: 12:16, 13:48, 13:31, 13:28, 11:10 (Generate → FCM completion push), average 12:51. Run 3 left Recent Task (TC-063), run 4 had the app in the background (TC-071), run 5 killed the app for 2 min (TC-064); run 1 (in front the whole time) alone took 12:16, so the background states did not cause it. Upload time cannot be split out: the app logs no upload line for this family. First timing of a 「Photos & Videos」 template (R1's TC-080 averaged 4:07 on Snap & Sway; R2-d's Travel Recap reels 3:45 – 4:20). The limit is a team rule, not a spec string: named as such in the Expect. Not tagged [Performance] in the Short Description (R1's DRA262612P0091 carried that tag from the reviewer); the reviewer may add it.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: 「Photos & Videos」 reel takes 12 min 51 s on average, over the 5 min limit
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Swipe the 「Year-End Recap」 row to 「Memory Quest」
4. Tap 「Memory Quest」
5. Tap 「Use」
6. Tap 「Photo」
7. Tap ten photos
8. Tap 「Next」
9. Tap 「Generate」
10. Wait for the completion notice
11. Repeat steps 4-10 four more times

Result:
Five reels took 12:16, 13:48, 13:31, 13:28 and 11:10 from Generate to the notice: 12 min 51 s on average.
摘要：穩定網路下五次生成平均 12 分 51 秒（Generate 到完成通知）。
{17.0.0_r2_03_memory_quest_processing.jpg}
{17.0.0_r2_03_five_runs_log.txt}

Expect Result:
Processing takes under 5 minutes on average over five runs (team GAI performance rule).
摘要：五次平均處理時間應低於 5 分鐘（團隊 GAI 效能規則）。

Note:
Device: Samsung SM-A5560 / Android 17
Basis: In-product — Transitions reels on the same build finish in 3:45-4:20; the team GAI rule is under 5 minutes on average over five runs (Wi-Fi, ping 0 % loss)
Spec Link: Reel Creator PM spec (CineStory), Reel Creator generation flow -
https://www.figma.com/design/ITGFcSoXzw6dAXYBY3GMGR/CineStory?node-id=899-2
<Claude Reviewed>
```

**Images:** `20261211_eBug_drafts_Reel-Creator-AI-Transition-R2_17.0.0_images/03_ISS-RCAT2-03/`

---

## 4. ISS-RCAT2-04 — Back in the editor after a Reel Creator reel, the time reads past the project's end  ·  Class: UI  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-088, TC-091, TC-094 (O-6)  ·  **Reproduce:** 3/3  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** R-005 / KP-112: from an editor entry a reel lands only in Recent Task and My Artwork, and ‹ returns to the unchanged editor. The project (main-track photo + overlay photo, 00:05) and the selection are unchanged, so TC-088 / TC-091 / TC-094 were recorded Pass, but after each generation the editor's time read 「00:10/00:05」 (TC-088, Global AI Magic) or 「00:07/00:05」 (TC-091 Photo toolbar, TC-094 PIP Photo toolbar), with the playhead drawn after the clips. Play then started at 00:00 and played to 00:05. Entering and leaving Reel Creator without generating (TC-086, TC-089, TC-092) kept the time inside the project. Off-row observation, low severity: the reviewer may hold it.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][UI] Editor: Time reads past the project end (00:07/00:05) after a Reel Creator reel
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「New Project」
3. Tap 「Photo」
4. Tap one photo
5. Tap 「Next」
6. Tap the photo on the main track
7. Tap 「Reel Creator」 on the toolbar
8. Swipe the 「Transitions」 row to 「Travel Recap」
9. Tap 「Travel Recap」
10. Tap 「Use」
11. Tap three photos
12. Tap 「Next」
13. Tap 「Generate」
14. Wait for the completion notice
15. Tap 「Close」
16. Tap 「View」
17. Tap ‹ until the editor shows

Result:
The editor's time reads 「00:07/00:05」 and the playhead stands after the clips, past the project's end.
摘要：回到編輯器後時間顯示「00:07/00:05」，播放頭超出專案長度。
{17.0.0_r2_04_editor_before_0000.jpg} {17.0.0_r2_04_editor_after_0007_of_0005.jpg}

Expect Result:
Back in the editor the project is as it was: the time and the playhead stay within the project (00:00-00:05).
摘要：回到編輯器時專案應維持原狀，時間與播放頭應在專案長度內（00:00-00:05）。

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Entry Points board (editor entries: ‹ returns to the editor) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-37789
<Claude Reviewed>
```

**Images:** `20261211_eBug_drafts_Reel-Creator-AI-Transition-R2_17.0.0_images/04_ISS-RCAT2-04/`

---

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-001, TC-082 | Launcher tile and AI Creation card still read 「Cinematic Reel Creator」 | DRA262612P0081 (dedupe.txt), PM, open. |
| TC-013 | Only a Home row's first card plays; the others stay on their cover; a ~0.06 s black page before the cover | DRA262612P0137 (open, 2612081) and DRA262612P0092 (open; 0.2–0.3 s on 2612041, ~0.06 s now) (dedupe.txt). |
| TC-027, TC-033 (0 picks) | No panel or Next at 0 picks | DRA262612P0083, 「TRCreated · fixed in 2612101」 but still seen: for the TR's verification (dedupe.txt). |
| TC-028, TC-029, TC-033 | Panel reads 「N clips selected」 | DRA262612P0090 (dedupe.txt). |
| TC-034 | No 「Unsupported File Format」 mask | DRA262612P0089 (dedupe.txt; Q-11). |
| TC-056 | 「Retry」 flash on a new card | DRA262612P0093 (dedupe.txt). |
| TC-072, TC-076 | No IG Reels / Instagram in 「Share to」 | DRA262612P0097 (dedupe.txt); 「Shorts」 now present (DRA262611P0422 fixed). |
| TC-075 | Back from Add Text / Edit Music skips the result | DRA262612P0098 (dedupe.txt). |
| TC-079 | Send Feedback attaches no screenshot | DRA262612P0099 (dedupe.txt). |
| TC-084 | First generation from the AI Magic card shown as 「Try Different Content」, refunded; retry generated | DRA262612P0100 (dedupe.txt). |
| TC-089, TC-092 | Reel Creator first-layer on the Photo / PIP Photo toolbars | DRA262612P0088 (dedupe.txt; Q-21). |
| TC-038, TC-045 | No settings card on photo templates | Q-16 determined: Design layout. |
| TC-043 | Last photo of a template can be deleted | Q-14 determined: the Design behaviour shipped. |
| TC-047 | Language names in their own wording | Q-17 determined (also DRA262612P0115 from the design check). |
| TC-081 | 「Photos & Videos」 label names no count | Q-3 determined (Design type label 「Photos & Videos」); the 10-file minimum is Q-19 / DRA262612P0087 (NAB). |
| TC-048, TC-131, TC-053, TC-055, TC-057 | No template with Aspect Ratio on Stage | Blocked `test-data` (CMS data), retest when one exists. |
| TC-066 | Moderation refusal | Blocked by policy (no moderation fixture). |
| O-1, O-4 | Stage CMS rows change between launches | Environment (CMS data). |
| O-2 | Only each row's first card plays | DRA262612P0137 (as TC-013). |
| O-3 | Volume icon vs sound | ISS-RCAT2-01 (TC-018). |
| O-5 | 「Photos & Videos」 generates; no countdown; task name without number | ISS-RCAT2-02 (TC-062); the name is recorded (KP-125 contradicted), not a defect. |
| O-6 | Editor time past the project end | ISS-RCAT2-04. |
| O-7 | Pro test subscription lapsed; paywall at launch | Environment (KP-074). |

## Reconciliation against the report

108 rows: 78 Pass, 24 Fail (16 `defect`, 8 `question`), 6 Blocked (test-data); 7 observations. 4 entries; the run counts failed cases and this file defects, so the numbers differ by design.

### Delta

| Change | Cases | Running total |
|---|---|---|
| Start: failed cases | 24 | 24 |
| Off the drafts: same-OS open tickets | TC-001, TC-082, TC-013, TC-027, TC-028, TC-029, TC-033, TC-034, TC-056, TC-072, TC-075, TC-076, TC-079, TC-084, TC-089, TC-092 | 8 |
| Determined questions, not raised | TC-038, TC-043, TC-045, TC-047, TC-081 | 3 |
| Added: observation O-6 | ISS-RCAT2-04 | 4 |

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-001 | Fail | defect | dedupe DRA262612P0081 |
| TC-013 | Fail | defect | dedupe DRA262612P0137 / P0092 |
| TC-018 | Fail | defect | 1. ISS-RCAT2-01 |
| TC-027 | Fail | defect | dedupe DRA262612P0083 (still seen) |
| TC-028 | Fail | defect | dedupe DRA262612P0090 |
| TC-029 | Fail | defect | dedupe DRA262612P0090 |
| TC-033 | Fail | defect | dedupe DRA262612P0083 / P0090 |
| TC-034 | Fail | question | dedupe DRA262612P0089 |
| TC-038 | Fail | question | not raised (Q-16) |
| TC-043 | Fail | question | not raised (Q-14) |
| TC-045 | Fail | question | not raised (Q-16) |
| TC-047 | Fail | question | not raised (Q-17) |
| TC-056 | Fail | defect | dedupe DRA262612P0093 |
| TC-062 | Fail | defect | 2. ISS-RCAT2-02 |
| TC-072 | Fail | defect | dedupe DRA262612P0097 |
| TC-075 | Fail | defect | dedupe DRA262612P0098 |
| TC-076 | Fail | defect | dedupe DRA262612P0097 |
| TC-079 | Fail | defect | dedupe DRA262612P0099 |
| TC-080 | Fail | defect | 3. ISS-RCAT2-03 |
| TC-081 | Fail | question | not raised (Q-3, Q-19) |
| TC-082 | Fail | defect | dedupe DRA262612P0081 |
| TC-084 | Fail | defect | dedupe DRA262612P0100 |
| TC-089 | Fail | question | dedupe DRA262612P0088 |
| TC-092 | Fail | question | dedupe DRA262612P0088 |
| O-6 | observation | — | 4. ISS-RCAT2-04 |
| O-1 – O-5, O-7 | observation | — | not raised / as above |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1, 2, 3, 4 |
| PM | — |

### Filing order

**2**, **3**, **1**, **4** (proposed).
