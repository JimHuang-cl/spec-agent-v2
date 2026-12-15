# Run state — TM Test: R1-b re-run by hand with every run function (REQ-011)

Table: library/pdr/reel-creator-opus/android/cases.csv
Started: 2026-12-09T06:20:39.796Z

## Environment
Build 17.0.0 (2612041) TR261204-0027 · Stage · Samsung SM-A5560 R5CXA1FBTFJ · account PDRA · no repo scripts: every phone command sent by hand (adb), every record written by hand

## Checkpoints

### 2026-12-09T07:21:30.000Z · all recorded
{"Fail":4,"Pass":16,"Blocked":1}

R1-b done by hand (phase TM complete, 14:21–15:19, wall 58 min). Build 17.0.0 (2612041), Stage (testserver.config, [AID]Stage_Server), Samsung SM-A5560 R5CXA1FBTFJ, account PDRA (qaapp.pdra@gmail.com) Free; credits 51 at 14:21, 0 from 14:32 (totalRemain=0 in the log: the shared account; nothing charged or bought here). Media permissions revoked and restored for TC-040 (granted, read back). Add Media album set back to All; sort untouched. App language per-app en-US during the run, reset to the phone default ([]) at the end. Logs pulled logs/R1-b-20261209-151932 (live capture + ring buffer), sliced by hand into by-case/: no failure or charge line in any case. Appium's UiAutomator2 server on the phone (left from the scripted run) was force-stopped at the start so uiautomator dump works; the Appium server itself untouched. Tap log: taps.jsonl and actions.jsonl (12 entries backfilled from activity.log, marked). Helpers: tools/hand.sh, tools/pick.sh (written in the session). Phone left on Add Media, nothing half-done.
