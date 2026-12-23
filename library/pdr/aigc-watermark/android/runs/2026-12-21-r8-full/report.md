# pdr/aigc-watermark (android) — 2026-12-21-r8-full — report

Phase R8 of draft `drafts/20261201-130000` on the approved v10 table (333 rows, MUI aside), run in the **old run format**
(REQ-058, as R6: no segment briefs, no known failures carried, no replay or last routes, no rows during a generation's wait
and no wait plan; every case driven by hand and every generation waited for in place). Run plan: `../RUN-PLAN-20261221-R8.md`.
Nothing was filed: eBug drafts and the review page only.

- **Build:** PowerDirector 17.0.0 (2612161), TR261216-0056 (Deluxe), the build R6 and R7 ran (versionCode read back).
- **Phone:** Samsung SM-A5560, adb R5CXA1FBTFJ, Android 17 (the A53 R5CTB22S05Y on the same hub never touched).
- **Server:** Stage (「STAGE」 pill, empty `testserver.config`).
- **Account:** qaapp.pdra@gmail.com (Google button, no password). Free rows first, then the Pro test subscription bought at
  17:48 and again at 21:21 and 01:00 when it lapsed (O-5, O-10); credit packs 200 + 500 + 500 bought on the Play test sheet.
- **Run:** 2026-12-21 17:45 → 2026-12-22 04:01 (UTC+8), 14 segments R8-a … R8-n, R8-h (one-way states and pm clear) last;
  wall and test time 10h 17m (R7 10h 39m, R6 11h 47m).

## R8 against R6 and R7 (same build, same phone)

| | R6 (old format) | R7 (new format) | R8 (old format) |
|---|---|---|---|
| Pass / Fail / Blocked | 254 / 49 / 30 | 257 / 50 / 26 (5 Fails carried, not run) | 255 / 48 / 30 (none carried) |
| Wall time | 11h 47m | 10h 39m | 10h 17m |
| AI steps / weighted tokens | 3,376 / 91.1 M | 3,223 / 66.3 M | 3,168 in the segments (+86 wrap-up so far) / 87.5 M |

R8 lands on R6's shape, as expected from the same format: the four AI Storytelling rows are Blocked again (TC-032, TC-033,
TC-034, TC-110: three stories failed on the app's 0.5 s polling, HTTP 429, as R6; R7, which left the page during the wait,
got a story), and TC-272/273/278/279 and TC-368 were run rather than carried. Against R7: TC-252 passes (Talking Avatar's
Voice Changer sheet filled at once, O-9, so ISS-AWA-46 did not reproduce); TC-368 passes on its own check, but the whole
Dec 21 Text to Image group is blank on both My Artwork pages (ISS-AWA-42 redrafted). Every other Fail and Blocked is as R6/R7:
no music AIGC dialog (DRA262611P0229 Won't Fix), songs and the Voice Changer file without C2PA, Q-1 / Q-10 / Q-13 / Q-22,
the PM navigation tickets P0345 – P0350, Instagram and models not on the phone. Every label and manifest check of the saved
results passed again. Time and tokens: R8 took about R7's wall time and R6's token weight; the old format's in-place waits
cost wall time that R7 spent instead on replay and reading briefs, and R8 spent ~9.5 AI steps a case (R7 ~9.7, R6 ~10.1).

## Findings and eBug drafts

`../../ebugs/2026-12-21-r8/20261222_eBug_drafts_AIGC-Watermark-R8_17.0.0.md`, review page
`20261222_eBug_review_AIGC-Watermark-R8_17.0.0.html` next to it (9 cards, format check 0 errors, TR261216-0056), replacing
the R6 and R7 batches, neither reviewed. **New on R8:** ISS-AWA-50 (O-8: on a Cinematic template's media page in Reel
Creator, a tap on the template cover swaps in Cover Story's media page and drops the picked photo, 4/4 from both entries;
Reel Creator's own behaviour, the reviewer may move it to a Reel Creator table) and ISS-AWA-51 (O-13 – O-15: after a song
from any of the three editor entries the app opens My AI Music by itself, and Back twice shows an AI Music Generator page
with only its top bar, 3/3). **Seen again:** ISS-AWA-32 (TC-126), ISS-AWA-45 (TC-359's screenshot), ISS-AWA-31 (Q-22, PM),
ISS-AWA-17 (songs without C2PA, PM). **Redrafted:** ISS-AWA-42. **Kept, not seen on R8:** ISS-AWA-46, ISS-AWA-44. Dedupe:
Android pool only, no same-OS duplicate for any entry; the 16 cited tickets read 2026-12-22, unchanged (`dedupe.txt`).
Nothing commented on. (`verify_ebug_drafts.py` still flags the four non-Figma Spec Links carried from R7 — toolbar sheet,
C2PA sheet, Jira — as it did on R7; the format check passes.)

**AI Storytelling refund (O-3).** The three stories charged 25 each (19:47, 19:51, 19:54 on 12-21) were not refunded:
Credit Details read on the phone at the wrap-up (04:01 on 12-22, ~8 h later) lists the three 「AI Storytelling -25」 rows and
no refund or 「credits returned」 row anywhere from 12/22 03:55 back to 12/21 18:36; none of the run's 37 logcat
`getCreditHistory` reads (the last at 01:38) holds a refund or returned record after the charges, and `totalRemain` never
rose by 25 or 75 (screenshots/wrapup-credit-details-*.png). Cited on DRA262612P0140 (charged tasks kept, Assigned) and
DRA262612P0225 (the 429 polling, RDResolved yet 3/3 on 2612161); parked as inbox I-390.

## Observations

16 observations, each with an outcome (table below): findings O-8 and O-13/14/15 drafted, O-3 cited on a ticket, O-11 held
(not reproduced); knowledge O-4, O-9, O-16 parked (I-388, I-387, I-389) for the orchestrator's knowledge step; environment
O-1, O-5, O-10 and tooling O-2, O-6, O-7, O-12 not raised.

## Coverage

`../../coverage.html` (`coverage-page.ts … --runs 2026-12-21-r8-full`): controls 8 pressed by a row / 32 n/a / 1 blocked of
41; arrows 9 walked / 1 blocked of 10; PM notes 32/32 (18 ran, 14 n/a). No tap-log proofs: Android writes no taps.jsonl
(actions.jsonl holds 4,932 commands). Recipes: one new draft, `recipes/aigc-switch-toggle.steps`.

## AI usage

3,254 AI steps on Claude Opus 5.5, 87.5 M weighted (table below, from `tokens.jsonl`). Account (6.25× Team seat, shared):
weekly 14 % at R8 start → 32 % at the wrap-up (`runs/usage.jsonl`).

## Storage

`runs-storage.ts logs` / `dedupe` on the Android runs (`--apply`): 0 MB of unzipped log copies, up to 718 MB of identical
files cloned. Newest run only: R7's media (6,320 files, 2,324 MB) moved to the Trash under
`run-media-prune-20261222/pdr-spec-agent-v2/` keeping the layout; R8 keeps its media. The user empties the Trash.

## Phone at the end

App data reset by R8-h (pm clear 03:54, logs pulled first), signed in again with Google, Pro recognised, 「Remove AIGC
Watermark」 Off (read back after a relaunch), credits 184, app English on Launcher Home (back there after the wrap-up's
Credit Details look), Stage, volume 0. Last log pull `logs/R8-h-20261222-035756` (--end); logcat capture stopped.

<!-- run-tables:tally (run-log.ts report-tables: do not edit between the markers) -->
## Tally (333 rows of phase R8)

| Segment | Rows | Pass | Fail | Blocked | Inconclusive | Not run | Carried, not run (in Fail / Blocked) |
|---|---|---|---|---|---|---|---|
| R8-a | 7 | 7 | 0 | 0 | 0 | 0 | 0 |
| R8-b | 15 | 13 | 0 | 2 | 0 | 0 | 0 |
| R8-c | 16 | 12 | 0 | 4 | 0 | 0 | 0 |
| R8-d | 31 | 23 | 0 | 8 | 0 | 0 | 0 |
| R8-e | 13 | 9 | 0 | 4 | 0 | 0 | 0 |
| R8-f | 14 | 8 | 3 | 3 | 0 | 0 | 0 |
| R8-g | 30 | 21 | 7 | 2 | 0 | 0 | 0 |
| R8-i | 37 | 32 | 5 | 0 | 0 | 0 | 0 |
| R8-j | 24 | 20 | 4 | 0 | 0 | 0 | 0 |
| R8-k | 36 | 36 | 0 | 0 | 0 | 0 | 0 |
| R8-l | 36 | 20 | 16 | 0 | 0 | 0 | 0 |
| R8-m | 36 | 28 | 8 | 0 | 0 | 0 | 0 |
| R8-n | 35 | 25 | 4 | 6 | 0 | 0 | 0 |
| R8-h | 3 | 1 | 1 | 1 | 0 | 0 | 0 |
| **Total** | 333 | 255 | 48 | 30 | 0 | 0 | 0 |

By disposition: Fail: 11 defect, 1 spec-addition, 36 question · Blocked: 13 defect, 17 test-data.
<!-- /run-tables:tally -->

<!-- run-tables:fails (run-log.ts report-tables: do not edit between the markers) -->
## Fail and Blocked, by disposition

| Result | Disposition | Case | Carried | What |
|---|---|---|---|---|
| Fail | defect | TC-054 |  | No 「AIGC Watermark」 dialog opens: with the switch Off, 「Generate for ◆ 10」 starts the generation at once. |
| Fail | defect | TC-057 |  | Step 1 (dialog closes): defect, there is no dialog to answer: 「Generate for ◆ 10」 went straight to the popup (TC-054, DRA262611P0229 Won't Fix, KF-011). |
| Fail | defect | TC-119 |  | The prompt-only song carries no C2PA manifest: c2patool 0.29.0 says 「Error: No claim found」. |
| Fail | defect | TC-126 |  | The AI Voice Changer asset carries no C2PA manifest, while the sheet expects a CyberLink signature (Apt1 VoiceChangerV2 有簽章). |
| Fail | defect | TC-272 |  | The editor comes back with the selection dropped: after Text to Image's ‹ the main-track keyboard photo is no longer selected (global toolbar Edit / Audio / Text / Overlay / Effects instead of the photo toolbar, no sele… |
| Fail | defect | TC-273 |  | System Back drops the selection too: after Back on Text to Image the editor shows the global toolbar with nothing selected, where the row expects the keyboard photo still selected; known, DRA262611P0345 (open; as R5, R6… |
| Fail | defect | TC-278 |  | The editor comes back with the selection dropped: after Text to Image's ‹ the overlay thermos photo is no longer selected (global toolbar, no PIP selection frame on the preview or the timeline), where the row expects th… |
| Fail | defect | TC-279 |  | System Back drops the selection too: after Back on Text to Image the editor shows the global toolbar with nothing selected, where the row expects the overlay photo still selected; known, DRA262611P0345 (open; as R5, R6). |
| Fail | defect | TC-343 |  | No 「AIGC Watermark」 dialog opens from Global › Audio › AI Music Generator: with the switch Off, 「Generate for ◆ 5」 starts the generation at once (DRA262611P0229 Won't Fix, KF-011, as the primary entry TC-054), and the s… |
| Fail | defect | TC-351 |  | No 「AIGC Watermark」 dialog opens from Global › AI Magic › AI Music Generator: with the switch Off, 「Generate for ◆ 5」 starts the generation at once (DRA262611P0229 Won't Fix, KF-011, as TC-054 / TC-343), and the song ca… |
| Fail | defect | TC-359 |  | No 「AIGC Watermark」 dialog opens from Global › Audio › Music › AI Music Generator: with the switch Off, 「Generate for ◆ 5」 starts the generation at once (DRA262611P0229 Won't Fix, KF-011, as TC-054 / TC-343 / TC-351), a… |
| Fail | spec-addition | TC-159 |  | Entries that open this table's tools are still not under requirements.md › ### Entry points (gaps for the next draft, the same as R7/R6): Launcher small shortcuts page 1 Image to Video (HOT) / Character Motion Swap / Re… |
| Fail | question | TC-064 |  | No AI label in the editor preview during the first two seconds of a project with AI Text to Speech content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-067 |  | No AI label in the editor preview during the first two seconds of a project with AI Voice Changer content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-070 |  | No AI label in the editor preview during the first two seconds of a project with AI Anime content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-073 |  | No AI label in the editor preview during the first two seconds of a project with AI Cartoon content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-076 |  | No AI label in the editor preview during the first two seconds of a project with AI Sketch content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-157 |  | Every editor export read carries one CyberLink C2PA manifest, switch Off and On alike; the spec does not say whether it should (Q-13, filed to PM as DRA262611P0322), so the row records it as a question. c2patool 0.29.0… |
| Fail | question | TC-172 |  | Video Edit by Chat is not under the clip toolbar's 「Effects」 (the toolbar sheet's Video › Effects, 8/M); 2612161 has it on the Video toolbar's first layer, between 「Split」 and 「Volume」, as in R6/R7 (Q-22, drafted as ISS… |
| Fail | question | TC-173 |  | The page opened from the selected clip shows no source: the selected U_20250224163404216.mp4 (non-AI, 6.78 s, 480×640 portrait shown, 30 fps, on the main track) is not brought in; the source box reads 「Import a Video」 a… |
| Fail | question | TC-178 |  | Video Edit by Chat is not under the PIP clip toolbar's 「Effects」 (the toolbar sheet's PIP Video › Effects, 7/E); 2612161 has it on the PIP Video toolbar's first layer, between 「Split」 and 「Volume」, as in R6/R7 (Q-22, dr… |
| Fail | question | TC-179 |  | The page opened from the selected overlay clip shows no source: the overlay clip U_1620580704931375023.mp4 (non-AI, 320×568, 29.97 fps, 21.15 s, ffprobe) is not brought in (「Import a Video」, 「Generate Video ~ --」), so t… |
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
| Fail | question | TC-295 |  | The editor preview shows no AI label while the Text to Speech content plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R5, R6, R7. |
| Fail | question | TC-296 |  | Leaving Text to Speech with ‹ leaves a new text title on the timeline: the entry adds a 「Tap to Edit」 title before the voice panel, and after typing (「Second line for the back test.」, setval), ✓ and ‹ (iv_back) on 「Sele… |
| Fail | question | TC-297 |  | System Back on 「Select Voice」 leaves the new text title on the timeline too, as ‹ does (TC-296): after typing 「Third line for the system back test.」, ✓ and Back, the title stays at the playhead (overlay track at 00:06,… |
| Fail | question | TC-301 |  | The editor preview shows no AI label while the Text to Speech content plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as TC-295, R5, R6, R… |
| Fail | question | TC-302 |  | Leaving Text to Speech with ‹ leaves a new text title on the timeline, as from Text › Text to Speech (TC-296): after typing 「Second line for the back test.」, ✓ and ‹ (iv_back) on 「Select Voice」 the title stays at the pl… |
| Fail | question | TC-303 |  | System Back on 「Select Voice」 leaves the new text title on the timeline too (「Third line for the system back test.」 stays at the playhead on the overlay track at 00:06, project 00:06 → 00:11), as TC-302. |
| Fail | question | TC-307 |  | The editor preview shows no AI label while the Text to Speech content plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R5, R6, R7 and TC… |
| Fail | question | TC-313 |  | The editor preview shows no AI label while the AI-voiced clip plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R6, R7. |
| Fail | question | TC-314 |  | Leaving AI Voice Changer (Global › Audio) with ✕ leaves the main clip selected although nothing was selected before: the entry selects the clip under the playhead when the panel opens (outlined in the preview) and the e… |
| Fail | question | TC-315 |  | Leaving AI Voice Changer (Global › Audio) with system Back leaves the main clip selected although nothing was selected before, as ✕ does (TC-314): nothing selected (Global toolbar, no outline, TC-315-before) → Audio › A… |
| Fail | question | TC-319 |  | The editor preview shows no AI label while the AI-voiced overlay clip plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R6, R7. |
| Fail | question | TC-325 |  | The editor preview shows no AI label while the AI-voiced audio clip plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R6, R7. |
| Fail | question | TC-331 |  | The editor preview shows no AI label while the AI Cartoon photo shows (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R6, R7. |
| Fail | question | TC-337 |  | The editor preview shows no AI label while the AI Sketch photo shows (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R6, R7. |
| Fail | question | TC-367 |  | System Back from My Artwork opened through ☰ Menu returns to the Launcher Home tab with the ☰ Menu closed, not to the ☰ Menu it was opened from (as R6 / R7). |
| Fail | question | TC-008 |  | After a reset 「Remove AIGC Watermark」 reads ON, signed out and signed in, where the row expects Off (R-009 assumption, Q-1; DRA262611P0227, PM: On by default on a fresh install; KF-028). |
| Blocked | defect | TC-032 |  | No AI Storytelling result could be made on 17.0.0 (2612161) (upstream defect, O-3; as R6 O-5 and R5 O-9, KP-175), so the row's precondition (a finished story) cannot be met. |
| Blocked | defect | TC-033 |  | No AI Storytelling result could be made on 17.0.0 (2612161) (upstream defect, O-3; as R6 O-5 and R5 O-9, KP-175), so the row's precondition (a finished story) cannot be met. |
| Blocked | defect | TC-034 |  | No AI Storytelling result could be made on 17.0.0 (2612161) (upstream defect, O-3; as R6 O-5 and R5 O-9, KP-175), so the row's precondition (a finished story) cannot be met. |
| Blocked | defect | TC-110 |  | No AI Storytelling result could be made on 17.0.0 (2612161) (upstream defect, O-3; as R6 O-5 and R5 O-9, KP-175), so the row's precondition (a finished story) cannot be met. |
| Blocked | defect | TC-055 |  | Upstream TC-054: the music 「AIGC Watermark」 dialog never opens on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so there is no Cancel to tap. |
| Blocked | defect | TC-056 |  | Upstream TC-054: the music 「AIGC Watermark」 dialog never opens on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it. |
| Blocked | defect | TC-344 |  | Upstream TC-343: the music 「AIGC Watermark」 dialog never opens from Global › Audio › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so Cancel cannot be tried on it; the generation… |
| Blocked | defect | TC-345 |  | Upstream TC-343: the music 「AIGC Watermark」 dialog never opens from Global › Audio › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it; the genera… |
| Blocked | defect | TC-352 |  | Upstream TC-351: the music 「AIGC Watermark」 dialog never opens from Global › AI Magic › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so Cancel cannot be tried on it; the generati… |
| Blocked | defect | TC-353 |  | Upstream TC-351: the music 「AIGC Watermark」 dialog never opens from Global › AI Magic › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it; the gen… |
| Blocked | defect | TC-360 |  | Upstream TC-359: the music 「AIGC Watermark」 dialog never opens from Global › Audio › Music › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so Cancel cannot be tried on it; the gen… |
| Blocked | defect | TC-361 |  | Upstream TC-359: the music 「AIGC Watermark」 dialog never opens from Global › Audio › Music › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it; th… |
| Blocked | defect | TC-128 |  | Upstream TC-054: the music 「AIGC Watermark」 dialog still never opens on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so there is no 「Don’t show again」 to tick and steps 2–5 cannot test what that tick… |
| Blocked | test-data | TC-052 |  | Instagram is not installed on the SM-A5560 (adb pm list packages at 18:01 lists no com.instagram.android; only Facebook packages). |
| Blocked | test-data | TC-053 |  | Instagram is not installed on the SM-A5560 (adb pm list packages at 18:01 lists no com.instagram.android; only Facebook packages). |
| Blocked | test-data | TC-044 |  | Instagram is not installed on the SM-A5560 (adb pm list packages 18:06 and 18:18: no instagram package). |
| Blocked | test-data | TC-045 |  | Instagram is not installed on the SM-A5560 (adb pm list packages 18:18: no instagram package). |
| Blocked | test-data | TC-092 |  | n/a: the build offers no Flux model for Image to Video. |
| Blocked | test-data | TC-095 |  | n/a: the build offers no Hailuo model for Image to Video. |
| Blocked | test-data | TC-029 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android, so no result can be made (KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-030 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android, so no result can be made (KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-031 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android, so no result can be made (KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-109 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android, so no result can be made (KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-101 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 20:25 does not offer a Flux model. |
| Blocked | test-data | TC-103 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 20:25 does not offer a Vidu model. |
| Blocked | test-data | TC-104 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 20:25 does not offer a Hailuo model. |
| Blocked | test-data | TC-105 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 20:25 does not offer a Pixverse model. |
| Blocked | test-data | TC-120 |  | n/a: 2612161 offers no song-from-lyrics path. |
| Blocked | test-data | TC-079 |  | Instagram is not installed on the SM-A5560 (pm list packages: no instagram at 21:29); the editor's share screen after the TTS project's Off export lists YouTube, TikTok, Facebook, More only (screenshots/TC-079-share.png… |
| Blocked | test-data | TC-080 |  | Instagram is not installed on the SM-A5560 (as TC-079: pm list packages has no instagram at 21:29; the editor's share screen lists YouTube, TikTok, Facebook, More). |
<!-- /run-tables:fails -->

<!-- run-tables:waits (run-log.ts report-tables: do not edit between the markers) -->
## Generation waits (66 recorded: 175.0 min, 4.6 min of it used for other rows, 3%)

| Generation of | Minutes | How | Minutes used | Rows worked on meanwhile | Planned rows run in it |
|---|---|---|---|---|---|
| TC-009 | 0.4 | in-place | 0.0 |  | none planned |
| TC-010 | 0.1 | in-place | 0.0 |  | none planned |
| TC-011 | 0.2 | in-place | 0.0 |  | none planned |
| TC-121 | 0.3 | in-place | 0.0 |  | none planned |
| TC-117 | 0.5 | in-place | 0.0 |  | none planned |
| TC-020 | 4.4 | in-place | 0.0 |  | none planned |
| TC-093 | 1.9 | in-place | 0.0 |  | none planned |
| TC-094 | 0.9 | in-place | 0.0 |  | none planned |
| TC-096 | 1.3 | in-place | 0.0 |  | none planned |
| TC-097 | 1.6 | in-place | 0.0 |  | none planned |
| TC-091 | 2.9 | in-place | 0.0 |  | none planned |
| TC-017 | 2.6 | in-place | 0.0 |  | none planned |
| TC-114 | 9.3 | in-place | 0.0 |  | none planned |
| TC-023 | 4.8 | in-place | 0.0 |  | none planned |
| TC-111 | 7.1 | in-place | 0.0 |  | none planned |
| TC-026 | 13.9 | in-place | 0.0 |  | none planned |
| TC-107 | 9.6 | in-place | 0.0 |  | none planned |
| TC-032 | no end recorded | in-place |  |  | none planned |
| TC-032 | 1.0 | in-place | 0.0 |  | none planned |
| TC-032 | 4.4 | left | 4.4 | TC-110 | none planned |
| TC-038 | 10.2 | in-place | 0.0 |  | none planned |
| TC-041 | 2.3 | in-place | 0.0 |  | none planned |
| TC-012 | 1.3 | in-place | 0.0 |  | none planned |
| TC-013 | 1.4 | in-place | 0.0 |  | none planned |
| TC-100 | 3.7 | in-place | 0.0 |  | none planned |
| TC-106 | 1.8 | in-place | 0.0 |  | none planned |
| TC-054 | 0.7 | in-place | 0.2 | TC-057 | none planned |
| TC-063 | 0.9 | in-place | 0.0 |  | none planned |
| TC-098 | 0.9 | in-place | 0.0 |  | none planned |
| TC-070 | 11.0 | in-place | 0.0 |  | none planned |
| TC-064 | 0.2 | in-place | 0.0 |  | none planned |
| TC-067 | 0.2 | in-place | 0.0 |  | none planned |
| TC-073 | 1.6 | in-place | 0.0 |  | none planned |
| TC-076 | 0.7 | in-place | 0.0 |  | none planned |
| TC-083 | 1.0 | in-place | 0.0 |  | none planned |
| TC-163 | 1.6 | in-place | 0.0 |  | none planned |
| TC-169 | 1.5 | in-place | 0.0 |  | none planned |
| TC-175 | 1.5 | in-place | 0.0 |  | none planned |
| TC-181 | 1.5 | in-place | 0.0 |  | none planned |
| TC-187 | 0.9 | in-place | 0.0 |  | none planned |
| TC-193 | 0.9 | in-place | 0.0 |  | none planned |
| TC-199 | 5.1 | in-place | 0.0 |  | 0 of 3 (not TC-202, TC-203, TC-204) |
| TC-205 | 4.7 | in-place | 0.0 |  | 0 of 3 (not TC-208, TC-209, TC-210) |
| TC-211 | 4.5 | in-place | 0.0 |  | 0 of 3 (not TC-226, TC-227, TC-228) |
| TC-229 | 1.2 | in-place | 0.0 |  | none planned |
| TC-235 | 13.2 | in-place | 0.0 |  | 0 of 3 (not TC-238, TC-239, TC-240) |
| TC-241 | 18.5 | in-place | 0.0 |  | 0 of 3 (not TC-244, TC-245, TC-246) |
| TC-247 | 2.6 | in-place | 0.0 |  | 0 of 3 (not TC-250, TC-251, TC-252) |
| TC-253 | 3.2 | in-place | 0.0 |  | 0 of 3 (not TC-256, TC-257, TC-258) |
| TC-259 | 0.6 | in-place | 0.0 |  | none planned |
| TC-265 | 1.0 | in-place | 0.0 |  | none planned |
| TC-271 | 0.3 | in-place | 0.0 |  | none planned |
| TC-277 | 0.2 | in-place | 0.0 |  | none planned |
| TC-283 | 0.2 | in-place | 0.0 |  | none planned |
| TC-289 | 0.2 | in-place | 0.0 |  | none planned |
| TC-295 | 0.1 | in-place | 0.0 |  | none planned |
| TC-301 | 0.2 | in-place | 0.0 |  | none planned |
| TC-307 | 0.2 | in-place | 0.0 |  | none planned |
| TC-313 | 0.3 | in-place | 0.0 |  | none planned |
| TC-319 | 0.3 | in-place | 0.0 |  | none planned |
| TC-325 | 0.2 | in-place | 0.0 |  | none planned |
| TC-331 | 0.6 | in-place | 0.0 |  | none planned |
| TC-337 | 1.5 | in-place | 0.0 |  | none planned |
| TC-372 | 0.8 | in-place | 0.0 |  | none planned |
| TC-374 | 0.7 | in-place | 0.0 |  | none planned |
| TC-370 | 1.2 | in-place | 0.0 |  | none planned |
| TC-128 | 0.3 | in-place | 0.0 |  | none planned |
<!-- /run-tables:waits -->

<!-- run-tables:questions (run-log.ts report-tables: do not edit between the markers) -->
## Open questions (18: 4 filed, 12 determined, 2 not-reached)

| Question | Outcome | eBug | Settled by |
|---|---|---|---|
| Q-1 | filed | DRA262611P0227 | R8 (2026-12-21-r8-full, 17.0.0.2612161) |
| Q-2 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-3 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-4 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-6 | determined | DRA262611P0229 | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-7 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-8 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-9 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-10 | filed | DRA262611P0224 | R8 (2026-12-21-r8-full, 17.0.0.2612161) |
| Q-11 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-12 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-13 | filed | DRA262611P0322 | R8 (2026-12-21-r8-full, 17.0.0.2612161) |
| Q-14 | not-reached |  | R8 (2026-12-21-r8-full, 17.0.0.2612161) |
| Q-16 | not-reached |  | R8 (2026-12-21-r8-full, 17.0.0.2612161) |
| Q-17 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-19 | determined |  | Q1 (2026-11-26-q1-questions, 16.9.0.2611231) |
| Q-20 | determined | DRA262611P0229 | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-22 | filed | DRA262612P0088, DRA262611P0203, DRA262611P0341 | R8 (2026-12-21-r8-full, 17.0.0.2612161) |
<!-- /run-tables:questions -->

<!-- run-tables:observations (run-log.ts report-tables: do not edit between the markers) -->
## Observations (16: 6 finding, 3 knowledge, 3 environment, 4 tooling)

| Observation | Category | Closest case | Segment | Outcome | What |
|---|---|---|---|---|---|
| O-1 | environment | - | R8-a | none: Environment: a Play Store WebView update killed the app at setup (am_kill killDueToPackageUpdate), not a crash; relaunched, no row affected | Setup 17:45:32: the app was killed by Android (am_kill 'stop com.google.android.webview due to killDueToPackageUpdate') while Mine was being opened: a Play Store WebView update, n… |
| O-2 | tooling | TC-020 | R8-d | none: Tooling: waitfor matched progress_hud_spinnerImageView by substring; TC-020's wait record overstates (262 s vs ~46 s in logcat); later waits used logcat applyEffect lines; no verdict rests on it | waitfor "View\|…" on the Image to Video task list answered at once on progress_hud_spinnerImageView (waitfor matches resource ids by substring), so the TC-020 wait record reads 262… |
| O-3 | finding | TC-032 | R8-d | ticket: DRA262612P0140 (charged AI Storytelling tasks kept, no playable video; Assigned) with DRA262612P0225 (429 polling, RDResolved, still 3/3 on 2612161). Refund check at the wrap-up: no refund for the 3 × 25 (19:47, 19:51, 19:54) by 04:01 on 12-22 (~8 h): Credit Details 12/22 03:55 → 12/21 18:36 has no returned/refund row, the run's 37 logcat getCreditHistory reads (to 01:38) none after 11:47Z, totalRemain never rose by 25/75 (screenshots/wrapup-credit-details-*.png; inbox I-390) | AI Storytelling failed twice on 2612161 (R8-d, as R6 O-5 / R5 O-9, KP-175): stories 「AI Storytelling 1221」 (19:47:27) and 「AI Storytelling 1221(1)」 (19:51:06), Hobby & Life, 3 non… |
| O-4 | knowledge | TC-013 | R8-f | knowledge: Inbox I-388 (contradicts KP-083: Text to Video 「Create another one」 keeps the last model) | On 17.0.0 (2612161) Text to Video's 「Create another one」 kept the model of the last task (Kling O3 after TC-012, Seedance 2.0 after TC-100), while a fresh open from AI Magic › Tex… |
| O-5 | environment | TC-086 | R8-g | none: Environment: the Pro test subscription lapsed on its 30-min test schedule and a push caught the Export tap; Pro bought again on the Play test sheet 21:21, TC-086 rerun | At 21:20:06 (TC-086) the editor's 「Export」 tap (top bar, y≈170) landed while a heads-up push was over the top of the screen: the app went to the background, a Google Play 「訂閱」 (su… |
| O-6 | tooling | TC-072 | R8-g | fixed: TTS and prompts set with setval + ✓ (btn_ok) from R8-g on, never type after clear; 「Project 12-21(2)」's extra copies kept out of every verdict (TC-072 judged on the anime clip) | Stray key events changed an editor project. |
| O-7 | tooling | TC-168 | R8-j | fixed: recipes/vec-controls.steps updated in R8-i: setval for the prompt, wait 3 after the reference-photo Back, fingerdrag 150 1000 → 300 from the source box, ?hidekb, tap 259 1550; ran whole without a stop in TC-174 and TC-180. Pro tab is tapped by id tv_premium. | recipes/vec-controls.steps did not run as written on the SM-A5560 (R8-i, TC-162/TC-168): 「scrollto Try with inspirations」 did not move the Video Edit by Chat page, so 「tap 259 175… |
| O-8 | finding | TC-198 | R8-j | ebug: ISS-AWA-50 | Reel Creator: on a Cinematic template's media page (Micro Cinema, the camera photo picked, 「Your media 1/1」, 「Generate ◆ 48」) a tap on the template cover (reelCreatorPreviewCover)… |
| O-9 | knowledge | TC-252 | R8-k | knowledge: Inbox I-387 (bears on KP-296 / ISS-AWA-46: intermittent) | Talking Avatar's Voice Changer sheet from an audio clip (TC-252, 00:51) opened filled at once (Effect / Professional / Mellow / Bright / Deep / Other with voices), about 3 h after… |
| O-10 | environment | TC-252 | R8-k | none: Environment: the Pro test subscription lapses on its 30-min test schedule; bought again on the Play test sheet 01:00:48 (Pro, +100), no row affected | The Pro test subscription bought/renewed on the Play test sheet lapsed at ~00:52: Stage pushes 「Your benefits end in 1 days 😢 Keep enjo…」 and 「Oh no .. |
| O-11 | finding | TC-276 | R8-l | none: Held: not reproduced (1 of 2; the second Back returned to Text to Image as from the Photo entry); possibly a doubled key event; recheck before any eBug (listed under Not raised in ebugs/2026-12-21-r8) | Text to Image opened from the editor's PIP Photo toolbar › Tools: system Back on its history page (iv_history) once went straight back to the editor, closing Text to Image as well… |
| O-12 | tooling | TC-330 | R8-m | none: A slip of the segment's own swipe, undone on the phone (↶) before the rows that depend on the photo's place were run; no result rests on the moved photo. | TC-330: a fingerdrag meant for the AI Style Transfer tab row (y 1032) landed on the editor preview and moved the selected overlay photo to the left edge; the panel was closed with… |
| O-13 | finding | TC-343 | R8-n | ebug: ISS-AWA-51 | After a generation from Global › Audio › AI Music Generator (TC-343), the generating popup closed by itself and My AI Music opened (~10 s, no tap). |
| O-14 | finding | TC-351 | R8-n | ebug: ISS-AWA-51 | O-13 again after TC-351 (Global › AI Magic entry): the auto-opened My AI Music › Back showed the form, a second Back the AI Music Generator page with only its top bar (empty fragm… |
| O-15 | finding | TC-359 | R8-n | ebug: ISS-AWA-51 | O-13 again after TC-359 (Global › Audio › Music entry): auto-opened My AI Music › Back → form, Back → the AI Music Generator page with only its top bar (empty, obs3-empty.png); it… |
| O-16 | knowledge | TC-008 | wrap-up | knowledge: Inbox I-389 (confirms KF-028 and KP-093 after pm clear on 2612161) | After the R8-h pm clear on 2612161 the Play Pro test subscription was recognised at first launch (credits popup 「100 monthly credits have been added with your Pro subscription」) a… |
<!-- /run-tables:observations -->

<!-- run-tables:time (run-log.ts report-tables: do not edit between the markers) -->
## Time

| Segment | Test time |
|---|---|
| R8-a | 0h 05m |
| R8-b | 0h 15m |
| R8-c | 0h 29m |
| R8-d | 1h 49m |
| R8-e | 0h 21m |
| R8-f | 0h 20m |
| R8-g | 0h 53m |
| R8-i | 0h 58m |
| R8-j | 0h 57m |
| R8-k | 1h 27m |
| R8-l | 1h 03m |
| R8-m | 0h 40m |
| R8-n | 0h 47m |
| R8-h | 0h 10m |
| **Total** (with the time before the first case and after the last) | 10h 17m |

Wall 10h 17m (2026-12-21T09:45Z → 2026-12-21T20:01Z) · idle 0h 00m in 0 gap(s) over 15 min (`run-log.ts time`).
<!-- /run-tables:time -->

<!-- run-tables:usage (run-log.ts report-tables: do not edit between the markers) -->
## AI usage

| Segment | Made with | Model | AI steps | Input | Cache write | Cache read | Output | Weighted |
|---|---|---|---|---|---|---|---|---|
| R8-a | Claude | claude-opus-5-5 | 54 | 0.00 M | 0.15 M | 6.80 M | 0.01 M | 0.93 M |
| R8-b | Claude | claude-opus-5-5 | 142 | 0.00 M | 0.21 M | 26.32 M | 0.05 M | 3.12 M |
| R8-c | Claude | claude-opus-5-5 | 150 | 0.00 M | 0.22 M | 27.70 M | 0.05 M | 3.30 M |
| R8-d | Claude | claude-opus-5-5 | 346 | 0.00 M | 0.32 M | 85.20 M | 0.10 M | 9.41 M |
| R8-e | Claude | claude-opus-5-5 | 119 | 0.00 M | 0.31 M | 20.70 M | 0.04 M | 2.65 M |
| R8-f | Claude | claude-opus-5-5 | 182 | 0.00 M | 0.25 M | 37.33 M | 0.06 M | 4.36 M |
| R8-g | Claude | claude-opus-5-5 | 292 | 0.00 M | 0.49 M | 70.82 M | 0.09 M | 8.12 M |
| R8-i | Claude | claude-opus-5-5 | 287 | 0.00 M | 0.32 M | 71.63 M | 0.09 M | 8.01 M |
| R8-j | Claude | claude-opus-5-5 | 264 | 0.00 M | 0.29 M | 60.40 M | 0.08 M | 6.79 M |
| R8-k | Claude | claude-opus-5-5 | 363 | 0.00 M | 0.39 M | 106.23 M | 0.10 M | 11.62 M |
| R8-l | Claude | claude-opus-5-5 | 367 | 0.00 M | 0.44 M | 106.38 M | 0.12 M | 11.77 M |
| R8-m | Claude | claude-opus-5-5 | 259 | 0.00 M | 0.36 M | 60.19 M | 0.08 M | 6.88 M |
| R8-n | Claude | claude-opus-5-5 | 257 | 0.00 M | 0.30 M | 59.69 M | 0.08 M | 6.75 M |
| R8-h | Claude | claude-opus-5-5 | 86 | 0.00 M | 0.16 M | 13.88 M | 0.03 M | 1.74 M |
| wrap-up | Claude | claude-opus-5-5 | 154 | 0.00 M | 0.40 M | 32.97 M | 0.09 M | 4.24 M |
| **Total** | Claude | claude-opus-5-5 | 3322 | 0.01 M | 4.62 M | 786.25 M | 1.06 M | 89.70 M |

Weighted: input-token equivalents by each model's own price ratios (Codex input 1, cache write 1, cache read 0.1, output 8; Claude input 1, cache write 1.25, cache read 0.1, output 5). A message counts for the segment of the next case recorded after it.
<!-- /run-tables:usage -->

<!-- run-tables:wrapup (run-log.ts report-tables: do not edit between the markers) -->
## Wrap-up steps

| Step | State | Note |
|---|---|---|
| logs | done | every case's window sliced: 333/333 under logs/*/by-case (14 segment pulls + R8-h-preclear); last pull R8-h-20261222-035756 with --end, live capture stopped (no adb logcat process on the host) |
| ebug-drafts | done | ebugs/2026-12-21-r8: 9 entries (new: ISS-AWA-50 O-8 Reel Creator cover tap, ISS-AWA-51 O-13/14/15 empty AI Music Generator page; seen again: ISS-AWA-32, -45, -31 Q-22, -17; redrafted from R8: ISS-AWA-42; kept, not seen on R8: ISS-AWA-46, -44); replaces the unreviewed R6/R7 batches; every Fail, Blocked and O-1..O-16 mapped; boxes.json applied to the 7 new frames; nothing filed |
| ebug-dedupe | done | ecl_query.py dedupe (Android pool, 9 entries, 0 open on 17.0.0 of 394) + bugs --text Reel Creator, Cinematic Reel, AI Music Generator, Talking Avatar, Text to Image; 16 cited tickets re-read 2026-12-22 (unchanged since R7); dedupe.txt written; nothing commented on |
| ebug-review-page | done | ebug-review.ts → ebugs/2026-12-21-r8/20261222_eBug_review_AIGC-Watermark-R8_17.0.0.html (9 cards, format 0 errors, TR261216-0056); looked at 600 px with all 12 details open: scrollWidth 600, nothing past the edge, all 17 frames load (browser pane, static server 127.0.0.1:4399, stopped at the end of the wrap-up) |
| questions | done | question-status.json: 18 settled on R8 — 12 determined, 4 filed (Q-1 P0227, Q-10 P0224, Q-13 P0322, Q-22 P0088 + draft ISS-AWA-31), 2 not-reached (Q-14 pptx not supplied, Q-16 no result under 2 s); filed and not-reached re-read on R8, tickets unchanged |
| coverage | done | coverage-page.ts pdr/aigc-watermark android --draft 20261201-130000 --runs 2026-12-21-r8-full → android/coverage.html: controls 8 pressed (row) / 32 n/a / 1 blocked of 41, arrows 9 walked / 1 blocked of 10, PM notes 32/32 (18 ran, 14 n/a); 0 tap-log proofs (Android writes no taps.jsonl; actions.jsonl 4,932 commands) |
| knowledge | done | I-386–I-390 and O-1–O-16 processed: new KP-304 supersedes KP-083; KP-175/174/296/134/068/264 updated; KF-028, KP-093 verified; check 332 OK |
| usage | done | report.md › AI usage: wall/test 10h17m (no idle gap); 3,254 AI steps, 87.5 M weighted (Claude Opus 5.5, wrap-up 86 steps so far); account weekly 14 % → 32 % (6.25× seat, shared) from runs/usage.jsonl, end reading logged 20:09Z |
| todo | done | Saved library/pdr/summary.android.json: 1 version (3 steps), 9 AT steps; pdr ios also refreshed |
| hub | done | Hub: sent 48 files (8 MB) to the hub |
| recipes | done | recipes.ts listed 12 stretches (+40 smaller): #1 Reel templates walk, #2 music controls, #3 Video Edit by Chat controls are recipes already (reel-templates-walk, music-controls, vec-controls; vec-controls fixed in R8-i, O-7); #11 written as recipes/aigc-switch-toggle.steps (draft, start/end stated); the rest left: one-row navigations to different entries (#4–#10, #12) whose taps differ per entry or are a generation step a row must watch |
| storage | done | runs-storage.ts logs/dedupe pdr/aigc-watermark android --apply (scoped to android: the iOS R5 run of the feature is unfinished, BLOCKER at R5-g): 0 MB unzipped log copies, up to 718 MB identical files cloned; newest-run media rule: R7's 6,320 media files / logs zips (2,324 MB: screenshots 1,230, files 706, logs 246, .thumbs 73, recordings 68) moved to ~/.Trash/run-media-prune-20261222/pdr-spec-agent-v2/ keeping layout; R1–R6 had none left; R8 keeps its media |
<!-- /run-tables:wrapup -->
