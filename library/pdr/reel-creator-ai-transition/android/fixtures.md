# Reel Creator — AI Transition templates (Android) — what the phone needs before a run

None of this can be committed. Check it before the first segment; a new row that needs something new adds it here.

## Phone, app and account
- **R2 build (user, 2026-12-11, REQ-008):** 17.0.0 (2612101), TR261210-0057 (`CL_Deluxe.17.0.0.2612101_DRA261203-01_R3.zip`, MD5 checked), installed with `adb install -r` on the A55 over 2612041 on 2026-12-11 11:27 (data kept, release-signed). Stage config present.
- **Phone change (user, 2026-12-07):** R1-a ran on the A53; from R1-b on the run uses the Samsung Galaxy A55
  (SM-A5560), adb serial R5CXA1FBTFJ, Android 17, 1080 × 2340, signed in as PDRA (qaapp.pdra@gmail.com), build 17.0.0
  (2612041) release-signed (timings count), Stage. The A53 could not be signed in again after R1-a's `pm clear` resets:
  Google sign-in finished in Chrome but the app answered 「Account Not Found: Looks like you signed in with a different
  account」. The A53 lines below are kept for R1-a's record. The A55 held about 89 credits on 2026-12-04 (Opus run);
  buy credits only through the Google Play test sheet (product rule), and on the A55 Generate failed for the Opus
  templates with 「An error has occurred」 (checkFeatureCredit JsonSyntaxException, 2026-12-04).
- Phone: Samsung Galaxy A53 (SM-A5360), adb serial R5CTB22S05Y, Android 15, 1080 × 2400. On USB, Stay awake on,
  no PIN (swipe-up lock only: wake and swipe up if the lock screen shows). A second Samsung (A55, R5CXA1FBTFJ) is
  also on adb: every command goes to R5CTB22S05Y (`.serial` in the run folder).
- Build: 17.0.0 (2612041), TR261204-0027, from the TR's OneDrive folder (MD5 checked). The A53 held a debuggable
  build re-signed with the QA key, so the TR APK was re-signed the same way and installed over it with the data kept
  (`SPEC_AGENT_V2_ANDROID_KEYSTORE=~/.casebook/android/phd-qa-debug.jks node scripts/android-viewdump.ts prepare
  --serial R5CTB22S05Y --apk <apk>`). A debuggable build runs slower: timings are recorded but do not count.
  Check `device-android.ts <run dir> build` reads 2612041 at the run start.
- Server: Stage (`/sdcard/cyberlink/PDR/testserver.config` present; Launcher content-desc `[AID]Stage_Server`, yellow
  top bar). Confirm at every segment start and after every `pm clear`.
- Account: the account already signed in on the A53 (read it and its tier from Mine at the first segment). After a
  `pm clear` sign in again with the phone's Google account button, never a password.
- Credits: 28,134 on 2026-12-04. Spend what rows need (about 15 generations across R1). A balance below a template's
  price cannot be reached on this account (TC-059, TC-060, TC-061, TC-132 Blocked test-data).

## Media
- Gallery: about 355 photos. Rows need at least 12 photos of different subjects in Recents and one video (to see that
  videos are hidden on a photo template). On 2026-12-14 the newest photos on the A55 (All, by date) were synthetic
  colour-bar images, so grid picks get no 「different subjects」: generation rows pick from an album such as Camera (R3 O-6).
  **TC-058 (2026-12-15, RE1):** run it twice, once with ten ordinary photos (all ten are shown) and once with one colour-bar image
  among the ten (`rc-photo-21.jpg`, album rc-opus: left out of the Memory Quest reel on 2612101, KP-267); note every pick.
- TC-034: unusual photos (a very large one over 8000 px, a panorama, a tiny one, HEIC, a GIF): the run makes or pushes
  them into `/sdcard/Pictures/spec-agent-v2/` and rescans; note which were added in the checkpoint.
  Between runs the seven `rc-unusual-*` files are kept hidden on the A55 in
  `/sdcard/.casebook-hidden/Pictures__spec-agent-v2`: `phone-settings.ts gallery restore|hide Pictures/spec-agent-v2`
  brings them back and hides them again (2026-12-11, inbox I-190).
- Editor entries (R1-d): a saved project with one photo on the main track and one photo on an overlay track, made by
  the first editor row if none exists.
- TC-066: a photo the moderation refuses (from RD): not available, Blocked.

## Settings the run changes (and restores)
- Reel Creator's first-entry Demo page: already seen once on 2026-12-04 (build check). TC-001, TC-003 and TC-122 reset
  with `adb shell pm clear` (pull logs first; sign in again; Stage config is on shared storage and survives).
- Wi-Fi: TC-007, TC-023, TC-065 turn Wi-Fi off and back on (`device-android.ts <run dir> wifi off|on`).
- Photo access: TC-035 sets it to none and restores it (`phone-settings.ts permissions`).
- App language: TC-051 in Traditional Chinese (`launch --lang zh-Hant`, then `locale reset`).
- Notifications: TC-071 needs them allowed for PowerDirector (`phone-settings.ts notifications … status`).
- Logs: `device-android.ts <run dir> logcat start` at each segment start, `pull-logs <segment>` at its end.
