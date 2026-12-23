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
- status: superseded by KF-042

On a Free account 「Generate」 below the price opens the full-screen 「PowerDirector Pro」 subscription page every time (no
free-trial text), never My Credits. Its ‹ (`[AID]IAP_Back`) and system Back return to the preview page with the picks
kept, no task and no charge. The Pro-account path is unchecked.

## KF-019 Reaching My Credits and Recent Task from the preview page
- kind: howto · platform: android · use: run · tags: credits, purchase, preview, recent-task, navigation
- source: Reel Creator Opus Android run 2026-12-09-r2-full R2-f TC-064 – TC-066, TC-136 (inbox I-148); Reel Creator Opus Android run 2026-12-10-r3-full R3-d – R3-f; Reel Creator Opus Android run 2026-12-16-r4-full O-22, TC-065, TC-066; Reel Creator Opus Android run 2026-12-15-r4-full R4-f TC-065 (inbox I-290) · verified: 17.0.0 build 2612151 (2026-12-16)

On Free, My Credits is reached from the preview page's credit pill, not from 「Generate」 (KF-018);
`recipes/buy-credits-50.steps` works there on the SM-A5560 (zh-Hant Play sheet) only; on the A53 see KP-197. After a test pack the app stays on My Credits with the new balance at once,
and one Back returns to the preview page with the picks, the Language and the new pill. The paywall's ‹ is at ~90,191 and the history
icon at ~1000,156 (SM-A5560); Recent Task's ‹ (86,195) returns to the preview page.
On the Sony the Play sheet is English (「1-tap buy」, KP-197) and the pill sits elsewhere (KF-038): `recipes/buy-credits-50.steps`
still expects the zh-Hant sheet and the Samsung's positions, so adapt it before use there.

## KF-020 A new task's card shows 「Retry」 during its upload
- kind: quirk · platform: android · use: run, ebug · tags: recent-task, upload, retry, logs
- source: Reel Creator Opus Android run 2026-12-09-r2-full R2-c O-4, TC-055 (inbox I-130); filed as DRA262612P0093; Reel Creator Opus Android run 2026-12-10-r3-full TC-055, TC-057 – TC-060; Reel Creator Opus Android run 2026-12-15-r4-full R4-d (16 s on the Sony) · verified: 17.0.0 build 2612101 (2026-12-15)

Right after Generate, Recent Task shows the new card with 「Retry」 for about 5 s (SM-A5560) or 16 s (four real photos on the Sony) while its photos upload (log Upload to
S3), then 「Processing… N minutes left…」. `checkFeatureCredit … JsonSyntaxException` is still logged at preview open and
Generate but does not stop photo templates (KP-067, KP-189).

## KF-021 The notice, 「View」 and the download each follow the server's finish on their own
- kind: fact · platform: android · use: analysis, run · tags: banner, notification, download, timing, recent-task
- source: Reel Creator Opus Android run 2026-12-09-r2-full TC-074 – TC-076, O-9 (inbox I-132; Q-23 determined); Reel Creator Opus Android run 2026-12-10-r3-full TC-074 – TC-076 (inbox I-164); Reel Creator Opus Android run 2026-12-16-r4-full O-13, O-16, O-17, TC-074 – TC-076, TC-088, TC-092, TC-095, TC-098 (inbox I-265, I-266); RD note on DRA262612P0217 / P0218 (read 2026-12-16); Reel Creator Opus Android run 2026-12-16-r5-full O-13, TC-088, TC-092, TC-095, TC-098; Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612151 (2026-12-16)

The in-app 「Good news! Your Reel Creator task has been completed. Tap here to view your results.」 banner and the system
push follow the server's finish, not the download. They can be late: once 2 min 24 s after the card read 「View」
(TC-095), so wait on the card or the task cache (`resultStatus` Success, KP-254), not on the banner alone.
On 2612151 the app in front starts the download (log DownloadUriTask) by itself as soon as the server is done, before
any 「View」; in the background it downloads when opened from the push. 「View」 shows before the download ends, and the
result page is then a bare spinner until it does: 2 – 54 s on 17F-QAAPP-2.4G (a 64 MB reel takes 61 s), ISS-RCO-39. By
RD's note the page waits up to 5 minutes for the running download, so do not call it hung earlier. On 2612041 the
download began only when the result page opened (1–3 s from 「View」, ~85 s from the push).
Photo-template tasks took 3–6 min from Generate to 「View」 on Stage. Tap the banner's 「View」 by id `tv_view`: a
label tap can report a click that did not take.

## KF-022 Leaving the result page's edit actions and Send Feedback
- kind: fact · platform: android · use: run, ebug · tags: result-page, navigation, editor, feedback
- source: Reel Creator Opus Android run 2026-12-09-r2-full TC-080, TC-083, TC-139 (inbox I-134, I-145); filed as DRA262612P0098, P0099; Reel Creator Opus Android run 2026-12-10-r3-full TC-079, TC-080, TC-083 (inbox I-164); Reel Creator Opus Android run 2026-12-15-r4-full TC-080, TC-083, R4-e (inbox I-289) · verified: 17.0.0 build 2612101 (2026-12-15)

Back from Full Edit, Add Text or Edit Music on the result page lands in the editor on the reel, and the next Back opens
Recent Task, never the result page; each visit leaves a new 「Project <MM-DD>」 project (「Project <MM-DD>(1)」 when that day's name is taken). Send Feedback's ‹ / Back always
ask 「Warning … All your existing changes will be lost.」 (No / Leave), even with nothing typed; 「Leave」 returns to the
result page; tap 「Leave」 by id `action2Button` (a label tap can report a click that did not take).

## KF-023 Offline during processing, the card freezes
- kind: fact · platform: android · use: run, ebug · tags: offline, recent-task, polling, retry
- source: Reel Creator Opus Android run 2026-12-09-r2-full TC-070 (inbox I-135); filed as DRA262612P0096; Reel Creator Opus Android run 2026-12-10-r3-full TC-070 · verified: 17.0.0 build 2612041 (2026-12-10)
- status: superseded by KP-255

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
- source: Reel Creator Opus Android run 2026-12-09-r2-full R2-a TC-010, TC-012, TC-015 (inbox I-110); Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612041 (2026-12-09)
- status: superseded by KP-251

Page-source reads while the example plays take 5–15 s, so the ~1 s first-time hint cannot be caught with `waitfor`: act
under it with `burst X Y 1` or `fingerdrag` (no page read) right after the card tap and judge from a screen recording;
‹ is `tap 70 156 --on iv_back` (KF-011). The examples are ~20 s loops (seek_bar_timeline max ≈ 20000 ms) although the
card reads 1:00.

## KF-029 The result page's share notice is not in the page source
- kind: quirk · platform: android · use: run · tags: result-page, share, automation, page-source
- source: Reel Creator Opus Android run 2026-12-10-r3-full R3-d TC-076 – TC-081 (inbox I-164); Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612101 (2026-12-15)

The 「Before sharing to YouTube / Facebook」 notice on the result page does not appear in the UiAutomator page source;
read it from a screenshot and tap 「OK」 by position (SM-A5560 ~540,1460).

## KF-030 A generating editor round trip leaves the playhead at the reel's length
- kind: quirk · platform: android · use: run · tags: editor, entry-point, playhead, timeline
- source: Reel Creator Opus Android run 2026-12-10-r3-full R3-e O-8, TC-090, TC-092, TC-095, TC-098 (inbox I-170) · verified: 17.0.0 build 2612041 (2026-12-10)
- status: superseded by KP-245

After an editor entry's Reel Creator round trip that generated and viewed a reel (0:04), the editor's playhead stood at
00:04 / 00:05 instead of 00:00; clips, selection and Undo were unchanged (KP-112 holds). Without a generation it stayed
at 00:00. Position only: read a row's timeline checks from the clips, not the playhead.

## KF-031 A template description over two lines ends 「… More」
- kind: fact · platform: android · use: run · tags: preview, description, more, pager
- source: TR261211-0046 verify S2, A53 (inbox I-203) · verified: 17.0.0 build 2612111 (2026-12-14)

On 2612111 a long Template Preview description (`tv_description`) ends 「… More」; tapping More (≈730,2025 on the
SM-A5360) expands it and moves `tv_name` up, tapping the text collapses it, and swiping to another template and back
resets it to collapsed (compare AI Transition KF-008). The preview pager scrolls vertically (drag up = next) and covers
only the tapped card's row.

## KF-032 The preview page's + cell at the file limit
- kind: fact · platform: android · use: run, ebug · tags: preview, add-cell, limit, toast, opacity
- source: TR261211-0046 verify S2, A53 (inbox I-204) · verified: 17.0.0 build 2612111 (2026-12-14)

At the limit `reelCreatorPreviewAddCell` stays first at 30% opacity (glyph 70,72,75 against 206,213,224 on 12,12,12);
a tap shows 「You can add up to 40 files for this template.」 (Photos & Videos) or 「Up to 4 photos for this template.」
(4 Photos) and does not open Add Media. It keeps enabled=true: measure the opacity by pixels.

## KF-033 Paper Play from 2612111: completion and slow thumbnails
- kind: fact · platform: android · use: run · tags: generation, notification, preview, thumbnails, timing
- source: TR261211-0046 verify S2, A53 (inbox I-207); Reel Creator Opus Android run 2026-12-16-r4-full O-9, TC-055 (completion only) · verified: 17.0.0 build 2612111 (2026-12-14); 17.0.0 build 2612151 (2026-12-16)

A Paper Play task (4 clips + 6 photos, ◆70) stayed 「Processing…」 with an empty bar ~11 min (KP-246), then the in-app
banner 「Good news! Your Reel Creator task has been completed…」 (`pdr://click_cinematic_reel_creator?oid=<session>`,
KP-114) with View. After 40 picks the preview page's Your media thumbnails stay empty ~10–17 s before loading (not looked at on 2612151).
On 2612151 it was the same at ◆90: empty bar, 11 min 12 s, then the result opened at once. More times: KP-246.

## KF-035 The first template preview after a fresh start stops about 1.6 s in
- kind: quirk · platform: android · use: run, ebug · tags: template-preview, example-video, first-entry, network, playback
- source: Reel Creator Opus Android run 2026-12-16-r5-full O-2, TC-009, TC-010 (SM-A5360, 17F-QAAPP-2.4G) · verified: 17.0.0 build 2612151 (2026-12-16)

After the app's data is cleared, the phone downloads at 10 – 20 Mbps for more than 30 s from the Reel Creator Home's opening. A
template preview opened in that time stops at 1.6 – 1.7 s of its example for 4 – 5 s, then plays on (drafted as ISS-RCO-41;
that the downloads cause it is likely, not proven). Opened after about 25 s on the Home it played through (1 try). Rows about playback
or gestures wait 25 s first; TC-009 itself does not. Paper Play's example is 16.4 MB, 20 s, 1080 × 1920, about 6.6 Mbps.

## KF-040 On Stage 2026-12-15 photos & videos tasks with photos failed
- kind: quirk · platform: android · use: run, ebug · tags: stage, generation, failure, refund, recent-task, test-data
- source: Reel Creator Opus Android run 2026-12-15-r4-full R4-c TC-055, R4-d TC-057 – TC-062, O-6, O-7 (inbox I-284, I-286); drafted with TC-055 · verified: 17.0.0 build 2612101 (2026-12-15)

Every photos & videos task holding a photo (six photos + four clips, ten photos, real or rc-opus photos; Neon Drive,
Paper Play) ended after 1.5–8 min with 「View Details」, which opens only 「Need Help? For further assistance, please contact
customer service.」 (Not now / Send Feedback), no reason, no refund line. Credit Details shows 「Creative Reel -70」 and
「Generation failed, credits returned +70」 about 1 min later (the pill never showed the dip), so net nothing. A clips-only
set (Paper Play, ten 5-s clips) generated 1080 × 1920, 60.0 s in ~13.5 min. On 2026-12-11 ten photos generated
(Memory Quest, KP-246): the failure is Stage's state that day, not the build; no phone log shows the cause.

## KF-041 The result page's Share to row and Send Feedback on 2612101
- kind: fact · platform: android · use: analysis, run · tags: result-page, share, feedback
- source: Reel Creator Opus Android run 2026-12-15-r4-full R4-d TC-077, TC-081, TC-083, O-9 (inbox I-287; DRA262612P0097 / P0099 fixed in part) · verified: 17.0.0 build 2612101 (2026-12-15)

「Share to」 reads Shorts, YouTube, TikTok, Instagram, Facebook, More (no 「IG Reels」). Shorts and YouTube both open
YouTube's creation page after the 「Before sharing to YouTube」 notice (KF-029); Instagram opens the system sheet with
Instagram's Edits / Feed / Messages / Reels targets. Send Feedback has an 「Attach Screenshots (Images)」 section (「0 MB of
5 MB used」, ＋ only, nothing attached by itself). Up to 2612041 the row had no Shorts or Instagram and no attachment.

## KF-042 Too few credits on Free opens a Pro page with a 7-day trial
- kind: fact · platform: android · use: analysis, run, ebug · tags: credits, paywall, free, generate, trial
- source: Reel Creator Opus Android run 2026-12-15-r4-full R4-f TC-064, TC-136, O-12 (inbox I-290); replaces KF-018 (2612041, no trial text) · verified: 17.0.0 build 2612101 (2026-12-15)
- status: disputed: R-086 says the credit page and 「沒有免費試用」; drafted as ISS-RCO-18 (TC-064), which replaces R2's ISS-RCO-15

On a Free account 「Generate」 below the price opens a 「Christmas Special · PowerDirector Pro」 page offering 「NT$1210/Year
… with 7-day free trial」 and 「Receive 35 credits during free trial」 (Mine also reads 「Try Pro 7 days for free」 for
acda.test7), never My Credits. On 2612041 the same Pro page had no trial text (KF-018). Its ‹ (`[AID]IAP_Back`, by
position ~90,191) and Back return to the preview page with the picks kept, no task and no charge.
