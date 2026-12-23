# Observations — 2026-12-18-r7-full

## O-1 · tooling · TC-007 · R7-a
A plain device-android.ts launch on the SM-A5560 (system locale zh-Hant-TW, no .locale-orig in the run folder) brought PowerDirector up in Traditional Chinese; 'launch --lang en' restored English. Segments on this phone should relaunch with --lang en.
Evidence: screenshots/TC-007-1.png
Outcome: knowledge — I-376 (launch --lang en on the SM-A5560)

## O-2 · tooling · TC-121 · R7-c
On the Text to Image result page opened from Menu › My Artwork (village, after TC-051's save, 21:10) 'device-android.ts id iv_home' reported 「clicked id iv_home」 twice but the page stayed; a tap by position on the same icon (1001,157) went to the Launcher at once. Later 'id iv_home' on other result pages worked. Possibly a click sent while the save toast or animation held the view; not seen to be an app defect.
Evidence: screenshots/tc121-where.png screenshots/tc121-home-tap.png
Outcome: none — one-off: later 'id iv_home' presses worked on other result pages; not an app defect

## O-3 · tooling · TC-093 · R7-d
On the Image to Video task list a waitfor 「View」 is met at once by an older task's View (and once by the progress HUD right after Generate), so it cannot tell when a new task finishes; R7-c added tools/wait-views.sh (waits for N 「View」 buttons by els, presses nothing) and tools/itv-pull-check.sh (pulls the newest Image to Video save, frames, label box, c2patool). Candidates for a recipe / device command.
Outcome: fixed — tools/wait-views.sh and tools/itv-pull-check.sh written in the run folder (recipe / device command candidates)

## O-4 · knowledge · TC-111 · R7-d
On 2612161 the Reel Creator and Character Motion Swap task lists opened from My Artwork kept showing 「Processing…」 with the old 「N minutes left…」 and 0.0 after the task had finished (Horror Movie 01: still 「5 minutes left…」 0.0 at 22:26, 11 min after Generate, while a 「Good news! Your Reel Creator task has been completed」 notice had come at ~22:23); pulling the list down refreshed it to 「View」. Related to KP-103 (My Artwork tiles), here the task list itself.
Evidence: screenshots/TC-111-ledger.png
Outcome: knowledge — I-369

## O-5 · environment · TC-100 · R7-e
Text to Video 「Seedance 2.0」 (9:16 / 5s / Fast / 720p / On, ◆ 40, prompt 「A paper boat floating down a small stream in a forest, soft morning light」) task 「Custom 3」 started 23:07:07 failed on the server at 23:09:51 (logcat ImageToVideoRepository 「applyEffect status: Error null」 after ~2.7 min of 「Applying 0」); the task card showed 「View Details」 → 「An Error Has Occurred / Your credits have been refunded…」. Refund correct: pill 208 before, 208 after the failure and after leaving and reopening; Mine › 208 › Details: 「Text to Video -40」 23:07 and 「Generation failed, credits returned +40」 23:09 (getCreditHistory actionId genvideo_1_sec_bytedance_seedance2.0fast_enable_720p, sid 0d340bc5, eventId returned_gfail). The same model and prompt worked in R6 (11:37). Retried for TC-100.
Evidence: screenshots/TC-100-task-fail.png screenshots/TC-100-details.png screenshots/TC-100-ledger.png
Outcome: none — Stage server failure (applyEffect Error null); the app failed the task and refunded +40 correctly: not a defect of this build

## O-6 · knowledge · TC-059 · R7-g
On the SM-A5560 (2612161) a VIEW intent on a song's MediaStore URI (audio/mp4) now opens the system chooser 「選擇開啟工具」 (Voice Recorder 語音錄製 / Spotify / YouTube Music, 僅此一次 / 一律採用) instead of going straight to Voice Recorder's quick player; naming the component (-n com.sec.android.app.voicenote/.activity.QuickPlayerActivity) opens the quick player directly. Partly contradicts KP-096 (Spotify / YouTube Music seem newly installed).
Evidence: screenshots/TC-059-player.png
Outcome: knowledge — I-370 (partly contradicts KP-096)

## O-7 · finding · TC-070 · R7-i
In 「Project 12-18(2)」 the non-AI clip U_20250224163404216.mp4 shows as a black frame in the editor preview for its whole span, and is black in the exported files too (TC-071 0–6.5 s, TC-081 0–5 s, TC-072), after the clip's Video toolbar › Effects › AI Anime Video task (Vivid, 23:39–23:49) and 「Add to Timeline」. Before the AI Anime step the same clip showed normally (screenshots/r7g-ed.png); in four other new projects with the same clip this segment it showed and exported normally (TC-064/067/073/076/082). Reopening the project from the Project tab did not bring it back (TC-070-reopen.png); the Project tab thumbnail is black too. The AI Anime clip itself shows normally. Not seen in R6 (A55, same build). Candidate eBug after a recheck on a new project.
Evidence: screenshots/r7g-ed.png screenshots/TC-070-reopen.png screenshots/TC-071-strip.png screenshots/TC-072-play-1.png
Outcome: none — held: one project only (four other projects with the same clip were fine); recheck on the phone before any eBug; listed under Not raised in ebugs/2026-12-19-r7

## O-8 · tooling · TC-070 · R7-i
The editor's full-screen hint (「Double tap on preview to watch your video at full screen.」, KP-075) had its 「Don't show again」 ticked by mistake at 23:52 (a tapif meant as a check pressed it), so first Plays no longer show the hint on this install until a reset (screenshots/r7g-hint-ticked.png). No row of the table depends on it. Also: Appium screen recordings of the editor preview came out black on this phone (recordings/TC-070-preview.mp4), so the preview rows were judged from quick screenshots instead of tools/preview-grid.sh.
Evidence: screenshots/r7g-hint-ticked.png
Outcome: none — the hint's Don't show again ticked by a tool press, no row depends on it; black Appium recordings, rows judged from screenshots

## O-9 · tooling · TC-164 · R7-i
Replay flow R7-i-01 stopped at step 26 (TC-164: 「expect "Import a Video"」) although the page showed 「Import a Video」 a moment later: the expect ran before the Video Edit by Chat page had drawn its source box. Nothing was pressed; carried on with --from 27. Also TC-160's flow has no screenshot of either Video Edit by Chat page, so its comparison had to be redone by hand.
Evidence: screenshots/do-fail-20261219-003220.png
Outcome: none — replay timing (expect before the page drew); nothing pressed, carried on with --from 27

## O-10 · knowledge · TC-187 · R7-i
KP-288 seen again on 2612161 (Stage, 2026-12-19 01:09–01:36): an Image to Video Pixverse V6 task from the editor stayed 「Processing… 1 minute left…」 at 95 (applyEffect status Waiting, then Applying 0) for 25 min, then failed (, 「An Error Has Occurred / Credits have been refunded…」) with 「Generation failed, credits returned +20」 at 01:34, no banner; a Kling O3 task started at 01:19 also sat at 95 and finished only at 01:36 (~17 min, KP-288 had it at ~2 min). The Stage queue was slow for both; the refund matched.
Evidence: screenshots/TC-187-list.png screenshots/TC-187-fail-details.png screenshots/TC-187-ledger.png
Outcome: knowledge — I-371 (KP-288 seen again)

## O-11 · knowledge · TC-190 · R7-i
AI Art 「Try with example」 (Baby Face) failed twice in a row on Stage at 01:42 and 01:44 with 「Session timeout. Try again to proceed.」 and grey tiles (the second via 「Generate more for 6」); each time the 6 credits came back within seconds (pill 442 → 448). The third try at 01:45 worked in ~90 s. Confirms KP-102 on 2612161.
Evidence: screenshots/TC-190-timeout.png screenshots/TC-190-gen2.png screenshots/TC-190-gen3.png
Outcome: knowledge — I-372 (confirms KP-102)

## O-12 · tooling · TC-167 · R7-j
Replay flows R7-i-02 and R7-i-06 each stopped right after the editor AI Magic menu opened: the flow pressed 「Video Edit by Chat」 / 「Image to Video」 while the menu was still animating, the press did not take and the next page check failed (nothing else pressed); pressing the item again by hand and --from N carried on. Flows R7-i-02/-03/-04 hold the Video Edit by Chat model picks without a screenshot of the price, so TC-168/174/180 (and TC-186/192 by the same lack) were done by hand with tools/vec-models.sh and tools/itv-models.sh (new this segment). Also: on the 「Leave this page?」 dialog lbl Leave hits the title; tap action2Button.
Evidence: screenshots/r7i-stop2.png
Outcome: fixed — tools/vec-models.sh and tools/itv-models.sh written; menu presses carried on by hand and --from

## O-13 · tooling · TC-226 · R7-j
device-android.ts lbl "Text to Video" reported no element on the editor's Global › AI Magic sheet (17.0.0, 2612161) although els lists TextView label 「Text to Video」 at 290,1779 (two lines); the item was tapped by position (346,1730, as the R6 replay list does). Likely a line-break or whitespace difference in the label text.
Outcome: none — item tapped by position as the R6 replay list does; lbl line-break difference in the label

## O-14 · tooling · TC-228 · R7-j
Replay list R7-j-04 (TC-228) stopped at steps 61 and 74: R6 picked Text to Video models by position in the model sheet, and on this run the sheet opened scrolled about 175 px lower, so the recorded position met another row (the --on check stopped it, nothing pressed). The row was finished with tools/ttv-model-price.sh (scrollto by model name) and a new tools/ttv-settings-price.sh. Model picks in a sheet need scrollto by name in a replay list, not positions.
Outcome: fixed — tools/ttv-model-price.sh used and tools/ttv-settings-price.sh written (scrollto by model name)

## O-15 · environment · TC-226 · R7-k
The Pro test subscription bought at 21:03 (R7-a, yearly plan on the Google Play test sheet, which renews every 30 min) had lapsed by 02:51 on 2026-12-19: Mine read Free and Text to Video's Seedance 2.5 showed 「Subscribe Pro to Unlock」 on the Launcher entry. The Reel Creator rows before it need no Pro (KP-189). Bought again at 02:52:33 from Mine › Claim Holiday Deal › /Year › Continue on the test sheet; Mine then read Pro and credits 273 → 373 (+100 monthly).
Evidence: screenshots/j-mine-tier.png screenshots/j-play-sheet.png screenshots/j-mine-pro3.png
Outcome: knowledge — I-377 (Pro test subscription lapses during a long run)

## O-16 · finding · TC-252 · R7-k
Talking Avatar's Voice Changer sheet (Step 2 from an audio clip) opens empty with no loading indicator after a launch: empty on two opens 04:10 and 04:12 (12 s wait) until the editor's Audio Tools › AI Voice Changer had loaded its list, then filled; after a relaunch empty at +15 s, filled by +45 s. R6 on the same build saw it filled at once. Recorded on TC-252 (Fail defect).
Evidence: screenshots/TC-252-vc-recheck.png screenshots/TC-252-vc-relaunch.png screenshots/TC-252-vc-relaunch-45s.png
Outcome: ebug — ISS-AWA-46

## O-17 · tooling · TC-252 · R7-k
A plain 'launch' (used for the TC-252 relaunch repro) restored the phone's system locale zh-Hant-TW, so the app came up in Traditional Chinese; 'launch --lang en' put it back in English. Segments that relaunch must use 'launch --lang en' on this phone.
Outcome: knowledge — I-376 (launch --lang en on the SM-A5560)

## O-18 · knowledge · TC-262 · R7-l
Text to Image keeps the last model picked per entry: Editor › Global › AI Magic › Text to Image opened on GPT-Image-2 (Launcher › AI Magic tab opened on GPT-Image-2.6 Sunburst); after GPT-Image-2.6 Sunburst was picked there in TC-264, the next opens from the editor showed it. Its model list opens as an in-page dropdown scrolled to the selected model, and a full-height scrollto sweep closes it (tools/t2i-model-prices.sh now sweeps inside the dropdown).
Outcome: knowledge — I-373

## O-19 · tooling · TC-270 · R7-l
tools/t2i-model-prices.sh did not find the first five models (GPT-Image-2.6 Sunburst … GPT-Image-2.5 Sunburst) in the Text to Image model dropdown from Photo › Tools (TC-270): the dropdown opened with all 8 rows on screen and the tool's scrollto inside it missed them; picked by position instead. The tool should read the rows from els before any scrollto.
Outcome: none — models picked by position; tools/t2i-model-prices.sh should read the rows from els before any scrollto

## O-20 · environment · TC-334 · R7-m
The Pro test subscription lapsed during R7-m at about 06:23 (push 「Oh no .. Your VIP benefits have ended」, pdr://open_churn_recovery_dialog). The editor's AI Style Transfer styles then showed 「Pro」 badges (Maid, Sailor, Kitty, Bunny, Bikini, Intricate, Lovely…) while Mine still read Pro until a relaunch, then Free. Re-bought from Mine › 「Claim Holiday Deal」 › Continue › Google Play test sheet (「測試卡片，一律核准」, yearly test sub ,210.00/30 min) › 訂閱; Mine read Pro again with 324 credits (+100 monthly). A plain launch also brought the app up in the phone's zh-Hant-TW; relaunched with --lang en.
Evidence: screenshots/TC-334-panel2.png screenshots/R7-m-mine2.png screenshots/R7-m-playsheet.png screenshots/R7-m-mine-pro.png
Outcome: knowledge — I-377 (Pro test subscription lapses during a long run)

## O-21 · knowledge · TC-313 · R7-m
AI Voice Changer: a voice applied (「Applied」) but not confirmed with ✓ is discarded when the editor is left with ⌂ while the panel is open: on reopening the project the clip read 「Voice Changer Off」 (Global › Audio entry, 2612161, R7-m TC-313).
Evidence: screenshots/TC-313-applied.png screenshots/TC-313-reopen-panel.png
Outcome: knowledge — I-374

## O-22 · tooling · TC-369 · R7-h
Replay flow R7-n-06 (R6's TC-369 commands) could not carry TC-365 / TC-369 on this run: its My Artwork tile taps are R6's pixel positions (the category rows sit elsewhere now) and its 「expect My Artwork」 runs before the page settles after Back, so both stops came from timing and layout, not the app. Wrote tools/artwork-tiles.sh (scrollto each category title, tap the first tile 228 px below it, Back) and finished both rows by hand; tools/tc365-controls.steps is the cut copy that stopped. Also copied tools/music-chips.sh and tools/song-start.sh from R6. A device-android 'lbl Pro' matched 「New Project」 (contains-match) and opened Add Media: tap the Pro tab by id iv_premium.
Outcome: fixed — tools/artwork-tiles.sh written; TC-365 / TC-369 finished by hand

## O-23 · environment · TC-363 · R7-h
Environment for R7-n: R6-h's pm clear had removed R6's project 「Project 12-18(7)」, so the editor rows used a new project 「Project 12-19(8)」 with the same non-AI clip U_20250224163404216.mp4 (00:06). The Facebook share now lists a Facebook target in the system share sheet (R6 recorded none). A Stage 「New content is waiting for you!」 heads-up push stopped flow R7-n-04 once (KP-264).
Outcome: none — fixture: a new project replaced the one pm clear removed; one Stage push stopped a flow (KP-264), resumed
