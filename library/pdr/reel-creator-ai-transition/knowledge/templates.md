# Templates and the preview

## KF-001 Stage's Cinematic and Transitions templates
- kind: fact · platform: android · use: analysis, run · tags: templates, cms, stage, test-data, label
- source: Reel Creator AI Transition Android run 2026-12-04-r1-full O-2 (R1-a, TC-005, TC-013, TC-014); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-005, TC-015 (same Cinematic and Transitions names and order); Reel Creator AI Transition Android run 2026-12-14-r3-full O-1, TC-005 (inbox I-196); TR261211-0046 verify S3, A53 (inbox I-210); Reel Creator AI Transition Android run 2026-12-15-r5-full TC-027, TC-033; Reel Creator AI Transition Android run 2026-12-16-r7-full TC-005 · verified: 17.0.0 build 2612111 (2026-12-14); 17.0.0 build 2612101 (2026-12-16)

Cinematic: One-Take Shot, Handheld Camera, Micro Cinema, Time Lapse, Fast Cut (「1 Photo」 0:08), Horror Movie (「1 Photo」
0:10). Transitions: Selfie Shake (「4 Photos」 0:04), Outfit Recap (「4 Photos」 0:10), Snap & Sway (「6 Photos」 0:06), Travel
Recap (「3 Photos」 0:10), Walking Shift (「6 Photos」 0:06), One Shot Flow (「4 Photos」 0:10). No template is labelled
「2-10 Photos」: range templates read 「Photos & Videos」 (Paper Play stands in, TC-013). Template lists are CMS data.
On 2026-12-14 the order changed: Cinematic Micro Cinema, Handheld Camera, Fast Cut, One-Take Shot, Horror Movie, Time
Lapse; Transitions Selfie Shake, Travel Recap, Outfit Recap, One Shot Flow, Walking Shift, Snap & Sway. The order was the same on 2026-12-16. Read it
at each run start; the preview pager is vertical (five swipes up from the first card reach the sixth).

## KF-002 The preview's mute is kept per template
- kind: fact · platform: android · use: run · tags: preview, audio, mute
- source: Reel Creator AI Transition Android run 2026-12-04-r1-full O-3 (TC-018, Q-6: the spec is silent); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-018; Reel Creator AI Transition Android run 2026-12-15-r5-full TC-018 · verified: 17.0.0 build 2612101 (2026-12-15)

Muting one template's preview does not mute the others: each template keeps its own mute state while the session lasts
(Paper Play muted, Color Rush unmuted, back on Paper Play still muted). Set the state on the template a row checks.

## KF-003 Back from a 1-photo template's preview page opens Add Media
- kind: fact · platform: android · use: run · tags: preview, navigation, back
- source: Reel Creator AI Transition Android run 2026-12-04-r1-full O-6 (R1-b, Micro Cinema, TC-045); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-127, Reel Creator AI Transition Android run 2026-12-14-r4-full TC-127; Reel Creator AI Transition Android run 2026-12-15-r5-full TC-127 · verified: 17.0.0 build 2612101 (2026-12-15)

System Back and ‹ on the preview page of a 「1 Photo」 template return to Add Media first, not to the template preview.

## KF-008 Long template descriptions are cut without 「More」 in other languages too
- kind: risk · platform: android · use: run, ebug · tags: mui, templates, description, truncation
- source: Reel Creator AI Transition Android run 2026-12-10-mui TC-099 (ESP), TC-112 – TC-116 (PLK, TRK; inbox I-176) · verified: 17.0.0 build 2612041 (2026-12-10)

A template description longer than two lines is cut with 「…」 and no 「More」 (TC-019's defect) in every language whose
text runs long: ESP Walking Shift 「…mientras el fondo …」, PLK both templates (and PLK's Walking Shift name cut on one
line), TRK Walking Shift; CHT / CHS / JPN / KOR fit in two lines.

## KF-009 Only each Home row's first card plays when opened from the Home
- kind: quirk · platform: android · use: run, ebug · tags: home, preview, playback, templates
- source: Reel Creator AI Transition Android run 2026-12-11-r2-full O-2, TC-013 (defect), TC-014 (inbox I-186, I-187); Reel Creator AI Transition Android run 2026-12-14-r3-full O-1 (inbox I-196); Reel Creator AI Transition Android run 2026-12-15-r5-full TC-012, TC-013 · verified: 17.0.0 build 2612101 (2026-12-15)

On 2612101 a template opened from its Home card plays only if it is the row's first card (One-Take Shot, Selfie Shake);
every other card (Handheld Camera, Micro Cinema, Outfit Recap, Snap & Sway, Travel Recap) stays on its still cover (no
video, no `seek_bar_timeline`, no sound, no ExoPlayer start) until reached by a swipe inside the preview. Rows that need
a playing preview open the row's first card and swipe to the template.
