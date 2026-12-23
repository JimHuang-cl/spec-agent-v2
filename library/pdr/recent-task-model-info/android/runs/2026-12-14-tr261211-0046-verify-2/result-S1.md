# Result S1 — TR261211-0046 verify round 2 (17.0.0.2612111, SM-A5360 / Android 15, Stage, cltqauiap2 Free)

2026-12-14 12:59–13:18. Build read 2612111 at start; media volume 0; logcat capture started after `restart`.
Credits 27,698 at start. Fixtures: round 1's `/sdcard/Pictures/rc-verify/` photos 01–40 (head of Add Media's grid).

## DRA262612P0092 — Template Preview flashes a dark page before the cover

**Verdict: OK (proposed)** — in six recorded opens (Paper Play, 「Year in Pages」, 「Cover Story」; each cold and
warm) the screen goes straight from the Reel Creator Home to the preview with its cover drawn; no frame shows the dark
empty preview with only the info row.

RD note: Template Preview was drawn at once while its cover was still loading → the page stays hidden (touches
ignored) until the cover has loaded or failed; playback and the swipe tutorial start after it appears.

What I did
1. `launch` (terminate + activate) › Cinematic Reel Creator › `record start` › adb tap on the first Trending card
   (Paper Play) › 4.5 s › `record stop` (cold: first preview open after the relaunch).
2. Back, then the same for Paper Play again (warm), the 2nd Trending card (opens 「Year in Pages」) and the 1st
   Year-End Recap card (opens 「Cover Story」), each first time (cold for that template) and second time (warm).
3. Every frame of each recording extracted (`-fps_mode passthrough`, frames 15–35 ms apart, i.e. ≥ 30 fps where the
   screen changes) and compared frame to frame; the frames around each change looked at.

What I saw
| Recording | Last Home frame | First preview frame (cover shown) | Example video first frame |
|---|---|---|---|
| Paper Play, cold | 1.140 s | 1.188 s | 1.643 s |
| Paper Play, warm | 1.059 s | 1.142 s | 1.524 s |
| Year in Pages, cold | 1.190 s | 1.224 s | 1.598 s |
| Year in Pages, warm | 1.073 s | 1.144 s | 1.528 s |
| Cover Story, cold | 1.131 s | 1.165 s | 1.619 s |
| Cover Story, warm | 1.170 s | 1.203 s | 1.530 s |

No frame in between: the first preview frame already holds the full cover picture, the info row and Use. The dark
brown pages later in the Cover Story recordings are the example video's own content (magazine pages), not an empty
preview. Filed: ~0.2–0.3 s of a black preview area before the cover — not reproduced.

Evidence: `17.0.0.2612111_DRA262612P0092_open_frames.jpg` (per recording: last Home frame, first preview frame,
first video frame, with times); recordings `recordings/P0092-{cold,warm}-{paperplay,cafefiles,yearlyrecap}.mp4`
(「cafefiles」 = the card that opens Year in Pages, 「yearlyrecap」 = the card that opens Cover Story).

Side effects: see Other observations 1 (a Transitions card that took 20+ s to open while its row's covers were still
loading, with further taps ignored). Places checked otherwise: Paper Play's description (warm open's first frame reads
「…stamp-style f…」 for one frame, then 「… More」 — a one-frame relayout, not judged), the volume button, Use, the
history and help icons on the first preview frame — all drawn.

## DRA262612P0090 — Photos template Add Media reads 「N clips selected」

**Verdict: OK (proposed)** — Snap & Sway (6 Photos): top bar 「Add Media」; bottom panel 「Select 6 photos (1/6)」 after one
pick, 「(5/6)」, 「(6/6)」 after six, back to 「(5/6)」 after one unpick; a 7th pick shows the toast 「Up to 6 photos for this
template.」 and the count stays 6/6. Paper Play (Photos & Videos) and Micro Cinema (1 Photo) unchanged.

RD note: Photos templates put 「Select … photos」 in the top bar, so the bottom panel fell back to 「N clips selected」
with no counter → bottom panel 「Select … photos (n/max)」 with a live count, top bar 「Add Media」; other modes unchanged.

What I did / saw
1. Reel Creator › Transitions row (6th card is not tappable until loaded; opened Walking Shift, swiped up once in the
   preview) › Snap & Sway › Use: `top_toolbar_title` 「Add Media」; **no bottom panel at 0 picks** (see Other
   observations 2).
2. Picked 01: `mediaPickerStoryboardTip` 「Select 6 photos (1/6)」, Next grey (not enough photos). Picked 02–05: 「(5/6)」;
   06: 「(6/6)」, Next blue. Picked 07: toast 「Up to 6 photos for this template.」, still 「(6/6)」, 07 not picked.
   Unpicked 06: 「(5/6)」.
3. Paper Play › Use: top bar 「Select photos & videos」, panel 「0/40 files · Video 00:00 / 05:00」 at 0 and 「1/40 files ·
   Video 00:08 / 05:00」 after one pick — as in round 1 (P0083).
4. Micro Cinema › Use: top bar 「Add Media」, no panel; one tap on 01 opens the Micro Cinema page with 「Your media 1/1」
   (as TC-026).

Evidence: `17.0.0.2612111_DRA262612P0090_zero_picked.png`, `17.0.0.2612111_DRA262612P0090_one_of_six.png`,
`17.0.0.2612111_DRA262612P0090_six_of_six.png`, `17.0.0.2612111_DRA262612P0090_limit_toast.png`,
`17.0.0.2612111_DRA262612P0090_paperplay_unchanged.png`, `17.0.0.2612111_DRA262612P0090_microcinema_unchanged.png`.

Side effects: none seen (places checked: the tip's text vs. Next — no overlap at (6/6); storyboard thumbnails and ✕;
selection numbers on the grid; the limit toast sits over the panel for ~3 s, a normal toast).

## DRA262612P0093 — New task card shows 「Retry」 before 「Processing…」

**Verdict: OK (proposed)** — the new card 「Micro Cinema 02」 shows 「Processing…」 on the very first frame of Recent Task
and in every frame of the 26 s recorded after it; no 「Retry」 at any time.

RD note: a new task is saved as created and Recent Task showed every created task as Retry until the apply step →
Recent Task receives the just-generated task and shows Processing while it uploads and applies; an older stuck created
task still shows Retry.

What I did
1. Micro Cinema › Use › 01 › (page opens) › `record start 180` › adb tap Generate ◆48 (13:07:27.8) › watched
   `texts` every ~10 s › `record stop` at 13:08:31 (screenrecord wrote frames up to 26.4 s; nothing changed on screen
   after that within the recording).
2. Frames sampled at 30 fps; the card area compared frame to frame; the frames at each change looked at.

What I saw
- logcat: Create session 13:07:30.4, two 「Upload to S3」 13:07:31.6–32.2, apply after the 10 s delay (13:07:42.6).
- Recording (t from record start): Generate pressed (button greys with a spinner) → Recent Task at t 4.70 s
  (≈ 13:07:31.5, i.e. during the upload) with 「Micro Cinema 02 · Processing…」 on its first frame; time left reads
  「0 minutes left…」 t 4.7–5.8 s (Other observations 3), 「14 minutes left…」 from 5.8 s, 「13 minutes left…」 with the
  bar starting at 16.0 s, 「7 minutes left…」 and the bar at half at 26.2 s. The pill is never 「Retry」.
- The other cards (Snap & Sway 02/01, Micro Cinema 01, Paper Play; all finished) keep 「View」.

Evidence: `17.0.0.2612111_DRA262612P0093_first_frames.jpg` (frames t 4.63–26.33 s),
`17.0.0.2612111_DRA262612P0093_processing_at_once.png` (3 s after the tap); recording `recordings/P0093-generate.mp4`.

Side effects: none seen (places checked: the other four cards' View pills; the storage note; the card's thumbnail
「Processing…」 mask).
EOF

## DRA262612P0094 — Task card frozen at 「7 minutes left…」 and half progress

**Verdict: Fail (proposed)** — the card sat at 「7 minutes left…」 with the bar at exactly half from 13:07:53 until the
task finished at 13:12:32 (4 min 39 s, the whole processing time after the first 25 s), then turned straight to View.
This build still freezes the time left and the bar while the server repeats 50; it should keep both moving until
View.

RD note: the card showed the server's value as-is when above zero and the elapsed-time estimate only when the server
sent zero → shows max(server, elapsed estimate), capped at 95% until done; time left follows the shown progress.

What I did
1. Same generation as P0093 (Micro Cinema 02, Generate 13:07:27.8), stayed on Recent Task.
2. Read the card (`els`: `remaining_time`, `progress_bar`) every ~29 s and took a screenshot every ~1 min until the
   task finished; logcat for the server's progress (`applyEffect status`).

What I saw
| Time | Time left | Bar (`progress_bar`) | Server (logcat) |
|---|---|---|---|
| 13:07:31 | 0 minutes left… (~1 s) | 0 | — (uploading) |
| 13:07:33 | 14 minutes left… | 0 | — (10 s apply delay) |
| 13:07:43 | 13 minutes left… | small (~5 %) | Applying 0 |
| 13:07:53 | 7 minutes left… | 50.0 | Applying 50 |
| 13:08:45 | 7 minutes left… | 50.0 | Applying 50 |
| 13:09:15 | 7 minutes left… | 50.0 | Applying 50 |
| 13:09:43 | 7 minutes left… | 50.0 | Applying 50 |
| 13:10:12 | 7 minutes left… | 50.0 | Applying 50 |
| 13:10:40 | 7 minutes left… | 50.0 | Applying 50 |
| 13:11:09 | 7 minutes left… | 50.0 | Applying 50 |
| 13:11:38 | 7 minutes left… | 50.0 | Applying 50 |
| 13:12:07 | 7 minutes left… | 50.0 | Applying 50 |
| 13:12:32 | View (banner 「Good news! Your Reel Creator task has been completed.」) | — | Done |

- Longest period with no change: **13:07:53 → 13:12:32, 4 min 39 s** (54 polls of 「Applying 50」, every 5 s).
- How it fits RD's mechanism: the elapsed estimate started at 14 minutes (0 → 13 minutes left in the first ~10 s),
  so it would pass the server's 50 % only ~7 min after Generate; this task finished after 5 min, so max(server,
  estimate) was the server's 50 the whole time. The fix moves the card only for tasks longer than about half the
  estimate; for a typical Micro Cinema task (3.5–5 min, KP-121) the filed symptom is unchanged. (Filed: 9.5 min at
  「7 minutes left…」 and half.)
- 「Downloading…」 was not seen (the card went from 7 minutes left to View between two reads 25 s apart).

Evidence: `17.0.0.2612111_DRA262612P0094_1308_7min_half.png`, `17.0.0.2612111_DRA262612P0094_1311_7min_half.png`,
`17.0.0.2612111_DRA262612P0094_1312_done.png`, `logs/17.0.0.2612111_DRA262612P0094_log.txt` (session, uploads, server
progress, sampled); frames of the first 26 s in `17.0.0.2612111_DRA262612P0093_first_frames.jpg`.

Side effects: none seen beyond the above (places checked: the other cards stayed View; the completion banner over
the list, its Close).

## DRA262612P0099 — Send Feedback from the result page attaches no screenshot

**Verdict: OK (proposed)** — from the result page reached after generation (Micro Cinema 02) and from History › View
(Paper Play), the feedback icon opens Send Feedback on 「AI Issues」 with one image attached under 「Attach Screenshots
(Images)」: the result's preview still (yellow 「01」 frame; Paper Play's cover frame), with its ✕.

RD note: the feedback button opened Send Feedback without any image → it saves the result preview still and opens
Send Feedback with it attached; without an image if one cannot be made.

What I did / saw
1. Recent Task (after Generate) › Micro Cinema 02 › View › `iv_feedback`: AI Issues tab, 「Reel Creator」 prefilled, one
   thumbnail (the 「01」 frame) next to ＋; size line 「0.0 MB of 5 MB used」.
2. Back › 「Leave」 › result page › back to Home › history icon › Paper Play › View › `iv_feedback`: one thumbnail (Paper
   Play's cream/blue 「04」 cover frame), **「0.3 MB of 5 MB used」**.
3. Did not send; top-bar back › 「Leave」 (Warning 「Are you sure you want to leave? All your existing changes will be
   lost.」) both times.
- The 0.0 MB on the Micro Cinema result: its still is a flat single-colour photo (fixture 01), so the image is very
  small and the one-decimal line rounds it to 0.0; the Paper Play still shows the line counts the attachment. Not
  judged as a defect.

Evidence: `17.0.0.2612111_DRA262612P0099_result_page.png`, `17.0.0.2612111_DRA262612P0099_microcinema_attached.png`,
`17.0.0.2612111_DRA262612P0099_paperplay_attached_0.3MB.png`.

Side effects: none seen (places checked: the thumbnail's ✕ and the ＋ tile, no overlap; Submit stays disabled until
the issue text is filled; the leave warning; the result page after leaving).

## DRA262612P0097 — Share to lacks IG Reels and Instagram (Instagram not installed)

**Verdict: Hold (proposed; this segment covers only the not-installed half)** — with Instagram not installed, Share to
shows Shorts, YouTube, Facebook, More: no IG Reels and no Instagram, on both the after-generation and the History
result pages, which matches RD's install check. The installed case (IG Reels right before Instagram, sharing through
Instagram) is for S3.

RD note: the result page built Share to without an IG Reels item; Instagram was missing only because it was not
installed (intended install check) → IG Reels right before Instagram when Instagram is installed.

What I did / saw
- `pm list packages`: no com.instagram.android (also no TikTok; YouTube and Facebook installed). Result pages (Micro
  Cinema 02 after Generate; Paper Play from History) `text_share`: Shorts · YouTube · Facebook · More. TikTok is absent
  too, consistent with the same install check. Nothing installed.

Evidence: `17.0.0.2612111_DRA262612P0097_share_to_no_instagram.png`.

Side effects: none seen (places checked: the four share tiles fit the row without clipping).

## Other observations

1. **Transitions card took 20+ s to open (seen once, not reproduced).** 13:03:30 a tap on the 5th Transitions card
   (Walking Shift), while that row's covers had just failed to load (logcat 13:03:30.4 Glide 「Load failed …
   SocketException(Socket is closed)」 for two app-content.cyberlink.com covers), left the Home on screen: 13:03:41 a
   tap on the 6th card and ~13:03:47 an adb tap did nothing, the Home was still shown at 13:03:51
   (`screenshots/p90stuck.png`), and the Walking Shift preview was found open at ~13:04:5x (`p90now.png`). With RD's
   P0092 change (page hidden, touches ignored, until the cover loads or fails) a slow cover makes the tap look dead.
   Tried again at 13:17 (relaunch, scroll at once to the Sport row, tap its 2nd card with a recording,
   `recordings/O1-sport-card2.mp4`): opened normally. Worth one more look in S2/S3 on a slow network; not an eBug yet.
2. **Photos template Add Media has no bottom panel at 0 picks.** Snap & Sway › Use shows only the grid; the panel
   「Select 6 photos (1/6)」 appears with the first pick (`17.0.0.2612111_DRA262612P0090_zero_picked.png`). The filed
   Expect's spec string is 「Select 2–10 photos (0/10)」 and the Photos & Videos picker keeps a 0/40 panel since P0083,
   so a 「Select 6 photos (0/6)」 panel at 0 may be what Design wants. Not part of P0090's filed symptom (that starts
   after one pick); for the orchestrator to decide whether to raise it.
3. **「0 minutes left…」 on the new card for ~1 s** right after Recent Task opens (recording t 4.7–5.8 s), then 「14
   minutes left…」 (`17.0.0.2612111_DRA262612P0093_first_frames.jpg`). Minor; not judged.

## Knowledge (parked: I-226, I-227, I-228)

- Photos template Add Media on 2612111: top bar 「Add Media」, no panel at 0, tip `mediaPickerStoryboardTip` 「Select 6
  photos (n/6)」, Next grey until 6, 7th pick toast 「Up to 6 photos for this template.」.
- Micro Cinema's card reads 「0 minutes left…」 ~1 s, then 「14 minutes left…」; the server's applyEffect progress goes
  0 → 50 ~10 s after apply and repeats 50 every 5 s until done.
- Android screenrecord writes frames only on change: use `-fps_mode passthrough` and ffprobe pts for real frame times;
  a recording can end at the last change before `record stop`.

## State at the end (13:18)

PowerDirector on the Launcher Home tab (selected), English (system locale en-US, never changed), Wi-Fi on
(17F_QA_Wifi_5G), media volume 0. Credits 27,698 → 27,650 (one Micro Cinema, ◆48; log totalRemain=27650). No
setting changed. Logs pulled with `pull-logs S1` (capture still running for the next segment). Background watchers
stopped.
