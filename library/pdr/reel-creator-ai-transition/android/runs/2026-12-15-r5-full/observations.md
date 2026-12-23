# Observations — 2026-12-15-r5-full

## O-1 · knowledge · TC-001 · R5-b
On Stage 2612101 en-US the Launcher shortcut read 「Reel Creator」 with NEW at the segment start and after each of three pm clear resets (TC-001, TC-003, TC-122): the carried TC-001 label failure (DRA262612P0081) did not show this run; contradicts KP-012 / KP-184 (tile still 「Cinematic Reel Creator」). AI Magic card is checked in TC-082 (R5-b).
Evidence: screenshots/TC-001-launcher.png
Outcome: knowledge — Launcher tile now 「Reel Creator」 with NEW on Stage en-US (AI Magic card unchanged, TC-082): for the knowledge inbox at the wrap-up (KP-012 / KP-184 / KP-234)

## O-2 · environment · TC-032 · R5-b
The PDRA balance fell from 65 to 11 (−54) between 11:59:55 and 12:01:27 with no Generate on the A55 (no upload or applyEffect in logcat; CreditSystemManager totalRemain 65 → 11). Another device or run on the shared account spent it (KP-173). R5-b rows charge nothing; later segments that generate will need credits bought on a test sheet.
Evidence: screenshots/TC-032-replay-2.png
Outcome: none — shared-account spend from another device; R5-d bought a 500 test pack before its generations

## O-3 · tooling · TC-047 · R5-b
During TC-047, scrollto "中文 (台灣)" (which sweeps the page, not the open dropdown) and the drags after it closed the Language menu and moved the app from the Memory Quest preview page (11/40) to a Cover Story preview page with 0/40 and a priceless grey Generate; the stray presses were not traced. Scroll an open dropdown only with fingerdrag inside the menu, never scrollto.
Evidence: screenshots/b5-47b.png screenshots/b5-47x.png
Outcome: none — run fixed by hand; rule: scroll an open dropdown with fingerdrag only (noted in the observation)

## O-4 · environment · TC-052 · R5-c
From ~12:27 the A55 on 「CL-WiFi」 had a poor link: ping 8.8.8.8 RTT ~0.5–1.0 s with 10–33% loss. TC-052's Memory Quest card turned 「Retry」 at 12:28:01 (task cache resultStatus NetworkError, uploads done, consumeTaskId set); tapping 「Retry」 at 12:28:46 sent it back to Applying / 「Processing…」 (KP-255). No other saved network can be joined without its passphrase (17F-QAAPP-2.4G is saved but cmd wifi cannot select a saved network). Timings of this segment's generations ride on this network.
Evidence: screenshots/c52retry.png
Outcome: none — network condition of 12:27–12:31; timings of that window are marked in TC-052 / TC-080

## O-5 · tooling · TC-135 · R5-c
Replay flow R5-c-02 (TC-135) cannot play from the result page: step 3 expects R4's leave dialog already open, and from step 6 its 「waitfor Warning」 comes before the 「back」 that raises the dialog, so it waits until timeout. TC-135 was run by hand.
Outcome: none — TC-135 run by hand; the replay list is rebuilt from this run's own steps next time

## O-6 · finding · TC-054 · R5-c
TC-054's first Memory Quest task (中文 (台灣), ten ordinary photos, Generate 12:43:34, charged 「Creative Reel -70」 12:44) failed on the server: task cache resultStatus ApplyFail (uploads done, applyTimestamp 12:44:16), refunded 「Generation failed, credits returned +70」 at 12:59 (~15 min). No completion notice or push came while the app waited on the Launcher; the card shows 「View Details」, which opens only 「Need Help? / For further assistance, please contact customer service.」 (Not now / Send Feedback), no reason and no word of the refund (compare KF-006's 「Try Different Content / Credits have been refunded…」). Logcat has no line for it (KP-125). Retried at 13:04 with the same photos and language.
Evidence: screenshots/c54fail.png screenshots/c54details.png screenshots/c54ledger.png
Outcome: ebug — ISS-RCAT6-01 (R6 batch 2026-12-15-r6, same finding on the A53; not drafted twice)

## O-7 · finding · TC-084 · R5-d
Tapping View on the in-app 「Good news! Your Reel Creator task has been completed」 notice (Travel Recap 02, entered from AI Magic › AI Creation card) opened the result; ‹ there returned to Recent Task, and Recent Task's ‹ (btnBack) left Reel Creator straight to the Launcher Home tab, not to the AI Magic tab the feature was entered from and not to the Travel Recap preview. With the notice closed and the card's View tapped instead (Travel Recap 03), ‹ walked back through the preview pages to the Reel Creator Home and AI Magic. The notice route drops Reel Creator's back stack.
Evidence: screenshots/d84ready.png screenshots/d84view.png screenshots/d84back.png screenshots/d84rback1.png
Outcome: ebug — ISS-RCAT5-02

## O-8 · knowledge · TC-084 · R5-d
Right after Generate on Travel Recap (3 photos, 14:28:32) the new card showed 「Retry」 for a few seconds and then went back to 「5 minutes left…」 by itself and finished (~206 s), as Opus KF-020 / DRA262612P0093 describe for uploads; the first Travel Recap of the segment showed no flash.
Evidence: screenshots/d84rtask.png
Outcome: knowledge — Retry flash right after Generate on Travel Recap: for the knowledge inbox (DRA262612P0093, KF-020)
