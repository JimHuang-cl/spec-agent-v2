# R1-b with raw commands only, against R1's own R1-b — Reel Creator — Opus5.5 templates (Android), 2026-12-09

A test (REQ-013): segment R1-b of R1 (21 rows, Add Media · Photos & Videos) run again with **no script and no code of
any kind**, every command typed in the main chat (user, mid-run), and compared with **R1's own R1-b**
(`runs/2026-12-04-r1-full`, 2026-12-04 17:10–17:51, run with the repo scripts). Phase `TR`, plan
`../RUN-PLAN-20261209-R1B-RAW.md`. Nothing filed.

## How it was run
- **Driver:** the same Appium server (port 4724, UiAutomator2) the scripts use, called with `curl` (session create,
  element find / attribute / click, `mobile: clickGesture`, `pressKey`, `activateApp`, screenshot, page source),
  and `adb` where the scripts use it (swipes, locale, logcat, permissions, push, MediaStore scan). Page sources were
  printed and read by eye; no parser.
- **Records, all by hand:** `activity.log` (507 stamps), `actions.jsonl` (341 actions with the element hit),
  100 screenshots, `results.csv` rows written with the editor, live logcat into the run folder, the pull and 21
  per-case slices written with `printf`/`grep`, the checkpoint, this plan's Status / Segments / Log, observations,
  a parked knowledge item (I-103), the fixtures note, usage readings at start and end.
- **Fixtures as R1-b:** the phone was put back to R1-b's start (media access denied and not yet asked; photos 1–14 and
  20-s M clips only). The run read {M} = 05:00 and {N} = 40 and remade the three M clips (290 / 300 / 301 s) and
  rc-photo-15…42 with typed `ffmpeg` commands (28 photos, one command each), pushed and rescanned.
- **No code:** no `scripts/`, recipe, helper file, `python`, `awk` program, loop or shell function. Shell
  `$(date …)` and `$(curl … | jq -r .value.ELEMENT)` were used to pass one command's output to the next.

## Tally
**16 Pass, 4 Fail, 1 Blocked, 0 Not run**: the same verdict as R1's R1-b on every row.

| Result | Rows |
|---|---|
| Fail (defect) | TC-024 (no panel / counter / Next at 0 picks, album dropdown instead of Recents / My Cloud, stock sources), TC-042 (no My Cloud) |
| Fail (question) | TC-025, TC-029: the 10-file minimum (Q-19); one kind alone accepted at 10 (Q-26) |
| Blocked (test-data) | TC-039: all 20 photos & videos templates are 40 files / 05:00 |
| Pass | the other 16 |

## Compared with R1's R1-b (scripts)

| | R1's R1-b (scripts) | This run (raw, no code) |
|---|---|---|
| Who ran it | one fresh Opus subagent | the main chat (user's choice), Opus |
| Verdicts | 16 / 4 / 1 | 16 / 4 / 1, same per row |
| Wall time on the phone | 41 min (17:10–17:51) | 40 min (15:49–16:29) |
| AI round trips (messages) | 192 | 189 |
| Tool calls (Bash) | 195 (149) | 254 (165) |
| Phone and log commands | 810 stamps | 507 stamps (one stamp per typed command or batch of taps) |
| Actions recorded / screenshots | 384 / 91 | 341 / 100 |
| Output tokens | 63 k | 190 k (×3: every record line typed out) |
| Cache writes | 276 k | 446 k |
| Cache reads | 42.4 M | 88.0 M |
| Weighted tokens (in + 5×out + 1.25×cache write + 0.1×cache read) | 4.9 M | 10.3 M |
| Usage card | not read per segment | 5-hour 20 → 34 %, weekly 34 → 36 % (Team seat 6.25) |

The cache reads are not like for like: the scripted segment ran in a fresh subagent (about 220 k tokens of context
per call), this run in the main chat, which already held 260 k tokens of setup and grew to 690 k (about 466 k per
call). Output tokens and tool calls are the fairer measures of the work: the raw run wrote three times the output and
made 30 % more tool calls in the same 40 minutes.

## What the scripts did that took extra work by hand
- **Element records:** every tap's element (id, text, class, box) had to be found in the page source and written as
  a JSON line by hand; `device-android.ts` reads it automatically.
- **Results rows:** each row edited in the CSV with the time taken first; two Recorded At times were typed wrong and
  corrected.
- **Log slicing:** `log-slice.ts` cuts every case's window to the millisecond; by hand, toast lines were placed by
  their timestamps and the credit section summarised (the credit pattern also matches 「Relayout returned」 window
  lines, 121 of 174 hits).
- **Fixtures:** 31 `ffmpeg` commands typed instead of one `make-media.ts` call.

## Slips, each caught and redone
- TC-042: the camera lookup by content-desc, then by text, matched nothing (「Open Camera」 is a child text of
  `btn_camera`); found in the page source and tapped by id.
- TC-030: a 1100-px swipe overshot the picked rows; picks were read from the frames before each tap, none tapped twice.
- TC-037: step 8 (3-s clip) was done before step 6 (photo); both give the file toast, recorded so.
- One swipe in TC-027 was stamped after the fact; two Recorded At values were corrected.
- Outside the run: `profile.ts` was invoked once during setup (output discarded) and R1's TC-033 result text was
  read once mid-run to check the 「Next」 wording; neither changed a step.

## Setup that is not run time
The first attempt as a subagent (stopped at the user's request, files to the Trash) found the app signed out; it was
signed in again with the Google button (O-1). Account PDRA on Free, credits 0 (R1 had Pro); no R1-b row needs Pro.
The 300-s M clips and photos 15–42 made for R1 are still held in `/sdcard/.spec-agent-v2-hidden/r1b-raw-setup-20261209/`.
