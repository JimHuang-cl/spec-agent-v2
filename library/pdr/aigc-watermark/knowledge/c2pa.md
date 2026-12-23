# C2PA manifests

## KF-001 Providers sign their raw files; every save re-signs as CyberLink
- kind: fact · platform: android · use: analysis, run, ebug · tags: c2pa, provider, save
- source: AIGC Watermark Android run 2026-11-17-r1-full O-3, O-14; AIGC Watermark Android run 2026-11-23-r2-changed O-1; corrected by AIGC Watermark Android run 2026-12-01-r5-full O-3 (SM-A5560) · verified: 16.9.0 build 2611301 (2026-12-02); raw files 2611193 (2026-11-23)

The providers' raw files (app cache, /sdcard/Android/data/<pkg>/files/…) carry their own valid C2PA manifests: Google
(「Google Media Processing Services」, SynthID) for Text to Image, AI Art and Gemini Omni Flash; Kling AI (「Kling AI
C2PA Claim Signing」) for Kling O3 and Kling Motion Control, although the sheet lists Kling as 無簽章; BytePlus
(BytePlus_ModelArk) for Cinematic Reel; CyberLink for Wan 2.2 Animate, AI Anime Video and Talking Avatar. Every save
replaces the provider manifest with one CyberLink manifest: video saves since 2611193, Text to Image and AI Art since
2611301 (Off `trainedAlgorithmicMedia`, On `compositeWithTrainedAlgorithmicMedia`, no Google ingredient;
DRA262611P0218 no longer reproduces). On 2611193 they kept Google's file unchanged when saved On. Input for Q-12.

## KF-002 Text to Image's model name and its file's signer differ
- kind: question · platform: android · use: analysis, ebug · tags: c2pa, provider, text-to-image, ai-art
- source: AIGC Watermark Android run 2026-11-17-r1-full O-4 · verified: 16.9.0 build 2611161 (2026-11-17)

Text to Image's default model reads 「GPT-Image-2.6 Sunburst」, yet its raw file's manifest says 「Created by Google
Generative AI.」; AI Art's raw file is Google's too, where the sheet assumes Flux. Which effect each path calls is for
RD (Q-12); do not assert a vendor from the model name.

## KF-003 digitalSourceType looks swapped between Off and On saves
- kind: question · platform: android · use: analysis, ebug · tags: c2pa, digitalsourcetype
- source: AIGC Watermark Android run 2026-11-17-r1-full O-8; AIGC Watermark Android run 2026-11-23-r2-changed O-13; AIGC Watermark Android run 2026-12-01-r5-full O-3, O-16 · verified: 16.9.0 build 2611301 (2026-12-02)

In the CyberLink manifest the Off save (label burned in) says `trainedAlgorithmicMedia` while the On save (no label,
unedited) says `compositeWithTrainedAlgorithmicMedia` (Image to Video). On 2611193 every Off video save says `trainedAlgorithmicMedia` except the AI Storytelling
export, which says `compositeWithTrainedAlgorithmicMedia`. No row checks the value; a question for RD
and a spec-addition candidate. On 2611301 the same split for Text to Image and AI Art saves; the timeline assets: KF-010.

## KF-007 CLC2PA signs CyberLink only and replaces the provider's manifest
- kind: rule · authority: team · platform: both · use: analysis, run, ebug · tags: c2pa, clc2pa, provider, switch
- source: RD Sean Kao on DRA262611P0220 / P0221 (NAB, 2026-11-19/20); Pike via Remus Chiang on Jira PDRA-649; AIGC Watermark Android run 2026-11-23-r2-changed (every R2 save); AIGC Watermark Android run 2026-12-01-r5-full O-3, O-15, O-16; AIGC Watermark iOS run 2026-12-09-r2-full (every image and video save, KF-021); AIGC Watermark iOS run 2026-12-17-r3-full (every image and video save) · verified: 16.9.0 build 2611301 (2026-12-02); iOS 16.9.0 build 190163 (2026-12-18)

Since CLC2PA 1.0.1012 the app signs every saved AI result with CyberLink's manifest alone: one `c2pa.created` action
with `digitalSourceType`, no ingredient and no provenance chain; a manifest the provider's file already carries
(Google, Kling, BytePlus…) is replaced. This holds for effects the sheet marks 無簽章 too, and 「Remove AIGC
Watermark」 does not change it (the switch is UI only). On 2611193 Text to Image and AI Art saved On still kept Google's
manifest; 2611301 re-signs them too (KF-001). A save that keeps a provider's manifest is a finding. On iOS AI Music
songs keep Google's manifest by design (KF-023, KF-027). Supersedes the reading in KF-001 that the sheet decides whether a save is signed.

## KF-008 AI Music Generator songs carry no C2PA manifest
- kind: fact · platform: android · use: analysis, run, ebug · tags: c2pa, ai-music, audio
- source: AIGC Watermark Android run 2026-11-23-r2-changed TC-119 (Fail, drafted ISS-AWA-17), TC-063; R1 2026-11-17-r1-full; corrected by AIGC Watermark Android run 2026-12-01-r5-full O-15, TC-119 (inbox I-045) · verified: 16.9.0 build 2611301 (2026-12-02)

Songs written by AI Music Generator (switch Off and On, app and Music-folder copies alike) give c2patool 「No claim
found」 (2611301 too), and libclc2pa is not loaded when they are written. Spec R-050 / PDRA-649 expect a CyberLink
manifest (a defect). A photo + song project exported Off wrote no claim on 2611193; on 2611301 it carries one CyberLink
manifest (`compositeWithTrainedAlgorithmicMedia`), Off and On (KF-005).

## KF-009 Editor exports with AI content carry one CyberLink manifest
- kind: fact · platform: android · use: analysis, run, ebug · tags: c2pa, editor, export, switch
- source: AIGC Watermark Android run 2026-11-26-q1-questions TC-157 / TC-158 (inbox I-003); AIGC Watermark Android run 2026-12-01-r5-full O-15, O-17 · verified: 16.9.0 build 2611301 (2026-12-02)

An editor export holding AI content (AI Text to Speech, AI Anime, an Image to Video result in Full Editor; an AI Music song on 2611301) carries one
CyberLink-signed manifest: one `c2pa.created`, `compositeWithTrainedAlgorithmicMedia`, no ingredient, with 「Remove
AIGC Watermark」 Off and On alike; the switch only removes the visible label (KF-007). Whether that is wanted is Q-13,
awaiting PM (ISS-AWA-19 draft): not an expectation yet.

## KF-010 Timeline AI assets carry a CyberLink manifest, except Voice Changer's
- kind: fact · platform: android · use: analysis, run, ebug · tags: c2pa, editor, assets, voice-changer, text-to-speech
- source: AIGC Watermark Android run 2026-12-01-r5-full O-16, TC-123 – TC-127 (inbox I-046) · verified: 16.9.0 build 2611301 (2026-12-02)

Each editor timeline AI tool keeps its generated asset as a readable file (paths: KP-167), so Q-13's assumption that
「the asset stays inside the project」 no longer holds. c2patool on 2611301: AI Anime Video, AI Cartoon and AI Sketch
assets (`compositeWithTrainedAlgorithmicMedia`) and AI Text to Speech (`trainedAlgorithmicMedia`) carry one CyberLink
manifest (「CyberLink C2PA」, Valid); the AI Voice Changer m4a has none (「No claim found」, TC-126 Fail, candidate eBug).

## KF-021 iOS saved results carry one CyberLink manifest
- kind: fact · platform: ios · use: analysis, ebug · tags: c2pa, save, digitalsourcetype
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-5, O-8, O-11, O-12, O-15, O-21, O-23, O-33 (inbox I-071, I-073, I-076); AIGC Watermark iOS run 2026-12-17-r3-full O-8, TC-088 – TC-120, TC-160 – TC-235 (inbox I-328, I-333, I-334) · verified: 16.9.0 build 190163 (2026-12-18)

Every saved image and video result (Text to Image, AI Art, Image to Video, Text to Video, Video Edit by Chat, Character
Motion Swap, Cinematic Reel, AI Anime Video, Talking Avatar, Video Object Removal) has one valid manifest, claim
generator 「PowerDirector」 (16.8.6, 16.9.0), one `c2pa.created`, no ingredient (also from a CyberLink-signed input).
Save-button files say `trainedAlgorithmicMedia`; automatic Photos copies (KP-200) say `compositeWithTrainedAlgorithmicMedia`
on 16.9.0 (on 16.8.6 R2-d composite, later trained); Video Object Removal's 「Save Result」 (on 16.9.0 byte-identical to
its automatic copy) and the AI Storytelling export say composite.

## KF-022 iOS editor exports: a manifest only with AI content
- kind: fact · platform: ios · use: analysis, ebug · tags: c2pa, editor, export, switch
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-14, O-17, TC-060, TC-334 (inbox I-092); AIGC Watermark iOS run 2026-12-17-r3-full R3-l exports, TC-154, TC-260 – TC-305, TC-334 · verified: 16.9.0 build 190163 (2026-12-18)

An export holding AI content (Text to Speech, AI Voice Changer, AI Anime Video, AI Style Transfer, an AI song) carries
one CyberLink manifest, `compositeWithTrainedAlgorithmicMedia`, switch Off and On; a project with no AI content (video
+ text + sticker) exports with none (「No claim found」). Each signed file has a new signing-certificate serial number.

## KF-023 iOS AI Music songs keep Google's manifest
- kind: fact · platform: ios · use: analysis, ebug · tags: c2pa, ai-music, audio, provider
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-14, O-32, TC-117, TC-118 (inbox I-087); AIGC Watermark iOS run 2026-12-17-r3-full TC-117, TC-118, TC-310, TC-316, TC-322 (inbox I-334) · verified: 16.9.0 build 190163 (2026-12-18)

A song (MP3 in the app container, KP-214) carries one manifest signed by Google LLC (「Created by Google Generative AI.」
+ 「Applied imperceptible SynthID watermark.」, `trainedAlgorithmicMedia`) and no CyberLink manifest, switch Off and On;
no audible clip or other label. Unlike KF-007's replace rule; Android songs have no manifest at all (KF-008).
Ruled by design (NAB): KF-027.

## KF-027 iOS AI Music songs are not signed by the app, by design
- kind: decision · platform: ios · use: analysis, run, ebug · tags: c2pa, ai-music, audio, provider
- source: eCL DRI261900P0004 comments, read at the R3 wrap-up 2026-12-18 (RD Sean Kao 2026-12-10; closed NAB 2026-12-11; inbox I-354); AIGC Watermark iOS run 2026-12-17-r3-full TC-117, TC-118; AIGC Watermark iOS run 2026-12-18-r4-full O-6, TC-117, TC-118 (4 songs, Google manifest only) · verified: 16.9.0 build 190163 (2026-12-21)

DRI261900P0004 (R2 ISS-AWA-35: songs carry Google's manifest, not CyberLink's) is NAB: a song downloaded from AI Music
Generator is by design not signed by the app; it goes through the app's C2PA signing only when put on the timeline and
exported as a video (KF-022). A song keeping Google's manifest (KF-023) is expected on iOS, not a finding; TC-117,
TC-118, TC-310, TC-316 and TC-322, which expect a CyberLink manifest on the song, change at the next draft.

