# Reel Creator — Opus5.5 templates (Android) — round R2 (second full run, MUI aside) — report

Table: approved v1 (`../../cases.csv`), phase `R2` of `drafts/20261204-153133/phases.json` (112 rows, six segments as
R1). Plan `../RUN-PLAN-20261209-R2.md` (REQ-016; from R2-c on under REQ-017). Samsung SM-A5560 R5CXA1FBTFJ, build
17.0.0 (2612041, TR261204-0027), Stage, account qaapp.pdra@gmail.com (**Free** throughout; Pro never bought).
2026-12-09 17:25 → 2026-12-10 11:10 (UTC+8), held 13 h 23 m overnight for the user (no Photos & Videos templates).
Run under the 2026-12-09 batching rules (about three AI calls per case). Nothing filed.

## Summary

- **Tally: 68 Pass, 15 Fail (10 defect, 5 question), 29 Blocked (27 defect, 2 test-data), 0 Not run.** R1: 52 Pass,
  18 Fail, 42 Blocked.
- **Generation works on photo templates** (R1's DRA262612P0080 blocked every generation): 15 tasks in R2 (One-Take Shot
  01, Snap & Sway 01, Selfie Shake 01 – 10 and reruns), every one run to the end; 2 server moderation failures (O-10,
  O-11), both refunded correctly. So R2 reached Recent Task, the completion notices, the result page and Send Feedback
  for the first time.
- **Stage lost every Photos & Videos template on 2026-12-09 18:48** (O-3): Reel Creator Home lists only Cinematic and
  Transitions, rechecked at every segment start up to 2026-12-10 11:00. Under REQ-017 the rows that need those
  templates are Blocked `--as defect` (21 rows), the shared-journey rows ran on photo templates, and O-3 is drafted as an
  eBug (ISS-RCO-16).
- New on the result page (R2-d): Share to targets, Back from Add Text / Edit Music, no screenshot in Send Feedback, no
  Retry offline. All four were **already filed on this build** (DRA262612P0096 – P0099), so they are not drafted again.
- New in R2-f: a Free account with too few credits gets the 「PowerDirector Pro」 page, not the credit page (TC-064,
  drafted to PM as ISS-RCO-15).

| Segment | Rows | Pass | Fail | Blocked | Wall (local) | Round trips per case (run-calls) |
|---|---|---|---|---|---|---|
| R2-a first entry, Demo, Home, template preview | 28 | 23 | 2 | 3 | 12-09 17:26–18:08 | 3.1 (81 / 26) |
| R2-b Add Media | 21 | 16 | 4 | 1 | 12-09 18:13–18:44 | 5.3 (106 / 20) |
| R2-c preview page (REQ-017) | 17 | 1 | 0 | 16 | 12-10 09:00–09:14 (+ 12-09 18:47–19:27 hold) | 3.2 per row (55 / 17) |
| R2-d Generate, Recent Task, notices, result | 28 | 19 | 5 | 4 | 09:17–10:15 | 7.5 (165 / 22) |
| R2-e entry points | 13 | 6 | 3 | 4 | 10:17–10:58 | 9.2 (92 / 10) |
| R2-f performance, too few credits, purchase | 5 | 3 | 1 | 1 | 11:00–11:08 | 5.2 (26 / 5) |

## R2-f (last segment)

- TC-084 Blocked `--as defect`: no Photos & Videos template (O-3, recheck 11:00); the five timed generations need one
  (00:20 of video for the KP-139 upload limit). Photo-template tasks took 3–4 min from Generate to 「View」 (reference only).
- TC-064 Fail `--as question`: Free, pill 16, Selfie Shake 「Generate ◆36」 → 「PowerDirector Pro」 subscription page
  ($1190/Year, $240/Month, Continue; no free-trial text), not My Credits. No task, no charge (totalRemain=16).
- TC-066 / TC-136 Pass on that page: ‹ and system Back → the preview page, 4/4 photos kept, no new task.
- TC-065 Pass: My Credits opened from the pill (Free never reaches it from Generate); 50-credit pack bought on the Play
  test sheet (「測試卡片，一律核准」) 11:07; the app stays on My Credits 「66」, one Back → preview page with pill 66 and
  the photos kept. Not checked: an automatic return from a Generate-opened credit page; 「Traditional Chinese」 / 「16:9」
  (photo templates have no settings card).

## Fail, with disposition

| Case | Disposition | What | eBug |
|---|---|---|---|
| TC-001, TC-086 | defect | Shortcut and AI Magic card still 「Cinematic Reel Creator」 | DRA262612P0081 (open) |
| TC-018 | defect | Cut description has no 「More」 | DRA262612P0082 (open) |
| TC-024 | defect | No panel at 0 picks; album dropdown, stock sources | P0083 (open); P0084 / P0085 ruled NAB |
| TC-042 | defect | No My Cloud | P0084 ruled NAB (iOS-only) |
| TC-025, TC-029 | question | 10-file minimum (Q-19) | P0087 ruled NAB, spec changed |
| TC-077, TC-081 | defect | Share to = YouTube, TikTok, Facebook, More | DRA262612P0097 (open) |
| TC-080 | defect | Back from Add Text / Edit Music → editor → Recent Task | DRA262612P0098 (open) |
| TC-083 | defect | Send Feedback has no Attach Screenshots | DRA262612P0099 (open) |
| TC-070 | defect | Offline: no Retry, polling stops | DRA262612P0096 (open) |
| TC-093, TC-096 | question | Reel Creator first-layer, not under Effects (Q-21) | DRA262612P0088 (open) |
| TC-064 | question | Free + too few credits → Pro page | **ISS-RCO-15** (draft, PM) |

Blocked: 21 rows behind O-3 (TC-043 – TC-056, TC-134, TC-135, TC-061, TC-063, TC-085, TC-087, TC-091, TC-094, TC-097,
TC-084), 3 upstream of TC-018 (TC-019, TC-020, TC-129), TC-039 test-data (no template with other limits), TC-071 test-data
by policy (no moderation fixture).

## Open questions (`android/question-status.json`)

Every question is settled; only Q-18 stays open, as not reached.

| Q | State | Outcome |
|---|---|---|
| Q-1 – Q-5, Q-7 – Q-9, Q-12 – Q-17, Q-20, Q-22, Q-24 – Q-28 | determined | Unchanged since R1 / the 2026-12-07 recheck. |
| Q-10, Q-11, Q-19, Q-21 | filed | R1 batch (Q-19's P0087 and Q-10's P0084 / P0085 since ruled NAB: change the rows at the next draft, I-147). |
| Q-6 | **determined (R2)** | Back on Recent Task after Generate → preview page (TC-137); home icon → Launcher Home, not the Reel Creator Home (TC-073: row change); credit page ‹ / Back → preview page with media kept, reached on Free only through the Pro page (TC-066, TC-136); Free → Pro filed as ISS-RCO-15. |
| Q-23 | **determined (R2)** | The notice comes when the server finishes, before the download (TC-074, TC-076). |
| Q-18 | not reached | No Photos & Videos template to charge ◆70 (O-3). Photo templates charge the shown price once (TC-057). |
| new (TC-064) | filed | ISS-RCO-15 to PM (no Q-id in the table yet; add one at the next draft). |

## eBug drafts (`../../ebugs/2026-12-10-r2/`)

2 entries, review page `20261210_eBug_review_Reel-Creator-Opus-R2_17.0.0.html` (2 cards, TR261204-0027 prefilled);
format check 0 errors, `verify_ebug_drafts.py` all pass, red boxes on all 4 frames.

1. **ISS-RCO-15** `[AIAgent][UX]` PM, S3 — Free account with too few credits gets the Pro page, not the credit page (TC-064).
2. **ISS-RCO-16** `[AIAgent]` RD (or the CMS owner), S2 — Stage Home lists no Photos & Videos template (O-3; blocks 21 rows
   and the P0080 recheck).

Dedupe (read only, 165 candidates, 52 open on 17.0.0): the four R2-d result-page defects (first drafted as ISS-RCO-11 –
14) match open same-OS tickets P0096 – P0099 and were removed; O-4 matches P0093, O-10 / O-11 P0100; R1's repeats are
P0081 – P0083, P0088 (open) and P0084, P0085, P0087 (closed NAB; comments read: rulings, so not raised). All in
`dedupe.txt`. No existing ticket was commented on.

## Observations (`observations.md`)

O-1, O-2 as R1; O-3 to file (ISS-RCO-16); O-4 (P0093); O-5 photo templates have no settings card (expected); O-6 saved
reel in 「Video Enhance」 (KP-099); O-7 Back on the share notice goes on with the share; O-8 My Artwork 「Processing...」
(KP-103); O-9 push-opened result waits ~85 s for its download; O-10, O-11 moderation failures on photos that pass at
other times (P0100). R2-f added none.

## Time, AI usage, round trips — compared with R1 and the R1-b tests

**Time** (`run-log.ts time`): wall 17 h 46 m including one idle gap of 13 h 23 m (the overnight hold for O-3); **test
time 4 h 22 m** for 112 rows: R2-a 43 m, R2-b 36 m, R2-c 1 h 06 m (about 40 min of it the 12-09 CMS wait and diagnosis),
R2-d 1 h 01 m, R2-e 43 m, R2-f 10 m (+ this wrap-up). R1: 2 h 38 m for 112 rows, but R1 made no generation (42 rows
Blocked behind P0080); R2 made 15 generations of 3–5 min each and walked the result page. Same 21 Add Media rows (the
R1-b segment): R2-b 31 min of segment wall (36 m test time) against 39 min in the scripted R1-b test and 58 min in the
no-scripts one.

**AI usage, tokens** (`tokens.jsonl`, deduplicated by message; the pages server had stamped R2 only up to early R2-e
when this was written, so R2-e's end, R2-f and the wrap-up are missing):

| Run | Messages | Cache read | Output | Rows |
|---|---|---|---|---|
| R2 (to early R2-e) | 621 | 111.9 M | 354 k | 112 |
| R1 full | 1135 | 229.0 M | 476 k | 112 |
| R1-b test, scripts | 518 | 98.8 M | 237 k | 21 |
| R1-b test, no scripts | — (no tokens.jsonl) | — | — | 21 |

Per segment (R2): R2-a 117 msgs / 20.0 M, R2-b 125 / 24.5 M, R2-c 60 (hold diagnosis) + 70 / 18.8 M, R2-d 188 / 39.9 M,
R2-e ≥ 61 / 8.6 M. For the same 21 Add Media rows, R2-b used 125 messages and 24.5 M cache read against 518 and 98.8 M
in the scripted R1-b test: about a quarter.

**Plan usage** (`runs/usage.jsonl`, the orchestrator's readings at each boundary, 6.25× Team seat, shared account):
R2 start 5-hour 43 % / weekly 38 % → R2-a end 53 / 39 → R2-b end 64 / 41 → (reset overnight) R2-c start 3 / 42 → R2-c
end 8 / 43 → R2-d end 18 / 45 → R2-e end 25 / 46. R2-a – R2-e took about 8 points of the weekly limit; R2-d, the
generation segment, the most (5-hour +10). R1: weekly 86 % → 90 % at R1-f's start (+4 over five segments, with no
generation). R1-b tests: scripts 5-hour 34 → 42 %, by hand with every run function 4 → 12 %, raw commands 20 → 34 %.

**Round trips** (`run-calls.ts`, each segment's own transcript and window):

| Segment | Round trips | Cases with calls | Per case |
|---|---|---|---|
| R2-a | 81 | 26 | 3.1 |
| R2-b | 106 | 20 | 5.3 |
| R2-c | 55 | 17 rows (3 with phone steps) | 3.2 per row |
| R2-d | 165 | 22 | 7.5 |
| R2-e | 92 | 10 | 9.2 |
| R2-f | 26 | 5 | 5.2 |
| **R2 total** | **525** | 112 rows (86 cases with calls) | **4.7 per row, 6.1 per case** |

R2-f's three lines: 26 round trips 02:59–03:08Z, 5 cases (5.2 per case) · by kind: other 18 · phone 2 · record+phone 5 ·
image 1 · waste: many-node 2; about 0 calls could have been merged; fixed waits 0 s · over 4: TC-098 17 (this segment's
rule reading, charged to R2-e's last case), TC-064 6.

R1: 1074 round trips over 75 cases with calls, **14.3 per case**, wall 2 h 38 m. R1-b tests: 7.7 (scripts) and 2.5 (no
scripts) per case. R2 is about 40 % of R1 per case (6.1 against 14.3). The default `run-calls.ts` count over the whole
run window, which also counts the orchestrator, the overnight hold diagnosis and other sessions naming the folder, is
1473 round trips over 85 cases (17.3): it is not comparable with the segment figures.

**Where the batching rules held, and where they did not:**
- **Held** where the path was known and nothing waited long: R2-a (3.1) and R2-c (3.2), and R2-f's device work (one
  call per case: record the last case and run the next in one `do`; 0 s of fixed waits; one `look` per case). Recipes
  (`buy-credits-50`, `open-recent-task`, `exit-rc-to-caller`), `waitfor` and `look` replaced hand-driving.
- **Not held** in three places, for reasons the rules do not remove:
  1. **Generation waits longer than the tool limit.** A Reel Creator task takes 3–5 min; a foreground call is cut at
     2–3 min, so a wait became several calls (polling, until-loops) until `tools/watch-card.sh` ran as one background
     call (R2-e fix). R2-d TC-057 24 calls, R2-e TC-095 22, TC-098 11, TC-092 7.
  2. **First walks of unknown screens.** The result page's exits, share targets, feedback form, the editor's Back paths
     and the offline watch had never been reached (R1 never generated): each next step needed a look first (R2-d TC-080
     13, TC-081 10, TC-139 10, TC-070 13). Splitting after a purchase or a credit-spending step, which the rules require,
     added calls too (R2-c TC-055 22: the first purchase by hand, then a recipe).
  3. **Per-segment reading.** Each segment subagent reads the rules, profile, knowledge, plan and checkpoints before its
     first device call: 14–17 calls per segment (R2-e 14, R2-f 17), charged by `run-calls` to the previous case. Over six
     segments that is roughly 90 of the 525.
  Helper bugs found by each audit were fixed before the next segment (watch-card false banner, `--on` guards, pick-dur
  counter, credit recipe double Back), so the same waste did not repeat.

**Coverage page** (`coverage-page.ts pdr/reel-creator-opus android --runs 2026-12-09-r2-full`, local
`android/coverage.html`): 139 controls — 69 pressed by a row that ran, 10 blocked, 60 n/a; 58 arrows — 40 walked, 9
blocked, 9 n/a; notes 13 / 127. Tap proof 0: Android records presses in `actions.jsonl`, which the page does not read
(same tool gap as R1).

## Knowledge

Parked in R2-f's wrap-up: I-147 (the NAB rulings on P0084 / P0085 / P0087 and the result-page tickets already filed),
I-148 (Free + too few credits → Pro page; My Credits from the pill; Back after a purchase). Earlier segments parked
I-117..I-120, I-127..I-136, I-144, I-145. The inbox is processed by the orchestrator's separate subagent.

## Phone state at the end

Reel Creator preview page of 「Selfie Shake」 with four photos, pill 66 (totalRemain=66 11:08). Tier Free (Mine 「Free /
Claim offer」). App language: `locale reset` at the end (phone zh-Hant-TW); Wi-Fi on; Stage yellow bar. logcat capture pid 23238
still running (logs/.live). No debug toggle. Last log pull `logs/R2-f-20261210-110828`. Credit packs bought in R2: nine
50-credit test packs (R2-c 1, R2-d 5, R2-e 2, R2-f 1), all on the Play test sheet; no Pro purchase.
