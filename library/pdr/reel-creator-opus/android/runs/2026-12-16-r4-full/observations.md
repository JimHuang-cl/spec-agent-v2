# Observations — 2026-12-16-r4-full

## O-1 · finding · TC-002 · R4-a
On the first entry after pm clear (Samsung A53, 2612151) the Demo page's video crawled for the first 45 s: one scene each held about 14 s, 12 s and 15 s in a 60 fps recording with no frame gaps, while the Home behind was still loading its cards (logcat Glide SocketTimeoutException / Socket is closed). From about 60 s it looped normally every 12 s.
Evidence: screenshots/TC-002-loops-sheet.jpg screenshots/TC-002-loops2-sheet.jpg
Outcome: none — Slow 17F_QA_Wifi_5G network (KP-105); the Demo looped normally after 60 s and on the other network

## O-2 · finding · TC-006 · R4-a
Reel Creator Home card images (webp, one measured at 4.9 MB) failed to load on 17F_QA_Wifi_5G: logcat Glide 'Load failed' with SocketTimeoutException / Socket is closed. A card whose load failed stayed an empty dark tile with no spinner, placeholder or message, and did not load again while the Home stayed open (Trending card 2, about 5 min); reopening the Home after Wi-Fi off and on loaded it.
Evidence: screenshots/TC-006-u1.png screenshots/TC-006-v3.png screenshots/TC-006-w1.png
Outcome: ticket — DRA262612P0133 (Close): its fix leaves a card plain after a failed load; the failure came from the slow network

## O-3 · environment · TC-009 · R4-a
On 17F_QA_Wifi_5G template example videos stopped for 5-7 s a moment after they opened (Paper Play near 1.7 s, Retro Poster near 1.1 s) with no loading sign; about 86 kB/s arrived on the phone while ping was 0% loss. On 17F-QAAPP-2.4G the next template played steadily from its first second. The segment went on with 17F-QAAPP-2.4G (agrees with KP-105).
Evidence: screenshots/TC-012-2-sheet.jpg
Outcome: none — Network (KP-105); the run moved to 17F-QAAPP-2.4G

## O-4 · knowledge · TC-016 · R4-a
The template preview's timeline drag now shows the frame under the finger in both directions on Paper Play (20 s example, A53, 2612151), contradicts KF-028 (one still frame, or a few frames about 4 s apart, on earlier builds).
Evidence: screenshots/TC-016-drag-sheet.jpg
Outcome: knowledge — KF-028

## O-5 · knowledge · TC-036 · R4-c
The rc-opus clips carry an audio track that makes Android's MediaStore read them 21 ms long (5.021 s, 290.021 s, 300.021 s). Add Media dims by that exact length but accepts and counts by whole seconds, so 290.021 + 5.021 + 5.021 s is accepted as 05:00 / 05:00 and the 300.021 s clip too. Adds to KF-010 (whole seconds in the counter). Boundary rows need clips without audio (ffmpeg -an -c copy of the same files reads exactly 5000 / 290000 / 300000 ms) beside the present ones; five such copies were pushed for TC-036 and removed again.
Evidence: screenshots/TC-036-x0.png screenshots/TC-036-x1.png screenshots/TC-036-x2.png
Outcome: ebug — ISS-RCO-37

## O-6 · knowledge · TC-024 · R4-c
On 2612151 Add Media's bottom panel with 「0/40 files · Video 00:00 / 05:00」 shows before any pick (the earlier build's missing panel, DRA262612P0083, is gone); there is still no 「Next」 at 0/40. The note in recipes/open-add-media.steps that the panel appears only with the first pick is out of date.
Evidence: screenshots/TC-024-1.png
Outcome: knowledge — KF-034

## O-7 · knowledge · TC-026 · R4-c
Paper Play's preview page reads Generate ◆90 (27140 credits, Free, 2612151); KF-005 gives ◆70, KP-189 says ◆90 for Cover Story and Memory Quest since December 15. Server value.
Evidence: screenshots/TC-026-4.png
Outcome: knowledge — KP-189

## O-8 · knowledge · TC-052 · R4-c
The app keeps Reel Creator's template list as the CMS sends it in /sdcard/Android/data/<pkg>/files/CinematicReelCreator/reel_creator_template_cache.list (JSON, adb-readable, 32 templates on Stage 2026-12-16): per template can_select_language, photo_quantity_minimum / maximum, aspect_ratio_toServer and category. All 20 photos & videos templates (ApiSource CreativeReel) have can_select_language true, 10 / 40 files and no aspect-ratio key; the photo templates have a fixed aspect_ratio_toServer 9:16. Rows that need a template with another setting can be checked there first. Agrees with KF-001 and KF-004 (the year-end row now holds 4 templates, not 5).
Evidence: screenshots/TC-052-survey-sheet.jpg
Outcome: knowledge — KP-271, KF-001, KF-004

## O-9 · knowledge · TC-055 · R4-d
Paper Play (4 clips + 6 photos, ◆90) on 2612151 took 11 min 12 s from Generate to 「View」 with an empty progress bar, then the result opened at once; agrees with KF-033 and KP-246.
Evidence: screenshots/TC-055-3.png
Outcome: knowledge — KF-033, KP-246, KP-272

## O-10 · finding · TC-078 · R4-d
「Save」 on a Reel Creator result writes the file to the album folder Movies/cyberlink/PowerDirector/Video Enhance/ (ReelCreator_28707147 - <ms>.mp4), another tool's name.
Evidence: screenshots/TC-078-2.png
Outcome: ticket — DRA262611P0369

## O-11 · finding · TC-076 · R4-d
Opening PowerDirector from the completion push shows the toast 「PiP video was enabled before.」 over the splash and the loading result page (17.0.0.2612151, A53): reads like a debug message.
Evidence: screenshots/TC-076-open-sheet.jpg
Outcome: none — Same toast as DRA252508-0017, closed NAB without a reason; no spec basis, listed under Not raised for the reviewer

## O-12 · spec · TC-073 · R4-e
Recent Task's home icon leads to the PowerDirector Launcher Home, also when Recent Task was opened from the Reel Creator Home (2612151, A53); answers the assumption of Q-6 / R-096. Opened from a completion push, Recent Task has a home icon at the left instead of ‹.
Evidence: screenshots/TC-073-4.png screenshots/TC-061-0.png
Outcome: table — Answers Q-6: TC-073's home icon leads to the Launcher Home; change the row at the next draft

## O-13 · knowledge · TC-074 · R4-e
The reel is downloaded by the app itself right after the completion notice (DownloadUriTask 13:21:51 – 13:22:02 after the push at 13:21:48), before any 「View」: adds to / contradicts KF-021 (downloads only when the result page opens). When the app was in the background the download ran on opening from the push (~20 s spinner).
Evidence: screenshots/TC-074-1.png
Outcome: knowledge — KF-021

## O-14 · knowledge · TC-057 · R4-e
Seven Paper Play reels on 2612151 (◆90 each) took 15 min 39 s, 9 min 36 s, 9 min 41 s, 9 min 54 s, 8 min 47 s (clips only), 11 min 6 s (photos only) and 11 min 5 s; none failed, none was refunded or charged twice (ledger).
Evidence: screenshots/TC-070-ledger1.png screenshots/TC-070-ledger2.png
Outcome: knowledge — KP-246, KP-189

## O-15 · finding · TC-090 · R4-e
Reel Creator Home opened from the editor (Global › AI Magic) draws a wrong Chinese-looking character instead of each row title's emoji: 「Trending 灥」, 「Year-End Recap 喎」, 「Cinematic 醶」 (2 of 2), while the same Home opened from the AI Magic tab draws the emoji. The page source holds U+F525, U+F4C6, U+F4FD where the emoji are U+1F525, U+1F4C6, U+1F4FD: the code point is cut to 16 bits. 17.0.0.2612151, A53, en-US. KP-262 (HTML entities in the source) holds only for the AI Magic / Launcher entry.
Evidence: screenshots/TC-090-3.png screenshots/TC-090-4.png screenshots/TC-086-2.png
Outcome: none — wrong cause, corrected by O-18

## O-16 · finding · TC-095 · R4-e
A Reel Creator task reads 「View」 as soon as the server is done, but the result page then shows only a spinner until the app has downloaded the reel: 54 s for a 64 MB reel (TC-092, tap 15:19:03, download 15:18:55 – 15:19:56) and 36 s (TC-095, tap 15:35:43, download 15:34:53 – 15:36:19) on 17F-QAAPP-2.4G, no percentage, no text. Over the 10-s wait rule (verdict rule 2). Adds to O-13 and KF-021.
Evidence: screenshots/TC-095-2s.png screenshots/TC-095-2a.png
Outcome: ebug — ISS-RCO-39

## O-17 · knowledge · TC-095 · R4-e
The completion notice can come late: in TC-095 Recent Task showed 「View」 from 15:34:53, the push and the in-app 「Good news!」 banner came at 15:37:17, 2 min 24 s later and after the result had been viewed (TC-088 and TC-092: at the same moment). A wait that watches only the banner misses the finish; the task cache (KP-254) or the card shows it.
Evidence: screenshots/TC-095-2n.png screenshots/TC-095-3c.png
Outcome: knowledge — KF-021, KP-254

## O-18 · finding · TC-090 · R4-f
Corrects O-15 (it is not the editor entry): since 14:56 every Reel Creator Home, from the Launcher and after a relaunch too, draws a wrong Chinese-looking character instead of the row titles' emoji (Trending, Year-End Recap, Cinematic; also Transitions and Sport in the data). The Stage template data was published again at 14:52:57 (publishDate in the app's reel_creator_template_cache.list), and its category names now hold U+F525, U+F4C6, U+F4FD, U+F39E, U+F94A; the 12:16 copy of the same file held the real emoji U+1F525, U+1F4C6 and so on. So the published Stage CMS data most likely lost the emoji (code point cut to 16 bits); the app's own parsing was not ruled out. Check the Home again at the next segment start; to be reported to the CMS side.
Evidence: screenshots/TC-086-2.png screenshots/TC-090-3.png screenshots/R4-e-launcher-home.png screenshots/R4-e-relaunch-home1.png
Outcome: ticket — DRA262612P0232

## O-19 · knowledge · TC-092 · R4-f
DRA262612P0191 (KP-247) does not reproduce on 2612151: after a full generation and viewing the reel, ‹ back to the editor leaves the time at 00:00/00:05, selection and clips unchanged, 3 of 3 (Global, Photo, PIP Photo toolbar). KP-247 holds for earlier builds only.
Evidence: screenshots/TC-092-3b.png screenshots/TC-095-3b.png screenshots/TC-098-3b.png
Outcome: knowledge — KP-247

## O-20 · knowledge · TC-088 · R4-f
Four Paper Play reels (8 photos + 2 clips, ◆90) on 2612151 took 14 min 29 s, 15 min 19 s, 9 min 53 s and 8 min 33 s from Generate to the notice or 「View」; all finished, each charged once, no refund (ledger 14:35, 15:03, 15:25, 15:41). Agrees with O-14; longer than KP-246's 11 min for Paper Play.
Evidence: screenshots/TC-098-ledger.png
Outcome: knowledge — KP-246

## O-21 · knowledge · TC-084 · wrap-up
Reel Creator's task cache (KP-254) times a Photos & Videos task end to end although logcat has no upload line: resultStatus.a goes Uploading, TaskCreateSuccess, Waiting (about 60 s), Applying (progress stays 0), Success; uploadedMediaIds counts up; applyTimestamp marks the end of the upload. Five Paper Play reels (6 photos + 4 clips, 2612151): upload 6 to 10 s, processing 11 min 46 s to 14 min 2 s, 13 min 17 s on average. Touches KP-125 and KP-246. Helper tools/gen-timing.py.
Evidence: screenshots/TC-084-g1-success.png
Outcome: knowledge — KP-254, KP-246, KP-125

## O-22 · knowledge · TC-065 · wrap-up
Buying a 50-credit pack from My Credits opened with the credit pill (2612151, Free, SKU pdrm_50_credit_freeuser): the Play sheet is in English on this A53 (「Test card, always approves」, 「1-tap buy」), an offer of 1000 credits follows, no backup dialog; the app stays on My Credits and one Back returns to the preview page with picks and Language kept. recipes/buy-credits-50.steps expects the Chinese sheet and the A55's positions, so it does not work here. Touches KP-071, KF-019, KP-197.
Evidence: screenshots/TC-065-2.png screenshots/TC-065-4.png
Outcome: knowledge — KP-071, KF-019, KP-197
