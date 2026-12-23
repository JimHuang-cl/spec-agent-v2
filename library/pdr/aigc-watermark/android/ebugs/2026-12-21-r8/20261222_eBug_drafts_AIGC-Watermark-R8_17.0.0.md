# AIGC Watermark (Android) — eBug drafts, round R8 (full run, table v10, old run format), PDR-A 17.0.0 build 2612161

**Source:** pdr-spec-agent-v2 run `library/pdr/aigc-watermark/android/runs/2026-12-21-r8-full/` — round R8 of draft `drafts/20261201-130000` (approved v10 table, 333 rows, MUI aside, old run format as R6: no briefs, no carry, no replay, every generation waited for in place; REQ-058), 2026-12-21 17:43 → 2026-12-22 03:58 (UTC+8) on Samsung SM-A5560 / adb R5CXA1FBTFJ, Android 17, build 17.0.0 (2612161, TR261216-0056), Stage server, account qaapp.pdra@gmail.com (Pro test subscription, bought again on the Play test sheet when it lapsed). Tally: 255 Pass, 48 Fail, 30 Blocked, nothing carried (see `runs/2026-12-21-r8-full/report.md`).

**Status:** drafts only, nothing filed. Filing waits for the reviewer's decisions, the account and the TR (TR261216-0056, build 17.0.0.2612161). This batch replaces the R7 batch (`ebugs/2026-12-19-r7/`) and the R6 batch (`ebugs/2026-12-18-r6/`), same build, neither reviewed nor filed: review this one only.

Rules: spec-agent-v2 `ebugs.md` step 1 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line, an image on every entry, the log excerpt on a failure-related entry, no video). Only new findings are drafted: every failure that matches an Android ticket is cited below, and tickets that ended with a ruling are not refiled.

**What is drafted:** 9 entries. Two are new on this run: ISS-AWA-50 (O-8: a tap on a Cinematic template's cover in Reel Creator swaps in Cover Story and drops the picked photo, 4/4) and ISS-AWA-51 (O-13 – O-15: after a song from the editor's AI Music Generator the app opens My AI Music by itself, and Back twice shows an empty generator page, 3/3). Four earlier drafts were seen again on R8: ISS-AWA-32 (TC-126, Voice Changer file unsigned), ISS-AWA-45 (My AI Music rows left in the playing look, TC-359's screenshot), ISS-AWA-31 (Q-22, Video Edit by Chat placement) and ISS-AWA-17 (songs without C2PA). ISS-AWA-42 is redrafted with what R8 saw (a whole earlier day of Text to Image tiles blank on both My Artwork pages, not only the Pro tab's). Two are kept, not seen on R8: ISS-AWA-46 (Talking Avatar's Voice Changer sheet empty: it opened filled on R8, O-9) and ISS-AWA-44 (R8 again opened the result from My Artwork, not the task list). AI Storytelling failed 3/3 again (TC-032 – TC-034, TC-110 Blocked, O-3) with 75 credits not refunded ~8 h later: cited on DRA262612P0140 and DRA262612P0225 (`dedupe.txt`), not redrafted.

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD or PM.

---

## 1. ISS-AWA-50 — Reel Creator: a tap on the template cover of a Cinematic template's media page swaps in another template and drops the picked photo  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** O-8 (seen on TC-198, TC-196)  ·  **Reproduce:** 4/4 (3 from Editor › Global › AI Magic › Reel Creator, 1 from Launcher › AI Magic tab › Reel Creator)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** New on R8 (O-8, finding): R7 never pressed the cover. On the Micro Cinema media page (the camera photo picked, 「Your media 1/1」, 「Generate ◆ 48」) a tap on the template cover (`reelCreatorPreviewCover`) replaces the page with Cover Story's media page (Year-End Recap, 「Photos & Videos · 1:00」, 「Your media 0/40」, a Language row, Generate disabled); the picked photo is gone. Back then goes to Cover Story's Add Media (All / Video / Photo) and on to the Micro Cinema preview, whose 「Use」 now opens the Photos & Videos picker (multi-select 0/40) instead of the one-photo picker. Same from both entries, so it is Reel Creator's own behaviour, not this table's: no AIGC Watermark row covers it, and it belongs with the Reel Creator tables (the reviewer may move it there). The Reel Creator Design draws the cover as the template's thumbnail and gives it no action; nothing on the board switches template from the media page. Nothing was charged (pill 412 throughout). No log: no error line in the window, nothing failed.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator (Cinematic): Template cover tap opens another template and drops the photo
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「AI Magic」 on the bottom bar
3. Tap 「Reel Creator」
4. Tap the 「Micro Cinema」 template under Cinematic
5. Tap 「Use」
6. Tap a photo
7. Tap the template cover at the top left of the media page

Result:
Cover Story's media page opens (Your media 0/40, Generate disabled); the picked photo is gone.
摘要：點範本封面後變成 Cover Story 範本的素材頁（0/40，Generate 不可按），已選的照片被移除。
{17.0.0_awa50_media_page_picked.jpg} {17.0.0_awa50_after_cover_tap.jpg}

Expect Result:
The media page stays on Micro Cinema with the picked photo; the cover shows the template's sample or does nothing.
摘要：素材頁應維持 Micro Cinema 與已選照片；封面只顯示範本預覽或無動作。

Note:
Device: Samsung SM-A5560 / Android 17
Related: the same from Editor, Global toolbar, AI Magic, Reel Creator. After Back, the Micro Cinema preview's Use opens the Photos & Videos picker (0/40) instead of the one-photo picker. No credits are taken.
Spec Link: Reel Creator Design, section Reel Creator_26.11 (media page 「Your media」, the template cover as a thumbnail with no action) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-37776
<Claude Reviewed>
```

**Images:** `20261222_eBug_drafts_AIGC-Watermark-R8_17.0.0_images/01_ISS-AWA-50/`

---

## 2. ISS-AWA-51 — AI Music Generator from the editor: after a song, the app opens My AI Music by itself and Back twice shows an empty AI Music Generator page  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** O-13, O-14, O-15 (seen after TC-343, TC-351, TC-359)  ·  **Reproduce:** 3/3 (one from each editor entry: Global › Audio, Global › AI Magic, Audio › Music)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** New on R8 (O-13 – O-15, findings). After 「Generate for ◆ 5」 the generating popup closes by itself about 10 s later and My AI Music opens with the new song (no tap). System Back from that My AI Music shows the AI Music Generator form; a second Back shows a second AI Music Generator page with only its top bar (‹, title, a stale credit pill, history icon) and an empty body (`fragment_container` empty, no chips, sliders or Generate) for at least 5 s; its ‹ then goes to the editor (or to the Music library from the Audio › Music entry). Opening My AI Music with the history icon instead and pressing Back twice shows the form and then the editor, so the automatic jump seems to stack a second generator page. The songs themselves were made and charged once (◆5 each). AI Music Generator is outside the watermark tool list (KF-012) but this table's music rows walk it; the reviewer may move it to a music table. No log: logcat shows only the two `onKeyDown(KEYCODE_BACK)` on AIMusicGeneratorActivity, no error.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] AI Music Generator (Editor): Back twice after a song shows an empty generator page
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「New Project」
3. Add a video clip to the main track
4. Tap 「Audio」 on the toolbar
5. Tap 「AI Music Generator」
6. Tap the chips Comedy, Euphoric and Christmas
7. Tap 「Generate for 5」
8. Wait for My AI Music to open by itself
9. Tap the system Back button
10. Tap the system Back button

Result:
An AI Music Generator page with only its top bar and an empty body is shown, instead of the editor.
摘要：第二次返回後出現只有標題列、內容空白的 AI Music Generator 頁面，而不是回到編輯器。
{17.0.0_awa51_empty_generator.jpg} {17.0.0_awa51_empty_generator_music_tab.jpg}

Expect Result:
The second Back returns to the editor, as after opening My AI Music with the history icon.
摘要：第二次返回應回到編輯器（與用歷史圖示開啟 My AI Music 時相同），不應出現空白頁。

Note:
Device: Samsung SM-A5560 / Android 17
Related: the same from Global, AI Magic, AI Music Generator and from Audio, Music, AI Music Generator (there the empty page's ‹ goes to the Music library). Opening My AI Music with the history icon and pressing Back twice works.
Spec Link: Remove AIGC Watermark PM spec, pm-music (Music Generator Case) board (generating popup, My AI Music) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=97-1818
<Claude Reviewed>
```

**Images:** `20261222_eBug_drafts_AIGC-Watermark-R8_17.0.0_images/02_ISS-AWA-51/`

---

## 3. ISS-AWA-32 — The AI Voice Changer Professional voice file carries no C2PA manifest, while the sheet says CyberLink signs it  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-126  ·  **Reproduce:** 4/4 (R5, R6, R7 and R8)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** **R8:** seen again (TC-126, Fail defect): the Jill voice of 「Project 12-21(4)」, applied 21:30:28, reads 「No claim found」; the R7 frames are kept (same build). Redrafted from R6 (never reviewed), seen again on R7 (KF-010). The C2PA sheet ([C2PA] GAI effects.xlsx) lists Apt1 VoiceChangerV2 (VoiceChanger) as 「有簽章 (CyberLink)」; the plain Audio VoiceChanger effect is 「無簽章」 because it is not AI. On R7, applying the Professional voice 「Jill」 (Pro, nothing charged) wrote `AIAudioTools/U_20250224163404216/U_20250224163404216_voice_changer_preset_ENU_adult_female21_VoCh_1797609719132.m4a` (87,833 B); c2patool 0.29.0 reads 「Error: No claim found」. In the same segment the AI Text to Speech and AI Anime Video assets each carry one CyberLink manifest (TC-123, TC-127 Pass). Whether an editor export carries a manifest is the separate PM question DRA262611P0322 (Q-13). No log: no step failed in the app.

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
Related: the Text to Speech and AI Anime Video result files of the same session each carry one CyberLink manifest. Same on 16.9.0 build 2611301.
Spec Link: [C2PA] GAI effects.xlsx (row Apt1 VoiceChangerV2, 有簽章 CyberLink), the C2PA list for Jira PDRIOS-722 -
https://cyberlinkcorp.atlassian.net/browse/PDRIOS-722
<Claude Reviewed>
```

**Images:** `20261222_eBug_drafts_AIGC-Watermark-R8_17.0.0_images/03_ISS-AWA-32/`

---

## 4. ISS-AWA-45 — My AI Music keeps earlier songs' rows in their playing look after another song is started  ·  Class: Functional  ·  Severity: S4  ·  Owner: RD

**Report step:** TC-359 (R6 O-14; seen on TC-343, TC-351, TC-359)  ·  **Reproduce:** 4/4 (R6 twice, R7 once, R8 once)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** **R8:** seen again: TC-359-play (03:25 on 12-22) shows the three Dec 22 rows with the pause icon and a waveform at once while only the newest plays; the frame is R8's. R6 observation O-14, seen again on R7: TC-359's screenshot (06:57, after the TC-343 and TC-351 songs had been played from the same list) shows all three Dec 19 rows with the pause icon II and a waveform at once (one with a progress ring at 00:01), while only one song plays. Not checked whether tapping a stale row's icon resumes or restarts it. AI Music Generator is outside the watermark feature's tool list (KF-012) but its list is walked by this table's music rows; the reviewer may drop it as out of scope. No log: nothing failed.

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
Two or three rows show the pause icon and waveform at once, though only one song plays.
摘要：同時有兩到三列顯示暫停圖示與波形，實際只有一首在播放。
{17.0.0_awa45_my_ai_music_r8.jpg}

Expect Result:
Only the song that is playing shows the playing state; the others go back to the play icon.
摘要：只有正在播放的歌曲顯示播放狀態，其他列應回到播放圖示。

Note:
Device: Samsung SM-A5560 / Android 17
Related: songs 10 s long, made from Global, Audio, AI Music Generator; Global, AI Magic, AI Music Generator; and Audio, Music, AI Music Generator.
Spec Link: Remove AIGC Watermark PM spec, pm-music (Music Generator Case) board (My AI Music, where the songs are listed) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=97-1818
<Claude Reviewed>
```

**Images:** `20261222_eBug_drafts_AIGC-Watermark-R8_17.0.0_images/04_ISS-AWA-45/`

---

## 5. ISS-AWA-31 — Video and PIP Video toolbars show Video Edit by Chat as a first-layer button, not under 「Effects」 as the toolbar sheet places it  ·  Class: UX  ·  Severity: S3  ·  Owner: PM

**Report step:** TC-172, TC-178  ·  **Reproduce:** 3/3 (R6, R7, R8)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** **R8:** unchanged (TC-172, TC-178 Fail question: Video Edit by Chat between Split and Volume on both toolbars' first layer); the R7 frames are kept. Open question Q-22 filed to PM for a decision; redrafted from R6 (never reviewed), unchanged on R7. It was first filed inside DRA262611P0341 (E1, with Cinematic Reel Creator and 「no AI Remove」), which SAM_CHANG cancelled on 2026-11-27: 「AI Remove is a PDR-iOS-exclusive feature; PDR-A does not support it.」 The cancel was about that part only, so the placement is asked again without AI Remove. The toolbar sheet lists Video Edit by Chat under Video Toolbar › Effects 「(8/M)」 and PIP Video Toolbar › Effects 「(7/E)」. On 2612161, with the main clip (TC-172) or the overlay clip (TC-178) selected, 「Effects」 opens Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video only, and 「Video Edit by Chat」 is the first-layer button after Split. Cinematic Reel Creator's twin rows (TC-202, TC-208; named 「Reel Creator」 on 17.0.0) are the same question on the photo toolbars, filed as DRA262612P0088 (NewCreated, PM): cite it on this ticket. The selected clip not being brought in is ruled expected on DRA262611P0342. No log: nothing failed.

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

**Images:** `20261222_eBug_drafts_AIGC-Watermark-R8_17.0.0_images/05_ISS-AWA-31/`

---

## 6. ISS-AWA-17 — AI Music Generator songs carry no C2PA manifest, while every other AI result does  ·  Class: Functional  ·  Severity: S3  ·  Owner: PM

**Report step:** TC-119, TC-343, TC-351, TC-359  ·  **Reproduce:** 7/7 on R7 (four songs from the AI Magic tab, switch Off and On; one each from Global › Audio, Global › AI Magic and Audio › Music); 4/4 on R8 (TC-119, TC-343, TC-351, TC-359)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** **R8:** unchanged: every song read on R8 (TC-119, TC-343, TC-351, TC-359) gives 「No claim found」; the R7 frames are kept. First drafted in R2, again in R5 and R6, never put to review; unchanged on R7 (KF-008). The sources disagree, so PM decides: Jira PDRA-649 puts 「result audio」 in scope and says the server always signs the metadata, and REQ-007 says every saved result carries one CyberLink manifest; but the C2PA sheet lists Ext MusicGenerator 「無簽章」, RD's scope note on DRA262611P0223 leaves 「Music Generator」 out of the feature's 15 tools, and DRA262611P0229 / P0222 (music dialog, spoken clip) ended Won't Fix: 「這個的討論結果是不做，需要請PM更新一下spec.」 The reviewer may instead drop it as covered by that ruling. On R7 every song read (Music/cyberlink/PowerDirector/AI Music Generator, the app's own copy, KP-087) gives 「No claim found」; in the same session images, videos and the AI Text to Speech asset carry one CyberLink manifest, and a project exported with a song is labelled and signed (TC-061). No log: nothing failed in the app.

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

**Images:** `20261222_eBug_drafts_AIGC-Watermark-R8_17.0.0_images/06_ISS-AWA-17/`

---

## 7. ISS-AWA-42 — My Artwork draws no thumbnails for a whole day of Text to Image results (Pro tab on R6; Pro tab and AI Magic tab on R8)  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-368 (R6 Fail; R8 Pass on the row's own check, the blank group seen on both pages)  ·  **Reproduce:** 2/2 (R6 1/1, the Pro page only; R8 1/1, the Dec 21 group on both pages)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** Redrafted from R6 / R7 (same build, never reviewed) with what R8 saw. R6: on the Pro tab's My Artwork every Text to Image tile stayed black (four dated Dec 18 with 「+4」, one Dec 17) after waiting, scrolling and reopening, while AI Magic › My Artwork drew them. R8 (TC-364 / TC-368, 03:3x on Dec 22): the Dec 22 Text to Image tiles (duck, cabin, kite) draw on both pages, but the whole Dec 21 group (the R8-b tulip, village, teapot and sunflower images, all still in the gallery) is an empty black band with only its 「Dec 21」 tag, on the AI Magic tab and on the Pro page alike. So the blank tiles are not the Pro page's alone: an earlier day's Text to Image group stops drawing. Other categories (Image to Video, Reel Creator, Talking Avatar, Text to Video) draw on both pages. R7 carried TC-368 under DRA262611P0351, which is the Pro tab's side margin, not this. New on 2612161 (R5 passed on 2611301). No image-load error in the case windows, so no log.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] My Artwork: Text to Image thumbnails of an earlier day stay blank
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Sign in with a Pro account that has Text to Image results from two different days
3. Tap 「AI Magic」 on the bottom bar
4. Tap 「My Artwork」
5. Scroll to the 「Text to Image」 row
6. Wait 30 seconds
7. Tap 「Pro」 on the bottom bar
8. Tap 「My Artwork」
9. Scroll to the 「Text to Image」 row

Result:
The earlier day's Text to Image group shows only its date tag over a blank band on both pages; today's tiles are drawn.
摘要：較早一天的 Text to Image 群組在兩個 My Artwork 頁面都只顯示日期、縮圖空白；當天的縮圖正常。
{17.0.0_awa42_ai_magic_my_artwork_r8.jpg} {17.0.0_awa42_pro_my_artwork_r8.jpg} {17.0.0_awa42_pro_my_artwork_r6.jpg}

Expect Result:
Each Text to Image tile shows its image's thumbnail, whatever its day and on either page.
摘要：每個 Text to Image 縮圖都應顯示圖片，不論日期與頁面。

Note:
Device: Samsung SM-A5560 / Android 17
Related: on 2026-12-18 the Pro page showed every Text to Image tile blank while AI Magic, My Artwork drew them (third image). The other rows of both pages draw their thumbnails. Worked on 16.9.0 build 2611301.
Spec Link: Remove AIGC Watermark PM spec, pm-rules (My Artwork Page) board (Image 類: thumbnail, View, Full Editor) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=0-1
<Claude Reviewed>
```

**Images:** `20261222_eBug_drafts_AIGC-Watermark-R8_17.0.0_images/07_ISS-AWA-42/`

---

## 8. ISS-AWA-46 — Talking Avatar opened from an audio clip: its 「Voice Changer」 sheet opens empty, with no loading indicator, after a launch  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-252 (R7 O-16; R8 O-9)  ·  **Reproduce:** 3/4 (3/3 on R7 after a launch; 0/1 on R8, O-9)  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** **R8: not reproduced.** On R8 the sheet opened filled at once (TC-252 Pass, 00:51 on 12-22, O-9), about 3 h after the app's last launch and after the editor's AI Voice Changer had been used in R8-g, which R7 found fills it. So it is intermittent (3/3 opens after a launch on R7, 0/1 on R8); the reviewer may hold it for a recheck right after a launch. New on R7: R6 on the same build saw the sheet filled at once (it had used the editor's own AI Voice Changer earlier in that session). On the audio-clip entry, Step 2/2 「Edit the Voice and Format」 › 「Voice Changer」 opens the 「AI Voice Changer」 sheet with only its title, the adjust and delete icons and a disabled Apply: no Effect / Professional / Mellow / Bright tabs, no voices and no spinner. It stayed empty for 12 s and 15 s and once for over 2 min (the replay's three tab presses landed on nothing). Opening the editor's Audio Tools › AI Voice Changer (its list loaded in under 10 s) filled the Talking Avatar sheet at once; after a relaunch the sheet filled by itself within 45 s. Once filled, every control worked (tabs, Jill's sample, adjust Filter, delete, ✕) and no credits were taken (255 before and after). Logcat shows no error or failed request for the voice list, only `GetVoiceTask: Voice pagination finished with count: accumulated=183` lines; the sheet seems to wait for the whole paginated list with nothing on screen. The expectation is team rule R-065 (REQ-015: every control of a non-primary entry responds as from the primary entry, with no empty state); the primary Talking Avatar entry starts By Text, so the editor's AI Voice Changer is the comparison. The Audio toolbar entry's missing By Text / By Voice switch is DRA262611P0344, another point.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Talking Avatar (Audio clip): Voice Changer sheet opens empty with no loading indicator
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「New Project」
3. Add a voice recording to an audio track
4. Tap the audio clip on the timeline
5. Tap 「Talking Avatar」 on the toolbar
6. Tap 「Continue」
7. Tap 「Voice Changer」
8. Wait 15 seconds

Result:
The Voice Changer sheet stays empty, with no tabs, voices or loading indicator, for up to 45 seconds.
摘要：Voice Changer 面板開啟後空白（無分頁、聲音或載入提示），最多 45 秒。
{17.0.0_awa46_vc_empty.jpg} {17.0.0_awa46_vc_filled_45s.jpg} {17.0.0_awa46_log.txt}

Expect Result:
The sheet shows its tabs and voices, or a loading indicator until they load (team rule R-065).
摘要：面板開啟時應顯示分頁與聲音，或在載入完成前顯示載入提示，與編輯器的 AI 變聲相同。

Note:
Device: Samsung SM-A5560 / Android 17
Related: after a relaunch the sheet stayed empty at 15 seconds and filled by 45 seconds; opening the editor's AI Voice Changer first fills it at once. Once filled, every tab, voice and icon works and no credits are taken.
Spec Link: PowerDirector toolbar sheet, tab 「2026/11 Auto Reframe」, Audio Toolbar (Talking Avatar on the first layer); team rule R-065 (every control of a non-primary entry responds as from the primary entry, no empty state) -
https://docs.google.com/spreadsheets/d/1OvToKsZ6tTkROzuznVnVfUfU3oRCY8SQHrMk0xGuIes/edit?gid=366131507#gid=366131507
<Claude Reviewed>
```

**Images:** `20261222_eBug_drafts_AIGC-Watermark-R8_17.0.0_images/08_ISS-AWA-46/`

---

## 9. ISS-AWA-44 — A Video Edit by Chat result opened with 「View」 from the tool's task list has no 「Save」  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** R6 O-4 (seen on TC-114)  ·  **Reproduce:** 2/2 on R6 (the same task opened twice from the task list); not repeated on R7  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** **R8:** not repeated: TC-114 opened the Kling O3 result from My Artwork again (Save shown), not from the task list, as on R7. Kept from R6 (same build, never reviewed). R7's TC-114 opened the Kling O3 result through AI Magic › My Artwork (KP-285), where Save shows, and did not open it from the task list, so R7 neither confirms nor clears it; recheck before filing if the reviewer wants an R7 sighting. Seen on R6: the Kling O3 task 「Video Edit by Chat - 2」 (landscape 1660 × 1244 result) opened with 「View」 from Launcher › Video Edit by Chat › Recent tasks right after it finished shows a full-width 「Full Editor」 and no 「Save」, twice; the portrait Gemini task from the same list shows Save, and the same Kling task opened from My Artwork shows Save. The flow arrow 86-970 draws 「View」 → the result page with Share Video, 「Full Editor」 and 「Save」. No log: nothing failed.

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

**Images:** `20261222_eBug_drafts_AIGC-Watermark-R8_17.0.0_images/09_ISS-AWA-44/`

---

## Not raised (cited, ruled or held)

| Item | What | Why |
|---|---|---|
| TC-032, TC-033, TC-034, TC-110 (Blocked defect); O-3 | AI Storytelling: three stories fail on the app's 0.5 s polling (HTTP 429), 「View Details」 › 「Need Help?」; 3 × 25 credits charged and not refunded by 04:01 on 12-22 (~8 h; Credit Details and every logcat history read) | DRA262612P0225 (RDResolved: RD's root cause is this polling; still 3/3 on 2612161) and DRA262612P0140 (Assigned: charged tasks with no playable video, the credits kept). Cited, not redrafted; the missing refund is the point of P0140. |
| TC-054, TC-057, TC-343, TC-351, TC-359 (dialog step); TC-055, TC-056, TC-128, TC-344, TC-345, TC-352, TC-353, TC-360, TC-361 Blocked upstream | Music 「Generate」 opens no 「AIGC Watermark」 dialog with the switch Off | DRA262611P0229 ended QA Propose Won't Fix as a ruling (KF-011). Dropped, not refiled. |
| TC-202, TC-208 | Reel Creator not under Effects on the photo toolbars (Q-22) | DRA262612P0088 (NewCreated, PM). Cited. |
| TC-173, TC-179, TC-203, TC-209 | Clip-toolbar entries do not take the selected clip or photo | DRA262611P0342 cancelled as a ruling (KP-171). Rows change at the next draft. |
| TC-064, TC-067, TC-070, TC-073, TC-076, TC-295, TC-301, TC-307, TC-313, TC-319, TC-325, TC-331, TC-337 | No AI label in the editor preview (Q-10) | DRA262611P0224 (NewCreated, PM). Cited. |
| TC-157 and the export manifest steps of the rows above | Editor exports carry one CyberLink manifest Off and On (Q-13) | DRA262611P0322 (NewCreated, PM). Cited. |
| TC-008 | Switch On after a reset (pm clear), Pro recognised (Q-1) | DRA262611P0227 (NewCreated, PM). Cited. |
| TC-272, TC-273, TC-278, TC-279 | Text to Image from Photo / PIP Photo › Tools drops the photo selection | DRA262611P0345 (NewCreated). Cited. |
| TC-283, TC-289 | AI Cartoon / AI Sketch results not in My Artwork | DRA262611P0346 (NewCreated, PM). Cited. |
| TC-284, TC-285, TC-290, TC-291 | Leaving AI Cartoon / AI Sketch at the photo step lands in an empty editor | DRA262611P0347 (NewCreated, PM). Cited. |
| TC-296, TC-297, TC-302, TC-303 | Leaving Text to Speech keeps the added title | DRA262611P0348 (NewCreated, PM). Cited. |
| TC-314, TC-315 | Leaving Global › Audio › AI Voice Changer leaves the clip selected | DRA262611P0349 (NewCreated, PM). Cited. |
| TC-367 | Back from ☰ Menu › My Artwork lands on Home | DRA262611P0350 (NewCreated, PM). Cited. |
| TC-159 | Entries missing from requirements.md › Entry points | Analysis gap (spec-addition) for the next draft, not an app bug. |
| O-11 | Text to Image history Back from the PIP Photo entry once closed the tool too | Held: 1 of 2, the second try returned to Text to Image as from the Photo entry; could be a doubled key event. Recheck before any eBug. |
| O-4, O-9, O-16 (knowledge) | Text to Video 「Create another one」 keeps the model; Talking Avatar sheet filled at once; switch On after pm clear with Pro | Knowledge inbox I-388, I-387, I-389 (orchestrator's knowledge step). |
| O-1, O-5, O-10 (environment) | WebView update killed the app; the Pro test subscription lapsed twice | Not app defects. |
| O-2, O-6, O-7, O-12 (tooling) | waitfor matched a spinner id; stray key events from `type`; recipe fixed; a swipe moved a photo (undone) | Not app defects. |
| TC-029 – TC-031, TC-109; TC-092, TC-095, TC-101, TC-103 – TC-105; TC-120 | Tool or model not offered on 2612161 | Blocked (test-data, n/a). |
| TC-044, TC-045, TC-052, TC-053, TC-079, TC-080 | Instagram share | Blocked (test-data): Instagram not installed on the SM-A5560. |

## Reconciliation against the run

333 rows: 255 Pass, 48 Fail (36 `question`, 11 `defect`, 1 `spec-addition`), 30 Blocked (17 test-data, 13 defect), nothing carried (old run format); observations O-1 – O-16. 9 entries (2 new, 4 seen again on R8, 1 redrafted from what R8 saw, 2 kept from R6 / R7); every other failure cited, ruled or held (above). Versus R7 (257 / 50 / 26): AI Storytelling failed again (TC-032 – TC-034, TC-110 Blocked defect, as R6), TC-252 passed (ISS-AWA-46 not reproduced), TC-368 passed on its own check (ISS-AWA-42 seen in another form), TC-272 – TC-279 and TC-368 were run, not carried.

### Row-by-row map

| Item | Result | Became |
|---|---|---|
| O-8 (TC-198, TC-196 Pass) | observation, finding | ISS-AWA-50 (new) |
| O-13, O-14, O-15 (TC-343, TC-351, TC-359) | observations, finding | ISS-AWA-51 (new) |
| TC-126 | Fail (defect) | ISS-AWA-32 |
| TC-359 screenshot | Fail (defect) for its dialog and C2PA steps; the stale playing rows seen on its screenshot | ISS-AWA-45 |
| TC-172, TC-178 | Fail (question), Q-22 | ISS-AWA-31 |
| TC-119, TC-343, TC-351, TC-359 (song C2PA step) | Fail (defect) | ISS-AWA-17 |
| TC-368, TC-364 (Pass) | the Dec 21 Text to Image group blank on both My Artwork pages | ISS-AWA-42 (redrafted) |
| TC-252 (Pass), O-9 | not reproduced | ISS-AWA-46 kept from R7 |
| TC-114 (Pass) | not repeated from the task list | ISS-AWA-44 kept from R6 |
| TC-032, TC-033, TC-034, TC-110; O-3 | Blocked (defect) | cited: DRA262612P0225, DRA262612P0140 |
| TC-054, TC-057, TC-343, TC-351, TC-359 (dialog step) | Fail (defect) | ruled Won't Fix: DRA262611P0229 |
| TC-055, TC-056, TC-128, TC-344, TC-345, TC-352, TC-353, TC-360, TC-361 | Blocked (defect, upstream) | ruled Won't Fix: DRA262611P0229 |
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
| O-11 (finding) | observation | held for a recheck |
| O-4, O-9, O-16 (knowledge) | observations | inbox I-388, I-387, I-389 |
| O-1, O-5, O-10 (environment) | observations | not raised |
| O-2, O-6, O-7, O-12 (tooling) | observations | not raised (tooling) |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1, 2, 3, 4, 7, 8, 9 |
| PM | 5, 6 |

### Filing order

| Order | Entry |
|---|---|
| 1 | ISS-AWA-50 |
| 2 | ISS-AWA-51 |
| 3 | ISS-AWA-32 |
| 4 | ISS-AWA-45 |
| 5 | ISS-AWA-31 |
| 6 | ISS-AWA-17 |
| 7 | ISS-AWA-42 |
| 8 | ISS-AWA-46 |
| 9 | ISS-AWA-44 |
