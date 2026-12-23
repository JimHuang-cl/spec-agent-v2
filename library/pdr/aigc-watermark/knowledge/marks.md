# Marks, badges and dialogs

## KF-004 The 「AI」 badge on previews is an overlay view
- kind: fact · platform: android · use: analysis, run · tags: badge, preview, player
- source: AIGC Watermark Android run 2026-11-17-r1-full O-11, O-15; corrected by AIGC Watermark Android run 2026-11-23-r2-changed O-4, O-8; corrected by AIGC Watermark Android run 2026-12-01-r5-full O-5, O-14 (inbox I-044) · verified: 16.9.0 build 2611301 (2026-12-02)

The 「AI」 badge on a result's still preview and full-screen player is a view of its own (`aigc_badge_overlay`), not
part of the file. On 2611193, switch Off, the full-screen player drew it over the
first 2 s and the video result pages' still preview drew it (Image to Video, Character Motion Swap, Cinematic Reel).
On 2611301 neither draws it for Image to Video or Text to Video (DRA262611P0219 no longer reproduces; the saved file
still has the label 0–2 s); Motion Swap and Cinematic Reel not rechecked. Text to Image, AI Art and every On page: none.

## KF-005 When the export 「AIGC Watermark」 dialog appears
- kind: fact · platform: android · use: analysis, run · tags: export, dialog, produce
- source: AIGC Watermark Android run 2026-11-17-r1-full O-23, O-24; AIGC Watermark Android run 2026-11-23-r2-changed O-12, O-19; corrected by AIGC Watermark Android run 2026-11-23-r3-full O-8, TC-065, TC-071, TC-084; AIGC Watermark Android run 2026-11-26-e1-entries (inbox I-018); corrected by AIGC Watermark Android run 2026-12-01-r5-full O-15, O-17, TC-061, TC-068 (inbox I-045) · verified: 16.9.0 build 2611301 (2026-12-02)

With the switch Off the dialog appears at the editor's 「Export」, over the dimmed editor, before the Produce sheet
(2611193; on 2611161 it came only after 「Produce」 on the sheet). Its 「Export」 opens the Produce sheet, 「Cancel」
returns to the editor. Seen for Text to Speech, AI Anime Video and Professional AI Voice Changer projects (the dialog,
the AI label and one CyberLink manifest; 2611251, 2611301), and on 2611301 for a non-AI photo + AI Music Generator song
project (label 0–2 s; DRA262611P0223 no longer reproduces, up to 2611251 it got none). A Voice Changer 「Effect」 voice
(2611251) or a non-AI project gets none. 「Don't show again」: KF-013. AI Storytelling's own 「Export」 shows the same dialog (「Your exported file will
include an AIGC watermark. To remove the watermark, go to Menu > Settings.」, 「Don't show again」, Cancel, Export).

## KF-006 Automatic gallery copies follow the switch when they are written
- kind: fact · platform: android · use: analysis, run · tags: save, gallery, switch
- source: AIGC Watermark Android run 2026-11-17-r1-full O-13; corrected by AIGC Watermark Android run 2026-11-23-r2-changed O-5; AIGC Watermark Android run 2026-11-23-r3-full O-1, O-4; AIGC Watermark Android run 2026-11-26-r4-changed O-2, O-5; refined by AIGC Watermark Android run 2026-12-01-r5-full O-17 (inbox I-046); AIGC Watermark Android run 2026-12-18-r6-full O-2, TC-049, TC-235, TC-241 (inbox I-361) · verified: 17.0.0 build 2612161 (2026-12-18)

A tool that saves its result by itself (KP-079) labels that copy by the switch state when it writes it: Off gives the
label (Video Edit by Chat, Talking Avatar, AI Anime Video at task finish, but on 2611301 an editor-started task wrote it only when its result was opened, ~5 min later; Text to
Image's 「Add to Timeline」 copy), On none (AI Anime Video). The editor clip from 「Add to Timeline」 or Image to Video's
「Full Editor」 is a separate, unlabelled file: the export adds the label. Set the switch before the task finishes.
On 2612161 editor-started AI Anime Video tasks wrote their copy at task finish (app on the task list), not at first
open; and Text to Image's 「Add to Timeline」 wrote a labelled copy (switch Off) even for a result already saved with the
download icon (2611301: no copy then).

## KF-011 AI Music Generator gets no AIGC dialog and no spoken AI clip
- kind: decision · platform: both · use: analysis, run, ebug · tags: ai-music, dialog, audio
- source: eCL DRA262611P0229 / P0222, ended QA Propose Won't Fix (comments read 2026-12-02); AIGC Watermark Android run 2026-12-01-r5-full O-15 (inbox I-045, I-053); AIGC Watermark iOS run 2026-12-09-r2-full O-14, TC-054, TC-057 (inbox I-089) · verified: 16.9.0 build 2611301 (2026-12-02); iOS 16.8.6 build 190051 (2026-12-10)

The 「AIGC Watermark」 dialog at the music 「Generate for ◆ N」 and the spoken AI clip in songs will not be made:
「這個的討論結果是不做，需要請PM更新一下spec.」 Do not expect or file them while the spec still states them (PM to update
it). So whether music shares the export 「Don't show again」 (Q-8) cannot be observed.

## KF-012 The tools in the AIGC watermark scope
- kind: rule · authority: spec · platform: android · use: analysis, run, ebug · tags: scope, tools
- source: RD's note on DRA262611P0223 (eCL, read 2026-12-02); platform narrowed to Android 2026-12-10 (an Android ticket's ruling; contradicted on iOS by AIGC Watermark iOS run 2026-12-09-r2-full O-11)

Fifteen tools: Video Edit by Chat, Image to Video, Cinematic Reel Creator, Character Motion Swap, AI Storytelling, Text
to Video, AI Art, Text to Image, AI Anime Video, AI Anime, AI Cartoon, AI Sketch, Voice Changer, AI Text to Speech,
Talking Avatar. Video Object Removal and Music Generator are outside it (music: KF-011), although on 2611301 an editor
export holding an AI Music song gets the dialog and label (KF-005). On iOS 16.8.6 Video Object Removal is labelled
and signed (KF-020).

## KF-013 The export dialog's 「Don't show again」
- kind: fact · platform: android · use: analysis, run · tags: export, dialog, reset
- source: AIGC Watermark Android run 2026-12-01-r5-full TC-129, O-34 (inbox I-053) · verified: 16.9.0 build 2611301 (2026-12-02)

Once ticked, it silences the export 「AIGC Watermark」 dialog for every later editor Export (the Produce sheet opens
directly) until `pm clear` resets it. Rows that need the dialog run before the tick or after a reset.

## KF-014 The switch reads On after a reset on a Play account holding Pro
- kind: fact · platform: android · use: analysis, run, ebug · tags: switch, reset, tier, sign-in
- source: AIGC Watermark Android run 2026-12-01-r5-full O-34, TC-008 (inbox I-053); same in R1 and R3 · verified: 16.9.0 build 2611301 (2026-12-02)
- status: superseded by KF-028

After `pm clear`, with the Play Pro subscription recognised before sign-in, 「Remove AIGC Watermark」 reads On both
signed out and after signing in (Q-1, DRA262611P0227 still reproduces). Set the switch explicitly after every reset.

## KF-015 Feed Image to Video a non-AI photo when judging the label
- kind: howto · platform: android · use: run · tags: fixtures, image-to-video, label
- source: AIGC Watermark Android run 2026-12-01-r5-full O-6 · verified: 16.9.0 build 2611301 (2026-12-02)

A photo saved Off carries the burned-in AI label, and the model animates it into the whole video (a faint icon
top-left throughout besides the app's label at 0–2 s). Use a non-AI photo or an On save for rows that time the label.
Seedance 2.0 refused a photo of a doll held in a hand (「Try Different Content」, refunded) that four other models took.

## KF-016 The 「Remove AIGC Watermark」 row on iOS
- kind: fact · platform: ios · use: analysis · tags: switch, settings, tier
- source: AIGC Watermark iOS run 2026-12-09-r2-full R2-a (inbox I-069) · verified: 16.8.6 build 190051 (2026-12-09)

Home › ☰ Menu › Settings has 「Remove AIGC Watermark」 on Free, Pro and Pro+ (`settingsAIGCWatermarkCell.UISwitch.settingSwitch`,
value 1 = On; ⓘ `…UIButton.infoButton` opens a sheet with 「Got it」 and no ✕). It turns On on Free with no paywall or
sign-in and stays as set across Menu re-entry, tier changes and a relaunch. Toggling it writes no log line.

## KF-017 The AI label on iOS saves
- kind: fact · platform: ios · use: analysis, run, ebug · tags: label, size, video, image
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-2, O-12, O-17 (inbox I-071, I-073, I-082) · verified: 16.8.6 build 190051 (2026-12-10)

With the switch Off the label is a dark rounded square top-left whose side plus one margin on each side is 12% of the
short side (images: 64 px box, 16 px margin at 800 px; videos: 86 + 22 px at 1080, 102 + 26 at 1280, 115 + 29 at
1440). In videos it is on the frames at 0.0 and 1.9 s and gone at 2.1 s. On saves none.

## KF-018 The iOS editor preview never shows the AI label
- kind: fact · platform: ios · use: analysis · tags: label, preview, editor
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-17, TC-063 – TC-075 (inbox I-091); RD note on TR261208-0048 (「previews stay badge-free」) · verified: 16.8.6 build 190051 (2026-12-09)

AI content on the timeline (Text to Speech, AI Voice Changer, AI Anime Video, AI Style Transfer, an Image to Video
result via Full Editor) shows no label in the preview, switch Off or On; only the exported file carries it.

## KF-019 The export 「AIGC Watermark」 dialog on iOS and its 「Don't show again」
- kind: fact · platform: ios · use: analysis, run · tags: export, dialog, produce, reset
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-14, O-36, TC-060, TC-127 (inbox I-161) · verified: 16.8.6 build 190051 (2026-12-10)

With the switch Off, 「Export」 on a project holding AI content (a non-AI photo + an AI Music song too) shows the dialog
before the Produce sheet. Once 「Don't show again」 is ticked, Export opens the Produce sheet directly and the file
still has the label and the manifest. It was ticked on the QA iPhone on 2026-12-10 13:07; only an app-data reset clears
it (no reinstall there, and ⋯ › Reset user default is off-limits), so rows needing the dialog are Blocked on that phone.

## KF-020 Video Object Removal saves are labelled and signed on iOS
- kind: fact · platform: ios · use: analysis, ebug · tags: scope, tools, object-removal, label, c2pa
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-8, O-11, TC-031 (inbox I-081) · verified: 16.8.6 build 190051 (2026-12-09)

Video Object Removal's 「Save Result」 and its automatic Photos copy carry the AI label (switch Off) and one CyberLink
manifest, like the tools in scope. KF-012's list (outside the scope) comes from an Android ticket; whether iOS means
Video Object Removal to be in scope is not stated anywhere for iOS.

## KF-024 Judging the label in an iOS video
- kind: howto · platform: ios · use: run · tags: label, video, tools
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-13 (tools/vcheck.sh) · verified: 16.8.6 build 190051 (2026-12-09)

The run's `tools/badge.py` misses the semi-transparent label over coloured skies. Compare the top-left crop of the
frames at 1.9 s and 2.1 s (the label is on the first, gone on the second), as `tools/vcheck.sh` in that run does.

## KF-025 RD's TR note: iOS 16.8.6 adds the AI badge, the switch and C2PA signing
- kind: fact · platform: ios · use: analysis · tags: label, switch, c2pa, scope, release
- source: RD note on TR261208-0048, read 2026-12-09 (inbox I-068; REQ-024 had assumed 17.0.0 metadata only)
- status: superseded by KF-030

The TR's RD note lists for iOS 16.8.6: an optional AI badge on supported saves and exports (test: toggle 「Remove AIGC
Watermark」, check saved photos and videos, previews stay badge-free) and C2PA signing of eligible Photos saves and
timeline exports (verify with the badge off and after editing an AI clip; the shared export flow first).

## KF-026 iOS 16.8.6 should have no switch for the AIGC watermark
- kind: decision · platform: ios · use: analysis, run, ebug · tags: switch, settings, scope, release
- source: Remus, chat with Sam Chang 2026-12-10 15:24, screenshot pasted by the user (REQ-031; inbox I-171)

For 16.8.6 (roadmap 「Add AIGC (C2PA) for GenAI features」) there should be no UI to switch the AIGC watermark: the
「Remove AIGC Watermark」 row in Menu › Settings on 190051 (KF-016) is a bug (Remus: 「不應該有UI可以切換，那是bug」).
Whether the AI label on saves is also out of 16.8.6 was not said. iOS only.

## KF-028 The switch reads On after any reset, with or without Pro
- kind: fact · platform: android · use: analysis, run, ebug · tags: switch, reset, tier, sign-in
- source: AIGC Watermark Android run 2026-12-18-r6-full O-17, TC-008 (inbox I-368); KF-014 (2611301, Pro held); AIGC Watermark Android run 2026-12-21-r8-full O-16, TC-008 (Pro recognised at first launch on 2612161; inbox I-389) · verified: 17.0.0 build 2612161 (2026-12-22)

After `pm clear`, 「Remove AIGC Watermark」 reads On both signed out and after Google sign-in, whether the Play Pro
subscription is recognised (KF-014, 2611301) or has lapsed and the app is Free (2612161). The On default after a reset
does not depend on Pro (Q-1, DRA262611P0227 still reproduces). Set the switch explicitly after every reset.

## KF-029 iOS 16.9.0 from 190130: no switch row and no AI label on saves
- kind: fact · platform: ios · use: analysis, run, ebug · tags: switch, settings, label, release
- source: TR261214-0095 verify 2026-12-15, DRI261900P0008 (runs/2026-12-15-tr261214-0095-verify, inbox I-246) · verified: 16.9.0 build 190130 (2026-12-15)

Menu › Settings lists only Preferences and User Sign in (no `settingsAIGCWatermarkCell`; 190090 still had the row,
KF-016). A switch stored Off by 190090 no longer labels saves: the same Text to Image result saved on 190130 has no
label and still one CyberLink C2PA manifest. Storing it on an older build: KP-291.

## KF-030 iOS ships C2PA metadata only; the AI label is gated off
- kind: decision · platform: ios · use: analysis, run, ebug · tags: label, switch, c2pa, scope, release
- source: RD resolve note on DRI261900P0008 (fixed in 16.9.0.190130), read 2026-12-15 (inbox I-247); REQ-034; KF-025 (TR261208-0048 note)

16.8.6 ships C2PA metadata only and the AI label comes in a later version: the build gates it off
(`AIGCWatermarkSetting.isBadgeEnabled = false`), so 16.9.0 saves and exports carry no visible label and a missing label
is not a bug; the visible-watermark rows are Blocked (REQ-024, REQ-034). KF-026 (no switch UI) agrees. iOS only.
