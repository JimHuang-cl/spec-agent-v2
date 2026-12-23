# Run state — R5 Round 5: full run of Android v1 on 17.0.0 (2612151, TR261215-0049), Samsung SM-A5360 (A53), new run format with Use the wait on

Table: library/pdr/reel-creator-opus/android/cases.csv
Phases: library/pdr/reel-creator-opus/android/drafts/20261204-153133/phases.json R5
Started: 2026-12-16T09:45:01.092Z

## Environment
(build, server, device, tier, credit balance, Pink toggles, Log stage timings, Write Log)

## Checkpoints

### 2026-12-16T10:10:08.299Z · next TC-024 (R5-b)
{"Pass":15,"Fail":3,"Not run":93,"Blocked":1}

R5-a done, next R5-b TC-024 or as next says. Phone on the Launcher Home, Stage badge, en-US, build 2612151, signed in as qau2 CLT, Free, 25660 credits (read 18:09, nothing spent). App data cleared 6 times, last at 18:08: Demo and template hint already seen; media permissions denied (first Use asks; phone-settings.ts permissions grant-all), Add Media album and sort back to default (All), Recent Task empty, no editor project (make-editor-project.steps before R5-e). Wi-Fi 17F-QAAPP-2.4G (check after any wifi off/on), volume 0, no debug toggle, no generation running. Last log pull R5-a-20261216-180939; logcat capture stopped. Open for the wrap-up: TC-009 Fail needs a new eBug draft (ISS-RCO-41).

### 2026-12-16T10:37:01.683Z · next TC-084 (R5-c)
{"Pass":34,"Fail":4,"Blocked":2,"Not run":72}

R5-b done (19 Pass, 1 Fail TC-035, 1 Blocked TC-039). Phone on the Launcher Home, Stage badge, en-US, build 2612151, signed in as qau2 CLT, Free, 25660 credits (read 18:36 in Mine, nothing spent). Media permissions now granted. Add Media album left on 「rc-opus」 (the -a53 recipes and tools/survey-settings.sh expect it), sort Date / Descending. No generation started, Recent Task empty; no editor project (make-editor-project.steps before R5-e). Wi-Fi 17F-QAAPP-2.4G, volume 0, no debug toggle. Last log pull R5-b-20261216-183640; logcat capture stopped. Open for the wrap-up: TC-009 needs a new eBug draft (ISS-RCO-41); TC-035 is R4's draft ISS-RCO-37, no second one.

### 2026-12-16T11:34:58.847Z · next TC-047 (R5-d)
{"Pass":54,"Fail":5,"Blocked":6,"Not run":47}

R5-c done (20 Pass, 1 Fail TC-084, 4 Blocked TC-043 TC-052 TC-054 TC-135; TC-017 carried). Phone on the Launcher Home, Stage badge, en-US, build 2612151, signed in as qau2 CLT, Free, 25213 credits (read 19:33 on My Credits; 450 spent on five Paper Play reels, 3 daily credits claimed). Recent Task holds the five finished Paper Play reels (18:38, 18:48, 18:59, 19:11, 19:23), all 「View」, none opened; nothing is generating. Language field back on English. Add Media album on 「rc-opus」, sort Date / Descending. No editor project yet (make-editor-project.steps before R5-e). Wi-Fi 17F-QAAPP-2.4G, volume 0, no debug toggle. Last log pull R5-c-20261216-193414; logcat capture stopped. For the wrap-up: TC-084 is the known DRA262612P0190, no new draft; TC-009 needs ISS-RCO-41; TC-035 is ISS-RCO-37.

### 2026-12-16T13:44:16.742Z · next TC-086 (R5-e)
{"Pass":77,"Fail":8,"Blocked":10,"Not run":17}

R5-d done (23 Pass, 3 Fail TC-059 TC-060 TC-067, 4 Blocked TC-053 TC-058 TC-077 TC-081; TC-080 and TC-071 carried). Phone on the Launcher Home, Stage badge, en-US, build 2612151, signed in as qau2 CLT, Free, 24493 credits (read 21:42 on My Credits; 720 spent on eight Paper Play reels, each charged once, 90). Recent Task holds the eight finished reels of this segment on top (19:40, 19:52, 20:12, 20:25, 20:39, 20:53, 21:16, 21:28), all 「View」; nothing is generating. Add Media album on 「rc-opus」, Video tab; Language field back on English. Full Edit of TC-079 left a 「Project 12-16」 with the reel in the editor's projects: the two-photo entry project (make-editor-project.steps) still has to be made before R5-e. Wi-Fi 17F-QAAPP-2.4G, volume 0, no debug toggle. Last log pull R5-d-20261216-214355; logcat capture stopped. For the wrap-up: TC-059 / TC-060 are ISS-RCO-38, TC-067 is ISS-RCO-39 (R4 drafts), no new draft; TC-077 / TC-081 are Blocked for TikTok not installed (KP-273).

### 2026-12-16T14:47:56.658Z · next TC-064 (R5-f)
{"Pass":88,"Fail":10,"Blocked":10,"Not run":4}

R5-e done (11 Pass, 2 Fail: TC-093 TC-096, both question Q-21, same as R4; TC-086 passes now: the AI Magic card reads 「Reel Creator」). Phone on the Launcher Home, Stage badge, en-US, build 2612151, signed in as qau2 CLT, Free, 24133 credits (read 22:47 in Mine; 360 spent on four Paper Play reels, each charged once, 90). Recent Task holds 17 finished reels, all 「View」; nothing is generating. Editor projects: 「Project 12-16(1)」 (two photos, unchanged) and 「Project 12-16」 (TC-079's reel). Add Media album on 「rc-opus」; Language field back on English. Wi-Fi 17F-QAAPP-2.4G, volume 0, no debug toggle. Last log pull R5-e-20261216-224744; logcat capture stopped (R5-f starts it again). New recipes: view-newest-a53, result-to-caller-a53, home-to-my-artwork-a53; make-editor-project now closes the overlay hint. For the wrap-up: no new eBug draft from this segment; O-11 contradicts KP-184 / KP-234 (card name), O-12 is a replay guard fault.

### 2026-12-16T14:53:30.756Z · all recorded
{"Pass":88,"Fail":10,"Blocked":14}

R5-f rows done: TC-064, TC-066, TC-136, TC-065 Blocked test-data (24133 credits, a reel costs 90). One 50-credit test purchase 22:50 (test sheet), balance 24183. Phone on the Launcher Home, Stage, en-US, Free, build 2612151, nothing generating, Language back on English, Wi-Fi 17F-QAAPP-2.4G, volume 0, no debug toggle. Last log pull R5-f-20261216-225255, capture stopped. Next: the phase wrap-up.
