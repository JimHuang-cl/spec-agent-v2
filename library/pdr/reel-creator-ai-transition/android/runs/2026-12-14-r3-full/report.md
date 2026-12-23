# Reel Creator — AI Transition templates (Android) — round R3 (third full run, MUI aside, new run format) — report

Table: approved v1 (`android/cases.csv`, 135 rows), phase `R3` of `drafts/20261204-153133/phases.json` (108 rows in four
segments R3-a … R3-d, as R2). Build 17.0.0 (2612101), TR261210-0057, the build R2 ran (release-signed, timings count).
Samsung A55 SM-A5560 (adb R5CXA1FBTFJ), Android 17, Stage (STAGE badge at every segment start), account PDRA
(qaapp.pdra@gmail.com): Free in R3-a / R3-b (Pro test subscription lapsed, O-2), Pro from R3-c (bought on the Play test
sheet). 2026-12-14 09:44 → 13:07 (UTC+8). Full run asked by the user (REQ-010). First run with the new format: each
segment read only its brief, known failures were carried forward, rows that passed in R2 had replay lists. Nothing filed.

## Tally (108 rows of phase R3)

| Result | Rows | Disposition |
|---|---|---|
| Pass | 78 | |
| Fail | 24 | 16 defect (4 carried, not run), 8 question (TC-034, TC-038, TC-043, TC-045, TC-047, TC-081, TC-089, TC-092) |
| Blocked | 6 | test-data: TC-048, TC-131, TC-053, TC-055, TC-057 (no template with Aspect Ratio on Stage), TC-066 (no moderation fixture) |
| Not run | 0 | |

Per segment (Pass / Fail / Blocked): R3-a 26 / 3 / 0 · R3-b 20 / 9 / 2 · R3-c 22 / 9 / 4 · R3-d 10 / 3 / 0.
R2 on the same build: 78 / 24 / 6. Two rows changed: TC-052 Pass → Fail (「Retry」 flash, DRA262612P0093) and TC-084
Fail → Pass (R2's 「Try Different Content」, DRA262612P0100, did not occur).

## Known failures carried forward (not run on this build)

`run-log.ts carry` at the run start (eCL read 2026-12-14); they keep R2's Fail in the tally and get no draft:

| Case | eBug (status at the start) | What R2 saw |
|---|---|---|
| TC-001 | DRA262612P0081 (NewCreated) | Launcher tile still 「Cinematic Reel Creator」, no NEW badge |
| TC-018 | DRA262612P0188 (Assigned) | Preview volume icon and sound disagree after a swipe |
| TC-075 | DRA262612P0098 (NewCreated) | Back from Add Text / Edit Music goes to Recent Task |
| TC-082 | DRA262612P0081 (NewCreated) | AI Creation card still 「Cinematic Reel Creator」 |

The twelve other R2 defect fails (tickets NeedCodeReview / RDResolved / TRCreated) were run; all still fail on 2612101.

## Replays

36 rows had a replay list (`replay.ts`); 42 more R2 passes had none.
- Replayed ✓ and judged from the list's screenshots (hand checks where a line was not on them): 9 — TC-022, TC-026,
  TC-067, TC-068, TC-073, TC-085, TC-123, TC-124, TC-126 (TC-085's shots were mid-transition: steps 3–5 rechecked, O-10).
- Stopped, finished by hand: 4 — TC-004 (step 8, Free paywall at the relaunch), TC-012 (step 3, `id iv_back` hung on a
  playing preview, O-3, fixed), TC-069 (step 1, R2's start state), TC-074 (step 2, screenshot before the editor). No defect.
- Not used, run by hand: 23 — the list started from R2's screen or Home layout (R2's two-row Stage Home vs six rows
  now, O-1), a relaunch meeting the Free paywall (TC-008), or picks carried from the previous row.
- Every replayed row passed. Lists help where the start state matches R2 (Recent Task, result rows); lists that start
  with a relaunch or a Home-card position are fragile.

## Fail, with disposition

| Case | Disposition | What |
|---|---|---|
| TC-013 | defect | Only each Home row's first card plays (DRA262612P0137); small black page before the cover (P0092) |
| TC-027, TC-033 | defect | No panel / Next at 0 picks (DRA262612P0083, 「fixed in 2612101」 but still seen) |
| TC-028, TC-029, TC-033 | defect | Panel 「N clips selected」, no (n/max) (DRA262612P0090) |
| TC-052, TC-056 | defect | 「Retry」 flash before 「Processing…」 (DRA262612P0093; also on TC-084 / TC-091 cards) |
| TC-062 | defect | 「Photos & Videos」 card: no time left, bar at 0 for 11 min (DRA262612P0189) |
| TC-072, TC-076 | defect | 「Share to」 lacks IG Reels / Instagram (DRA262612P0097) |
| TC-079 | defect | Send Feedback attaches no screenshot (DRA262612P0099) |
| TC-080 | defect | 「Photos & Videos」 reels average 13:29, limit 5 min (KP-140; DRA262612P0190) |
| TC-001, TC-018, TC-075, TC-082 | defect | carried forward (above) |
| TC-034 | question | No 「Unsupported File Format」 mask (Q-11, DRA262612P0089) |
| TC-038, TC-045 | question | No settings card on photo templates (Q-16 determined) |
| TC-043 | question | Last photo can be deleted (Q-14 determined) |
| TC-047 | question | Language names in their own wording (Q-17 determined, DRA262612P0115) |
| TC-081 | question | 「Photos & Videos」 label names no count (Q-3; Q-19 / DRA262612P0087 NAB) |
| TC-089, TC-092 | question | Reel Creator is a first-layer button on Photo / PIP Photo, not under Effects (Q-21, DRA262612P0088) |

## Open questions (`android/question-status.json`)

23 questions: 18 determined, 5 filed, 0 open; nothing new, no state changed.
- Filed: Q-7 (DRA262612P0091, fixed in 2612101), Q-10 (P0084 / P0085, NAB), Q-11 (P0089), Q-19 (P0087, NAB), Q-21 (P0088).
- Determined: Q-1 – Q-6, Q-8, Q-9, Q-12 – Q-18, Q-20, Q-22, Q-23; R3 agrees with every note.
- Not reached: none.

## eBug drafts

`android/ebugs/2026-12-14-r3/20261214_eBug_drafts_Reel-Creator-AI-Transition-R3_17.0.0.md`, review page
`20261214_eBug_review_Reel-Creator-AI-Transition-R3_17.0.0.html` (`ebug-review.ts`: 0 cards, TR261210-0057, build
2612101). No new finding: 0 entries; every failed row is in `dedupe.txt` or a determined question. Nothing filed.
O-8 (a Stage push banner's deep link took a tap, from the log) and O-9 (DRA262612P0191 in a changed form) settled without a card.

## Observations (`observations.md`)

O-1 six Home rows again; O-2 Pro lapsed at the start; O-3 / O-4 tooling (idle wait, fixed; hint taps); O-5 media
permission again after `pm clear`; O-6 newest photos are colour-bar images; O-7 Memory Quest Add Media panel at 0 picks;
O-8 VIP room + stacked Launcher = push banner `pdr://click_vip_room`, not the app; O-9 editor 00:05/00:05 after a reel
from an editor entry (contradicts KP-245; DRA262612P0191); O-10 replay screenshots mid-transition.

## Credits and generations

Play test sheets (「測試卡片，一律核准」, no charge): Pro test subscription and a 50-credit pack (R3-c), a 500-credit pack
(R3-d, add-on declined). Every charge once in Mine › Credits › Details; no failed generation, no refund to check. R3-d:
four Travel Recap reels (「AI Transition -90」 12:41, 12:48, 12:55, 13:00), 3:45 – 5:00; balance 63 → 563 → 203.

## Time, tokens, coverage

- Test time 3 h 23 m (09:44 → 13:07, no idle gap): R3-a 43 m, R3-b 19 m, R3-c 1 h 37 m, R3-d 43 m.
- vs R2 (`run-compare.ts`): AI usage 17.69 M weighted tokens / 710 steps vs 25.56 M / 925 (−30.8 %, −23.2 %); phone
  time 203 vs 202 min (+0.6 %), 39 min of it waiting on generations. Per segment R3 3.97 / 3.91 / 6.27 / 3.53 M
  (R2 5.24 / 4.47 / 8.82 / 7.04 M); each agent started at ~54k and carried 118–138k at its first phone command.
- Coverage (`android/coverage.html`): controls 70 pressed / 65 n/a / 4 blocked; arrows 51 walked / 6 n/a / 1 blocked;
  notes 13 / 127. No tap log on Android (actions.jsonl only).
- Knowledge parked through I-225 (I-223 editor time, I-224 credit packs / Travel Recap model, I-225 push banners).

## Phone state at the end

A55, build 2612101, Stage, PDRA Pro, 203 credits, Launcher Home in en-US (system locale zh-Hant-TW unchanged), Wi-Fi on,
volume 0, permissions granted, no debug toggles. Recent Task 13 tasks, none in progress; Project 12-14(1) (main + overlay
photo) and two Full Edit projects. Logcat capture stopped (`pull-logs R3-d --end`; status not running). A53 untouched (an
adb logcat of it started 12:59 by another session left alone).
