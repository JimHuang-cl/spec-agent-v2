# Cinematic Reel Creator

## KF-004 Template descriptions follow the CMS string table, full stop included
- kind: decision · platform: both · use: analysis, run, ebug · tags: mui, cms, description, punctuation, language
- source: PM SAM_CHANG cancelling DRA262611P0316 on 2026-11-26 (「Follow CMS string table」), read at the Android R4 wrap-up 2026-12-01 (inbox I-054)

A template description is right when it matches what the CMS string table serves, closing full stop included, even
where the Cinestory CMS sheet's text lacks it. The Language rows' expected descriptions follow the CMS (with the stop)
from the next draft; a full-stop difference is never a finding.

## KF-005 The task list has no 「Edit another one」 button
- kind: fact · platform: android · use: analysis, run, ebug · tags: task-list, design-check, button
- source: Cinematic Reel Recommendation Android design pass 2026-11-30, SM-A5360 (inbox I-038) · verified: 16.9.0 build 2611251 (2026-11-30)

Design 240:6516 draws a bottom 「Edit another one」 button on the task list; the Android app has none.

## KF-006 Task progress can go backwards while two reels run
- kind: quirk · platform: android · use: run, ebug · tags: task-list, progress, logs, timing
- source: Cinematic Reel Recommendation Android run 2026-12-01-r4-full O-1 (TC-083, TC-081; inbox I-056) · verified: 16.9.0 build 2611301 (2026-12-01)

With two Micro Cinema tasks running, one showed 「Processing… 50%」 / 「7 minutes left…」, then an empty bar and
「14 minutes left…」, and finished about two minutes after the other. The app polls each task twice and logs alternating
`applyEffect status: Applying 0` / `Applying 50` (ImageToVideoRepository). Run one reel at a time when a row reads the
progress.

## KF-007 Photo tips in other languages: what past bugs say to check
- kind: risk · platform: android · use: analysis, run · tags: mui, photo-tips, rtl, line-break, translation
- source: Cinematic Reel Recommendation Android run 2026-12-01-r4-full O-3, O-5 (R4-f; inbox I-056): DRA262611P0317, P0318, P0290 no longer reproduce · verified: 16.9.0 build 2611301 (2026-12-01)

Earlier builds put the photo tips headings away from their bars in Arabic, Persian and Hebrew (DRA262611P0317), broke
Danish 「Bevægelsesfornemmelse」 mid-word (P0318) and left the chip and the sheet's first sentence in English (P0290).
All three are fixed on 2611301 (on the SM-A5560, Android 17); keep those languages and the long Danish compound in
each MUI walk.

## KF-008 Template cards show 「Use」, not 「Import a Photo」
- kind: fact · platform: android · use: analysis, run · tags: templates, cta, add-media, strings
- source: TR261208-0047 verify Segment A, SM-A5360 (inbox I-106) · verified: 17.0.0 build 2612081 (2026-12-09)

On 17.0.0 every template card (1 Photo templates such as Horror Movie and Micro Cinema, and the Photos & Videos ones)
shows the blue 「Use」 CTA of the Reel Creator layout, which opens Add Media; 「Import a Photo」 (`add_a_photo`) is gone
here and still used by AI Art's import box.

## KF-009 The editor's Add Music page is Reel Creator's music library
- kind: howto · platform: android · use: run · tags: music, editor, layout
- source: TR261208-0047 verify Segment A, SM-A5360 (inbox I-107) · verified: 17.0.0 build 2612081 (2026-12-09)

New Project › Add Music opens the same Music library home as Reel Creator's Edit Music (Creator Music / Meta / AI Music
Generator tabs, `first_recycler_view` / `second_recycler_view`, `first_see_all`, `personal_area`; Meta's first grid
「By Genre」), so it can be checked without generating a reel. On the A53: grids 46–1032 px (16.4 / 17.1 dp), See All
ends 1034, Personal Library 1035.

## KF-010 Reel Creator result page: Share to and the YouTube notice (2612111)
- kind: fact · platform: android · use: run, ebug · tags: result, share, youtube, gallery
- source: TR261211-0046 verify S3, A53 (inbox I-211) · verified: 17.0.0 build 2612111 (2026-12-14)

Share to: Shorts, YouTube, Facebook, More (Shorts first; TikTok absent on the A53, unlike AI Transition KF-007 on the
A55). Shorts and YouTube show 「Before sharing to YouTube」 (not in the UiAutomator tree; OK ~551,1491 on the A53), then
send ACTION_SEND video/mp4 to YouTube's CreationModesActivity. The first share saves
「ImageToVideo - <date> - N - <ms>.mp4」 in the Video Enhance folder (KP-099) with 「Saved to Gallery」; no share log line.
The grey Share-to box is 856 px wide (ends x 901) inside a 990 px row.

## KF-011 Result page › Add Text lands in a new project
- kind: fact · platform: android · use: run · tags: result, add-text, editor, playhead
- source: TR261211-0046 verify S3, A53 (inbox I-212) · verified: 17.0.0 build 2612111 (2026-12-14)

Add Text shows a first-use overlay 「Swipe anywhere on the preview to move the selected object…」 (tap outside), then the
title room over a new project; system Back twice reaches the timeline with the title at 0 s and the playhead at ~0.5 s
(A53 default zoom 51 px/s, 00:00 tick at x 515; the label reads 00:00, whole seconds). A Micro Cinema reel's frame 0 is
black and fades in by ~0.5 s. The editor's home icon goes to the Launcher with no save prompt; the project stays.

## KF-012 Task list layout on the A53 (DRA262611P0418 fix)
- kind: fact · platform: android · use: run, ebug · tags: task-list, layout, spacing, a53
- source: TR261211-0046 verify S3, A53 (inbox I-213) · verified: 17.0.0 build 2612111 (2026-12-14)

Same from Generate, History and My Artwork, processing and done (density 450, 2.8125 px/dp): title bar (`btnBack`)
127–262 px, storage note top 273 (glyphs 283–355, box bottom 359), first `card_background` top 404: the note 4 dp under
the bar, the card 16 dp under the note box.
