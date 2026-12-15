# AI task completion (shared by every AI tool)

## KP-055 Completion banner in the editor
- kind: fact · platform: ios · use: analysis, run · tags: ai-task, banner
- source: exploration KB ai-task-completion-banner.md (short blind run 2026-09-08, Developer Server; Video Upscaler and Super Slow Motion); AIGC Watermark iOS run 2026-12-09-r2-full O-25 (AI Anime Video banner; not reliable from the editor, KP-211) · verified: 16.8.6 build 190051 (2026-12-09)

When a background AI task ends, the editor shows 「Good news! Your <Task> task has been completed. Tap here to view your
results.」 with 「Close」 and 「View」, over the top of the preview. Banners queue: dealing with one shows the next
finished task. Close was not tested.
On 16.8.6 it does not show for every editor-started task (KP-211).

## KP-056 Task list states
- kind: rule · platform: ios · use: analysis, run · tags: ai-task, task-list, download · authority: observed
- source: exploration KB ai-task-completion-banner.md (short blind run 2026-09-08, Developer Server; Video Upscaler and Super Slow Motion)

In a tool's task list a finished item still downloading shows a placeholder, 「Downloading.」 and a progress bar and
no 「View」; once downloaded it shows its thumbnail and 「View」 (CineStory F15/F16). The list settles by itself.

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
- source: AIGC Watermark Android run 2026-11-17-r1-full O-13, O-18; corrected by AIGC Watermark Android run 2026-11-23-r2-changed O-5; corrected by AIGC Watermark Android run 2026-11-23-r3-full O-1, O-4; AIGC Watermark Android run 2026-11-26-r4-changed O-2, O-5; AIGC Watermark Android run 2026-11-26-e1-entries O-8 (inbox I-014); AIGC Watermark Android run 2026-12-01-r5-full O-17 (inbox I-046) · verified: 16.9.0 build 2611301 (2026-12-02)

Video Edit by Chat, AI Anime Video and Talking Avatar write the result to the gallery when the task finishes, with no
「Save」 tap and before the result is opened (2611193; R2 read Talking Avatar as writing at first open, R3 O-4 saw it
write at finish with the result unopened; on 2611251 one AI Anime Video copy from a PIP clip was written
20 min late, when the app returned to the Launcher). On 2611301 an editor-started AI Anime Video task wrote its copy only when
the result was opened from the task list, ~5 min after finish (KF-006). Text to Image's 「Add to Timeline」 also writes a gallery copy, which a later
「Save」 reuses (KP-080). Character Motion Swap, Cinematic Reel Creator and Text to Video do not, nor does Image to
Video's 「Full Editor」 from a never-saved result. Whether this is
intended is not in any spec.

## KP-080 What a second Save does
- kind: fact · platform: android · use: analysis, run · tags: save, gallery, files
- source: AIGC Watermark Android run 2026-11-17-r1-full O-6, O-10, O-18; AIGC Watermark Android run 2026-11-26-e1-entries O-18 (inbox I-023); corrected by AIGC Watermark Android run 2026-12-01-r5-full O-2, O-13, O-31 (inbox I-044, I-052) · verified: 16.9.0 build 2611301 (2026-12-02)

On 2611301 every Save writes a new file: Text to Image (`1_<task id>_<save ms>`; up to 2611251 a second Save wrote
nothing, DRA262611P0216/P0217), AI Art, Image to Video and Text to Video, whose button then reads 「Save Successful!」,
disabled: reopen the result from the task list to save again. In Image to Video names the number after the date counts
saves. Share targets on an Image to Video result (YouTube, TikTok, Facebook, More) reuse one new file written at the
first share, and write none right after a Save (2611251: one file per target); YouTube / Facebook first warn
「Before sharing to … music copyright」 although no music was chosen.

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

Image to Video and Text to Video open on 「Kling 4.0」 each time (also after 「Create another one」). On 2611161 Video
Edit by Chat reset to 「Seedance 2.5」 after a source video was picked; on 2611193 a model picked before the source
stays selected. Still read the model back right before Generate.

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
- source: AIGC Watermark Android run 2026-11-23-r2-changed O-6; Reel Creator Opus Android run 2026-12-09-r2-full TC-078, O-6 (Reel Creator; inbox I-136); Reel Creator Opus Android run 2026-12-10-r3-full TC-078; Reel Creator AI Transition Android run 2026-12-11-r2-full TC-073 (inbox I-191) · verified: 17.0.0 build 2612101 (2026-12-11)

Cinematic Reel Creator's Quick actions 「Save」 writes to Movies/cyberlink/PowerDirector/Video Enhance/ with an
「ImageToVideo - <date> - N - <ms>.mp4」 name, not a Cinematic Reel folder, and (17.0.0, Reel Creator) the toast 「Saved to Gallery」 shows.
The share sheets and the editor clip carry the same name. Find the file by time, or with a content query on external
video media, newest date_added. Reel Creator results: One-Take Shot 1080 × 1920 (8.04 s, no audio track), Selfie Shake and Snap &
Sway 720 × 1280.
On 2612101 a 「Photos & Videos」 result (Memory Quest) saves as 「ReelCreator_<oid> - <ms>.mp4」 in the same folder.

## KP-100 Source video uploads take minutes
- kind: quirk · platform: android · use: run · tags: upload, ai-task, timing
- source: AIGC Watermark Android run 2026-11-23-r2-changed O-7, O-10; AIGC Watermark Android run 2026-11-23-r3-full O-6 · verified: 16.9.0 build 2611193 (2026-11-23)

Tools that upload a source video (AI Anime Video, Character Motion Swap, Video Edit by Chat, Cinematic Reel) show
「100% Uploading / Please keep the app open」 for 4–8 min with a 10–13 s clip and about 1.5 min with a 5 s clip on the
SM-A5360's Wi-Fi. A Cinematic Reel task can then sit on 「Retry」 in the task list; Retry re-uploads and may fail with a
refund (KP-007). Plan waits and keep the app in front.
AI Storytelling's upload may log `SocketTimeoutException` while showing 「Media Uploading... 8%」 and then go on by
itself: not an error unless the screen shows one.
On 17.0.0 a new Reel Creator card shows 「Retry」 for ~5 s during a photo upload before 「Processing…」 (KF-020).

## KP-102 AI Art 「Try with example」 can fail with 「Session timeout」
- kind: quirk · platform: android · use: run · tags: ai-art, failure, refund, server
- source: AIGC Watermark Android run 2026-11-23-r3-full O-2 · verified: 16.9.0 build 2611193 (2026-11-23)

On Stage, AI Art 「Baby Face」 with 「Try with example」 failed twice (the second the banner's retry) with a grey tile and
「Session timeout. Try again to proceed.」, though upload, apply and polling returned 200. The 6 credits came back about
20 s later (KP-007). Reuse an earlier AI Art result from My Artwork rather than retrying.

## KP-103 My Artwork tiles can stay 「Processing...」 after the task finished
- kind: quirk · platform: android · use: run, ebug · tags: my-artwork, task-list, results
- source: AIGC Watermark Android run 2026-11-23-r3-full O-5; Reel Creator Opus Android run 2026-12-09-r2-full O-8, TC-075 (Reel Creator row) · verified: 17.0.0 build 2612041 (2026-12-10)

Cinematic Reel Creator and Talking Avatar tiles in My Artwork kept reading 「Processing...」 well after their task lists
showed 「View」. Each updated only after its tool's task list was opened once and My Artwork reopened.


## KP-114 Completion banners and notifications on Android
- kind: fact · platform: android · use: analysis, run · tags: ai-task, banner, notification, logs
- source: Recent Task Model Info Android run 2026-11-26-r1-full O-4, O-5, O-19 (inbox I-025, I-030); AIGC Watermark Android run 2026-11-26-e1-entries O-2, O-16 (inbox I-008, I-011); Cinematic Reel Recommendation Android run 2026-11-26-e1-entries O-2 (inbox I-006); Reel Creator Opus Android run 2026-12-09-r2-full TC-074 – TC-076 (「Your Reel Creator task」) · verified: 17.0.0 build 2612041 (2026-12-10)

Each finished task raises its own 「Good news! Your <tool> task has been completed. Tap here to view your results.」
banner (Close / View) over any screen, editor and Launcher included, queued one per task; a system notification comes
with it (not always: none for one Cinematic Reel task). Image to Video holds its banner while its own pages are open.
Each finish logs FcmInstanceIDService 「key = Msg, value = Good news!…」 with `pdr://click_<tool>?oid=…`, usable to time
it; the notification's tap deep-links to the result and drops the page stack. `DownloadUriTask … URI is not absolute`
at a finish has no visible effect. Android counterpart of KP-055.

## KP-115 Where Back goes from a banner's result page
- kind: quirk · platform: android · use: run · tags: ai-task, banner, navigation
- source: AIGC Watermark Android run 2026-11-26-e1-entries O-16 (inbox I-023); Recent Task Model Info Android run 2026-11-26-r1-full O-20 (inbox I-030); contradicted once by AIGC Watermark Android run 2026-12-01-r5-full O-30 (inbox I-052) · verified: 16.9.0 build 2611251 (2026-11-26)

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
- source: AIGC Watermark Android run 2026-11-26-e1-entries O-5 (inbox I-012); Recent Task Model Info Android run 2026-11-26-r1-full O-1 · verified: 16.9.0 build 2611251 (2026-11-26)

A Text to Video Kling O3 task failed within 5 s of Generate (logcat `applyEffect status: Error null` after 200s): its
card shows a placeholder (sad planet) and 「View Details」 → 「An Error Has Occurred / Your credits have been refunded.
Please try again later, or adjust your prompt and try again.」; `totalRemain` never moved. The same prompt worked
minutes later: retry once before filing; an unchanged balance is not a missing refund (KP-007).

## KP-121 Generation times on Stage
- kind: fact · platform: android · use: run · tags: ai-task, timing, image-to-video, text-to-video, cinematic-reel
- source: Recent Task Model Info Android run 2026-11-26-r1-full O-17 (inbox I-024, I-027, I-030); AIGC Watermark Android run 2026-11-26-e1-entries O-16; Cinematic Reel Recommendation Android run 2026-11-26-e1-entries (inbox I-006); Cinematic Reel Recommendation Android design pass 2026-11-30, SM-A5360 (inbox I-038); AIGC Watermark Android run 2026-12-01-r5-full O-14, O-18, O-21; Reel Creator AI Transition Android run 2026-12-04-r1-full R1-d TC-088, TC-091 (inbox I-063) · verified: 17.0.0 build 2612041 (2026-12-07)

Image to Video Vidu Q2 45–75 s, Kling O3 about 1.5 min; Text to Video Wan 2.7 95–105 s (once 5 min); twenty I2V / T2V
generations all finished within about 10 min. A Cinematic Reel Micro Cinema reel (48 credits) takes 5–7 min, once about 12 min (2026-11-30). While a card reads
「Processing…」 its 「View」 does nothing. On 2611301 (17F-QAAPP-2.4G): reels 4–6 min, Text to Video Kling O3 ~1.5 min, Video Edit by Chat PixVerse V6 ~2 min.
On 2612041 a Transitions Travel Recap reel (◆90) takes about 3.5–5 min.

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
- source: Cinematic Reel Recommendation Android run 2026-11-26-e1-entries O-1 (inbox I-005, I-006); AIGC Watermark Android run 2026-11-26-e1-entries (inbox I-011); AIGC Watermark Android run 2026-12-01-r5-full O-21 (inbox I-048); Reel Creator Opus Android run 2026-12-04-r1-full (entries, inbox I-061); Reel Creator Opus Android run 2026-12-09-r2-full R2-d (「Selfie Shake 01」 …); Reel Creator Opus Android run 2026-12-10-r3-full R3-d; Reel Creator AI Transition Android run 2026-12-11-r2-full O-5, TC-062, TC-068, TC-084 – TC-094 (inbox I-191; corrected: Photos & Videos tasks have no counter or countdown) · verified: 17.0.0 build 2612101 (2026-12-11)

Photo-template tasks (Cinematic, Transitions) are named by template and a counter (「Micro Cinema 01」, 「Travel Recap
02」…), not by date, and show 「Processing…」 「N minutes left…」 with a moving bar. On 2612101 a 「Photos & Videos」 task is
named by the template alone (「Memory Quest」), shows no 「N minutes left…」 and a bar at 0.0 until 「View」, and the app
logs no create-session, upload or apply line for it (only the FCM push and DownloadUriTask). Generate switches to the
task list; system Back on 「Analyzing & Generating」 returns to the preview while the task runs on. On 16.9 any editor
entry opens the template carousel as from the Launcher (17.0.0: the Reel Creator Home, KP-185) and never brings in the
selected photo (expected, KP-171).

## KP-126 Talking Avatar's entries and voice check
- kind: fact · platform: android · use: analysis, run · tags: talking-avatar, entry-point, audio, fixtures
- source: AIGC Watermark Android run 2026-11-26-e1-entries TC-250–TC-253, O-9 (inbox I-013); AIGC Watermark Android run 2026-12-01-r5-full O-12, O-23 (inbox I-049) · verified: 16.9.0 build 2611301 (2026-12-02)

From an audio clip's toolbar it takes that clip as the voice (Step 2 「Edit the Voice and Format」, no By Text / By
Voice switch). A near-silent voice is refused at Generate with 「Please use speech or spoken audio, not music or singing
files.」, no charge; /sdcard/Music/Recorded_Voices/VoiceOver_20220214_180613.wav (8 s) passes. No Launcher › AI Magic
tile: the other entry is Editor › AI Magic. Its task list once read 「No Generated Videos」 though older tasks existed. From Global › AI Magic it starts from 4 preset avatars and an empty script (By Text / By Voice); a custom avatar (+)
first needs an over-18 / photo-rights declaration ticked. 「Generate for ◆ 10」 stayed disabled after typing until the
keyboard's 「Next」 was tapped (`hidekb` alone did not, SM-A5560).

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

## KP-172 AI Anime Video charges at Generate, before the trim page
- kind: fact · platform: android · use: analysis, run, ebug · tags: ai-anime-video, credits, refund, editor
- source: AIGC Watermark Android run 2026-12-01-r5-full O-22, logcat getCreditHistory (inbox I-049; ledger read at the wrap-up 2026-12-02) · verified: 16.9.0 build 2611301 (2026-12-02)

「Generate for ~N」 takes the credits (`create session`) before the trim page; its ‹ asks 「Leave This Page? … Credits
already used won't be refunded if you leave now.」, and Leave leaves a 「<style> · Retry」 task. Yet the abandoned 40 came
back ~3 h later (KP-174). From a clip's Effects the tool shows its tips page at every open, skips the picker and trims
the selected clip (max 10 s); results go to the task list, My Artwork and the gallery, not the timeline.

## KP-175 AI Storytelling can fail on its own polling, unrefunded
- kind: risk · platform: android · use: analysis, run, ebug · tags: ai-storytelling, credits, refund, logs
- source: AIGC Watermark Android run 2026-12-01-r5-full O-9 (2 of 2 stories); ledger read at the wrap-up 2026-12-02 · verified: 16.9.0 build 2611301 (2026-12-02)

The app polls the story's status every 0.5 s; the server answered HTTP 429 `TooManyRequests` and the app logged
`StoryTellingRepository: executeMyCreationWorkflow: polling failed`, though FCM said the story was almost ready. The card
offers only 「View Details」 › 「Need Help?」 and Delete, and the 25 credits were never returned (a candidate eBug).

## KP-191 Reel Creator's home icon leaves for the Launcher
- kind: fact · platform: android · use: analysis, run · tags: reel-creator, recent-task, navigation, home · authority: observed
- source: Reel Creator Opus Android run 2026-12-07-recheck-questions O-2 (beside TC-073); Reel Creator AI Transition Android run 2026-12-04-r1-full TC-068 (same result); Reel Creator Opus Android run 2026-12-09-r2-full TC-073 (inbox I-133); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-068, TC-076, TC-078 · verified: 17.0.0 build 2612101 (2026-12-11)

The home icon on Reel Creator's Recent Task page opens the PowerDirector Launcher Home, not the Reel Creator Home, and
the files picked on the preview page are dropped (as the other tools' task lists do, KP-115). Recent Task opened from AI
Magic › My Artwork has no home icon; it shows when opened by 「Generate」 or the Reel Creator Home's `iv_history`. The
result page has a second home icon (`iv_home`), not yet tapped.

## KP-200 Finished results are written to Photos by themselves on iOS
- kind: fact · platform: ios · use: analysis, run, ebug · tags: save, gallery, results, photos
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-5, O-8, O-12, O-15, O-21, O-23, O-29, O-31, O-34 (inbox I-076, I-085, I-099, I-124) · verified: 16.8.6 build 190051 (2026-12-10)

2–7 s after a task's `cl_myedit … downloadFile` line the result appears in the camera roll with no Save tap: Video
Edit by Chat, Video Object Removal, Character Motion Swap, Cinematic Reel Creator, Talking Avatar, AI Anime Video and
Text to Video every time, Image to Video only sometimes (1 of 6 in R2-c, 0 of 2 in R2-i, 1 in R2-m). Once (TC-195) a
Cinematic Reel wrote nothing while its own task list stayed in front. Not AI Storytelling, songs, Text to Speech, Voice
Changer or AI Style Transfer. The copy follows the switch at that moment. No iOS spec states it; count camera-roll files
before and after each generation to keep them apart from Save taps.

## KP-202 Result pages and their save controls on iOS 16.8.6
- kind: fact · platform: ios · use: analysis · tags: ai-task, result, save
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-1, O-2, O-10, O-12 (inbox I-071, I-073, I-080, I-084) · verified: 16.8.6 build 190051 (2026-12-10)

Video results (Image / Text to Video, Video Edit by Chat…) show Share Video, 「Full Editor」, 「Save」
(`genVideoProduceAndShare.UIButton.save`, then 「Save Successful!」; another tap writes nothing until the page is
reopened) and Description. Text to Image / AI Art save with a download icon (toast 「Saved to Photos」); Text to Image
opened from My Artwork has 「Add to Timeline」 instead of 「Generate ◆3」 and no Full Editor. Video Object Removal:
「Save Result」 / 「Add to Timeline」; Cinematic Reel: Quick actions 「Save」 / 「Full Edit」; result ⌂ goes to Launcher Home.

## KP-203 Share Video targets on an iOS result page
- kind: fact · platform: ios · use: analysis · tags: share, result, youtube
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-33, TC-326 – TC-329 (inbox I-160, I-072) · verified: 16.8.6 build 190051 (2026-12-10)

YouTube shows 「Before sharing to YouTube」 (OK), saves the result to Photos (labelled when Off; 「Save Successful!」),
then iOS asks to use google.com to sign in and 「Please Log In」. FB Reels shows 「Before sharing to Facebook」 and TikTok
goes straight on; either opens the App Store when its app is missing. IG Reels / Instagram ask to open Instagram (on the
QA iPhone Instagram is installed but not signed in). The play button opens a full-screen player; its back shows on a tap.

## KP-204 Image to Video on iOS 16.8.6
- kind: fact · platform: ios · use: analysis · tags: image-to-video, models, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-5, O-6, O-18, O-22, R2-c (inbox I-073, I-100, I-102) · verified: 16.8.6 build 190051 (2026-12-10)

Fifteen models (`i2vModelSheet.UIView.row.Model_<id>`): Kling O3 (default, 25), Pixverse V6 (20), Wan 3.0, Gemini Omni
Flash 1.1 (25), Happy Horse 1.1, Seedance 2.5, Seedance 2.0 (40), Kling 3.0, Kling 2.6, Kling 2.5 Turbo, Kling O1 (20),
Veo 3.1 (32 at Standard 4 s), Vidu Q3, Vidu Q2 (15), Wan 2.7 (40); no Flux or Hailuo. Sizes vary by model (Veo /
Seedance 720×1280, Kling O1 / Vidu 716×1284, Pixverse 1072×1920). From the editor the page keeps the last-used model; the
Launcher 「Create with Veo3.1」 card opened it on Gemini Omni Flash 1.1; AI Art's result icon opens it on Kling O3. Gemini
Omni Flash may refuse a photo (「Try Different Content」, refunded).

## KP-205 Text to Video on iOS 16.8.6
- kind: fact · platform: ios · use: analysis · tags: text-to-video, models, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-13, O-25, R2-e, R2-j (inbox I-083, I-084, I-126) · verified: 16.8.6 build 190051 (2026-12-09)

Eight models: Wan 3.0 (default), Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1, Kling
O3. Settings (Aspect Ratio, Duration, Mode or Resolution, Generate Sound by AI) open from
`ttvSettingsBar.UIControl.container`; Wan 3.0 greys out Sound Off. Prices: Wan 3.0 5 s 720p 25 / 1080p 50, 10 s 100,
15 s 150; Veo 3.1 4 s Fast 36; Kling O3 5 s 1080p 30; Seedance 2.0 5 s Fast 720p 40; Gemini Omni Flash 25; Happy Horse
1.1 40. Generate goes straight to the task list (Custom N, minutes left); 「Create another one」 resets to Wan 3.0.

## KP-206 Video Edit by Chat on iOS 16.8.6
- kind: fact · platform: ios · use: analysis, ebug · tags: video-edit-by-chat, models, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-11, O-19, O-35, TC-159 – TC-161 (inbox I-078, I-097, I-098, I-162) · verified: 16.8.6 build 190051 (2026-12-10)

Models Happy Horse (1080p only), Kling O3 (1080p, 7 credits/s) and PixVerse V6 (720p, 4/s). Happy Horse is billed 18/s
(a 0:06 clip: 「Generate Video ◆ 108」, 108 charged) under its line 「Charge 8 credits per second」, on the Launcher and
editor entries alike. The clip's length is rounded up to whole seconds (7.08 s → 0:08) and priced by that.

## KP-207 Cinematic Reel Creator and Character Motion Swap vendors on iOS
- kind: fact · platform: ios · use: analysis · tags: cinematic-reel, motion-swap, models, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-11 (cl_myedit apply vendor / style_id; inbox I-077, I-078) · verified: 16.8.6 build 190051 (2026-12-09)

Cinematic Reel Creator has no model picker; the template sets it: Handheld Camera, Micro Cinema (Style_003_Ethereal),
One-Take Shot, Time Lapse = Kling kling-v3-omni (48 credits), Fast Cut = Alibaba happyhorse-1.0-i2v (72); no BytePlus
template on the Developer Server (2026-12-09). Character Motion Swap: Wan 2.2 Animate (3/s, vendor CL) and Kling Motion
Control (6/s, kling-v3).

## KP-208 Text to Image and AI Art on iOS 16.8.6
- kind: fact · platform: ios · use: analysis · tags: text-to-image, ai-art, models, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-2, O-3, O-18, O-29 (inbox I-070, I-071, I-100, I-140) · verified: 16.8.6 build 190051 (2026-12-10)

Text to Image: GPT-Image-2.5 Sunburst (default), GPT-Image-2.5 Flare, GPT-Image-2; 1K 3 credits, 2K 6; 1K saves
800×1424 (9:16), 1424×800 (16:9), 1024×1024. Its result page has an 「Image to Video」 button, no 「You might also
like」. AI Art styles are Gemini (6 credits, some such as Figure and Heart Shadow 2), saves 768×1376; the first run asks
an 「AI Processing Notice」 (I Agree). A provider failure shows 「Refund Completed」 (ledger +6).

## KP-209 AI Anime Video on iOS 16.8.6
- kind: fact · platform: ios · use: analysis, ebug · tags: ai-anime-video, credits, refund, editor
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-15, O-24, O-25, O-26, TC-217 – TC-226 (inbox I-093, I-121, I-137) · verified: 16.8.6 build 190051 (2026-12-10)

「Generate for ◆ 40」 (10 s tier, Vivid) takes the credits before the trim page; a task takes about 13 min. Backing out
of the trim page leaves an 「Error」 task whose 「Retry」 does nothing, an 「Unfinished Task」 dialog (Later / Continue) on
every later entry, and a refund 「Generation failed, credits returned +40」 about 3 h later with no notice. Its ‹ goes
back to the tips sheet before the editor; Terms of Use / Privacy Policy open Safari.

## KP-210 Where iOS AI results are kept
- kind: fact · platform: ios · use: analysis · tags: my-artwork, results, storytelling
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-10, O-29 (inbox I-079, I-139) · verified: 16.8.6 build 190051 (2026-12-10)

AI Storytelling results are not in My Artwork: they are in AI Storytelling › history, open its edit page and save by
「Export」 › Produce (it offered 「1 Free Trial」). Talking Avatar results are in My Artwork (talkingAvatar row). AI
Cartoon / AI Sketch results stay in the editor (export only), never My Artwork. Songs: KP-214.

## KP-211 AI tools started from the iOS editor
- kind: fact · platform: ios · use: analysis · tags: editor, ai-task, banner, timeline
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-15, O-25, O-34 (inbox I-093, I-099, I-125) · verified: 16.8.6 build 190051 (2026-12-10)

Generate opens the tool's task list over the editor (✕ back). The completion banner (KP-055) is not reliable: R2-i saw
it for Video Edit by Chat and Image to Video, R2-j only for AI Anime Video, R2-m none for Image to Video in 9.5 min.
Results never change the timeline, except that AI Anime Video once replaced its source clip (R2-g, not R2-j).

## KP-212 Video Object Removal on iOS
- kind: fact · platform: ios · use: analysis · tags: object-removal, editor, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-10, O-25 (inbox I-080, I-123) · verified: 16.8.6 build 190051 (2026-12-09)

The video / PIP video toolbars' 「Object Removal」 (the sheet's 「AI Remove」) opens a trim page (max 30 s) › Next › the
removal page (Brush / Erase / Reset / Size, 「Remove ◆ 2」 per second), whose ‹ returns straight to the editor. The
result page's 「Save Result」 / 「Add to Timeline」 are not in the accessibility tree: tap them by position.

## KP-213 Talking Avatar on iOS
- kind: fact · platform: ios · use: analysis · tags: talking-avatar, entry-point
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-10, O-25, O-29 (inbox I-079, I-138) · verified: 16.8.6 build 190051 (2026-12-10)

Not on the AI Magic tab: reached from the editor's AI Magic menu, the Audio toolbar and the audio clip toolbar's first
layer. It shows its intro (「Try it now」) on every editor entry; from an audio clip it opens on 「By Voice」 with that clip
as the voice (Trim, Voice Changer). The 「+」 avatar upload first asks an age / rights consent.

## KP-236 Reel Creator's below-minimum toast shows only on ✕
- kind: fact · platform: android · use: run, ebug · tags: reel-creator, preview, toast, mui, recording
- source: Reel Creator AI Transition Android run 2026-12-10-mui MUI-CHT-KOR (inbox I-173) · verified: 17.0.0 build 2612041 (2026-12-10)

On Reel Creator's preview page, tapping ✕ on a photo that takes the count below the template's minimum shows the
toast 「At least N photos are required.」 (English in every language); a tap on the greyed 「Generate」 below the minimum
shows no toast. A screenshot after the tap misses it: record the tap (record start / tap ✕ / record stop, KP-188).

## KP-244 Stage's Reel Creator Home rows can change between launches
- kind: fact · platform: android · use: analysis, run, ebug · tags: reel-creator, cms, stage, templates, test-data, home
- source: Reel Creator Opus KF-017 (Opus runs 2026-12-09-r2-full O-3, 2026-12-10-r3-full O-3; inbox I-127; drafted as ISS-RCO-16); Reel Creator AI Transition Android run 2026-12-11-r2-full O-1, O-4, TC-005, TC-035 (inbox I-186, I-188) · verified: 17.0.0 build 2612101 (2026-12-11)

The Stage CMS can serve Reel Creator Home with only 「Cinematic」 and 「Transitions」: every 「Photos & Videos」 row (Trending,
Year-End Recap, Daily, Sport) gone, with no log line (2026-12-09 18:48 to at least 2026-12-10 14:25; 2026-12-11 until
12:16). It is read at launch: on 2026-12-11 a relaunch (12:17) brought Trending, Year-End Recap and Cinematic back. Check
the Home's rows at each segment start and relaunch once before recording a row Blocked; Opus rows still missing their
templates are Blocked `--as defect` (Opus REQ-017).

## KP-246 Reel Creator generation times on Stage
- kind: fact · platform: android · use: run · tags: reel-creator, timing, generation, stage, performance
- source: Reel Creator AI Transition Android run 2026-12-11-r2-full TC-052, TC-080, TC-084 – TC-094 (inbox I-191, I-193); Reel Creator Opus KF-021 (photo templates 3–6 min, 2612041) · verified: 17.0.0 build 2612101 (2026-12-11)

From 「Generate」 to the completion notice on 2612101: Travel Recap (Transitions ◆90) 3 min 45 s – 4 min 20 s (four runs);
Memory Quest (「Photos & Videos」 ◆70, ten photos) 11–13 min, 12 min 51 s on average over five runs (over KP-140, ISS-RCAT2-03).
Plan a segment's waits on these.
