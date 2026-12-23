# Segment V-EN — TR261215-0049 bug verification (English, non-string bugs)

Account: Acda Test7 (acda.test7@gmail.com), Free at the start (Launcher ☰ › Menu shows 「Upgrade」, `setup_menu_account.png`);
Pro from 14:1x (Google Play **test** monthly subscription bought for P0076, sheet 「Test card, always approves / This is a
test subscription」, `setup_play_test_subscription.png`). Two 200-credit test packs bought (`setup_play_test_sheet.png`).

Device: Sony Xperia 10 III (XQ-BT52), serial HQ61563393, Android 12, system language en-US.
Build: PowerDirector 17.0.0, versionCode 2612151 (installed 2026-12-16 12:04 over 2612101). Server: Stage (testserver.config
present; Launcher shows the yellow 「STAGE」 badge, `17.0.0.2612151_DRA262612P0081_launcher_shortcut.png`).
Logs: `logs/V-EN-*/` (pulled with `--end`; capture stopped). Helpers: `tools/stroke-width.py`, `tools/render-weights.py`,
`tools/on-done.sh`.

| Bug | Verdict | One line |
|---|---|---|
| DRA262611P0403 | OK | 「Recent」 header is now Medium (500), same as the row title |
| DRA262612P0081 | **Fail** | Launcher shortcut OK, but the AI Magic › AI Creation card still reads 「Cinematic Reel Creator」 |
| DRA262612P0143 | OK (English) | every Reel Creator Home shelf title whole, one line |
| DRA262612P0217 | OK | notification opens the result while its download runs (spinner, then reel); no drop to Launcher |
| DRA262612P0218 | OK | card 「View」 tapped 1 s after completion, during the download: spinner, then reel; no close |
| DRA262612P0191 | OK | back in the editor after generate + View: 00:00/00:05, play and scrub fine |
| DRA262611P0076 | **Hold** | Sony prices every ticket clip right (1/3/30/180); bug was on the Galaxy A53, needs that phone |

## DRA262611P0403 — OK
My Artwork (AI Magic › My Artwork, dark): the 「Recent」 header is drawn at the same weight as the 「Reel Creator」 row title.
No view dump possible (the release build is not debuggable; `android-viewdump.ts prepare` would need an uninstall), so the
weight was measured: the phone's own variable Roboto rendered at 52 px (the header's size in the 2612021 dump) gives a
mean stroke run of 8.76 px at 500 and 10.30 px at 700; the app's 「Recent」 measures 8.76 px and 「Reel Creator」 8.79 px
(`tools/render-weights.py`, `tools/stroke-width.py`). Size, colour and position look unchanged (same 70 px box, white,
left edge 46 px aligned with the row title; 「View More ›」 unchanged).
Screenshots: `17.0.0.2612151_DRA262611P0403_my_artwork.png`, `…_recent_weight_compare.png` (app crops vs Roboto 500 / 700),
`…_view_more.png` (one step past: View More opens the Recent list).
RD note: the earlier fix changed only the row titles; 「Recent」 still Bold → 「Recent」 now uses the Medium font of the row titles, size/colour/position unchanged.
Side effects: none seen (places checked: My Artwork header row and the Reel Creator row title in dark mode, View More › Recent list). Light mode not checked.

## DRA262612P0081 — Fail
Launcher shortcut reads 「Reel Creator」 with the new icon and a 「NEW」 badge (fixed). The AI Magic tab › AI Creation card
still reads **「Cinematic Reel Creator」** (`tv_title`), also after a full relaunch (force-stop + launch, KP-109). The card
opens the Reel Creator Home correctly.
Screenshots: `17.0.0.2612151_DRA262612P0081_launcher_shortcut.png`, `…_ai_magic_card.png`, `…_ai_magic_card_relaunch.png`,
`…_card_opens.png`.
Expected Result (unchanged from the filing): both the Launcher shortcut and the AI Creation card read 「Reel Creator」.
RD note: no resolve note; SAM_CHANG 「CMS issue」, JASMINE_HUANG 「update cms data」 (2026-12-15) → the CMS name was to be updated; on Stage the card's CMS name is still the old one.
Side effects: n/a. Note for the user: the CMS update may have been made on Production only; this phone is on Stage and Production was not checked.

## DRA262612P0143 — OK (English only)
Reel Creator Home, English: Trending 🔥, Year-End Recap 📆, Cinematic 📽, Transitions 🎞, Daily 🧸, Sport 🥊 all whole,
descenders (g, p, y) and emoji uncut, one line each. Each title box is now 81 px tall (was 22 dp ≈ 58 px); the gap from
title bottom to the cards is 35 px on every shelf.
Screenshots: `17.0.0.2612151_DRA262612P0143_home_en.png`, `…_header_crop_en.png` (2× crop), `…_home_en_bottom.png`.
RD note: fixed 22 dp title height clipped the 18 sp bold text → title height now follows its text; size, single line and spacing to the cards unchanged.
Side effects: none seen (places checked: all six shelves, spacing to cards, single line). Other languages: the MUI segments. (The ticket was already Closed by ALLENCW_CHEN on a Pixel 10, 2026-12-16.)

## DRA262612P0217 — OK
Three paths, Micro Cinema (◆48):
1. **Race (the root cause)**: Micro Cinema 02 with Recent Task open; `tools/on-done.sh` tapped the system heads-up
   notification 1.2 s after `applyEffect status: Done`, while the background download ran (13:46:09.9 – 17.1). Splash →
   CineStoryProduceActivity at 13:46:11.2 with the spinner, reel shown after the download (17.6 「Decryption completed」);
   the page stayed open, plays. `…_race_splash.png`, `…_race_spinner_while_download.png`, `…_race_result_opened.png`,
   `…_race_sequence.png`, `…_race_result_plays.png`.
2. Filed path: Micro Cinema 01, app in background on the Launcher, notification tapped from the shade 4.5 min after the push:
   result page with ~2 s spinner, download 13:27:22–26.9, reel shown; no drop to the Launcher. `…_notification_shade.png`,
   `…_notif_loading.png`, `…_notif_result.png`, `…_result_plays.png`.
3. Failed-download branch: Selfie Shake 18, Wi-Fi cut at Done and View tapped at once (background download failed
   `ENETUNREACH`): spinner ~2 s, back to Recent Task. Repeated with a screen recording (Wi-Fi off, View): back to the list
   with the toast 「No connection available. Check your network connection and then …」 — an error, not a silent close;
   with Wi-Fi back the same View opens the reel. `…_failed_download_spinner.png`, `…_failed_download_back_to_list.png`,
   `…_offline_view_error_toast.png`, `recordings/17.0.0.2612151_DRA262612P0217_offline_view.mp4`, `…_online_again_opens.png`.
Log: `17.0.0.2612151_DRA262612P0217_log.txt`.
RD note: the result page opened before the background download finished and got an unwritten file → getTaskResult waits up to 5 min for the running download, then opens it (error on timeout).
Side effects: none seen (places checked: already-downloaded result opens at once (P0218 item 2), failed download → error toast, the result plays after the wait, Back from a notification-opened result → Recent Task → Launcher (page stack dropped, as before)). Image to Video (shares the code) not checked.

## DRA262612P0218 — OK
1. **Race**: Travel Recap 02 (◆120, generated from the editor entry for P0191), Recent Task open; `tools/on-done.sh` tapped
   the first card's 「View」 1 s after Done; CineStoryProduceActivity at 13:54:54.5 while the download ran (54.4 – 58.3):
   spinner, then the reel at ~13:54:59; it stayed open. `…_race_spinner_while_download.png`, `…_race_result_opened.png`,
   `…_race_sequence.png`.
2. Already downloaded: Travel Recap 01, View tapped a minute after the background download finished: opens at once, no
   spinner. `…_recent_task_done.png`, `…_view_after_download.png`.
Log: `17.0.0.2612151_DRA262612P0218_log.txt`.
RD note: same as P0217 → same fix.
Side effects: none seen (places checked: as P0217; the failed-download branch there covers this path's error case).

## DRA262612P0191 — OK
New Project with one photo (00:00/00:05) › photo on the main track › toolbar 「Reel Creator」 › Transitions › Travel Recap ›
three photos › Generate (◆120) › View (during the download, P0218 race) › ‹ back through Recent Task, preview page, Add
Media, template preview and Home to the editor: **00:00/00:05**, playhead at the start, clip still selected.
Play runs 00:02 → 00:03 → stops at 00:05/00:05 (never past); a timeline scrub moves 00:00 → 00:03. Second round trip with
no generation (Reel Creator › history › View › play the result › Back ×4): editor kept 00:03/00:05.
Screenshots: `17.0.0.2612151_DRA262612P0191_editor_before.png`, `…_editor_after.png`, `…_play_to_end.png`, `…_scrub.png`,
`…_editor_after_noGen_play.png`.
RD note: the editor took preview scroll events from another Activity through the global bus → events scoped to their Activity, foreign/late ones ignored, no playhead/timeline updates while paused.
Side effects: none seen (places checked: editor play, end of play, timeline scrub, clip selection, a second Reel Creator round trip with result playback). Global AI Magic entry not repeated.

## DRA262611P0076 — Hold (needs the Galaxy A53)
Ticket clips (`2026-12-01_P0076_source-clips.zip`, fetched to `fixtures/p0076/`, git-ignored; ffprobe: container and both
tracks exactly 1.000 / 3.000 / 30.000 / 180.000 s) pushed to `/sdcard/Movies/p0076/` (removed again at the end, MediaStore
clean). On Free the CTA is 「Unlock Pro to Enhance」 with no price, so Pro was bought (test subscription). On Pro:
control_1s 00:01 → 「Enhance ◆1」, source_1s 00:01 → ◆1, source_3s 00:03 → ◆3, source_30s 00:30 → ◆30, source_3min 03:00 →
◆180; an Enhance of source_1s charged 1 (totalRemain 203 → 202).
Screenshots: `17.0.0.2612151_DRA262611P0076_prices_all.png` (all five), `…_control1s_pro.png`, `…_source1s_pro.png`,
`…_source3s_pro.png`, `…_source30s_pro.png`, `…_source3min_pro.png`, `…_source1s_free.png`. Log: `17.0.0.2612151_DRA262611P0076_log.txt`.
RD note: cannot reproduce on Pixel 9a; price = ceil(selected seconds) × rate from the container duration; suspects the A53's longer video track → Solution N/A (no change made).
Why Hold: the Sony priced the clips right, as the Pixel did, but no code changed and the bug was seen on the Galaxy A53;
only the A53 (same clips, 17.0.0.2612151) can show whether it still bills one extra second. Tell the user.
Side effects: n/a.

## Other observations
- O-1 (P0217): every launch through a notification deep link shows the toast 「PiP video was enabled before.」 (logcat
  `V c1f: PiP video was enabled before.`), `17.0.0.2612151_DRA262612P0217_notif_loading.png`, `…_race_splash.png`. Looks
  like an internal message shown to users; not deduped or filed.
- O-2: Stage prices changed: Travel Recap ◆120 (was ◆90), Selfie Shake ◆48 (was ◆36); Micro Cinema ◆48
  (`17.0.0.2612151_DRA262612P0218_preview_120.png`, `…_P0217_preview_48.png`). Probably a CMS/server change; for the user.
- O-3: the first 「View」 tap timed on the in-app 「Good news!」 banner did nothing: the FCM push arrives ~2 s before the app's
  poll sees Done, so the card still reads 「Processing…」. Not a defect; the race was then timed on the Done log line.
- O-4: Daily 「Claim」 on My Credits did nothing visible (balance unchanged, button still 「Claim」) at 13:1x; not pursued.
- Account state left: Pro (Google Play test monthly subscription, renews on the test schedule until it lapses), credits
  202. Wi-Fi on (17F-QAAPP-2.4G), system language en-US, app on the Launcher. New editor project 「Project 12-16」 and
  Reel Creator tasks Micro Cinema 01/02, Travel Recap 01/02, Selfie Shake 18 and AI Video Enhance 1216 left in History.
- Knowledge parked: I-296 – I-302.
