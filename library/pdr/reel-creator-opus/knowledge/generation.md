# Generation, Recent Task and the result page

## KF-017 Stage's Photos & Videos templates can disappear
- kind: fact · platform: android · use: analysis, run, ebug · tags: cms, stage, templates, test-data, home
- source: Reel Creator Opus Android run 2026-12-09-r2-full O-3, R2-c to R2-f home rechecks (inbox I-127); drafted as ISS-RCO-16; Reel Creator Opus Android run 2026-12-10-r3-full O-3, home rechecks 11:53 – 14:25 · verified: 17.0.0 build 2612041 (2026-12-10)
- status: superseded by KP-244

From 2026-12-09 18:48 to at least 2026-12-10 14:25 (the R3 run's last home check) the Stage CMS served Reel Creator Home with only 「Cinematic」 and
「Transitions」 (first card 「One-Take Shot」): every Photos & Videos template (Trending, Year-End Recap, Daily, Sport) was
gone from every entry across relaunches, with no log line about it. Check the Home's categories at each segment start
(the R2 run's `tools/wait-cms.sh`); rows that need those templates are Blocked `--as defect` (REQ-017).

## KF-018 Too few credits on a Free account opens the Pro page
- kind: fact · platform: android · use: analysis, run, ebug · tags: credits, paywall, free, generate
- source: Reel Creator Opus Android run 2026-12-09-r2-full TC-064, TC-066, TC-136 (inbox I-129, I-148); run 2026-12-07-recheck-questions (I-067); Reel Creator Opus Android run 2026-12-10-r3-full TC-064, TC-136; Reel Creator Opus Android run 2026-12-10-mui (every walk) · verified: 17.0.0 build 2612041 (2026-12-10)
- status: disputed: R-086 says the credit page; drafted to PM as ISS-RCO-15 (TC-064)

On a Free account 「Generate」 below the price opens the full-screen 「PowerDirector Pro」 subscription page every time (no
free-trial text), never My Credits. Its ‹ (`[AID]IAP_Back`) and system Back return to the preview page with the picks
kept, no task and no charge. The Pro-account path is unchecked.

## KF-019 Reaching My Credits and Recent Task from the preview page
- kind: howto · platform: android · use: run · tags: credits, purchase, preview, recent-task, navigation
- source: Reel Creator Opus Android run 2026-12-09-r2-full R2-f TC-064 – TC-066, TC-136 (inbox I-148); Reel Creator Opus Android run 2026-12-10-r3-full R3-d – R3-f · verified: 17.0.0 build 2612041 (2026-12-10)

On Free, My Credits is reached from the preview page's credit pill, not from 「Generate」 (KF-018);
`recipes/buy-credits-50.steps` works there. After a test pack the app stays on My Credits with the new balance at once,
and one Back returns to the preview page with the picks and the new pill. The paywall's ‹ is at ~90,191 and the history
icon at ~1000,156 (SM-A5560); Recent Task's ‹ (86,195) returns to the preview page.

## KF-020 A new task's card shows 「Retry」 during its upload
- kind: quirk · platform: android · use: run, ebug · tags: recent-task, upload, retry, logs
- source: Reel Creator Opus Android run 2026-12-09-r2-full R2-c O-4, TC-055 (inbox I-130); filed as DRA262612P0093; Reel Creator Opus Android run 2026-12-10-r3-full TC-055, TC-057 – TC-060 · verified: 17.0.0 build 2612041 (2026-12-10)

Right after Generate, Recent Task shows the new card with 「Retry」 for about 5 s while its photos upload (log Upload to
S3), then 「Processing… N minutes left…」. `checkFeatureCredit … JsonSyntaxException` is still logged at preview open and
Generate but does not stop photo templates (KP-067, KP-189).

## KF-021 The completion notice comes when the server finishes
- kind: fact · platform: android · use: analysis, run · tags: banner, notification, download, timing, recent-task
- source: Reel Creator Opus Android run 2026-12-09-r2-full TC-074 – TC-076, O-9 (inbox I-132; Q-23 determined); Reel Creator Opus Android run 2026-12-10-r3-full TC-074 – TC-076 (inbox I-164) · verified: 17.0.0 build 2612041 (2026-12-10)

The in-app 「Good news! Your Reel Creator task has been completed. Tap here to view your results.」 banner and the system
push fire when the task is done on the server, before any download; the reel downloads only when its result page
opens (log ImageToVideo download / DownloadUriTask): 1–3 s from 「View」, but ~85 s of spinner from the push (O-9).
Photo-template tasks took 3–6 min from Generate to 「View」 on Stage. Tap the banner's 「View」 by id `tv_view`: a
label tap can report a click that did not take.

## KF-022 Leaving the result page's edit actions and Send Feedback
- kind: fact · platform: android · use: run, ebug · tags: result-page, navigation, editor, feedback
- source: Reel Creator Opus Android run 2026-12-09-r2-full TC-080, TC-083, TC-139 (inbox I-134, I-145); filed as DRA262612P0098, P0099; Reel Creator Opus Android run 2026-12-10-r3-full TC-079, TC-080, TC-083 (inbox I-164) · verified: 17.0.0 build 2612041 (2026-12-10)

Back from Full Edit, Add Text or Edit Music on the result page lands in the editor on the reel, and the next Back opens
Recent Task, never the result page; each visit leaves a new 「Project <MM-DD>」 project. Send Feedback's ‹ / Back always
ask 「Warning … All your existing changes will be lost.」 (No / Leave), even with nothing typed; 「Leave」 returns to the
result page; tap 「Leave」 by id `action2Button` (a label tap can report a click that did not take).

## KF-023 Offline during processing, the card freezes
- kind: fact · platform: android · use: run, ebug · tags: offline, recent-task, polling, retry
- source: Reel Creator Opus Android run 2026-12-09-r2-full TC-070 (inbox I-135); filed as DRA262612P0096; Reel Creator Opus Android run 2026-12-10-r3-full TC-070 · verified: 17.0.0 build 2612041 (2026-12-10)

With the network off during processing, Recent Task stops polling after the first UnknownHostException
(`demo.myedit.online`), keeps the card at its last % with no 「Retry」, and does not resume when the network returns;
leaving and reopening Recent Task queries the session again.

## KF-024 Moderation answers are not stable for the same photos
- kind: quirk · platform: android · use: run, ebug · tags: moderation, stage, test-data, refund, automation
- source: Reel Creator Opus Android run 2026-12-09-r2-full O-10, O-11, TC-070, TC-095 (inbox I-144); filed as DRA262612P0100; Reel Creator Opus Android run 2026-12-10-r3-full O-6, O-7, TC-070, TC-092 · verified: 17.0.0 build 2612041 (2026-12-10)

Stage can fail a photo template on moderation (4000 External Error / 4002, card 「View Details」 → 「Try Different
Content」, refunded) on the same rc-opus test-pattern photos that generated minutes before; four other photos then
generated. Rerun with other photos. In scripts match 「View」 as the whole button text: 「View Details」 marks a failure.

## KF-025 Catching the template preview's first-time hint
- kind: howto · platform: android · use: run · tags: preview, hint, automation, recording
- source: Reel Creator Opus Android run 2026-12-09-r2-full R2-a TC-010, TC-012, TC-015 (inbox I-110) · verified: 17.0.0 build 2612041 (2026-12-09)

Page-source reads while the example plays take 5–15 s, so the ~1 s first-time hint cannot be caught with `waitfor`: act
under it with `burst X Y 1` or `fingerdrag` (no page read) right after the card tap and judge from a screen recording;
‹ is `tap 70 156 --on iv_back` (KF-011). The examples are ~20 s loops (seek_bar_timeline max ≈ 20000 ms) although the
card reads 1:00.

## KF-029 The result page's share notice is not in the page source
- kind: quirk · platform: android · use: run · tags: result-page, share, automation, page-source
- source: Reel Creator Opus Android run 2026-12-10-r3-full R3-d TC-076 – TC-081 (inbox I-164) · verified: 17.0.0 build 2612041 (2026-12-10)

The 「Before sharing to YouTube / Facebook」 notice on the result page does not appear in the UiAutomator page source;
read it from a screenshot and tap 「OK」 by position (SM-A5560 ~540,1460).

## KF-030 A generating editor round trip leaves the playhead at the reel's length
- kind: quirk · platform: android · use: run · tags: editor, entry-point, playhead, timeline
- source: Reel Creator Opus Android run 2026-12-10-r3-full R3-e O-8, TC-090, TC-092, TC-095, TC-098 (inbox I-170) · verified: 17.0.0 build 2612041 (2026-12-10)
- status: superseded by KP-245

After an editor entry's Reel Creator round trip that generated and viewed a reel (0:04), the editor's playhead stood at
00:04 / 00:05 instead of 00:00; clips, selection and Undo were unchanged (KP-112 holds). Without a generation it stayed
at 00:00. Position only: read a row's timeline checks from the clips, not the playhead.
