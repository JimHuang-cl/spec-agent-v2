# Observations — RE1 recheck of TC-058 (2026-12-15, 17.0.0 build 2612101, Samsung SM-A5560, Stage)

## O-1 · finding · - · -
Reel A's card flashed 「Retry」 during the upload and went on by itself.
Closest case: TC-058 (TC-062 for the wait). Generate at 09:46:08; `waitfor` found 「Retry」 on the new card 187 s later
(09:49:15), and by 09:49:31 the card read 「Processing…」 again with no tap from the run
(`screenshots/A-retry-seen.png`). The task cache has `createdTimestamp` 09:46:11 and `applyTimestamp` 09:49:26, so the
ten uploads took about 3 min 15 s and the flash fell at their end. The completion notice came at about 10:03:10:
17 min 2 s from Generate, 13 min 44 s from apply. 70 credits charged (213 → 143). Phone on Wi-Fi 「17F_QA_Wifi_5G」
(KP-105).
Outcome: ticket — DRA262612P0093 (a new task card shows Retry before Processing); no new draft

## O-2 · environment · - · -
Reel B's upload failed twice with the card on 「Processing…」 for 16 minutes, nothing charged; the second Retry uploaded in 20 s.
Closest case: TC-058 (TC-062, TC-065 for the failure handling). Generate at 10:06:23 (balance 143). The card stayed on
「Processing…」 with an empty bar; the completion `waitfor` ran out at 10:16:34 and 10:19:27, and at 10:22:15 the card
showed 「Retry」 (`screenshots/B-retry.png`). The task cache for session 28689997 read `resultStatus` 「UploadFail」,
`uploadedMediaIds` empty, no `consumeTaskId`: nothing had been uploaded and nothing charged. Retry at 10:22:33:
「Uploading」 for 3 min, then 「UploadFail」 again at about 10:25:44 (`screenshots/B-retry-2.png`). Retry at 10:25:57:
all ten uploaded and the task consumed (`consumeTaskId` set, status 「Waiting」) within 22 s. Logcat is silent for all
three attempts (Photos & Videos tasks log nothing, KP-125). `ping 8.8.8.8` from the phone at 10:22: 3/3, 59–120 ms, on
「17F_QA_Wifi_5G」, the network KP-105 names for broken uploads, so the failure is read as the network's, not the
picks': the same ten files, in the same reversed order, uploaded on the third try. Not a finding of this recheck;
the first failure taking about 16 minutes to show 「Retry」 is noted for TC-062's wait.
Outcome: knowledge — I-242 parked (UploadFail in the task cache, 16 min before Retry); read as the 17F_QA_Wifi_5G network, KP-105

## O-3 · environment · - · -
The shared account gained a pack and lost 72 credits during reel C, from outside this run.
Closest case: TC-058 (credits). Reel C was charged 70 at 10:44 (73 → 3). When the result was left at 10:58 the pill
read 31. Mine › Credits › Details (`screenshots/C-credit-details.png`): 「Creative Reel -70」 10:44 (reel C),
「Credit Pack (100 credits) +100」 10:55, 「Cinematic Reel Creator -72」 10:56. The run made no purchase and no
Cinematic generation: between 10:44 and 10:56 it only waited on reel C, and this phone's log shows no billing flow.
Another device on the same PDRA account did both (KP-173). Balance left: 31.
Outcome: none — shared-account ledger items from outside the run, KP-173; recorded in the report's accounting

## O-4 · tooling · - · -
A stray tap opened the account page (no change made).
While looking for the credit ledger a tap at 540,1560 on Mine opened the account page (「Delete Account」 visible);
Back was pressed at once and nothing on that page was tapped. The ledger is at Mine › the credit figure › Details.
Outcome: knowledge — I-245 parked (where the ledger is; never tap Mine by position); nothing changed on the phone
