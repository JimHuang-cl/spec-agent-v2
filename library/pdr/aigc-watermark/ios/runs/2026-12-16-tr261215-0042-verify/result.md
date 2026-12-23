# Result — verify TR261215-0042, DRI261900P0005 (2026-12-16)

Account: Not signed in (Free) — Launcher ☰ shows 「User Sign in」 (Sign In form empty), Mine shows Free (user ruling
2026-12-16: iOS runs stay signed out).
Device: QA iPhone 16 Plus (00008140-00117D2C210B001C), iOS 18.5 (22F76) per devicectl, on USB (wired).
Build: PowerDirector 16.9.0 (190146), installed over 189872 from TestFlight (nothing uninstalled). Developer Server.
Model: Vidu Q3 for every generation (12 credits each); photo IMG_9547.JPG; prompts typed (Generate is disabled with an
empty prompt).

## Steps

0. Setup: `device.ts restart` kept WDA; `first-launch` closed the IAP page. Credits 0 → `app-setup.ts topup --confirm`:
   first try stopped at iOS 「Apple Account Verification」 (16.9.0.190146_DRI261900P0005_00-topup-password.png, Not Now); after the user
   handled it, the retry showed Apple's sandbox sheet (「You will not be charged」, setup-topup-sheet.png) and bought
   the 2000 pack: balance 0 → 2000 (16.9.0.190146_DRI261900P0005_00-credits.png).
   Photos baseline over AFC (tools/afc.cjs, photos-baseline.txt): newest camera-roll file /DCIM/109APPLE/IMG_9547.JPG
   (2026-11-30); the Add Media picker shows the same newest item (16.9.0.190146_DRI261900P0005_00-photos-baseline-picker.png).
1. Filed path: New Project, IMG_9300.MP4, Next (16.9.0.190146_DRI261900P0005_01-editor.png) › AI Magic › Image to Video › Try it now, Vidu Q3
   (16.9.0.190146_DRI261900P0005_01-models.png), photo, prompt (16.9.0.190146_DRI261900P0005_01-before-generate.png), Generate 14:59:47 › AI Processing Notice
   「I Agree」 › task list 「Custom 1 · Processing… 5 minutes left」 (16.9.0.190146_DRI261900P0005_01-generating.png) › back › back to the
   editor (16.9.0.190146_DRI261900P0005_01-back-in-editor.png). Waited in the editor to 15:16 without Save (16.9.0.190146_DRI261900P0005_01-editor-waiting.png,
   16.9.0.190146_DRI261900P0005_01-editor-after.png); the task list then showed Custom 1 done with View (16.9.0.190146_DRI261900P0005_01-tasklist.png). **Photos
   newest still IMG_9547.JPG** (AFC at 15:07, 15:16, 15:18). Same with generations 3 and 4 (15:26, 15:29) waiting in
   the editor: no Photos write (16.9.0.190146_DRI261900P0005_01-editor-no-write.png).
2. Task-done notification and its View: in the editor no banner appeared (a 3-per-second screenshot burst for 2 min
   over generation 4 showed no change; 16.9.0.190146_DRI261900P0005_02-editor-no-banner.png). On the Launcher the banner shows ~45 s after
   Generate: 「Good news! Your Image to Video task has been completed. Tap here to view your results.」 with Close /
   View (16.9.0.190146_DRI261900P0005_02-notification.png, generation 11 at 15:55:39). Tapping View opened the result at once, the right
   one (Description = that generation's prompt), with no download wait (16.9.0.190146_DRI261900P0005_02-from-banner.png), and it played to
   00:04/00:04 (16.9.0.190146_DRI261900P0005_02-banner-playing-a.png, -b.png). The task list's View on Custom 1 did the same
   (16.9.0.190146_DRI261900P0005_02-result.png, 16.9.0.190146_DRI261900P0005_02-playing.png, -b). **Photos newest still IMG_9547.JPG** after each.
   (Generation 10's tap on the banner landed on the Launcher's 「Turn one photo to cinematic reel」 banner
   behind it — the device.ts tap came too late, 16.9.0.190146_DRI261900P0005_02-tap-went-to-reel.png; a direct tap within ~1 s worked.)
3. One step past the fix: on Custom 1's result, Save → 「Saving 79%」 with Cancel (16.9.0.190146_DRI261900P0005_03-save-1s.png) → 「Saved to
   Photos」 toast and the button reads 「Save Successful!」 (16.9.0.190146_DRI261900P0005_03-save.png); **Photos newest = IMG_9548.MP4,
   15:19:16, 2.5 MB** (the only new camera-roll file of the run). Share Video › More opened the iOS share sheet
   (AirDrop, Messages, Save Video…; 16.9.0.190146_DRI261900P0005_03-share-sheet.png), Close returned to the result; nothing shared.
4. Staying on the page: generation 2 (15:22:08), Vidu Q3, stayed on the Image to Video task list until Custom 2
   finished (15:22:55, 16.9.0.190146_DRI261900P0005_04-generating.png, 16.9.0.190146_DRI261900P0005_04-done.png); generations 5, 6 and 8 also finished on the task
   list (16.9.0.190146_DRI261900P0005_04-tasklist-done.png); 7, 9 and 10 finished on the Launcher (7 shows the banner in the burst, 15:39:37). Photos newest stayed IMG_9548.MP4 (the Save from step 3) through 15:56.

11 Vidu Q3 generations in all (132 credits; pill 1880 after the 10th, so 1868 expected after the 11th); only the Save tap wrote to Photos.

## Verdict

DRI261900P0005: **OK** — finished Image to Video results are not written to Photos without Save: not on the filed
path (editor), not via the task-done banner's View, not while staying on the task list; Save writes the result.

RD note: GenVideoNotificationManager's task-done path called handleAutoDownload for every feature without checking
enableAutoDownload() → it still downloads the result (View opens it at once) but writes to Photos only when
enableAutoDownload() is true. Both branches seen: no write without Save; banner View opens the downloaded result at
once and it plays.

Side effects: none seen (places checked: the Launcher task-done banner — text legible white on the translucent
panel, no clipping, Close / View aligned; result page from the banner and from the task list — preview, Share row,
Full Editor / Add to Timeline, Save, Description, no overlap; Saving progress overlay; 「Saved to Photos」 toast, legible
over the preview; 「Save Successful!」 button state; iOS share sheet from More).

## Other observations

- No task-done banner shows while the user is in the editor (generations 1, 3, 4); it shows on the Launcher. The
  verify plan assumed it would show in the editor. Not this bug; whether the editor should show it is not stated here.
- The task-done banner is not in the accessibility tree (WDA lists no element there), so automation must tap it by
  coordinates within a second or two.
- The result page differs by origin: from the editor flow 「Add to Timeline」, from the Launcher flow 「Full Editor」
  and a 「Shorts」 share target.
- 「Save Successful!」 text on the dimmed button is low-contrast grey on dark blue (disabled state); legible, noted only.
- The app log was not pulled: the Launcher's debug ⋯ button could not be revealed on 190146 (`pull-logs` failed:
  「Debug ⋯ button not revealed」, setup-pull-logs-no-debug.png; burst at 273,86 also failed). No log excerpt.
- After the update 189872 → 190146 the app was Not signed in (Free, 0 credits); earlier sign-in state not recorded.
- Image to Video opens with an intro sheet 「Make your photos come live!」 and model Kling O3 (25 credits) by default.
- Helpers: tools/afc.cjs (camera-roll listing), tools/shotburst.sh (screenshot burst), tools/tapbanner.py (catch and
  tap the banner). The burst frames (~2.3 GB) were moved to the Trash under verify-tr261215-0042-bursts-20261216/.

## QR (2026-12-16)

Draft approved by the user (「File it」); the 4 evidence files were uploaded to DRI261900P0005 (`qr-draft.json` ›
uploaded). The Create form (template 19038) then listed no bug rows: DRI261900P0005 had already been verified Pass
(and closed) by SAM_CHANG's QR261216-0032 (15:47, 「Bug verification and side effect check (Pass: 2, Fail: 0)」).
Nothing was created; the form was left unsaved. Our verdict agrees (OK).
