# Observations — 2026-12-21-r8-full

## O-1 · environment · - · R8-a
Setup 17:45:32: the app was killed by Android (am_kill 'stop com.google.android.webview due to killDueToPackageUpdate') while Mine was being opened: a Play Store WebView update, not an app crash (Zygote signal 9, no FATAL). Relaunched with launch --lang en.
Outcome: none — Environment: a Play Store WebView update killed the app at setup (am_kill killDueToPackageUpdate), not a crash; relaunched, no row affected

## O-2 · tooling · TC-020 · R8-d
waitfor "View|…" on the Image to Video task list answered at once on progress_hud_spinnerImageView (waitfor matches resource ids by substring), so the TC-020 wait record reads 262 s while logcat shows the Veo 3.1 task done in ~46 s (applyEffect Done 18:09:30). Later generations were waited on with logcat 「applyEffect status: Done|Error」 instead; their wait records are right.
Outcome: none — Tooling: waitfor matched progress_hud_spinnerImageView by substring; TC-020's wait record overstates (262 s vs ~46 s in logcat); later waits used logcat applyEffect lines; no verdict rests on it

## O-3 · finding · TC-032 · R8-d
AI Storytelling failed twice on 2612161 (R8-d, as R6 O-5 / R5 O-9, KP-175): stories 「AI Storytelling 1221」 (19:47:27) and 「AI Storytelling 1221(1)」 (19:51:06), Hobby & Life, 3 non-AI U_PHOTO photos + the 16 s U_VIDEO clip, Neutral - Sophie, 15s, ◆25 each, waited in place on the history page: within ~1 min each card turned 「View Details」 › 「Need Help? For further assistance, please contact customer service.」; logcat GenericRemoteSource queryTaskStatus error {"error":{"code":"TooManyRequests","message":"Too many requests"}} 429 (19:48:15.666, 19:51:58.525) then StoryTellingRepository: executeMyCreationWorkflow: polling failed. The server finished the first story anyway: FCM 「Good news! Your AI Storytelling task is almost ready」 19:49:01 (pdr://click_ai_storytelling?oid=storytelling_proj_1797853639278), but the history card stayed 「View Details」 after leaving and reopening it. Both charged (Credit Details 「AI Storytelling -25」 19:47 and 19:51, getCreditHistory genscript_60_sec_cyberlink 11:47:31Z / 11:51:14Z; pill 297 → 272 → 247), no refund line by 19:55. R7, which left the page during the wait, got a story: the 0.5 s polling of an open history page may be what draws the 429.
Evidence: screenshots/TC-032-list.png screenshots/TC-032-details.png screenshots/TC-032-retry-list.png screenshots/TC-032-ledger2.png
Outcome: ticket — DRA262612P0140 (charged AI Storytelling tasks kept, no playable video; Assigned) with DRA262612P0225 (429 polling, RDResolved, still 3/3 on 2612161). Refund check at the wrap-up: no refund for the 3 × 25 (19:47, 19:51, 19:54) by 04:01 on 12-22 (~8 h): Credit Details 12/22 03:55 → 12/21 18:36 has no returned/refund row, the run's 37 logcat getCreditHistory reads (to 01:38) none after 11:47Z, totalRemain never rose by 25/75 (screenshots/wrapup-credit-details-*.png; inbox I-390)

## O-4 · knowledge · TC-013 · R8-f
On 17.0.0 (2612161) Text to Video's 「Create another one」 kept the model of the last task (Kling O3 after TC-012, Seedance 2.0 after TC-100), while a fresh open from AI Magic › Text To Video › 「Try It Now」 reset it to 「Kling 4.0」: contradicts KP-083 (which says the picker resets also after 「Create another one」).
Evidence: screenshots/TC-013-form.png
Outcome: knowledge — Inbox I-388 (contradicts KP-083: Text to Video 「Create another one」 keeps the last model)

## O-5 · environment · TC-086 · R8-g
At 21:20:06 (TC-086) the editor's 「Export」 tap (top bar, y≈170) landed while a heads-up push was over the top of the screen: the app went to the background, a Google Play 「訂閱」 (subscriptions) page opened with the toast 「PiP video was enabled before.」, and Back led to the Launcher. Mine then read 「Free」 「Claim Holiday Deal」 with 449 credits: the Pro test subscription (bought 17:48:44) had lapsed. Pro bought again at 21:21:26 from Menu › Upgrade › Christmas Special › Continue on the Play test sheet (annualsubscription_christmas_2611, 「測試卡片，一律核准」, 「你無須真正付費」, ,210.00/30 min): Mine 「Pro」, totalRemain 449 → 549 (+100 monthly bonus). With the app Free the Menu showed 「Remove watermark」 and 「Remove AIGC Watermark」 Off. As KP-264 (pushes catch top-bar taps).
Evidence: screenshots/TC-086-dialog.png screenshots/TC-086-after.png screenshots/r8g-mine2.png screenshots/r8g-playsheet.png screenshots/r8g-mine-pro.png
Outcome: none — Environment: the Pro test subscription lapsed on its 30-min test schedule and a push caught the Export tap; Pro bought again on the Play test sheet 21:21, TC-086 rerun

## O-6 · tooling · TC-072 · R8-g
Stray key events changed an editor project. At 21:25:43 and 21:26:31 (TC-064) device-android 「type」 sent 「Hello, this is a test of the AI voice.」 after 「clear editText」 had closed the TTS text editor, and 「hidekb」 followed: the keystrokes went to the app outside the text box (the editor closed to the Launcher, then the Image to Video intro opened by itself). When the AI Anime project 「Project 12-21(2)」 was reopened at 21:50 (TC-072) it had grown from 11.8 s (after TC-081) to 55 s: extra copies of the source and anime clips and three 「Tap to Edit」 titles, none added by a run command (actions.jsonl has no press in that project between 21:24 and 21:50). TTS text is set with 「setval editText」 and ✓ (btn_ok) from then on; never 「type」 into a field that 「clear」 may have closed.
Evidence: /Users/ethanhsu/Desktop/pdr-spec-casebook/library/pdr/aigc-watermark/android/runs/2026-12-21-r8-full/screenshots/tc072-tl.png /Users/ethanhsu/Desktop/pdr-spec-casebook/library/pdr/aigc-watermark/android/runs/2026-12-21-r8-full/screenshots/tc072-zoom.png
Outcome: fixed — TTS and prompts set with setval + ✓ (btn_ok) from R8-g on, never type after clear; 「Project 12-21(2)」's extra copies kept out of every verdict (TC-072 judged on the anime clip)

## O-7 · tooling · TC-168 · R8-j
recipes/vec-controls.steps did not run as written on the SM-A5560 (R8-i, TC-162/TC-168): 「scrollto Try with inspirations」 did not move the Video Edit by Chat page, so 「tap 259 1757」 hit nothing (the inspirations sat under the bottom bar); a fingerdrag starting on the prompt box raised the keyboard; 「lbl Remove Passersby」 matched the prompt hint 「…remove passersby…」 first (KP-134); the Back after the reference-photo Add Media needed a longer wait; and the prompt was typed with type (R8-g O-6). Also at setup 「lbl Pro」 matched 「New Project」 and opened an empty new project (KP-134).
Outcome: fixed — recipes/vec-controls.steps updated in R8-i: setval for the prompt, wait 3 after the reference-photo Back, fingerdrag 150 1000 → 300 from the source box, ?hidekb, tap 259 1550; ran whole without a stop in TC-174 and TC-180. Pro tab is tapped by id tv_premium.

## O-8 · finding · TC-198 · R8-j
Reel Creator: on a Cinematic template's media page (Micro Cinema, the camera photo picked, 「Your media 1/1」, 「Generate ◆ 48」) a tap on the template cover (reelCreatorPreviewCover) replaces the page with another template's media page, 「Cover Story · Photos & Videos · 1:00」 (Year-End Recap) with 「Your media 0/40」, a Language row and Generate disabled; the picked photo is dropped. Back then goes Cover Story's Add Media (All / Video / Photo) › the Micro Cinema preview, whose 「Use」 now opens the Photos & Videos picker (All tab, multi-select 0/40) instead of the Photo picker. Seen 3 of 3 from Editor › Global › AI Magic › Reel Creator and 1 of 1 from Launcher › AI Magic tab › Reel Creator (same on both entries), 17.0.0 (2612161), Stage, A55. Expected: the cover shows the Micro Cinema sample or does nothing. Not an AIGC Watermark row; belongs to the Reel Creator tables.
Evidence: screenshots/TC-198-thumb.png screenshots/TC-198-cover.png screenshots/TC-198-cover-back.png screenshots/TC-198-cover-back2.png screenshots/j-now.png screenshots/TC-198-cover3a.png screenshots/TC-198-ref-cover.png
Outcome: ebug — ISS-AWA-50

## O-9 · knowledge · TC-252 · R8-k
Talking Avatar's Voice Changer sheet from an audio clip (TC-252, 00:51) opened filled at once (Effect / Professional / Mellow / Bright / Deep / Other with voices), about 3 h after the app's last launch and after AI Voice Changer had been used in R8-g; R7 saw it empty for 15 s – 2 min (KP-296, ISS-AWA-46). Bears on KP-296: the empty sheet did not reproduce this time.
Evidence: screenshots/TC-252-vc-1.png
Outcome: knowledge — Inbox I-387 (bears on KP-296 / ISS-AWA-46: intermittent)

## O-10 · environment · TC-252 · R8-k
The Pro test subscription bought/renewed on the Play test sheet lapsed at ~00:52: Stage pushes 「Your benefits end in 1 days 😢 Keep enjo…」 and 「Oh no .. Your VIP benefits have ended …」 showed as heads-up banners over Talking Avatar (TC-252). Pro bought again before the next rows.
Evidence: screenshots/TC-252-vc-Other.png screenshots/TC-252-vc-after-filter.png
Outcome: none — Environment: the Pro test subscription lapses on its 30-min test schedule; bought again on the Play test sheet 01:00:48 (Pro, +100), no row affected

## O-11 · finding · TC-276 · R8-l
Text to Image opened from the editor's PIP Photo toolbar › Tools: system Back on its history page (iv_history) once went straight back to the editor, closing Text to Image as well; on a second try the same Back returned to the Text to Image page, as it did from the Photo toolbar entry (TC-270). Not reproduced; could be a doubled key event.
Outcome: none — Held: not reproduced (1 of 2; the second Back returned to Text to Image as from the Photo entry); possibly a doubled key event; recheck before any eBug (listed under Not raised in ebugs/2026-12-21-r8)

## O-12 · tooling · TC-330 · R8-m
TC-330: a fingerdrag meant for the AI Style Transfer tab row (y 1032) landed on the editor preview and moved the selected overlay photo to the left edge; the panel was closed with ✕ and the move undone with the editor's ↶ (photo back in place, TC-330-fix2) before the rest of TC-330 and TC-332/333 were run. The tab row of the panel is at y ≈ 1482–1617 on the A55.
Evidence: screenshots/TC-330-compare.png screenshots/TC-330-fix1.png screenshots/TC-330-fix2.png
Outcome: none — A slip of the segment's own swipe, undone on the phone (↶) before the rows that depend on the photo's place were run; no result rests on the moved photo.

## O-13 · finding · TC-343 · R8-n
After a generation from Global › Audio › AI Music Generator (TC-343), the generating popup closed by itself and My AI Music opened (~10 s, no tap). System Back from that My AI Music, then system Back again, left the AI Music Generator page with only its top bar (‹, title, pill 219, history icon) and an empty fragment_container: no chips, sliders or Generate button, for at least 5 s; its ‹ returned to the editor. Opening My AI Music with the history icon and pressing Back twice instead shows the form and then the editor (obs-back1/2.png). Not covered by any row.
Evidence: screenshots/obs-empty-generator.png screenshots/obs-back1.png screenshots/obs-back2.png
Outcome: ebug — ISS-AWA-51

## O-14 · finding · TC-351 · R8-n
O-13 again after TC-351 (Global › AI Magic entry): the auto-opened My AI Music › Back showed the form, a second Back the AI Music Generator page with only its top bar (empty fragment_container, pill 214 stale) instead of the editor; its ‹ went to the editor. So the auto jump to My AI Music seems to stack a second generator page; reproduced from both editor entries.
Evidence: screenshots/obs2-back1.png screenshots/obs2-back2.png screenshots/obs2-back3.png
Outcome: ebug — ISS-AWA-51

## O-15 · finding · TC-359 · R8-n
O-13 again after TC-359 (Global › Audio › Music entry): auto-opened My AI Music › Back → form, Back → the AI Music Generator page with only its top bar (empty, obs3-empty.png); its ‹ went to the Music library (obs3-after.png). Seen after all three generations of R8-n.
Evidence: screenshots/obs3-empty.png screenshots/obs3-after.png
Outcome: ebug — ISS-AWA-51

## O-16 · knowledge · TC-008 · wrap-up
After the R8-h pm clear on 2612161 the Play Pro test subscription was recognised at first launch (credits popup 「100 monthly credits have been added with your Pro subscription」) and 「Remove AIGC Watermark」 still read On, signed out and after Google sign-in; Google sign-in after pm clear worked with no password (bindMemberSuccess: 0, +30 giveaway_loyalty). Confirms KF-028 (On with Pro recognised as well as Free) and KP-093 (sign-in after pm clear on Stage).
Evidence: screenshots/TC-008-after-start.png screenshots/TC-008-signedin.png
Outcome: knowledge — Inbox I-389 (confirms KF-028 and KP-093 after pm clear on 2612161)
