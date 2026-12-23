# Entry points

## KP-107 The toolbar sheet places every editor tool
- kind: fact · platform: both · use: analysis, run · tags: entry-point, toolbar, editor
- source: user 2026-11-26 (chat): the product team's 「PDRM Toolbar re-org」 sheet (`product.json` › `entry_points`; sources/2026-11-26-toolbar-sheet)

The sheet lists the editor's toolbars: Global (nothing selected), Video, PIP Video, Photo, PIP Photo, Audio and Text.
Each column is a first-layer button and the items under it are what that button opens. Many tools sit in several
places: Video Enhance is under Video and PIP Video › Enhance, Cinematic Reel Creator under Global › AI Magic and
Photo / PIP Photo › Effects. The newest dated tab is the reference. `node scripts/entry-points.ts pdr fetch` saves it
and `node scripts/entry-points.ts pdr "<tool>"` lists one tool's places. The primary place gets the full table and every
other place a UI pass (spec-agent-v2 `analysis.md` pass 12). Launcher, AI Magic tab, Mine and banner entries are not in the sheet.

The sheet marks platform-specific places and behaviours (user, 2026-11-27): 「(4/E IOS)」 and 「(iOS)」 are iOS only,
「Android沒有」 / 「Andorid 沒有」 are not on Android, 「only Android」 / 「android only」 are Android only, and
「(iOS 11/M; And 12/E)」 ships on both at different releases. A note 「(iOS) … (Android) …」 describes each platform
separately. An Android table never checks an iOS-only place (AI Remove, Quick Actions, Magnifier, Opacity on Video,
Face Smoother / Body Reshape / Face Reshape on Video, Mask on Text), and an iOS table never checks an Android-only one
(HSL, Skin Smoother). `node scripts/entry-points.ts pdr "<tool>" --platform ios|android` applies it.

## KP-110 The 2611251 editor toolbars differ from the toolbar sheet
- kind: fact · platform: android · use: analysis, run, ebug · tags: entry-point, toolbar, editor, cinematic-reel, video-edit-by-chat
- source: AIGC Watermark Android run 2026-11-26-e1-entries (inbox I-007, I-011, O-10); Cinematic Reel Recommendation Android run 2026-11-26-e1-entries TC-092 / TC-096 (inbox I-005); Recent Task Model Info Android run 2026-11-26-r1-full O-14; AIGC Watermark Android run 2026-12-01-r5-full O-25 (inbox I-050: PIP Photo Tools reads 「Text to Image」); Reel Creator Opus Android run 2026-12-04-r1-full TC-093, TC-096 (inbox I-061); Reel Creator AI Transition Android run 2026-12-04-r1-full R1-d (inbox I-065); Reel Creator Opus Android run 2026-12-10-r3-full TC-093, TC-096; Reel Creator Opus Android run 2026-12-16-r4-full TC-093, TC-096 (Reel Creator on the Photo and PIP Photo toolbars only; inbox I-268; Opus Q-21) · verified: 17.0.0 build 2612041 (2026-12-10); 17.0.0 build 2612151 (2026-12-16)
- status: disputed: the sheet (KP-107) puts these tools under Effects / names 「AI Text to Image」; AIGC Watermark Q-22, drafted to PM as ISS-AWA-20

Cinematic Reel Creator (labelled 「Reel Creator」 from 17.0.0, KP-183) is a first-layer button on the Photo and PIP Photo
toolbars (after Split, before Duration);
their Effects menu is Auto Mosaic, Filter, Effects, Effect Overlay, Body Effects. Video Edit by Chat is a first-layer
button on the Video and PIP Video toolbars (between Split and Volume). Video Object Removal (「AI Remove」) is on no
toolbar, as the sheet says: its 「AI Remove (4/E IOS)」 is iOS only (user, 2026-11-27), so this is no difference. Photo / PIP Photo › Tools reads 「Text to Image」. Global › AI Magic lists Cinematic Reel Creator 8th.
On 2612151 Reel Creator is still first-layer between Split and Duration on both, with the same five items under Effects.
On the A53: Reel Creator ~430,2260; main photo clip ~660,1637; overlay clip ~700,1757.

## KP-111 Reaching the editor's second-level tools on Android
- kind: howto · platform: android · use: run · tags: entry-point, toolbar, editor, audio, style-transfer
- source: AIGC Watermark Android run 2026-11-26-e1-entries (inbox I-011, I-018, I-020); Recent Task Model Info Android run 2026-11-26-r1-full O-14 (inbox I-029); AIGC Watermark Android run 2026-12-01-r5-full (inbox I-050) · verified: 16.9.0 build 2611301 (2026-12-02)

Photo and PIP Photo reach 「Tools」 only after swiping the toolbar left past Enhance: Photo Tools = Replace, Cutout
(Pro), Text to Image; PIP adds Motion Tracking. Video Tools = Replace, Reverse, Freeze Frame, Auto Captions, Cutout
(PIP: + Motion Tracking). Photo › Portrait holds AI Style Transfer; PIP Photo › Portrait = Skin Smoother, Body
Effects, AI Style Transfer. Audio clip › Audio Tools opens a bar: Denoise, HQ Denoise, Speech Enhancer, AI Voice
Changer, Voice-Over.

## KP-183 「Reel Creator」 is the new name of Cinematic Reel Creator
- kind: term · platform: both · use: analysis, run, ebug · tags: reel-creator, cinematic-reel, naming, entry-point, toolbar
- source: Design 「Reel Creator_26.11（交付板 v4）」 for PDRA-700/701 and the toolbar sheet tab 「2026/11 Auto Reframe」, read in the Reel Creator AI Transition analysis 2026-12-04 (inbox I-057); Reel Creator Opus Android run 2026-12-04-r1-full TC-001, TC-086 – TC-097 (inbox I-061); Reel Creator AI Transition Android run 2026-12-04-r1-full O-1 (CMS tile still old, fallback tile new: KP-190); AIGC Watermark Android run 2026-12-18-r6-full R6-j, TC-196, TC-198, TC-204, TC-210 (editor AI Magic, Photo and PIP Photo toolbars read 「Reel Creator」; inbox I-357) · verified: 17.0.0 build 2612161 (2026-12-18)

The Design renames the tool 「Reel Creator」 (Launcher shortcut, AI Magic card, top bar); the toolbar sheet still writes
「Cinematic Reel Creator」 under Global › AI Magic and Photo / PIP Photo › Effects, so look it up there by the old name.
On Android 2612041 the editor entries already read 「Reel Creator」 while the Launcher shortcut and the AI Magic tab card
still read 「Cinematic Reel Creator」 (CMS text, KP-184). Older entries (KP-099, KP-110, KP-125) use the old name.

## KP-185 Reel Creator's entries on 17.0.0
- kind: fact · platform: android · use: analysis, run · tags: reel-creator, entry-point, editor, navigation
- source: Reel Creator Opus Android run 2026-12-04-r1-full TC-086 – TC-097 (inbox I-061); Reel Creator AI Transition Android run 2026-12-04-r1-full R1-d, TC-086, TC-088 (inbox I-065); Reel Creator Opus Android run 2026-12-09-r2-full R2-e TC-088 – TC-098; Reel Creator AI Transition Android 2026-12-15-r6-full TC-082, TC-086, TC-089, TC-092; Reel Creator AI Transition Android run 2026-12-16-r7-full TC-082, TC-086, TC-089, TC-092; Reel Creator Opus Android run 2026-12-16-r4-full TC-086 – TC-098 (inbox I-268) · verified: 17.0.0 build 2612151 (2026-12-16)

Every entry (Launcher shortcut, AI Magic tab card, Global › AI Magic 8th, the Photo / PIP Photo first-layer button,
KP-110) opens the new Reel Creator Home directly once the first-entry Demo has been seen, and brings nothing of the
selection in (KP-171). ‹ keeps the selection (KP-112). After generation, check the playhead separately (KP-247).

## KP-195 Android's Add Media has no Recents or My Cloud
- kind: decision · platform: android · use: analysis, run, ebug · tags: add-media, picker, my-cloud, recents
- source: eCL DRA262612P0084 and DRA262612P0085 closed NAB 2026-12-08 (read 2026-12-10, inbox I-147); Reel Creator Opus Android run 2026-12-09-r2-full TC-024, TC-042; Reel Creator Opus Android run 2026-12-10-r3-full TC-024, TC-042; Reel Creator AI Transition Android run 2026-12-11-r2-full TC-025, TC-037, TC-024, Reel Creator AI Transition Android run 2026-12-14-r4-full TC-025, TC-027, TC-037; Reel Creator AI Transition Android run 2026-12-15-r5-full TC-025, TC-027, TC-037; Reel Creator AI Transition Android run 2026-12-16-r7-full TC-025, TC-027, TC-037; Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612101 (2026-12-16)

The Media Picker's Recents and My Cloud are a PowerDirector iOS-only feature; Android's Add Media is local media (the
album dropdown 「All ▾」) plus third-party stock (KP-164) by design. A spec drawing them is not asserted on Android.

## KP-218 iOS editor places that differ from the toolbar sheet
- kind: fact · platform: ios · use: analysis · tags: entry-point, toolbar, editor
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-25, O-29, TC-192, TC-197 (inbox I-097, I-122, I-123, I-138) · verified: 16.8.6 build 190051 (2026-12-10)

On 16.8.6: Cinematic Reel Creator is on the photo / PIP photo toolbars' first layer, not under Effects (sheet 7/E);
the video toolbars' 「AI Remove」 reads 「Object Removal」 (KP-212); the PIP photo Tools item reads 「Text to Image」 and
does not take the photo; Video Edit by Chat is the clip toolbar's second first-layer item (not under Effects) and asks
for a video instead of taking the clip; the audio clip toolbar has Talking Avatar. Global › AI Magic: Image to Video,
Text to Video, AI Art, Text to Image, Text to Speech, AI Music Generator, Talking Avatar, Cinematic Reel Creator, Video
Edit by Chat.
