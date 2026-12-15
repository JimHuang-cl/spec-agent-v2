# Run plan — Reel Creator — Opus5.5 templates Android, test re-run of R1-b with raw commands only (2026-12-09)

Table: approved v1 (`library/pdr/reel-creator-opus/android/cases.csv`), phase `TR` of `drafts/20261204-153133/phases.json`
(21 rows: R1 segment R1-b, Add Media · Photos & Videos, in R1's order). Run folder: `runs/2026-12-09-r1b-raw/`. A test
(REQ-013): an apples-to-apples counterpart of **R1's own R1-b segment** (2026-12-04 17:10–17:51, `runs/2026-12-04-r1-full`),
run the same way R1 ran it, but with **no repo script**: every step a script did in that segment is done here by a raw
command the agent sends itself. Nothing is filed.

**Status (2026-12-09): done 16:29. R1-b 16 Pass, 4 Fail, 1 Blocked: the same verdicts as R1's own R1-b, row for row (report.md in the run folder).**

Rules: `.claude/skills/spec-agent-v2/SKILL.md`, `references/run.md`, `references/run-android.md` (read them for what to
do; this plan's *Raw commands* section says how to do each scripted step without the script); the product profile;
`preferences/runs.md`; `../fixtures.md`. Orchestrator: the chat the user started the test in; the segment is one
subagent, as in R1.

## What "the same way" means here
- **Same segment, same orchestration.** One fresh segment subagent (Opus 5.5, general-purpose), the same brief R1's R1-b
  had with the script names swapped for this plan, the same rules and the same start-of-segment reading (plan, run-state,
  next case, skill, run.md, run-android.md, profile, knowledge brief). The orchestrator takes the usage reading at the
  segment start and end and watches for a stall, all by raw commands.
- **Same driver.** `device-android.ts` drives the phone through the Appium server on port 4724 (UiAutomator2). This run
  sends the same W3C WebDriver calls with `curl`, and uses `adb` where the script used adb. The Appium server itself is
  shared and is never started or stopped.
- **Same start state as R1-b had** (set by the orchestrator before the segment, not timed): build 17.0.0 (2612041),
  Stage; app on no screen (phone on the Launcher), last per-app language cleared; media access **denied and not yet
  asked** (READ_MEDIA_IMAGES / VIDEO / VISUAL_USER_SELECTED / AUDIO revoked, user-set flags cleared, as after R1-a's
  `pm clear`), so TC-040 runs first as in R1; the gallery as it was before R1-b: photos `rc-photo-01…14` (+ 9000px, heic)
  and the three M clips made for M = 20 s (10 / 20 / 21 s). Photos 15–42 and the 300-s M clips are held in
  `/sdcard/.spec-agent-v2-hidden/r1b-raw-setup-20261209/` (a .nomedia folder) and are not to be used: the segment
  remakes them itself, as R1-b did with `make-media.ts`.
- **Known differences that cannot be put back:** the account is PDRA on **Free** today (R1-b had Pro; no R1-b row needs Pro
  or a charge); the app's local data was not wiped (`pm clear` would need a Google re-sign-in through Chrome; the Demo and
  first-time hints were already seen at R1-b's start in R1, so the screens are the same); R1-b also wrote a recipe and
  edited `make-media.ts`, which a raw run has no use for.
- **Same records.** Everything the scripts wrote in R1-b is written here: `activity.log` stamps, `actions.jsonl`,
  screenshots, `results.csv` rows, the live logcat capture, the log pull and per-case slices, the checkpoint in
  `run-state.md`, this plan's Status / Segments / Log, `observations.md`, parked knowledge in the inbox, `fixtures.md`
  when the fixtures change. (Android scripts write no `taps.jsonl`; neither does this run.)

## No scripts, in practice
- Do not run any file under `scripts/`, any recipe (`*.steps`), `make-media.ts` or any other repo `.ts`; do not run
  `node` or `tsx` on repo files at all.
- No code of any kind (user, 2026-12-09, mid-run): no helper files, and no `python3`, `node`, `awk` programs, shell
  functions, `for` / `while` loops or heredoc programs inside a call either. Only raw commands, one per action (`curl`,
  `adb`, `ffmpeg`/`ffprobe`, `cat`, `ls`, `mv`, `echo`/`printf >>`, `date`, `sleep`, `grep`), chained with `&&` / `;`
  at most, and `jq` only for a plain field read (`jq -r .value`). Page sources are printed and read by the agent;
  records are written with `echo` / `printf` or the Edit and Write tools. Where the table below says "snippet" or
  describes a computation, the agent does it by reading, not by code.
- Reading a script's source to learn a format is allowed but should not be needed: the formats are below.

## Raw commands (what each scripted step becomes)
Set at the top of each Bash call (state does not persist between calls):
`S=R5CXA1FBTFJ; P=com.cyberlink.powerdirector.DRA140225_01; B=http://127.0.0.1:4724; R=library/pdr/reel-creator-opus/android/runs/2026-12-09-r1b-raw; SID=$(cat $R/.session 2>/dev/null)`.
Timestamps are UTC ISO with milliseconds, e.g. `python3 -c 'import datetime as d;print(d.datetime.now(d.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3]+"Z")'`
(macOS `date` has no milliseconds).

| Scripted step | Raw form |
|---|---|
| every device command's stamp | append `<ISO> <cmd> <args, first 80 chars>` to `$R/activity.log` (same command names: `restart`, `build`, `logcat`, `launch`, `shot`, `texts`, `els`, `source`, `tap`, `id`, `lbl`, `tapif`, `back`, `wait`, `case`, `expect`, `expect-not`, `scrollto`, `pull-logs`) |
| `restart` | `curl -s -X DELETE $B/session/$SID`; `adb -s $S shell 'am force-stop io.appium.uiautomator2.server; am force-stop io.appium.uiautomator2.server.test'`; `sleep 2`; `POST $B/session` with `{"capabilities":{"alwaysMatch":{"platformName":"Android","appium:automationName":"UiAutomator2","appium:udid":"R5CXA1FBTFJ","appium:noReset":true,"appium:newCommandTimeout":7200,"appium:uiautomator2ServerLaunchTimeout":120000,"appium:uiautomator2ServerInstallTimeout":120000,"appium:adbExecTimeout":60000,"appium:skipUnlock":true,"appium:mockLocationApp":"","appium:skipLogcatCapture":true,"appium:skipSettingsAppReinstall":true,"appium:disableWindowAnimation":false}}}` → write `.value.sessionId` to `$R/.session`; then `mobile: activateApp` |
| session setting R1 used | `POST $B/session/$SID/appium/settings {"settings":{"waitForIdleTimeout":0}}` |
| `mobile: X {args}` | `POST $B/session/$SID/execute/sync {"script":"mobile: X","args":[{…}]}` (`activateApp`/`terminateApp` `{"appId":"$P"}`, `clickGesture {"x":…,"y":…}`, `pressKey {"keycode":4}`) |
| `status` | `GET $B/status`; `adb devices -l`; `adb -s $S shell dumpsys power \| grep -m1 mWakefulness=`; `GET $B/session/$SID/window/rect` (alive?) |
| `build` | `adb -s $S shell dumpsys package $P \| grep -E 'versionName=\|versionCode=\|lastUpdateTime=' \| head -3` |
| `logcat start` | uid: `adb -s $S shell dumpsys package $P \| grep -m1 -E 'userId=\|appId='`; then in the background (Bash `run_in_background`) `adb -s $S logcat -b main,system,crash -v threadtime,year -T 1 --uid=<uid> > $R/logs/.live/logcat-<YYYYMMDD-HHMMSS>.txt`; note the file and pid |
| `launch --lang en-US` | `adb -s $S shell cmd locale set-app-locales $P --locales en-US`; `mobile: terminateApp`; `mobile: activateApp` |
| `shot NAME` | `curl -s $B/session/$SID/screenshot \| jq -r .value \| base64 -d > $R/screenshots/NAME.png` |
| `source` | `curl -s $B/session/$SID/source \| jq -r .value` |
| `texts` / `els` | read `source` and list the shown elements' text / content-desc (texts, sorted top to bottom), or `class \| resource-id \| text \| content-desc \| x,y,w,h \| flags` (els). The script also drops subtrees covered by a later labelled sibling (fragments left under a page); do that by eye or in the snippet |
| `id NAME` | `POST $B/session/$SID/element {"using":"id","value":"$P:id/NAME"}` (or the full id for system ids, e.g. `com.android.permissioncontroller:id/permission_allow_button`) → element id (`.value \| to_entries[0].value`); read `GET …/element/<e>/attribute/{resource-id,text,content-desc,class,bounds}` for the action record; `POST …/element/<e>/click {}` |
| `lbl TEXT` | as `id`, with `{"using":"-android uiautomator","value":"new UiSelector().textContains(\"TEXT\")"}`, then `descriptionContains` if none |
| `tapif TEXT` | `lbl TEXT` when the element exists; no failure when it does not |
| `tap X Y` | read `source`, find the element under the point (the smallest shown one with an id, text or content-desc, and the clickable one around it) for the action record; then `mobile: clickGesture {"x":X,"y":Y}` |
| `back` | `mobile: pressKey {"keycode":4}` (fallback `adb -s $S shell input keyevent 4`) |
| swipes | `adb -s $S shell input swipe 540 1900 540 400 700` (long swipes, as R1: y 1900↔400, x 950→100) |
| `expect T` / `expect-not T` | `source` contains / does not contain T; a failed `expect` is a failed step |
| `scrollto NAME` | swipe half a screen and read `source` until NAME is shown, both directions; give up after the ends |
| `wait N` | `sleep N` |
| `case ID` | `echo ID > $R/.case` (and stamp it) |
| action record (`actions.jsonl`) | for `tap`, `id`, `lbl`, `tapif`, `back`, `launch`, `expect`, `expect-not`, `scrollto`, swipes: one line `{"at":"<ISO>","case":"<.case>","cmd":"<cmd>","args":[…],"el":{"id":"<short id>","text":…,"desc":…,"cls":"<short class>","box":[x,y,w,h],"click":{…the clickable parent, when different}}}`; `"note":"…"` instead of `el` when nothing was under the spot |
| `run-log set ID Result "Actual" --as <disp> screenshots/…` | update that row of `$R/results.csv` (UTF-8 with BOM, the same 12 columns, CSV-quoted): Result, Disposition (needed for Fail and Blocked: defect, spec-addition, question, observability, test-data), Actual, Evidence (space-separated paths), Recorded At (ISO); append `<ISO> run-log set ID Result` to `activity.log` |
| `run-log next` / `summary` | count the Result column; the first Not run row is next |
| `phone-settings permissions … grant-all` / `status` | `adb -s $S shell pm grant $P android.permission.<P>` for each runtime permission the app requests; `dumpsys package $P \| grep granted=` to read back |
| `make-media.ts --m <M> --only rc-vid-m-minus10,rc-vid-m,rc-vid-m-plus1 --push` | `ffmpeg -v error -y -f lavfi -i testsrc=size=720x1280:rate=30 -f lavfi -t <secs> -i sine=frequency=<300+hue>:sample_rate=48000 -vf hue=h=<hue> -frames:v <secs×30> -c:v libx264 -preset veryfast -crf 28 -pix_fmt yuv420p -r 30 -c:a aac -b:a 64k -shortest <name>.mp4` with secs M−10 / M / M+1 and hue 60 / 120 / 180, into `~/.spec-agent-v2/reel-creator-opus/media/`; `ffprobe` the length; `adb push` to `/sdcard/Movies/rc-opus/` and `am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Movies/rc-opus/<name>.mp4` |
| `make-media.ts --photos 42 --only rc-photo-15,…` | per photo i (0-based index n−1): `ffmpeg -v error -y -f lavfi -i color=c=0x<((i×2654435761)>>>8)&0xffffff as 6 hex>:s=1080x1920 -f lavfi -i testsrc=size=540x540:rate=1 -filter_complex "[0][1]overlay=270:690:shortest=1,hue=h=<i×25>" -frames:v 1 rc-photo-NN.jpg`; push to `/sdcard/Pictures/rc-opus/` and scan as above |
| `pull-logs R1-b` | stop the live capture (kill its pid), move its file to `$R/logs/R1-b-<YYYYMMDD-HHMMSS>/logcat-live.txt`, start a new live capture; `adb -s $S logcat -d -b main,system,crash -v threadtime,year --uid=<uid> > …/logcat-buffer.txt`; count failure / toast / credit lines (patterns below) |
| `log-slice.ts <run dir> <pull dir>` | for each recorded case in Recorded At order, its window runs from the previous case's Recorded At (the first case: 30 min earlier) to its own; log times are the phone's local time (Asia/Taipei, UTC+8). Write `<pull dir>/by-case/<ID>.txt` with the header `<ID> <Result> — window <ISO> → <ISO>`, the Action, then `## Failures (n)`, `## Toasts (n)`, `## Credits (n; authorised total …)`, `## Stage timings (n lines; last 40)` from `feature.json` › `logs` (failure `(reel\|cinestory\|creativereel\|opus\|template\|applyEffect\|upload).*(fail\|error\|exception)\|status=fail\|error=`, toast `Toast\|toast for`, credit `CreditSystemManager\|credit=\|refund\|returned`, timing `(reel\|cinestory\|creativereel\|applyEffect\|upload)`, case-insensitive), and print one line per case: fails · toasts · credits |
| `run-log checkpoint "<state>"` | append `\n### <ISO> · next <ID> (<segment>)` (or ` · all recorded`) `\n<{"Pass":n,…} JSON>\n\n<state>\n` to `$R/run-state.md` |
| `profile.ts pdr/reel-creator-opus spec-agent-v2 --platform android` | read `library/pdr/profile/preferences.md` and `library/pdr/profile/spec-agent-v2.md` (skip its iPhone-only sections) |
| `knowledge.ts pdr/reel-creator-opus android --for run` | read `library/pdr/reel-creator-opus/knowledge/*.md` and the product knowledge under `library/pdr/knowledge/` that applies to Android runs (entries with `platform: android`, `both` or `all`), how-tos, quirks, facts and decisions in full |
| `knowledge.ts … inbox add "<text>" --from "<who, where>"` | append `- [ ] I-<next number> <YYYY-MM-DD> · <from> · pdr/reel-creator-opus · <text>` to `library/pdr/knowledge/inbox.md` (next number = highest I- there + 1) |

Orchestrator (not timed in the segment, raw too): usage reading from the app's usage card appended to `runs/usage.jsonl`
in its line format; a stall watch with a typed background loop over the run folder's file times (no `run-watchdog.ts`).

## Setup
- Phone: Samsung SM-A5560 (Galaxy A55), adb serial R5CXA1FBTFJ (`.serial`); the SM-A5360 R5CTB22S05Y is also plugged in
  and is not used. Stay awake, USB.
- Build: 17.0.0 (2612041), TR261204-0027, already installed. Stage server (testserver.config).
- Account: PDRA, tier read in Mine (Free expected). No R1-b row needs Pro, a generation or a purchase.
- Gallery fixtures and media access: as *Same start state* above.

## Segments
| Segment | Cases | Status |
|---|---|---|
| R1-b | 21: Add Media · Photos & Videos | done 15:49–16:29 (in the main chat, user 2026-12-09): 16 Pass, 4 Fail (TC-024, TC-042 defect; TC-025, TC-029 question), 1 Blocked (TC-039 test-data) |

## Log
- 2026-12-09 set up (REQ-013): phase TR added to phases.json (current while it runs), run folder initialised with every row
  Not run; phone put back in R1-b's start state (media access revoked and not asked, photos 15–42 and the 300-s M clips held,
  10 / 20 / 21-s M clips pushed).
- 2026-12-09 15:47 the segment subagent was stopped after its first minutes (user: raw commands must be sent from this chat, and no code of any kind); its files moved to the Trash (r1b-raw-subagent-attempt-20261209). It had found the app signed out; the orchestrator signed in again with the Google button (setup, O-1).
- 2026-12-09 16:29 R1-b done in the main chat with raw commands only (15:49–16:29, 40 min): 16 Pass, 4 Fail, 1 Blocked, row for row R1's R1-b. Build 2612041, Stage; PDRA Free, credits 0, nothing charged. 507 activity stamps, 341 actions, 100 screenshots. Fixtures remade with ffmpeg. Logs pulled and sliced by hand (logs/R1-b-20261209-162754). Usage 5-hour 20 → 34 %, weekly 34 → 36 %. phases.json current set back to R1. report.md.
