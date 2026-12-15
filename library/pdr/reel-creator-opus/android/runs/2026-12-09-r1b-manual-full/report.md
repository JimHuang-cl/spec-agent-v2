# R1-b by hand with every run function — Reel Creator — Opus5.5 templates (Android), 2026-12-09

A test (REQ-011): segment R1-b of R1 (21 rows, Add Media · Photos & Videos) run again with **no repo script and no
recipe**, like REQ-007, but this time keeping every record the scripts keep. Phase `TM` of
`drafts/20261204-153133/phases.json`; plan `../RUN-PLAN-20261209-TM.md`. Nothing was filed.

How it was driven: raw `adb` (`input tap/swipe/keyevent`, `uiautomator dump`, `screencap`, `logcat --uid`, `pm revoke`,
`cmd locale`), plus two small shell helper files written in this session (`tools/hand.sh`, `tools/pick.sh`). They
stamp each command, read the element under a tap, take the screenshot before a press, append the tap logs and write a
result row, so the same few lines aren't retyped for every tap. No file under `scripts/` was run.

## Setup
- Samsung SM-A5560 (R5CXA1FBTFJ), build 17.0.0 (2612041), Stage (testserver.config, `[AID]Stage_Server`).
- PDRA (qaapp.pdra@gmail.com) on **Free**; credits 51, then 0 from 14:32 (shared account, O-3). No row needs Pro, a
  generation or a purchase; nothing charged or bought.
- App language per-app en-US during the run, back to the phone default at the end.
- The scripted run's UiAutomator2 server was still running on the phone and blocked `uiautomator dump`; it was
  force-stopped first (O-4, KP-194). The Appium server was left alone.

## Tally
**16 Pass, 4 Fail, 1 Blocked, 0 Not run**: the same verdicts, row for row, as R1 (2026-12-04), the no-scripts run
(REQ-007) and the scripted run (REQ-009).

| Result | Rows |
|---|---|
| Fail (defect) | TC-024 (no panel or counter at 0 picks, album dropdown instead of Recents / My Cloud, stock sources on Video / Photo), TC-042 (no My Cloud) |
| Fail (question) | TC-025, TC-029: the 10-file minimum (Q-19); 10 photos only or 10 clips only are accepted (Q-26) |
| Blocked (test-data) | TC-039: Paper Play, Color Rush, Retro Poster, Cover Story, Golden Year, Memory Quest all 40 files / 05:00 |
| Pass | the other 16 |

All already filed from R1 (DRA262612P0083 – P0085, P0087). No eBug drafts: nothing new.

## The run functions, kept by hand

| Function | What the scripts give | This run |
|---|---|---|
| Tap log for the Coverage page | `taps.jsonl` (iOS `device.ts` only; Android's `device-android.ts` does not write it) | `taps.jsonl`: 299 taps, 113 with a screenshot taken just before the press (`screenshots/taps/`). The Coverage page reads it: 19 control groups now have tap proof |
| Action log for AT | `actions.jsonl` (element hit per action) | `actions.jsonl`: 391 actions with the element and its clickable parent. 12 have no element: 10 TC-026 grid taps lost to a helper bug and backfilled from `activity.log`, plus 2 taps that had no target (both marked with a `note`) |
| Per-case app logs | `pull-logs` + `log-slice.ts` → `by-case/<ID>.txt` | Live capture `logcat --uid` → `logs/R1-b-20261209-151932/logcat-live.txt`, ring buffer `logcat-buffer.txt`; sliced by hand per case window into `by-case/` with `feature.json`'s failure / toast / credit / timing patterns. No failure or charge line in any case; toast counts match the screens |
| Live Progress page | `run-log.ts init/set/checkpoint` + the plan | `results.csv` (every row Not run at the start, each row written on record), `run-state.md`, phase TM and this run's plan; the running pages server showed it live (`/pdr/reel-creator-opus/android/progress/`) |
| Time and usage ledger | `activity.log` stamps, `usage-log.ts`, `tokens.jsonl` | `activity.log` stamps for every command; usage at start and end in `../usage.jsonl`; `tokens.jsonl` from this session's transcript |
| Wrap-up | knowledge subagent, To do subagent | Knowledge: I-096 parked and filed as KP-194 (the earlier I-074 / I-075 were already filed). To do summary of pdr Android: rewritten by a subagent without scripts (`library/pdr/summary.android.json`); it rebuilt `summary.ts`'s fingerprint in Python (it reproduces all four saved summaries), so the page shows it up to date; the status now mentions the three test runs, headline and steps unchanged |

## Time and usage
- Wall 58 min (14:21–15:19), no idle gap over 15 min. Per case: from 0.4 min (TC-132) to 8.5 min (TC-037).
  Compare: REQ-007 (no scripts, no records) 78 min on the phone; REQ-009 (scripts) 39 min.
- Usage card: 5-hour 4 % → 12 %, weekly 31 % → 33 % (Team seat 6.25; the account is shared, so these overstate).
- Tokens (`tokens.jsonl`, this session plus the wrap-up subagent):
  | Part | Messages | Output | Cache write | Cache read |
  |---|---|---|---|---|
  | Run on the phone (14:20–15:19) | 55 | 51 k | 78 k | 22.3 M |
  | Wrap-up in this session (logs, ledger, knowledge, report) | 31 | 23 k | 42 k | 14.5 M |
  | To do summary subagent | 18 | 12 k | 126 k | 1.7 M |
  The cache reads are high because the run continued in a long conversation that already held two earlier runs
  (about 370–460 k tokens of context on every call); a fresh session would read far less.
- The Progress page's ledger also counted 229 messages of an unrelated subagent (an AIGC Watermark iOS run) whose
  `git status` output named this folder (O-5). Its token figure for TM is therefore too high; `tokens.jsonl` was set
  back to this session's messages, but the page adds them again on its next build until `run-ledger.ts` is fixed.

## Slips, each redone and described in its row
- Ten TC-026 grid taps went to `activity.log` without an element (the helper passed the point as one argument
  under zsh); fixed after TC-026, backfilled and marked.
- TC-032's first ✕ tap had no target (a failed page read); the TC-132 steps that followed ran anyway, so TC-132 was
  recorded from them and 40/40 rebuilt for TC-032.
- TC-037: the 6-s clip sat under the bottom panel, so one photo was swapped for it; step 6's first tap found no
  unpicked photo on screen and sent nothing, so step 6 was redone after step 8.

## What running by hand costs, compared with the scripts
The verdicts are the same. Every record the scripts keep was kept, and one more: Android tap proof for Coverage,
which the scripted Android run does not write. The price is helper code written during the run, and slips of the
kind the scripts have already shaken out: argument splitting, stale or failed page reads, targets under the panel.
Each slip was caught and redone; three appear in this run.
