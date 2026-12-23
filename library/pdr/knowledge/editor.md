# Timeline editor

## KP-050 Editor controls
- kind: fact · platform: ios · use: analysis, run · tags: editor, layout
- source: exploration KB video-editor-core.md (blind sweep 2026-08-26, 16.7.0 build 188155)

Header: ⌂ · undo · redo · ⋯ · Export, plus a trash icon while a clip is selected. Root toolbar: Audio · Text · Overlay
· Effects · Sticker · AI Magic · Aspect Ratio · more. Clip toolbar: Split · Video Edit by Chat · Volume · Audio Tool ·
Quick Actions · Object Removal · Speed · more. Aspect Ratio offers 16:9 / 9:16 / 1:1 / 21:9 / 4:5, set to the
project's ratio.

## KP-051 Leaving the editor saves silently
- kind: rule · platform: ios · use: analysis, run · tags: editor, project, save · authority: observed
- source: exploration KB video-editor-core.md (comprehensive run 2026-07-17, build unknown, VIP); exploration KB video-editor-core.md (blind sweep 2026-08-26, 16.7.0 build 188155)

Leaving with ⌂ saves the project without a prompt; it reopens from the Project tab (ratio, duration, size shown) with
every edit, filters included. A demo project from Mine › Demo Videos is the exception (KP-033).

## KP-052 Export options; export costs no credits
- kind: fact · platform: ios · use: analysis, run · tags: editor, export, credits
- source: exploration KB video-editor-core.md (comprehensive run 2026-07-17, build unknown, VIP)

Export offers Resolution 360p / 720p / 1080p / 4K, Bitrate Smaller / Standard / Better, Frame Rate 24 / 25 / 30 / 50 /
60 and a live size estimate, then a share screen (Shorts, YouTube, TikTok, IG Reels, Instagram, Upload to My Cloud).
Non-AI editing and export spend no credits.

## KP-053 Editor edge cases seen
- kind: quirk · platform: ios · use: analysis, run · tags: editor, timeline
- source: exploration KB video-editor-core.md (comprehensive run 2026-07-17, build unknown, VIP)

Split exactly on a clip boundary is a silent no-op (ISS-01). A text object near the end of the timeline extends the
project's duration (0:08 → 0:10) and deleting it reverts (ISS-06, intent unconfirmed). Undo reverts a transition to
the empty marker.

## KP-054 Project thumbnails and empty projects
- kind: risk · platform: ios · use: analysis, run · tags: project, thumbnail
- source: exploration KB video-editor-core.md (blind sweep 2026-08-26, 16.7.0 build 188155); AIGC Watermark iOS run 2026-12-09-r2-full O-16 (a Project tab card opened an empty editor, then an empty entry left the list) · verified: 16.8.6 build 190051 (2026-12-09)

The project list can show a broken-media placeholder (film icon and 「?」) for a valid project (ISS-PRJ-01). Unconfirmed:
a 0:00 project opened into an empty editor and then vanished from the list, as if 0-duration projects are cleaned up.
Check project lists after AI results and empty projects.

## KP-075 The full-screen hint covers the first Play of each project
- kind: quirk · platform: android · use: run · tags: editor, preview, hint
- source: AIGC Watermark Android run 2026-11-17-r1-full O-26; AIGC Watermark Android run 2026-11-23-r2-changed TC-060; Reel Creator AI Transition Android run 2026-12-11-r2-full TC-088; AIGC Watermark Android run 2026-12-18-r7-full O-8 · verified: 17.0.0 build 2612161 (2026-12-19)

Every time a project opens, its first Play shows 「Double tap on preview to watch your video at full screen.」 while
playback runs behind it. Close it with X (「Don't show again」 left unticked), seek to 0:00 and play again before
judging the preview.

## KP-076 AI Anime Video from the editor is slow and adds a clip
- kind: fact · platform: android · use: analysis, run · tags: editor, ai-anime-video, timeline
- source: AIGC Watermark Android run 2026-11-17-r1-full O-25 · verified: 16.9.0 build 2611161 (2026-11-17)

AI Anime Video started from the editor (Vivid 10 s) took about 22 minutes (「17 minutes left…」); 「Add to Timeline」
puts the result after the source clip, not in its place. Start it early in a segment.

## KP-077 AI Style Transfer turns portrait photos sideways
- kind: risk · platform: android · use: analysis, run, ebug · tags: editor, style-transfer, orientation
- source: AIGC Watermark Android run 2026-11-17-r1-full O-22 (not filed yet) · verified: 16.9.0 build 2611161 (2026-11-17)

AI Cartoon (Elf) and AI Sketch (Oil Painting) on an upright portrait photo (DSC_0047.JPG) return the image turned 90°
in the preview and the export; likely EXIF orientation. Use portrait photos with EXIF rotation when testing them.

## KP-112 AI tools started from the editor leave the timeline alone
- kind: fact · platform: android · use: analysis, run · tags: editor, entry-point, timeline, ai-task
- source: AIGC Watermark Android run 2026-11-26-e1-entries O-12 (inbox I-007, I-011, I-014); Recent Task Model Info Android run 2026-11-26-r1-full O-13 (inbox I-029); AIGC Watermark Android run 2026-12-01-r5-full (inbox I-047, I-048, I-049, I-050); Reel Creator Opus Android run 2026-12-04-r1-full TC-090 – TC-097; Reel Creator Opus Android run 2026-12-09-r2-full TC-090, TC-092, TC-095, TC-098; Reel Creator Opus Android run 2026-12-10-r3-full TC-090 – TC-098; Reel Creator AI Transition Android run 2026-12-11-r2-full TC-086 – TC-094; Reel Creator AI Transition Android run 2026-12-14-r3-full O-9, TC-088 – TC-094; Reel Creator AI Transition Android run 2026-12-15-r5-full TC-088, TC-091, TC-094; Reel Creator AI Transition Android run 2026-12-16-r7-full TC-086 – TC-094; Reel Creator Opus Android run 2026-12-16-r4-full TC-090 – TC-098 (Reel Creator); Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612151 (2026-12-16)

From the editor, Generate in AI Anime Video, Talking Avatar, AI Art, Text to Image, Cinematic Reel Creator or Video
Edit by Chat goes to the tool's task list or result; results land there and in My Artwork, and Back returns to the
unchanged editor (only a result's 「Add to Timeline」 adds a clip, KP-076). Cinematic Reel Creator and Video Edit by
Chat never take the selected clip (expected, KP-171); AI Anime Video from a clip's Effects goes straight to trimming that clip, Talking
Avatar from an audio clip takes it as the voice. Leaving Text to Image clears the clip selection (RTMI Q-10).
Editor ⋯ › My Artwork › a result, then system Back ×3, lands on the Launcher, not the editor.

## KP-113 AI Style Transfer on 2611251
- kind: fact · platform: android · use: analysis, run · tags: editor, style-transfer, ai-cartoon, ai-sketch, tier, credits
- source: AIGC Watermark Android run 2026-11-26-e1-entries O-11, O-14 (inbox I-015, I-020); AIGC Watermark Android run 2026-12-01-r5-full O-17, O-26 (inbox I-050) · verified: 16.9.0 build 2611301 (2026-12-02)

Photo / PIP Photo › Portrait › 「AI Style Transfer」 is back (2611193 had none): tabs Favorites | AI Anime (Custom =
description box) / AI Cartoon / AI Sketch ⓘ / Tempo Effects, opening on AI Anime. No price, no charge (Pro); a result
replaces the photo in place and Undo restores it. Launcher › AI Magic › AI Cartoon / AI Sketch: intro › Try It Now ›
Add Media, then a new project 「AI Cartoon <MM-DD>」 (「…(1)」 next) opens on that panel; results are not in My Artwork.
On Free one Pro style previewed with 「Pro Only / Upgrade Now」, then even free styles opened 「Upgrade to Pro」. On 2611301 (Photo › Portrait again): 9 cartoon styles (Elf, Police, Princess, Prince, Cowboy, School, Maid, Athlete,
Warrior), 11 sketch styles, free on Pro; sketch 「Colorful」 once raised 「Regeneration needed」 (terms of service).

## KP-166 The title room's Template tab can hang on its spinner
- kind: quirk · platform: android · use: run · tags: editor, title, template, loading
- source: Cinematic Reel Recommendation Android design pass 2026-11-30, SM-A5360 (inbox I-039) · verified: 16.9.0 build 2611251 (2026-11-30)

The title room opened from a result viewer's 「Add Text」 can sit on its Template tab's spinner; switching to 「Style」
and back to 「Template」 loads it. Retry that way before recording a hang.

## KP-167 Where editor AI tools keep their assets
- kind: howto · platform: android · use: run, ebug · tags: editor, assets, files, adb
- source: AIGC Watermark Android run 2026-12-01-r5-full O-16 (inbox I-046) · verified: 16.9.0 build 2611301 (2026-12-02)

Under /sdcard/Android/data/<pkg>/files/ (adb pull, no root): AI Anime Video `AIVideoAnime/Cache/<style> - <date> - N -
<ms>.mp4` (the timeline clip's name), AI Cartoon / AI Sketch `AICartoon|AISketch/Cache/<style> - 1 - <ms>.jpg`, AI Text
to Speech `TextToSpeechCloud/Cache/1_<ms>.mp3`, AI Voice Changer `AIAudioTools/<source>/<source>_voice_changer_preset_
<lang>_<voice>_VoCh_<ms>.m4a`. Their C2PA: KF-010 (aigc-watermark).

## KP-171 Editor promotion entries do not take the selected clip
- kind: decision · platform: android · use: analysis, run, ebug · tags: entry-point, editor, video-edit-by-chat, cinematic-reel
- source: eCL DRA262611P0342 Cancelled (read 2026-12-02); AIGC Watermark Android run 2026-12-01-r5-full O-21 (inbox I-047, I-048); Reel Creator Opus Android run 2026-12-04-r1-full TC-093, TC-096 (Reel Creator); Reel Creator Opus Android run 2026-12-09-r2-full TC-093, TC-096; Reel Creator Opus Android run 2026-12-10-r3-full TC-093, TC-096; Reel Creator AI Transition Android run 2026-12-11-r2-full TC-089 – TC-094, Reel Creator AI Transition Android run 2026-12-14-r4-full TC-089, TC-092; Reel Creator AI Transition Android run 2026-12-15-r5-full TC-089, TC-092; Reel Creator AI Transition Android run 2026-12-16-r7-full TC-089, TC-092; Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612101 (2026-12-16)

The clip-toolbar entries of Video Edit by Chat and Cinematic Reel Creator are promotion entry points only: they open the
tool as from the Launcher and leave the selected clip and timeline alone. Expected, not a bug.

## KP-177 Back in a fresh New Project editor reopens Add Media
- kind: quirk · platform: android · use: run · tags: launcher, editor, project, navigation
- source: AIGC Watermark Android run 2026-12-01-r5-full O-19, O-21, O-23 · verified: 16.9.0 build 2611301 (2026-12-02)

In a project made by Launcher › New Project, system Back in the editor opened the Add Media picker and Back there an
empty untitled editor, so stray empty projects pile up; the real project stays on the Project tab. Leave with ⌂.

## KP-198 `pm clear` deletes the editor's projects
- kind: fact · platform: android · use: run · tags: editor, projects, reset, fixtures
- source: Reel Creator Opus Android run 2026-12-09-r2-full R2-e TC-090 (inbox I-145); Reel Creator AI Transition Android run 2026-12-11-r2-full R2-a resets, TC-086 · verified: 17.0.0 build 2612101 (2026-12-11)

Projects live in the app's data: 「Project 12-04」 made in R1 was gone after R2's `pm clear` resets. A row that needs a
project after a reset makes a new one; the app names it 「Project <MM-DD>」, so several can share a name (Reel Creator's
Full Edit adds more, KF-022).

## KP-217 AI Style Transfer and AI Voice Changer in the iOS editor
- kind: fact · platform: ios · use: analysis · tags: style-transfer, voice-changer, editor, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-27, O-29, O-30, O-35 (inbox I-094, I-139, I-142, I-149); AIGC Watermark iOS recheck 2026-12-10 (runs/2026-12-10-recheck; inbox I-165, I-168; filed DRI261900P0006); AIGC Watermark iOS run 2026-12-17-r3-full O-18, O-19, TC-258 – TC-305 (inbox I-344, I-349) · verified: 16.9.0 build 190163 (2026-12-18)

Photo / PIP photo › Portrait › AI Style Transfer opens on the AI Anime tab (Trending, AI Anime, AI Cartoon, AI Sketch,
Body Effects); the Launcher's AI Cartoon / AI Sketch open the same panel on a new project (AI Sketch after a tips
page). A style task whose `getSessionStatus` fails during 「Working our magic...」 (-1001 timeout, -1009 offline; 3 of 3
with Wi-Fi off 5–8 s) stops polling and closes with no message, the photo unchanged and no style selected; offline at
the tap instead shows 「Server error / No connection available」 (OK). On a stable network a style applies in 10–60 s. Global › Audio lists AI Voice
Changer (and the denoise tools) only while the playhead is on a clip and works on that main clip. Both are free.
On 16.9.0 (190163) each style first runs an image moderation session (~5 s, twice ~2.2 min; KP-279), then the ani
session with `consumeTaskId=nil`. An applied style shows a 「Report」 ⓘ (`rendererViewController.UIButton.report`) that
opens Send Feedback › AI Issues (「AI Style Transfer」 prefilled; ‹ asks 「Are you sure you want to leave?…」): never submit it.

## KP-227 New iOS projects can come with an audio track nobody added
- kind: quirk · platform: ios · use: run · tags: editor, project, audio
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-30, O-35; AIGC Watermark iOS run 2026-12-17-r3-full TC-282 – TC-297 · verified: 16.9.0 build 190163 (2026-12-18)

In R2-l and R2-h every New Project › <video> came with a non-AI audio 「<video>(2)」 on music track 1 (after an
earlier Extract Audio? not isolated). Check the tracks before judging an export's audio or label.
On 16.9.0 every new project came with the extracted speech of IMG_2862 (「IMG_2862(3)(n)」) on music track 1.

## KP-231 Android's Overlay asks Photo or Video first
- kind: fact · platform: android · use: run · tags: editor, overlay, pip, add-media
- source: Reel Creator Opus Android run 2026-12-10-r3-full R3-e TC-090 (recipes/make-editor-project.steps fixed; inbox I-170); Reel Creator AI Transition Android 2026-12-15-r6-full TC-086 · verified: 17.0.0 build 2612101 (2026-12-15)

On 17.0.0 the editor's Global toolbar 「Overlay」 first opens a small Photo / Video chooser above the toolbar, then Add
Media for that kind. Scripts that add an overlay wait for the chooser.

## KP-245 A generating Reel Creator round trip leaves the editor's time past the project end
- kind: quirk · platform: android · use: run, ebug · tags: editor, entry-point, playhead, timeline, reel-creator
- source: Reel Creator Opus KF-030 (Opus run 2026-12-10-r3-full R3-e O-8, TC-090 – TC-098; inbox I-170); Reel Creator AI Transition Android run 2026-12-11-r2-full O-6, TC-088, TC-091, TC-094 (inbox I-192); Reel Creator Opus Android run 2026-12-15-r4-full R4-e TC-088 – TC-097 (inbox I-289) · verified: 17.0.0 build 2612101 (2026-12-11)
- status: superseded by KP-247

After an editor entry (Global AI Magic, Photo / PIP Photo first-layer button) whose Reel Creator visit generated and
viewed a reel, Back to the editor shows the time past where it should be: 00:04/00:05 (Opus, 0:04 reel), 00:10/00:05 and
00:07/00:05 (0:10 Travel Recap), playhead drawn after the clips; Play restarts at 00:00. Clips, selection and Undo are
unchanged (KP-112 holds); without a generation the time stays inside the project. 3 of 3 on 2612101.

## KP-247 Before 2612151 a generating Reel Creator round trip moved the editor's time to the project end or past it
- kind: quirk · platform: android · use: run, ebug · tags: editor, entry-point, playhead, timeline, reel-creator
- source: supersedes KP-245 (Opus run 2026-12-10-r3-full R3-e O-8; Reel Creator AI Transition Android run 2026-12-11-r2-full O-6; filed DRA262612P0191); Reel Creator AI Transition Android run 2026-12-14-r3-full O-9, TC-088, TC-091, TC-094 (inbox I-223); Reel Creator AI Transition Android run 2026-12-15-r5-full TC-088, TC-091, TC-094; Reel Creator AI Transition Android 2026-12-15-r6-full TC-088, TC-091, TC-094; Reel Creator AI Transition Android run 2026-12-16-r7-full O-9, TC-088, TC-091, TC-094 (inbox I-262); Reel Creator Opus Android run 2026-12-16-r4-full O-19, TC-092, TC-095, TC-098 (inbox I-264); Reel Creator Opus Android run 2026-12-16-r5-full O-13, TC-098 · verified: 17.0.0 build 2612151 (2026-12-16)

After an editor entry (Global AI Magic, Photo / PIP Photo first-layer button) whose Reel Creator visit generated and
viewed a reel, Back to the editor no longer shows the time it had (00:00): R2 read 00:07–00:10/00:05 (past the end,
0:10 Travel Recap; 00:04/00:05 with an 0:04 Opus reel), R3 on the same build read 00:05/00:05 (at the end) 3 of 3.
R6 and R7 on A55 showed 00:10/00:05 on all three returns each. Where it lands varies; that it moves does not. Clips, selection and Undo are unchanged (KP-112); without a generation
the time stays put. Judge the time only as "moved from 00:00", not by a fixed value.
Gone on 2612151 (DRA262612P0191 fixed): the time stayed 00:00/00:05 on 3 of 3 returns (Global, Photo, PIP Photo; A53). A
moved time there is a defect again.
Still gone in R5 (3 of 3 returns).
