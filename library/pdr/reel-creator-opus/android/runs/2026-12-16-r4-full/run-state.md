# Run state — R4 Round 4: full run of Android v1 on 17.0.0 (2612151, TR261215-0049), Samsung SM-A5360 (A53), old run format

Table: library/pdr/reel-creator-opus/android/cases.csv
Phases: library/pdr/reel-creator-opus/android/drafts/20261204-153133/phases.json R4
Started: 2026-12-16T02:56:34.148Z

## Environment
(build, server, device, tier, credit balance, Pink toggles, Log stage timings, Write Log)

## Checkpoints

### 2026-12-16T03:35:44.208Z · next TC-024 (R4-b)
{"Pass":27,"Fail":1,"Not run":83,"Blocked":1}

R4-a done 28/28 (27 Pass, 1 Fail TC-017). Phone: A53, 2612151, Stage, en-US, Launcher Home. Account qau2 CLT, tier Free, 27140 credits (pill read 11:34). Last pm clear 11:33 (TC-011): media permissions not granted yet (first 「Use」 asks, TC-040), no Reel Creator tasks, no editor projects; Demo page and template hint already seen. Wi-Fi moved from 17F_QA_Wifi_5G to 17F-QAAPP-2.4G (5G was slow: card images and example videos stalled). Stage Home has all six rows, Photos & Videos templates in four. Volume 0, Wi-Fi on, no debug toggles. Last log pull 11:34 (logs/R4-a-20261216-113456), capture running again. Nothing half-done.

### 2026-12-16T04:04:42.919Z · next TC-043 (R4-c)
{"Pass":46,"Fail":2,"Blocked":2,"Not run":62}

R4-b done 21/21 (19 Pass, 1 Fail TC-035, 1 Blocked TC-039 test-data). Phone: A53, 2612151, Stage, en-US, Launcher Home. Account qau2 CLT, tier Free (not re-read in Mine; Launcher still offers 「Try Pro 7 days for free」), 27140 credits (pill read 12:03), nothing charged. Media access (photos, videos, music) granted in TC-040 and kept. Add Media's album stays on 「rc-opus」 (one entry shows its videos on All and Video, its photos on Photo), sort Date / Descending. Paper Play: 40 files, 05:00, minimum 10, Generate ◆90. No Reel Creator tasks, no editor projects. Volume 0, Wi-Fi 17F-QAAPP-2.4G, no debug toggles. Temporary clips pushed for TC-036 removed. Last log pull 12:04 (logs/R4-b-20261216-120413), capture running again. Nothing half-done.

### 2026-12-16T04:43:23.982Z · next TC-057 (R4-d)
{"Pass":58,"Fail":2,"Blocked":7,"Not run":45}

R4-c done 17/17 (12 Pass, 5 Blocked test-data: TC-043, TC-052, TC-135, TC-053, TC-054, no Stage template with Aspect Ratio or without Language). Phone: A53, 2612151, Stage, en-US (TC-056's zh-Hant reset), Launcher Home. Account qau2 CLT, tier Free (read in Mine 12:05), 27050 credits (read in Mine 12:42; one Paper Play reel, -90). Recent Task holds one finished task 「Paper Play」 (2026/12/16, View, opened once, not saved, English, 4 clips + 6 photos). My Credits' daily claim not taken. Add Media album still rc-opus, sort Date / Descending. Volume 0, Wi-Fi 17F-QAAPP-2.4G, no debug toggles. Recipe for this phone: recipes/pick-4clips-6photos-a53.steps; survey helper tools/survey-settings.sh. Last log pull 12:42 (logs/R4-c-20261216-124251), capture running again. Nothing half-done.

### 2026-12-16T06:29:05.008Z · next TC-086 (R4-e)
{"Pass":78,"Fail":8,"Blocked":8,"Not run":18}

R4-d done 28/28 (20 Pass, 6 Fail: TC-067, TC-080, TC-059, TC-060 defect; TC-077, TC-081 question, 2 Blocked test-data: TC-058 no 16:9 on Stage, TC-071). Phone: A53, 2612151, Stage, en-US, Launcher Home. Account qau2 CLT, tier Free (read in Mine 12:45), 26420 credits (My Credits 14:27; seven Paper Play reels, 7 × -90, no refund, no double charge). Recent Task holds eight finished 「Paper Play」 tasks. Editor: three projects left by Full Edit, Add Text (one title 「Tap to Edit」) and Edit Music. One reel saved to the gallery (Movies/cyberlink/PowerDirector/Video Enhance). Nothing sent or posted. My Credits' daily claim not taken. Add Media album back on rc-opus. Volume 0, Wi-Fi 17F-QAAPP-2.4G on, notifications allowed, no debug toggles. New recipe recipes/launcher-to-preview-a53.steps (Launcher to a ready preview page), helper tools/card-watch.sh. Last log pull 14:28 (logs/R4-d-20261216-142826), capture running again. log-slice windows of R4-d are off (results were recorded in batches): use the clock times in the results. Nothing half-done.

### 2026-12-16T07:54:16.047Z · next TC-084 (R4-f)
{"Pass":88,"Fail":11,"Blocked":8,"Not run":5}

R4-e done 13/13 (10 Pass, 3 Fail: TC-086 defect, card name from the CMS; TC-093, TC-096 question, Reel Creator not under Effects). Phone: A53, 2612151, Stage, en-US, Launcher Home. Account qau2 CLT, tier Free (read in Mine 15:51), 26060 credits (My Credits 15:51; four Paper Play reels, 4 × -90, ledger rows 14:35, 15:03, 15:25, 15:41, no refund, no double charge). Recent Task holds twelve finished 「Paper Play」 tasks. Editor: four projects, the newest 「Project 12-16(1)」 (one main-track photo rc-photo-21, one overlay photo, 00:05) made for TC-090 – TC-098. My Credits' daily claim not taken (Claim offered). Reel Creator Home's row titles show broken emoji since the Stage data was published again (O-18): check at the next segment start. Add Media album rc-opus, sort Date / Descending. Volume 0, Wi-Fi 17F-QAAPP-2.4G on, no debug toggles. New recipe recipes/ui-pass-to-preview-a53.steps. Last log pull 15:53 (logs/R4-e-20261216-155346), capture running again; windows match the cases. Nothing half-done.

### 2026-12-16T09:15:51.426Z · all recorded
{"Pass":88,"Fail":12,"Blocked":12}

R4-f done 5/5 (1 Fail TC-084; 4 Blocked test-data TC-064, TC-066, TC-136, TC-065) and the phase wrap-up. Phone: A53, 2612151, Stage, en-US, Launcher. Account qau2 CLT, Free, 25660 credits (Mine 17:09; five reels -450, one 50-credit test pack +50). 17 finished Paper Play tasks, four editor projects. Volume 0, Wi-Fi 17F-QAAPP-2.4G (17F_QA_Wifi_5G before the run), no debug toggles. Last log pull 17:09 with --end (logs/R4-f-20261216-170928), capture stopped. Nothing half-done.
