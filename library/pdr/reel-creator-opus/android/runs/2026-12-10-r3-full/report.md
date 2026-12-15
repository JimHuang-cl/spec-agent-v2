# Reel Creator — Opus5.5 templates (Android) — round R3 (third full run, MUI aside, old-format control run) — report

Table: approved v1 (`../../cases.csv`), phase `R3` of `drafts/20261204-153133/phases.json` (112 rows, six segments as
R1 and R2). Plan `../RUN-PLAN-20261210-R3.md` (REQ-018; under REQ-017 throughout). Samsung SM-A5560 R5CXA1FBTFJ, build
17.0.0 (2612041, TR261204-0027), Stage, account qaapp.pdra@gmail.com (**Free** throughout; Pro never bought).
2026-12-10 11:53 → 14:32 (UTC+8), no hold. **Old format** (control run, user 2026-12-10): run the way R1 was, without the
2026-12-09 batching rules (no per-case call budget, no record-plus-next-case calls); `run-calls.ts` measured each
segment and nothing was fixed because of it. Nothing filed.

## Summary

- **Tally: 55 Pass, 12 Fail (9 defect, 3 question), 45 Blocked (44 defect, 1 test-data), 0 Not run.** R2: 68 / 15 / 29;
  R1: 52 / 18 / 42. Same verdicts as R2 on every row both ran, except TC-016 (new Fail, below) and TC-042 (Pass, below).
- **Still no Photos & Videos template on Stage** (O-3, since 2026-12-09 18:48): Reel Creator Home listed only Cinematic
  and Transitions at every segment start (11:53, 11:55, 12:28, 12:39, 12:45, 13:40, 14:25). Under REQ-017 the 37 rows that
  need those templates are Blocked `--as defect` (TC-013, TC-024 – TC-039, TC-043 – TC-056, TC-134, TC-135, TC-061,
  TC-063, TC-085, TC-087, TC-091, TC-094, TC-097, TC-084); every other row ran on a photo template (Selfie Shake, One-Take
  Shot, …) and says so. So R3-b ran 5 of its 21 rows and R3-c 1 of 17 (R2-b ran all 21 before the outage).
- **Generations: 12 tasks** on photo template Selfie Shake (◆36), every one run to the end: 10 done in 3–6 min, 2 failed on
  server moderation (O-6, O-7) and were refunded +36 each (ledger rows matched). Seven 50-credit test packs bought on the
  Play test sheet (R3-d 4, R3-e 2, R3-f 1).
- **New in R3:** TC-016 Fail: on photo template 「One-Take Shot」 the template preview's timeline drag shows one dimmed still
  frame until release (R1 / R2 passed on a 20-s Photos & Videos clip). It is the open same-OS ticket DRA262612P0091 (fix in
  code review), so no new eBug.
- **TC-042 was recorded Pass on Android without its step 7 (My Cloud)**: DRA262612P0084 was closed NAB 2026-12-08 (My Cloud
  and Recents are iOS-only, KP-195; the brief named P0085, which is the stock-sources ticket, also NAB). R1 and R2 had TC-042
  Fail for it. **A table change for the next draft** (drop the My Cloud step on Android), not a run change.
- **eBugs: nothing new to draft.** Every R3 Fail repeats an open same-OS ticket or one of R2's two unfiled drafts
  (ISS-RCO-15, ISS-RCO-16), which R3 reproduced.

| Segment | Rows | Pass | Fail | Blocked | Wall (local) | Round trips (checkpoint) |
|---|---|---|---|---|---|---|
| R3-a first entry, Demo, Home, template preview | 28 | 21 | 3 | 4 | 11:54–12:25 | 107, 4.3 per case |
| R3-b Add Media | 21 | 5 | 0 | 16 | 12:26–12:38 | 61, 10.2 per case |
| R3-c preview page | 17 | 1 | 0 | 16 | 12:38–12:44 | 37, 12.3 per case |
| R3-d Generate, Recent Task, notices, result | 28 | 19 | 5 | 4 | 12:45–13:39 | 153, 6.1 per case |
| R3-e entry points | 13 | 6 | 3 | 4 | 13:40–14:23 | 109, 10.9 per case |
| R3-f performance, too few credits, purchase | 5 | 3 | 1 | 1 | 14:24–14:32 | 37, 6.2 per case |

## R3-f (last segment)

- Home recheck 14:25 (`tools/wait-cms.sh 1 0 Trending`): Cinematic and Transitions only. Tier Free (Mine 「Free / Claim
  offer」, Credits 6), Stage yellow bar, build 2612041.
- TC-084 Blocked `--as defect` (O-3): the five timed generations need a Photos & Videos template with 00:20 of video. For
  reference only: R3's photo-template tasks took 3.0–5.3 min from Generate to 「View」.
- TC-064 Fail `--as question`: Free, pill 6, Selfie Shake 「Generate ◆36」 → 「PowerDirector Pro」 page ($1190/Year,
  $240/Month, Continue; no free-trial text), not My Credits; no task, no charge (totalRemain=6 at both Generate taps).
  As R2 (ISS-RCO-15, not filed).
- TC-066 / TC-136 Pass on that page: ‹ and system Back → the preview page, 4/4 photos kept, no new task (Recent Task still
  starts with 「Selfie Shake 12」).
- TC-065 Pass: My Credits opened from the pill; 50-credit pack on the Play test sheet (「測試卡片，一律核准」, 「這是測試訂單」)
  14:30, offer declined; My Credits 「56」, one Back → preview page with pill 56 and the photos kept. Not checked: an
  automatic return from a Generate-opened credit page; 「Traditional Chinese」 / 「16:9」 (no settings card on photo templates).
- `locale reset` at the end (system locale zh-Hant-TW, read back). Log pull `logs/R3-f-20261210-143156`, sliced: no
  failure or charge lines.

## Fail, with disposition

| Case | Disposition | What | eBug |
|---|---|---|---|
| TC-001, TC-086 | defect | Shortcut and AI Magic card still 「Cinematic Reel Creator」 | DRA262612P0081 (open) |
| TC-016 | defect | Timeline drag shows one dimmed still frame until release (photo template, new in R3) | DRA262612P0091 (open, NeedCodeReview) |
| TC-018 | defect | Cut description has no 「More」 | DRA262612P0082 (open) |
| TC-070 | defect | Offline card frozen, no Retry, no resume | DRA262612P0096 (open) |
| TC-077, TC-081 | defect | Share to = YouTube, TikTok, Facebook, More | DRA262612P0097 (open) |
| TC-080 | defect | Back from Add Text / Edit Music → editor → Recent Task | DRA262612P0098 (open) |
| TC-083 | defect | Send Feedback attaches no screenshot | DRA262612P0099 (open) |
| TC-093, TC-096 | question | Reel Creator first-layer, not under Effects (Q-21) | DRA262612P0088 (open) |
| TC-064 | question | Free + too few credits → Pro page | ISS-RCO-15 (R2 draft, not filed) |

Blocked: 37 rows behind O-3 (above), 3 upstream of TC-018 (TC-019, TC-020, TC-129), TC-039 also without an other-limit
template, TC-071 by policy (no moderation fixture, test-data). 45 in all.

## Open questions (`android/question-status.json`)

Every question is settled; only Q-18 stays open, as not reached.

| Q | State | Outcome |
|---|---|---|
| Q-1 – Q-6, Q-8, Q-9, Q-12 – Q-17, Q-20, Q-22 – Q-28 | determined | Unchanged since R1 / R2 / the 2026-12-07 recheck. |
| Q-7 | **filed (R3)** | R3 saw the drag frozen on one dimmed frame on a photo template (TC-016): same as DRA262612P0091 (filed 2026-12-07 as Q-7 from the AI Transition table; fix in code review). Recheck TC-016 on the fix build. |
| Q-10 | **determined (ruling)** | DRA262612P0085 closed NAB: Android lists Local + third-party stock by design; TC-024 changes at the next draft. |
| Q-19 | **determined (ruling)** | DRA262612P0087 closed NAB 「SPEC changed」: the minimum is the template's own (KF-013); TC-025 / TC-029 change at the next draft. |
| Q-11, Q-21 | filed | DRA262612P0089, DRA262612P0088 (codes now in `question-status.json`). |
| Q-18 | not reached | No Photos & Videos template to charge ◆70 (O-3). Photo templates charged ◆36 once per task (12) and refunded both moderation failures. |
| new (TC-064) | filed | R2 draft ISS-RCO-15 to PM (no Q-id in the table yet; add one at the next draft). |

## eBug drafts (`../../ebugs/2026-12-10-r3/`)

**0 entries.** TC-016 was drafted as ISS-RCO-17 and dropped at dedupe: DRA262612P0091 (same OS, open). Review page
`20261210_eBug_review_Reel-Creator-Opus-R3_17.0.0.html` (0 cards, 18 items listed as not raised, TR261204-0027 prefilled).
Dedupe (read only, 167 candidates, 54 open on 17.0.0): P0081, P0082, P0088, P0091, P0096 – P0100 match R3's Fails and
observations (`dedupe.txt`); P0084 / P0085 / P0087 closed NAB (rulings, not raised); ISS-RCO-15 and ISS-RCO-16 (R2,
unfiled) match no ticket and reproduced in R3: **file them from `ebugs/2026-12-10-r2`.** No existing ticket was commented on.

## Observations (`observations.md`)

O-1 「Claim daily credits」 offered again after a pm clear (no credit given); O-2 mute after a swipe (as R1 / R2); O-3 no
Photos & Videos template (R2 draft ISS-RCO-16); O-4 pill 「--」 after an offline launch (KP-067); O-5 a full-screen AI Mini
Drama intro at one launch (helper fixed to close it); O-6, O-7 moderation failures, refunded (P0100); O-8 editor playhead at
00:04 after a generating round trip. R3-f added none.

## Coverage page

`coverage-page.ts pdr/reel-creator-opus android --runs 2026-12-10-r3-full` (local `android/coverage.html`): 139 controls —
57 pressed by a row that ran, 22 blocked, 60 n/a; 58 arrows — 31 walked, 18 blocked, 9 n/a; notes 13 / 127. R2: 69 / 10 /
60 and 40 / 9 / 9 (R3 has fewer because R3-b's Add Media rows were Blocked). Tap proof 0: Android records presses in
`actions.jsonl`, which the page does not read (same gap as R1 / R2).

## Comparison: time, AI usage and round trips against R1, R2 and the R1-b tests

**How it was measured (the same way for all three runs).** Round trips: `run-calls.ts` on each segment's own subagent
transcript, from the previous checkpoint to its own (so a segment's reading and setup count); tokens: `token-usage.ts` on
the same transcripts (segments only, wrap-ups left out); weekly %: weighted tokens × the P1 calibration
(`library/usage-calibration.json`, 6.25× Team seat). This re-measure gives R1 **739** round trips, not the plan's 1074
(that was `run-calls`' default whole-window count, which also counts the orchestrator and other sessions; R2's report
shows the same effect, 1473 against 525). The checkpoint figures R2 and R3 recorded (525, 504) used slightly tighter
windows. **Rows run** = rows with phone steps (Pass or Fail); Blocked rows were recorded without their steps.
**Left out:** generation waits (R3-d ~14 min + 8 min of the rows' own timed waits, R3-e ~19 min = **41 min**; R1 made no
generation, Generate failed at once; R2's are **not separated** in its checkpoints or report: 15 generations of 3–5 min) and
template-outage time (R2's 13 h 23 m hold is idle already; R2-c's ~40 min of CMS waiting and diagnosis on 12-09 and its
38 round trips / 0.79 M weighted tokens are taken out too). R3 had no outage time beyond one ~1-min Home recheck per segment.

| | R1 (12-04) | R2 (12-09/10, new format) | **R3 (12-10, old format)** | R1-b test, scripts | R1-b test, no scripts |
|---|---|---|---|---|---|
| Rows in the run / rows run | 112 / 70 | 112 / 83 | **112 / 67** | 21 / 21 | 21 / 21 |
| Test time (`run-log time`) | 2 h 38 m | 4 h 29 m | **2 h 39 m** | 39 m | 58 m |
| … less outage and generation waits | 2 h 38 m | 3 h 49 m (waits not separated) | **1 h 58 m** | 39 m | 58 m |
| **Time per row run** | **2.3 min** | **2.8 min** (incl. waits) | **1.8 min** (2.4 incl. waits) | 1.9 min | 2.8 min |
| Round trips (segments, uniform) | 739 | 592 (630 with the hold diagnosis) | **530** (504 at the checkpoints) | 162 (7.7 × 21) | 53 (2.5 × 21) |
| **Round trips per row run** | **10.6** | **7.1** | **7.9** | 7.7 | 2.5 |
| Round trips per case with calls | 9.2 (80) | 6.9 (86) | **7.1** (75) | 7.7 | 2.5 |
| Messages / cache read / output | 759 / 149.1 M / 258 k | 615 / 113.1 M / 352 k | **551 / 100.6 M / 237 k** | 518 / 98.8 M / 237 k | — |
| Weekly % by token estimate | 3.9 % | 3.2 % | **2.8 %** | ~1 % (reading) | ~2 % (reading) |
| **Weekly % per row run** | 0.055 | 0.039 | **0.041** | — | — |
| Plan readings (shared account) | weekly 86 → 90 % | weekly 38 → 47 % | **weekly 47 → 53 %**; 5-hour 34 → 56 %, reset 05:40Z, → 13 % | 5-hour 34 → 42 % | 5-hour 4 → 12 % |

**Per segment** (uniform round trips / rows run / test time):

| Segment | R1 | R2 | R3 |
|---|---|---|---|
| a first entry, Home, preview | 166 / 25 / 38 m | 107 / 25 / 43 m | 113 / 24 / 32 m |
| b Add Media | 190 / 20 / 41 m | 119 / 20 / 36 m | 65 / **5** / 11 m |
| c preview page | 174 / 12 / 39 m | 63 / **1** / 26 m (+ 38 in the hold) | 42 / **1** / 7 m |
| d Generate, result | 52 / **1** / 13 m | 179 / 24 / 61 m | 158 / 24 / 55 m (22 m waits) |
| e entry points | 126 / 12 / 21 m | 96 / 9 / 43 m | 115 / 9 / 44 m (19 m waits) |
| f credits | 31 / **0** / 5 m | 28 / 4 / 10 m | 37 / 4 / 9 m |

**Like for like.** The row sets differ: R1-d ran 1 row (Generate broken, P0080) and R1-f none; R2-c, R3-b and R3-c ran
almost nothing (O-3), so their per-row figures carry a whole segment's setup (reading, restart, Home recheck: 20–25 calls)
over 1–5 rows (R3-b 13 calls per row run, R3-c 42). The **32 rows that ran in all three runs with no generation**
(R3-a's 24 rows, TC-040 – TC-042, TC-131, TC-132, TC-086, TC-093, TC-096; generation rows and R2-c's TC-133 left out) took:
**R1 48 min / 221 round trips (1.5 min, 6.9 per row); R2 55 min / 131 (1.7 min, 4.1 per row); R3 44 min / 195 (1.4 min,
6.1 per row)** (time from the previous record to each row's record, calls by `case` line). R3-b's 5 rows ran on a photo
template, R1's and R2's on Photos & Videos templates.

In plain words: the old-format R3 took about as long as R1 in total (2 h 39 m against 2 h 38 m) but ran fewer rows (67
against 70) and spent 41 min of it waiting on generations R1 never made; without the waits it needed 1.8 min per row run,
faster than R1 (2.3) and R2 (2.8, waits and R2-b's full Add Media segment included). On calls, R3 sits between the two:
7.9 round trips per row run against R1's 10.6 and R2's 7.1, and on the 32 like-for-like rows 6.1 per row against R1's 6.9
and R2's 4.1, so R2's batching rules saved about a third of the calls on the same rows, while R3 was the quickest on them
(44 min against 48 and 55). AI usage followed the calls: R3 used 2.8 % of the weekly limit by token estimate (0.041 % per
row run), less in total than R2 (3.2 %) and R1 (3.9 %) but slightly more per row run than R2 (0.039 %). The R1-b tests are
a different, smaller set (21 Add Media rows, all on Photos & Videos templates): the scripted one used 7.7 calls and 1.9 min
per row, the no-scripts one 2.5 calls and 2.8 min; R3's like-for-like figures (6.1 calls, 1.4 min) lie between them on
calls and below both on time.

Per-segment run-calls lines are in each segment's checkpoint (`run-state.md`) and the plan's Log. R3-f: 37 round trips
06:24–06:32Z, 6 cases (6.2 per case) · by kind: other 14 · phone 13 · image 4 · record-only 3 · record+phone 3 · waste:
many-node 2 · small 3 · full-image 3 · record-only 3; about 6 calls could have been merged; fixed waits 28 s.

## Knowledge

Parked during R3: I-151, I-152 (R3-a), I-153, I-154 (R3-b), I-164 (R3-d), I-170 (R3-e); R3-c and R3-f parked nothing new.
The inbox is processed by the orchestrator's separate subagent.

## Table changes for the next draft

- TC-042: drop step 7's My Cloud on Android (DRA262612P0084 NAB, KP-195); R3 recorded it Pass without that step.
- TC-024 (stock sources, Q-10 / P0085 NAB) and TC-025 / TC-029 (template minimum, Q-19 / P0087 NAB), as R2 noted.
- TC-073: the Recent Task home icon leads to the Launcher Home (Q-6, R2).
- TC-064: give the Free → Pro page question a Q-id (ISS-RCO-15).

## Phone state at the end

Reel Creator Home → Launcher, pill 56 (totalRemain=56 14:31). Tier Free (Mine 「Free / Claim offer」). App language:
`locale reset` done (zh-Hant-TW); Wi-Fi on; Stage yellow bar. logcat capture still running (`logs/.live`). No debug
toggle. Last log pull `logs/R3-f-20261210-143156`. Credit packs bought in R3: seven 50-credit test packs, all on the Play
test sheet; no Pro purchase.
