# AIGC Watermark (Android) — round R6 report

Phase R6 of draft `drafts/20261201-130000` on the approved v10 table (333 rows, MUI aside), old run format (REQ-036:
no segment briefs, no carried failures, no replay, every generation waited for in place). Run plan:
`../RUN-PLAN-20261218-R6.md`. Nothing was filed: eBug drafts and the review page only.

- **Build:** PowerDirector 17.0.0 (2612161), TR261216-0056 (「17.0.0.2612161 (Deluxe) for CyberLink 6 Languages (R6)」),
  installed with `adb install -r` on 2026-12-17.
- **Phone:** Samsung SM-A5560, adb R5CXA1FBTFJ, Android 17 (the A53 R5CTB22S05Y on the same hub was never touched).
- **Server:** Stage (`testserver.config`; on 17.0.0 a 「STAGE」 pill replaces the yellow bar, O-1).
- **Account:** qaapp.pdra@gmail.com, signed in with the Google button (no password). Pro test subscription bought
  again on the Play test-card sheet when it lapsed (08:55, 13:02, 16:54); two 500-credit test packs (09:43, 14:08).
- **Run:** 2026-12-18 08:50 → 20:29 (UTC+8), 14 segments R6-a … R6-n, R6-h (one-way states and pm clear) last.

## What changed since R5 (16.9.0 build 2611301)

Same tally shape as R5 (253 / 50 / 30 → 254 / 49 / 30). New on 2612161: Pro tab › My Artwork draws no Text to Image
thumbnails (TC-368, passed on 2611301); Text to Video and Image to Video gain HappyWan and HappyWan Prime, Gemini Omni
Flash is 1.2 in Image to Video, Text to Image has 8 models and 5 ratios, Kling 4.0 now ◆30 with a quality row (O-3,
O-6, O-9, O-11); Cinematic Reel Creator is called 「Reel Creator」 in the editor; the switch's On-after-reset default
holds on Free too (O-17). Unchanged: no music AIGC dialog (DRA262611P0229 Won't Fix), songs and Voice Changer files
without C2PA, Q-10 / Q-13 / Q-22, AI Storytelling 429 polling failure, the PM-owned navigation tickets P0345 – P0350.
Every label check passed: Off saves and exports labelled 12 % of the short side at 0.0 / 1.9 s and gone at 2.1 s,
On saves unlabelled, one CyberLink manifest on every image and video save.

## Findings and eBug drafts

Batch `../../ebugs/2026-12-18-r6/` (6 cards; review page
`20261218_eBug_review_AIGC-Watermark-R6_17.0.0.html`, TRCode TR261216-0056; format check 0 errors):

| Entry | Finding | Owner · Class · Sev | New / known |
|---|---|---|---|
| ISS-AWA-42 | Pro tab › My Artwork: Text to Image tiles blank (TC-368) | RD · Functional · S3 | new on 2612161 |
| ISS-AWA-44 | Video Edit by Chat result opened from its task list has no Save (O-4) | RD · Functional · S3 | new |
| ISS-AWA-32 | AI Voice Changer voice file carries no C2PA manifest (TC-126) | RD · Functional · S3 | R5 draft, never reviewed; still reproduces |
| ISS-AWA-45 | My AI Music shows several rows playing at once (O-14) | RD · Functional · S4 | new |
| ISS-AWA-31 | Video Edit by Chat on the Video / PIP Video first layer, not under Effects (Q-22) | PM · UX · S3 | R5 draft; still reproduces |
| ISS-AWA-17 | AI Music Generator songs carry no C2PA manifest (TC-119, TC-343/351/359) | PM · Functional · S3 | R2/R5 draft; still reproduces |

Left off as same-OS duplicates (`dedupe.txt`): the R5 draft ISS-AWA-33 / O-5 (AI Storytelling fails 2 of 2 after one
HTTP 429 status poll) = DRA262612P0225 (RDResolved on 2612111, RD's root cause is exactly this polling; still 2/2 on
2612161) and DRA262612P0140 (charged Storytelling tasks with no video); O-10 (Text to Video: HappyWan Prime cannot be
picked, HappyWan models show no price) = DRA262612P0227 and DRA262612P0226. Reel Creator's half of Q-22 (TC-202/208)
is DRA262612P0088. Every other failure is cited against an open Android ticket (P0224, P0322, P0227, P0345 – P0350)
or dropped by a ruling (P0229 music dialog, P0342 selected clip not taken).

**AI Storytelling refund (late-refund check, wrap-up):** the two stories charged 25 each at 10:53 and 10:56. On the A55
at 20:33 (9.6 h later) Credit Details shows both 「AI Storytelling -25」 rows and no returned row of 25; the only
returned rows since 10:53 are the two Vidu Q2 +15 (O-8) and the Pixverse V6 +20 (O-16)
(`screenshots/wrapup-ledger-storytelling.png`, `wrapup-ledger-top.png`). The server finishes the story (FCM 「almost
ready」), so the charge is covered by DRA262612P0140 / P0225 rather than a missing-refund ticket of its own.

## Observations

All 17 have an outcome (table below): O-4 and O-14 became drafts, O-5 and O-10 are covered by existing tickets, O-8
(Vidu Q2 server failures, refunded within a minute), O-13 (Stage credit outage 17:03–17:40, Text to Image Generate
silent) and O-16 (Pixverse task hung ~45 min, failed, refunded) are environment and not raised; the rest are
knowledge already in the inbox (I-341 – I-368).

## Coverage

`coverage-page.ts pdr/aigc-watermark android --draft 20261201-130000 --runs 2026-12-18-r6-full` → `android/coverage.html`:
controls 8 pressed by their rows, 32 n/a, 1 blocked (41 groups); flow arrows 9 walked, 1 blocked (10); PM notes 32/32
(18 ran, 14 n/a). No tap-log proof: the Android device script writes no `taps.jsonl` (5,209 commands in
`actions.jsonl`).

## Time and AI usage

Wall 11 h 47 m (08:50 → 20:37 UTC+8, wrap-up included), test time 11 h 32 m, one idle gap of 15 min; per segment in
the table below. AI usage: Claude Opus 5.5 only, 3,376 AI steps, 91.1 M weighted input-token equivalents (782 M cache
read, 5.8 M cache write, 1.1 M output); the heaviest segments are R6-k (11.7 M), R6-l (9.8 M) and R6-d (9.3 M).
Account usage card (6.25× Team seat, shared account, an upper bound): weekly 23 % at the R6 start (00:50Z) → 51 %
after R6-h (12:30Z), +28 points over the run; the 5-hour window reset twice (05:00Z, 10:00Z) and peaked at 82 %
(09:58Z, after R6-l).

## Phone at the end

App 2612161 on the Launcher Home, English, signed in (qaapp.pdra@gmail.com), Free (the Pro test subscription lapsed
after the pm clear; not rebought, no Pro row left), 254 credits, Stage, 「Remove AIGC Watermark」 Off, volume 0.
Logcat capture stopped (last pull `logs/R6-h-20261218-202918` with `--end`; `logcat status`: not running).

## Wrap-up steps left to others

knowledge, todo, hub and storage are done outside this wrap-up and recorded by whoever does them.

<!-- run-tables:tally (run-log.ts report-tables: do not edit between the markers) -->
## Tally (333 rows of phase R6)

| Segment | Rows | Pass | Fail | Blocked | Inconclusive | Not run | Carried, not run (in Fail / Blocked) |
|---|---|---|---|---|---|---|---|
| R6-a | 7 | 7 | 0 | 0 | 0 | 0 | 0 |
| R6-b | 15 | 13 | 0 | 2 | 0 | 0 | 0 |
| R6-c | 16 | 12 | 0 | 4 | 0 | 0 | 0 |
| R6-d | 31 | 23 | 0 | 8 | 0 | 0 | 0 |
| R6-e | 13 | 9 | 0 | 4 | 0 | 0 | 0 |
| R6-f | 14 | 8 | 3 | 3 | 0 | 0 | 0 |
| R6-g | 30 | 21 | 7 | 2 | 0 | 0 | 0 |
| R6-i | 37 | 32 | 5 | 0 | 0 | 0 | 0 |
| R6-j | 24 | 20 | 4 | 0 | 0 | 0 | 0 |
| R6-k | 36 | 36 | 0 | 0 | 0 | 0 | 0 |
| R6-l | 36 | 20 | 16 | 0 | 0 | 0 | 0 |
| R6-m | 36 | 28 | 8 | 0 | 0 | 0 | 0 |
| R6-n | 35 | 24 | 5 | 6 | 0 | 0 | 0 |
| R6-h | 3 | 1 | 1 | 1 | 0 | 0 | 0 |
| **Total** | 333 | 254 | 49 | 30 | 0 | 0 | 0 |

By disposition: Fail: 12 defect, 1 spec-addition, 36 question · Blocked: 13 defect, 17 test-data.
<!-- /run-tables:tally -->

<!-- run-tables:fails (run-log.ts report-tables: do not edit between the markers) -->
## Fail and Blocked, by disposition

| Result | Disposition | Case | Carried | What |
|---|---|---|---|---|
| Fail | defect | TC-054 |  | No 「AIGC Watermark」 dialog opens: with the switch Off, 「Generate for ◆ 10」 starts the generation at once. |
| Fail | defect | TC-057 |  | Step 1 (dialog closes): defect, there is no dialog to answer: 「Generate for ◆ 10」 went straight to the popup (TC-054, DRA262611P0229 Won't Fix, KF-011). |
| Fail | defect | TC-119 |  | The prompt-only song carries no C2PA manifest: c2patool 0.29.0 says 「Error: No claim found」. |
| Fail | defect | TC-126 |  | The AI Voice Changer asset carries no C2PA manifest, while the sheet expects a CyberLink signature (Apt1 VoiceChangerV2 有簽章). |
| Fail | defect | TC-272 |  | The editor comes back with the selection dropped: after Text to Image's ‹ the main-track photo is no longer selected (global toolbar Edit / Audio / Text / Overlay / Effects instead of the photo toolbar), where the row e… |
| Fail | defect | TC-273 |  | System Back drops the selection too: after Back on Text to Image the editor shows the global toolbar with nothing selected, where the row expects the photo still selected; known, DRA262611P0345 (open, as R5). |
| Fail | defect | TC-278 |  | The editor comes back with the selection dropped: after Text to Image's ‹ the overlay photo is no longer selected (global toolbar, no PIP box), where the row expects the same selection; known, DRA262611P0345 (open, as R… |
| Fail | defect | TC-279 |  | System Back drops the selection too: after Back on Text to Image the editor shows the global toolbar with nothing selected, where the row expects the overlay photo still selected; known, DRA262611P0345 (open, as R5). |
| Fail | defect | TC-343 |  | No 「AIGC Watermark」 dialog opens from Global › Audio › AI Music Generator: with the switch Off, 「Generate for ◆ 5」 starts the generation at once (DRA262611P0229 Won't Fix, KF-011, as the primary entry TC-054), and the s… |
| Fail | defect | TC-351 |  | No 「AIGC Watermark」 dialog opens from Global › AI Magic › AI Music Generator: with the switch Off, 「Generate for ◆ 5」 starts the generation at once (DRA262611P0229 Won't Fix, KF-011, as TC-054 / TC-343), and the song ca… |
| Fail | defect | TC-359 |  | No 「AIGC Watermark」 dialog opens from Global › Audio › Music › AI Music Generator: with the switch Off, 「Generate for ◆ 5」 starts the generation at once (DRA262611P0229 Won't Fix, KF-011, as TC-054 / TC-343 / TC-351), a… |
| Fail | defect | TC-368 |  | Mine (Pro tab) › My Artwork draws no Text to Image thumbnails: the row's tiles stay black (four on Dec 18 with 「+4」, one on Dec 17) after waiting, scrolling away and back, and opening and closing the list, while AI Magi… |
| Fail | spec-addition | TC-159 |  | Entries that open this table's tools are not under requirements.md › ### Entry points (gaps for the next draft, as R5): Launcher small shortcuts page 1 Image to Video (HOT) / Character Motion Swap / Reel Creator (NEW) /… |
| Fail | question | TC-064 |  | No AI label in the editor preview during the first two seconds of a project with AI Text to Speech content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-067 |  | No AI label in the editor preview during the first two seconds of a project with AI Voice Changer content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-070 |  | No AI label in the editor preview during the first two seconds of a project with AI Anime content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-073 |  | No AI label in the editor preview during the first two seconds of a project with AI Cartoon content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-076 |  | No AI label in the editor preview during the first two seconds of a project with AI Sketch content (switch Off); rests on Q-10 (the editor-preview label is an assumption) → PM. |
| Fail | question | TC-157 |  | Every editor export read carries one CyberLink C2PA manifest, switch Off and On alike; the spec does not say whether it should (Q-13, filed to PM as DRA262611P0322), so the row records it as a question. c2patool 0.29.0… |
| Fail | question | TC-172 |  | Video Edit by Chat is not under the clip toolbar's 「Effects」 (the toolbar sheet's Video › Effects, 8/M); 2612161, like 2611301 and 2611251, has it on the Video toolbar's first layer, between 「Split」 and 「Volume」 (Q-22,… |
| Fail | question | TC-173 |  | The page opened from the selected clip shows no source: the selected U_20250224163404216.mp4 (non-AI, 6.78 s, 480×640 portrait shown, 30 fps, on the main track) is not brought in; the source box reads 「Import a Video」 a… |
| Fail | question | TC-178 |  | Video Edit by Chat is not under the PIP clip toolbar's 「Effects」 (the toolbar sheet's PIP Video › Effects, 7/E); 2612161, like 2611301 and 2611251, has it on the PIP Video toolbar's first layer, between 「Split」 and 「Vol… |
| Fail | question | TC-179 |  | The page opened from the selected overlay clip shows no source: the overlay clip U_1620580704931375023.mp4 (non-AI, 320×568, 29.97 fps, 21.15 s) is not brought in (「Import a Video」, 「Generate Video ~ --」), so there is n… |
| Fail | question | TC-202 |  | Cinematic Reel Creator (「Reel Creator」 on 17.0.0) is not under the photo toolbar's 「Effects」 (the toolbar sheet's Photo › Effects, 7/E); 2612161, like 2611301 (R5), 2611251 (E1) and 2611193 (R3), has it on the Photo too… |
| Fail | question | TC-203 |  | The page opened from the selected photo shows no source: the selected 20250227_113709.jpg (non-AI camera photo, thermos, on the main track) is not brought in; the Reel Creator Home shows only templates and no price, and… |
| Fail | question | TC-208 |  | Cinematic Reel Creator (「Reel Creator」 on 17.0.0) is not under the PIP photo toolbar's 「Effects」 (the toolbar sheet's PIP Photo › Effects, 7/E); 2612161, like 2611301 (R5) and 2611251 (E1), has it on the PIP Photo toolb… |
| Fail | question | TC-209 |  | The page opened from the selected overlay photo shows no source: the overlay photo 20250227_113709.jpg (non-AI, thermos) is not brought in; the Reel Creator Home shows only templates and no price, and Cinematic › Micro… |
| Fail | question | TC-283 |  | An AI Cartoon result is not listed in My Artwork: AI Magic › My Artwork has no AI Cartoon category (AI Anime Video, AI Art, Character Motion Swap, Image to Video, Reel Creator, Talking Avatar, Text to Image, Text to Vid… |
| Fail | question | TC-284 |  | Leaving AI Cartoon at its photo step lands in an empty editor, not on the AI Magic tab: ‹ (top_toolbar_back) on the Add Media page that 「Try It Now」 opens shows an empty editor (「Tap to insert media on main track.」, 00:… |
| Fail | question | TC-285 |  | System Back at AI Cartoon's photo step lands in an empty editor, not on the AI Magic tab, as ‹ does (TC-284): Back on the Add Media page after 「Try It Now」 shows an empty editor (「Tap to insert media on main track.」, 00… |
| Fail | question | TC-289 |  | An AI Sketch result is not listed in My Artwork: My Artwork has no AI Sketch category (the same nine categories as TC-283), so there is no result page and no 「Save」 (steps 4–5); the result lives only as the style on the… |
| Fail | question | TC-290 |  | Leaving AI Sketch at its photo step lands in an empty editor, not on the AI Magic tab: ‹ (top_toolbar_back) on the Add Media page after 「Try It Now」 shows an empty editor (「Tap to insert media on main track.」, 00:00/00:… |
| Fail | question | TC-291 |  | System Back at AI Sketch's photo step lands in an empty editor, not on the AI Magic tab, as ‹ does (TC-290): Back on the Add Media page after 「Try It Now」 shows an empty editor (「Tap to insert media on main track.」, 00:… |
| Fail | question | TC-295 |  | The editor preview shows no AI label while the Text to Speech content plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R5 and R6-g. |
| Fail | question | TC-296 |  | Leaving Text to Speech with ‹ leaves a new text title on the timeline: the entry adds a 「Tap to Edit」 title before the voice panel, and after typing (「Second line for the back test.」), ✓ and ‹ on 「Select Voice」 the titl… |
| Fail | question | TC-297 |  | System Back on 「Select Voice」 leaves the new text title on the timeline too, as ‹ does (TC-296): after typing 「Third line for the system back test.」, ✓ and Back, the title stays at the playhead (00:02, project 00:06 → 0… |
| Fail | question | TC-301 |  | The editor preview shows no AI label while the Text to Speech content plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as TC-295, R5 and R6… |
| Fail | question | TC-302 |  | Leaving Text to Speech with ‹ leaves a new text title on the timeline, as from Text › Text to Speech (TC-296): after typing 「Second line for the back test.」, ✓ and ‹ on 「Select Voice」 the title stays at the playhead (00… |
| Fail | question | TC-303 |  | System Back on 「Select Voice」 leaves the new text title on the timeline too (「Third line for the system back test.」 stays at the playhead 00:02, project 00:06 → 00:07), as TC-302. |
| Fail | question | TC-307 |  | The editor preview shows no AI label while the Text to Speech content plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R5 and TC-295/301. |
| Fail | question | TC-313 |  | The editor preview shows no AI label while the AI-voiced clip plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R5. |
| Fail | question | TC-314 |  | Leaving AI Voice Changer (Global › Audio) with ✕ leaves the main clip selected although nothing was selected before: the entry selects the clip under the playhead when the panel opens (outlined in the preview) and the e… |
| Fail | question | TC-315 |  | Leaving AI Voice Changer (Global › Audio) with system Back leaves the main clip selected although nothing was selected before, as ✕ does (TC-314): nothing selected (Global toolbar, no outline, screenshots/TC-315-before.… |
| Fail | question | TC-319 |  | The editor preview shows no AI label while the AI-voiced overlay clip plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R5. |
| Fail | question | TC-325 |  | The editor preview shows no AI label while the AI-voiced audio clip plays (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R5. |
| Fail | question | TC-331 |  | The editor preview shows no AI label while the AI Cartoon photo shows (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R5. |
| Fail | question | TC-337 |  | The editor preview shows no AI label while the AI Sketch photo shows (step 3, Q-10, DRA262611P0224 open), and the export's manifest question (step 9, Q-13, DRA262611P0322 open) is left to PM, as R5. |
| Fail | question | TC-367 |  | System Back from My Artwork opened through ☰ Menu returns to the Launcher Home tab with the ☰ Menu closed, not to the ☰ Menu it was opened from. |
| Fail | question | TC-008 |  | After a reset 「Remove AIGC Watermark」 reads ON, signed out and signed in, where the row expects Off (R-009 assumption, Q-1; DRA262611P0227, PM: On by default on a fresh install). |
| Blocked | defect | TC-032 |  | No AI Storytelling result could be made on 17.0.0 (2612161) (upstream defect, O-5; as R5 O-9 on 2611301, KP-175): two stories (Launcher 「AI Storytelling」 › Hobby & Life › Try Now, non-AI U_PHOTO photos ×2 + U_VIDEO clip… |
| Blocked | defect | TC-033 |  | No AI Storytelling result could be made on 17.0.0 (2612161) (upstream defect, O-5; as R5 O-9 on 2611301, KP-175): two stories (Launcher 「AI Storytelling」 › Hobby & Life › Try Now, non-AI U_PHOTO photos ×2 + U_VIDEO clip… |
| Blocked | defect | TC-034 |  | No AI Storytelling result could be made on 17.0.0 (2612161) (upstream defect, O-5; as R5 O-9 on 2611301, KP-175): two stories (Launcher 「AI Storytelling」 › Hobby & Life › Try Now, non-AI U_PHOTO photos ×2 + U_VIDEO clip… |
| Blocked | defect | TC-110 |  | No AI Storytelling result could be made on 17.0.0 (2612161) (upstream defect, O-5; as R5 O-9 on 2611301, KP-175): two stories (Launcher 「AI Storytelling」 › Hobby & Life › Try Now, non-AI U_PHOTO photos ×2 + U_VIDEO clip… |
| Blocked | defect | TC-055 |  | Upstream TC-054: the music 「AIGC Watermark」 dialog never opens on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so there is no Cancel to tap. |
| Blocked | defect | TC-056 |  | Upstream TC-054: the music 「AIGC Watermark」 dialog never opens on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it. |
| Blocked | defect | TC-344 |  | Upstream TC-343: the music 「AIGC Watermark」 dialog never opens from Global › Audio › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so Cancel cannot be tried on it; the generation… |
| Blocked | defect | TC-345 |  | Upstream TC-343: the music 「AIGC Watermark」 dialog never opens from Global › Audio › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it; the genera… |
| Blocked | defect | TC-352 |  | Upstream TC-351: the music 「AIGC Watermark」 dialog never opens from Global › AI Magic › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so Cancel cannot be tried on it; the generati… |
| Blocked | defect | TC-353 |  | Upstream TC-351: the music 「AIGC Watermark」 dialog never opens from Global › AI Magic › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it; the gen… |
| Blocked | defect | TC-360 |  | Upstream TC-359: the music 「AIGC Watermark」 dialog never opens from Global › Audio › Music › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so Cancel cannot be tried on it; the gen… |
| Blocked | defect | TC-361 |  | Upstream TC-359: the music 「AIGC Watermark」 dialog never opens from Global › Audio › Music › AI Music Generator on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so system Back cannot be tried on it; th… |
| Blocked | defect | TC-128 |  | Upstream TC-054: the music 「AIGC Watermark」 dialog still never opens on 2612161 with the switch Off (DRA262611P0229 Won't Fix, KF-011), so there is no 「Don’t show again」 to tick and steps 2–5 cannot test what that tick… |
| Blocked | test-data | TC-052 |  | Instagram is not installed on the SM-A5560 (adb pm list packages at 09:02 lists no com.instagram.android; only com.facebook.katana and Facebook system packages). |
| Blocked | test-data | TC-053 |  | Instagram is not installed on the SM-A5560 (adb pm list packages at 09:02 lists no com.instagram.android; only com.facebook.katana and Facebook system packages). |
| Blocked | test-data | TC-044 |  | Instagram is not installed on the SM-A5560 (pm list packages 09:20 has no instagram package); the Veo 3.1 result page's Share Video row shows YouTube, TikTok, Facebook, More only (KP-273: the page hides a target whose a… |
| Blocked | test-data | TC-045 |  | Instagram is not installed on the SM-A5560 (pm list packages 09:20 has no instagram package); Share Video shows YouTube, TikTok, Facebook, More (screenshots/TC-044-share.png, switch On). |
| Blocked | test-data | TC-092 |  | n/a: the build offers no Flux model for Image to Video. |
| Blocked | test-data | TC-095 |  | n/a: the build offers no Hailuo model for Image to Video. |
| Blocked | test-data | TC-029 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android (KP-117, KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-030 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android (KP-117, KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-031 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android (KP-117, KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-109 |  | Blocked: 17.0.0 (2612161) offers no Video Object Removal on Android (KP-117, KF-012; the toolbar sheet's 「AI Remove」 is iOS-only, entry-points / DRA262611P0341). |
| Blocked | test-data | TC-101 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 11:25 does not offer a Flux model. |
| Blocked | test-data | TC-103 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 11:25 does not offer a Vidu model. |
| Blocked | test-data | TC-104 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 11:25 does not offer a Hailuo model. |
| Blocked | test-data | TC-105 |  | n/a: Text to Video on 17.0.0 (2612161), Stage, Pro, read 11:25 does not offer a Pixverse model. |
| Blocked | test-data | TC-120 |  | n/a: 2612161 offers no song-from-lyrics path. |
| Blocked | test-data | TC-079 |  | Instagram is not installed on the SM-A5560 (pm list packages: no instagram at 12:27); the editor's share screen after the TTS project's Off export lists YouTube, TikTok, Facebook, More only (screenshots/TC-079-share.png… |
| Blocked | test-data | TC-080 |  | Instagram is not installed on the SM-A5560 (as TC-079: pm list packages has no instagram; the editor's share screen lists YouTube, TikTok, Facebook, More). |
<!-- /run-tables:fails -->

<!-- run-tables:questions (run-log.ts report-tables: do not edit between the markers) -->
## Open questions (18: 4 filed, 12 determined, 2 not-reached)

| Question | Outcome | eBug | Settled by |
|---|---|---|---|
| Q-1 | filed | DRA262611P0227 | R6 (2026-12-18-r6-full, 17.0.0.2612161) |
| Q-2 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-3 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-4 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-6 | determined | DRA262611P0229 | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-7 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-8 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-9 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-10 | filed | DRA262611P0224 | R6 (2026-12-18-r6-full, 17.0.0.2612161) |
| Q-11 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-12 | determined |  | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-13 | filed | DRA262611P0322 | R6 (2026-12-18-r6-full, 17.0.0.2612161) |
| Q-14 | not-reached |  | R6 (2026-12-18-r6-full, 17.0.0.2612161) |
| Q-16 | not-reached |  | R6 (2026-12-18-r6-full, 17.0.0.2612161) |
| Q-17 | determined |  | R3 (2026-11-23-r3-full, 16.9.0.2611193) |
| Q-19 | determined |  | Q1 (2026-11-26-q1-questions, 16.9.0.2611231) |
| Q-20 | determined | DRA262611P0229 | R5 (2026-12-01-r5-full, 16.9.0.2611301) |
| Q-22 | filed | DRA262612P0088, DRA262611P0203, DRA262611P0341 | R6 (2026-12-18-r6-full, 17.0.0.2612161) |
<!-- /run-tables:questions -->

<!-- run-tables:observations (run-log.ts report-tables: do not edit between the markers) -->
## Observations (17: 4 finding, 10 knowledge, 3 environment)

| Observation | Category | Closest case | Segment | Outcome | What |
|---|---|---|---|---|---|
| O-1 | knowledge | TC-001 | R6-b | knowledge: I-341 → KP-005 (STAGE pill) | On 17.0.0 (2612161) the Stage Launcher shows a 「STAGE」 pill at the top right of the Home banner (beside the bell) instead of a yellow top bar; testserver.config present in /sdcard… |
| O-2 | knowledge | TC-049 | R6-b | knowledge: KF-006 (automatic gallery copies on 2612161) | On 2612161 Text to Image's 「Add to Timeline」 writes a gallery copy (Pictures/cyberlink/PowerDirector/Text to Image/1_<task id>.png, labelled with the switch Off) even for a result… |
| O-3 | knowledge | TC-092 | R6-d | knowledge: I-342 → KP-283 / KP-284 (13 Image to Video models) | On 17.0.0 (2612161, Stage, Pro) Image to Video offers 13 models: Kling 4.0 (default), Kling O3, Pixverse V6, HappyWan, HappyWan Prime, Wan 3.0, Gemini Omni Flash 1.2, Happy Horse… |
| O-4 | finding | TC-114 | R6-d | ebug: ISS-AWA-44 (ebugs/2026-12-18-r6); knowledge I-347 → KP-285 | On 17.0.0 (2612161) the Video Edit by Chat result page has no 「Save」 when the Kling O3 task 「Video Edit by Chat - 2」 (landscape 1660 × 1244 result, 10 s U_VIDEO keyboard clip) is… |
| O-5 | finding | TC-032 | R6-d | ticket: DRA262612P0225 (RDResolved, same 429 root cause, still 2/2 on 2612161) and DRA262612P0140; no returned row of 25 at 20:33 (9.6 h later); R5 draft ISS-AWA-33 dropped as duplicate | On 17.0.0 (2612161, Stage, Pro, A55) AI Storytelling still fails 2 of 2 on its own status polling: the server answers HTTP 429 TooManyRequests to the app's 0.5 s polls (10:53:56,… |
| O-6 | knowledge | TC-101 | R6-e | knowledge: I-350 → KP-283 / KP-284 (11 Text to Video models) | On 17.0.0 (2612161, Stage, Pro, A55) Text to Video offers 11 models: Kling 4.0 (default), HappyWan, HappyWan Prime, Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy H… |
| O-7 | knowledge | TC-059 | R6-g | knowledge: KP-087 (My AI Music ⋮ Report, songs written to Music) | On 17.0.0 (2612161) each My AI Music row has a fourth control, ⋮ (btn_more), whose sheet holds only 「Report」: still no Download, songs are still written to /sdcard/Music/cyberlink… |
| O-8 | environment | TC-083 | R6-g | none: server-side Vidu Q2 failure; both 15 returned within a minute (KP-120, KP-007); not a defect of the build | On 17.0.0 (2612161, Stage, Pro, A55) Image to Video Vidu Q2 failed 2 of 2 at 12:41 and 12:44 with the non-AI camera photo 20251125_152425.jpg and the same prompt that Vidu Q2 gene… |
| O-9 | knowledge | TC-186 | R6-j | knowledge: KP-284 (Image and Text to Video prices on 2612161, supersedes KP-135) | On 17.0.0 (2612161, Stage, Pro, A55) Image to Video's default model Kling 4.0 now prices ◆30 with a Video Quality Standard / Pro row (Launcher AI Magic tab, Editor › AI Magic and… |
| O-10 | finding | TC-228 | R6-j | ticket: DRA262612P0227 (HappyWan Prime selection) and DRA262612P0226 (HappyWan no price), both Assigned on 2612151 | On 17.0.0 (2612161, Stage, Pro, A55) Text to Video's model sheet lists 11 models, and HappyWan Prime cannot be chosen: tapping its card closes the sheet with 「HappyWan」 on the Mod… |
| O-11 | knowledge | TC-264 | R6-l | knowledge: I-359 → KP-286 (Text to Image models and settings) | On 17.0.0 (2612161, Stage, Pro, A55) Text to Image offers 8 models from both Launcher › AI Magic tab and Editor › Global › AI Magic, each with its prompt limit and 1K price: GPT-I… |
| O-12 | knowledge | TC-246 | R6-l | knowledge: I-360 → KP-126 / KP-121 (Talking Avatar) | On 17.0.0 (2612161, Stage, Pro, A55) Talking Avatar: (1) Step 1 offers 9 preset avatars in a scrolling row (woman on orange, man in glasses, woman in glasses, man in white tee, ma… |
| O-13 | environment | TC-277 | R6-l | knowledge: I-362 → KP-067; not drafted: Stage credit outage seen once, cleared by a relaunch, no client step repeats it (listed under Not raised in ebugs/2026-12-18-r6) | On Stage, 2612161, A55, from 17:03 to about 17:40 the credit system failed for this account: CreditSystemManager logged refreshMemberToken / getMemberAuthServerKey 「Unsuccessful r… |
| O-14 | finding | TC-359 | R6-n | ebug: ISS-AWA-45 (ebugs/2026-12-18-r6) | On 17.0.0 (2612161, A55) My AI Music keeps an earlier song's row in its playing look (pause icon II, progress ring, waveform with its time 00:02–00:03) after another song is start… |
| O-15 | knowledge | TC-373 | R6-n | knowledge: I-366 → KP-287 (supersedes KP-115) | On 17.0.0 (2612161, Stage, A55) the editor completion banner's way back left the editor: banner 「View」 (in 「Project 12-18(7)」) › result page › system Back opened Image to Video's… |
| O-16 | environment | TC-372 | R6-n | knowledge: I-367 → KP-288 (stuck Image to Video task fails and refunds); not a defect of the build | On Stage, 2612161, A55, an Image to Video task (Pixverse V6 5s, ◆20, camera photo, from Editor › AI Magic, Custom 13, 19:08:47) stayed 「Processing… 1 minute left…」 (bar at 95) for… |
| O-17 | knowledge | TC-008 | wrap-up | knowledge: I-368 → KF-028 (supersedes KF-014); TC-008 cites DRA262611P0227 | After pm clear on 2612161 (20:25) with the Play Pro test subscription lapsed, the app came up Free (Christmas Special offer, Upgrade banner, Remove watermark row shown) and 「Remov… |
<!-- /run-tables:observations -->

<!-- run-tables:time (run-log.ts report-tables: do not edit between the markers) -->
## Time

| Segment | Test time |
|---|---|
| R6-a | 0h 07m |
| R6-b | 0h 18m |
| R6-c | 0h 26m |
| R6-d | 1h 40m |
| R6-e | 0h 23m |
| R6-f | 0h 21m |
| R6-g | 0h 55m |
| R6-i | 1h 05m |
| R6-j | 1h 04m |
| R6-k | 1h 42m |
| R6-l | 1h 05m |
| R6-m | 0h 39m |
| R6-n | 1h 26m |
| R6-h | 0h 13m |
| **Total** (with the time before the first case and after the last) | 11h 32m |

Wall 11h 47m (2026-12-18T00:50Z → 2026-12-18T12:36Z) · idle 0h 15m in 1 gap(s) over 15 min (`run-log.ts time`).
<!-- /run-tables:time -->

<!-- run-tables:usage (run-log.ts report-tables: do not edit between the markers) -->
## AI usage

| Segment | Made with | Model | AI steps | Input | Cache write | Cache read | Output | Weighted |
|---|---|---|---|---|---|---|---|---|
| R6-a | Claude | claude-opus-5-5 | 65 | 0.00 M | 0.18 M | 9.37 M | 0.02 M | 1.28 M |
| R6-b | Claude | claude-opus-5-5 | 170 | 0.00 M | 0.27 M | 30.17 M | 0.06 M | 3.64 M |
| R6-c | Claude | claude-opus-5-5 | 138 | 0.00 M | 0.22 M | 25.70 M | 0.04 M | 3.06 M |
| R6-d | Claude | claude-opus-5-5 | 325 | 0.00 M | 0.35 M | 83.65 M | 0.09 M | 9.25 M |
| R6-e | Claude | claude-opus-5-5 | 114 | 0.00 M | 0.33 M | 19.51 M | 0.04 M | 2.56 M |
| R6-f | Claude | claude-opus-5-5 | 157 | 0.00 M | 0.25 M | 32.87 M | 0.05 M | 3.83 M |
| R6-g | Claude | claude-opus-5-5 | 281 | 0.00 M | 0.50 M | 65.64 M | 0.08 M | 7.59 M |
| R6-i | Claude | claude-opus-5-5 | 292 | 0.00 M | 0.32 M | 74.17 M | 0.09 M | 8.26 M |
| R6-j | Claude | claude-opus-5-5 | 301 | 0.00 M | 0.37 M | 71.85 M | 0.10 M | 8.15 M |
| R6-k | Claude | claude-opus-5-5 | 377 | 0.00 M | 1.13 M | 96.54 M | 0.12 M | 11.65 M |
| R6-l | Claude | claude-opus-5-5 | 341 | 0.00 M | 0.43 M | 87.53 M | 0.11 M | 9.82 M |
| R6-m | Claude | claude-opus-5-5 | 262 | 0.00 M | 0.41 M | 64.73 M | 0.08 M | 7.41 M |
| R6-n | Claude | claude-opus-5-5 | 309 | 0.00 M | 0.34 M | 77.44 M | 0.11 M | 8.74 M |
| R6-h | Claude | claude-opus-5-5 | 105 | 0.00 M | 0.27 M | 16.27 M | 0.03 M | 2.14 M |
| wrap-up | Claude | claude-opus-5-5 | 191 | 0.00 M | 0.57 M | 41.38 M | 0.12 M | 5.43 M |
| **Total** | Claude | claude-opus-5-5 | 3428 | 0.01 M | 5.93 M | 796.82 M | 1.15 M | 92.84 M |

Weighted: input-token equivalents by each model's own price ratios (Codex input 1, cache write 1, cache read 0.1, output 8; Claude input 1, cache write 1.25, cache read 0.1, output 5). A message counts for the segment of the next case recorded after it.
<!-- /run-tables:usage -->

<!-- run-tables:wrapup (run-log.ts report-tables: do not edit between the markers) -->
## Wrap-up steps

| Step | State | Note |
|---|---|---|
| logs | done | last pull R6-h-20261218-202918 with --end (20:29); logcat status: not running, no other adb logcat capture on the host |
| ebug-drafts | done | ebugs/2026-12-18-r6: 6 entries after the dedupe (new: ISS-AWA-42 TC-368, ISS-AWA-44 O-4, ISS-AWA-45 O-14; R5 drafts still reproducing: ISS-AWA-32, ISS-AWA-31 Q-22, ISS-AWA-17); every Fail, Blocked and O-1..O-17 mapped; Storytelling ledger re-read on the A55 at 20:33, no late refund of 2 x 25 |
| ebug-dedupe | done | ecl_query.py dedupe (Android pool, 8 then 6 entries) + bugs --text sweeps; 8 open 17.0.0 tickets read; dropped ISS-AWA-33 (= DRA262612P0225/P0140) and O-10 (= DRA262612P0226/P0227); TC-202/208 now cited to DRA262612P0088; dedupe.txt written |
| ebug-review-page | done | ebug-review.ts → ebugs/2026-12-18-r6/20261218_eBug_review_AIGC-Watermark-R6_17.0.0.html (6 cards, TR261216-0056); looked at 600 px with every details open: scrollWidth 600, nothing past the edge, all images load. Opened in the browser pane from a static server on the batch folder (127.0.0.1:4399): the pages server on 4386 does not serve eBug review pages |
| questions | done | question-status.json: 18 questions settled — 12 determined, 4 filed (Q-1 P0227, Q-10 P0224, Q-13 P0322, Q-22 P0088 + draft ISS-AWA-31), 2 not-reached (Q-14 pptx not supplied, Q-16 no result under 2 s) |
| coverage | done | coverage-page.ts pdr/aigc-watermark android --draft 20261201-130000 --runs 2026-12-18-r6-full → android/coverage.html: controls 8 pressed (row) / 32 n/a / 1 blocked of 41, arrows 9 walked / 1 blocked of 10, PM notes 32/32 (18 ran, 14 n/a); 0 tap-log proofs (Android writes no taps.jsonl; actions.jsonl 5,209 commands) |
| knowledge | done | Inbox I-326, I-341–I-368 (Android, 19 items) filed; new KP-283–KP-290, KF-028; superseded KP-117→KP-283, KP-135→KP-284, KP-115→KP-287, KF-014→KF-028; KP-289 disputed vs KP-187; 25 entries updated/verified on 2612161; O-1..3,6..9,11,12,15..17 outcome knowledge; O-4,5,10,13,14 left to the eBug step; I-356 (iOS WDA) left open |
| usage | done | report.md › Time and AI usage: wall 11h47m, test 11h32m; 3,376 AI steps, 91.1 M weighted (Claude Opus 5.5); account weekly 23 % → 51 % (6.25× seat, shared) from runs/usage.jsonl |
| todo | done | To do summary pdr android saved 12-18 by Claude: 17.0.1 3 steps (2 GM blockers), 9 AT steps |
| hub | done | hub.ts push pdr/aigc-watermark: sent 53 files (18 MB) |
| storage | done | runs-storage logs --apply (0 MB unzipped copies) then dedupe --apply (up to 1,698 MB identical files cloned) |
<!-- /run-tables:wrapup -->
