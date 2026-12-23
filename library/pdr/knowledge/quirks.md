# Quirks

## KP-065 The microphone over iPhone Mirroring
- kind: quirk · platform: ios · use: run · tags: voice, mirroring
- source: exploration KB ai-mini-drama.md

Never tap a mic button while the phone is shown through iPhone Mirroring: the macOS dialog it raises cannot be
dismissed from the session.

## KP-069 The Sony XQ-BT52 cannot play 4K 60fps
- kind: quirk · platform: android · use: analysis, run, ebug · tags: device, decoder, 4k, playback, video-enhance
- source: Video Enhance Android run (Codex, 2026-11-12, `NO_EXCEEDS_CAPABILITIES`); rechecked on the phone, user 2026-11-17 (chat); AIGC Watermark Android run 2026-11-26-e1-entries O-15 (inbox I-022) · verified: Android 12, outside PowerDirector (2026-11-17)

The Sony XQ-BT52 (Xperia 10 III, Snapdragon 690) hardware decoders stop at 3840×2160 30 fps (4096×2160 24, 1080p
120); a 4K 60 H.264 clip fails at decoder setup (`InsufficientResources`, 「Failed to initialize decoder」) in any
player, while 4K 30 plays. A 4K 60/120 result that will not play on it is a phone limit, not an app bug; check
4K 60 playback on the Samsung SM-A5360. Whether the app should offer 4K 60 on such phones is a PM question.
On 2611251 one Produce of two 4K clips (HEVC main + 4K overlay) failed once with 「…error while decoding the video」
(`OMX.qcom.video.decoder.avc ERROR(0x80001000)`) and worked twice after: use 1080p fixtures for export rows on the Sony.

## KP-089 Appium screen recording stops early on the full-screen player
- kind: quirk · platform: android · use: run · tags: recording, player, tools
- source: AIGC Watermark Android run 2026-11-17-r1-full O-11 · verified: 16.9.0 build 2611193 (2026-11-23)

An Appium screen recording of the in-app full-screen result player stops after about 1.5 s with few frames. To judge
what the player draws in its first seconds, take rapid `adb exec-out screencap` captures instead.

## KP-101 A hung Appium `hold` leaves taps dead until restart
- kind: quirk · platform: android · use: run · tags: appium, tools, gestures
- source: AIGC Watermark Android run 2026-11-23-r2-changed O-18 · verified: 16.9.0 build 2611231 (2026-11-24)

A `device-android.ts hold` that never returns (seen on a My AI Music row) leaves later Appium taps dropped or partly
taken and the page blank with Back doing nothing, until `device-android.ts restart`; after it the same controls work.
After any hung command, restart (or use `adb shell input`) before judging the app.

## KP-105 17F_QA_Wifi_5G drops packets and breaks uploads
- kind: quirk · platform: android · use: run, ebug · tags: network, wifi, upload
- source: AIGC Watermark Android run 2026-11-23-r3-full O-10; Video Enhance Android run 2026-11-24-r3-full O-6, O-13 (also the MUI phase, 2026-11-24 15:16–15:36); AIGC Watermark Android run 2026-12-01-r5-full O-7; Reel Creator AI Transition Android run 2026-12-15-recheck-tc058 O-2 (SM-A5560: two Reel Creator uploads failed on 17F_QA_Wifi_5G with ping 3/3, the third passed; read as the network, not proven; KP-268); Reel Creator Opus Android run 2026-12-16-r4-full O-1 – O-3, TC-002, TC-006, TC-012 (slow downloads) · verified: 16.9.0 build 2611301 (2026-12-02); 17.0.0 build 2612151 (2026-12-16)

On the SM-A5360, 「17F_QA_Wifi_5G」 at times loses 50–80% of pings and breaks S3 uploads (`unexpected end of stream`,
`Broken pipe`, `SocketTimeoutException`, CONNECT 502): 4 of 18 Video Enhance uploads in one evening, while later
segments on it had none. 「17F-QAAPP-2.4G」 was stable (0% loss). Before filing an upload, produce or network failure,
ping (`adb shell ping -c 10 8.8.8.8`) and recheck on 17F-QAAPP-2.4G (`device-android.ts wifi off` / `on` rejoined it).
iOS My Cloud on the same network: KP-034. On the SM-A5560 (2611301) 「QAU-Hinet」 broke a Character Motion Swap upload the same way (twice); while that failed
task stayed listed, 「Create another one」 only flashed 「Uploading Unsuccessful」 until a relaunch.
It can also be only slow: on 2026-12-16 (A53) ping lost 0% while ~86 kB/s arrived, so Reel Creator card images timed out
(Glide SocketTimeoutException) and example videos stalled 5–7 s; on 17F-QAAPP-2.4G they played steadily. A clean ping does
not clear this network: recheck on the other one.

## KP-109 Launcher CMS texts stay in the last walked language after a locale reset
- kind: quirk · platform: android · use: run · tags: mui, locale, launcher, cms
- source: AIGC Watermark Android run 2026-11-26-r4-changed O-1 (after the 2026-11-25 MUI run's `locale reset`) · verified: 16.9.0 build 2611201 (2026-11-26)

After an MUI walk and `locale reset` to en-US, the restarted app can show the Launcher's CMS content (banner, shortcut
tiles, Trending titles) still in the last walked language while the tabs read English. A plain `launch` brings it back;
relaunch before judging Launcher texts after an MUI walk.

## KP-108 Add Media lists the app's own earlier exports first
- kind: quirk · platform: android · use: run · tags: add-media, fixtures, export
- source: AIGC Watermark Android run 2026-11-26-r4-changed O-3 · verified: 16.9.0 build 2611201 (2026-11-26)

Add Media sorted by Date (newest first) shows earlier PowerDirector exports among the newest videos, some with the AI
label burned in. When a row needs a non-AI clip, pick a named fixture (`fixtures.md`), not the newest video.

## KP-134 device-android label matches that hit the wrong control
- kind: quirk · platform: android · use: run · tags: tools, appium, editor, labels
- source: AIGC Watermark Android run 2026-11-26-e1-entries (inbox I-021); Recent Task Model Info Android run 2026-11-26-r1-full (inbox I-029); Christmas & New Year Sales Android run 2026-11-26 R4-b O-7 (inbox I-033); AIGC Watermark Android run 2026-12-01-r5-full O-4, O-21, O-26, O-27; Reel Creator AI Transition Android run 2026-12-15-r5-full TC-069, TC-079; AIGC Watermark Android run 2026-12-18-r6-full R6-g TC-073, R6-k (inbox I-351, I-359); AIGC Watermark Android run 2026-12-21-r8-full O-6, O-7 (type after clear changed a project; lbl Remove Passersby, lbl Pro) · verified: 17.0.0 build 2612161 (2026-12-21)

In the editor `lbl Audio` can hit `[AID]TimeLine_Audio` instead of the Global toolbar's Audio (tap by bounds, ~310,2400
on the Sony); `lbl Male` matches Female; `lbl Replace` on 「Generate Another Voice?」 hits the tick label (tap
action1Button); wrapped toolbar labels (「Text to Image」) do not match: tap by position (Global › AI Magic › Text to Image icon ~740,1700 on
the A55). A preview Play with a clip
selected plays only to that clip's end, and on 2612161 starts at that clip's start, not at the playhead: tap an empty
part of the timeline first to judge the preview from 00:00. On a Pro account `lbl Pro` for the bottom tab (Mine's place) matches other
elements: tap the tab by position. Also: `lbl Pro` / `lbl Project` match 「New Project」 on the Launcher (tap the tabs by position); `clear editText` can
close the text editor and send the next `type` to the editor (use `setval`); `waitfor "Saved to Gallery"` can answer
at once on Produce; `waitfor` also matches resource ids by substring (`View` answers on `progress_hud_spinnerImageView`:
wait for a generation with logcat 「applyEffect status: Done|Error」); `lbl Remove Passersby` on Video Edit by Chat matches the
prompt hint first; `id iv_home` on a My Artwork result page reported a click and stayed.

## KP-136 Add Media and the New Project picker share one sort setting
- kind: quirk · platform: android · use: run · tags: add-media, sort, fixtures
- source: Video Enhance Android run 2026-11-26-r4-full O-18, O-21 · verified: 16.9.0 build 2611251 (2026-11-26)

A sort set in Add Media (Duration) also showed in the New Project picker, so one change moves the first tile in both;
a recent synthetic file (TC-VE2-153-local-04-3_2s-720p30.mp4) can sit first under Date / Descending. Pick fixtures by
name, not by tile position, and set the sort back to Date / Descending (KP-073).

## KP-150 Tap an AI Magic card on its image
- kind: howto · platform: android · use: run · tags: ai-magic, mui, automation, tap-target
- source: Recent Task Model Info Android run 2026-11-30-mui O-9 (TC-061 MAY), O-12 (TC-070) · verified: 16.9.0 build 2611251 (2026-11-30)

The card's label under the image is not always part of its tap target: in Malay a tap on 「Imej kepada Video」
(167, 980) opened nothing, while a tap on the card image (290, 700 on the SM-A5360) opened Image to Video at once. Tap
the image, and only after AI Magic has loaded (credit pill no longer 「--」, KP-067).

## KP-163 Google Sign-In fails on the re-signed debuggable build
- kind: quirk · platform: android · use: run · tags: re-signed, debuggable, google-drive, sign-in, viewdump
- source: Video Enhance Android run 2026-12-01-r5-full O-1, TC-255 (scope: seen in Video Enhance's Add Media; the re-signed build is product-wide); TR261208-0047 verify Segment A, SM-A5360 (inbox I-105) · verified: 17.0.0 build 2612081 (2026-12-09)

On the APK re-signed by `scripts/android-viewdump.ts`, Add Media › Google Drive › 「Choose an account」 returns to the
previous tab; logcat `ApiException: 10` / `signInResult:failed code=10` (the new signing certificate is not registered
with Google's OAuth client). The member sign-in fails too (2612081): Chrome reaches 「You Are All Set!」 but the app logs
`CreditSystemManager: [updateAfterLogin] bindMember failed` and stays signed out (0 credits), and Buy credits shows
「Unofficial Version / We couldn't verify your app installation. Purchases are unavailable.」 A test-build artifact, not
an app defect: run sign-in, purchase, generation and Google Drive rows on the original-signed APK, or before re-signing.

## KP-164 Add Media has a Getty 「Premium」 tab on 2611301
- kind: fact · platform: android · use: analysis, run · tags: add-media, stock, getty, iap
- source: Video Enhance Android run 2026-12-01-r5-full O-2, TC-255 (scope: seen in Video Enhance's Add Media, the app's shared picker); Reel Creator Opus Android run 2026-12-04-r1-full R1-b TC-024 (Reel Creator's Add Media Video and Photo tabs, inbox I-059); Reel Creator AI Transition Android run 2026-12-04-r1-full O-4 (R1-b, TC-051, zh-Hant tabs); Reel Creator Opus Android run 2026-12-09-r2-full R2-b TC-024 (inbox I-117); Reel Creator AI Transition Android run 2026-12-16-r7-full TC-025, TC-027 (Photo tab: gettyimages | iStock and Pexels); Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612041 (2026-12-09); 17.0.0 build 2612101 (2026-12-16)

Add Media's provider tabs gained a separate 「Premium」 tab (`pickerGettyPro`) after gettyimages | iStock; 2611251 had
none. The tabs follow the app language: in zh-Hant a 「Pro」 badge over gettyimages, then iStock and 「Pexels」 (2612041). Its clips open the 「Get Getty Images Premium Stock Media」 offer (Yearly NT$1,350.00, Monthly NT$160.00; store
prices, never asserted).
On 2612041 in English (R2, 2026-12-09) the Video tab's source row read 「gettyimages | iStock」 (Pro badge) and 「GIPHY」
(`pickerGIPHY`), the Photo tab 「gettyimages | iStock」 (Pro) and 「Pexels」 (`pickerPexels`); the All tab only the album
dropdown. Android has no Recents or My Cloud (KP-195).

## KP-187 Swipes on the Samsung SM-A5560 must be long
- kind: quirk · platform: android · use: run · tags: device, samsung, swipe, gestures
- source: user, chat 2026-12-04 (Reel Creator Opus R1-a, inbox I-058); Reel Creator Opus Android run 2026-12-09-r1b-raw (the template pager pages vertically, inbox I-103); Reel Creator Opus Android run 2026-12-09-r2-full R2-a TC-011; Reel Creator Opus Android run 2026-12-10-r3-full TC-011, TC-017; Reel Creator AI Transition Android run 2026-12-11-r2-full TC-011 · verified: 17.0.0 build 2612101 (2026-12-11)

Short swipes do not move the screen. Switch templates vertically with about y=1900 → 400 mid-screen and swipe a theme
row sideways with about x=950 → 100 on the row (`fingerdrag` or a long drag); screenshot after each swipe to confirm it
moved.

## KP-188 Counting toasts in the Samsung's logcat
- kind: howto · platform: android · use: run · tags: device, samsung, logs, toast
- source: Reel Creator Opus Android run 2026-12-04-r1-full R1-b, TC-030 (inbox I-059); Reel Creator Opus Android run 2026-12-09-r2-full R2-b TC-031 (inbox I-119); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-045; Reel Creator AI Transition Android run 2026-12-15-r5-full TC-041; Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612101 (2026-12-15)

On the SM-A5560 the system logs every toast as `I Toast   : show: caller = …` followed by a `show: contextDispId …`
line, without the toast's text: count the `show: caller` lines in a case's log slice to prove a toast did or did not
show, and read its words on screen.
Toasts fade in: a screenshot within ~0.2 s of the tap shows none yet, and one stays about 3 s; judge 「one toast at a
time」 from a screen recording.

## KP-192 `uiautomator dump` fails while a video plays and leaves the old file
- kind: quirk · platform: android · use: run · tags: automation, adb, uiautomator, playback
- source: Reel Creator Opus Android run 2026-12-09-r1b-manual, raw adb on the template preview (inbox I-075); Reel Creator AI Transition Android run 2026-12-11-r2-full R2-b, R2-c (id taps hang while the template video plays) · verified: 17.0.0 build 2612101 (2026-12-11)

While a video plays, `uiautomator dump` fails with 「could not get idle state」 and the previous dump stays in place, so a
fixed path returns stale state: dump to a fresh file name each time and check the output says 「dumped」. Related: KF-011
(Reel Creator).

## KP-193 Revoking media permissions kills the app
- kind: quirk · platform: android · use: run · tags: permissions, add-media, adb
- source: Reel Creator Opus Android run 2026-12-09-r1b-manual O-2, TC-040 (Reel Creator's Add Media, the app's shared picker; inbox I-075) · verified: 17.0.0 build 2612041 (2026-12-09)

`pm revoke` of READ_MEDIA_IMAGES / VIDEO / VISUAL_USER_SELECTED kills the app; on the next Add Media the app's own
「File access permission is required」 dialog comes before the system prompt. Grant them back and read back after.

## KP-194 `uiautomator dump` gives nothing while an Appium UiAutomator2 server holds the phone
- kind: quirk · platform: android · use: run · tags: automation, adb, uiautomator, appium
- source: Reel Creator Opus Android run 2026-12-09-r1b-manual-full, setup (inbox I-096); seen with PowerDirector, true of the phone and tools for any app · verified: 17.0.0 build 2612041 (2026-12-09)

While a run's Appium session has `io.appium.uiautomator2.server` running on the phone (an `adb … am instrument` left
by an earlier segment), `adb shell uiautomator dump` prints nothing and writes no file. To read the screen with raw
adb, `am force-stop io.appium.uiautomator2.server` (and `….server.test`) first; this leaves the Appium server itself
alone, and the next `device-android.ts restart` starts a fresh UiAutomator2 server anyway. Related: KP-192.

## KP-196 A deleted proxy can stay active on an Android QA phone
- kind: quirk · platform: android · use: run · tags: network, proxy, adb, phone
- source: agent, TR261208-0047 verify on SM-A5360 (inbox I-104; same morning as Video Enhance I-108, inbox I-108: `adb logcat | grep 8877` shows it when the app reports ERR_PROXY_CONNECTION_FAILED) · verified: 17.0.0 build 2612081 (2026-12-09)

When every HTTP(S) call fails with 「Failed to connect to /127.0.0.1:8877」 while DNS and ping work and no proxy shows in
Wi-Fi or global settings, a proxy was removed with `settings delete` and is still active: `adb shell settings put global
http_proxy :0`, then Wi-Fi off and on, clears it.
`adb logcat | grep 8877` shows it when the app reports ERR_PROXY_CONNECTION_FAILED.

## KP-197 A label tap on the Google Play test sheet may not buy
- kind: quirk · platform: android · use: run · tags: purchase, google-play, automation, credits
- source: Reel Creator Opus Android run 2026-12-09-r2-full R2-c TC-055 (SM-A5560, zh-Hant sheet; inbox I-131); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-060; Reel Creator AI Transition Android run 2026-12-15-r5-full TC-060; Reel Creator Opus Android run 2026-12-16-r4-full O-22, TC-065 (A53, English sheet); Reel Creator Opus Android run 2026-12-15-r4-full R4-f TC-065 (inbox I-290) · verified: 17.0.0 build 2612151 (2026-12-16)

`lbl 一鍵購買` on the Play test sheet reported a click that did not take; a coordinate tap guarded by the label (SM-A5560:
`tap 540 2114 --on 一鍵購買`) bought. The Reel Creator Opus recipe `buy-credits-50.steps` does this and checks the test
card first.
On the Sony (2026-12-15) the sheet came in English: 「1-tap buy」 at 540,2302, then 「Not now」 at 295,2302 on the follow-up offer
(KP-071).
The A53's sheet is in English: check 「Test card, always approves」, then `tap 540 2173 --on "1-tap buy"`; decline the offer
with `tap 305 2172 --on "Not now"`. The recipe expects the zh-Hant sheet and the A55's positions, so it fails there.

## KP-199 An open toolbar submenu hides the editor's first-layer buttons
- kind: quirk · platform: android · use: run · tags: editor, toolbar, automation
- source: Reel Creator Opus Android run 2026-12-09-r2-full R2-e TC-093 (inbox I-145) · verified: 17.0.0 build 2612041 (2026-12-10)

With a toolbar submenu open (Effects), `lbl` cannot find the first-layer buttons; system Back closes the submenu without
leaving the editor.

## KP-215 AI Music Generator's Vocal Gender ⓘ lies under 「Generate Song」 on iOS
- kind: quirk · platform: ios · use: analysis, run · tags: ai-music, layout, credits
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-32, TC-310 (inbox I-157); AIGC Watermark iOS run 2026-12-18-r4-full O-21, TC-310, TC-316, TC-322 (inbox I-381) · verified: 16.9.0 build 190163 (2026-12-21)

With Vocal On and the form not scrolled, the fixed 「Generate Song」 button half covers the Vocal Gender ⓘ, so a tap on
the ⓘ starts a generation and takes credits: scroll the form up first. The description keyboard closes only when the
form is dragged downward (not by hidekb or a tap on the title).
That drag works only when the form can scroll: with Vocal Off the short form does not, so turn Vocal On, drag the
form down, then Vocal Off again (16.9.0).

## KP-221 The QA iPhone's keyboard is Chinese (zh-Hant pinyin)
- kind: quirk · platform: ios · use: run · tags: keyboard, automation, text
- source: AIGC Watermark iOS run 2026-12-09-r2-full R2-e, R2-i (inbox I-086, I-102) · verified: 16.8.6 build 190051 (2026-12-09)

On QADM_iPhone_17_Air `device.ts type` turns English words into Chinese characters; use `setval <id> "<text>"` and
tap 完成 / Done. A tap on a settings bar or header while the keyboard is up can type a stray candidate into the field:
clear it, set the text, then close the keyboard with a tap on the header before opening settings.

## KP-298 iOS Text to Image's prompt keyboard does not close
- kind: quirk · platform: ios · use: run · tags: keyboard, automation, text-to-image
- source: AIGC Watermark iOS run 2026-12-18-r4-full O-1, O-13, TC-116, TC-245 (inbox I-382) · verified: 16.9.0 build 190163 (2026-12-21)

After `setval` on the prompt the keyboard (no Done; return adds a newline) stays up: `device.ts hidekb` prints
「keyboard hidden」 without closing it, taps on labels do nothing, and the first tap on 「Generate Image」 may only
refocus the prompt (no generation, no charge). Open history and come back with ‹ (prompt kept); a tap on the empty
page area (200,560 on the iPhone Air) worked once. Check a charge or task before assuming Generate ran.

## KP-222 iOS editor toolbar cells carry several tools' names
- kind: quirk · platform: ios · use: run · tags: editor, toolbar, automation
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-31, TC-287, TC-296 (inbox I-150); AIGC Watermark iOS run 2026-12-17-r3-full R3-l, R3-m · verified: 16.9.0 build 190163 (2026-12-18)

Recycled toolbar cells concatenate accessibility names (the Video Edit by Chat icon's contains 「AI Audio Tool」, HQ
Denoise's 「AI Voice Changer」), so `lbl <tool>` can press the wrong item. Tap the item's StaticText label position
with `--on <label>`.

## KP-223 iOS sheets, lists and the timeline under device.ts
- kind: quirk · platform: ios · use: run · tags: automation, scroll, timeline
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-7, R2-g, R2-h (inbox I-095, I-163); AIGC Watermark iOS run 2026-12-18-r4-full O-3, TC-089 (inbox I-383) · verified: 16.9.0 build 190163 (2026-12-21)

The Image to Video model sheet closes when a drag starts near its top or under `scrollto` (that once picked the wrong
model): scroll it with short drags from y≈450 to 750. `scrollto` misses Project tab rows: page with `drag 210 750 …`.
On the timeline a drag under ~16 pt does not move the playhead, ~15 pt of each drag is lost, ~21.5 pt per second.
On 16.9.0 `scrollto` again swiped the model sheet closed. `scrollto` for an old item in Add Media Recents (~1,800
newer items) ran past 120 s: reach a non-AI clip by an album or Search instead.

## KP-299 iOS `lbl` can press a same-label text or a dismissed dialog's element
- kind: quirk · platform: ios · use: run · tags: automation, device.ts, dialogs
- source: AIGC Watermark iOS run 2026-12-18-r4-full O-7, O-10, TC-154, TC-160 (inbox I-383) · verified: 16.9.0 build 190163 (2026-12-21)

`device.ts lbl Continue` on AI Anime Video's 「You bought 10 seconds, but are only using 8…」 sheet and `lbl Leave` on
「Leave this page?」 printed success but pressed another element of that label (a StaticText, or the dismissed
「Unfinished Task」 dialog's Continue); nothing happened. Tap the button's position, or use `--on <label>`, and check
the screen changed. Toolbar cells: KP-222.

## KP-300 iOS `device.ts hold` takes seconds, and a hold can hang WDA
- kind: quirk · platform: ios · use: run · tags: automation, device.ts, wda, gestures
- source: AIGC Watermark iOS run 2026-12-18-r4-full O-15, O-18, TC-259, TC-299 (inbox I-383) · verified: 16.9.0 build 190163 (2026-12-21)

`hold x y <n>` holds for n seconds, not ms: `hold 388 510 2000` ran a 2000 s touchAndHold and kept WDA busy ~33 min
(stopping the command does not end it). A hold on the AI Style Transfer compare button
(`rendererViewController.UIButton.compareBtn`) once never returned, and the restart after it ended in a WDA BLOCKER
(xcodebuild code 65, KP-294). Android counterpart: KP-101.

## KP-301 A sideways drag on the iOS editor's text toolbar can move the title
- kind: quirk · platform: ios · use: run · tags: automation, editor, title, toolbar
- source: AIGC Watermark iOS run 2026-12-18-r4-full O-17, TC-277, TC-280 (inbox I-383) · verified: 16.9.0 build 190163 (2026-12-21)

With a title selected, `device.ts drag 380,820 → 60,820` on the text clip toolbar moved the title below the frame: the
preview and export then showed no title. Not seen by hand. With a text selected use a short, slow toolbar swipe, or
`scrollto` and tap the item.

## KP-224 Tips and slow taps in the iOS editor
- kind: quirk · platform: ios · use: run · tags: editor, tips, automation
- source: AIGC Watermark iOS run 2026-12-09-r2-full R2-d, R2-k (inbox I-080, I-141) · verified: 16.8.6 build 190051 (2026-12-10)

「Double tap on preview to watch your video at full screen」 appears ~1 s after the first Play; close it (btn music list
cancel n). Select Voice's ⓘ tip covers the language tabs until ⓘ is pressed again. `lbl` taps in the text editor take
~17 s each: use ids (`titleTextControl.TitleTextControlViewButton.*`).

## KP-225 Getting saved files off the QA iPhone
- kind: howto · platform: ios · use: run · tags: photos, files, c2pa, automation
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-4, O-14, R2-b, R2-c (inbox I-072, I-073, I-088); AIGC Watermark iOS run 2026-12-17-r3-full TC-117, TC-310 – TC-322 (inbox I-353) · verified: 16.9.0 build 190163 (2026-12-18)

Photos: AFC with appium-ios-device (`services.startAfcService(udid)`, `listDirectory('/DCIM/104APPLE')`,
`createReadStream`); Appium `pullFolder` on /DCIM/ hangs and ImageCaptureCore sees no device. App container (songs):
`xcrun devicectl device copy from --domain-type appDataContainer --domain-identifier com.cyberlink.ios.powerdirector`
(TestFlight build). Photos opened over Appium asks about iCloud Photos once (Not Now); an mp3 tapped in Files opens
Filmora, so use long-press › Quick Look.
Saving a song to Files from My AI Music: KP-281.

## KP-280 Every row of the iOS Image to Video task list says 「View」
- kind: quirk · platform: ios · use: run · tags: automation, task-list, image-to-video
- source: AIGC Watermark iOS run 2026-12-17-r3-full O-6, TC-088 (inbox I-329) · verified: 16.9.0 build 190163 (2026-12-18)

The rows' buttons share the label 「View」, so `lbl View` can open an older task (R3 opened the day before's Custom 22).
Tap the newest row's View by position (357,257 on the iPhone Air) and check the result page's Description.

## KP-281 The Files 「Save to Files」 picker's Save sits lower than WDA says
- kind: quirk · platform: ios · use: run · tags: automation, files, ai-music
- source: AIGC Watermark iOS run 2026-12-17-r3-full TC-310, TC-316, TC-322 (inbox I-353) · verified: 16.9.0 build 190163 (2026-12-18)

In the picker opened from My AI Music › ⋮ › Share › 「Save to Files」, WDA reports Save at y≈42 pt while it is drawn at
y≈118 pt: tap (360, 118); `lbl Save` hits the share sheet's 「Save to Files」 cell behind it. A Files copy cannot be
pulled: copy the song from the app container (`Library/Application Support/AIMusic/Audio`, KP-225).

## KP-226 WDA on the QA iPhone hangs on a free personal team's trust
- kind: quirk · platform: ios · use: run · tags: wda, appium, automation, signing
- source: agent, AIGC Watermark iOS run 2026-12-09-r2-full, Mac unified log, WDA xcresult and DerivedData embedded.mobileprovision 2026-12-10 (inbox I-143, I-146)
- status: superseded by KP-294

WDA (com.qawork200, team LR55RBG94F) is signed by the free personal team 「qa qa」: its profile lasts 7 days (the
current one ends 2026-12-11 11:33) and WDA is that team's only app on QADM_iPhone_17_Air. `device.ts restart` re-signs
and reinstalls WDA at each segment start; after a failed launch the XCUITest driver 10.8.0 uninstalls WDA itself, which
drops the phone's trust (「Developer App Certificate is not trusted」, 2026-12-09 18:54). A person then re-trusts it in
Settings › General › VPN & Device Management with the passcode.

## KP-294 WDA on the QA iPhone loses its trust when its signing certificate is revoked
- kind: quirk · platform: ios · use: run · tags: wda, appium, automation, signing
- source: agent, Appium log, keychain and DerivedData profiles 2026-12-18 (inbox I-356); KP-226 (2026-12-10); `scripts/device.ts` › WDA build (2026-12-18); orchestrator, AIGC Watermark iOS run 2026-12-18-r4-full, Appium log 2026-12-19 02:12 (inbox I-378); `scripts/lib/wda-build.ts` › trust anchor (2026-12-21)

The shared QA Apple ID's free team (LR55RBG94F) has had its Apple Development certificate revoked 7 times since
2026-07: another Mac signing in to Xcode with that ID makes a new one. A WDA signed with a revoked certificate fails to
install (MIInstallerErrorDomain 13, 0xe8008018 「identity … no longer valid」); the XCUITest driver 10.8 then uninstalls
the WDA on the phone, that developer's last app, so the phone drops its trust and a person re-trusts it in Settings ›
General › VPN & Device Management. A free team's profile also lasts only 7 days. Since 2026-12-18 `device.ts` picks a
WDA build whose certificate and profile are valid (or `SPEC_AGENT_V2_WDA_DERIVED`) and refuses an uninstallable one
before Appium; a WDA built with a separate personal team (DerivedData/WebDriverAgent-spec-agent-v2-ethan) avoids it.
Since 2026-12-21 `device.ts` also installs a second app of the WDA build's team (`<team prefix>.TrustAnchor`, e.g.
com.ethanhsu7J4.TrustAnchor, never launched), so the trust stays when the driver uninstalls WDA: never uninstall it.

## KP-230 System permission dialogs: tap by position, read in the phone's language
- kind: quirk · platform: android · use: run · tags: permission, automation, device-android, locale
- source: Reel Creator Opus Android run 2026-12-10-r3-full R3-b TC-040 (SM-A5560; inbox I-154); Reel Creator AI Transition Android run 2026-12-14-r3-full O-5, TC-025 (`lbl 允許` did nothing, a tap by position allowed); Reel Creator Opus Android run 2026-12-15-r4-full R4-b TC-040 (Sony; inbox I-281) · verified: 17.0.0 build 2612101 (2026-12-14)

`device-android.ts` resolves a short `id` to the app's package, so the permission dialog's buttons
(com.android.permissioncontroller `permission_allow_button` / `permission_allow_all_button`) are not found by id, and
`lbl 允許` hits the message text: tap the button by position guarded with `--on permission_allow_button`. The prompts
come in the phone's system language (zh-Hant on the QA phones) even after `launch --lang en-US`.
On the Sony XQ-BT52 (Android 12) after `pm clear` Add Media shows the app's 「File access permission is required」 › Next,
then one system prompt 「Allow PowerDirector to access photos and media on your device?」 (ALLOW / DON'T ALLOW; ALLOW at
~540,1358); Android 12 grants READ / WRITE_EXTERNAL_STORAGE, not READ_MEDIA_* (KP-193).

## KP-235 `launch --lang` sets a per-app language on the A55
- kind: quirk · platform: android · use: run · tags: mui, locale, device-android, automation
- source: Reel Creator AI Transition Android run 2026-12-10-mui MUI-CHT-KOR (SM-A5560, Android 17; inbox I-174); AIGC Watermark Android run 2026-12-18-r6-full R6-l (inbox I-363); AIGC Watermark Android run 2026-12-18-r7-full O-1, O-17, O-20 (inbox I-376) · verified: 17.0.0 build 2612161 (2026-12-19)

On the SM-A5560 `launch --lang <tag>` sets PowerDirector's per-app language, while `device-android.ts locale status`
keeps printing the phone's system locale (zh-Hant-TW). Confirm the language on screen, not from the status line.
A plain `device-android.ts launch` (no `--lang`) brings the app up in the system locale zh-Hant; runs in English
relaunch with `launch --lang en`.

## KP-249 Driving iOS Control Center fast
- kind: howto · platform: ios · use: run · tags: control-center, wifi, network, automation, device
- source: AIGC Watermark iOS eBug recheck 2026-12-10 (inbox I-167) · verified: 16.8.6 build 190051 (2026-12-10)

`device.ts tap` / `waitfor` inside Control Center take ~15–40 s each. Use `device.ts drag x y x y 30` as a tap (no
element lookup): on the iPhone Air open CC with `drag 405 2 405 400 250`, Wi-Fi tile at 88,275, close with a tap at
20,450.

## KP-250 UiAutomator never idles while a Reel Creator preview plays
- kind: quirk · platform: android · use: run · tags: automation, uiautomator, appium, preview, device-android
- source: Reel Creator AI Transition Android run 2026-12-14-r3-full O-3, TC-012, TC-022 (inbox I-197) · verified: 17.0.0 build 2612101 (2026-12-14)

While a template preview video plays every find / page read waited the 10 s idle timeout and `id iv_back` could hang
for minutes (related: Opus KF-011). `scripts/device-android.ts` now sets `waitForIdleTimeout 0` per session (finds
0.4 s); a session opened before that change needs `restart`.

## KP-262 Reel Creator row titles carry emoji as HTML entities in the page source
- kind: quirk · platform: android · use: run · tags: automation, uiautomator, reel-creator, mui, emoji
- source: TR261211-0046 verify S5, A53 (inbox I-222); Reel Creator Opus Android run 2026-12-16-r5-full O-1 · verified: 17.0.0 build 2612111 (2026-12-14); 17.0.0 build 2612151 (2026-12-16)

UiAutomator text gives Reel Creator Home row titles with the emoji as an entity (「Trendande &#128293;」) while the
screen draws the emoji: match row titles by prefix.
During KP-270 (2026-12-16 afternoon only) the source held a wrong character, not the entity; the prefix match still worked.

## KP-265 Android screen recordings hold only changed frames
- kind: quirk · platform: android · use: run · tags: recording, screenrecord, timing, ffmpeg
- source: TR261211-0046 verify S1, A53 (inbox I-228); AIGC Watermark Android run 2026-12-18-r6-full R6-g TC-073 (inbox I-351) · verified: 17.0.0 build 2612161 (2026-12-18)

`device-android.ts record` (screenrecord) writes a frame only when the screen changes, and a recording can end at the
last change, before `record stop`. For real frame times use ffmpeg `-fps_mode passthrough` with showinfo or ffprobe pts
(15–35 ms apart during a transition), never a fixed frame rate.
A recording of the editor started less than ~2 s before Play can miss the first seconds: start it, wait 2 s, then Play
(2612161, A55).

## KP-270 Stage's Reel Creator row titles showed a wrong character instead of the emoji on 2026-12-16
- kind: quirk · platform: android · use: run, ebug · tags: reel-creator, home, emoji, cms, stage
- source: Reel Creator Opus Android run 2026-12-16-r4-full O-18, corrects O-15 (inbox I-263); DRA262612P0232 (PM, CMS content project, read 2026-12-16); Reel Creator Opus Android run 2026-12-16-r5-full O-1, TC-005 (right again) · verified: 17.0.0 build 2612151 (2026-12-16)

On 2026-12-16 from 14:56 (Stage template data published again) until at least 17:08, every entry's Home drew a
Chinese-looking character for the emoji in the row titles (Trending, Year-End Recap, Cinematic…). The data itself held
U+F525 for U+1F525 and so on (`categories[].name` in the template cache, KP-271); that noon it held the real emoji. Right
again at 17:47 after the data was published once more (real emoji in the cache); DRA262612P0232 was verified OK and closed that
evening. A wrong character now is a new data fault: check the cache, then treat it as that ticket come back.

## KP-274 `launch --lang` fails on the Sony XQ-BT52: set the language in Settings
- kind: quirk · platform: android · use: run · tags: sony, locale, device-android, automation, mui
- source: Reel Creator Opus Android run 2026-12-15-r4-full R4-a O-2, R4-c TC-056 (inbox I-275, I-285) · verified: 17.0.0 build 2612101 (2026-12-15)

On the Sony (Android 12) `device-android.ts launch --lang en-US` fails: Appium Settings 8.4.3 answers
`NoSuchMethodException … IActivityManager … updateConfiguration`. Set the system language in Settings › Languages
(add it, drag it first). To remove one: ⋮ › Remove › tick › trash › 「REMOVE」 by id `android:id/button1` (`lbl REMOVE`
did not take); the ⋮ tap can land on the 「USB debugging connected」 heads-up, so wait ~5 s first. Compare KP-235 (A55).

## KP-275 Reading an in-app mute on Android 12
- kind: howto · platform: android · use: run · tags: audio, mute, adb, sony
- source: Reel Creator Opus Android run 2026-12-15-r4-full R4-a TC-017 (`runs/2026-12-15-r4-full/tools/track-volume.sh`; inbox I-277) · verified: 17.0.0 build 2612101 (2026-12-15)

On Android 12 (Sony) `dumpsys audio` has no `mutedState`; an in-app mute shows as the app's audio_flinger track L/R
dB going to -inf (`dumpsys media.audio_flinger`), as the R4 run's `tools/track-volume.sh` reads it.

## KP-276 Swiping the app away in the Sony's recent-apps switcher
- kind: quirk · platform: android · use: run · tags: sony, gestures, automation, kill
- source: Reel Creator Opus Android run 2026-12-15-r4-full R4-d TC-069 (inbox I-287) · verified: 17.0.0 build 2612101 (2026-12-15)

On the Sony XQ-BT52 a `fingerdrag` does not swipe PowerDirector away in the recent-apps switcher; an Appium drag does.

## KP-291 An older TestFlight build installs over a newer one without an uninstall
- kind: howto · platform: ios · use: run · tags: testflight, install, settings, automation
- source: TR261214-0095 verify 2026-12-15 (190090 over 190130 and back, inbox I-246)

TestFlight › PowerDirector › Previous Builds installs an earlier build of the same version over a newer one with no
uninstall, app data kept. This is how a setting only an older build shows (KF-029) can be stored before the newer
build is installed back over it.
