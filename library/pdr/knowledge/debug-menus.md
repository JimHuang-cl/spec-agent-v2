# Debug menus

## KP-001 Pink debug overlay
- kind: howto · platform: ios · use: run · tags: pink, debug
- source: run.md step 4 (team, 2026-10-19); exploration KB ai-mini-drama.md (iPhone 16 Plus spot)

On the Launcher scrolled to the top, `burst 267 95 10` reveals the Pink debug overlay (the spot depends on the phone:
(273, 86) on an iPhone 16 Plus); its bubble at (37, 95) opens
it, and ☰ tweaks lists one menu per feature (`[z] <feature>`) plus `[0] IAP`. Never start a drag on the Pink panel or
bubble. Inside the panel taps below the band hit the Dismiss bar or the Launcher, and picking an option in a value
list pops back one level by itself. Every toggle changed in a run is recorded and set back to Off before the run ends.

## KP-002 Launcher ⋯ debug page
- kind: howto · platform: ios · use: run · tags: debug, logs, server
- source: run.md step 7 and Setup tools (team, 2026-10-19); exploration KB ai-mini-drama.md (State Control path); AIGC Watermark iOS run 2026-12-17-r3-full O-2 (inbox I-324: ⋯ not revealed on 16.9.0); TR261215-0042 verify 2026-12-16 (inbox I-312: iPhone 16 Plus, 190146)

The Launcher's ⋯ opens the debug page: General › **Write Log**, State Control › 「Use developer server:」 (then
「Server Changed」 › OK and a relaunch; the Launcher then shows a yellow 「Developer Server」 label), and ⋯ › Send logs via... for the log pull. Never tap Delete Database, Delete files in sandbox, Reset
user default or Trigger Crash there, and never capture the token rows.
On 16.9.0 (190163) on the QA iPhone Air the ⋯ was not revealed, by the burst at (267,95) or at other header
spots, so `app-setup.ts devserver` / `pull-logs` fail (「Debug ⋯ button not revealed」); the same on the iPhone 16 Plus
on 190146 (bursts at 267,95 and 273,86). The header now holds a
「Credit Special Offer」 chip (`proPlusFreeTrialBar`, x 67–220) that opens the credit offer page. Logs: KP-277.

## KP-003 Android debug controls
- kind: fact · platform: android · use: analysis, run · tags: debug, pink, tier
- source: run-android.md › Debug controls (team, 2026-10-27); Reel Creator Opus Android run 2026-12-04-r1-full (run-state) · verified: 17.0.0 build 2612041 (2026-12-04)

Android has no Pink, no fault switches, no tier switch, no Write Log and no developer-server switch. Launcher ☰ ›
Menu ends with a QA block (download all contents, scoped-storage migration, 「QA: consume all non-consumables」, 「QA:
show all subscription plans」, 「QA: purchase SKU test」, region): never tap the consume or purchase rows. Fault
switches are planned for a later build (user, 2026-10-28): recheck on each new build.

## KP-062 Pulling the iOS log zip
- kind: howto · platform: ios · use: run · tags: logs
- source: exploration KB ai-mini-drama.md (2026-10)

⋯ › Send logs via... writes Logs.zip into the app's `tmp/`; pull it with Appium `mobile: pullFolder` on
`@com.cyberlink.ios.powerdirector/tmp/`. The Documents path is refused on TestFlight builds.
When the ⋯ page cannot be reached (16.9.0), copy the log folder from the app container (KP-277).

## KP-277 Copying the iOS logs from the app container
- kind: howto · platform: ios · use: run, ebug · tags: logs, debug, automation
- source: AIGC Watermark iOS run 2026-12-17-r3-full O-2, R3-b (inbox I-323); AIGC Watermark iOS run 2026-12-18-r4-full O-5 · verified: 16.9.0 build 190163 (2026-12-21)

PowerDirector iOS writes its logs (`cl_myedit*`, `cl_credit`, `pdr.txt`; one set per launch, named `<date>_<time>_…`)
to the container's `Library/Application Support/Log`. On a TestFlight build copy them with no debug page:
`xcrun devicectl device copy from --device <udid> --domain-type appDataContainer --domain-identifier
com.cyberlink.ios.powerdirector --source "Library/Application Support/Log" --destination <dir>`. New files there after
a launch also show that Write Log is On.
`devicectl device copy from` into a folder that already exists reported 「File received」 and wrote nothing once:
copy into a folder that does not exist yet.

## KP-302 iOS log stamps are local time; log-slice.ts windows are UTC
- kind: quirk · platform: ios · use: run, ebug · tags: logs, automation, timezone
- source: AIGC Watermark iOS run 2026-12-18-r4-full O-5, TC-097 – TC-104 (inbox I-384) · verified: 16.9.0 build 190163 (2026-12-21)

`cl_myedit*` lines carry the phone's local time (UTC+8 on the QA iPhone) while `log-slice.ts` prints case windows in
UTC, so its by-case slices of iOS pulls come out empty: shift the window by +8 h by hand until the script is fixed.

## KP-201 AI task lines in the iOS logs
- kind: howto · platform: ios · use: run, ebug · tags: logs, credits, ai-task
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-4, O-6, O-13 (inbox I-070, I-073, I-093, I-094); AIGC Watermark iOS run 2026-12-17-r3-full O-5, O-10, O-13, O-22 · verified: 16.9.0 build 190163 (2026-12-18)

Generation status and charges are in `cl_myedit*.txt` (MyEditServerAPI), not `cl_credit`: `createSession, category:
<c> … "total_credit":N` (vgen = Image / Text to Video, vani = AI Anime Video, lts = AI Music, ttsp = Text to Speech,
audio = Voice Changer, ani = AI Style Transfer), the apply line's `consumeTaskId` (`nil` for free tools and for vgen),
`<task> downloadFile` when a result is fetched, and `status=Error errorCode=4000 desc=External Error` for a provider
failure. A pattern on `cl_credit` or `consumeTaskId=\d` alone misses these charges.
Moderation runs as sessions of its own before the tool's (`pdrios_ImgNsfwChecker`, `pdrios_CelebrityChecker`; KP-279).

