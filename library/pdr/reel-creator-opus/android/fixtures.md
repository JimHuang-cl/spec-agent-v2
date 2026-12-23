# Reel Creator — Opus5.5 templates (Android) — what the phone needs before a run

None of this can be committed. Check it before the first segment; a new row that needs something new adds it here.

## Phone, app and account
- **Sony run (user, 2026-12-15, REQ-024):** R4 runs on the Sony Xperia 10 III (XQ-BT52), serial HQ61563393, build 17.0.0
  (2612101, TR261210-0057) installed fresh after an uninstall (`install -r` refused: the Sony's 16.9.0 had another signature); Stage config present; media pushed 2026-12-15 (M = 300 s). System language English (United States) first, Thai second, kept so after the run (user, 2026-12-16); `launch --lang` fails on the Sony, switch in Settings.
- Phone: Samsung SM-A5560 (Galaxy A55) on adb, serial R5CXA1FBTFJ (user, 2026-12-04). A second Samsung (SM-A5360,
  R5CTB22S05Y) is often plugged in too: every device command goes to the run folder's `.serial`.
- Build: 17.0.0 (2612041), TR261204-0027 (its RD note: the Reel Creator flow rewritten), from the TR's OneDrive folder
  (`CL_Deluxe.17.0.0.2612041_DRA261203-01.zip`, APK MD5 checked), installed with `adb install -r` over 16.9.0 (2612021)
  on 2026-12-04. Check `device-android.ts <run dir> build` reads 2612041 at each segment start.
- Server: Stage (`/sdcard/cyberlink/PDR/testserver.config` present, yellow Launcher top bar). Keep it in place across every
  `pm clear` (TC-003, TC-010, TC-011, TC-126): those rows put it back before the relaunch.
- Account: the account signed in on the Samsung (read it and its tier from Mine at the first segment). After a `pm clear`
  sign in again with the phone's Google account button, never a password; if that fails, sign-in goes to the user.
- Credits: R1 generates about 18 reels (TC-057 – TC-063, TC-053 / TC-055 if such templates exist, one per editor entry,
  five for TC-084), then spends down below the price for TC-064. Spend what the rows need (AGENTS.md › Credits). TC-065
  buys the smallest pack only on a Google Play sheet that shows a test purchase (product rule).

## Media (gallery fixture set)
Made by `node library/pdr/reel-creator-opus/fixtures/make-media.ts [--m <s>] --push R5CXA1FBTFJ` into
`~/.spec-agent-v2/reel-creator-opus/media/` (never committed), pushed 2026-12-04 to `/sdcard/Movies/rc-opus/` and
`/sdcard/Pictures/rc-opus/`:
- 42 photos `rc-photo-01 … 42` (1080 × 1920; 15–42 added in R1-b with `--photos 42`, since {N} = 40 needs {N} + 2; remade by hand with ffmpeg on a grey base in the raw-commands test of 2026-12-09),
  `rc-photo-9000px.jpg` (9000 × 6000) and `rc-photo-heic.heic`.
- Twelve 5-s clips `rc-vid-5s-01 … 12`, `rc-vid-3s`, `rc-vid-6s`, `rc-vid-1s`, `rc-vid-0.5s` (720 × 1280, 30 fps),
  `rc-vid-m-minus10` / `rc-vid-m` / `rc-vid-m-plus1` (made for {M} = 20 s: 10 s, 20 s, 21 s), `rc-vid-30min` (640 × 360,
  15 fps), `rc-vid-4k30` and `rc-vid-4k60` (3840 × 2160, 5 s). Each clip has its own hue and a running counter.
- {M} read in R1-b TC-024: **05:00** ({N} = 40, minimum 10 files) on every photos & videos template; the M clips were
  remade and pushed for M = 300 s (04:50 / 05:00 / 05:01) on 2026-12-04. If a later build shows another total, remake the three M clips with `--m <M> --only
  rc-vid-m-minus10,rc-vid-m,rc-vid-m-plus1` and push before TC-033. No ProRes / AV1 clip (TC-038 says so if the phone has none).
- Moderation fixture (TC-071): none; Blocked (test-data) until RD gives one.

- SM-A5360 (A53): the whole rc-opus set (22 videos, 44 images, M = 05:00) pushed 2026-12-16 for R4, build 2612151 (TR261215-0049).
  The set is two albums of the same name (videos, photos): use the album 「All」 when a row needs both on the All tab (KF-008).
  TikTok is not installed there: TC-077 and TC-081 need a phone with it (KP-273). After Wi-Fi off and on, check that the phone
  is back on 17F-QAAPP-2.4G, not 17F_QA_Wifi_5G. TC-064, TC-065, TC-066 and TC-136 need an account with fewer than 90 credits.
- SM-A5360 (A53, TR261211-0046 verify, 2026-12-14): no rc-opus media then; `/sdcard/Pictures/rc-verify/rcv-photo-01..40.jpg`
  and `/sdcard/Movies/rc-verify/rcv-clip-1..4.mp4` (made by that run's `tools/make-rc-verify-media.py`) head Add Media
  (Video: V3 V4 V1 V2). Plain numbered solid colours generated Paper Play with no moderation failure. On the A53 the
  bottom panel's top is y 1856 once something is picked (inbox I-206).

## Editor project (entry Sections)
- A saved project with one photo on the main track and one photo on an overlay track, opened from the Launcher's Project
  tab. Made by R1-e's first editor row from the rc-opus photos when the phone has none; the rows leave it unchanged.

## Settings the run changes (and restores)
- Wi-Fi: TC-007, TC-022, TC-070 turn it off and back on (`device-android.ts <run dir> wifi off|on`, USB only).
- Media access: TC-040 (`phone-settings.ts permissions`); notifications: TC-076 (`phone-settings.ts notifications`).
- App language: TC-056 and the Traditional Chinese generation rows' UI stay English; only TC-056 runs `launch --lang zh-Hant`,
  then `locale reset`.
- Logs: `device-android.ts <run dir> logcat start` at each segment start, `pull-logs <segment>` at its end.
