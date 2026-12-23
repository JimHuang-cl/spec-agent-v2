# AIGC Watermark (Android) — eBug drafts, round R6 (full run, table v10), PDR-A 17.0.0 build 2612161

**Source:** pdr-spec-agent-v2 run `library/pdr/aigc-watermark/android/runs/2026-12-18-r6-full/` — round R6 of draft `drafts/20261201-130000` (approved v10 table, 333 rows, MUI aside, old run format REQ-036), 2026-12-18 08:4x → 20:29 (UTC+8) on Samsung SM-A5560 / adb R5CXA1FBTFJ, Android 17, build 17.0.0 (2612161, TR261216-0056, adb install), Stage server, account qaapp.pdra@gmail.com (Pro test subscription, bought again on the Play test sheet when it lapsed). Tally: 254 Pass, 49 Fail, 30 Blocked (see `runs/2026-12-18-r6-full/report.md`).

**Status:** drafts only, nothing filed. Filing waits for the reviewer's decisions, the account and the TR (TR261216-0056, build 17.0.0.2612161).

Rules: spec-agent-v2 `ebugs.md` step 1 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line, an image on every entry, the log excerpt on a failure-related entry, no video). Only new findings are drafted: every failure that matches an Android ticket is cited below, and tickets that ended with a ruling are not refiled.

**What is drafted:** 6 entries. Three are new on this run: ISS-AWA-42 (TC-368, Pro › My Artwork draws no Text to Image thumbnails), ISS-AWA-44 (O-4, a Video Edit by Chat result opened from its task list has no Save) and ISS-AWA-45 (O-14, My AI Music keeps stale playing rows). Three are R5 drafts that were never reviewed or filed and still reproduce on 2612161: ISS-AWA-32 (TC-126), ISS-AWA-31 (Q-22, Video Edit by Chat placement) and ISS-AWA-17 (songs without C2PA). Two candidates are left off as same-OS duplicates found by the dedupe (`dedupe.txt`): the R5 draft ISS-AWA-33 (AI Storytelling 429, O-5) = DRA262612P0225 (RDResolved, same root cause) with DRA262612P0140 (charged tasks with no video), and O-10 (Text to Video HappyWan) = DRA262612P0226 and DRA262612P0227.

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD or PM.

---

## 1. ISS-AWA-42 — Pro › My Artwork draws no Text to Image thumbnails, while AI Magic › My Artwork shows them  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-368  ·  **Reproduce:** 1/1 (waited, scrolled away and back, opened and closed the list)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** New on 2612161 (R5 TC-368 passed on 2611301). On the paid account the bottom bar's last tab is 「Pro」; its 「My Artwork」 opens a page of its own (‹ My Artwork, no tabs) with the same categories as AI Magic › My Artwork. In its Text to Image row every tile stays black (four dated Dec 18 with 「+4」, one Dec 17), after waiting, scrolling away and back, and opening and closing the Text to Image list; AI Magic › My Artwork shows the duck and the kite in the same row at the same time (its 16:9 cabin tile is also blank there: a smaller version of the same problem), and the Text to Image list opened from the row draws the duck, cabin and kite. Other rows on the Pro page (Image to Video, Reel Creator, Talking Avatar, Text to Video) draw. Logcat (logs/R6-n-20261218-201620) shows no image-load error in the case window, so no log is attached. The page's missing side margin is DRA262611P0351, another point.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Pro tab: My Artwork shows blank Text to Image thumbnails
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Sign in with a Pro account that has Text to Image results
3. Tap 「Pro」 on the bottom bar
4. Tap 「My Artwork」
5. Scroll to the 「Text to Image」 row
6. Wait 30 seconds
7. Tap 「AI Magic」 on the bottom bar
8. Tap 「My Artwork」
9. Scroll to the 「Text to Image」 row

Result:
On the Pro tab's My Artwork every Text to Image tile is black; AI Magic › My Artwork shows the same images.
摘要：Pro 分頁 My Artwork 的 Text to Image 縮圖全黑；AI Magic 那頁有顯示。
{17.0.0_awa42_pro_my_artwork.jpg} {17.0.0_awa42_ai_magic_my_artwork.jpg}

Expect Result:
Each Text to Image tile shows its image's thumbnail, as on AI Magic › My Artwork.
摘要：每個 Text to Image 縮圖都應顯示圖片，與 AI Magic › My Artwork 相同。

Note:
Device: Samsung SM-A5560 / Android 17
Related: the other rows of the same page (Image to Video, Reel Creator, Talking Avatar, Text to Video) draw their thumbnails. Worked on 16.9.0 build 2611301.
Spec Link: Remove AIGC Watermark PM spec, pm-rules (My Artwork Page) board (Image 類: thumbnail, View, Full Editor) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=0-1
<Claude Reviewed>
```

**Images:** `20261218_eBug_drafts_AIGC-Watermark-R6_17.0.0_images/01_ISS-AWA-42/`

---

## 2. ISS-AWA-44 — A Video Edit by Chat result opened with 「View」 from the tool's task list has no 「Save」  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** O-4 (seen on TC-114)  ·  **Reproduce:** 2/2 (the same task opened twice from the task list)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** Observation O-4 (KP-285). The Kling O3 task 「Video Edit by Chat - 2」 (10 s non-AI keyboard clip, prompt 「Make the background a sunny beach」, landscape 1660 × 1244 result) opened with 「View」 from Launcher › Video Edit by Chat › Recent tasks right after it finished shows a full-width 「Full Editor」 and Regenerate only, twice. The portrait Gemini task 「Video Edit by Chat - 1」 from the same list shows 「Full Editor」 + 「Save」, and the same Kling task opened through AI Magic › My Artwork › Video Edit by Chat › View shows 「Save」 too (TC-114 saved it from there). The app had already written its own gallery copy (KP-079), but that copy is not the Save the spec draws. Whether the page drops Save for a landscape result or for the first open from the task list is not settled: RD can tell from the code. The flow arrow 86-970 draws 「View」 → the result page with Share Video, 「Full Editor」 and 「Save」. No log: nothing failed.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Video Edit by Chat: Result page opened from the task list has no Save
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「Video Edit by Chat」 on the Launcher
3. Import a 10-second landscape video
4. Select 「Kling O3」
5. Type 「Make the background a sunny beach」
6. Tap 「Generate Video」
7. Wait for the task to finish in Recent tasks
8. Tap 「View」 on the task
9. Check the buttons under Share Video

Result:
Only a full-width 「Full Editor」, no 「Save」; the same task opened from My Artwork has 「Save」.
摘要：從任務列表開啟結果頁只有 Full Editor，沒有 Save；從 My Artwork 開則有。
{17.0.0_awa44_task_list_view.jpg} {17.0.0_awa44_my_artwork_view.jpg}

Expect Result:
The result page shows 「Full Editor」 and 「Save」 whichever list it is opened from, as the flow draws.
摘要：無論從哪個列表開啟，結果頁都應有 Full Editor 與 Save。

Note:
Device: Samsung SM-A5560 / Android 17
Related: a portrait Gemini Omni Flash task opened from the same task list shows Save; seen with the landscape Kling O3 result right after it finished.
Spec Link: Remove AIGC Watermark PM spec, flow arrow 86-970 (task list View, then the result page with Share Video, Full Editor and Save) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=86-970
<Claude Reviewed>
```

**Images:** `20261218_eBug_drafts_AIGC-Watermark-R6_17.0.0_images/02_ISS-AWA-44/`

---

## 3. ISS-AWA-32 — The AI Voice Changer Professional voice file carries no C2PA manifest, while the sheet says CyberLink signs it  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-126  ·  **Reproduce:** 2/2 (the voice file and the Voice Changer cache file)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** Redrafted from R5 (never reviewed), unchanged on 2612161 (KF-010). The C2PA sheet ([C2PA] GAI effects.xlsx) lists Apt1 VoiceChangerV2 (VoiceChanger) as 「有簽章 (CyberLink)」; the plain Audio VoiceChanger effect is 「無簽章」 because it is not AI. Applying the Professional voice 「Jill」 (Pro, nothing charged) wrote `AIAudioTools/U_20250224163404216/U_20250224163404216_voice_changer_preset_ENU_adult_female21_VoCh_1797568089920.m4a` (87,833 B) and `VoiceChanger/Cache/3_1797568074764.m4a` (50,555 B); c2patool 0.29.0 reads 「Error: No claim found」 for both. In the same session the AI Text to Speech mp3, the AI Anime Video clip and the AI Cartoon / AI Sketch photos each carry one CyberLink manifest (TC-123, TC-124, TC-125, TC-127 Pass). Whether an editor export carries a manifest is the separate PM question DRA262611P0322 (Q-13). No log: no step failed in the app.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] AI Voice Changer: Professional voice file carries no C2PA manifest; sheet says CyberLink-signed
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「New Project」
3. Add a video clip with speech to the main track
4. Tap the clip on the timeline
5. Tap 「Audio Tools」
6. Tap 「AI Voice Changer」
7. Tap 「Professional」
8. Tap 「Jill」
9. Tap 「Apply」
10. Wait for 「Applied」
11. Copy the new voice file in Android/data/com.cyberlink.powerdirector.DRA140225_01/files/AIAudioTools to a computer
12. Read the file's Content Credentials with c2patool

Result:
The voice file has no C2PA manifest: c2patool reports 「No claim found」.
摘要：AI 變聲產生的語音檔沒有任何 C2PA 中繼資料。
{17.0.0_awa32_jill_applied.jpg} {17.0.0_awa32_c2pa.txt}

Expect Result:
The voice file carries one C2PA manifest signed by CyberLink, as the C2PA sheet lists for VoiceChangerV2.
摘要：語音檔應帶一份 CyberLink 簽章的 C2PA，與表格中 VoiceChangerV2 相同。

Note:
Device: Samsung SM-A5560 / Android 17
Related: the Text to Speech, AI Anime Video, AI Cartoon and AI Sketch result files of the same session each carry one CyberLink manifest. Same on 16.9.0 build 2611301.
Spec Link: [C2PA] GAI effects.xlsx (row Apt1 VoiceChangerV2, 有簽章 CyberLink), the C2PA list for Jira PDRIOS-722 -
https://cyberlinkcorp.atlassian.net/browse/PDRIOS-722
<Claude Reviewed>
```

**Images:** `20261218_eBug_drafts_AIGC-Watermark-R6_17.0.0_images/03_ISS-AWA-32/`

---

## 4. ISS-AWA-45 — My AI Music keeps an earlier song's row in its playing look after another song is started  ·  Class: Functional  ·  Severity: S4  ·  Owner: RD

**Report step:** O-14 (seen on TC-343, TC-351, TC-359)  ·  **Reproduce:** 2/2 (two lists read after three songs were played)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** Observation O-14. Three songs were played one after another from My AI Music (one stopped by its stop icon, one left to end). The list then showed two (TC-351) and three (TC-359) rows at once with the pause icon II, a progress ring and a waveform with its time (00:02–00:03), while `dumpsys media.audio_flinger` listed only one MediaPlayer started. Not checked whether tapping a stale row's icon resumes or restarts it. AI Music Generator is outside the watermark feature's tool list (KF-012) but its list is walked by this table's music rows; the reviewer may drop it as out of scope. No log: nothing failed.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] My AI Music: Several rows show the playing state at once after another song is played
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「AI Magic」
3. Tap 「AI Music Generator」
4. Tap 「My AI Music」
5. Tap play on the first song
6. Tap the first song's stop icon
7. Tap play on the second song
8. Wait for the second song to end
9. Tap play on the third song
10. Check the rows of the list

Result:
Two or three rows show the pause icon, progress ring and waveform at once, though only one song plays.
摘要：同時有兩到三列顯示暫停圖示、進度圈與波形，實際只有一首在播放。
{17.0.0_awa45_my_ai_music.jpg}

Expect Result:
Only the song that is playing shows the playing state; the others go back to the play icon.
摘要：只有正在播放的歌曲顯示播放狀態，其他列應回到播放圖示。

Note:
Device: Samsung SM-A5560 / Android 17
Related: songs 10 s long, made from Global, Audio, AI Music Generator and AI Magic, AI Music Generator.
Spec Link: Remove AIGC Watermark PM spec, pm-music (Music Generator Case) board (My AI Music, where the songs are listed) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=97-1818
<Claude Reviewed>
```

**Images:** `20261218_eBug_drafts_AIGC-Watermark-R6_17.0.0_images/04_ISS-AWA-45/`

---

## 5. ISS-AWA-31 — Video and PIP Video toolbars show Video Edit by Chat as a first-layer button, not under 「Effects」 as the toolbar sheet places it  ·  Class: UX  ·  Severity: S3  ·  Owner: PM

**Report step:** TC-172, TC-178  ·  **Reproduce:** 2/2  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** Open question Q-22 filed to PM for a decision; redrafted from R5 (never reviewed), unchanged on 2612161. It was first filed inside DRA262611P0341 (E1, with Cinematic Reel Creator and 「no AI Remove」), which SAM_CHANG cancelled on 2026-11-27: 「AI Remove is a PDR-iOS-exclusive feature; PDR-A does not support it.」 The cancel was about that part only, so the placement is asked again without AI Remove. The toolbar sheet lists Video Edit by Chat under Video Toolbar › Effects 「(8/M)」 and PIP Video Toolbar › Effects 「(7/E)」. On 2612161, with the main clip (TC-172) or the overlay clip (TC-178) selected, 「Effects」 opens Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video only, and 「Video Edit by Chat」 is the first-layer button after Split. Cinematic Reel Creator's twin rows (TC-202, TC-208; named 「Reel Creator」 on 17.0.0) are the same question on the photo toolbars, filed as DRA262612P0088 (NewCreated, PM; 「PM will reconsider this entry point.」): cite it on this ticket. The selected clip not being brought in is ruled expected on DRA262611P0342. No log: nothing failed.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][UX] Timeline (Video/PIP Video): Video Edit by Chat is on the first layer, not under Effects
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Open a project with a video clip on the main track and a video clip on an overlay track
3. Tap the video clip on the main track
4. Check the toolbar's first layer
5. Tap 「Effects」 on the toolbar
6. Close the Effects menu
7. Tap the video clip on the overlay track
8. Tap 「Effects」 on the toolbar

Result:
Effects has no Video Edit by Chat on either toolbar; it is a first-layer button after Split.
摘要：兩種影片工具列的 Effects 都沒有 Video Edit by Chat，它在第一層。
{17.0.0_awa31_video_toolbar_first_layer.jpg} {17.0.0_awa31_video_effects_menu.jpg} {17.0.0_awa31_pip_video_effects_menu.jpg}

Expect Result:
Proposal: Video Edit by Chat sits under Effects on both video toolbars, as listed (PM to confirm).
摘要：建議依工具列表格放在兩種影片工具列的 Effects 底下（請 PM 確認）。

Note:
Device: Samsung SM-A5560 / Android 17
Related: open question Q-22; first asked in DRA262611P0341, cancelled for its AI Remove part only (AI Remove is iOS only). The same question for Reel Creator on the Photo and PIP Photo toolbars is DRA262612P0088.
Spec Link: PowerDirector toolbar sheet, tab 「2026/11 Auto Reframe」, Video Toolbar and PIP Video Toolbar, Effects column (Video Edit by Chat 8/M, 7/E) -
https://docs.google.com/spreadsheets/d/1OvToKsZ6tTkROzuznVnVfUfU3oRCY8SQHrMk0xGuIes/edit?gid=366131507#gid=366131507
<Claude Reviewed>
```

**Images:** `20261218_eBug_drafts_AIGC-Watermark-R6_17.0.0_images/05_ISS-AWA-31/`

---

## 6. ISS-AWA-17 — AI Music Generator songs carry no C2PA manifest, while every other AI result does  ·  Class: Functional  ·  Severity: S3  ·  Owner: PM

**Report step:** TC-119, TC-343, TC-351, TC-359  ·  **Reproduce:** 7/7 (four songs from the AI Magic tab, switch Off and On; one each from Global › Audio, Global › AI Magic and Audio › Music)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** First drafted in R2 and again in R5, never put to review; unchanged on 2612161 (KF-008). The sources disagree, so PM decides: Jira PDRA-649 puts 「result audio」 in scope and says the server always signs the metadata, and REQ-007 says every saved result carries one CyberLink manifest; but the C2PA sheet lists Ext MusicGenerator 「無簽章」, RD's scope note on DRA262611P0223 leaves 「Music Generator」 out of the feature's 15 tools, and DRA262611P0229 / P0222 (music dialog, spoken clip) ended Won't Fix: 「這個的討論結果是不做，需要請PM更新一下spec.」 The reviewer may instead drop it as covered by that ruling. On 2612161 every song read (Music/cyberlink/PowerDirector/AI Music Generator, the app's own copy, KP-087) gives 「No claim found」; in the same session images, videos and the AI Text to Speech mp3 carry one CyberLink manifest, and a project exported with a song is labelled and signed (TC-061, TC-062). No log: nothing failed in the app.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] AI Music Generator: Generated songs carry no C2PA manifest (Content Credentials)
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「AI Magic」
3. Tap 「AI Music Generator」
4. Tap 「Try It Now」
5. Tap the chips Acoustic, Dreamy and Cooking
6. Tap 「Generate for 10」
7. Wait for the songs in My AI Music
8. Copy a song from Music/cyberlink/PowerDirector/AI Music Generator to a computer
9. Read the song's Content Credentials with c2patool

Result:
No song has a C2PA manifest: c2patool reports 「No claim found」, switch On or Off, from every entry.
摘要：所有產生的歌曲都沒有 C2PA 中繼資料，開關開或關、任何入口都一樣。
{17.0.0_awa17_my_ai_music.jpg} {17.0.0_awa17_c2pa.txt}

Expect Result:
Proposal: saved songs carry one CyberLink-signed C2PA manifest, like other AI results (PM to confirm).
摘要：建議歌曲與其他 AI 結果一樣帶一份 CyberLink 簽章的 C2PA（請 PM 確認）。

Note:
Device: Samsung SM-A5560 / Android 17
Related: the C2PA sheet lists Ext MusicGenerator as unsigned, and the RD scope list on DRA262611P0223 leaves Music Generator out of the feature, so PM decides which applies. DRA262611P0229 and DRA262611P0222 (music dialog, spoken clip) ended Won't Fix.
Spec Link: Jira PDRA-649 (scope: result video, result image, result audio; meta data server side always signs) -
https://cyberlinkcorp.atlassian.net/browse/PDRA-649
<Claude Reviewed>
```

**Images:** `20261218_eBug_drafts_AIGC-Watermark-R6_17.0.0_images/06_ISS-AWA-17/`

---

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-054, TC-057, TC-343, TC-351, TC-359 (dialog step); TC-055, TC-056, TC-128, TC-344, TC-345, TC-352, TC-353, TC-360, TC-361 Blocked upstream | Music 「Generate」 opens no 「AIGC Watermark」 dialog with the switch Off | DRA262611P0229 ended QA Propose Won't Fix as a ruling (KF-011: 「這個的討論結果是不做，需要請PM更新一下spec.」). Dropped, not refiled. |
| O-5 (TC-032, TC-033, TC-034, TC-110 Blocked) | AI Storytelling fails 2 of 2 after one HTTP 429 status poll; 2 × 25 credits kept (no returned row at 20:33, 9.6 h later) | DRA262612P0225 (RDResolved, filed on 2612111: RD's root cause is this 0.5 s My Creation polling and 429; still 2 of 2 on 2612161) and DRA262612P0140 (Assigned: charged tasks open support instead of a video). The server finishes the story (FCM 「almost ready」), so the credits bought a story the app lost: covered by those two. Left off (the R5 draft ISS-AWA-33 is dropped); information only, not commented on. |
| O-10 (TC-228) | Text to Video: HappyWan Prime cannot be picked, HappyWan models show no price | DRA262612P0227 and DRA262612P0226 (both Assigned, 2612151). Left off. |
| TC-202, TC-208 | Cinematic Reel Creator (「Reel Creator」) not under Effects on the photo toolbars (Q-22) | DRA262612P0088 (NewCreated, PM; the R4 draft ISS-CRA-08 as filed; SAM_CHANG 2026-12-08: 「PM will reconsider this entry point.」). Cited. |
| TC-173, TC-179, TC-203, TC-209 | Clip-toolbar entries do not take the selected clip or photo | DRA262611P0342 cancelled as a ruling (「Expected behavior; only the entry point is provided for promotion.」, KP-171). Rows change at the next draft. |
| TC-064, TC-067, TC-070, TC-073, TC-076, TC-295, TC-301, TC-307, TC-313, TC-319, TC-325, TC-331, TC-337 | No AI label in the editor preview (Q-10) | DRA262611P0224 (open, PM). Cited. |
| TC-157 and the export manifest steps of the rows above | Editor exports carry one CyberLink manifest Off and On (Q-13) | DRA262611P0322 (open, PM). Cited. |
| TC-008 | Switch On after a reset (pm clear), now also on Free (Q-1, O-17) | DRA262611P0227 (open, PM). Cited. |
| TC-272, TC-273, TC-278, TC-279 | Text to Image from Photo / PIP Photo › Tools drops the photo selection | DRA262611P0345 (open). Cited. |
| TC-283, TC-289 | AI Cartoon / AI Sketch results not in My Artwork | DRA262611P0346 (open, PM). Cited. |
| TC-284, TC-285, TC-290, TC-291 | Leaving AI Cartoon / AI Sketch at the photo step lands in an empty editor | DRA262611P0347 (open, PM). Cited. |
| TC-296, TC-297, TC-302, TC-303 | Leaving Text to Speech keeps the added title | DRA262611P0348 (open, PM). Cited. |
| TC-314, TC-315 | Leaving Global › Audio › AI Voice Changer leaves the clip selected | DRA262611P0349 (open, PM). Cited. |
| TC-367 | Back from ☰ Menu › My Artwork lands on Home | DRA262611P0350 (open, PM). Cited. |
| TC-159 | Entries missing from requirements.md › Entry points | Analysis gap (spec-addition) for the next draft, not an app bug. |
| O-8 | Image to Video Vidu Q2 failed 2 of 2 (「applyEffect status: Error null」), each 15 returned within a minute | Server-side provider failure; the app's failure handling and refund worked (KP-120, KP-007). Not a defect of this build. |
| O-13 | Stage credit system down 17:03–17:40: pills 「--」 and Text to Image 「Generate image」 did nothing on two taps, no message | Stage server outage on the account's token refresh (KP-067); seen once, cleared by a relaunch, no client step that repeats it. Recorded as knowledge (I-362); raise only if it reproduces with the server up. |
| O-16 | Image to Video Pixverse V6 stuck 「1 minute left…」 ~45 min, then 「External Error」 4000 and +20 returned | Server-side task hang; the app failed it and the credits came back (KP-288). Not a defect of this build. |
| O-15 | Banner View › Back › Back ends on the Launcher, not the editor | No spec rule; knowledge (KP-287, supersedes KP-115). |
| TC-029 – TC-031, TC-109; TC-092, TC-095, TC-101, TC-103 – TC-105; TC-120 | Tool or model not offered on 2612161 | Blocked (test-data, n/a). |
| TC-044, TC-045, TC-052, TC-053, TC-079, TC-080 | Instagram share | Blocked (test-data): Instagram not installed on the SM-A5560. |

## Reconciliation against the run

333 rows: 254 Pass, 49 Fail (36 `question`, 12 `defect`, 1 `spec-addition`), 30 Blocked (17 test-data, 13 defect); observations O-1 – O-17. 6 entries; every other failure cited or ruled (above).

### Row-by-row map

| Item | Result | Became |
|---|---|---|
| TC-368 | Fail (defect) | ISS-AWA-42 |
| O-4 (TC-114 Pass) | observation | ISS-AWA-44 |
| TC-126 | Fail (defect) | ISS-AWA-32 |
| O-14 (TC-343, TC-351, TC-359) | observation | ISS-AWA-45 |
| TC-172, TC-178 | Fail (question), Q-22 | ISS-AWA-31 |
| TC-119, TC-343, TC-351, TC-359 (song C2PA step) | Fail (defect) | ISS-AWA-17 |
| TC-054, TC-057, TC-343, TC-351, TC-359 (dialog step) | Fail (defect) | ruled Won't Fix: DRA262611P0229 |
| TC-055, TC-056, TC-128, TC-344, TC-345, TC-352, TC-353, TC-360, TC-361 | Blocked (defect, upstream) | ruled Won't Fix: DRA262611P0229 |
| O-5 (TC-032, TC-033, TC-034, TC-110 Blocked defect) | observation | same-OS: DRA262612P0225, DRA262612P0140 |
| O-10 (TC-228 Pass) | observation | same-OS: DRA262612P0227, DRA262612P0226 |
| TC-202, TC-208 | Fail (question), Q-22 | cited: DRA262612P0088 |
| TC-173, TC-179, TC-203, TC-209 | Fail (question) | ruled: DRA262611P0342 |
| TC-064, TC-067, TC-070, TC-073, TC-076 | Fail (question), Q-10 | cited: DRA262611P0224 |
| TC-295, TC-301, TC-307, TC-313, TC-319, TC-325, TC-331, TC-337 | Fail (question), Q-10 / Q-13 | cited: DRA262611P0224, DRA262611P0322 |
| TC-157 | Fail (question), Q-13 | cited: DRA262611P0322 |
| TC-008 | Fail (question), Q-1 | cited: DRA262611P0227 |
| TC-272, TC-273, TC-278, TC-279 | Fail (defect) | cited: DRA262611P0345 |
| TC-283, TC-289 | Fail (question) | cited: DRA262611P0346 |
| TC-284, TC-285, TC-290, TC-291 | Fail (question) | cited: DRA262611P0347 |
| TC-296, TC-297, TC-302, TC-303 | Fail (question) | cited: DRA262611P0348 |
| TC-314, TC-315 | Fail (question) | cited: DRA262611P0349 |
| TC-367 | Fail (question) | cited: DRA262611P0350 |
| TC-159 | Fail (spec-addition) | analysis gap |
| TC-029, TC-030, TC-031, TC-109, TC-092, TC-095, TC-101, TC-103, TC-104, TC-105, TC-120 | Blocked (test-data) | not raised (not offered) |
| TC-044, TC-045, TC-052, TC-053, TC-079, TC-080 | Blocked (test-data) | not raised (Instagram) |
| O-1, O-2, O-3, O-6, O-7, O-9, O-11, O-12, O-15, O-17 | observations (knowledge) | knowledge (inbox I-341 – I-368) |
| O-8, O-13, O-16 | observations (environment) | not raised (above) |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1, 2, 3, 4 |
| PM | 5, 6 |

### Filing order

| Order | Entry |
|---|---|
| 1 | ISS-AWA-42 |
| 2 | ISS-AWA-44 |
| 3 | ISS-AWA-32 |
| 4 | ISS-AWA-45 |
| 5 | ISS-AWA-31 |
| 6 | ISS-AWA-17 |
