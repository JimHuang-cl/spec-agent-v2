# Add Media

## KF-004 An unusable photo is refused after the tap and blocks the grid
- kind: quirk · platform: android · use: run · tags: add-media, photo, limits, automation, test-data
- source: Reel Creator AI Transition Android run 2026-12-04-r1-full O-5 (R1-b, TC-034, TC-051); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-034 (inbox I-189), Reel Creator AI Transition Android run 2026-12-14-r4-full TC-034; Reel Creator AI Transition Android 2026-12-15-r6-full TC-034; Reel Creator AI Transition Android run 2026-12-16-r7-full TC-034 · verified: 17.0.0 build 2612101 (2026-12-16)

Tapping a photo outside the limits opens 「Please choose another media file」 (Resolution 8000*6000px ~ 300*300px,
Aspect ratio 1:2.5 ~ 2.5:1, ✓/✗ for each); while it is up further grid taps do nothing. Close it before the next pick,
and keep out-of-limit fixtures hidden so they do not sort first.
The dialog is not in the UiAutomator tree (`els` shows nothing while it is up): read it from a screenshot.


## KF-010 A 「Photos & Videos」 Add Media shows its panel at 0 picks
- kind: fact · platform: android · use: run · tags: add-media, panel, templates
- source: Reel Creator AI Transition Android run 2026-12-14-r3-full O-7, TC-035 (inbox I-198); TR261211-0046 verify S1, A53 (inbox I-226); Reel Creator AI Transition Android 2026-12-15-r6-full TC-028–029, O-3 (I-259); Reel Creator AI Transition Android run 2026-12-16-r7-full TC-027 – TC-031 · verified: 17.0.0 build 2612111 (2026-12-14), 17.0.0 build 2612101 (2026-12-16)

A 「Photos & Videos」 template's Add Media (Memory Quest) shows its bottom panel before any pick: 「0/40 files · Video
00:00 / 05:00」 with Next. Photo-count templates (Cinematic, Transitions) show no panel until the first pick
(DRA262612P0083). On Snap & Sway, `mediaPickerStoryboardTip` reads 「1 clip selected」 then 「2 clips selected」 on
2612101 (A55), and 「Select 6 photos (n/6)」 on 2612111 (A53, DRA262612P0090). Next stays grey
until 6, and a 7th pick shows 「Up to 6 photos for this template.」 The panel hides the grid from `els` (Opus KF-012).
