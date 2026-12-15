# R1-b re-run by hand — Reel Creator — Opus5.5 templates (Android), 2026-12-09

A test run (REQ-007): segment R1-b of R1 (21 rows, Add Media · Photos & Videos) run again with **no repo
scripts**: every phone command was sent by hand (`adb shell input tap/swipe/keyevent`, `uiautomator dump`,
`screencap`, `logcat --uid`, `pm revoke`, `cmd locale`), and results were written straight to `results.csv`.
Nothing was filed. R1's own results (`runs/2026-12-04-r1-full`) are unchanged.

## Setup
- Phone: Samsung SM-A5560 (R5CXA1FBTFJ), build 17.0.0 (2612041), Stage (`testserver.config` present, `[AID]Stage_Server`).
- App language: per-app locale set to en-US for the run (`cmd locale set-app-locales`), put back to the phone default
  (`[]`) at the end.
- Account PDRA (qaapp.pdra@gmail.com), **Free** on Mine (the Pro test subscription had lapsed; no R1-b row needs Pro or
  a generation, so none was bought). Credits read 51, 151 and 51 at different times, all changed by the shared account;
  nothing was charged or bought by this run.
- Logs: `adb logcat -v threadtime --uid 10363` for the whole run → `logs/logcat-live.txt` (34 k lines, no FATAL).

## Tally
**16 Pass, 4 Fail, 1 Blocked, 0 Not run**: the same verdicts as R1's R1-b on 2026-12-04, row for row.

| Result | Rows |
|---|---|
| Fail (defect) | TC-024 (no panel or counter at 0 picks, album dropdown instead of Recents / My Cloud, stock sources on the Video / Photo tabs), TC-042 (no My Cloud) |
| Fail (question) | TC-025, TC-029: the 10-file minimum 「At least 10 files are required.」 against the PM board's 1 (Q-19); 10 photos only or 10 clips only are accepted (Q-26) |
| Blocked (test-data) | TC-039: Paper Play, Color Rush, Retro Poster, Cover Story, Golden Year, Memory Quest all 40 files / 05:00 |
| Pass | TC-026 – TC-028, TC-030 – TC-038, TC-040, TC-041, TC-131, TC-132 |

All of these are already filed from R1 (DRA262612P0083 – P0085 for the Add Media defects, P0087 for the minimum);
nothing new to file.

## What was new compared with R1
- The 0.5-s clip adds nothing to the shown video total (00:11 stays 00:11 after it): Q-27, recorded in TC-038.
- The album picked in Add Media is kept when Add Media is opened again (O-1).
- Faded (disabled) cells still report `enabled="true"`: greying is visible only in pixels (O-3, matters for AT).

## Running without scripts: what it cost and what went wrong
- Wall time about 1 h 20 m (11:02 – 12:20), against 41 min for R1-b with the scripts on 2026-12-04.
- `uiautomator dump` fails with 「could not get idle state」 while a template preview plays and leaves the **previous**
  dump file in place; reading that stale file twice gave wrong counters. A loop that picked photos from such reads
  deselected some picks (TC-030, redone). From then on every dump went to a fresh file name and was removed after.
- A loop variable clobbered by `set --` left two TC-038 screenshots unnamed (retaken).
- One tap in TC-037 hit an already-picked photo (deselecting it); the state was undone and the steps redone on cells
  read as unselected. Each slip is described in the row's Actual.
- Not done without the scripts: the coverage tap log (`actions.jsonl` / `taps.jsonl`), design captures, the per-case
  log slices, the Progress page and the time / token ledger.
