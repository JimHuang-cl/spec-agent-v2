# pdr/aigc-watermark (android) — 2026-12-18-r7-full — report

Phase R7 of draft `drafts/20261201-130000` on the approved v10 table (333 rows, MUI aside), in the current run format
(REQ-039: segment briefs, known failures carried forward, replay of R6's passed flows, rows during a generation's wait),
so it can be set against R6 on the same build and phone (`run-compare.ts runs/2026-12-18-r6-full runs/2026-12-18-r7-full`).
Run plan: `../RUN-PLAN-20261218-R7.md`. Nothing was filed: eBug drafts and the review page only.

- **Build:** PowerDirector 17.0.0 (2612161), TR261216-0056 (「17.0.0.2612161 (Deluxe) for CyberLink 6 Languages (R6)」), the build R6 ran.
- **Phone:** Samsung SM-A5560, adb R5CXA1FBTFJ, Android 17 (the A53 on the same hub never touched). A plain launch comes up in the phone's zh-Hant-TW; segments relaunched with `--lang en` (O-1, O-17).
- **Server:** Stage (「STAGE」 pill).
- **Account:** qaapp.pdra@gmail.com (Google button, no password). Pro test subscription bought at 21:03 and again at 02:52 and ~06:27 when it lapsed (O-15, O-20); 500-credit test packs bought in R7-d and R7-i.
- **Run:** 2026-12-18 21:00 → 2026-12-19 07:38 (UTC+8), 14 segments R7-a … R7-n, R7-h (one-way states and pm clear) last; wall and test time 10h 39m (R6: 11h 47m).

## What changed since R6 (same build)

257 Pass / 50 Fail / 26 Blocked against R6's 254 / 49 / 30, with 5 known failures carried, not run (TC-272/273/278/279
DRA262611P0345, TC-368 DRA262611P0351). AI Storytelling now generates (TC-032, TC-033, TC-034, TC-110 Pass; R6 O-5 failed
on HTTP 429 polling), so its four Blocked rows are gone. New Fail: TC-252, Talking Avatar's Voice Changer sheet from the
audio-clip entry opens empty with no loading indicator after a launch (O-16, drafted ISS-AWA-46). New finding held for a
recheck: O-7, the non-AI clip of the AI Anime project 「Project 12-18(2)」 shows and exports black after the anime clip was
added (one project only; not drafted). Every other Fail and Blocked is as R6: no music AIGC dialog (DRA262611P0229 Won't
Fix), songs and the Voice Changer file without C2PA, Q-1 / Q-10 / Q-13 / Q-22, the PM navigation tickets P0346 – P0350.
Every label check passed again. The carry linked TC-368 to DRA262611P0351, but that ticket is the Pro tab's margin; the
blank Text to Image tiles R6 saw still have no ticket (ISS-AWA-42 kept in the batch). Replay: 78 rows had a list; 64
played to the end (63 Pass, 1 Fail TC-252), 4 stopped and were finished by hand, 10 run by hand (table below); the stops
came from timing, scroll offsets and pixel positions, not the app (O-9, O-12, O-14, O-22).

## eBug drafts

`../../ebugs/2026-12-19-r7/20261219_eBug_drafts_AIGC-Watermark-R7_17.0.0.md`, review page
`20261219_eBug_review_AIGC-Watermark-R7_17.0.0.html` next to it (7 cards, format check 0 errors, TR261216-0056), replacing
the R6 batch, which was never reviewed. New: ISS-AWA-46 (TC-252). Seen again on R7: ISS-AWA-32 (TC-126), ISS-AWA-45 (My AI
Music rows in the playing look, TC-359's screenshot), ISS-AWA-31 (Q-22, PM), ISS-AWA-17 (songs without C2PA, PM). Kept
from R6, not walked again: ISS-AWA-42 (TC-368) and ISS-AWA-44 (task-list View without Save). Dedupe: Android pool only,
no same-OS duplicate; the 16 cited tickets read 2026-12-19, unchanged (`dedupe.txt`). Nothing commented on.

## Coverage

`../../coverage.html` (`coverage-page.ts … --runs 2026-12-18-r7-full`): controls 8 pressed by a row / 32 n/a / 1 blocked of
41; arrows 9 walked / 1 blocked of 10; PM notes 32/32 (18 ran, 14 n/a). No tap-log proofs: Android writes no taps.jsonl
(actions.jsonl holds 5,014 commands).

## AI usage

3,223 AI steps on Claude Opus 5.5, 66.3 M weighted (R6: 3,376 steps, 91.1 M), table below. Account (6.25× Team seat,
shared): weekly 53 % at R7 start → 66 % at the wrap-up (`runs/usage.jsonl`).

## Phone at the end

App data reset by R7-h (pm clear, logs pulled first), signed in again with Google, Pro recognised, 「Remove AIGC
Watermark」 Off (read back after a relaunch), credits 254, app English on the Launcher, volume 0. Last log pull
`logs/R7-h-20261219-073719` (--end); logcat capture stopped.

<!-- run-tables:tally (run-log.ts report-tables: do not edit between the markers) -->
## Tally (333 rows of phase R7)

| Segment | Rows | Pass | Fail | Blocked | Inconclusive | Not run | Carried, not run (in Fail / Blocked) |
|---|---|---|---|---|---|---|---|
| R7-a | 7 | 7 | 0 | 0 | 0 | 0 | 0 |
| R7-b | 15 | 13 | 0 | 2 | 0 | 0 | 0 |
| R7-c | 16 | 12 | 0 | 4 | 0 | 0 | 0 |
| R7-d | 31 | 27 | 0 | 4 | 0 | 0 | 0 |
| R7-e | 13 | 9 | 0 | 4 | 0 | 0 | 0 |
| R7-f | 14 | 8 | 3 | 3 | 0 | 0 | 0 |
| R7-g | 30 | 21 | 7 | 2 | 0 | 0 | 0 |
| R7-i | 37 | 32 | 5 | 0 | 0 | 0 | 0 |
| R7-j | 24 | 20 | 4 | 0 | 0 | 0 | 0 |
| R7-k | 36 | 35 | 1 | 0 | 0 | 0 | 0 |
| R7-l | 36 | 20 | 16 | 0 | 0 | 0 | 4 |
| R7-m | 36 | 28 | 8 | 0 | 0 | 0 | 0 |
| R7-n | 35 | 24 | 5 | 6 | 0 | 0 | 1 |
| R7-h | 3 | 1 | 1 | 1 | 0 | 0 | 0 |
| **Total** | 333 | 257 | 50 | 26 | 0 | 0 | 5 |

By disposition: Fail: 13 defect, 1 spec-addition, 36 question · Blocked: 9 defect, 17 test-data.
<!-- /run-tables:tally -->

<!-- run-tables:carried (run-log.ts report-tables: do not edit between the markers) -->
## Known failures carried forward (not run on this build)

| Case | Result | eBug (status when read) | Read | Last run in | What that run saw |
|---|---|---|---|---|---|
| TC-272 | Fail | DRA262611P0345 (NewCreated) | 2026-12-18 | 2026-12-18-r6-full | The editor comes back with the selection dropped: after Text to Image's ‹ the main-track photo is no longer selected (global toolbar Edit / Audio / Text / Overlay / Effects instead of the photo toolbar), where the row e… |
| TC-273 | Fail | DRA262611P0345 (NewCreated) | 2026-12-18 | 2026-12-18-r6-full | System Back drops the selection too: after Back on Text to Image the editor shows the global toolbar with nothing selected, where the row expects the photo still selected; known, DRA262611P0345 (open, as R5). |
| TC-278 | Fail | DRA262611P0345 (NewCreated) | 2026-12-18 | 2026-12-18-r6-full | The editor comes back with the selection dropped: after Text to Image's ‹ the overlay photo is no longer selected (global toolbar, no PIP box), where the row expects the same selection; known, DRA262611P0345 (open, as R… |
| TC-279 | Fail | DRA262611P0345 (NewCreated) | 2026-12-18 | 2026-12-18-r6-full | System Back drops the selection too: after Back on Text to Image the editor shows the global toolbar with nothing selected, where the row expects the overlay photo still selected; known, DRA262611P0345 (open, as R5). |
| TC-368 | Fail | DRA262611P0351 (NewCreated) | 2026-12-18 | 2026-12-18-r6-full | Mine (Pro tab) › My Artwork draws no Text to Image thumbnails: the row's tiles stay black (four on Dec 18 with 「+4」, one on Dec 17) after waiting, scrolling away and back, and opening and closing the list, while AI Magi… |
<!-- /run-tables:carried -->

<!-- run-tables:fails (run-log.ts report-tables: do not edit between the markers) -->
## Fail and Blocked, by disposition

| Result | Disposition | Case | Carried | What |
|---|---|---|---|---|
| Fail | defect | TC-054 |  | No 「AIGC Watermark」 dialog opens: with the switch Off, 「Generate for ◆ 10」 starts the generation at once. |
| Fail | defect | TC-057 |  | Step 1 (dialog closes): defect, there is no dialog to answer: 「Generate for ◆ 10」 went straight to the popup (TC-054, DRA262611P0229 Won't Fix, KF-011). |
| Fail | defect | TC-119 |  | The prompt-only song carries no C2PA manifest: c2patool 0.29.0 says 「Error: No claim found」. |
| Fail | defect | TC-126 |  | The AI Voice Changer asset carries no C2PA manifest, while the sheet expects a CyberLink signature (Apt1 VoiceChangerV2 有簽章). |
| Fail | defect | TC-252 |  | Talking Avatar's 「Voice Changer」 sheet from the audio-clip entry opens empty (title, adjust and delete icons and a disabled Apply, no tabs and no voices, no loading indicator) and stays empty for 15 s to over 2 min, whe… |
| Fail | defect | TC-272 | carried | The editor comes back with the selection dropped: after Text to Image's ‹ the main-track photo is no longer selected (global toolbar Edit / Audio / Text / Overlay / Effects instead of the photo toolbar), where the row e… |
| Fail | defect | TC-273 | carried | System Back drops the selection too: after Back on Text to Image the editor shows the global toolbar with nothing selected, where the row expects the photo still selected; known, DRA262611P0345 (open, as R5). |
| Fail | defect | TC-278 | carried | The editor comes back with the selection dropped: after Text to Image's ‹ the overlay photo is no longer selected (global toolbar, no PIP box), where the row expects the same selection; known, DRA262611P0345 (open, as R… |
| Fail | defect | TC-279 | carried | System Back drops the selection too: after Back on Text to Image the editor shows the global toolbar with nothing selected, where the row expects the overlay photo still selected; known, DRA262611P0345 (open, as R5). |
| Fail | defect | TC-343 |  | No 「AIGC Watermark」 dialog opens from Global › Audio › AI Music Generator: with the switch Off, 「Generate for ◆ 5」 starts the generation at once (DRA262611P0229 Won't Fix, KF-011, as the primary entry TC-054), and the s… |
| Fail | defect | TC-351 |  | No 「AIGC Watermark」 dialog opens from Global › AI Magic › AI Music Generator: with the switch Off, 「Generate for ◆ 5」 starts the generation at once (DRA262611P0229 Won't Fix, KF-011, as TC-054 / TC-343), and the song ca… |
| Fail | defect | TC-359 |  | No 「AIGC Watermark」 dialog opens from Global › Audio › Music › AI Music Generator: with the switch Off, 「Generate for ◆ 5」 starts the generation at once (DRA262611P0229 Won't Fix, KF-011, as TC-054 / TC-343 / TC-351), a… |
| Fail | defect | TC-368 | carried | Mine (Pro tab) › My Artwork draws no Text to Image thumbnails: the row's tiles stay black (four on Dec 18 with 「+4」, one on Dec 17) after waiting, scrolling away and back, and opening and closing the list, while AI Magi… |
| Fail | spec-addition | TC-159 |  | Entries that open this table's tools are still not under requirements.md › ### Entry points (gaps for the next draft, the same as R6/R5): Launcher small shortcuts page 1 Image to Video (HOT) / Character Motion Swap / Re… |
| Fail | question | TC-064 |  | No AI label in the editor preview during the first two seconds of a project with AI Text to Speech content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-067 |  | No AI label in the editor preview during the first two seconds of a project with AI Voice Changer content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-070 |  | No AI label in the editor preview during the first two seconds of a project with AI Anime content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-073 |  | No AI label in the editor preview during the first two seconds of a project with AI Cartoon content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-076 |  | No AI label in the editor preview during the first two seconds of a project with AI Sketch content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-157 |  | Editor exports with AI content carry one CyberLink-signed manifest, Off and On alike; the spec does not say whether they should (Q-13), so this is recorded for PM, not passed. c2patool 0.29.0 (tools/c2pa-summary.py) on… |
| Fail | question | TC-172 |  | Video Edit by Chat is not under the clip toolbar's 「Effects」 (the toolbar sheet's Video › Effects, 8/M); 2612161 has it on the Video toolbar's first layer, between 「Split」 and 「Volume」, as in R6 (Q-22, drafted as ISS-AW… |
| Fail | question | TC-173 |  | The page opened from the selected clip shows no source: the selected U_20250224163404216.mp4 (non-AI, 6.78 s, 480×640 portrait shown, 30 fps, on the main track) is not brought in; the source box reads 「Import a Video」 a… |
| Fail | question | TC-178 |  | Video Edit by Chat is not under the PIP clip toolbar's 「Effects」 (the toolbar sheet's PIP Video › Effects, 7/E); 2612161 has it on the PIP Video toolbar's first layer, between 「Split」 and 「Volume」, as in R6 (Q-22, draft… |
| Fail | question | TC-179 |  | The page opened from the selected overlay clip shows no source: the overlay clip U_1620580704931375023.mp4 (non-AI, 320×568, 29.97 fps, 21.15 s per R6 ffprobe) is not brought in (「Import a Video」, 「Generate Video ~ --」)… |
| Fail | question | TC-202 |  | Cinematic Reel Creator (「Reel Creator」 on 17.0.0) is not under the photo toolbar's 「Effects」 (the toolbar sheet's Photo › Effects, 7/E); 2612161 has it on the Photo toolbar's first layer, between 「Split」 and 「Duration」,… |
| Fail | question | TC-203 |  | The page opened from the selected photo shows no source: the selected 20250227_113709.jpg (non-AI camera photo, thermos, on the main track) is not brought in; the Reel Creator Home shows only templates and no price, and… |
| Fail | question | TC-208 |  | Cinematic Reel Creator (「Reel Creator」 on 17.0.0) is not under the PIP photo toolbar's 「Effects」 (the toolbar sheet's PIP Photo › Effects, 7/E); 2612161 has it on the PIP Photo toolbar's first layer, between 「Split」 and… |
| Fail | question | TC-209 |  | The page opened from the selected overlay photo shows no source: the overlay photo 20250227_113709.jpg (non-AI, thermos) is not brought in; the Reel Creator Home shows only templates and no price, and Cinematic › Micro… |
| Fail | question | TC-283 |  | An AI Cartoon result is not listed in My Artwork: AI Magic › My Artwork has no AI Cartoon category (AI Anime Video, AI Art, Character Motion Swap, Image to Video, Reel Creator, Talking Avatar, Text to Image, Text to Vid… |
| Fail | question | TC-284 |  | Leaving AI Cartoon at its photo step lands in an empty editor, not on the AI Magic tab: ‹ (top_toolbar_back) on the Add Media page that 「Try It Now」 opens shows an empty editor (「Tap to insert media on main track.」, 00:… |
| Fail | question | TC-285 |  | System Back at AI Cartoon's photo step lands in an empty editor, not on the AI Magic tab, as ‹ does (TC-284): Back on the Add Media page after 「Try It Now」 shows an empty editor (「Tap to insert media on main track.」, 00… |
| Fail | question | TC-289 |  | An AI Sketch result is not listed in My Artwork: My Artwork has no AI Sketch category (the same nine categories as TC-283: AI Anime Video, AI Art, Character Motion Swap, Image to Video, Reel Creator, Talking Avatar, Tex… |
| Fail | question | TC-290 |  | Leaving AI Sketch at its photo step lands in an empty editor, not on the AI Magic tab: ‹ (top_toolbar_back) on the Add Media page after 「Try It Now」 shows an empty editor (「Tap to insert media on main track.」, 00:00/00:… |
| Fail | question | TC-291 |  | System Back at AI Sketch's photo step lands in an empty editor, not on the AI Magic tab, as ‹ does (TC-290): Back on the Add Media page after 「Try It Now」 shows an empty editor (「Tap to insert media on main track.」, 00:… |
| Fail | question | TC-295 |  | The editor preview shows no AI label while the Text to Speech content plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R5 and R6. |
| Fail | question | TC-296 |  | Leaving Text to Speech with ‹ leaves a new text title on the timeline: the entry adds a 「Tap to Edit」 title before the voice panel, and after typing (「Second line for the back test.」), ✓ and ‹ on 「Select Voice」 the titl… |
| Fail | question | TC-297 |  | System Back on 「Select Voice」 leaves the new text title on the timeline too, as ‹ does (TC-296): after typing 「Third line for the system back test.」, ✓ and Back, the title stays at the playhead (overlay track 2 at 00:02… |
| Fail | question | TC-301 |  | The editor preview shows no AI label while the Text to Speech content plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as TC-295, R5 and R6. |
| Fail | question | TC-302 |  | Leaving Text to Speech with ‹ leaves a new text title on the timeline, as from Text › Text to Speech (TC-296): after typing 「Second line for the back test.」, ✓ and ‹ on 「Select Voice」 the title stays at the playhead (ov… |
| Fail | question | TC-303 |  | System Back on 「Select Voice」 leaves the new text title on the timeline too (「Third line for the system back test.」 stays at the playhead on overlay track 2 at 00:02, project 00:06 → 00:07), as TC-302. |
| Fail | question | TC-307 |  | The editor preview shows no AI label while the Text to Speech content plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R6 and TC-295/301. |
| Fail | question | TC-313 |  | The editor preview shows no AI label while the AI-voiced clip plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R6. |
| Fail | question | TC-314 |  | Leaving AI Voice Changer (Global › Audio) with ✕ leaves the main clip selected although nothing was selected before: the entry selects the clip under the playhead when the panel opens (outlined in the preview) and the e… |
| Fail | question | TC-315 |  | Leaving AI Voice Changer (Global › Audio) with system Back leaves the main clip selected although nothing was selected before, as ✕ does (TC-314): nothing selected (Global toolbar, no outline, TC-315-before.png) → Audio… |
| Fail | question | TC-319 |  | The editor preview shows no AI label while the AI-voiced overlay clip plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R6. |
| Fail | question | TC-325 |  | The editor preview shows no AI label while the AI-voiced audio clip plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R6. |
| Fail | question | TC-331 |  | The editor preview shows no AI label while the AI Cartoon photo shows (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R6. |
| Fail | question | TC-337 |  | The editor preview shows no AI label while the AI Sketch photo shows (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R6. |
| Fail | question | TC-367 |  | System Back from My Artwork opened through ☰ Menu returns to the Launcher Home tab with the ☰ Menu closed, not to the ☰ Menu it was opened from (as R6). |
| Fail | question | TC-008 |  | After a reset 「Remove AIGC Watermark」 reads ON, signed out and signed in, where the row expects Off (R-009 assumption, Q-1; DRA262611P0227, PM: On by default on a fresh install), as R6. |
| Blocked | defect | TC-055 |  | Upstream TC-054: the music 「AIGC Watermark」 dialog never opens on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so there is no Cancel to tap. |
| Blocked | defect | TC-056 |  | Upstream TC-054: the music 「AIGC Watermark」 dialog never opens on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it. |
| Blocked | defect | TC-344 |  | Upstream TC-343: the music 「AIGC Watermark」 dialog never opens from Global › Audio › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so Cancel cannot be tried on it; the generation… |
| Blocked | defect | TC-345 |  | Upstream TC-343: the music 「AIGC Watermark」 dialog never opens from Global › Audio › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it; the genera… |
| Blocked | defect | TC-352 |  | Upstream TC-351: the music 「AIGC Watermark」 dialog never opens from Global › AI Magic › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so Cancel cannot be tried on it; the generati… |
| Blocked | defect | TC-353 |  | Upstream TC-351: the music 「AIGC Watermark」 dialog never opens from Global › AI Magic › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it; the gen… |
| Blocked | defect | TC-360 |  | Upstream TC-359: the music 「AIGC Watermark」 dialog never opens from Global › Audio › Music › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so Cancel cannot be tried on it; the gen… |
| Blocked | defect | TC-361 |  | Upstream TC-359: the music 「AIGC Watermark」 dialog never opens from Global › Audio › Music › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it; th… |
| Blocked | defect | TC-128 |  | Upstream TC-054: the music 「AIGC Watermark」 dialog still never opens on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so there is no 「Don’t show again」 to tick and steps 2–5 cannot test what that tick… |
| Blocked | test-data | TC-052 |  | Instagram is not installed on the SM-A5560 (adb pm list packages at 21:19 lists no com.instagram.android; only Facebook packages). |
| Blocked | test-data | TC-053 |  | Instagram is not installed on the SM-A5560 (adb pm list packages at 21:19 lists no com.instagram.android; only Facebook packages). |
| Blocked | test-data | TC-044 |  | Instagram is not installed on the SM-A5560 (pm list packages 21:25 has no instagram package); the Veo 3.1 result page's Share Video row shows YouTube, TikTok, Facebook, More only (switch Off; KP-273: the page hides a ta… |
| Blocked | test-data | TC-045 |  | Instagram is not installed on the SM-A5560 (pm list packages 21:25 has no instagram package); Share Video shows YouTube, TikTok, Facebook, More (screenshots/TC-044-share.png). |
| Blocked | test-data | TC-092 |  | n/a: the build offers no Flux model for Image to Video. |
| Blocked | test-data | TC-095 |  | n/a: the build offers no Hailuo model for Image to Video. |
| Blocked | test-data | TC-029 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android, so no result can be made (KP-117, KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-030 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android, so no result can be made (KP-117, KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-031 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android, so no result can be made (KP-117, KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-109 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android, so no result can be made (KP-117, KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-101 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 23:06 does not offer a Flux model. |
| Blocked | test-data | TC-103 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 23:06 does not offer a Vidu model. |
| Blocked | test-data | TC-104 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 23:06 does not offer a Hailuo model. |
| Blocked | test-data | TC-105 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 23:06 does not offer a Pixverse model. |
| Blocked | test-data | TC-120 |  | n/a: 2612161 offers no song-from-lyrics path. |
| Blocked | test-data | TC-079 |  | Instagram is not installed on the Samsung SM-A5560 (adb pm list packages has no instagram package, 2026-12-18 23:40), so the project cannot be shared to Instagram's composer; same as R6 and R7-b/c (fixture: Instagram in… |
| Blocked | test-data | TC-080 |  | Instagram is not installed on the Samsung SM-A5560 (adb pm list packages has no instagram package, 2026-12-18 23:40), so the project cannot be shared to Instagram's composer; same as R6 and R7-b/c (fixture: Instagram in… |
<!-- /run-tables:fails -->

<!-- run-tables:replay (run-log.ts report-tables: do not edit between the markers) -->
## Replay (78 rows had a replay list)

| What the result says | Rows | Results | Cases |
|---|---|---|---|
| 「Replayed from <run>」: played to the end, judged from its screenshots | 64 | 63 Pass, 1 Fail | TC-001, TC-002, TC-003, TC-005, TC-006, TC-088, TC-062, TC-085, TC-086, TC-161, TC-164, TC-165, TC-167, TC-171, TC-185, TC-189, TC-190, TC-194, TC-195, TC-200, TC-201, TC-206, TC-207, TC-212, TC-213, TC-230, TC-231, TC-233, TC-236, TC-237, TC-239, TC-242, TC-243, TC-248, TC-249, TC-251, TC-252, TC-254, TC-260, TC-261, TC-266, TC-267, TC-280, TC-281, TC-286, TC-287, TC-292, TC-306, TC-308, TC-309, TC-320, TC-321, TC-326, TC-327, TC-333, TC-338, TC-340, TC-346, TC-347, TC-355, TC-362, TC-363, TC-364, TC-371 |
| 「Replay stopped at step N」: finished by hand | 4 | 4 Pass | TC-228 (step 61), TC-255 (step 70), TC-257 (step 23), TC-310 (step 7) |
| Had a list, the result names neither: run by hand | 10 | 10 Pass | TC-160, TC-168, TC-170, TC-174, TC-176, TC-177, TC-180, TC-182, TC-183, TC-369 |
<!-- /run-tables:replay -->

<!-- run-tables:questions (run-log.ts report-tables: do not edit between the markers) -->
## Open questions (18: 4 filed, 12 determined, 2 not-reached)

| Question | Outcome | eBug | Settled by |
|---|---|---|---|
| Q-1 | filed | DRA262611P0227 | R7 (2026-12-18-r7-full, 17.0.0.2612161) |
| Q-2 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-3 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-4 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-6 | determined | DRA262611P0229 | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-7 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-8 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-9 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-10 | filed | DRA262611P0224 | R7 (2026-12-18-r7-full, 17.0.0.2612161) |
| Q-11 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-12 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-13 | filed | DRA262611P0322 | R7 (2026-12-18-r7-full, 17.0.0.2612161) |
| Q-14 | not-reached |  | R7 (2026-12-18-r7-full, 17.0.0.2612161) |
| Q-16 | not-reached |  | R7 (2026-12-18-r7-full, 17.0.0.2612161) |
| Q-17 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-19 | determined |  | Q1 (2026-11-26-q1-questions, 16.9.0.2611231) |
| Q-20 | determined | DRA262611P0229 | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-22 | filed | DRA262612P0088, DRA262611P0203, DRA262611P0341 | R7 (2026-12-18-r7-full, 17.0.0.2612161) |
<!-- /run-tables:questions -->

<!-- run-tables:observations (run-log.ts report-tables: do not edit between the markers) -->
## Observations (23: 2 finding, 6 knowledge, 4 environment, 11 tooling)

| Observation | Category | Closest case | Segment | Outcome | What |
|---|---|---|---|---|---|
| O-1 | tooling | TC-007 | R7-a | knowledge: I-376 (launch --lang en on the SM-A5560) | A plain device-android.ts launch on the SM-A5560 (system locale zh-Hant-TW, no .locale-orig in the run folder) brought PowerDirector up in Traditional Chinese; 'launch --lang en'… |
| O-2 | tooling | TC-121 | R7-c | none: one-off: later 'id iv_home' presses worked on other result pages; not an app defect | On the Text to Image result page opened from Menu › My Artwork (village, after TC-051's save, 21:10) 'device-android.ts id iv_home' reported 「clicked id iv_home」 twice but the pag… |
| O-3 | tooling | TC-093 | R7-d | fixed: tools/wait-views.sh and tools/itv-pull-check.sh written in the run folder (recipe / device command candidates) | On the Image to Video task list a waitfor 「View」 is met at once by an older task's View (and once by the progress HUD right after Generate), so it cannot tell when a new task fini… |
| O-4 | knowledge | TC-111 | R7-d | knowledge: I-369 | On 2612161 the Reel Creator and Character Motion Swap task lists opened from My Artwork kept showing 「Processing…」 with the old 「N minutes left…」 and 0.0 after the task had finish… |
| O-5 | environment | TC-100 | R7-e | none: Stage server failure (applyEffect Error null); the app failed the task and refunded +40 correctly: not a defect of this build | Text to Video 「Seedance 2.0」 (9:16 / 5s / Fast / 720p / On, ◆ 40, prompt 「A paper boat floating down a small stream in a forest, soft morning light」) task 「Custom 3」 started 23:07… |
| O-6 | knowledge | TC-059 | R7-g | knowledge: I-370 (partly contradicts KP-096) | On the SM-A5560 (2612161) a VIEW intent on a song's MediaStore URI (audio/mp4) now opens the system chooser 「選擇開啟工具」 (Voice Recorder 語音錄製 / Spotify / YouTube Music, 僅此一次 / 一律採用) i… |
| O-7 | finding | TC-070 | R7-i | none: held: one project only (four other projects with the same clip were fine); recheck on the phone before any eBug; listed under Not raised in ebugs/2026-12-19-r7 | In 「Project 12-18(2)」 the non-AI clip U_20250224163404216.mp4 shows as a black frame in the editor preview for its whole span, and is black in the exported files too (TC-071 0–6.5… |
| O-8 | tooling | TC-070 | R7-i | none: the hint's Don't show again ticked by a tool press, no row depends on it; black Appium recordings, rows judged from screenshots | The editor's full-screen hint (「Double tap on preview to watch your video at full screen.」, KP-075) had its 「Don't show again」 ticked by mistake at 23:52 (a tapif meant as a check… |
| O-9 | tooling | TC-164 | R7-i | none: replay timing (expect before the page drew); nothing pressed, carried on with --from 27 | Replay flow R7-i-01 stopped at step 26 (TC-164: 「expect "Import a Video"」) although the page showed 「Import a Video」 a moment later: the expect ran before the Video Edit by Chat p… |
| O-10 | knowledge | TC-187 | R7-i | knowledge: I-371 (KP-288 seen again) | KP-288 seen again on 2612161 (Stage, 2026-12-19 01:09–01:36): an Image to Video Pixverse V6 task from the editor stayed 「Processing… 1 minute left…」 at 95 (applyEffect status Wait… |
| O-11 | knowledge | TC-190 | R7-i | knowledge: I-372 (confirms KP-102) | AI Art 「Try with example」 (Baby Face) failed twice in a row on Stage at 01:42 and 01:44 with 「Session timeout. |
| O-12 | tooling | TC-167 | R7-j | fixed: tools/vec-models.sh and tools/itv-models.sh written; menu presses carried on by hand and --from | Replay flows R7-i-02 and R7-i-06 each stopped right after the editor AI Magic menu opened: the flow pressed 「Video Edit by Chat」 / 「Image to Video」 while the menu was still animat… |
| O-13 | tooling | TC-226 | R7-j | none: item tapped by position as the R6 replay list does; lbl line-break difference in the label | device-android.ts lbl "Text to Video" reported no element on the editor's Global › AI Magic sheet (17.0.0, 2612161) although els lists TextView label 「Text to Video」 at 290,1779 (… |
| O-14 | tooling | TC-228 | R7-j | fixed: tools/ttv-model-price.sh used and tools/ttv-settings-price.sh written (scrollto by model name) | Replay list R7-j-04 (TC-228) stopped at steps 61 and 74: R6 picked Text to Video models by position in the model sheet, and on this run the sheet opened scrolled about 175 px lowe… |
| O-15 | environment | TC-226 | R7-k | knowledge: I-377 (Pro test subscription lapses during a long run) | The Pro test subscription bought at 21:03 (R7-a, yearly plan on the Google Play test sheet, which renews every 30 min) had lapsed by 02:51 on 2026-12-19: Mine read Free and Text t… |
| O-16 | finding | TC-252 | R7-k | ebug: ISS-AWA-46 | Talking Avatar's Voice Changer sheet (Step 2 from an audio clip) opens empty with no loading indicator after a launch: empty on two opens 04:10 and 04:12 (12 s wait) until the edi… |
| O-17 | tooling | TC-252 | R7-k | knowledge: I-376 (launch --lang en on the SM-A5560) | A plain 'launch' (used for the TC-252 relaunch repro) restored the phone's system locale zh-Hant-TW, so the app came up in Traditional Chinese; 'launch --lang en' put it back in E… |
| O-18 | knowledge | TC-262 | R7-l | knowledge: I-373 | Text to Image keeps the last model picked per entry: Editor › Global › AI Magic › Text to Image opened on GPT-Image-2 (Launcher › AI Magic tab opened on GPT-Image-2.6 Sunburst); a… |
| O-19 | tooling | TC-270 | R7-l | none: models picked by position; tools/t2i-model-prices.sh should read the rows from els before any scrollto | tools/t2i-model-prices.sh did not find the first five models (GPT-Image-2.6 Sunburst … GPT-Image-2.5 Sunburst) in the Text to Image model dropdown from Photo › Tools (TC-270): the… |
| O-20 | environment | TC-334 | R7-m | knowledge: I-377 (Pro test subscription lapses during a long run) | The Pro test subscription lapsed during R7-m at about 06:23 (push 「Oh no .. |
| O-21 | knowledge | TC-313 | R7-m | knowledge: I-374 | AI Voice Changer: a voice applied (「Applied」) but not confirmed with ✓ is discarded when the editor is left with ⌂ while the panel is open: on reopening the project the clip read… |
| O-22 | tooling | TC-369 | R7-h | fixed: tools/artwork-tiles.sh written; TC-365 / TC-369 finished by hand | Replay flow R7-n-06 (R6's TC-369 commands) could not carry TC-365 / TC-369 on this run: its My Artwork tile taps are R6's pixel positions (the category rows sit elsewhere now) and… |
| O-23 | environment | TC-363 | R7-h | none: fixture: a new project replaced the one pm clear removed; one Stage push stopped a flow (KP-264), resumed | Environment for R7-n: R6-h's pm clear had removed R6's project 「Project 12-18(7)」, so the editor rows used a new project 「Project 12-19(8)」 with the same non-AI clip U_20250224163… |
<!-- /run-tables:observations -->

<!-- run-tables:time (run-log.ts report-tables: do not edit between the markers) -->
## Time

| Segment | Test time |
|---|---|
| R7-a | 0h 05m |
| R7-b | 0h 16m |
| R7-c | 0h 29m |
| R7-d | 1h 05m |
| R7-e | 0h 28m |
| R7-f | 0h 15m |
| R7-g | 0h 49m |
| R7-i | 1h 32m |
| R7-j | 1h 10m |
| R7-k | 1h 36m |
| R7-l | 1h 10m |
| R7-m | 0h 40m |
| R7-n | 0h 55m |
| R7-h | 0h 09m |
| **Total** (with the time before the first case and after the last) | 10h 39m |

Wall 10h 39m (2026-12-18T12:59Z → 2026-12-18T23:37Z) · idle 0h 00m in 0 gap(s) over 15 min (`run-log.ts time`).
<!-- /run-tables:time -->

<!-- run-tables:usage (run-log.ts report-tables: do not edit between the markers) -->
## AI usage

| Segment | Made with | Model | AI steps | Input | Cache write | Cache read | Output | Weighted |
|---|---|---|---|---|---|---|---|---|
| R7-a | Claude | claude-opus-5-5 | 40 | 0.00 M | 0.10 M | 3.90 M | 0.01 M | 0.58 M |
| R7-b | Claude | claude-opus-5-5 | 133 | 0.00 M | 0.15 M | 14.57 M | 0.04 M | 1.83 M |
| R7-c | Claude | claude-opus-5-5 | 120 | 0.00 M | 0.16 M | 14.06 M | 0.04 M | 1.82 M |
| R7-d | Claude | claude-opus-5-5 | 385 | 0.00 M | 0.30 M | 69.86 M | 0.11 M | 7.92 M |
| R7-e | Claude | claude-opus-5-5 | 136 | 0.00 M | 0.20 M | 16.33 M | 0.04 M | 2.10 M |
| R7-f | Claude | claude-opus-5-5 | 153 | 0.00 M | 0.17 M | 18.67 M | 0.04 M | 2.31 M |
| R7-g | Claude | claude-opus-5-5 | 277 | 0.00 M | 0.27 M | 45.74 M | 0.08 M | 5.31 M |
| R7-i | Claude | claude-opus-5-5 | 318 | 0.00 M | 0.33 M | 64.77 M | 0.12 M | 7.47 M |
| R7-j | Claude | claude-opus-5-5 | 278 | 0.00 M | 0.34 M | 48.96 M | 0.09 M | 5.78 M |
| R7-k | Claude | claude-opus-5-5 | 394 | 0.00 M | 0.62 M | 88.00 M | 0.13 M | 10.21 M |
| R7-l | Claude | claude-opus-5-5 | 323 | 0.00 M | 0.40 M | 63.47 M | 0.11 M | 7.42 M |
| R7-m | Claude | claude-opus-5-5 | 223 | 0.00 M | 0.35 M | 38.69 M | 0.08 M | 4.72 M |
| R7-n | Claude | claude-opus-5-5 | 284 | 0.00 M | 0.28 M | 52.07 M | 0.10 M | 6.05 M |
| R7-h | Claude | claude-opus-5-5 | 95 | 0.00 M | 0.12 M | 9.12 M | 0.03 M | 1.19 M |
| wrap-up | Claude | claude-opus-5-5 | 131 | 0.00 M | 0.47 M | 20.09 M | 0.09 M | 3.04 M |
| **Total** | Claude | claude-opus-5-5 | 3290 | 0.01 M | 4.26 M | 568.29 M | 1.12 M | 67.76 M |

Weighted: input-token equivalents by each model's own price ratios (Codex input 1, cache write 1, cache read 0.1, output 8; Claude input 1, cache write 1.25, cache read 0.1, output 5). A message counts for the segment of the next case recorded after it.
<!-- /run-tables:usage -->

<!-- run-tables:wrapup (run-log.ts report-tables: do not edit between the markers) -->
## Wrap-up steps

| Step | State | Note |
|---|---|---|
| logs | done | last pull R7-h-20261219-073719 with --end (07:37); live capture stopped, no adb logcat process on the host |
| ebug-drafts | done | ebugs/2026-12-19-r7: 7 entries (new: ISS-AWA-46 TC-252/O-16; seen again on R7: ISS-AWA-32, -45, -31 Q-22, -17; kept from R6 not re-walked: ISS-AWA-42 TC-368 mis-carried under P0351, ISS-AWA-44); O-7 held for a phone recheck; every Fail, Blocked and O-1..O-23 mapped; boxes.json applied |
| ebug-dedupe | done | ecl_query.py dedupe (Android pool, 7 entries, 0 open on 17.0.0 of 326) + bugs --text Talking Avatar, Voice Changer, empty, first layer, Effects, My Artwork, thumbnail, C2PA, black; every candidate and the 16 cited tickets read 2026-12-19 (unchanged since R6); dedupe.txt written; nothing commented on |
| ebug-review-page | done | ebug-review.ts → ebugs/2026-12-19-r7/20261219_eBug_review_AIGC-Watermark-R7_17.0.0.html (7 cards, format 0 errors, TR261216-0056); looked at 600 px with all 10 details open: scrollWidth 600, nothing past the edge, all frames load; open in the browser pane at http://127.0.0.1:4399/ (static server on the batch folder) |
| questions | done | question-status.json: 18 settled — 12 determined, 4 filed (Q-1 P0227, Q-10 P0224, Q-13 P0322, Q-22 P0088 + draft ISS-AWA-31), 2 not-reached (Q-14 pptx not supplied, Q-16 no result under 2 s); filed and not-reached re-read on R7 |
| coverage | done | coverage-page.ts pdr/aigc-watermark android --draft 20261201-130000 --runs 2026-12-18-r7-full → android/coverage.html: controls 8 pressed (row) / 32 n/a / 1 blocked of 41, arrows 9 walked / 1 blocked of 10, PM notes 32/32 (18 ran, 14 n/a); 0 tap-log proofs (Android writes no taps.jsonl; actions.jsonl 5,014 commands) |
| knowledge | done | 18 inbox items (I-246/247/292-295/311/312/356/369-377) filed: new KP-291-296, KF-029-030; updated KP-002/068/096/102/132/204/235/240/241/286/288 (+verified KP-075/264); KP-226→KP-294, KF-025→KF-030 superseded; --check OK |
| usage | done | report.md › AI usage: wall/test 10h39m; 3,223 AI steps, 66.3 M weighted (Claude Opus 5.5); account weekly 53 % → 66 % (6.25× seat, shared) from runs/usage.jsonl, end reading logged 23:46Z |
| todo | done | Saved library/pdr/summary.android.json: 1 version (3 steps), 9 AT steps |
| hub | done | Hub: sent 3 files (1 MB) to the hub (spec-agent-v2-hub) |
| storage | done | logs: 0 MB of unzipped copies removed; dedupe: up to 2,518 MB of identical files cloned |
<!-- /run-tables:wrapup -->
