# Run plan — Reel Creator — Opus5.5 templates Android, test re-run of R1-b with the scripts (2026-12-09)

Table: approved v1 (`library/pdr/reel-creator-opus/android/cases.csv`), phase `T-R1b` of `drafts/20261204-153133/phases.json`
(21 rows: R1 segment R1-b, Add Media · Photos & Videos). Run folder: `runs/2026-12-09-r1b-scripts/`. A test (REQ-009): the
same segment the no-scripts run (REQ-007, `runs/2026-12-09-r1b-manual/`) walked by hand, now run the normal way with the
repo scripts (`device-android.ts`, recipes, `run-log.ts`, `phone-settings.ts`, `pull-logs`, `log-slice.ts`), so the two can be
compared. Nothing is filed: every finding is already filed from R1 (DRA262612P0083 – P0085, P0087); anything new waits for the user.

**Status (2026-12-09): done 13:34. R1-b 16 Pass, 4 Fail, 1 Blocked: the same verdicts as R1 and the no-scripts run (report.md).**

Rules: `.claude/skills/spec-agent-v2/SKILL.md`, `references/run.md`, `references/run-android.md`; the product profile
(`node scripts/profile.ts pdr/reel-creator-opus spec-agent-v2 --platform android`); `preferences/runs.md`; `../fixtures.md`.
Orchestrator: the chat the user started the run in; the segment is a subagent.

## Setup
- Phone: Samsung SM-A5560 (Galaxy A55), adb serial R5CXA1FBTFJ (`.serial` in the run folder; the SM-A5360 R5CTB22S05Y is also
  plugged in and is not used). Stay awake on, USB.
- Build: 17.0.0 (2612041), TR261204-0027, already installed: check `build` reads 2612041. Stage server (yellow Launcher bar).
- Figma: not re-checked (a test re-run of an approved segment; the table is unchanged).
- Account: the one signed in (PDRA); read the tier in Mine. No R1-b row needs Pro, a generation or a purchase.
- App language: the phone's system language is zh-Hant: `launch --lang en-US`, and `locale reset` at the end.
- Gallery fixtures: `/sdcard/Movies/rc-opus`, `/sdcard/Pictures/rc-opus` (fixtures.md › Media); {N} = 40, {M} = 05:00 expected.
- Recipes from R1: `recipes/open-add-media.steps` and the others in `../recipes/`.

## Segments
| Segment | Cases | Status |
|---|---|---|
| R1-b | 21: Add Media · Photos & Videos | done 12:55–13:34: 16 Pass, 4 Fail (TC-024, TC-042 defect; TC-025, TC-029 question), 1 Blocked (TC-039 test-data) |

## Log
- 2026-12-09 set up: phase T-R1b added to phases.json (R1-b's 21 rows), run folder initialised, REQ-009.
- 2026-12-09 13:35 R1-b done (12:55–13:34, wall 39 min): 16 Pass, 4 Fail, 1 Blocked, row for row the same as R1's R1-b
  and the no-scripts run (1 h 20 m). Build 2612041 and Stage checked; PDRA Free, 51 credits, nothing charged. TC-040
  revoked and restored media access (adb pm revoke; read back with phone-settings.ts). Logs logs/R1-b-20261209-133329,
  sliced: no failure or charge line. Helper tools/pick-until.py (TC-030, TC-037). Tooling: element clicks on the
  video-playing preview pages hang ~2 min though the tap lands (O-1, coordinate taps after); I-090 parked. No eBug
  drafts (nothing new). locale reset done. report.md, observations.md.
