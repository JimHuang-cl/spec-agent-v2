# Run state — R8 Round 8: full Android v1 on 17.0.0 (2612101, TR261210-0057), Samsung SM-A5560 (A55), new run format

Table: library/pdr/reel-creator-ai-transition/android/cases.csv
Phases: library/pdr/reel-creator-ai-transition/android/drafts/20261204-153133/phases.json R8
Started: 2026-12-16T07:07:30.030Z

## Environment
(build, server, device, tier, credit balance, Pink toggles, Log stage timings, Write Log)

## Checkpoints

### 2026-12-16T07:39:55.964Z · next TC-025 (R8-b)
{"Pass":26,"Fail":5,"Not run":76,"Blocked":1}

A55 2612101 Stage en-US, PDRA Free 249 at 15:38, no QA toggles or quota change. Five app-data clears for first-entry cases, signed in each time, media and other runtime permissions granted after last reset. Wi-Fi connected, mobile restored, volume 0. Reel Creator Home at Trending, Demo and preview hint seen, no task. Last logs R8-a-20261216-153921, sliced. No generation or charge. TC-025 next.

### 2026-12-16T08:03:09.027Z · next TC-052 (R8-c)
{"Pass":46,"Fail":14,"Blocked":3,"Not run":45}

R8-b A55 2612101 Stage en-US Launcher Home, PDRA Free (Mine 15:41) 249 credits at 16:02. No generation, toggles or quota changes. Volume 0. TC-034 seven unusual files restored then hidden, TC-035 four media permissions restored, TC-051 English restored after zh-Hant. Replay permission stops at b-01 step 12 (already allowed) and b-05 step 24 (revoked then resumed step 7). Logs R8-b-20261216-160231 sliced. Next TC-052.

### 2026-12-16T10:24:30.331Z · next TC-082 (R8-d)
{"Pass":68,"Fail":22,"Blocked":5,"Not run":13}

R8-c A55 2612101 Stage en-US Launcher Home, volume 0, Pro 187 at 18:23. No pending task, latest Micro Cinema 05 finished. No toggles or quota changes. CL-WiFi restored, SIM absent. RC-R6-ratio restored for TC-056 and re-hidden after checks. Google Play test Pro +100, packs +50 and +500. Logs R8-c-20261216-182328 sliced. TC-071 recheck failed 1/2 after closing in Recents, reopening after 120 s, then Home and tapping push. c71-shade, c71-result, c71-open, c56-loaded vs c71r-shade, c71r-8 and recordings/c71r.mp4. DownloadUriTask URI is not absolute on both, subsequent transfer 28.9 s vs 1.42 s. Use live log times 18:02:12 and 18:16:42 as grouped slices miss these events. O-3 Retry flash see DRA262612P0093. O-5 ApplyFail compare R6 unfiled ISS-RCAT6-01, c54-fail c54-ledger. Replay stops TC-054 step 53 insufficient balance, TC-056 step 23 result expected during generation, TC-077 step 18 ledger state. Next TC-082.

### 2026-12-16T11:00:43.079Z · all recorded
{"Pass":74,"Fail":27,"Blocked":7}

R8-d ended on Launcher VIP Benefits in zh-Hant-TW after locale reset. A55 2612101 Stage Pro 257 at 19:00, volume 0, no fault or quota switches. Travel Recap 04 complete, no pending generation. Project 12-16(1) two photos retained. Pictures/RC-R6-ratio restored for comparison and re-hidden. One 500-credit Play test pack. TC-085 replay scoped through step 32 before unrelated pack commands. Stage push intercepted TC-090 Help, repeated successfully. R8-d-20261216-190007 pulled --end, sliced, capture not running. Reclassified TC-072 and TC-076 as test-data per KP-273, Instagram absent.
