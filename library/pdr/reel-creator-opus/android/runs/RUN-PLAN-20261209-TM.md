# Run plan — Reel Creator — Opus5.5 templates Android, test re-run of R1-b by hand with every run function (2026-12-09)

Table: approved v1 (`library/pdr/reel-creator-opus/android/cases.csv`), phase `TM` of `drafts/20261204-153133/phases.json`
(21 rows: R1 segment R1-b, Add Media · Photos & Videos). Run folder: `runs/2026-12-09-r1b-manual-full/`. A test (REQ-011):
the no-scripts run of REQ-007 again, now keeping everything the scripts give, by hand: the tap log (`taps.jsonl` with a
screenshot before each press, for the coverage page, and `actions.jsonl` for AT), `activity.log` stamps, per-case log
slices, this plan and `run-state.md` for the live Progress page, usage readings in `../usage.jsonl`, `tokens.jsonl`, and
the wrap-up (knowledge inbox, To do summary). No file under `scripts/` and no recipe is run. Nothing is filed.

**Status (2026-12-09): done 15:19. R1-b 16 Pass, 4 Fail, 1 Blocked: the same verdicts as R1, the no-scripts run and the scripted run (report.md).**

Rules: `.claude/skills/spec-agent-v2/SKILL.md`, `references/run.md`, `references/run-android.md`; the product profile
(`library/pdr/profile/`); `preferences/runs.md`; `../fixtures.md`.

## Setup
- Phone: Samsung SM-A5560 (Galaxy A55), adb serial R5CXA1FBTFJ. The scripted run's UiAutomator2 server on the phone was
  stopped (`am force-stop io.appium.uiautomator2.server`) so `uiautomator dump` works; the Appium server is left alone.
- Build: 17.0.0 (2612041), TR261204-0027, already installed. Stage server.
- Account: PDRA, tier read in Mine. No R1-b row needs Pro, a generation or a purchase.
- App language: per-app en-US with `cmd locale set-app-locales`, set back at the end.
- Gallery fixtures: `/sdcard/Movies/rc-opus`, `/sdcard/Pictures/rc-opus`; {N} = 40, {M} = 05:00 expected.

## Segments
| Segment | Cases | Status |
|---|---|---|
| R1-b | 21: Add Media · Photos & Videos | done 14:21–15:19: 16 Pass, 4 Fail (TC-024, TC-042 defect; TC-025, TC-029 question), 1 Blocked (TC-039 test-data) |

## Log
- 2026-12-09 14:20 set up: phase TM added to phases.json (current while it runs), run folder initialised with every row Not run, REQ-011.
- 2026-12-09 15:21 R1-b done by hand (14:21–15:19, wall 58 min): 16 Pass, 4 Fail, 1 Blocked, row for row the same as R1, REQ-007 and REQ-009. Build 2612041, Stage; PDRA Free, credits 51 → 0 by the shared account, nothing charged. Tap log 113 screenshot-backed presses in taps.jsonl, 391 actions in actions.jsonl (12 backfilled, marked); logs sliced per case by hand, no failure or charge line. Usage 5-hour 4 → 12 %, weekly 31 → 33 %. phases.json current set back to R1. report.md, observations.md.
