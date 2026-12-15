# Report — T-R1b: R1-b re-run with the repo scripts (REQ-009), 2026-12-09

Table: approved v1 (`../../cases.csv`), phase `T-R1b` (21 rows, Add Media · Photos & Videos). Run plan
`../RUN-PLAN-20261209-R1B-SCRIPTS.md`. A test: the same segment as the no-scripts run (`../2026-12-09-r1b-manual/`),
run the normal way with `device-android.ts` (`case` before every row, `do`, recipes, `expect`/`waitfor`/`tapif`,
`scrollto`), `run-log.ts`, `phone-settings.ts`, `logcat start` / `pull-logs` / `log-slice.ts`.

## Setup
- Samsung SM-A5560 R5CXA1FBTFJ (`.serial`; the R5CTB22S05Y was not used). Build 17.0.0 (2612041) checked with `build`.
  Stage (yellow Launcher top bar, `testserver.config` present). Account PDRA, Free, 51 credits; nothing charged.
- `launch --lang en-US` (phone zh-Hant), `locale reset` at the end (read back zh-Hant-TW).
- Recipes used: `open-add-media.steps` (TC-024), `pick-10photos.steps` (TC-029). Helper: `tools/pick-until.py`
  (picks unselected cells until the counter reads N, TC-030 and TC-037).

## Tally
**16 Pass, 4 Fail, 1 Blocked, 0 Not run.**

| Verdict | Cases |
|---|---|
| Pass | TC-026 – TC-028, TC-030 – TC-038, TC-040, TC-041, TC-131, TC-132 |
| Fail (defect) | TC-024 (no panel/counter/Next at 0 picks, album dropdown instead of Recents / My Cloud, stock sources on Video and Photo), TC-042 (no My Cloud) |
| Fail (question) | TC-025 (10-file minimum, 「1」 not 「01」; Q-19, Q-8), TC-029 (one kind below 10 files toasts; Q-19, Q-26) |
| Blocked (test-data) | TC-039 (every template 40 files / 05:00; KF-001) |

## Comparison
- **With R1's R1-b (2026-12-04, `../2026-12-04-r1-full/results.csv`):** the same verdict and disposition on all 21 rows.
- **With the no-scripts run (`../2026-12-09-r1b-manual/results.csv`):** the same verdict and disposition on all 21 rows.
- Details that differ, none changing a verdict: TC-040 got only the photos & videos system prompt (R1 also had an
  audio prompt; audio was granted here); TC-039 read three templates (the manual run six, R1 twenty); TC-031 step 4
  logged two Toast show calls 138 ms apart with one toast on screen (manual: 100 ms; R1 did not count); TC-029's
  ten-clip walk read 00:48 (other clips than R1's 00:40 and the manual run's 00:50).

## New
- Nothing new in the app; every finding is already filed from R1 (DRA262612P0083 – P0085, P0087), so no eBug drafts.
- Tooling (observations.md O-1, O-3, O-4; parked I-090): element clicks on the two video-playing preview pages hang about 2 min
  though the tap lands (coordinate taps used after); with the bottom panel shown, `els` / `expect` drop the grid
  cells, so cell state is read from `source`; the Video tab keeps its scroll when re-tapped. O-2 (the picked album
  persists across templates) matches the manual run's O-1.

## Time
- Wall 39 min (12:55 – 13:34, phone time; `run-log.ts time`), no idle gap. The no-scripts run took about 1 h 20 m
  (11:02 – 12:20); R1's R1-b 41 min. About 4 min went to the two hung clicks and ~3 min to the stray TC-039 loop.
- Logs: `logs/R1-b-20261209-133329` (sliced; no failure or charge line in any case, toasts as recorded).
