# Run state — R5 Round 5: fifth full run of Android v1 on 17.0.0 (2612101, TR261210-0057), Samsung SM-A5560 (A55), new run format

Table: library/pdr/reel-creator-ai-transition/android/cases.csv
Phases: library/pdr/reel-creator-ai-transition/android/drafts/20261204-153133/phases.json R5
Started: 2026-12-15T03:29:23.818Z

## Environment
(build, server, device, tier, credit balance, Pink toggles, Log stage timings, Write Log)

## Checkpoints

### 2026-12-15T03:50:49.948Z · next TC-025 (R5-b)
{"Pass":27,"Fail":5,"Not run":75,"Blocked":1}

R5-a done 11:50. A55 R5CXA1FBTFJ, 17.0.0 (2612101), Stage (STAGE badge), en-US (launch --lang en-US; locale not reset yet). Account PDRA qaapp.pdra@gmail.com, Free (Mine), 65 credits read 11:35 and after three pm clear resets (TC-001, TC-003, TC-122; signed in again each time with the recipe). First-entry Demo and first-time template hint both consumed. Media volume 0, Wi-Fi on CL-WiFi. Last log pull logs/R5-a-20261215-115022 (sliced); logcat capture restarted by pull-logs and still running for R5-b. No debug toggles, no task in progress, nothing half-done. Phone on the Reel Creator Home.

### 2026-12-15T04:14:45.333Z · next TC-052 (R5-c)
{"Pass":47,"Fail":14,"Blocked":3,"Not run":44}

R5-b done 12:15. A55 R5CXA1FBTFJ, 17.0.0 (2612101), Stage (STAGE badge), app en-US (launch --lang en-US after TC-051's zh-Hant; locale not reset yet). Account PDRA, Free; credits 11 read 12:14 (65 → 11 at ~12:00-12:01 off this phone, shared account, O-2: rows that generate in R5-c will need a credit pack bought on a Google Play test sheet). Media permissions revoked and restored in TC-035 (all four READ_MEDIA_* granted, USER_SET); rc-unusual-* restored and hidden again (TC-034). Media volume 0, Wi-Fi on. Last log pull logs/R5-b-20261215-121419 (sliced, causes added); logcat capture restarted by pull-logs, running for R5-c. No debug toggles, no task in progress, nothing half-done. Phone on the Reel Creator Home (Trending on top).

### 2026-12-15T06:17:09.477Z · next TC-083 (R5-d)
{"Pass":68,"Fail":22,"Blocked":6,"Not run":12}

R5-c done 14:17. A55 R5CXA1FBTFJ, 17.0.0 (2612101), Stage (STAGE badge), app en-US (per-app; launch --lang en-US at 13:58 in TC-064; locale not reset yet). Account PDRA, tier PRO: the lapsed Pro test subscription was bought at 12:17 on the Play test sheet (Mine › Claim Holiday Deal › Continue › 訂閱, 測試卡片) with +100 Monthly Credit Bonus; credit packs bought on the test sheet: 500 at 12:18 (setup) and 50 at 14:13 (TC-060). Credits 104 read 14:13 (pill; logcat totalRemain=104); spent this segment: 6 Memory Quest (one refunded +70 at 12:59, O-6), Micro Cinema 48, Fast Cut 72 and Travel Recap 90 (to reach low balance), all finished. Recent Task: Travel Recap 01, Fast Cut 01, five Memory Quest (one View Details) and Micro Cinema 01; two saved copies of ReelCreator_28691831 in Movies/cyberlink/PowerDirector/Video Enhance (TC-073). Media volume 0, Wi-Fi on (CL-WiFi; was slow ~12:27–12:31, O-4), mobile data enabled again after TC-065. Last log pull logs/R5-c-20261215-141635 (sliced, causes added); logcat capture restarted by pull-logs, running for R5-d. Helpers added: tools/card-watch.sh, tools/task-wait.sh. No debug toggles, no task in progress, nothing half-done. Phone on the Launcher Home.

### 2026-12-15T06:57:57.529Z · all recorded
{"Pass":78,"Fail":24,"Blocked":6}

R5-d done 14:58. A55 R5CXA1FBTFJ, 17.0.0 (2612101), Stage (STAGE badge). Account PDRA, tier PRO (Pro paywall price shown, Pro credit page). Credits: 500 pack bought on the Play test sheet at 14:21 (104 → 604, add-on declined); five AI Transition -90 (14:22, 14:28, 14:37, 14:45, 14:51), 154 read 14:57 (pill and logcat totalRemain=154). Recent Task: Travel Recap 01–06 plus the earlier ones. Project tab: new 「Project 12-15」 five-second project (main rc-photo-21 + overlay photo) made for TC-086–094, and the older 1:00 Memory Quest project. Last log pull logs/R5-d-20261215-145726 with --end (sliced, causes added); logcat capture stopped (status not running). locale reset done (system zh-Hant-TW restored). Media volume 0, Wi-Fi on. No debug toggles, no task in progress, nothing half-done. Phone on the Launcher Home. Phase R5 rows all recorded; wrap-up next.
