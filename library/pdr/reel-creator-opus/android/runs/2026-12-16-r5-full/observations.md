# Observations — 2026-12-16-r5-full

## O-1 · knowledge · TC-005 · R5-a
contradicts KP-270: on 2026-12-16 17:47 Stage's Reel Creator row titles show the right emoji again on every row (fire, calendar, film camera, film strip, teddy bear, boxing glove); the template cache holds U+1F525, U+1F4C6, U+1F4FD, U+1F39E, U+1F9F8, U+1F94A, with a newer publishDate 1797441176. The CMS data of DRA262612P0232 looks corrected.
Evidence: screenshots/TC-005-1.png screenshots/TC-005-5.png
Outcome: knowledge — KP-270 corrected, KP-262 adjusted; DRA262612P0232 read 2026-12-16: verified OK, closed

## O-2 · knowledge · TC-009 · R5-b
After a first entry on a cleared app the phone downloads 10-20 Mbps for more than 30 s from the Reel Creator Home's opening (17F-QAAPP-2.4G, A53); a template preview opened meanwhile stops at 1.6-1.7 s of its example for 4-5 s. Wait about 25 s on the Home before judging a first preview's playback; Paper Play's example is a 16.4 MB, 20-s 1080 x 1920 file at 6.6 Mbps.
Evidence: screenshots/TC-009-hint4-sheet.jpg
Outcome: knowledge — KF-035 (new); likely cause on draft ISS-RCO-41

## O-3 · environment · TC-007 · R5-b
After Wi-Fi off and on the phone can join 17F_QA_Wifi_5G instead of 17F-QAAPP-2.4G: check wifi status and tap 17F-QAAPP-2.4G in Settings > Wi-Fi (done after TC-007).
Outcome: table — fixtures.md: check the Wi-Fi after an offline row (KP-105)

## O-4 · tooling · TC-036 · R5-c
Replay flow R5-b-03 (TC-036) runs on past the row into R4's extra check with album rcx-exact, which R4 removed from the phone, so it stops at step 34 after the row's own steps; the list could end at step 28. Flow R5-b-02 (TC-028) taps the panel's third x at a fixed x position, which is a photo or a clip depending on how far the panel is scrolled.
Outcome: none — Two replay lists made from R4; both rows were finished and judged; the next run's lists are cut from R5

## O-5 · knowledge · TC-027 · R5-c
On the A53 the album rc-opus on the All tab lists only the 22 videos: the videos (Movies/rc-opus) and photos (Pictures/rc-opus) are two albums of the same name, and the Photo tab switches to the photo one. Rows that check photos and videos together on All need the album All, where the rc-verify photos 01-40 and clips V1-V4 sit within two scrolls of the top.
Outcome: knowledge — KF-008 and fixtures.md

## O-6 · knowledge · TC-084 · R5-d
Use the wait on the A53, 2612151: four Paper Play reels went on after their page was left (template preview, Add Media, 20 templates opened meanwhile), each finished with one charge. Five reels 9 min 19 s - 10 min 38 s after the upload (KP-246 says 11 min 46 s - 14 min 2 s earlier the same day), so server times vary by the hour. Confirms KP-254 and KP-246.
Evidence: screenshots/TC-084-g5-view.png
Outcome: knowledge — KP-246, KP-254

## O-7 · knowledge · TC-084 · R5-d
Opening My Credits from Mine shows 「Claim daily credits」 first on a Free account; claiming adds 3 credits (25210 to 25213, ledger 「Daily Credit Bonus +3」 19:33). A tap on 「Details」 while the 「3 Credits Received」 notice is up does nothing: wait for it to go.
Evidence: screenshots/TC-084-mycredits.png screenshots/TC-084-ledger.png
Outcome: knowledge — KP-041

## O-8 · knowledge · TC-076 · R5-d
With PowerDirector in the background (Home screen) during a generation, the app's task cache turned to NetworkError about a minute after Generate (TC-060's task 28713700, 20:41:01) and stayed so, while the server went on: the completion push came at 20:51:11 and the result opened from it with one charge. tools/gen-timing.py stops at that status, so for a background wait time the finish from the push line (click_cinematic_reel_creator?oid=...) in logcat. Adds to KP-255 / KP-254.
Evidence: screenshots/TC-076-3.png screenshots/TC-076-6.png
Outcome: knowledge — KP-255, KP-254

## O-9 · knowledge · TC-061 · R5-d
A Paper Play reel of ten 5-s clips (TC-061, task 28713761, 17.0.0 2612151) took 20 min 39 s from Generate to the server's finish, with the uploads done in 4 s and no error in the log: longer than the 8 min 33 s - 15 min 39 s range in KP-246. The other Paper Play reels of this segment took 9 min 19 s - 12 min 26 s. Plan waits on 21 min.
Evidence: screenshots/TC-061-5.png
Outcome: knowledge — KP-246: plan waits on 21 min

## O-10 · environment · TC-081 · R5-e
TC-077 (step 2) and TC-081 (step 3) name 「TikTok」, which this phone (A53) does not have; by KP-273 the result page hides a missing app, so both rows are Blocked test-data here instead of R4's Fail (question). They need TikTok installed, or a row wording that says the target is hidden when its app is missing.
Evidence: screenshots/TC-077-3.png
Outcome: table — fixtures.md names the TikTok phone; next draft rewords TC-077 and TC-081 (KP-273)

## O-11 · knowledge · TC-086 · R5-e
On the evening of 2026-12-16 (Stage, 2612151, en-US) AI Magic › AI Creation reads 「Reel Creator」 (2 of 2 launches); at 14:30 the same day (R4) it still read 「Cinematic Reel Creator」: the CMS name was changed, no app change. Contradicts KP-184 and KP-234 (the card part). The TC-086 failure of R4 is gone.
Evidence: screenshots/TC-086-1.png screenshots/TC-086-4.png
Outcome: knowledge — KP-184, KP-234, KP-012 corrected

## O-12 · tooling · TC-095 · R5-e
Replay flow R5-e-02 pressed 916,668 (--on View) on the card that was still 「Processing…」: the guard accepted the element's class name 「View」 (card_background) as the button text 「View」. Nothing happened (the tap has no effect there), the flow then stopped at its wait. The guard should match id, text or content-desc, not the class, and a flow with a generation should wait before the View press.
Evidence: screenshots/TC-095-replay-4.png
Outcome: none — Guard not changed: device scripts are shared with the AI Transition run in progress; to fix after it (match id, text, content-desc, not the class View); nothing was harmed

## O-13 · knowledge · TC-098 · R5-f
More Paper Play times on 2612151 (A53, ◆90, 8 photos + 2 clips, one task at a time, evening of 2026-12-16), Generate to the notice: 9 min 43 s, 9 min 23 s, 11 min 0 s, 10 min 57 s; none failed, each charged once (ledger 21:49, 22:05, 22:19, 22:34). Result page after 「View」: 2 - 27 s of spinner during the download. The editor's time stayed 00:00/00:05 on 3 of 3 returns (Global, Photo, PIP Photo). Confirms KP-246, KP-247, KF-021.
Evidence: screenshots/TC-098-ledger.png
Outcome: knowledge — KP-246, KP-247, KF-021

## O-14 · tooling · TC-065 · wrap-up
Recipe launch-to-launcher.steps waited for the tile label 「Cinematic Reel Creator」, which the Stage CMS now shows as 「Reel Creator」 on the Launcher, so it stopped at its last step with the Launcher in front; the recipe now matches both.
Evidence: screenshots/R5-f-end.png
Outcome: fixed — launch-to-launcher.steps now waits for 「Reel Creator」, which matches both names; replayed OK
