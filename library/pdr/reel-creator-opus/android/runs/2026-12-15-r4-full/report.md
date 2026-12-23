# Reel Creator — Opus5.5 templates (Android) — round R4 (fourth full run, MUI aside) — report

Table: approved v1 (`../../cases.csv`), phase `R4` of `drafts/20261204-153133/phases.json` (112 rows, six segments as
R1–R3). Plan `../RUN-PLAN-20261215-R4.md` (REQ-040). Sony Xperia 10 III (XQ-BT52, HQ61563393, Android 12), build 17.0.0
(2612101, TR261210-0057, installed fresh 11:30 after `install -r` was refused for the signature), Stage, account acda.test7
(Google sign-in, **Free** throughout; Pro never bought). 2026-12-15 11:30 → 18:43 (UTC+8). Standard run format
(run.md step 3). Nothing filed.

## Summary

- **Tally: 86 Pass, 15 Fail (13 defect, 2 question), 11 Blocked (4 defect, 7 test-data), 0 Not run.** R3: 55 / 12 / 45;
  R2: 68 / 15 / 29; R1: 52 / 18 / 42. The Photos & Videos templates are back on Stage (REQ-017 resolved), so the 37 rows
  R3 had Blocked ran again.
- **The main defect: every photos & videos task with photos in it fails** (TC-055, TC-057, TC-059, TC-062): the card turns
  to 「View Details」 after 1.5–8 min, which offers only 「Need Help?」; each try is charged 70 and refunded 70 about a minute
  later (O-7). A clips-only set generated (TC-061, 1080 × 1920, 60 s, ~13.5 min, O-6). It blocked TC-058, TC-060, TC-063 and
  TC-084. Already filed on this TR as **DRA262612P0216** (open), so not drafted again.
- **Generations: 26 tasks.** Photos & videos: 8 failed and refunded (R4-c 4, R4-d 3, R4-f 1), 1 clips-only done. Photo
  template Selfie Shake (◆36): 1 (R4-c) + 6 (R4-d) + 4 (R4-e) + 6 (R4-f spend-down) = 17, all done in 3–7 min (six at once
  in R4-f). One 50-credit test pack bought (R4-f, Play test sheet). Credits 716 → 719 (daily claim) → 87 at the end.
- **New in R4:** TC-013 (black frame at preview open: P0092, fixed in 2612111), TC-067 (「Retry」 ~16 s during the upload:
  P0093, fixed in 2612111), and TC-064 now shows a **7-day free trial** on the Pro page (O-12): the one new eBug card.

| Segment | Rows | Pass | Fail | Blocked | Wall (local) | Test time |
|---|---|---|---|---|---|---|
| R4-a first entry, Demo, Home, template preview, pm clear resets | 28 | 27 | 1 | 0 | 11:31–12:50 | 0h 59m |
| R4-b Add Media | 21 | 19 | 1 | 1 | 12:52–13:24 | 0h 34m |
| R4-c preview page | 17 | 11 | 1 | 5 | 13:25–15:37 | 1h 40m |
| R4-d Generate, Recent Task, notice, result, Send Feedback | 28 | 16 | 8 | 4 | 15:38–17:10 | 1h 33m |
| R4-e entry points | 13 | 10 | 3 | 0 | 17:12–18:16 | 1h 07m |
| R4-f performance, too few credits, purchase | 5 | 3 | 1 | 1 | 18:18–18:43 | 0h 27m |

## R4-f (last segment)

- Start 18:18: build 2612101, Stage (STAGE badge), Mine 「Free」 (「Try Pro 7 days for free」), credits 253.
- **TC-084 Blocked `--as defect`:** one confirmation of the row's input (〈Paper Play〉, four 5-s clips + six photos, 00:20 of
  video) at 18:23:24 failed at 18:25:41 (「View Details」); Credit Details 「Creative Reel -70」 18:23 / 「Generation failed,
  credits returned +70」 18:24. No upload or processing time measurable (the app logs no S3 upload for these tasks, O-6).
  Related: DRA262612P0190 (photos & videos 12 min 51 s average); TC-061's clips-only task took 13.5 min.
- **TC-064 Fail `--as defect`:** spend-down with six Selfie Shake tasks 18:28–18:30 (253 → 37, each 「AI Transition -36」);
  〈Paper Play〉 ten files, 「Generate ◆70」 at 37 → the 「Christmas Special · PowerDirector Pro」 page with 「NT$1210/Year …
  with 7-day free trial」 and 「Receive 35 credits during free trial」, not My Credits; no task, no charge (log
  `checkCreditRemain:REMAIN_NOT_ENOUGH`, totalRemain=37). R-086 states the credit page and 「沒有免費試用」.
- **TC-066 / TC-136 Pass:** ‹ and system Back on that page → the preview page with the ten files, Language and pill 37
  kept; Recent Task shows no new task.
- **TC-065 Pass:** My Credits from the pill (KF-019); smallest pack 50 (NT$330) on the Play sheet 「Test card, always
  approves」 / 「This is a test order, you will not be charged.」 18:42:41; 「Want to get 1000 Credits, too?」 → Not now;
  My Credits 87, one Back → the preview page, pill 87, ten files kept. Not checked: 「Traditional Chinese」 / 「16:9」 (no
  template offers Aspect Ratio).
- Log pull `logs/R4-f-20261215-184321` with `--end`, sliced: no failure lines (as O-6). `logcat status`: not running.

## Fail, with disposition

| Case | Disposition | What | eBug |
|---|---|---|---|
| TC-055, TC-057, TC-059, TC-062 | defect | Photos & videos task with photos fails, 「View Details」 → 「Need Help?」 | DRA262612P0216 (open, this TR) |
| TC-013 | defect | Black video area ~0.05–0.13 s before the cover at every preview opening | DRA262612P0092 (closed, fixed in 2612111) |
| TC-024 | defect | Add Media panel at 0 picks: counter now shown, no 「Select photos & videos」 line | rest of DRA262612P0083 (closed, fixed in 2612101); reviewer |
| TC-067 | defect | 「Retry」 with no progress for ~16 s during the photo upload | DRA262612P0093 (closed, fixed in 2612111) |
| TC-077, TC-081 | defect | 「Share to」 gained Shorts and Instagram, still no 「IG Reels」 | DRA262612P0097 (closed, fixed in 2612111) |
| TC-080 | defect | Back from Add Text / Edit Music → editor → Recent Task | DRA262612P0098 (open) |
| TC-083 | defect | Attach section added, no result screenshot attached | DRA262612P0099 (closed, fixed in 2612111) |
| TC-086 | defect | AI Magic card still 「Cinematic Reel Creator」 (Launcher tile renamed) | DRA262612P0081 (BuildResolved, CMS) |
| TC-093, TC-096 | question | Reel Creator first-layer, not under Effects (Q-21) | DRA262612P0088 (open, PM) |
| TC-064 | defect | Free + too few credits → Pro page with a 7-day free trial, not My Credits | **ISS-RCO-18 (new draft)**; replaces R2's ISS-RCO-15 |

Blocked (11): TC-058, TC-060, TC-063, TC-084 `defect` (the photos & videos failure, P0216); TC-039 (no template with other
limits), TC-043, TC-052, TC-135, TC-054, TC-053 (no template with Aspect Ratio, or without Language) and TC-071 (no
moderation fixture, by policy) `test-data`.

## RD fixes in 2612101 (the TR's fix list)

| Ticket | Holds? | Rows |
|---|---|---|
| DRA262612P0080 Generate 「An error has occurred」 | Yes for the start: Generate opens a task. The task then fails when photos are picked (P0216). | TC-055, TC-057 |
| DRA262612P0081 「Cinematic Reel Creator」 name | Partly: Launcher tile 「Reel Creator」 yes; AI Magic card no (CMS; data updated 16:15 per the ticket) | TC-001, TC-086 |
| DRA262612P0082 「More」 on a cut description | Yes | TC-018, TC-019 |
| DRA262612P0083 panel and counter at 0 picks | Partly: panel and counter yes; 「Select photos & videos」 line no | TC-024, TC-036, TC-047, TC-050 |
| DRA262612P0086 faded ＋ at the file limit | Yes | TC-048 |
| DRA262612P0091 frame follows the timeline drag | Yes | TC-016 |
| DRA262612P0096 offline card shows Retry and resumes | Yes (no second charge) | TC-070 |
| DRA262612P0095, P0133, P0134, P0422, P0424 | Not reached by this table's rows | — |

## Open questions (`android/question-status.json`)

Every question is settled; none is left open.

| Q | State | Outcome |
|---|---|---|
| Q-1 – Q-5, Q-8 – Q-10, Q-12 – Q-17, Q-19, Q-20, Q-22 – Q-28 | determined | Unchanged; R4's rows agree (Q-15: Back from the preview page clears the picks, O-13). |
| Q-6 | determined | Note extended: the Free Pro page now offers a 7-day free trial; drafted as ISS-RCO-18. |
| Q-7, Q-11, Q-21 | filed | DRA262612P0091 (fixed, TC-016 Pass on 2612101), DRA262612P0089, DRA262612P0088. |
| Q-18 | **determined (R4)** | ◆70 on every photos & videos template whatever the mix (TC-057 / TC-061 / TC-062), charged once, refunded on failure. |
| TC-064 question (no Q-id) | drafted | ISS-RCO-18 (give it a Q-id at the next draft, as R3 noted). |

## eBug drafts (`../../ebugs/2026-12-15-r4/`)

**1 entry: ISS-RCO-18** (TC-064; RD, Functional, S3): 「PDR-A 17.0.0 - [AIAgent] Reel Creator: Too few credits on Free opens
a Pro page with a free trial, not the credit page」. It replaces R2's unfiled PM question ISS-RCO-15 (file one, not both);
R2's ISS-RCO-16 (no templates on Stage) is obsolete. Review page
`20261215_eBug_review_Reel-Creator-Opus-R4_17.0.0.html` (1 card, 14 items not raised, TR261210-0057 prefilled); format
check 0 errors, 0 warnings; `verify_ebug_drafts.py` passes. Dedupe: 221 candidates, 95 open on 17.0.0 read; no match for
ISS-RCO-18; every other Fail is a same-OS ticket (`dedupe.txt`). No existing ticket was commented on.

**For the reviewer:** TC-024's missing 「Select photos & videos」 line is the unfixed rest of the closed P0083, so it is
tracked nowhere unless filed as a new card. TC-013, TC-067, TC-077 / TC-081 and TC-083 are tickets closed as fixed in
17.0.0.2612111, newer than this run's build: recheck them on 2612111.

## Observations (`observations.md`)

O-1 mute icon (as R1–R3); O-2 `launch --lang` fails on the Thai Sony (system language set in Settings); O-3 Golden Year
never plays its example; O-4 broken GIF toast; O-5 Stage card art changed mid-run; O-6 the failure follows the photos
(clips-only works); O-7 failed tasks charged then refunded; O-8 photos & videos card has no minutes line (P0189); O-9 result
page changes (P0097 / P0099 in part); O-10 AI Magic card name (P0081); O-11 tool timing on the Language box; **O-12** the
Free Pro page offers a 7-day trial (ISS-RCO-18); **O-13** Back from the preview page clears the picks (as Q-15); **O-14**
Selfie Shake is billed 「AI Transition -36」, six tasks run at once.

## Coverage page

`coverage-page.ts pdr/reel-creator-opus android --runs 2026-12-15-r4-full` (local `android/coverage.html`): 139 controls
— 75 pressed by a row that ran, 4 blocked, 60 n/a; 58 arrows — 48 walked, 1 blocked, 9 n/a; notes 13 / 127. R3: 57 / 22
/ 60 and 31 / 18 / 9. Tap proof 0 (Android presses are in `actions.jsonl`, which the page does not read; as R1–R3).

## Time, tokens and usage

- `run-log time`: wall 8 h 50 m (09:53 → 18:43 local, counted from `init`), **test time 6 h 21 m**, idle 2 h 29 m in
  three gaps (1 h 38 m before the build was installed, 19 m, 32 m). Per segment above. R4-c and R4-d include 13–14 min
  photos & videos waits and the failed tries; R4-c's first subagent died on an API error and was resumed.
- Tokens (`token-usage.ts --since 01:53Z` on the 8 transcripts naming the run folder, orchestrator included): 1240
  messages, input 2.5 k, cache write 3.64 M, cache read 259.8 M, output 428 k.
- Plan readings (shared account, `usage.jsonl`): weekly 17 % at the start → 39 % at R4-f's start; 5-hour 55 % at R4-f's
  start. The end reading and the token-rate estimate are the orchestrator's (Progress page).

## Knowledge

Parked during R4: I-275 – I-279 (R4-a), I-280 – I-283 (R4-b), I-284, I-285 (R4-c), I-286, I-287 (R4-d), I-288, I-289
(R4-e), I-290, I-291 (R4-f). The inbox is processed by the orchestrator's separate subagent.

## Table changes for the next draft

- TC-064: give the Free → Pro page question a Q-id; name the free trial (ISS-RCO-18's outcome decides the row).
- TC-024 (stock sources, P0085 NAB), TC-025 / TC-029 (template minimum, P0087 NAB), TC-042 (no My Cloud on Android),
  TC-073 (home icon → Launcher), as R2 / R3 noted.
- `recipes/buy-credits-50.steps`: the Play sheet is English on the Sony and the pill sits at 736,70 (I-290).

## Phone state at the end

App on the 〈Paper Play〉 preview page (10/40, pill 87; log totalRemain=87 at 18:43). Tier Free. Stage. Wi-Fi on. **System
language left at en-US,th-TH (Thai second)**: not reset, the user is asked whether to restore Thai first. logcat capture
stopped. Recent Task: Selfie Shake 01–17, Paper Play clips-only (View), failed photos & videos cards. Two Appium servers
(4724, 4725) listed, not touched. Credit packs bought in R4: one 50-credit test pack; no Pro purchase.
