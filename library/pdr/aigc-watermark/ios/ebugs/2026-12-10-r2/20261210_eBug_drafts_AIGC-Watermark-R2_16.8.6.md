# AIGC Watermark (iOS) — eBug drafts, round R2 (full run, table v9), PDR-I 16.8.6 build 190051

**Source:** pdr-spec-agent-v2 run `library/pdr/aigc-watermark/ios/runs/2026-12-09-r2-full/` — round R2 of draft `drafts/20261207-160000` (approved v9 table, 306 non-MUI rows), 2026-12-09 09:16 → 2026-12-10 13:21 (UTC+8) on QADM_iPhone_17_Air (iPhone 17 Air, iOS 26.2.1), build 16.8.6 (190051) from TestFlight, TR261208-0048, Developer Server, no CyberLink account signed in, tier Pro+. Tally: 231 Pass, 40 Fail (33 question, 7 defect), 35 Blocked (15 test-data, 15 question, 5 observability) (see `runs/2026-12-09-r2-full/report.md`).

**Status:** drafts only, nothing filed. Filing waits for the reviewer's decisions, the account and the TR (TR261208-0048 is the build's TR, to confirm). ISS-AWA-37 and ISS-AWA-38 need a recheck before filing (⛔ notes).

**Filed by:** ETHAN_HSU on 2026-12-10 (Creator read back on every ticket): ISS-AWA-34 → DRI261900P0003, ISS-AWA-35 → DRI261900P0004, ISS-AWA-36 → DRI261900P0005 on TR261208-0048 (`filed_bugcodes.md`). After their recheck the same day: ISS-AWA-37 → DRI261900P0006, ISS-AWA-38 → DRI261900P0007 (F-5 with the user's corrected Short Description).

Rules: spec-agent-v2 `ebugs.md` step 1 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line, an image on every entry, the log excerpt on a failure-related entry, no video). Dedupe on the iOS pool only (「PowerDirector Mobile for iOS」); Android tickets never make an iOS finding a duplicate.

**What is drafted:** 5 entries, all new on iOS (no AIGC, C2PA or watermark-switch ticket exists in the iOS pool). ISS-AWA-34 (Video Edit by Chat Happy Horse price) was rechecked on the phone at the wrap-up and reproduced. ISS-AWA-35 (songs signed by Google) reproduced 5/5. ISS-AWA-36 (results written to Photos with no Save tap) reproduced in every segment that generated videos. ISS-AWA-37 (AI Cartoon Police ends silently) did not reproduce at the wrap-up on a stable network, and ISS-AWA-38 (AI Anime Video credits) has not been retried: both are held for a recheck. The table questions (Q-10 preview label, KF-011 music dialog, entries elsewhere, length rounding, missing models) are not eBugs: they go to the next draft (report.md).

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD or PM.

---

## 1. ISS-AWA-34 — Video Edit by Chat charges 108 credits for a 6 s clip on Happy Horse under 「Charge 8 credits per second」  ·  Class: Functional  ·  Severity: S2  ·  Owner: RD

**Report step:** O-19, O-35 (TC-159, TC-160, TC-161)  ·  **Reproduce:** 3/3 (Launcher big shortcut, AI Magic tab, editor AI Magic)  ·  **Verified on:** 16.8.6.190051

> **QA note — not pasted into eBug.** Observation O-19, rechecked at the wrap-up (O-35, 2026-12-10 13:12, nothing generated). Source IMG_2863 (5.77 s, shown 0:06). Happy Horse shows 「Generate Video ◆ 108」 above 「Charge 8 credits per second」 (8 × 6 = 48), and 108 was charged in R2-i (pill 1136 → 1028, 15:09:52; 108 = 18 × 6). On the same clip Kling O3 shows ◆ 42 under 7/s and PixVerse V6 ◆ 24 under 4/s, both matching their lines. Happy Horse offers 1080p only (the model sheet has no other resolution), so the line cannot belong to another option. Either the rate line or the price is wrong; RD decides which. Outside the AIGC watermark scope, found on its rows. Dedupe: DRI261873-0003 (Close, 16.5.5, length vs credits) is about the clip length, not the per-second rate; no Happy Horse price ticket on iOS. No log: the price is on screen (the charge was read on the pill and ledger in R2-i).

**Short Description:**

```
PDR-I 16.8.6 - [AIAgent] Video Edit by Chat: Happy Horse charges 108 for a 6 s clip under "Charge 8 credits per second"
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Video Edit by Chat」 on the Launcher
3. Tap 「Try it now」
4. Tap 「Import a Video」
5. Tap a 6-second video
6. Tap 「Next」
7. Check the model, the Generate button and the line under it

Result:
Happy Horse shows 「Generate Video 108」 for a 6 s clip while the line below reads 「Charge 8 credits per second」.
摘要：6 秒影片用 Happy Horse 顯示 108 點，下方卻寫每秒 8 點。
{16.8.6_awa34_happy_horse_price.jpg} {16.8.6_awa34_happy_horse_price_aimagic.jpg} {16.8.6_awa34_log.txt}

Expect Result:
The price equals the stated rate times the clip length (8 × 6 = 48), or the line states the rate actually charged.
摘要：價格應等於標示的每秒點數乘以秒數，或標示實際收費的每秒點數。

Note:
Device: iPhone 17 Air / iOS 26.2.1
Basis: In-product — the page's own rate line; Kling O3 (7/s) and PixVerse V6 (4/s) on the same clip match theirs.
Spec Link: Remove AIGC Watermark PM spec, scope board (Video Edit by Chat is one of the feature's tools) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=0-1
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_AIGC-Watermark-R2_16.8.6_images/01_ISS-AWA-34/`

---

## 2. ISS-AWA-35 — AI Music Generator songs carry Google's C2PA manifest, not CyberLink's  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-117, TC-118, TC-310, TC-316, TC-322  ·  **Reproduce:** 5/5 (AI Magic tab, prompt and lyrics; editor Global › Audio, Global › AI Magic, Audio › Music tab)  ·  **Verified on:** 16.8.6.190051

> **QA note — not pasted into eBug.** On 16.8.6 AI Music Generator is a Lyria 3 form; every stored song (Library/Application Support/AIMusic/Audio/<n>. <description>-<date>.mp3, copied off the phone with `xcrun devicectl … appDataContainer`; My AI Music has no Download) carries one manifest signed by Google LLC (「Google C2PA Core Generator Library」, c2pa.created 「Created by Google Generative AI.」 + c2pa.edited 「Applied imperceptible SynthID watermark.」), switch On or Off, from every entry. Every image and video result of the same run carries one CyberLink manifest with no provider manifest (R-050, R-056). The C2PA sheet lists Ext MusicGenerator 「無簽章」 (that line is about the provider's own file, DRA262611P0220 NAB), and on Android the same question went to PM as ISS-AWA-17 (Android songs carry no manifest at all, and RD's scope note on DRA262611P0223 leaves Music Generator out). On iOS the provider's manifest is kept, which R-056 says is replaced; the reviewer may move this to PM with ISS-AWA-17 instead. KF-011 (no music dialog, no spoken clip) is a separate ruling and is not asked here. A project exported with a song carries one CyberLink manifest (TC-060, TC-061 Pass). No log: nothing failed in the app.

**Short Description:**

```
PDR-I 16.8.6 - [AIAgent] AI Music Generator: Generated songs carry Google's C2PA manifest instead of CyberLink's
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「AI Magic」
3. Tap 「AI Music Generator」
4. Type a description of the song
5. Tap 「Generate Song」
6. Wait for the songs in My AI Music
7. Copy a song file from the app's AIMusic folder to a computer
8. Read the song's Content Credentials with c2patool

Result:
Each song has one C2PA manifest signed by Google LLC and no CyberLink manifest, from every entry, switch On or Off.
摘要：歌曲只帶 Google 簽章的 C2PA，沒有 CyberLink 的，各入口與開關皆同。
{16.8.6_awa35_my_ai_music.jpg} {16.8.6_awa35_c2pa.txt}

Expect Result:
A saved song carries one CyberLink-signed C2PA manifest that replaces the provider's, as other AI results do.
摘要：歌曲應帶一份 CyberLink 簽章的 C2PA，並取代供應商的簽章，與其他 AI 結果相同。

Note:
Device: iPhone 17 Air / iOS 26.2.1
Spec Link: Jira PDRIOS-722, C2PA scope (meta data always signed server side; every saved AI result signed by CyberLink, provider manifest replaced) -
https://cyberlinkcorp.atlassian.net/browse/PDRIOS-722
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_AIGC-Watermark-R2_16.8.6_images/02_ISS-AWA-35/`

---

## 3. ISS-AWA-36 — Finished AI video results are written to Photos with no Save tap  ·  Class: UX  ·  Severity: S3  ·  Owner: PM

**Report step:** O-5, O-8, O-12, O-15, O-23, O-34 (TC-020, TC-017 – TC-043, TC-012, TC-097 – TC-104, TC-069, TC-190, TC-200, TC-205, TC-210, TC-215, TC-331)  ·  **Reproduce:** 23/27 (video results of these five tools that finished while their own task list was not in front; 4 did not write a copy)  ·  **Verified on:** 16.8.6.190051

> **QA note — not pasted into eBug.** About 2–5 s after a task's `downloadFile` line in cl_myedit a new video appears in the camera roll with no Save tap, for Image to Video (O-5, O-34), Text to Video (O-12, O-23), Video Object Removal, Character Motion Swap and Cinematic Reel Creator (O-8, O-23), while the phone is on Home, another tool's page or the editor; one Cinematic Reel task wrote nothing while its own task list stayed in front (TC-195), and two editor Image to Video tasks wrote nothing (O-21). The table's notes expect such a copy only for Video Edit by Chat, AI Anime Video and Talking Avatar (KP-079, from the Android runs, where Character Motion Swap, Cinematic Reel Creator and Text to Video do not write one), so those three are not part of this entry. The written file follows the switch at that moment (labelled when Off) and carries one CyberLink manifest, sometimes marked compositeWithTrainedAlgorithmicMedia instead of trainedAlgorithmicMedia (O-8), and its size differs from the file 「Save」 writes later (O-12). The task pages say 「Tasks are stored on the cloud for 1 year. Please download any you want to keep in local storage.」, and the PM spec's Save rows (R-019, R-020) describe Save as the step that writes the video, so the automatic copy looks unintended; no spec states it either way, so PM decides. The log excerpt shows the newest case (Custom 11, Vidu Q3, editor Global › AI Magic, IMG_4598 at 12:44:04). Dedupe: no iOS ticket on automatic saves.

**Short Description:**

```
PDR-I 16.8.6 - [AIAgent][UX] Image to Video: Finished results are written to Photos without tapping Save
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「New Project」
3. Tap a video in Add Media
4. Tap 「Next」
5. Tap 「AI Magic」 on the toolbar
6. Tap 「Image to Video」
7. Add a photo
8. Select the model 「Vidu Q3」
9. Tap 「Generate」
10. Close the Image to Video page to return to the editor
11. Wait about one minute for the task to finish
12. Open the iOS Photos app
13. Check the newest item

Result:
The finished video is already in Photos though Save was never tapped; four other video tools do the same.
摘要：未按 Save，完成的影片已自動存入照片（文字轉影片等工具亦同）。
{16.8.6_awa36_tasklist_download_hint.jpg} {16.8.6_awa36_autosaved_file_frames.jpg} {16.8.6_awa36_log.txt}

Expect Result:
Proposal: a result is written to Photos only when the user taps Save or a share target (PM to confirm).
摘要：建議：僅在使用者按 Save 或分享時才寫入照片（請 PM 確認）。

Note:
Device: iPhone 17 Air / iOS 26.2.1
Spec Link: Remove AIGC Watermark PM spec, My Artwork page, Video rules (「Save, Share: 會根據 Preference 設定來決定會不會有 watermark」) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=0-1
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_AIGC-Watermark-R2_16.8.6_images/03_ISS-AWA-36/`

---

## 4. ISS-AWA-37 — AI Cartoon ends silently when its status request fails (timeout or connection lost): the photo stays unchanged, no message  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-259 (O-27)  ·  **Reproduce:** 3/3 (recheck 2026-12-10 14:00–14:02, Wi-Fi off during 「Working our magic...」; also 2/2 on the original run 09:48 and 09:50 by timeout)  ·  **Verified on:** 16.8.6.190051

> **QA note — not pasted into eBug.** Rechecked 2026-12-10 on 16.8.6.190051, CONFIRMED 3/3 (runs/2026-12-10-recheck): Police tapped, Wi-Fi off about 3 s after 「Working our magic...」 for 5–8 s; the panel closed within seconds, photo unchanged, Police not selected, no message, toast or retry. cl_myedit: getSessionStatus −1009 at 14:00:05 (28634209), 14:01:23 (28634216), 14:02:21 (28634218), no further poll. Original run 09:48/09:50: the same silent end on getSessionStatus −1001 and uploadFile −1001. Controls: Police on a stable network applied; Wi-Fi off before the tap shows 「Server error / No connection available」 with OK, so only a failure during polling ends silently. Free tool (consumeTaskId=nil). Dedupe: no iOS ticket on AI Style Transfer errors.

**Short Description:**

```
PDR-I 16.8.6 - [AIAgent] AI Cartoon: A style that times out leaves the photo unchanged with no error message
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「AI Magic」
3. Tap 「AI Cartoon」
4. Tap 「Try it now」
5. Tap a portrait photo in Add Media
6. Tap 「Next」
7. Tap the style 「Police」
8. Turn off Wi-Fi about 3 s after 「Working our magic...」 appears
9. Wait for 「Working our magic...」 to close
10. Check the photo and the screen

Result:
The panel closes, photo unchanged, with no error or retry when its status request fails (timeout or connection lost).
摘要：狀態查詢失敗（逾時或斷線）時面板關閉，照片未變，也沒有錯誤訊息或重試。
{16.8.6_awa37_recheck_working.jpg} {16.8.6_awa37_recheck_unchanged.jpg} {16.8.6_awa37_recheck_control_applied.jpg} {16.8.6_awa37_recheck_offline_dialog.jpg} {16.8.6_awa37_log.txt}

Expect Result:
When the style cannot be applied, the app says so (an error message with a retry) instead of ending silently.
摘要：無法套用時應顯示錯誤訊息並可重試，而非無聲結束。

Note:
Device: iPhone 17 Air / iOS 26.2.1
Basis: In-product — with Wi-Fi off before the tap the same panel shows 「Server error / No connection available」 with OK.
Spec Link: Remove AIGC Watermark PM spec, timeline AI content board (AI Cartoon is one of the timeline tools) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=0-1
<Claude Reviewed>
```

**Images:** `upload/16.8.6_awa37_recheck_*.jpg` (recheck frames, red-boxed; the original frames are in `20261210_eBug_drafts_AIGC-Watermark-R2_16.8.6_images/04_ISS-AWA-37/`)

---

## 5. ISS-AWA-38 — AI Anime Video takes 40 credits at 「Generate for」; leaving trim shows no warning and the Error task's Retry asks for 40 again  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-219 (O-24, O-26)  ·  **Reproduce:** 1/1 (recheck 2026-12-10 14:09, plus the original 2026-12-09 18:12)  ·  **Verified on:** 16.8.6.190051

> **QA note — not pasted into eBug.** Rechecked 2026-12-10 on 16.8.6.190051 (runs/2026-12-10-recheck), CONFIRMED for the charge: editor › video clip › Effects › AI Anime Video › 「Generate for ◆ 40」 at 14:09:04 charged 40 at once (14:09:06 createSession vani total_credit 40; session 28634277 left at status=Init); the trim page's ‹ at 14:09:16 went straight back to the style page with no dialog; the task list shows 「Vivid / Error / Retry」; Retry on the new task and on the old Vivid#2 opens the 「Generate for ◆ 40」 tier page, so a second tap charges again; 「Continue」 in the 「Unfinished Task」 dialog only opens the task list. Ledger: one −40 「AI Anime Video」 row at 14:09, no refund by 14:16 (615 → 575). Control: View on a finished task (Vivid#4) opened its result. On 2026-12-09 the 40 came back by itself about 3 h later (「Generation failed, credits returned」); that and the earlier 「Retry does nothing」 are left out of the body (user, 2026-12-10). Short Description changed from the draft, approved by the user 2026-12-10 (「Yes, file corrected」). Related iOS ticket DRI261882-0009 (different trigger, not a duplicate); DRI231561-0006 (Retry unusable, closed 13.1.0) no longer cited, since Retry now opens the Generate page.

**Short Description:**

```
PDR-I 16.8.6 - [AIAgent] AI Anime Video: Leaving trim after Generate takes 40 credits with no warning; Retry charges again
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Open a project with a video clip on the main track
3. Tap the video clip
4. Tap 「Effects」
5. Tap 「AI Anime Video」
6. Tap a style
7. Tap 「Generate for 40」
8. Tap the back button on the trim page
9. Tap the history icon
10. Tap 「Retry」 on the Error task
11. Check the page that opens and the credit details

Result:
40 credits are taken at Generate; leaving trim shows no warning and leaves an Error task whose Retry asks for 40 again.
摘要：按 Generate 即扣 40 點；離開裁切頁無任何提示，留下錯誤任務，其重試又要求再付 40 點。
{16.8.6_awa38_recheck_generate_for.jpg} {16.8.6_awa38_recheck_back_no_dialog.jpg} {16.8.6_awa38_recheck_error_task.jpg} {16.8.6_awa38_recheck_retry_opens_generate.jpg} {16.8.6_awa38_recheck_ledger_minus40.jpg} {16.8.6_awa38_log.txt}

Expect Result:
No charge (or an immediate refund) for a task that never started, and Retry resumes it without a new charge.
摘要：任務未開始不應扣點（或立即退回），重試應繼續原任務且不重複扣點。

Note:
Device: iPhone 17 Air / iOS 26.2.1
Basis: In-product — a failed task's credits come back (「Generation failed, credits returned」) and the Retry button's own label.
Related: DRI261882-0009 (Retry on a timed-out unfinished AI Anime task; different trigger, not a duplicate).
Spec Link: Remove AIGC Watermark PM spec, scope board (AI Anime Video is one of the feature's tools) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=0-1
<Claude Reviewed>
```

**Images:** `upload/16.8.6_awa38_recheck_*.jpg` (recheck frames, red-boxed; the original frames are in `20261210_eBug_drafts_AIGC-Watermark-R2_16.8.6_images/05_ISS-AWA-38/`)

---

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-054, TC-056 (TC-055, TC-311, TC-317, TC-323, TC-126 Blocked) | No 「AIGC Watermark」 dialog at the music Generate | KF-011: DRA262611P0229 / P0222 ended QA Propose Won't Fix (「這個的討論結果是不做，需要請PM更新一下spec.」). Table question for the next draft (Q-6, Q-8, Q-20 determined). |
| TC-063, TC-066, TC-069, TC-072, TC-075, TC-270, TC-275, TC-280, TC-285, TC-290, TC-295, TC-300, TC-305 | No AI label in the editor preview (Q-10) | The TR's RD note says previews stay badge-free: Q-10 determined, rows change at the next draft. Not an eBug (user, R2-h brief). |
| TC-156, TC-167, TC-172 (TC-168 – TC-171, TC-173 – TC-176 Blocked), TC-192, TC-197, TC-260, TC-265, TC-324 | Entries elsewhere than the rows say (Video Edit by Chat and Cinematic Reel Creator on the first layer; AI Cartoon / Sketch results stay in the editor; Music-tab ‹) | Table questions for the next draft (Q-11, Q-22 determined on iOS); not eBugs (user, R2-h brief). |
| TC-163, TC-218, TC-233 | Clip length rounded up (7.08 s → 0:08) and priced by it | Table question (Android ruling DRA262611P0343: rounding up is expected); rows change at the next draft. |
| TC-090, TC-093, TC-099, TC-101 – TC-103, TC-109, TC-111 | Model or template not offered on 16.8.6 | Blocked (test-data, n/a); table question (models) for the next draft. |
| TC-271, TC-276 | Cancelling AI Text to Speech leaves a 「Tap to Edit」 text | Table question (O-28 / O-30) for the next draft; Android filed it as DRA262611P0348 (PM, other OS). Not drafted on iOS: the reviewer may ask for an iOS PM card. |
| TC-286 | Global › Audio › AI Voice Changer ✕ leaves the main clip selected | Table question for the next draft; Android filed it as DRA262611P0349 (PM, other OS). Not drafted on iOS, as above. |
| TC-331 (TC-332, TC-333 Blocked) | No editor completion banner for an Image to Video task from Global › AI Magic | Table question (O-25: only AI Anime Video shows the banner); next draft. |
| TC-334 | A non-AI project exports with no C2PA manifest (Q-24) | Matches Q-24's assumption (nothing required of it) and the RD note (signing on eligible saves): Q-24 determined. |
| O-20 | Editor preview black after deleting an overlay clip | Not reproduced at the wrap-up recheck (O-35). Not raised. |
| O-26 | The 40 AI Anime credits came back after ~3 h | Folded into ISS-AWA-38 (QA note only; left out of the filed body, user 2026-12-10). |
| O-33 | YouTube share target writes a labelled copy before sign-in | A share needs a local file; expected. Not raised. |
| O-9, O-16, O-18, O-30, O-32 | Stale thumbnail; empty project from the Project tab; 「You might also like」 ‹ to Home; a stray audio in new projects; Vocal Gender ⓘ under the Generate button | Minor, seen once or outside the rules; recorded for the knowledge base. Not raised. |
| TC-008 | Switch value on a fresh install (Q-1) | Blocked: PowerDirector cannot be reinstalled on the QA iPhone. Q-1 not reached on iOS. |
| TC-044, TC-045, TC-052, TC-053, TC-078, TC-079 | Instagram share | Blocked (test-data): Instagram not signed in. |
| TC-121 – TC-125 | Timeline tool assets | Blocked at init (observability, Q-13 parked). |

## Reconciliation against the report

306 rows (MUI aside): 231 Pass, 40 Fail (7 defect, 33 question), 35 Blocked (15 test-data, 15 question, 5 observability); observations O-1 – O-36. 5 entries; every other failure cited, ruled or listed as a table question (above).

### Row-by-row map

| Item | Result | Became |
|---|---|---|
| O-19, O-35 (TC-159 – TC-161 Pass) | observation | ISS-AWA-34 |
| TC-117, TC-118, TC-310, TC-316, TC-322 | Fail (defect) | ISS-AWA-35 |
| O-5, O-8, O-12, O-15, O-23, O-34 | observation | ISS-AWA-36 |
| TC-259 (O-27) | Fail (defect) | ISS-AWA-37 → DRI261900P0006 |
| TC-219 (O-24, O-26) | Fail (defect) | ISS-AWA-38 → DRI261900P0007 |
| TC-054, TC-056; TC-055, TC-311, TC-317, TC-323, TC-126 | Fail / Blocked (question) | ruled: KF-011 (DRA262611P0229) |
| TC-063, 066, 069, 072, 075, 270, 275, 280, 285, 290, 295, 300, 305 | Fail (question), Q-10 | table question (Q-10 determined) |
| TC-156, TC-167, TC-172, TC-192, TC-197, TC-260, TC-265, TC-324; TC-168 – 171, 173 – 176 | Fail / Blocked (question), Q-11 / Q-22 | table question |
| TC-163, TC-218, TC-233 | Fail (question) | table question (rounding) |
| TC-271, TC-276, TC-286 | Fail (question) | table question (Android PM tickets P0348 / P0349) |
| TC-331; TC-332, TC-333 | Fail / Blocked (question) | table question (banner) |
| TC-334 | Fail (question), Q-24 | determined |
| TC-090, 093, 099, 101 – 103, 109, 111 | Blocked (test-data) | not raised (not offered) |
| TC-044, 045, 052, 053, 078, 079 | Blocked (test-data) | not raised (Instagram) |
| TC-008, TC-121 – TC-125 | Blocked at init | not raised |
| O-20 | observation | not reproduced |
| other observations | observations | not raised (above) |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1, 2, 4, 5 |
| PM | 3 |

### Filing order

| Order | Entry |
|---|---|
| 1 | **1** ISS-AWA-34 |
| 2 | **2** ISS-AWA-35 |
| 3 | **3** ISS-AWA-36 |
| 4 | **4** ISS-AWA-37 → DRI261900P0006 (after its recheck) |
| 5 | **5** ISS-AWA-38 → DRI261900P0007 (after its recheck) |
