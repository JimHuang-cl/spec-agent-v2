# AI Music Generator (Android) — what the phone and the computer need before a run

None of it can be committed. Check it before the first segment; a new row that needs something new adds it here.

## Phone, app and account
- Phone (round 1): Samsung Galaxy A53 (SM-A5360), adb serial R5CTB22S05Y, Android 15. The Samsung A55 (R5CXA1FBTFJ) may be on USB
  at the same time for another run: never touch it.
- Build: the feature (Lyria 3 form) is new in 17.1.0; 17.0.0 (2612161) still has the old tag form (KP-086). Round 1:
  17.1.0 (2612211), TR261221-0046, from the TR's OneDrive folder, in `~/.spec-agent-v2/android/apks/2612211/`.
- Old tasks for TC-160: made on 17.0.0 before updating. Round 1: 2026-12-22 12:59 on the A53, tags Acoustic (Genre), Dreamy
  (Mood), Ads & Trailers (Theme), 01:30, 2 songs. They cannot be made again once the phone is updated.
- Server: Stage (`/sdcard/cyberlink/PDR/testserver.config`; the Launcher shows a 「STAGE」 pill).
- Credits: 5 a song. A full run needs about 600; the A53's account had 24,536 on 2026-12-22 (before the TC-160 task).

## Media
- Photos: `/sdcard/Pictures/rc-opus` on the A53 (44 test photos, made for Reel Creator).
- TC-058, TC-157, TC-216: three neon night-city pictures in `/sdcard/Pictures/neon-city`, drawn by the round 1 run's
  `tools/neon-photos.py` and pushed with adb (then a media scan); on the A53 since 2026-12-22.
- TC-161, TC-164, TC-166: a description and an image the content check refuses, from RD (not provided).
- TC-165: an image of a well-known copyrighted character (not provided).

## Computer
- ffmpeg / ffprobe. The song files are on the phone in `/sdcard/Music/cyberlink/PowerDirector/AI Music Generator/` (KP-087).

## Deleting music
- Delete rows delete only songs made in the run. TC-155 deletes every song of the account, and TC-120 / TC-178 need the empty
  account it leaves: only on an account the user says may be emptied (round 1: yes, the A53's account, 2026-12-22).
