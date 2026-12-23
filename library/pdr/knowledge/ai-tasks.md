# AI task completion (shared by every AI tool)

## KP-055 Completion banner in the editor
- kind: fact · platform: ios · use: analysis, run · tags: ai-task, banner
- source: exploration KB ai-task-completion-banner.md (short blind run 2026-09-08, Developer Server; Video Upscaler and Super Slow Motion); AIGC Watermark iOS run 2026-12-09-r2-full O-25 (AI Anime Video banner; not reliable from the editor, KP-211); AIGC Watermark iOS run 2026-12-17-r3-full O-14; AIGC Watermark iOS run 2026-12-18-r4-full O-20 (Image to Video: KP-303) · verified: 16.9.0 build 190163 (2026-12-21)

When a background AI task ends, the editor shows 「Good news! Your <Task> task has been completed. Tap here to view your
results.」 with 「Close」 and 「View」, over the top of the preview. Banners queue: dealing with one shows the next
finished task. Close was not tested.
On 16.8.6 it does not show for every editor-started task (KP-211).
Which editor-started tasks bring it on 16.9.0: KP-211.

## KP-056 Task list states
- kind: rule · platform: ios · use: analysis, run · tags: ai-task, task-list, download · authority: observed
- source: exploration KB ai-task-completion-banner.md (short blind run 2026-09-08, Developer Server; Video Upscaler and Super Slow Motion)

In a tool's task list a finished item still downloading shows a placeholder, 「Downloading.」 and a progress bar and
no 「View」; once downloaded it shows its thumbnail and 「View」 (CineStory F15/F16). The list settles by itself.

## KP-297 iOS generations left during the wait finish and are found again
- kind: fact · platform: ios · use: analysis, run · tags: ai-task, task-list, use-the-wait, credits
- source: AIGC Watermark iOS run 2026-12-18-r4-full O-2, O-4, O-11, TC-089, TC-109, TC-160 (inbox I-379) · verified: 16.9.0 build 190163 (2026-12-21)

A generation left once its task shows in the list finished with one charge and was found again in the tool's list:
Image to Video (left with ⌂, in Image to Video › history with 「View」), Video Edit by Chat from the Launcher (left with
「Leave this page?」 › Leave; in My Artwork › Video Edit by Chat), four Cinematic Reel Creator tasks started back to back
(72 + 48 + 48 + 48). A result left this way is fetched only when its list is opened again (「Downloading...」 first).
Whether it goes to Photos by itself is KP-200.

## KP-057 Result page
- kind: fact · platform: ios · use: analysis, run · tags: ai-task, result
- source: exploration KB ai-task-completion-banner.md (short blind run 2026-09-08, Developer Server; Video Upscaler and Super Slow Motion)

Before / After tabs where the tool has them (After selected), else one result; then a Share Video row, 「Add to
Timeline」 and 「You might also like」.

## KP-058 Result page exits
- kind: quirk · platform: ios · use: run · tags: ai-task, result, navigation
- source: exploration KB ai-task-completion-banner.md (short blind run 2026-09-08, Developer Server; Video Upscaler and Super Slow Motion)

「Add to Timeline」 returns to the editor with the clip selection lost (root toolbar); the result page's ‹ goes to the
tool's task list, not the editor it came from (ISS-ATC-04, same back-stack gap as KP-026).

## KP-059 Banner View opens before the media is ready
- kind: risk · platform: ios · use: analysis, run, ebug · tags: ai-task, banner, download
- source: exploration KB ai-task-completion-banner.md (short blind run 2026-09-08, Developer Server; Video Upscaler and Super Slow Motion)

ISS-ATC-01/02 (High): the banner's 「View」 is offered before the result has downloaded and opens a black result
(00:00/00:00, no loader); the same item from the task list after download plays fine. 「Add to Timeline」 there is a
silent no-op (ISS-ATC-03: the duration reading does not change). Vary: tap the banner's View at once.

## KP-060 Full-screen result player may trap the user
- kind: risk · platform: ios · use: run · tags: ai-task, player
- source: exploration KB ai-task-completion-banner.md (short blind run 2026-09-08, Developer Server; Video Upscaler and Super Slow Motion) (unverified on a real phone)

Seen only through mirroring (ISS-ATC-05): once the full-screen player's controls auto-hide, taps only toggle play and
neither the controls nor ‹ come back. Recheck on the phone before filing.

## KP-061 Completion and error states the specs leave open
- kind: question · platform: both · use: analysis · tags: ai-task, banner, design
- source: exploration KB ai-task-completion-banner.md (short blind run 2026-09-08, Developer Server; Video Upscaler and Super Slow Motion)

CineStory F17 says inform users 「when the task is done」 without saying server-done or downloaded. The banner button
is 「View」 in CineStory F02 and 「View Result」 in Video Object Removal F116 (the build says View). The F15 error
states 「Retry」 and 「View Details」 were never reached.
Android Reel Creator (17.0.0): the notice comes when the server finishes, before the download (KF-021).

## KP-079 Some tools save their result to the gallery by themselves
- kind: fact · platform: android · use: analysis, run · tags: save, gallery, results
- source: AIGC Watermark Android run 2026-11-17-r1-full O-13, O-18; corrected by AIGC Watermark Android run 2026-11-23-r2-changed O-5; corrected by AIGC Watermark Android run 2026-11-23-r3-full O-1, O-4; AIGC Watermark Android run 2026-11-26-r4-changed O-2, O-5; AIGC Watermark Android run 2026-11-26-e1-entries O-8 (inbox I-014); AIGC Watermark Android run 2026-12-01-r5-full O-17 (inbox I-046); AIGC Watermark Android run 2026-12-18-r6-full O-2, O-4, TC-049, TC-114, TC-235, TC-241 (inbox I-361) · verified: 17.0.0 build 2612161 (2026-12-18)

Video Edit by Chat, AI Anime Video and Talking Avatar write the result to the gallery when the task finishes, with no
「Save」 tap and before the result is opened (2611193; R2 read Talking Avatar as writing at first open, R3 O-4 saw it
write at finish with the result unopened; on 2611251 one AI Anime Video copy from a PIP clip was written
20 min late, when the app returned to the Launcher). On 2611301 an editor-started AI Anime Video task wrote its copy only when
the result was opened from the task list, ~5 min after finish (KF-006). Text to Image's 「Add to Timeline」 also writes a gallery copy, which a later
「Save」 reuses (KP-080). Character Motion Swap, Cinematic Reel Creator and Text to Video do not, nor does Image to
Video's 「Full Editor」 from a never-saved result. Whether this is
intended is not in any spec.
On 2612161: AI Anime Video from the editor wrote its copy at task finish again; Video Edit by Chat wrote its result
by itself; Text to Image's 「Add to Timeline」 writes a copy even when the result was already saved (2611301: none).

## KP-080 What a second Save does
- kind: fact · platform: android · use: analysis, run · tags: save, gallery, files
- source: AIGC Watermark Android run 2026-11-17-r1-full O-6, O-10, O-18; AIGC Watermark Android run 2026-11-26-e1-entries O-18 (inbox I-023); corrected by AIGC Watermark Android run 2026-12-01-r5-full O-2, O-13, O-31 (inbox I-044, I-052); AIGC Watermark Android run 2026-12-18-r6-full O-15, R6-n (inbox I-366) · verified: 17.0.0 build 2612161 (2026-12-18)

On 2611301 every Save writes a new file: Text to Image (`1_<task id>_<save ms>`; up to 2611251 a second Save wrote
nothing, DRA262611P0216/P0217), AI Art, Image to Video and Text to Video, whose button then reads 「Save Successful!」,
disabled: reopen the result from the task list to save again. In Image to Video names the number after the date counts
saves. Share targets on an Image to Video result (YouTube, TikTok, Facebook, More) reuse one new file written at the
first share, and write none right after a Save (2611251: one file per target); YouTube / Facebook first warn
「Before sharing to … music copyright」 although no music was chosen.
On 2612161 YouTube and Facebook shares from an Image to Video result write a new gallery copy (「Saved to Gallery」) each
time, then the music-copyright note; with Facebook not installed it goes to the system share sheet. The ⌂ icon goes to
Launcher Home; the file-location icon shows 「Save Location」 /Movies/cyberlink/PowerDirector/Image to Video.

## KP-081 Several Image to Video tasks can run at once
- kind: fact · platform: android · use: run · tags: image-to-video, tasks
- source: AIGC Watermark Android run 2026-11-17-r1-full O-7 · verified: 16.9.0 build 2611161 (2026-11-17)

「Create another one」 is available while a task is 「Processing…」, so generations can overlap to save time. A failed
task's list item reads 「An Error Has Occurred / Credits have been refunded…」.

## KP-082 Models and tools offered on Android
- kind: fact · platform: android · use: analysis, run · tags: models, tier, image-to-video, text-to-video, video-edit-by-chat
- source: AIGC Watermark Android run 2026-11-17-r1-full O-9, O-17, O-18; corrected by AIGC Watermark Android run 2026-11-23-r2-changed O-3, O-9, O-14 · verified: 16.9.0 build 2611193 (2026-11-23)
- status: superseded by KP-117

On 2611193 (Free and Pro list the same): Image to Video offers Kling 4.0, Kling O3, Pixverse V6, Wan 3.0, Gemini Omni
Flash 1.1, Happy Horse 1.1, Seedance 2.0 (Pro), Veo 3.1, Vidu Q2, Wan 2.7; Text to Video Kling 4.0, Wan 3.0, Seedance
2.0 (Pro), Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1, Kling O3; Video Edit by Chat Seedance 2.5 (default),
Seedance 2.0, Gemini Omni Flash 1.1, Happy Horse, Kling O3, PixVerse V6. No Flux, Hailuo, or Seedance 2.5 in I2V / T2V
(2611161 had 2.5 and no Wan 3.0 in I2V). Video Object Removal is not offered. Lists are server-set: reread each build.

## KP-083 Model pickers reset
- kind: quirk · platform: android · use: run · tags: models, image-to-video, text-to-video, video-edit-by-chat
- source: AIGC Watermark Android run 2026-11-17-r1-full O-7, O-17, O-18; corrected by AIGC Watermark Android run 2026-11-23-r2-changed O-9; AIGC Watermark Android run 2026-11-26-e1-entries (inbox I-011, also from Editor › AI Magic); AIGC Watermark Android run 2026-12-01-r5-full O-21 (inbox I-048: editor Text to Video) · verified: 16.9.0 build 2611301 (2026-12-02); Video Edit by Chat part 2611193 (2026-11-23)
- status: superseded by KP-304

Image to Video and Text to Video open on 「Kling 4.0」 each time (also after 「Create another one」). On 2611161 Video
Edit by Chat reset to 「Seedance 2.5」 after a source video was picked; on 2611193 a model picked before the source
stays selected. Still read the model back right before Generate.

## KP-304 Model pickers: a fresh open resets, 「Create another one」 keeps the model
- kind: quirk · platform: android · use: run · tags: models, image-to-video, text-to-video, video-edit-by-chat
- source: KP-083 (2611161–2611301); AIGC Watermark Android run 2026-12-21-r8-full O-4, TC-013 (inbox I-388) · verified: 17.0.0 build 2612161 (2026-12-21)

Text to Video opened afresh (AI Magic › Text To Video › 「Try It Now」) starts on 「Kling 4.0」, but on 2612161 its
「Create another one」 keeps the last task's model (Kling O3, Seedance 2.0); on 16.9.0 it reset there too. Image to Video
opened on 「Kling 4.0」 each time on 16.9.0. Video Edit by Chat: 2611161 reset to 「Seedance 2.5」 after a source was
picked, 2611193 keeps a model picked first. Always read the model back right before Generate.

## KP-084 Portrait video results can be stored landscape
- kind: fact · platform: android · use: run · tags: text-to-video, files, orientation
- source: AIGC Watermark Android run 2026-11-17-r1-full O-18; AIGC Watermark Android run 2026-11-23-r3-full O-3, TC-012 · verified: 16.9.0 build 2611193 (2026-11-23)

A portrait Text to Video result is stored 1920 × 1080 with a -90° display matrix (Kling O3 1080p, Wan 2.7 720p).
A portrait Image to Video result (Veo 3.1) saved with the switch Off is stored 1280 × 720 with a -90° matrix; saved On
it keeps the provider's 720 × 1280 upright file. Players show all upright: read sizes and positions in the displayed
orientation.

## KP-085 AI Storytelling results live in its own history
- kind: fact · platform: android · use: analysis, run · tags: ai-storytelling, my-artwork, tier
- source: AIGC Watermark Android run 2026-11-17-r1-full O-16, O-17; AIGC Watermark Android run 2026-11-23-r2-changed O-11 · verified: 16.9.0 build 2611193 (2026-11-23)

AI Storytelling results are not in My Artwork: they are under AI Storytelling › history 「Generated Story」 and are
exported, not saved. A Free account gets one free story; more need Pro.

## KP-090 AI Art's result page has no 「Full Editor」
- kind: fact · platform: both · use: analysis, run, ebug · tags: ai-art, results, full-editor
- source: user, 2026-11-18 (eBug review of AIGC Watermark Android R1, F-2) · verified: 16.9.0 build 2611193 (2026-11-23)
- status: superseded by KP-122

AI Art results cannot be opened in the editor: the result page has no 「Full Editor」 (Android shows feedback, share,
download and 「Turn the image into a video」). A spec rule for every image result that names 「Full Editor」 (AIGC
Watermark R-024) applies to AI Art without that step; Text to Image does have it.

## KP-098 Gemini Omni Flash 1.1 in Image to Video always generates sound
- kind: fact · platform: android · use: analysis, run · tags: image-to-video, models, sound
- source: AIGC Watermark Android run 2026-11-23-r2-changed TC-098 · verified: 16.9.0 build 2611193 (2026-11-23)

With 「Gemini Omni Flash 1.1」 picked in Image to Video, 「Generate Sound by AI」 is On and its Off is greyed out; the
result has an audio track (5 s, 25 credits).

## KP-099 Cinematic Reel Creator saves into the Video Enhance folder
- kind: quirk · platform: android · use: run, ebug · tags: cinematic-reel, save, files
- source: AIGC Watermark Android run 2026-11-23-r2-changed O-6; Reel Creator Opus Android run 2026-12-09-r2-full TC-078, O-6 (Reel Creator; inbox I-136); Reel Creator Opus Android run 2026-12-10-r3-full TC-078; Reel Creator AI Transition Android run 2026-12-11-r2-full TC-073 (inbox I-191); Reel Creator AI Transition Android run 2026-12-15-r5-full TC-073; Reel Creator AI Transition Android run 2026-12-16-r7-full TC-073; Reel Creator Opus Android run 2026-12-16-r4-full O-10, TC-078 (Paper Play; DRA262611P0369); Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612151 (2026-12-16)

Cinematic Reel Creator's Quick actions 「Save」 writes to Movies/cyberlink/PowerDirector/Video Enhance/ with an
「ImageToVideo - <date> - N - <ms>.mp4」 name, not a Cinematic Reel folder, and (17.0.0, Reel Creator) the toast 「Saved to Gallery」 shows.
The share sheets and the editor clip carry the same name. Find the file by time, or with a content query on external
video media, newest date_added. Reel Creator results: One-Take Shot 1080 × 1920 (8.04 s, no audio track), Selfie Shake and Snap &
Sway 720 × 1280.
On 2612101 a 「Photos & Videos」 result (Memory Quest) saves as 「ReelCreator_<oid> - <ms>.mp4」 in the same folder.

## KP-100 Source video uploads take minutes
- kind: quirk · platform: android · use: run · tags: upload, ai-task, timing
- source: AIGC Watermark Android run 2026-11-23-r2-changed O-7, O-10; AIGC Watermark Android run 2026-11-23-r3-full O-6; Reel Creator AI Transition Android run 2026-12-15-r5-full O-8, TC-056, TC-084, TC-094 (Retry flash; inbox I-254); Reel Creator AI Transition Android run 2026-12-16-r8-full O-3, O-6, O-10 · verified: 16.9.0 build 2611193 (2026-11-23); 17.0.0 build 2612101 (2026-12-16)

Tools that upload a source video (AI Anime Video, Character Motion Swap, Video Edit by Chat, Cinematic Reel) show
「100% Uploading / Please keep the app open」 for 4–8 min with a 10–13 s clip and about 1.5 min with a 5 s clip on the
SM-A5360's Wi-Fi. A Cinematic Reel task can then sit on 「Retry」 in the task list; Retry re-uploads and may fail with a
refund (KP-007). Plan waits and keep the app in front.
AI Storytelling's upload may log `SocketTimeoutException` while showing 「Media Uploading... 8%」 and then go on by
itself: not an error unless the screen shows one.
On 17.0.0 a new Reel Creator card shows 「Retry」 for ~5 s during a photo upload before 「Processing…」 (KF-020); on
2612101 Micro Cinema (~4 s) and 2 of 5 Travel Recap tasks did it right after Generate and went on by themselves: not a
failure (DRA262612P0093).

## KP-102 AI Art 「Try with example」 can fail with 「Session timeout」
- kind: quirk · platform: android · use: run · tags: ai-art, failure, refund, server
- source: AIGC Watermark Android run 2026-11-23-r3-full O-2; AIGC Watermark Android run 2026-12-18-r7-full O-11, TC-190 (inbox I-372) · verified: 17.0.0 build 2612161 (2026-12-19)

On Stage, AI Art 「Baby Face」 with 「Try with example」 failed twice (the second the banner's retry) with a grey tile and
「Session timeout. Try again to proceed.」, though upload, apply and polling returned 200. The 6 credits came back about
20 s later (KP-007). Reuse an earlier AI Art result from My Artwork rather than retrying. On 2612161 it failed twice the
same way (credits back within seconds) and the third try worked in ~90 s.

## KP-103 My Artwork tiles can stay 「Processing...」 after the task finished
- kind: quirk · platform: android · use: run, ebug · tags: my-artwork, task-list, results
- source: AIGC Watermark Android run 2026-11-23-r3-full O-5; Reel Creator Opus Android run 2026-12-09-r2-full O-8, TC-075 (Reel Creator row) · verified: 17.0.0 build 2612041 (2026-12-10)

Cinematic Reel Creator and Talking Avatar tiles in My Artwork kept reading 「Processing...」 well after their task lists
showed 「View」. Each updated only after its tool's task list was opened once and My Artwork reopened.


## KP-295 Task lists opened from My Artwork can stay 「Processing…」 until pulled down
- kind: quirk · platform: android · use: run, ebug · tags: my-artwork, task-list, reel-creator, results
- source: AIGC Watermark Android run 2026-12-18-r7-full O-4, TC-111 (inbox I-369) · verified: 17.0.0 build 2612161 (2026-12-18)

The Reel Creator and Character Motion Swap task lists opened from My Artwork kept 「Processing…」 with the old 「N
minutes left…」 and 0.0 after the task had finished (its 「Good news!」 notice already came); pulling the list down
refreshed it to 「View」. Pull down before judging a task as stuck. The My Artwork tiles themselves: KP-103.

## KP-114 Completion banners and notifications on Android
- kind: fact · platform: android · use: analysis, run · tags: ai-task, banner, notification, logs
- source: Recent Task Model Info Android run 2026-11-26-r1-full O-4, O-5, O-19 (inbox I-025, I-030); AIGC Watermark Android run 2026-11-26-e1-entries O-2, O-16 (inbox I-008, I-011); Cinematic Reel Recommendation Android run 2026-11-26-e1-entries O-2 (inbox I-006); Reel Creator Opus Android run 2026-12-09-r2-full TC-074 – TC-076 (「Your Reel Creator task」); AIGC Watermark Android run 2026-12-18-r6-full O-16 (inbox I-367) · verified: 17.0.0 build 2612161 (2026-12-18)

Each finished task raises its own 「Good news! Your <tool> task has been completed. Tap here to view your results.」
banner (Close / View) over any screen, editor and Launcher included, queued one per task; a system notification comes
with it (not always: none for one Cinematic Reel task). Image to Video holds its banner while its own pages are open.
Each finish logs FcmInstanceIDService 「key = Msg, value = Good news!…」 with `pdr://click_<tool>?oid=…`, usable to time
it; the notification's tap deep-links to the result and drops the page stack. Android counterpart of KP-055.

## KP-115 Where Back goes from a banner's result page
- kind: quirk · platform: android · use: run · tags: ai-task, banner, navigation
- source: AIGC Watermark Android run 2026-11-26-e1-entries O-16 (inbox I-023); Recent Task Model Info Android run 2026-11-26-r1-full O-20 (inbox I-030); contradicted once by AIGC Watermark Android run 2026-12-01-r5-full O-30 (inbox I-052) · verified: 16.9.0 build 2611251 (2026-11-26)
- status: superseded by KP-287

In the editor: banner View › result › Back goes to the tool's task list, the next Back to the editor (where queued
banners show again), and Back with a banner up leaves for the Launcher. Elsewhere: View › result › ‹ opens the tool's
Recent tasks with only a Home icon at top left; it and system Back go to Launcher Home. A tap in the top ~500 px while
a banner shows lands on View: close banners (`tv_close`) before tapping top-bar controls. On 2611301 View › result › Save › Back › Back once ended on the Launcher with another banner queued, and a task
generated from the editor and left by task list › Back lands on the Image to Video form first (a banner fired while
that form was in front never showed).

## KP-116 Text to Image runs only in the foreground
- kind: fact · platform: android · use: analysis, run · tags: text-to-image, ai-task, banner, credits
- source: Recent Task Model Info Android run 2026-11-26-r1-full O-21 (inbox I-030) · verified: 16.9.0 build 2611251 (2026-11-27)

‹ during a Text to Image generation asks 「Images Generating … Leaving this page will cancel the process, and the used
credits will not be restored.」 (Leave / Cancel). It sends no completion message, so it never gets a banner. Once a
label tap on 「Cancel」 left the dialog up after the image had finished; tap it by position.

## KP-117 Models offered on Android (2611251)
- kind: fact · platform: android · use: analysis, run · tags: models, tier, image-to-video, text-to-video, video-edit-by-chat
- source: Recent Task Model Info Android run 2026-11-26-r1-full O-3 (inbox I-024); AIGC Watermark Android run 2026-11-26-e1-entries (inbox I-009, I-011); Video Edit by Chat list from KP-082; AIGC Watermark Android run 2026-12-01-r5-full O-14 (inbox I-044) · verified: 16.9.0 build 2611251 (2026-11-26); Text to Video list 2611301 (2026-12-02)
- status: superseded by KP-283

Image to Video (11): Kling 4.0 (default), Kling O3, Pixverse V6, Wan 3.0, Gemini Omni Flash 1.1, Happy Horse 1.1,
Seedance 2.5, Seedance 2.0, Veo 3.1, Vidu Q2, Wan 2.7; Seedance 2.5 / 2.0 read 「Subscribe Pro to Unlock」 on Free.
Text to Video (9): Kling 4.0 (default), Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan
2.7, Veo 3.1, Kling O3. Video Edit by Chat as KP-082 (2611193, not reread). No Video Object Removal. The picker is a
bottom sheet opened scrolled to the current model; a downward drag closes it. Server-set: reread each build.

## KP-118 Video Edit by Chat rounds the source length up
- kind: decision · platform: android · use: analysis, run, ebug · tags: video-edit-by-chat, credits, price
- source: AIGC Watermark Android run 2026-11-26-e1-entries O-3 (inbox I-007); R1 TC-017; eCL DRA262611P0343 Cancelled (read 2026-12-02); AIGC Watermark Android run 2026-12-01-r5-full O-18 (inbox I-047) · verified: 16.9.0 build 2611301 (2026-12-02)

The page shows the source length rounded up to the second and bills each rounded second: 8.28 s reads 「00:09」 (◆126,
Seedance 2.5), 5.397 s 「00:06」 (◆30, Kling O3). Leaving the page with inputs filled asks 「Leave this page?」. Expected: DRA262611P0343 was Cancelled (2026-12-02). On 2611301 a 3.0 s trim reads 「00:04」 and bills 4 s while the
result lasts 2.94 s.

## KP-119 A failed Video Edit by Chat task
- kind: fact · platform: android · use: run, ebug · tags: video-edit-by-chat, failure, refund, logs, fixtures
- source: AIGC Watermark Android run 2026-11-26-e1-entries O-1 (inbox I-008); AIGC Watermark Android run 2026-12-01-r5-full O-10, O-18 (inbox I-047) · verified: 16.9.0 build 2611301 (2026-12-02)

A failed task stays in the task list with a blank thumbnail and 「Report」 or 「View Details」 (「An Error Has Occurred /
Credits have been refunded…」); no charge was seen. Logcat `EditByChat run`: status Error, External Error 4000 with 4005
「bad input」 (Seedance 2.5, 4K MOV_0046, 「remove people」) or 4001 「general error」 (Kling O3, 4K MOV_0051). Kling O3
with the 00PDRa 1080p60 5.4 s clip and 「Make the background a sunny beach」 worked 4/4: use it when a row needs a result. On 2611301 Kling O3 failed this way within ~30 s on every 640 × 480 U_VIDEO clip (4 tries), refunded `returned +35`
within 15 s or never charged; Gemini Omni Flash 1.1 and PixVerse V6 (3 credits a second) took the same clips.

## KP-120 A generation can fail within seconds with nothing charged
- kind: quirk · platform: android · use: run, ebug · tags: text-to-video, failure, refund, server
- source: AIGC Watermark Android run 2026-11-26-e1-entries O-5 (inbox I-012); Recent Task Model Info Android run 2026-11-26-r1-full O-1; AIGC Watermark Android run 2026-12-18-r6-full O-8, TC-083 · verified: 17.0.0 build 2612161 (2026-12-18)

A Text to Video Kling O3 task failed within 5 s of Generate (logcat `applyEffect status: Error null` after 200s): its
card shows a placeholder (sad planet) and 「View Details」 → 「An Error Has Occurred / Your credits have been refunded.
Please try again later, or adjust your prompt and try again.」; `totalRemain` never moved. The same prompt worked
minutes later: retry once before filing; an unchanged balance is not a missing refund (KP-007).
On 2612161 Image to Video Vidu Q2 failed twice ~40 s after Generate (all calls 200, then `applyEffect status: Error
null`) with 「Credits have been refunded…」: each 15 was charged and returned within a minute (ledger −15 / +15), while
Pixverse V6 on the same photo worked. Server-side; retry or switch model before filing.

## KP-121 Generation times on Stage
- kind: fact · platform: android · use: run · tags: ai-task, timing, image-to-video, text-to-video, cinematic-reel
- source: Recent Task Model Info Android run 2026-11-26-r1-full O-17 (inbox I-024, I-027, I-030); AIGC Watermark Android run 2026-11-26-e1-entries O-16; Cinematic Reel Recommendation Android run 2026-11-26-e1-entries (inbox I-006); Cinematic Reel Recommendation Android design pass 2026-11-30, SM-A5360 (inbox I-038); AIGC Watermark Android run 2026-12-01-r5-full O-14, O-18, O-21; Reel Creator AI Transition Android run 2026-12-04-r1-full R1-d TC-088, TC-091 (inbox I-063); AIGC Watermark Android run 2026-12-18-r6-full O-12, TC-235, TC-241, TC-253 (inbox I-360, I-361) · verified: 17.0.0 build 2612161 (2026-12-18)

Image to Video Vidu Q2 45–75 s, Kling O3 about 1.5 min; Text to Video Wan 2.7 95–105 s (once 5 min); twenty I2V / T2V
generations all finished within about 10 min. A Cinematic Reel Micro Cinema reel (48 credits) takes 5–7 min, once about 12 min (2026-11-30). While a card reads
「Processing…」 its 「View」 does nothing. On 2611301 (17F-QAAPP-2.4G): reels 4–6 min, Text to Video Kling O3 ~1.5 min, Video Edit by Chat PixVerse V6 ~2 min.
On 2612041 a Transitions Travel Recap reel (◆90) takes about 3.5–5 min.
On 2612161 (A55): Talking Avatar By Text ~2.3 min, but from an audio clip (6.2 s speech) ~13.7 min while its card read
「3 minutes left…」; AI Anime Video from an editor clip ~11.5 min (7 s clip) and ~16.5 min (10 s PIP clip).

## KP-122 AI Art and Text to Image result pages (2611251)
- kind: fact · platform: android · use: analysis, run, ebug · tags: ai-art, text-to-image, results, full-editor
- source: user, 2026-11-18 (eBug review of AIGC Watermark Android R1, F-2, via KP-090); AIGC Watermark Android run 2026-11-26-e1-entries O-7, TC-159 (inbox I-009); AIGC Watermark Android run 2026-12-01-r5-full O-19 (inbox I-047) · verified: 16.9.0 build 2611301 (2026-12-02)

AI Art results cannot be opened in the editor: no 「Full Editor」 (feedback, share, download, 「Turn the image into a
video」, which opens Image to Video with the image filled in); a rule naming 「Full Editor」 for every image result
(AIGC R-024) applies to AI Art without that step. Text to Image right after Generate shows download, share, feedback,
「Image to Video」 and 「Generate ◆3」, no 「Full Editor」, 「Add to Timeline」 or You might also like; opened from My
Artwork (editor) it adds 「Add to Timeline」. 2611193 showed 「Full Editor」 for Text to Image: recheck per build. On 2611301 AI Art's image-to-video button (toI2v_button) is an icon only, with no text or content-desc.

## KP-123 Image and Text to Video tool pages on Android
- kind: fact · platform: android · use: analysis, run · tags: image-to-video, text-to-video, navigation, intro, templates
- source: Recent Task Model Info Android run 2026-11-26-r1-full O-16 (inbox I-024, I-025, I-026, I-027); AIGC Watermark Android run 2026-11-26-e1-entries (inbox I-011); Recent Task Model Info Android run 2026-11-30-mui; AIGC Watermark Android run 2026-12-01-r5-full O-21 (inbox I-048) · verified: 16.9.0 build 2611301 (2026-12-02)

Both show a 「Try It Now」 intro at every open until 「Don't show again」 is ticked (Text to Video from Editor › AI Magic
skips it). Generate goes straight to Recent tasks with a processing card already tagged with the model. Text to Video
has no ‹ (only a home icon, back to AI Magic or the editor) and after Generate its page is replaced by Recent tasks, so
‹ from a Home entry goes to Home; Image to Video keeps its page. Text to Video has no Template tab; Image to Video
template tasks are named after the template (「Breakthrough 1」).

## KP-124 Text to Image has two history pages
- kind: fact · platform: android · use: analysis, run · tags: text-to-image, my-artwork, history, navigation
- source: Recent Task Model Info Android run 2026-11-26-r1-full O-10 (inbox I-026) · verified: 16.9.0 build 2611251 (2026-11-27)

The tool's history icon opens ‹ + home, 「Manage」 (edit mode with 「Select All」 / 「Deselect All」), date groups and
prompt rows whose copy icon refills the prompt; closing a preview returns to it. My Artwork › Text to Image opens X +
home, 「Select」 and 「Images were created」; closing a preview returns to My Artwork. From the editor a preview is an
import page (「Import 1 Image」).

## KP-125 Cinematic Reel Creator tasks
- kind: fact · platform: android · use: analysis, run · tags: cinematic-reel, task-list, naming, navigation
- source: Cinematic Reel Recommendation Android run 2026-11-26-e1-entries O-1 (inbox I-005, I-006); AIGC Watermark Android run 2026-11-26-e1-entries (inbox I-011); AIGC Watermark Android run 2026-12-01-r5-full O-21 (inbox I-048); Reel Creator Opus Android run 2026-12-04-r1-full (entries, inbox I-061); Reel Creator Opus Android run 2026-12-09-r2-full R2-d (「Selfie Shake 01」 …); Reel Creator Opus Android run 2026-12-10-r3-full R3-d; Reel Creator AI Transition Android run 2026-12-11-r2-full O-5, TC-062, TC-068, TC-084 – TC-094 (inbox I-191; corrected: Photos & Videos tasks have no counter or countdown); Reel Creator AI Transition Android run 2026-12-15-recheck-tc058 O-2 (Memory Quest: empty bar, no log line through three upload attempts); Reel Creator AI Transition Android run 2026-12-15-r5-full O-6, TC-058, TC-062, TC-080, TC-081; Reel Creator AI Transition Android run 2026-12-16-r7-full TC-056, TC-057, TC-062, TC-081, TC-084 – TC-094; Reel Creator Opus Android run 2026-12-16-r4-full O-9, O-21, TC-055, TC-057, TC-084 (Photos & Videos tasks only); Reel Creator Opus Android run 2026-12-15-r4-full O-6, O-8, TC-061 (inbox I-286; clips-only Paper Play, no counter, no minutes line) · verified: 17.0.0 build 2612101 (2026-12-16); 17.0.0 build 2612151 (2026-12-16)

Photo-template tasks (Cinematic, Transitions) are named by template and a counter (「Micro Cinema 01」, 「Travel Recap
02」…), not by date, and show 「Processing…」 「N minutes left…」 with a moving bar. On 2612101 a 「Photos & Videos」 task is
named by the template alone (「Memory Quest」), shows no 「N minutes left…」 and a bar at 0.0 until 「View」, and the app
logs no create-session, upload or apply line for it (only the FCM push and DownloadUriTask). Generate switches to the
task list; system Back on 「Analyzing & Generating」 returns to the preview while the task runs on. On 16.9 any editor
entry opens the template carousel as from the Launcher (17.0.0: the Reel Creator Home, KP-185) and never brings in the
selected photo (expected, KP-171).
On 2612151 the Photos & Videos card is the same (Paper Play); the missing time and empty bar are not a new bug (KP-272). Time its
upload and processing from the task cache (KP-254).

## KP-126 Talking Avatar's entries and voice check
- kind: fact · platform: android · use: analysis, run · tags: talking-avatar, entry-point, audio, fixtures
- source: AIGC Watermark Android run 2026-11-26-e1-entries TC-250–TC-253, O-9 (inbox I-013); AIGC Watermark Android run 2026-12-01-r5-full O-12, O-23 (inbox I-049); AIGC Watermark Android run 2026-12-18-r6-full O-12, TC-246 – TC-253 (inbox I-360) · verified: 17.0.0 build 2612161 (2026-12-18)

From an audio clip's toolbar it takes that clip as the voice (Step 2 「Edit the Voice and Format」, no By Text / By
Voice switch). A near-silent voice is refused at Generate with 「Please use speech or spoken audio, not music or singing
files.」, no charge; /sdcard/Music/Recorded_Voices/VoiceOver_20220214_180613.wav (8 s) passes. No Launcher › AI Magic
tile: the other entry is Editor › AI Magic. Its task list once read 「No Generated Videos」 though older tasks existed. From Global › AI Magic it starts from preset avatars (4 on 2611301, 9 in a scrolling row on 2612161, each playing in the
preview when picked) and an empty script (By Text / By Voice); a custom avatar (+)
first needs an over-18 / photo-rights declaration ticked. 「Generate for ◆ 10」 stayed disabled after typing until the
keyboard's 「Next」 was tapped (`hidekb` alone did not, SM-A5560).
On 2612161 that keyboard 「Next」 first makes a free voice preview (「Generating… Please keep the app open」 with a
percentage, then a 「Preview」 waveform) before Generate enables. Still no Launcher › AI Magic tab card (22 cards read).

## KP-139 GAI performance: upload time limit
- kind: rule · platform: both · use: analysis, run, ebug · tags: ai-task, performance, upload, gai · authority: team
- source: user 2026-11-30 (chat; the team's current GAI performance rule, may change later)

For a generative AI (GAI) task, uploading the source video takes less than 2.5× the video's length (a 20 s clip
uploads in under 50 s). Time it on a stable network; a slower upload is a performance failure. Measured as in KP-141.

## KP-140 GAI performance: processing time limit
- kind: rule · platform: both · use: analysis, run, ebug · tags: ai-task, performance, processing, gai · authority: team
- source: user 2026-11-30 (chat; the team's current GAI performance rule, may change later)

For a GAI task, processing (after the upload, until the result is ready) takes less than 5 minutes on average; longer is a
performance failure. Measured as in KP-141.

## KP-141 AI performance: how to test
- kind: howto · platform: both · use: analysis, run · tags: ai-task, performance, gai · authority: team
- source: user 2026-11-30 (chat; the team's current GAI performance rule, may change later; average and non-GAI scope added the same day)

Every AI feature's table (GAI or not, KP-142) has a performance row: choose the middle option of the tool's quality /
level setting (when it offers only High and Low, choose Low) and run the task five times on a stable network,
recording the upload and processing time of each run. The **average of the five** is held to the limits (KP-139 and
KP-140 for GAI, KP-143 and KP-144 otherwise); a single slow run alone is not a failure, but its times stay recorded.

## KP-142 GAI and non-generative AI tasks
- kind: term · platform: both · use: analysis, run, ebug · tags: ai-task, performance, gai
- source: user 2026-11-30 (chat); split defined by the agent at the user's request

A **GAI** task makes new content (text or image to video, AI Mini Drama, generated images, voices or music). A
**non-generative AI** task processes the user's own media (enhance, upscale, denoise, background or object removal,
slow motion, captions, stabilisation). A tool that does both is held to the GAI limits.

## KP-143 Non-generative AI performance: upload time limit
- kind: rule · platform: both · use: analysis, run, ebug · tags: ai-task, performance, upload · authority: team
- source: user 2026-11-30 (chat: the user asked the agent to set the non-GAI limits; provisional until the team states its own)

A cloud non-generative AI task uploads the source in less than 2.5× the video's length, the same as GAI (KP-139): the
upload does not depend on what the server does with it. A photo or audio-only source uploads in under 30 s.
On-device tasks have no upload. Averaged over five runs (KP-141).

## KP-144 Non-generative AI performance: processing time limit
- kind: rule · platform: both · use: analysis, run, ebug · tags: ai-task, performance, processing · authority: team
- source: user 2026-11-30 (chat: the user asked the agent to set the non-GAI limits; provisional until the team states its own)

A non-generative AI task processes faster than a GAI one, so it is held tighter: a cloud task finishes processing in
less than 2× the video's length and never over 3 minutes (a photo: under 30 s); an on-device task finishes in less
than the video's length (real time) and never over 2 minutes. Over the limit is a performance failure. Averaged over
five runs (KP-141).

## KP-146 The Image to Video Model row can stay empty after a launch
- kind: quirk · platform: android · use: run · tags: image-to-video, model, launch, mui
- source: Recent Task Model Info Android run 2026-11-30-mui O-7, O-12 (RUS, PTB, SVE) · verified: 16.9.0 build 2611251 (2026-11-30)

Right after a launch (here each MUI language launch) the Image to Video page's Model row can show no logo and no name
for 17–44 s, alongside the KP-067 log errors; tapping it then opens a blank sheet or nothing. Reopened, the row reads
Kling 4.0 and the picker lists every model. Wait for `tvModelName` (「Kling 4.0」) before tapping the row.

## KP-147 Custom task names are fixed when the task is made
- kind: fact · platform: android · use: run, ebug · tags: ai-task, task-name, mui, recent, my-artwork
- source: Recent Task Model Info Android run 2026-11-30-mui O-4 (TC-048 – TC-052) · verified: 16.9.0 build 2611251 (2026-11-30)

A Custom task keeps the name it got when made: tasks made in English stay 「Custom 1」 in every language although the tab
reads 自訂 / 自定义 / …; template task names (「Breakthrough 1」, 「Micro Cinema 01」) come from the CMS. Not a translation
finding; one only if a task made in another language is also named in English (not checked yet).

## KP-148 Result page buttons have no room for longer languages
- kind: risk · platform: android · use: analysis, ebug · tags: result, mui, truncation, image-to-video, text-to-video
- source: Recent Task Model Info Android run 2026-11-30-mui O-11 – O-13 (TC-066, TC-070, TC-072, TC-073) · verified: 16.9.0 build 2611251 (2026-11-30)

On the Image / Text to Video result page the Description box's Regenerate button and 「Full Editor」 are drawn for one
short English line: PLK 「Wygeneruj ponownie」 wraps and its second line is cut at the bottom, UKR 「Перегенерувати」
breaks mid-word (「Перегенеруват」 / 「и」), SVE 「Fullständig redigerare」 and NOR 「Generer på nytt」 fill their buttons
edge to edge. Walk these buttons in every language of an MUI run that reaches the result page.

## KP-169 Model options on 2611301
- kind: fact · platform: android · use: analysis, run · tags: models, image-to-video, text-to-video, text-to-image, prompt, sound
- source: AIGC Watermark Android run 2026-12-01-r5-full O-21 (inbox I-047, I-048, I-049) · verified: 16.9.0 build 2611301 (2026-12-02)

Text to Video prompt limit per model: Wan 3.0 / Gemini Omni Flash 20000, Seedance 2.5 5000, Seedance 2.0 / Wan 2.7 4900,
Veo 3.1 3900, Kling 4.0 3000, Happy Horse 1.1 / Kling O3 2400. Wan 2.7 adds up to 5 reference media and 「Inspirations」
cards, and its sound Off is disabled. Image to Video Vidu Q2 has sound Off only (On disabled, ⓘ 「AI-generated sound isn’t
available for this model.」). Text to Image offers 6 models (GPT-Image-2 prompt 8000, Nano Banana 2 2500 and 14 reference images).
Text to Image on 2612161: KP-286 (8 models).

## KP-172 AI Anime Video charges at Generate, before the trim page
- kind: fact · platform: android · use: analysis, run, ebug · tags: ai-anime-video, credits, refund, editor
- source: AIGC Watermark Android run 2026-12-01-r5-full O-22, logcat getCreditHistory (inbox I-049; ledger read at the wrap-up 2026-12-02) · verified: 16.9.0 build 2611301 (2026-12-02)

「Generate for ~N」 takes the credits (`create session`) before the trim page; its ‹ asks 「Leave This Page? … Credits
already used won't be refunded if you leave now.」, and Leave leaves a 「<style> · Retry」 task. Yet the abandoned 40 came
back ~3 h later (KP-174). From a clip's Effects the tool shows its tips page at every open, skips the picker and trims
the selected clip (max 10 s); results go to the task list, My Artwork and the gallery, not the timeline.

## KP-175 AI Storytelling can fail on its own polling, unrefunded
- kind: risk · platform: android · use: analysis, run, ebug · tags: ai-storytelling, credits, refund, logs
- source: AIGC Watermark Android run 2026-12-01-r5-full O-9 (2 of 2 stories); ledger read at the wrap-up 2026-12-02; AIGC Watermark Android run 2026-12-18-r6-full O-5, TC-032 (2 of 2 again, HTTP 429, 25 each not returned by 10:58); AIGC Watermark Android run 2026-12-21-r8-full O-3, TC-032 (3 of 3, also with the history page left after Generate; no refund ~8 h later; inbox I-386, I-390) · verified: 17.0.0 build 2612161 (2026-12-22)

The app polls the story's status every 0.5 s; the server answered HTTP 429 `TooManyRequests` and the app logged
`StoryTellingRepository: executeMyCreationWorkflow: polling failed`, though FCM said the story was almost ready. The card
offers only 「View Details」 › 「Need Help?」 and Delete, and the 25 credits were never returned: R8 (2612161) found no refund
~8 h after three such charges, so no late sweep comes (unlike KP-174). R8 failed 3 of 3 whether the history page stayed
open or was left; R7 got a story on the same build. Tickets: DRA262612P0140 (charged, no video), DRA262612P0225 (429 polling).

## KP-191 Reel Creator's home icon leaves for the Launcher
- kind: fact · platform: android · use: analysis, run · tags: reel-creator, recent-task, navigation, home · authority: observed
- source: Reel Creator Opus Android run 2026-12-07-recheck-questions O-2 (beside TC-073); Reel Creator AI Transition Android run 2026-12-04-r1-full TC-068 (same result); Reel Creator Opus Android run 2026-12-09-r2-full TC-073 (inbox I-133); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-068, TC-076, TC-078; Reel Creator AI Transition Android run 2026-12-15-r5-full TC-068; Reel Creator AI Transition Android run 2026-12-16-r7-full TC-068; Reel Creator Opus Android run 2026-12-16-r4-full O-12, TC-073 (also from a push); Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612151 (2026-12-16)

The home icon on Reel Creator's Recent Task page opens the PowerDirector Launcher Home, not the Reel Creator Home, and
the files picked on the preview page are dropped (as the other tools' task lists do, KP-115). Recent Task opened from AI
Magic › My Artwork has no home icon; it shows when opened by 「Generate」, a completion push or the Reel Creator Home's `iv_history`. The
result page has a second home icon (`iv_home`), not yet tapped.

## KP-200 Finished results are written to Photos by themselves on iOS
- kind: fact · platform: ios · use: analysis, run, ebug · tags: save, gallery, results, photos
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-5, O-8, O-12, O-15, O-21, O-23, O-29, O-31, O-34 (inbox I-076, I-085, I-099, I-124); AIGC Watermark iOS run 2026-12-17-r3-full O-8, TC-097 – TC-114 (inbox I-329, I-331, I-333, I-355); AIGC Watermark iOS run 2026-12-18-r4-full O-4 (Cinematic Reel x4, none to Photos) · verified: 16.9.0 build 190163 (2026-12-21)

2–7 s after a task's `cl_myedit … downloadFile` line the result appears in the camera roll with no Save tap: Video
Edit by Chat, Video Object Removal, Character Motion Swap, Talking Avatar, AI Anime Video and Text to Video every time
(16.8.6 and 16.9.0); Cinematic Reel Creator on 16.8.6 (once not), never on 16.9.0 (0 of 5). Image to Video only
sometimes on 16.8.6 and never on 16.9.0 (fixed from 190146, KP-282). Not AI Storytelling, songs, Text to Speech, Voice
Changer or AI Style Transfer. The copy follows the switch at that moment; on 16.9.0 it is marked composite (KF-021). No
iOS spec states it; count camera-roll files before and after each generation to keep them apart from Save taps.

## KP-282 Only Image to Video stopped writing results to Photos by itself
- kind: decision · platform: ios · use: analysis, run, ebug · tags: save, gallery, results, photos
- source: eCL DRI261900P0005 comments, read at the R3 wrap-up 2026-12-18 (RD Sean Kao 2026-12-15; Gary Hsieh 2026-12-15; inbox I-355); AIGC Watermark iOS run 2026-12-17-r3-full O-8 · verified: 16.9.0 build 190163 (2026-12-18)

DRI261900P0005 (Image to Video results written to Photos with no Save tap) was fixed in 16.9.0.190146 for Image to Video
only (its in-app completion path skipped the setting). Text to Video, Character Motion Swap, Video Object Removal and
Cinematic Reel are not covered: stopping their automatic copy is a spec change for PM / QA per tool, in a separate
ticket (as on PDR-A). Gary Hsieh: results should reach Photos only on Save or Share. On 190163 they still do (KP-200).

## KP-202 Result pages and their save controls on iOS
- kind: fact · platform: ios · use: analysis · tags: ai-task, result, save
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-1, O-2, O-10, O-12 (inbox I-071, I-073, I-080, I-084); AIGC Watermark iOS run 2026-12-17-r3-full R3-c (inbox I-329) · verified: 16.9.0 build 190163 (2026-12-18)

Video results (Image / Text to Video, Video Edit by Chat…) show Share Video, 「Full Editor」, 「Save」
(`genVideoProduceAndShare.UIButton.save`, then 「Save Successful!」; another tap writes nothing until the page is
reopened) and Description. Text to Image / AI Art save with a download icon (toast 「Saved to Photos」); Text to Image
opened from My Artwork has 「Add to Timeline」 instead of 「Generate ◆3」 and no Full Editor. Video Object Removal:
「Save Result」 / 「Add to Timeline」; Cinematic Reel: Quick actions 「Save」 / 「Full Edit」; result ⌂ goes to Launcher Home.
On 16.9.0 (190163) the video result Save toast read 「Saved to Photos」 once and 「Save Successful!」 six times.

## KP-203 Share Video targets on an iOS result page
- kind: fact · platform: ios · use: analysis · tags: share, result, youtube
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-33, TC-326 – TC-329 (inbox I-160, I-072) · verified: 16.8.6 build 190051 (2026-12-10)

YouTube shows 「Before sharing to YouTube」 (OK), saves the result to Photos (labelled when Off; 「Save Successful!」),
then iOS asks to use google.com to sign in and 「Please Log In」. FB Reels shows 「Before sharing to Facebook」 and TikTok
goes straight on; either opens the App Store when its app is missing. IG Reels / Instagram ask to open Instagram (on the
QA iPhone Instagram is installed but not signed in). The play button opens a full-screen player; its back shows on a tap.

## KP-204 Image to Video on iOS
- kind: fact · platform: ios · use: analysis · tags: image-to-video, models, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-5, O-6, O-18, O-22, R2-c (inbox I-073, I-100, I-102); AIGC Watermark iOS run 2026-12-17-r3-full O-4, O-22, TC-088 – TC-096, TC-179 – TC-185 (inbox I-328, I-338, I-339); TR261215-0042 verify 2026-12-16 (190146, inbox I-295) · verified: 16.9.0 build 190163 (2026-12-18)

Fifteen models (`i2vModelSheet.UIView.row.Model_<id>`): Kling O3 (default, 25), Pixverse V6 (20), Wan 3.0, Gemini Omni
Flash 1.1 (25), Happy Horse 1.1, Seedance 2.5, Seedance 2.0 (40), Kling 3.0, Kling 2.6, Kling 2.5 Turbo, Kling O1 (20),
Veo 3.1 (32 at Standard 4 s), Vidu Q3, Vidu Q2 (15), Wan 2.7 (40); no Flux or Hailuo. Sizes vary by model (Veo /
Seedance 720×1280, Kling O1 / Vidu 716×1284, Pixverse 1072×1920). From the editor it kept the last-used model on 16.8.6
and opens on Kling O3 on 16.9.0; AI Art's result icon (`genImageBrowserVC.UIButton.imageToVideo`, no text) opens it on
Kling O3 with the image; the Launcher 「Create with Veo3.1」 card (CMS) opened Gemini Omni Flash 1.1 on 16.8.6, Veo 3.1 on
16.9.0. An inspiration card over a typed prompt asks 「Use Another Inspiration?」 Cancel / Continue (empty: fills at once).
Gemini Omni Flash may refuse a photo, and on 16.9.0 Veo 3.1 refused an AI Art child photo (errorCode=4000, 「Try
Different Content」), refunded; use a non-person image (KP-279).
The first entry after an update shows an intro sheet 「Make your photos come live!」 (Don't show again / Try it now)
before the Custom page (190146).

## KP-205 Text to Video on iOS
- kind: fact · platform: ios · use: analysis · tags: text-to-video, models, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-13, O-25, R2-e, R2-j (inbox I-083, I-084, I-126); AIGC Watermark iOS run 2026-12-17-r3-full TC-097 – TC-104 (inbox I-333) · verified: 16.9.0 build 190163 (2026-12-18)

Eight models: Wan 3.0 (default), Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1, Kling
O3. Settings (Aspect Ratio, Duration, Mode or Resolution, Generate Sound by AI) open from
`ttvSettingsBar.UIControl.container`; Wan 3.0 greys out Sound Off. Prices: Wan 3.0 5 s 720p 25 / 1080p 50, 10 s 100,
15 s 150; Veo 3.1 4 s Fast 36; Kling O3 5 s 1080p 30; Seedance 2.0 5 s Fast 720p 40; Gemini Omni Flash 25; Happy Horse
1.1 40. Generate goes straight to the task list (Custom N, minutes left); 「Create another one」 resets to Wan 3.0.
16.9.0 (190163) offers the same eight models at the same prices (Wan 3.0 9:16 5 s 1080p 50).

## KP-206 Video Edit by Chat on iOS
- kind: fact · platform: ios · use: analysis, ebug · tags: video-edit-by-chat, models, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-11, O-19, O-35, TC-159 – TC-161 (inbox I-078, I-097, I-098, I-162); AIGC Watermark iOS run 2026-12-17-r3-full TC-159, TC-163, TC-164 (inbox I-336) · verified: 16.9.0 build 190163 (2026-12-18)

Models Happy Horse (1080p only), Kling O3 (1080p, 7 credits/s) and PixVerse V6 (720p, 4/s). Happy Horse is billed 18/s;
on 16.8.6 its line read 「Charge 8 credits per second」 (a 0:06 clip: 「Generate Video ◆ 108」), on 16.9.0 (190163) it
reads 「Charge 18 credits per second」 (◆ 180 for 10 s), on the Launcher and editor entries alike. The clip's length is
rounded up to whole seconds (7.08 s → 0:08 → ◆ 144) and priced by that. Celebrity check on the source: KP-279.

## KP-207 Cinematic Reel Creator and Character Motion Swap vendors on iOS
- kind: fact · platform: ios · use: analysis · tags: cinematic-reel, motion-swap, models, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-11 (cl_myedit apply vendor / style_id; inbox I-077, I-078); AIGC Watermark iOS run 2026-12-17-r3-full TC-105, TC-106, TC-109, TC-110, TC-113 (inbox I-331, I-332) · verified: 16.9.0 build 190163 (2026-12-18)

Cinematic Reel Creator has no model picker; the template sets it: Handheld Camera, Micro Cinema (Style_003_Ethereal),
One-Take Shot, Time Lapse = Kling kling-v3-omni (48 credits), Fast Cut = Alibaba happyhorse-1.0-i2v (72); no BytePlus
template on the Developer Server (2026-12-09). Character Motion Swap: Wan 2.2 Animate (3/s, vendor CL) and Kling Motion
Control (6/s, kling-v3).
16.9.0 (190163): the same five templates (Micro Cinema Style_003, Time Lapse Style_004, One-Take Shot Style_001,
Handheld Camera Style_002 = Kling 48; Fast Cut Style_005 = Alibaba 72), 3–4 min each; the carousel loops. Character
Motion Swap's 「Try with example」 inputs: Wan 2.2 Animate 39 credits (~10 min), Kling Motion Control 60 (~8 min).

## KP-208 Text to Image and AI Art on iOS
- kind: fact · platform: ios · use: analysis · tags: text-to-image, ai-art, models, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-2, O-3, O-18, O-29 (inbox I-070, I-071, I-100, I-140); AIGC Watermark iOS run 2026-12-17-r3-full O-17, TC-244, TC-249, TC-254 (inbox I-343) · verified: 16.9.0 build 190163 (2026-12-18)

Text to Image: GPT-Image-2.5 Sunburst (default), GPT-Image-2.5 Flare, GPT-Image-2; 1K 3 credits, 2K 6; 1K saves
800×1424 (9:16), 1424×800 (16:9), 1024×1024. Its result page has an 「Image to Video」 button, no 「You might also
like」. AI Art styles are Gemini (6 credits, some such as Figure and Heart Shadow 2), saves 768×1376; the first run asks
an 「AI Processing Notice」 (I Agree). A provider failure shows 「Refund Completed」 (ledger +6).
16.9.0 (190163) adds Nano Banana 2 (Gemini 3.1): 1K ◆ 3, 2K ◆ 5, 4K ◆ 7, a 2,500-character prompt, 14 reference
images (16 for the GPT models) and an Inspirations grid that fills the prompt; every model's ratio row also scrolls to
4:3 and 3:4. The same at the Launcher, Global › AI Magic and Photo / PIP Photo › Tools. Prompts with 「a」: KP-278.

## KP-209 AI Anime Video on iOS
- kind: fact · platform: ios · use: analysis, ebug · tags: ai-anime-video, credits, refund, editor
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-15, O-24, O-25, O-26, TC-217 – TC-226 (inbox I-093, I-121, I-137); corrected by AIGC Watermark iOS recheck 2026-12-10 (inbox I-166, I-169; filed DRI261900P0007); AIGC Watermark iOS run 2026-12-17-r3-full O-11, O-13, O-16, TC-113, TC-219 (inbox I-332, I-335, I-340, I-345); AIGC Watermark iOS run 2026-12-18-r4-full O-12, TC-217, TC-220 (inbox I-380) · verified: 16.9.0 build 190163 (2026-12-21)

「Generate for ◆ 40」 (10 s tier, Vivid) takes the credits before the trim page; a task takes about 13 min. Backing out
of the trim page (no dialog) charges 40 at `createSession` (session left `status=Init`) and leaves an 「Error / Retry」
task; in the recheck 「Retry」 opened the 「Generate for 40」 tier page again (a second charge if Generate is tapped).
An 「Unfinished Task」 dialog (Later / Continue; Continue only opens the task list) comes on every later entry, no refund
came within 7 min, and a refund 「Generation failed, credits returned +40」 about 3 h later with no notice. Its ‹ goes
back to the tips sheet before the editor; Terms of Use / Privacy Policy open Safari.
Unchanged on 16.9.0 (190163): charged at the tap, +40 about 3.5 h later; an 8 s Vivid task took ~20 min. From the
editor, after Terms / Privacy and history visits, 「Generate for」 charged and then asked for a video in 「Select Media」
(no way out without one) instead of taking the selected clip; a fresh entry took it. The 「You bought 10 seconds, but
are only using 6 … Continue?」 dialog's Continue is id `videoAnimeTrimmingConfirmationDialog.UIButton.confirm`.
From the video toolbar › Effects the start page is not stable on 190163: R4 went from 「Generate for ◆ 40」 straight
to the trim page on the selected clip (no tips sheet, no Select Media), R3 got the tips sheet and Select Media.

## KP-210 Where iOS AI results are kept
- kind: fact · platform: ios · use: analysis · tags: my-artwork, results, storytelling
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-10, O-29 (inbox I-079, I-139) · verified: 16.8.6 build 190051 (2026-12-10)

AI Storytelling results are not in My Artwork: they are in AI Storytelling › history, open its edit page and save by
「Export」 › Produce (it offered 「1 Free Trial」). Talking Avatar results are in My Artwork (talkingAvatar row). AI
Cartoon / AI Sketch results stay in the editor (export only), never My Artwork. Songs: KP-214.

## KP-211 AI tools started from the iOS editor
- kind: fact · platform: ios · use: analysis · tags: editor, ai-task, banner, timeline
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-15, O-25, O-34 (inbox I-093, I-099, I-125); AIGC Watermark iOS run 2026-12-17-r3-full O-11, O-14, TC-154, TC-195 – TC-230, TC-331 (inbox I-335, I-340, I-352); AIGC Watermark iOS run 2026-12-18-r4-full O-20, TC-331 (inbox I-385) · verified: 16.9.0 build 190163 (2026-12-21)

Generate opens the tool's task list over the editor (✕ back). Results never change the timeline, except that AI Anime
Video once replaced its source clip on 16.8.6 (R2-g, not R2-j); on 16.9.0 it leaves the clip, and the result goes on
only by the result page's 「Add to Timeline」 (after the clip). Completion banner (KP-055): on 16.8.6 not reliable; on
16.9.0 (190163) it shows for Cinematic Reel, Video Object Removal, Text to Video, AI Anime Video and Talking Avatar when
the editor comes back after the task ended (not when shown before), and never for Image to Video from Global › AI Magic.
Correction (R4): Image to Video from Global › AI Magic does bring it, for 2–4 s on coming back to the editor (KP-303).

## KP-212 Video Object Removal on iOS
- kind: fact · platform: ios · use: analysis · tags: object-removal, editor, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-10, O-25 (inbox I-080, I-123); AIGC Watermark iOS run 2026-12-17-r3-full O-9, TC-107 (inbox I-330) · verified: 16.9.0 build 190163 (2026-12-18)

The video / PIP video toolbars' 「Object Removal」 (the sheet's 「AI Remove」) opens a trim page (max 30 s) › Next › the
removal page (Brush / Erase / Reset / Size, 「Remove ◆ 2」 per second), whose ‹ returns straight to the editor. The
result page's 「Save Result」 / 「Add to Timeline」 are not in the accessibility tree: tap them by position.
On 16.9.0 the brush page preview of a .MOV stays black at 00:00 until Play; the source goes through the celebrity check (KP-279).

## KP-213 Talking Avatar on iOS
- kind: fact · platform: ios · use: analysis · tags: talking-avatar, entry-point
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-10, O-25, O-29 (inbox I-079, I-138); AIGC Watermark iOS run 2026-12-17-r3-full O-15, TC-230 (inbox I-340) · verified: 16.9.0 build 190163 (2026-12-18)

Not on the AI Magic tab: reached from the editor's AI Magic menu, the Audio toolbar and the audio clip toolbar's first
layer. It shows its intro (「Try it now」) on every editor entry; from an audio clip it opens on 「By Voice」 with that clip
as the voice (Trim, Voice Changer). The 「+」 avatar upload first asks an age / rights consent.
On 16.9.0 (190163) a typed script needs the new 「Generate Voice」 (free) under Select Voice before 「Generate for ◆ 10」
is enabled; 16.8.6 made the speech by itself when the keyboard closed.

## KP-278 iOS 16.9.0 refuses any text holding the word 「a」
- kind: quirk · platform: ios · use: analysis, run, ebug · tags: moderation, prompt, text-to-image, storytelling, text-to-speech
- source: AIGC Watermark iOS run 2026-12-17-r3-full O-1, O-7, O-20 (inbox I-325, I-348) · verified: 16.9.0 build 190163 (2026-12-18)

Text to Image shows the red 「Some of the text in the description may violate our terms…」 and greys out Generate for
any prompt with 「a」/「A」 (「A flower」 flagged; 「flower」, 「The flower」 not; its own placeholder starts with 「A」).
AI Storytelling (its default Video Topic too) and AI Text to Speech (after ~2 min, no cue) end in 「Try Different
Content / … use another photo or video …」, nothing charged. 16.8.6 took the same texts. Write run texts without 「a」.
Word list: `Library/Application Support/AISticker/unsafe_word_list_en-US.txt`.

## KP-279 The celebrity check on iOS 16.9.0
- kind: fact · platform: ios · use: analysis, run, ebug · tags: moderation, celebrity, inputs, fixtures
- source: AIGC Watermark iOS run 2026-12-17-r3-full O-4, O-5, O-9, O-12, O-18, TC-088, TC-091, TC-107, TC-165, TC-258 (inbox I-327, I-330, I-337, I-344) · verified: 16.9.0 build 190163 (2026-12-18)

Image to Video, Video Object Removal (at Remove), Video Edit by Chat (at Generate) and AI Style Transfer (each style)
refuse a well-known face with 「Celebrity face detected in the uploaded image and it may violate our terms. Please choose
another one.」 (also for a video), no charge; log `[GenAI][moderation] phase=result, verdict=celebrity`. A timed-out check
(`pdrios_CelebrityChecker` 「getSessionStatus failed … -1001」) shows the same on a flower: read the log first. QA iPhone
inputs refused: IMG_4410, IMG_2861, IMG_2862, IMG_0521; passing: IMG_4605 (tulip), IMG_0209.MOV, IMG_2863, IMG_0085.

## KP-236 Reel Creator's below-minimum toast shows only on ✕
- kind: fact · platform: android · use: run, ebug · tags: reel-creator, preview, toast, mui, recording
- source: Reel Creator AI Transition Android run 2026-12-10-mui MUI-CHT-KOR (inbox I-173) · verified: 17.0.0 build 2612041 (2026-12-10)

On Reel Creator's preview page, tapping ✕ on a photo that takes the count below the template's minimum shows the
toast 「At least N photos are required.」 (English in every language); a tap on the greyed 「Generate」 below the minimum
shows no toast. A screenshot after the tap misses it: record the tap (record start / tap ✕ / record stop, KP-188).

## KP-244 Stage's Reel Creator Home rows can change between launches
- kind: fact · platform: android · use: analysis, run, ebug · tags: reel-creator, cms, stage, templates, test-data, home
- source: Reel Creator Opus KF-017 (Opus runs 2026-12-09-r2-full O-3, 2026-12-10-r3-full O-3; inbox I-127; drafted as ISS-RCO-16); Reel Creator AI Transition Android run 2026-12-11-r2-full O-1, O-4, TC-005, TC-035 (inbox I-186, I-188); Reel Creator AI Transition Android run 2026-12-14-r3-full O-1 (inbox I-196); TR261211-0046 verify S2 (inbox I-207); Reel Creator Opus Android run 2026-12-16-r4-full R4-a (all six rows; Daily 7, Year-End Recap 4); Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612151 (2026-12-16)

The Stage CMS can serve Reel Creator Home with only 「Cinematic」 and 「Transitions」: every 「Photos & Videos」 row (Trending,
Year-End Recap, Daily, Sport) gone, with no log line (2026-12-09 18:48 to at least 2026-12-10 14:25; 2026-12-11 until
12:16). It is read at launch: on 2026-12-11 a relaunch (12:17) brought Trending, Year-End Recap and Cinematic back. Check
the Home's rows at each segment start and relaunch once before recording a row Blocked; Opus rows still missing their
templates are Blocked `--as defect` (Opus REQ-017). On 2026-12-14 all six rows were back (Trending, Year-End Recap,
Cinematic, Transitions, Daily, Sport), still with no 「2-10 Photos」 template.

## KP-246 Reel Creator generation times on Stage
- kind: fact · platform: android · use: run · tags: reel-creator, timing, generation, stage, performance
- source: Reel Creator AI Transition Android run 2026-12-11-r2-full TC-052, TC-080, TC-084 – TC-094 (inbox I-191, I-193); Reel Creator Opus KF-021 (photo templates 3–6 min, 2612041); TR261211-0046 verify S2, S3, A53 (inbox I-207, I-210); Reel Creator AI Transition Android run 2026-12-15-recheck-tc058 O-1 (Memory Quest 17 min 2 s, 12 min 43 s, 12 min 24 s); Reel Creator AI Transition Android run 2026-12-16-r7-full O-6, O-9, TC-070, TC-080, TC-084 – TC-094 (A55; inbox I-262); Reel Creator Opus Android run 2026-12-16-r4-full O-9, O-14, O-20, O-21, TC-055, TC-057, TC-084, TC-088, TC-092, TC-095, TC-098 (A53, Paper Play; inbox I-267); Reel Creator Opus Android run 2026-12-16-r5-full O-6, O-9, O-13, TC-084, TC-061, TC-098; Reel Creator Opus Android run 2026-12-15-r4-full TC-061, TC-064, O-8, O-14 (inbox I-286, I-291) · verified: 17.0.0 build 2612111 (2026-12-14); build 2612101 (2026-12-16); 17.0.0 build 2612151 (2026-12-16)

From 「Generate」 to the completion notice on 2612101: Travel Recap (Transitions ◆90) 3 min 45 s – 4 min 20 s (four runs);
Memory Quest (「Photos & Videos」 ◆70, ten photos) 11–13 min, 12 min 51 s on average over five runs (over KP-140, ISS-RCAT2-03);
on 2026-12-15 12 min 24 s, 12 min 43 s and 17 min 2 s (the last with ~3 min 15 s of uploads on 17F_QA_Wifi_5G, KP-105).
On 2612111: Paper Play (4 clips + 6 photos, ◆70) ~11 min with an empty bar throughout; Micro Cinema (◆48) ~4 min; Snap
& Sway (◆54) 4.5 min, and 9 min with two tasks running. A card can read 「0 minutes left…」 with an empty bar right after Generate.
On 2026-12-16 (2612101, A55): Memory Quest 12 min 51 s – 14 min 13 s after the upload, 13 min 22 s on average over five
runs (KP-140 fails); Travel Recap (◆120) 187, 217, 223 and 323 s from Generate to the notice; Micro Cinema ~4 min.
Plan a segment's waits on the longest: Memory Quest 17 min, Paper Play 21 min, Travel Recap 5.5 min, Micro Cinema 4 min.
On 2612151 (A53, 2026-12-16) Paper Play (◆90, ten files) took 8 min 33 s – 15 min 39 s from Generate to finish over 17
reels, none failed; five timed ones (6 photos + 4 clips, TC-084) uploaded in 6 – 10 s and processed in 11 min 46 s – 14 min
2 s, 13 min 17 s on average (KP-140 fails).
That evening on the same phone and build Paper Play took 9 min 19 s – 12 min 26 s, and once 20 min 39 s with ten 5-s clips
(uploads done in 4 s, no error). Five timed ones (TC-084) uploaded in 3 – 4 s and processed in 9 min 56 s on average (KP-140 still
fails). Other rows ran during four of them: no slower, one charge each. Server times vary by the hour.
On the Sony (2612101, 2026-12-15): Paper Play with ten 5-s clips ~13.5 min; Selfie Shake (◆36) 3–7 min, six submitted back to
back from one preview page running at once.

## KP-248 Text to Video's result page is locked to portrait on phones
- kind: fact · platform: android · use: analysis, run · tags: text-to-video, image-to-video, result, orientation, landscape
- source: TR261208-0047 verify segment C (Video Enhance), aapt2 manifest dump + Galaxy A53 (inbox I-115) · verified: 17.0.0 build 2612081 (2026-12-09)

`TextToVideoProduceActivity` has `screenOrientation=portrait`, so the Text to Video result page never turns and its
landscape layouts cannot be reached on a phone; `ImageToVideoProduceActivity` has no lock and turns to landscape.

## KP-251 Catching Reel Creator's first-time template hint
- kind: howto · platform: android · use: run · tags: reel-creator, preview, hint, automation, recording
- source: supersedes Reel Creator Opus KF-025 (run 2026-12-09-r2-full, inbox I-110); Reel Creator AI Transition Android run 2026-12-14-r3-full O-4, TC-010, TC-011 (inbox I-197) · verified: 17.0.0 build 2612101 (2026-12-14)

The template preview's first-time hint lasts ~1–3 s; `tap` and `waitfor` read the page source first and land after it
fades. Act under it with `burst X Y 1` or `fingerdrag` (no page read) right after the card tap, swipe long and early,
and judge from a screen recording. ‹ is `tap 70 156 --on iv_back` (Opus KF-011). The examples are ~20 s loops
(`seek_bar_timeline` max ≈ 20000 ms) although the card reads 1:00. After a `pm clear` sign-in:
`recipes/signin-after-pm-clear.steps` (AI Transition, Free account).

## KP-253 Reaching Text to Image on 17.0.0
- kind: howto · platform: android · use: run · tags: text-to-image, ai-art, entry-point, history, mui
- source: TR261211-0046 verify S1, S4, A53 (inbox I-201, I-216) · verified: 17.0.0 build 2612111 (2026-12-14)

Without a photo clip: New Project › Add Media › 「AI Images」 tab (`library_menu_tti_icon`): model GPT-Image-2.6
Sunburst, prompt `et_prompt`, `btn_generate` 「Generate image ~ 3」, a result in ~20 s (also in My Artwork › Text to
Image). AI Magic › Text to Image opens the tool (no title; X, credit pill, history `iv_history`); its history page title
is `tti_title` and notice `tti_history_cloud_notice`, while My Artwork › Text to Image shows
`ai_art_history_hint_description` (KP-124). AI Magic's 「AI Art」 card is portrait-to-art, not Text to Image; AI Magic
card captions sit below the image (tap ~250 px above the caption). `locale <tag>` redraws the history page in place.

## KP-254 Reel Creator's task cache file shows what logcat does not
- kind: howto · platform: android · use: run, ebug · tags: reel-creator, logs, session, upload, evidence
- source: TR261211-0046 verify S2, A53 (inbox I-205); Reel Creator AI Transition Android run 2026-12-15-recheck-tc058 O-1, O-2 (SM-A5560; inbox I-240, I-242); Reel Creator AI Transition Android run 2026-12-15-r5-full O-4, O-6, TC-052, TC-054, TC-080 (NetworkError, ApplyFail); Reel Creator AI Transition Android run 2026-12-16-r7-full TC-080 (upload end and status from the task cache); Reel Creator Opus Android run 2026-12-16-r4-full O-17, O-21, TC-084 (inbox I-266); Reel Creator Opus Android run 2026-12-16-r5-full O-6, O-8, TC-084, TC-076 · verified: 17.0.0 build 2612111 (2026-12-14); build 2612101 (2026-12-16); 17.0.0 build 2612151 (2026-12-16)

`/sdcard/Android/data/<pkg>/files/CinematicReelCreator/reel_creator_agent_ark_task_cache.list` (JSON, adb-readable)
holds each task's AgentArk sessionId, media list, uploadedMediaIds, actionId (Paper Play:
genvideo_60_sec_anthropic_claudeopus5.5), totalCredit, consumeTaskId and resultStatus: proof that a session was made and
its uploads finished when logcat is silent (Photos & Videos tasks, KP-125). It also holds tokens and keys: quote single
fields in evidence, never the whole file.
`resultStatus` goes Uploading, Waiting, Applying, Success (UploadFail: KP-268; NetworkError on a poor link, KP-255;
ApplyFail on a server failure after the uploads, refunded ~15 min later), with `createdTimestamp` and
`applyTimestamp`. Each finished reel is kept beside the cache as `ReelCreator_<sessionId>.mp4` (the task's `resultPath`;
Memory Quest 1080 × 1920, 60.0 s): `adb pull` it for frame checks, beside a screen recording.
On 2612151 `resultStatus` is an object (a / b / c): `a` goes Uploading, TaskCreateSuccess, Waiting (~60 s), Applying
(progress stays 0), Success. `uploadedMediaIds` counts up and `applyTimestamp` marks the end of the upload, so polling it
every 2 s times upload and processing apart (the Opus run 2026-12-16-r4-full's `tools/gen-timing.py`).
In the background the cache can stop at NetworkError although the server goes on (KP-255): time the finish there from the push
line in logcat (`click_cinematic_reel_creator?oid=…`).

## KP-255 A failed status query turns a Reel Creator card to 「Retry」
- kind: fact · platform: android · use: run, ebug · tags: reel-creator, offline, recent-task, polling, retry
- source: supersedes Reel Creator Opus KF-023 (2612041: card froze with no Retry; DRA262612P0096); TR261211-0046 verify S3, A53 (inbox I-208); Reel Creator AI Transition Android run 2026-12-15-r5-full O-4, TC-062, TC-065 (offline and poor link); Reel Creator Opus Android run 2026-12-16-r5-full O-8, TC-076 · verified: 17.0.0 build 2612111 (2026-12-14); 17.0.0 build 2612101 (2026-12-15); 17.0.0 build 2612151 (2026-12-16)

On 2612111, when a Recent Task status query fails offline (UnknownHostException on `demo.myedit.online`, ~5 s after
Apply Effect), the card turns 「Retry」 (white-outlined `action_pill`) within seconds and polling stops; Wi-Fi back on
does not resume it (>1.5 min). Tapping 「Retry」 logs `query session`, then applyEffect polls every 5 s with no new
upload; the card shows Processing and then 「View」. Not the same 「Retry」 as the ~5 s one during uploads (Opus KF-020).
On 2612101 a poor link (ping 0.5–1 s, 10–33% loss) did the same online (task cache NetworkError); after the 「Good news!」
push the card stayed 「Retry」 until tapped, which downloaded the result and showed 「View」 in ~2 s.
On 2612151 the same came with the app in the background on a good link: NetworkError about a minute after 「Generate」, while the
server finished; the push opened the result 10 min later, one charge.

## KP-256 Reel Creator's logcat markers for a photo-template task
- kind: fact · platform: android · use: run, ebug · tags: reel-creator, logs, upload, polling
- source: TR261211-0046 verify S3, A53 (inbox I-209, I-227); Reel Creator AI Transition Android run 2026-12-15-r5-full TC-056 · verified: 17.0.0 build 2612111 (2026-12-14); 17.0.0 build 2612101 (2026-12-15)

`Create session: start/end`, one `Upload to S3: start/finish` pair per input (Micro Cinema with 1 photo logs 2, Snap &
Sway 6), `Apply Effect: start`, `applyEffect status: Applying N` every ~5 s, then `applyEffect status: Done` /
`Apply Effect: finish`. On 2612111 these go on after Recent Task's home icon (Launcher, another tool), and reopening
Recent Task logs only a `query session`, no re-upload (DRA262612P0095 fixed). Photos & Videos tasks log none (KP-125).
The server's progress jumps 0 → 50 ~10 s after apply and stays 50 until done (Micro Cinema): the card reads 「0 minutes
left…」 ~1 s, 「14 minutes left…」, then 50% and 「7 minutes left…」.

## KP-259 Reel Creator has no photo tips on 17.0.0
- kind: fact · platform: android · use: analysis, run, ebug · tags: reel-creator, photo-tips, mui
- source: TR261211-0046 verify S4, A53 (inbox I-215) · verified: 17.0.0 build 2612111 (2026-12-14)

No template page (Trending, Yearly Recap, Cinematic incl. Micro Cinema, Transitions, Daily, Sports rows), Use picker or
preview page shows a 「View photo tips」 chip; the ? icon opens 「What is AI short video」 help. Photo tips bugs from 16.9
(Cinematic Reel KF-007; MUI P0399, P0400) cannot be reached on 17.0.

## KP-260 AI Anime Video's tips page is free to reach from the editor
- kind: howto · platform: android · use: run · tags: ai-anime-video, tips, mui, editor
- source: TR261211-0046 verify S5, A53 (inbox I-220) · verified: 17.0.0 build 2612111 (2026-12-14)

Select a video clip › Effects › AI Anime Video shows the tips page (`tv_recommendation`, `tv_avoid`, `tv_continue`;
strings `ai_video_anime_recommendation` / `ai_video_anime_avoid`) with no charge; AI Magic › AI Anime Video › Try it
goes straight to the credit page (Generate for 40), no tips. `device-android.ts locale <TAG>` redraws the tips page in
place.

## KP-266 Memory Quest orders the picks by content, not by pick order
- kind: fact · platform: android · use: analysis, run · tags: reel-creator, generation, order, photos, test-data · authority: observed
- source: Reel Creator AI Transition Android run 2026-12-15-recheck-tc058 TC-058, reels A and B (SM-A5560, Stage; inbox I-241) · verified: 17.0.0 build 2612101 (2026-12-15)

Two Memory Quest reels of the same ten ordinary photos, picked in opposite orders, showed all ten in nearly the same
order of appearance (only two neighbours swapped): the AI orders by content, and neither the first nor the last pick is
dropped. Some picks also appear on the title card; the final grid has ten tiles. Judge 「uses all picks」 by matching
each pick to a frame, never by position (an image it leaves out: KP-267).

## KP-267 Memory Quest leaves a colour-bar test image out of the reel
- kind: quirk · platform: android · use: analysis, run, ebug · tags: reel-creator, generation, photos, test-data, fixtures
- source: Reel Creator AI Transition Android run 2026-12-15-recheck-tc058 TC-058, reel C; Reel Creator AI Transition Android run 2026-12-14-r4-full TC-058 (inbox I-244; filed as DRA262612P0212 on 2026-12-15 (ISS-RCATRE1-01)) · verified: 17.0.0 build 2612101 (2026-12-15)

The synthetic colour-bar image `rc-opus/rc-photo-21.jpg` (1080 × 1920) uploads and is charged with the other nine picks
but never appears in a ten-photo Memory Quest reel: as pick 10 (R4) and as pick 5 (RE1) other picks were shown twice
and the final grid had nine tiles, while ten ordinary photos were all used (KP-266). Logcat says nothing about it. A
row that checks 「uses all picks」 says which kind of image it picked; keep the colour bars out unless the row is about
them.

## KP-268 A failed Reel Creator upload: 「Processing…」 for minutes, then 「Retry」, nothing charged
- kind: fact · platform: android · use: run, ebug · tags: reel-creator, upload, retry, recent-task, network, credits
- source: Reel Creator AI Transition Android run 2026-12-15-recheck-tc058 O-1, O-2 (SM-A5560 on 17F_QA_Wifi_5G; inbox I-242); Reel Creator AI Transition Android run 2026-12-16-r8-full O-3 (transient Retry only) · verified: 17.0.0 build 2612101 (2026-12-16)

When a Photos & Videos task's upload fails, the task cache (KP-254) reads `resultStatus` UploadFail with
`uploadedMediaIds` empty and no `consumeTaskId`: nothing is charged. The card stayed on 「Processing…」 with an empty bar
about 16 min before turning to 「Retry」 (a retried upload failed after ~3 min); the next 「Retry」 of the same card
uploaded all ten photos in ~20 s and charged once. Logcat is silent (KP-125) and ping was 3/3, so it was read as the
network (KP-105): retry before filing, and do not wait on such a card as on a generation. The offline status-query
「Retry」 is KP-255; the passing flash during uploads (Opus KF-020, DRA262612P0093) came 187 s after Generate, at the
end of a ten-photo upload, and went back to 「Processing…」 by itself within ~16 s.
On Memory Quest, a brief 「Retry」 with Waiting and all ten uploads recorded cleared by itself within 13 s (KP-100).


## KP-271 Reel Creator's template list can be read on the phone
- kind: howto · platform: android · use: analysis, run, ebug · tags: reel-creator, cms, templates, test-data, stage
- source: Reel Creator Opus Android run 2026-12-16-r4-full O-8, O-18, TC-052 · verified: 17.0.0 build 2612151 (2026-12-16)

`/sdcard/Android/data/<pkg>/files/CinematicReelCreator/reel_creator_template_cache.list` (JSON, adb-readable) is the
template list as the CMS sent it: per template `can_select_language`, `photo_quantity_minimum` / `maximum`,
`aspect_ratio_toServer` and category, plus `publishDate`. Look there first for a template with a setting a row needs.
Stage, 2026-12-16: 32 templates; the 20 Photos & Videos ones (ApiSource CreativeReel) all have Language, 10 / 40 files and
no aspect-ratio key; the photo templates are fixed at 9:16.

## KP-272 Photos & Videos tasks show no time left and an empty bar: proposed Won't Fix
- kind: decision · platform: android · use: analysis, run, ebug · tags: reel-creator, recent-task, progress, processing, wont-fix
- source: DRA262612P0189, QA Propose Wont Fix, PM agreed at the bug review of 2026-12-15 (read 2026-12-16); Reel Creator Opus Android run 2026-12-16-r4-full O-9, TC-055 · verified: 17.0.0 build 2612151 (2026-12-16)

The AgentArk server gives no progress or estimate for these tasks, so the Recent Task card shows 「Processing…」 with an
empty bar and no 「N minutes left…」 until 「View」 (KP-125). Not a new eBug; photo-template tasks do show both.

## KP-273 The result page hides a share target whose app is not installed
- kind: decision · platform: android · use: analysis, run, ebug · tags: reel-creator, result-page, share, tiktok, instagram
- source: RD resolve note on DRA262612P0097 (by design, said of Instagram; read 2026-12-16); Reel Creator Opus Android run 2026-12-16-r4-full TC-077, TC-081; run 2026-12-10-r3-full (A55, TikTok shown) · verified: 17.0.0 build 2612151 (2026-12-16)

On Reel Creator's result page 「Share to」 leaves out an app that is not on the phone, by design: no store page opens. The A53
without TikTok reads Shorts, YouTube, IG Reels, Instagram, Facebook, More; the A55 in R3 had TikTok. RD's note names
Instagram only; TikTok behaving the same is what the runs saw. Install the app before judging a missing target.

## KP-283 Models offered on Android (2612161)
- kind: fact · platform: android · use: analysis, run · tags: models, tier, image-to-video, text-to-video, video-edit-by-chat
- source: AIGC Watermark Android run 2026-12-18-r6-full O-3, O-6, O-9, O-10, TC-092, TC-101, TC-228 (inbox I-342, I-350, I-358) · verified: 17.0.0 build 2612161 (2026-12-18)

Image to Video (13): Kling 4.0 (default), Kling O3, Pixverse V6, HappyWan, HappyWan Prime, Wan 3.0, Gemini Omni Flash
1.2, Happy Horse 1.1, Seedance 2.5, Seedance 2.0, Veo 3.1, Vidu Q2, Wan 2.7. Text to Video (11): Kling 4.0 (default),
HappyWan, HappyWan Prime, Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1,
Kling O3. HappyWan and HappyWan Prime are new since 2611301; no Flux or Hailuo anywhere, and Text to Video has no Vidu or
Pixverse. Video Edit by Chat still offers Gemini Omni Flash 1.1. In Text to Video HappyWan Prime could not be picked (the
sheet closed on HappyWan; O-10, a candidate finding). The picker sheet keeps its scroll position between opens; Veo 3.1
fills a 9:16 frame with black bars from a 3:4 photo. Server-set: reread each build. Prices: KP-284.

## KP-285 A Video Edit by Chat result opened from its own task list can lack Save
- kind: quirk · platform: android · use: run, ebug · tags: video-edit-by-chat, results, save, task-list · authority: observed
- source: AIGC Watermark Android run 2026-12-18-r6-full O-4, TC-114 (inbox I-347) · verified: 17.0.0 build 2612161 (2026-12-18)

The Kling O3 task 「Video Edit by Chat - 2」 (landscape 1660 × 1244 result), opened with 「View」 from the tool's own
Recent tasks right after it finished, showed only a full-width 「Full Editor」 and Regenerate, twice; the same task from
AI Magic › My Artwork › Video Edit by Chat showed 「Full Editor」 + 「Save」, as did a portrait Gemini task from the task
list. Whether landscape results or the first open drops Save is not settled; open the result from My Artwork to reach
Save, and keep the difference as a finding until RD answers.

## KP-286 Text to Image models and settings on 2612161
- kind: fact · platform: android · use: analysis, run · tags: text-to-image, models, price, aspect-ratio, prompt
- source: AIGC Watermark Android run 2026-12-18-r6-full O-11, TC-264 (inbox I-359) · verified: 17.0.0 build 2612161 (2026-12-18)

8 models, the same from Launcher › AI Magic tab and Editor › Global › AI Magic (prompt limit, 1K price): GPT-Image-2.6
Sunburst and Flare 32000 ◆3, Kling Image 4.0 21000 ◆5, Seedream 5.5 300 ◆2, GPT-Image-2.5 Sunburst and Flare 32000 ◆3,
GPT-Image-2 8000 ◆3, Nano Banana 2 (Gemini 3.1) 2500 ◆3. Kling Image 4.0 and Seedream 5.5 are new since 2611301 (6
models, KP-169). Settings: Aspect Ratio 9:16 / 16:9 / 1:1 / 4:3 / 3:4 (three on 2611301), 1K / 2K, 2K doubling the price
(3:4 · 2K ◆6). Server-set: reread each build. Reaching it: KP-253.
Each entry keeps the last model picked (2612161: the editor opened on GPT-Image-2, the Launcher on GPT-Image-2.6
Sunburst; after Sunburst was picked in the editor, later editor opens showed it): read the model before judging a price.
The list is an in-page dropdown scrolled to the selected model; a full-height `scrollto` sweep closes it, so pick by
name inside it (AIGC Watermark Android run 2026-12-18-r7-full O-18, TC-262, inbox I-373).

## KP-287 Where Back goes from a banner's result page (17.0.0)
- kind: quirk · platform: android · use: run · tags: ai-task, banner, navigation
- source: AIGC Watermark Android run 2026-12-18-r6-full O-15, TC-373 (inbox I-366); KP-115 (2611251) and AIGC Watermark Android run 2026-12-01-r5-full O-30 · verified: 17.0.0 build 2612161 (2026-12-18)

In the editor: banner 「View」 › result › system Back opens the tool's task list, and the next Back goes to Launcher Home,
not back to the editor (2612161; once already on 2611301 after a Save). The project is intact: reopen it from the Project
tab. On 2611251 the second Back returned to the editor (KP-115). Elsewhere: View › result › ‹ opens the tool's Recent tasks
with only a Home icon at top left; it and system Back go to Launcher Home. A tap in the top ~500 px while a banner shows
lands on View: close banners (`tv_close`) before tapping top-bar controls. Whether the editor should be kept is not in
any spec.

## KP-288 An Image to Video task can hang at 「1 minute left…」, then fail and refund
- kind: quirk · platform: android · use: run, ebug · tags: image-to-video, failure, refund, server, polling, banner, logs · authority: observed
- source: AIGC Watermark Android run 2026-12-18-r6-full O-16, TC-372 (inbox I-367); AIGC Watermark Android run 2026-12-18-r7-full O-10, TC-187 (inbox I-371) · verified: 17.0.0 build 2612161 (2026-12-19)

On Stage a Pixverse V6 task stayed 「Processing… 1 minute left…」 (bar at 95) about 45 min while every poll answered
`applyEffect status: Applying 0`, then failed (`status: Error`, 「External Error」 4000 / 「general error」 4001) and its 20
came back (「Generation failed, credits returned +20」); no banner or push came for the failure. Kling O3 tasks started
meanwhile finished in ~2 min. The app's own polling (ImageToVideoRepository applyEffect) stops when its pages are left,
yet completion banners and pushes still arrive from the server (FcmInstanceIDService 「Good news!」,
`pdr://click_image_to_video?oid=…`). Do not wait on such a card as on a slow generation; it is server-side.
Seen again 2026-12-19 (2612161): a Pixverse V6 task at 95 for 25 min, then failed and refunded +20 (no banner), and a
Kling O3 task beside it also sat at 95 and finished only after ~17 min: a slow Stage queue can hold any model.

## KP-289 Reel Creator's template preview would not swipe to the next template on the A55
- kind: quirk · platform: android · use: run · tags: reel-creator, swipe, gestures, samsung, templates · authority: observed
- source: AIGC Watermark Android run 2026-12-18-r6-full R6-j, TC-196 / TC-198 / TC-204 / TC-210 (inbox I-357) · verified: 17.0.0 build 2612161 (2026-12-18)
- status: disputed: KP-187 (verified 2612101) switches templates with a long vertical swipe y=1900 → 400; on 2612161 horizontal and vertical swipes (fingerdrag, Appium drag) did not move pager_templates. A build change or a swipe too short is not settled

On 2612161 the Reel Creator template preview (`pager_templates`), opened from an editor entry, showed one template and no
swipe moved it to the next, so each template was opened from its Reel Creator Home card. Do that until settled. Cinematic
prices read that way: KP-189.

## KP-290 AI Art's Import a Photo on 17.0.0
- kind: fact · platform: android · use: run · tags: ai-art, add-media, tips, styles, camera
- source: AIGC Watermark Android run 2026-12-18-r6-full R6-k, TC-235 / TC-241 (inbox I-361) · verified: 17.0.0 build 2612161 (2026-12-18)

AI Art's 「Import a Photo」 first shows a photo-tips sheet with 「Continue」, then Add Media; Add Media's top-right camera
icon opens the phone's Camera app. Its style row holds 120+ styles. Result pages: KP-122.

## KP-293 iOS Image to Video's task-done banner shows only on the Launcher
- kind: quirk · platform: ios · use: run · tags: image-to-video, banner, automation, photos
- source: TR261215-0042 verify 2026-12-16, 11 Vidu Q3 generations (inbox I-311) · verified: 16.9.0 build 190146 (2026-12-16)
- status: superseded by KP-303

「Good news! Your Image to Video task has been completed. Tap here to view your results.」 (Close / View) shows on the
Launcher about 45 s after a Vidu Q3 Generate, not while the user is in the editor or on the task list. It is not in the
accessibility tree: tap View by coordinates within ~1 s (365,208 pt on the iPhone 16 Plus); it opens the downloaded
result at once. No Image to Video result is written to Photos without Save.

## KP-303 iOS Image to Video's task-done banner: Launcher, and the editor on return
- kind: quirk · platform: ios · use: run · tags: image-to-video, banner, automation, photos
- source: KP-293 (TR261215-0042 verify 2026-12-16, 190146); AIGC Watermark iOS run 2026-12-18-r4-full O-20, TC-331 – TC-333, Custom 55 – 59 (inbox I-385) · verified: 16.9.0 build 190163 (2026-12-21)

「Good news! Your Image to Video task has been completed. Tap here to view your results.」 (Close / View) shows on the
Launcher about 45 s after a Vidu Q3 Generate (190146), and in the editor (started from Global › AI Magic) only when
the editor comes back after the task ended elsewhere, about 2–4 s after ‹ ‹ from the task list, then closes by
itself (190163). It never showed while the editor stayed open or on the task list. It is not in the accessibility
tree: tap View by coordinates within ~1 s (365,208 pt on the iPhone 16 Plus); `device.ts tap` after a screenshot (2 s,
4 s) and a tap burst from ~1 s missed it in the editor. No result is written to Photos without Save. Supersedes KP-293.

