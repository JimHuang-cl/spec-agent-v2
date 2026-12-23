# On-device run (Android)

Part of the spec-agent-v2 skill. Android runs follow every rule of `run.md`; this file is the Android side of it
(an Android run does not read `run-ios.md`). The
client is `node scripts/device-android.ts <run dir> <command>` (Appium + UiAutomator2 on the QA Sony Xperia 10 III,
adb serial HQ61563393, Android 12, 1080 × 2520; setup in README › Android phone setup).

What one product's Android build has (its debug controls, tier switch, server switch, accessibility-id style, a
feature's debug export) is in the product profile, printed by `node scripts/profile.ts <product>/<feature>
spec-agent-v2 --platform android`; read it at the segment start, with `run.md`. The bullets marked *product profile* below keep only
the rule that holds for every product. Why a rule exists is in `../HISTORY.md`.

Bullets, in order: Same commands, same files · Every action is recorded · *Drags taken as taps* · *Judging a drag* ·
New messages below the screen · One Appium server · iOS rule → Android command (keep awake, lists, Wi-Fi, phone
settings, app language, Back / Home) · Logs · *Debug controls* and build downloads · Tier without a sign-in ·
*Debug info and session export* · *Server*.

- **Same commands, same files.** `start`, `restart`, `status`, `shot`, `els`, `texts`, `source`, `tap`, `hold`, `drag`,
  `burst`, `pinch`, `id`, `lbl`, `scrollto`, `type`, `hidekb`, `clear`, `setval`, `launch`, `terminate`, `waitfor`,
  `tapif`, `expect`, `expect-not`, `do <recipe.steps>` work as on iOS, write the same `.session` and `activity.log`
  stamps, and exit 75 with `BLOCKER (device): …` when the phone is unplugged, unauthorized or PIN-locked. Coordinates
  are **pixels** (the screenshot frame), not points. `els` prints `class | resource-id | text | content-desc | x,y,w,h |
  flags`; `id` takes a resource-id (short or `<pkg>:id/…`), `lbl` / `tapif` / `waitfor` match text or content-desc.
  **Replay flows (2026-12-15).** Every press, typing and Back also records the page it was done on (the resource ids
  on screen) in actions.jsonl; `page <ids>` in a flow checks it, and `do <flow> --from N` carries a stopped flow on
  (`run.md` step 3, *Replay*).
  An app's accessibility ids may be content-descs with a prefix of their own (the product profile gives the form).
  Recipes go in `library/<product>/<feature>/android/recipes/`.
- **Every action is recorded for the AT conversion (user, 2026-12-01).** Each press, gesture, text entry, wait and
  check is appended to `<run dir>/actions.jsonl` with the case running and the element it hit (resource-id, text,
  content-desc, class, frame); the `at-conversion` skill writes the automated tests' locators from it. So name every
  row with `case <ID>` before its first step, and press by `id` or `lbl` where the element has one: `tap X Y` still
  works (it reads the page source first to name the element under the spot) but costs that read and records nothing
  when the spot has no named element.
- **Drags taken as taps (2026-10-30).** `drag` (one Appium action) and `adb input swipe` reach some views as a
  tap (a text box can open its editor instead of scrolling). Use `fingerdrag X1 Y1 X2 Y2 [steps]`
  (adb `input motionevent` DOWN, moves ~100 ms apart, UP) for text that scrolls inside its own box, and before
  filing a 「drag does X」 bug retry it with `fingerdrag`. `setval` is setText, not a paste: it skips the field's
  paste limit, so an over-limit paste is checked by hand.
- **Judging a drag (user, 2026-11-12).** A row whose Expected Result says something follows a
  gesture while it moves (the Preview shows the frame at the dragged handle, a bubble and the Preview time follow a
  knob) is judged from a recording of the whole gesture, never from one screenshot taken with the finger down (a
  screenshot can pass a preview that a recording shows stuck on older frames mid-drag).
  `record start`, the drag (`fingerdrag` with enough steps to last 2–3 s, or several drags in one
  touch for the back-and-forth rows), `record stop <ID>-drag`, then sample frames on the computer
  (`ffmpeg -i recordings/<ID>-drag.mp4 -vf fps=4 recordings/<ID>-drag-%03d.png`) and compare, frame by frame, the
  time burned into the source video (the fixtures carry one) with the handle's or bubble's time. Record the largest
  gap and how long it lasted in Actual. Pass or Fail against the delay the row names; while the spec states none
  record any visible lag with the measurements and queue the threshold as a `[PM]` question.
- **New messages below the screen (user, 2026-11-06).** A chat that pins the sent message to the
  top and lets the reply and its cards grow below it without following leaves a new card
  or its lower lines off screen and missing from the page source. Every wait or check for something new in such a
  chat taps ↓ first: `waitfor "…" --bottom` (taps ↓ each round it shows), `expect "…" --bottom`, or `bottom` on its
  own. Leave `--bottom` off only in the rows
  that test the scrolling itself, where tapping ↓ is a step of the case. The product profile names the features this
  applies to, the ↓ button's id and those rows' requirements.
- **Volume at 0 (user, 2026-12-14; `run.md` step 1).** `adb -s <serial> shell cmd media_session volume --stream 3
  --set 0` before the first test action; a row that must hear sound sets the lowest audible level (`--set 1`), then 0.
- **One Appium server (user, 2026-11-12).** `start` / `restart` start the shared Android server (port 4724) only when
  no server exists on that port, detached so it outlives the segment, on macOS and Windows (`lib/appium-server.ts`:
  a busy server is waited for, a held port is never given a second server, a lock stops two segments starting it at
  once). Never start `appium` by hand or put it in a run plan: a server started in an agent's background shell dies
  with that agent and the next segment starts another. `status` prints `Appium servers: …` and warns when a port
  has more than one; report that to the user rather than killing one.
- **iOS rule → Android command.** Segment start: `restart` (fresh UiAutomator2 server, the app in front). Keep
  the phone awake: the user turns on Developer options › Stay awake (or the longest Screen timeout) and uses no PIN
  lock. Rows in a list: `scrollto` (it also prints a row's switch state, `| row Switch on at X,Y`). Pages opened as
  fragments leave the previous page in the source; `els`, `texts`, `waitfor` and `scrollto` drop covered subtrees,
  `source` stays raw. Wi-Fi for offline cases: `wifi off|on|status` (refuses unless adb sees the phone over USB).
  Other settings a row's fixture needs (user, 2026-11-18; run step 4, no separate go-ahead, restore after the row):
  `node scripts/phone-settings.ts notifications <serial> [pkg] off|on|status` (Android 13+: POST_NOTIFICATIONS revoked
  or granted with user-set/user-fixed flags plus the POST_NOTIFICATION app-op, so the Settings switch matches; revoking
  kills the app, relaunch after `off`), `permissions <serial> [pkg] grant-all|status` (every runtime permission the app
  requests, full photo and video access included), `gallery <serial> hide|restore|status [folder…]` (moves /sdcard
  folders into `/sdcard/.spec-agent-v2-hidden/` and rescans until MediaStore lists none of their videos; `restore` puts them
  back exactly; `status` counts the videos MediaStore sees per folder). `--feature <product>/<feature>` stands in for
  the package. Each reads its result back and exits 1 when it did not take. App
  language (user, 2026-10-30): `launch --lang en|zh-Hant|ja|fr` runs the app in that language, as on iOS:
  per-app language on Android 13+, and on this Android 12 phone the system locale switched by the Appium Settings
  helper (`io.appium.settings`) without the Settings UI. The original is saved in `<run dir>/.locale-orig`; a plain
  `launch` or `locale reset` restores it (`locale status` shows it), so end every language case with one. Language
  cases run, never Blocked for the language. `appearance`, `pink …`, `ledger` and `install-wda` have no Android version
  yet. `back` is system Back, a spec exit path: test it wherever a page can be left. `home` presses Home; `activate`
  returns the app to the front without restarting it (use it after Home: `launch` force-stops the app first,
  2026-10-29). `build` prints versionName / versionCode (the run's build check).
- **Logs (run step 7 on Android).** The app logs to logcat (the product profile names its tags); its
  files are not readable over adb and the phone keeps only ~1 MB of logcat, so `logcat start` at every segment start
  (background capture of the app's uid into `<run dir>/logs/.live/`) and `pull-logs <segment>` at the segment end,
  before a reinstall and before a hand-off (into `logs/<segment>-<time>/logcat-live.txt` plus a ring-buffer dump).
  `pull-logs` restarts the capture, so **the run's last pull is `pull-logs <segment> --end`** (a phase's last segment,
  an MUI or recheck run's end, a stop or blocker that ends the run), which stops it; then `logcat status` must say
  `not running` with no other capture of the phone (`logcat stop --all` stops leftovers; `logcat start` also does).
  2026-12-11: every earlier run had left its capture writing, eight on two phones for up to 6 days.
  Logs hold server keys: they stay in the git-ignored `logs/`, eBugs cite excerpts only.
- **Debug controls (product profile).** Which debug controls an Android build has (debug overlay, fault switches,
  tier switch, log and server switches, QA menu rows that must never be tapped) is in the product profile, with the
  build it was last checked on: recheck each new build and update that paragraph. Where a build has no fault
  switch, fault rows stay Blocked `--as observability` until one ships, and failure cases otherwise need real
  failures (network loss). Without a tier switch the tier comes from the signed-in account.
  **Build downloads.** Builds come from the TR's OneDrive folder (a zip holding the APK and `Cyberlink.MD5`; the
  product profile gives the file name), installed with `adb install -r`; the agent
  downloads the TR's build without asking (user, 2026-11-05; `fixtures.md`).
  Fully automated, no popup (user, 2026-11-05): never click Download in OneDrive inside the browser pane (the app asks
  the user to approve every pane download, and the transfer stalled). Open the TR's 「OneDrive Shared Link」 in the
  pane (the user signs in once), then in the page run `fetch('/personal/sr_auto_cyberlink_com/_api/v2.0/shares/u!' +
  base64url(link) + '/driveItem/children?select=name,size,file,@content.downloadUrl')` and `curl -L` the zip's
  short-lived `@content.downloadUrl` into `~/.spec-agent-v2/android/apks/<build>/` (outside the repo; the URL carries a
  temporary token, never commit or paste it). Check the size against `size`, then the APK's MD5.
- **Tier without a sign-in (product profile).** Where the product profile gives a debug route to switch the tier
  (a subscriber switch in a debug dialog), a run never stops for the user to sign in a paid tier and a run plan
  never lists that as a user step: the agent switches the tier itself by that route, checks it on the screen the
  profile names, screenshots it and records the tier in the checkpoint. Free rows turn the switch off instead of
  signing out. Change no other option in that dialog.
- **Debug info and session export (product profile).** Where a feature has a debug switch that exports a session
  (its internal state files), the product profile says how to turn it on and the commands that pull the export
  (`debug-info on|off`, `debug-export [OUT] [--media]`, default `<run dir>/exports/`). Attach the export to the eBug
  batch folder; export without media unless the media is needed.
  Debug info stays off in test runs unless a case needs it. Export a finding's session when the finding is made,
  before any reinstall or `pm clear`: both wipe the app's History.
- **Server: Stage vs Production (product profile).** How an Android build is pointed at Stage or Production (a
  config file on shared storage, a switch), what happens when it is missing and how each server looks on screen is
  in the product profile. Whatever the switch: put it in place **before the first launch** of a fresh install,
  and confirm the server on screen at every segment start and after every (re)install.

## Credits before a run on Android

`node scripts/credits.ts <run dir>` prints what the open rows need (`run.md` › *Before a run* › *Credits*). Read the
balance in the app; when it is lower, buy packs on the Google Play test sheet with the table's purchase recipe (or by
hand once, then keep it as a recipe) under the product's purchase rule, and read the balance again. Then
`node scripts/credits.ts <run dir> --balance <N>` records the check; it exits 1 while the balance is short.
