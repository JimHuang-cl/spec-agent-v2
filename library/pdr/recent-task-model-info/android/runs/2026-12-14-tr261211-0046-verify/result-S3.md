# Result S3 — TR261211-0046 verify (17.0.0.2612111, SM-A5360 / Android 15, Stage, cltqauiap2 Free)

2026-12-14 11:50–12:11. Build read 2612111 at start; media volume 0. Templates on Stage today: 「Micro Cinema」 still
exists (first card of the Cinematic row, 1 Photo, 0:08, ◆48), so one Micro Cinema reel was made from photo 04 of the
rc-verify fixtures for P0418 / P0422 / P0424. 「Snap & Sway」 is the 6th card of the Transitions row (Selfie Shake,
Travel Recap, Outfit Recap, One Shot Flow, Walking Shift, Snap & Sway): the filed template itself was used for
P0095 and P0096. No 「I Agree」 notice showed at Generate. Credits 27,854 → 27,698 (48 + 54 + 54, log totalRemain).
A53 density 450 → 2.8125 px per dp.

## DRA262612P0095 — Leaving Recent Task during upload stops the task

**Verdict: OK (proposed)** — after the home icon was tapped ~1 s into the upload, the six uploads and the apply went on
from the Launcher / Image to Video, status polls ran every ~5 s while away, and reopening Recent Task from My Artwork
showed the task still progressing (4 minutes left) with no second upload; the task finished (View).

RD note: upload and apply ran in the Recent Task screen's ViewModel scope, cancelled when the home icon closed it →
app-wide task scope with a per-task guard (keeps running after leaving, never uploads the same task twice).

What I did
1. Cinematic Reel Creator › Transitions › Snap & Sway › Use › photos 01–06 › Next › Generate (11:53:48, adb tap);
   Recent Task with 「Snap & Sway 01 · Processing…」 at 2.7 s (screenshot), home icon at ~11:53:51 → Launcher.
2. Launcher › Image to Video (11:54:00, its intro sheet) › waited ~70 s › Back › AI Magic › My Artwork › first Reel
   Creator thumbnail (11:55:32) → Recent Task.

What I saw
- logcat (`logs/17.0.0.2612111_DRA262612P0095_log.txt`): Create session 11:53:50; 6 × 「Upload to S3」 11:53:51.3 –
  11:53:57.1, five of them after the Launcher came up (Project2Activity 11:53:52.5); 「Apply Effect: start」 11:53:57.1
  (response 200) while on the Launcher; then 「applyEffect status: Applying」 every ~5 s through Image to Video and My
  Artwork (88 polls 11:54:02–12:02:40). On reopening (11:55:33) only one 「query session」 (11:55:45) — **no upload line
  after 11:53:57** for the rest of the segment (8 uploads in all since 11:51: 2 for Micro Cinema + 6 for Snap & Sway).
- Reopened Recent Task: 「Snap & Sway 01 · 4 minutes left…」 (not restarted); finished at 12:02:40 (FCM 「Good news!…」)
  and the card read View. (The 11:55:46 push in the excerpt is Micro Cinema 01's.)
- Filed: nothing uploaded while away, photos sent again only on reopening — not reproduced.

Evidence: `17.0.0.2612111_DRA262612P0095_recent_task_before_home.png`, `17.0.0.2612111_DRA262612P0095_reopened.png`,
`17.0.0.2612111_DRA262612P0095_done.png`, `logs/17.0.0.2612111_DRA262612P0095_log.txt`.

Side effects: none seen (places checked: the Micro Cinema task running at the same time finished normally and its
upload was not repeated; My Artwork's Reel Creator row showed both tasks 「Processing...」; the card after reopening).
The task took ~9 min (longer than KP-121's 3.5–5 min) with two tasks running; not judged.

## DRA262612P0096 — Offline card never shows Retry

**Verdict: OK (proposed)** — offline, the Snap & Sway card turned 「Retry」 within ~5 s of the failed status query;
Retry (online) polled again without re-uploading, the card went back to Processing and then View.

RD note: a failed offline status query was reported only to the generate screen, the card stayed in progress and
polling stopped → the failed query marks the Reel Creator card as a network error with Retry; Retry polls again; the
card turns View when done.

What I did
1. Snap & Sway › Use › photos 07–12 › Next › Generate (12:04:29); waited in logcat for the sixth upload and
   「Apply Effect: start」 (12:04:35.6, response 200), `wifi off` at 12:04:36, stayed on Recent Task.
2. Checked at ~12:04:44 and 12:05:14: card 「Retry」 both times. `wifi on` 12:05:28, watched the card every ~10 s for
   ~1.5 min without tapping. Then tapped Retry (12:07:01).

What I saw
- 12:04:40.9 the first status query failed (UnknownHostException); by 12:04:44 the card showed 「Retry」 (outlined
  pill in place of the progress bar).
- Wi-Fi back on, Retry not tapped: the card **stayed 「Retry」** (12:05:39 → 12:06:50) and logcat shows no status query
  at all between 12:04:41 and 12:07:01 — polling does not resume by itself; the user has to tap Retry. This matches
  RD's Solution (Retry polls again); the filed Expect's 「online the card turns View」 happens only through Retry.
- Retry: 「query session」 12:07:02 → card 「Processing… · 1 minute left…」, polls every 5 s, no upload line after Retry;
  done 12:08:59 (push + 「applyEffect status: Done」); the card read View (seen on reopening the list from the
  template page's history button — I was in the result page / editor for P0422 / P0424 at that moment).

Evidence: `17.0.0.2612111_DRA262612P0096_offline_retry.png`, `17.0.0.2612111_DRA262612P0096_online_no_tap.png`,
`17.0.0.2612111_DRA262612P0096_after_retry.png`, `17.0.0.2612111_DRA262612P0096_view_after_retry.png`,
`logs/17.0.0.2612111_DRA262612P0096_log.txt`.

Side effects: none seen (places checked: other cards on the list stayed View offline; the Retry pill's text and border
unclipped; Processing after Retry). For the orchestrator: if PM expects the card to recover by itself once the network
returns (the filed Expect's second half), that is not what this build does — it waits for Retry. RD's Solution only
promises Retry, so I propose OK.

## DRA262611P0418 — Task list storage note and card 16 pt low

**Verdict: OK (proposed)** — on all three states the note sits 4 dp under the title bar and the first card 16 dp under
the note, as the design and RD's PR #3964 say.

RD note: shared Recent layout put the note 20 dp under the title bar and the card 22 dp under the note → Cinematic Reel
Creator task list uses 4 dp / 16 dp (first build with it 2612031).

Measured on the A53 (px from `els` bounds and from pixel rows of the screenshots; dp = px / 2.8125):

| State | Title bar bottom | Note box top | Note first glyph row | Note box bottom | First card top |
|---|---|---|---|---|---|
| Processing (after Generate, Micro Cinema 01) | 262 | 273 | 283 | 359 | 404 |
| Done (all View; list from My Artwork) | 262 | 273 | 283 | 359 | 404 |
| Done, from the history button | 262 | 273 | 283 | 359 | 404 |

- Note top − bar bottom = 11 px = **3.9 dp** (design 4 dp); card top − note bottom = 45 px = **16.0 dp** (design 16).
- Against the design in px (nav bar 44–92 dp, note 96, card 140): bar bottom 262 px = 93.2 dp (status bar here 45.2 dp
  vs 44), note 97.1 dp, card 143.6 dp. Card-from-bar 142 px = 50.5 dp vs design 48 dp: the 2.5 dp difference is the
  note's own height (two lines, 86 px = 30.6 dp vs 28 dp drawn), not the spacing.
- Filed fail comment on 2612021 (A55): note 319 px / card 467 px. On this phone the pre-fix 20 dp would put the note
  at ~318 px; it is now 273 px.
- Same values on the Generate-opened lists during P0096 (Retry, Processing, View states).

Evidence: `17.0.0.2612111_DRA262611P0418_processing.png`, `17.0.0.2612111_DRA262611P0418_done.png`,
`17.0.0.2612111_DRA262611P0418_history.png`.

Side effects: none seen (places checked: 「Select」 at the note's right (900–1035) does not overlap the note text,
which ends x 832; title and home icon; card borders).

## DRA262611P0422 — Share to has no Shorts

**Verdict: OK (proposed)** — with YouTube installed (`com.google.android.youtube`), Share to reads Shorts, YouTube,
Facebook, More; Shorts shows the same 「Before sharing to YouTube」 music-copyright notice as YouTube and then hands the
video to the YouTube app (ACTION_SEND video/mp4 → YouTube's CreationModesActivity, the Shorts create flow).

RD note: the result page never built a Shorts item (no label or icon on Android) → Shorts first in Share to, only with
YouTube installed, shared through YouTube with the same copyright notice and share log.

What I did / saw
1. Recent Task › Micro Cinema 01 › View → result page: `text_share` Shorts (x 45–259), YouTube, Facebook, More.
2. Shorts → toast 「Saved to Gallery」 (the share file: `ImageToVideo - Dec 14 - 1 - <ms>.mp4` in Video Enhance) and the
   dialog 「Before sharing to YouTube / …music copyright violation… / Don't show again / OK」. OK → YouTube in front
   (CreationModesActivity) on its account picker (the account has no channel). Nothing posted; Back returned to the
   result page.
3. One step past: YouTube button → same notice → same YouTube activity. Shorts and YouTube go through the same path, as
   RD says. No share log line shows in logcat for either (the share log is analytics; not readable here).

Not checked: Share to without YouTube installed (Shorts hidden) — uninstalling apps is out of scope on this phone.

Evidence: `17.0.0.2612111_DRA262611P0422_share_to.png`, `17.0.0.2612111_DRA262611P0422_shorts_notice.png`,
`17.0.0.2612111_DRA262611P0422_youtube_shorts.png` (account e-mail painted over).

Side effects: none seen in the icons and labels (Shorts icon and label aligned with the others, no clipping). See Other
observations for the grey box width.

## DRA262611P0424 — Add Text shows a black preview

**Verdict: OK (proposed)** — on a reel that starts on black (Micro Cinema: frame 0 mean luminance 0, fades in by
~0.5 s), Add Text shows the reel's frame behind 「Tap to Edit」, and the timeline shows the title at 0 s with the playhead
at ~0.5 s.

RD note: Add Text opened the editor at 0 s, black on Micro Cinema / One-Take Shot → title still added at 0 s, playhead
moved to 0.5 s after adding it.

What I did / saw
1. Result page (Micro Cinema 01) › Quick actions › Add Text → a first-use overlay 「Swipe anywhere on the preview…」;
   closed it by a tap at the top. Title room: the preview behind 「Tap to Edit」 is the reel's blue/sun-glow frame with
   the PowerDirector watermark, not black.
2. The reel file (pulled, 1080 × 1920, 8.04 s): mean luminance 0.0 at 0 s, 79 at 0.1 s, 169 at 0.5 s. The preview's top
   part matches the reel's frame at 0.50–0.54 s best (smallest difference among frames every 1/24 s, 0–1.5 s).
3. System Back twice → timeline: title clip 「Tap to…」 from 0 s; playhead at x 539.5 with 0 s at x 515 and 2 s at 617
   (51 px/s) → **0.48 s ≈ 0.5 s**; the time label reads 00:00/00:08 (whole seconds). The first timeline thumbnail is
   black (the reel's first frame).
4. Left with the editor's home icon → Launcher, no prompt. The reel itself is untouched; the editor keeps an auto-made
   project (likely 「Project 12-14」) — not deleted, tell me if it should go.

Evidence: `17.0.0.2612111_DRA262611P0424_add_text.png` (with the overlay), `17.0.0.2612111_DRA262611P0424_tap_to_edit.png`,
`17.0.0.2612111_DRA262611P0424_timeline_playhead.png`.

Side effects: none seen (places checked: 「Tap to Edit」 box, its handles and the watermark on the frame; title clip
start at 0 s; Play not pressed).

## Other observations

- Share to's grey box is 856 px wide (x 45–901) while the row and the 「Share to」 title span 990 px, leaving 134 px empty
  on the right with four items. Not judged; compare with the Design result page (node 107-2675) if the orchestrator
  wants a design check.
- During the YouTube hand-off one status query of Snap & Sway 02 failed (12:07:43, UnknownHostException while YouTube was
  in front, Wi-Fi on, ping fine afterwards); polling went on (query session 12:07:53, the app back in front) and the
  task finished. Unclear whether the card showed Retry for those 10 s.
- Right after Generate a new card reads 「0 minutes left…」 with an empty bar (Micro Cinema 01, Snap & Sway 01), and
  after Retry 「1 minute left…」 at 60% while the server said Applying 0; the estimate is not real progress. Not judged.
- No 「Retry ~5 s during upload」 (KF-020) was seen on these two Snap & Sway tasks (not watched closely; uploads took ~6 s).

## State at the end

Launcher Home tab, English (system en-US, no per-app language), Wi-Fi on (17F_QA_Wifi_5G); Wi-Fi was off only
12:04:36–12:05:28. No setting or permission changed. New on the phone: three Reel Creator tasks (Micro Cinema 01,
Snap & Sway 01, Snap & Sway 02, all View), one gallery file 「ImageToVideo - Dec 14 - 1 - <ms>.mp4」 (from Shorts), one
editor project from Add Text. Credits 27,854 → 27,698. Logs pulled (`logs/S3-20261214-121017/`); the live capture
keeps running. Appium session left open (as earlier segments).

## Knowledge (parked)

- I-208 (reel-creator-ai-transition): offline status query → Retry; no auto-resume when Wi-Fi returns; Retry re-queries
  without re-upload.
- I-209 (reel-creator-ai-transition): Reel Creator logcat markers per task and their behaviour after leaving Recent Task.
- I-210 (reel-creator-ai-transition): Transitions row order on Stage 2026-12-14; Snap & Sway / Micro Cinema times.
- I-211 (cinematic-reel-recommendation): Share to Shorts / YouTube path, the notice, the Saved to Gallery file.
- I-212 (cinematic-reel-recommendation): Add Text overlay, playhead 0.5 s, Micro Cinema black frame 0, editor home.
- I-213 (cinematic-reel-recommendation): task list layout in px on the A53.
