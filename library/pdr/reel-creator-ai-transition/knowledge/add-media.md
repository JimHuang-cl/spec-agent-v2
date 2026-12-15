# Add Media

## KF-004 An unusable photo is refused after the tap and blocks the grid
- kind: quirk · platform: android · use: run · tags: add-media, photo, limits, automation, test-data
- source: Reel Creator AI Transition Android run 2026-12-04-r1-full O-5 (R1-b, TC-034, TC-051); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-034 (inbox I-189) · verified: 17.0.0 build 2612101 (2026-12-11)

Tapping a photo outside the limits opens 「Please choose another media file」 (Resolution 8000*6000px ~ 300*300px,
Aspect ratio 1:2.5 ~ 2.5:1, ✓/✗ for each); while it is up further grid taps do nothing. Close it before the next pick,
and keep out-of-limit fixtures hidden so they do not sort first.
The dialog is not in the UiAutomator tree (`els` shows nothing while it is up): read it from a screenshot.

