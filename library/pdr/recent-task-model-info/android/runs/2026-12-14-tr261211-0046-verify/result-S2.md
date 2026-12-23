# Result S2 — TR261211-0046 verify (17.0.0.2612111, SM-A5360 / Android 15, Stage, cltqauiap2 Free)

2026-12-14 11:10–11:50. Build read 2612111 at start; media volume 0; Wi-Fi never turned off (17F_QA_Wifi_5G, ping 0%
loss at 11:28). Template: 「Paper Play」 is still the first Trending card (Photos & Videos, 1:00, 10–40 files).

Fixtures: the A53 had no rc-opus media, so `tools/make-rc-verify-media.py` (PIL + ffmpeg) made 40 numbered
1080×1920 solid-colour JPEGs and four 5-s 1080×1920 clips (V1–V4), pushed to `/sdcard/Pictures/rc-verify/` and
`/sdcard/Movies/rc-verify/` and media-scanned. They head Add Media's grids (V3 V4 V1 V2 on Video, 01–40 on Photo).
`tools/pick-until.py` (copied from the reel-creator-opus R2 run, panel top 1850 for the A53) picks up to N.

## DRA262612P0082 — Template Preview: long description has no 「More」

**Verdict: OK (proposed)** — Paper Play's description ends line 2 with 「stamp-… More」; More expands the full text;
tapping the expanded text collapses it; short descriptions show no More and do not change on tap.

RD note: description capped at two lines with a plain ellipsis and no More / expand logic → over two lines now ends
「… More」, More expands, tapping the expanded text collapses, short ones unchanged.

What I did / saw
1. Reel Creator › first Trending card (Paper Play): `tv_description` reads 「Turn your photos into a warm paper collage
   with cutouts and stamp-… More」, two lines, 「More」 bold white.
2. Tapped More → 「…stamp-style frames.」 in three lines; the name moved up (tv_name y 1882 → 1834), the description
   box grew (104 → 152 px) and ends at y 2052, above the Photos & Videos · 1:00 row (y 2072) and left of 「Use」.
3. Tapped the expanded text → back to two lines with 「… More」.
4. Short descriptions (Retro Poster, Fashion Edit, Color Rush, Flashback; two lines each) show no More; a tap on
   Flashback's description changed nothing.
5. One step past: expanded Paper Play, swiped to the next template and back → collapsed again (state resets per page).

Evidence: `17.0.0.2612111_DRA262612P0082_more.png`, `17.0.0.2612111_DRA262612P0082_expanded.png`,
`17.0.0.2612111_DRA262612P0082_collapsed_again.png`, `17.0.0.2612111_DRA262612P0082_short_unchanged.png`.

Side effects: none seen (places checked: More's weight and colour — bold white, legible on the dark gradient;
expanded text vs. the name, the volume button, the input-type row and 「Use」 — no overlap or clipping). The
expanded third line sits over a lighter part of the example video (the paper background), still readable thanks to
the bottom gradient.

## DRA262612P0091 — Template Preview: frame does not follow a fast timeline drag

**Verdict: OK (proposed)** — during a fast right-and-left drag the preview frame changes all through the drag
(longest hold ~0.4 s, at the turn-around), like a slow drag; playback resumes on release.

RD note: each move started an exact seek that the next move cancelled before a frame showed → scrubbing mode on
while dragging, off on release before playback resumes.

What I did
1. Paper Play template preview. `record start`, `fingerdrag 300 2163 810 2163 15 --then 270 2163` (30 moves, finger
   down ~2.8 s), `record stop P0091-fast-drag`. Frames sampled at 10 fps with ffmpeg; frame-to-frame difference of the
   picture area and the thick blue timeline (drag state) measured with PIL.
2. Same with 40 + 40 moves (slow, ~7.7 s down): `recordings/P0091-slow-drag.mp4`.

What I saw
- Fast drag (finger down 2.0–4.8 s in the recording): the picture changed at 2.3, 2.4, 2.6, 2.8, 2.9, 3.0, 3.2, 3.3,
  3.6, 4.0, 4.3, 4.4, 4.6 s — different scenes forward (cat bench → two friends → stamp cat → bread) and back again;
  the longest hold ~0.4 s (3.6–4.0 s, the reversal). The picture is not dimmed. Filed: one picture for ~2.7 s.
- Slow drag (2.1–9.8 s): changes every 0.1–0.5 s, longest hold ~0.5 s. Fast and slow now behave alike.
- On release the timeline goes thin and the video plays on (steady small frame differences after 4.8 s, scenes
  advancing; seek_bar_timeline 9785 a few seconds later).

Evidence: `17.0.0.2612111_DRA262612P0091_fast_drag_frames.jpg` (1.8–5.3 s, every 0.1 s),
`17.0.0.2612111_DRA262612P0091_slow_drag_frames.jpg` (every 0.3 s); recordings `recordings/P0091-fast-drag.mp4`,
`recordings/P0091-slow-drag.mp4`.

Side effects: none seen (places checked: the timeline's thick / thin states, the description block and 「Use」 during
and after the drag, playback after release).

## DRA262612P0083 — Add Media: no panel or counter until a file is picked

**Verdict: OK (proposed)** — before any pick the bottom panel shows 「0/40 files · Video 00:00 / 05:00」 with no Next and
no storyboard; after one pick and unpick (by the grid and by the storyboard ✕) the panel stays at 0/40.

RD note: the picker hid the bottom panel at 0 picked and the counter was set only after the first pick → in Reel
Creator's Photos & Videos picker the panel stays at 0 with the counter; Next and the storyboard stay hidden.

What I did / saw
1. Paper Play › 「Use」: page title 「Select photos & videos」 (top bar); bottom panel `mediaPickerStoryboardArea`
   (y 2147–2265) with `mediaPickerStoryboardTip` 「0/40 files · Video 00:00 / 05:00」; no Next, no storyboard.
2. Picked V3 → panel grows (y 1856), 「1/40 files · Video 00:05 / 05:00」, Next, storyboard with V3.
3. Tapped V3 in the grid again → panel back to the 0/40 state (not hidden).
4. Picked 02, removed it with the storyboard ✕ (`pickerStoryboardItemDelete`) → same 0/40 panel.

Evidence: `17.0.0.2612111_DRA262612P0083_panel_at_0.png`, `17.0.0.2612111_DRA262612P0083_one_picked.png`,
`17.0.0.2612111_DRA262612P0083_after_unpick.png` (also `s2_p0083_after_x_delete.png`).

Note: 「Select photos & videos」 is the page's top-bar title, not a line in the panel (the filed Expect reads it as
part of the panel; RD's Solution names only the counter). The panel at 0 is a short bar with the counter only.

Side effects: none seen (places checked: the panel at 0 against the grid — the last grid row runs under it like with
picks; counter text unclipped; Next hidden at 0 and shown from 1; the 41st-pick toast at 40).

## DRA262612P0086 — Preview page: + cell hidden at the file limit

**Verdict: OK (proposed)** — at 40/40 the + cell stays first in 「Your media」 at 30% opacity; tapping it shows
「You can add up to 40 files for this template.」 and Add Media does not open; after one delete it is back at full
opacity and opens Add Media.

RD note: the + cell was removed at the limit (older local spec) → it stays first, dimmed to 30%, tap shows the
existing limit toast without opening Add Media, full opacity after any delete.

What I did
1. Paper Play › Use › picked 40 photos (01–40; the 41st tap gave 「You can add up to 40 files for this template.」),
   Next → preview page 「Your media」 40/40.
2. + cell (`reelCreatorPreviewAddCell`, 45,825 169×169) first, dimmed. Pixel values on the page background
   (12,12,12): + glyph (70,72,75) at 40/40 vs (206,213,224) at 39/40 → (70−12)/(206−12) = 0.30; cell border
   (25,26,28) vs (55,59,66) → 0.30. Opacity 30%.
3. Tapped + → toast 「You can add up to 40 files for this template.」 (screenshot 0.8 s after the tap; system toast
   log 11:17:50); the page stayed on the preview (counter 40/40).
4. Deleted item 01 (✕) → 39/40, + at full opacity; tapped + → Add Media opened with 39/40 picked.
5. One step past: picked one more (40/40), Next → + dimmed again (70,72,75).
6. No 「2-10 Photos」 template is on Stage today (shelves Trending, Year-End Recap, Cinematic: 1 Photo; Transitions:
   3/4/6 Photos; Daily, Sport: Photos & Videos). Checked a fixed-count photo template instead: Selfie Shake (4 Photos)
   at 4/4 → + dimmed (70,72,75), tap → 「Up to 4 photos for this template.」, no Add Media; delete one → full opacity.

Evidence: `17.0.0.2612111_DRA262612P0086_plus_dimmed_40.png`, `17.0.0.2612111_DRA262612P0086_plus_tap_toast.png`,
`17.0.0.2612111_DRA262612P0086_plus_full_39.png`, `17.0.0.2612111_DRA262612P0086_plus_opens_addmedia_39.png`,
`17.0.0.2612111_DRA262612P0086_4photos_toast.png`.

Not checked: a 「2-10 Photos」 template (none on Stage). The Photos & Videos path the bug names is fully checked.

Side effects: none seen (places checked: + cell size and position same as other cells; the toast over the Language
row and above Generate, not covering Generate; counter 40/40 and 39/40). See Other observations for the slow
thumbnail load at 40 items.

## DRA262612P0080 — Generate always shows 「An error has occurred」

**Verdict: OK (proposed)** — with four 5-s clips and six photos, Generate opened Reel Creator's Recent Task within
~2 s with the new Paper Play card 「Processing…」 and no toast; the task finished (View) ~11 min later; 70 credits
were charged. Generate from AI Magic › Cinematic Reel Creator did the same.

RD note: R8 full-mode shrinking stripped the generic type info Retrofit needs for suspend API methods, so the session
request failed before it was sent → keep rule for the coroutine Continuation type.

What I did / saw
1. Launcher › Cinematic Reel Creator › Paper Play › Use › Video V3 V4 V1 V2 (5 s each) + Photo 01–06 →
   「10/40 files · Video 00:20 / 05:00」 › Next › 「Generate ◆ 70」 (11:23:24).
2. 1 s after the tap a loading spinner over the preview page; at 2.5 s Recent Task (「Reel Creator」) with the new
   card 「2026/12/14 · Paper Play · 01:00 · Processing…」 above the older One-Take Shot. No toast (no system toast log
   line between 11:22:19 and 11:36:40).
3. Mechanism (RD's root cause): the app's task cache shows the AgentArk session created at 11:23:26 (session
   28671954, presigned S3 URLs for all 10 inputs, `uploadedMediaIds` 1–10, `consumeTaskId` set, totalCredit 70,
   status Applying at 11:23:30) — the session request that failed on 2612041 now goes through.
4. The card stayed 「Processing…」 with an empty bar (ProgressBar 0.0) until 11:34:32: in-app banner 「Good news! Your
   Reel Creator task has been completed. Tap here to view your results.」 (FCM push, link oid=28671954); card → View.
5. Credits: pill 27994 before, 27924 after (log totalRemain 27924 at 11:36:29) = 70, the price shown.
6. Second entry point: Launcher › AI Magic › Cinematic Reel Creator card › Paper Play › Use › V3 V4 V1 V2 + photos
   04–09 › Next › Generate (11:36:28) → Recent Task at 2.5 s with a new 「Processing…」 card, no toast.
   That task (session 28672102) finished at 11:48:43 (banner, View); 27924 → 27854 (70).

Evidence: `17.0.0.2612111_DRA262612P0080_preview_10.png`, `17.0.0.2612111_DRA262612P0080_recent_task_processing.png`,
`17.0.0.2612111_DRA262612P0080_done_banner.png`, `17.0.0.2612111_DRA262612P0080_task_done.png`,
`17.0.0.2612111_DRA262612P0080_aimagic_recent_task.png`, `17.0.0.2612111_DRA262612P0080_both_tasks_done.png`, `logs/17.0.0.2612111_DRA262612P0080_log.txt`.

Side effects: none seen (places checked: preview page before Generate, Recent Task list and card layout, the
completion banner, the credit pill on return). `checkFeatureCredit … JsonSyntaxException` is still logged at Generate
(KP-067) and stops nothing.

## Other observations

- Preview page thumbnails at 40 items load slowly: right after Next (40 photos) all 40 「Your media」 cells were empty
  dark boxes for ~7 s and filled by ~17 s (`s2_p0086_preview_40.png`, `17.0.0.2612111_DRA262612P0086_plus_dimmed_40.png`
  (filled)). Small local JPEGs (~60 KB). Not judged as a bug; worth a look if PM cares about the empty grid.
- ‹ on the preview page returns to Add Media with every pick cleared (0/40); known behaviour (KF-003), noted only.
- The task's model in the cache: actionId `genvideo_60_sec_anthropic_claudeopus5.5` for Paper Play (Opus template).
- Photo thumbnails in Add Media carry a film-strip-like icon at the lower left on both photos and clips
  (`17.0.0.2612111_DRA262612P0083_panel_at_0.png`); not judged.

## State at the end

Launcher Home tab, English (system en-US, no per-app language), Wi-Fi on (17F_QA_Wifi_5G). No setting or permission
changed. Reel Creator's task list holds two finished Paper Play reels from today (sessions 28671954 and 28672102) above
One-Take Shot 01 (12/09); My Artwork shows the Reel Creator group. Credits 27,994 → 27,854 (2 × 70). New fixtures stay
on the A53 in `/sdcard/Pictures/rc-verify/` (40 JPEGs) and `/sdcard/Movies/rc-verify/` (4 clips): they now head Add
Media's Photo and Video grids (Date sort), and the New Project picker likely too (KP-136). Logs pulled (`pull-logs
S2`); the live logcat capture keeps running.

## Knowledge (parked, pdr/reel-creator-opus)

- I-203: Template Preview description More / expand / collapse, reset on page change; the preview pager is vertical
  and covers only the tapped card's shelf.
- I-204: + cell at the limit — id, 30% opacity by pixel values, toast texts per template type.
- I-205: the Reel Creator task cache file (session, uploads, actionId, credits, status) — proof a session was created;
  holds tokens, never copy whole.
- I-206: A53 rc-verify fixtures, their grid order, the A53 panel top for pick-until.py.
- I-207: Paper Play generation time (~11–12 min, empty bar, then FCM banner), thumbnails slow at 40 items, Stage
  shelves on 2026-12-14 (no 2-10 Photos template).
