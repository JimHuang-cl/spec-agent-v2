# Observations — R2 (2026-12-11, build 2612101, Samsung A55)

- **O-1 (TC-013, TC-005).** Today's Stage CMS shows only two Reel Creator theme rows, Cinematic and Transitions; the
  「Photos & Videos」 themes R1 saw (Trending, Year-End Recap, Daily, Sport; Paper Play, Color Rush …) are gone, so no
  range template exists to stand in for 「2-10 Photos」 (R2 uses Snap & Sway, 6 Photos). Evidence: screenshots/TC-002-step2.png.
- **O-2 (TC-013, TC-014).** On 2612101 only the first card of each Home row plays when opened from the Home
  (One-Take Shot, Selfie Shake). Every other card opened from the Home (Handheld Camera, Micro Cinema, Outfit Recap,
  Snap & Sway, Travel Recap) stays on its still cover with no video, timeline or sound, and no ExoPlayer is started;
  the same template reached by a swipe inside the preview plays. Evidence:
  recordings/TC-013-open2.mp4, TC-013-play-check.mp4, screenshots/TC-013-outfit-direct-15s.png.
- **O-3 (TC-018).** The preview's volume icon and the template's sound disagree after swipes between templates
  (unmuted icon over a silent track, muted icon over sound; the first tap after a swipe can change nothing). Sound
  read from `dumpsys media.audio_flinger` (the app's track volume 0 / -inf). Evidence: screenshots/TC-018-*.png.
- **O-4 (TC-035, TC-041, TC-047).** The Stage CMS's Reel Creator rows change between launches: R2-a and the first
  half of R2-b (12:01–12:16, one app process since 11:5x) saw only Cinematic and Transitions (O-1); after the
  relaunch for TC-035 (12:17, `launch --lang en-US`) the Home showed Trending (Latte Days, Cafe Files, Neon Old Town…),
  Year-End Recap (Yearly Recap, Gold Night, Memory Quest…), then Cinematic, so the 「Photos & Videos」 templates are
  back. Rows marked Blocked for O-1 were re-run on them. Evidence: screenshots/waitfor-timeout-20261211-121711.png.
- **O-5 (TC-052, TC-062; contradicts KP-189, KP-125).** On 2612101 the 「Photos & Videos」 (CreativeReel) templates
  generate on Stage: Memory Quest ◆70, ten photos, 12 min 16 s from Generate to the push, 1080 × 1920 60.0 s with
  audio; R1's 「An error has occurred」 (DRA262612P0080) is gone, though `checkFeatureCredit … JsonSyntaxException` is
  still logged at each Generate. Its task card is named 「Memory Quest」 with no running number (KP-125 says 「<template>
  01」), shows no 「N minutes left …」 and a progress bar at 0.0 until 「View」, and the app logs no create-session,
  upload or apply line for it (only the FCM push and DownloadUriTask). Add Media for Memory Quest enables Next only from
  10 files (counter 「n/40 files · Video 00:00 / 05:00」). The saved file is named 「ReelCreator_<oid> - <ms>.mp4」 (still
  in Movies/cyberlink/PowerDirector/Video Enhance/, KP-099). Evidence: screenshots/TC-052-*.png, TC-062-poll-*.png.
- **O-6 (TC-088, TC-091, TC-094).** After a generation started from an editor entry (Global AI Magic, Photo or PIP
  Photo toolbar › Reel Creator) and Back / ‹ to the editor, the editor's time reads past the project's end:
  「00:10/00:05」 after TC-088, 「00:07/00:05」 after TC-091 and TC-094, playhead drawn after the clips. The project
  itself is unchanged (both photos, 00:05, selection kept); Play then starts at 00:00 and plays to 00:05. Entering
  and leaving Reel Creator without generating (TC-086, TC-089, TC-092) left the time inside the project. 3 of 3.
  Evidence: screenshots/TC-088-3editor.png, TC-091-3editor.png, TC-094-3editor.png.
- **O-7 (segment start, R2-d).** The PDRA account was Free at 14:01 (Pro test subscription lapsed since R2-c); a
  「Christmas Special」 subscription paywall opened by itself at the relaunch (KP-074). R2-d's rows need no tier, so the
  segment ran on Free; credits came from a Credit Pack 200 on the Play test sheet. On Free the credit pill on the
  preview page stayed 262 while TC-084's first task was charged and refunded (KP-008).
