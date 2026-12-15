# Reel Creator — AI Transition templates (Android) — round R2 (second full run, MUI aside) — report

Table: approved v1 (`android/cases.csv`, 135 rows), phase `R2` of `drafts/20261204-153133/phases.json` (108 rows in four
segments R2-a … R2-d, as R1). Build 17.0.0 (2612101), TR261210-0057, installed over 2612041 with the data kept
(release-signed, so timings count). Samsung A55 SM-A5560 (adb R5CXA1FBTFJ), Android 17, Stage server (STAGE badge at
every segment start), account PDRA (qaapp.pdra@gmail.com): Pro for R2-a – R2-c, Free in R2-d (the Pro test subscription
lapsed; R2-d's rows need no tier). 2026-12-11 11:27 → 14:49. Full run asked by the user (REQ-008). Nothing filed.

## Tally (108 rows of phase R2)

| Result | Rows | Disposition |
|---|---|---|
| Pass | 78 | |
| Fail | 24 | 16 defect, 8 question (TC-034, TC-038, TC-043, TC-045, TC-047, TC-081, TC-089, TC-092) |
| Blocked | 6 | test-data: TC-048, TC-131, TC-053, TC-055, TC-057 (no template with Aspect Ratio on Stage), TC-066 (no moderation fixture, up front) |
| Not run | 0 | |

Per segment (Pass / Fail / Blocked): R2-a 26 / 3 / 0 · R2-b 20 / 9 / 2 · R2-c 23 / 8 / 4 · R2-d 9 / 4 / 0.
R1 on 2612041: 69 / 29 / 10.

**Gate (TC-052): passed.** The 「Photos & Videos」 template Memory Quest (CreativeReel ◆70) generates on 2612101:
1080 × 1920, 60.0 s, captions in the chosen language. R1's 「An error has occurred」 (DRA262612P0080) is gone, so the
Language rows (TC-054) ran; only the Aspect Ratio rows stay Blocked (no template offers it, CMS data).

## Fixed on 2612101 (R1 findings)

| Ticket | R1 finding | R2 row(s) |
|---|---|---|
| DRA262612P0080 | 「Photos & Videos」 Generate shows 「An error has occurred」 | TC-052, TC-054 Pass |
| DRA262612P0082 | Long description cut with 「…」, no 「More」 | TC-019 – TC-021, TC-125 Pass |
| DRA262612P0086 | ＋ cell removed at the maximum | TC-044 Pass (faded ＋ and 「Up to N photos」 toast) |
| DRA262612P0091 | Fast timeline drag holds one frame | TC-017 Pass |
| DRA262612P0095 | Leaving Recent Task stops the upload | TC-063 Pass (on a 「Photos & Videos」 task) |
| DRA262612P0096 | Offline card never shows 「Retry」 | TC-065 Pass |
| DRA262611P0422 | No 「Shorts」 in 「Share to」 | 「Shorts」 shown on Memory Quest (TC-072) and Travel Recap (TC-084) results |
| DRA262612P0092 | Black page before the cover | smaller: ~0.06 s (was 0.2 – 0.3 s), still present (TC-013) |
| DRA262612P0094 | Countdown stood still on Micro Cinema | not seen on Transitions cards (Travel Recap bar moved, 0 → 41 in 3 min); 「Photos & Videos」 cards show none at all (ISS-RCAT2-02) |

All of these read 「TRCreated · fixed in 2612101」 in eCL except P0092 / P0094. **DRA262612P0083** is also 「fixed in 2612101」
but still reproduces (no panel or Next at 0 picks, TC-027, TC-033): for the TR's verification, not a new card.

## Fail, with disposition

| Case | Disposition | What |
|---|---|---|
| TC-001, TC-082 | defect | Launcher tile and AI Creation card still 「Cinematic Reel Creator」, no NEW (DRA262612P0081, P0118) |
| TC-013 | defect | Only each Home row's first card plays; others stay on their cover (DRA262612P0137); ~0.06 s black page (P0092) |
| TC-018 | defect | Volume icon and sound disagree after a swipe; first tap after a swipe does nothing (new: ISS-RCAT2-01) |
| TC-027, TC-033 | defect | No panel / Next at 0 picks (DRA262612P0083, still seen) |
| TC-028, TC-029, TC-033 | defect | Panel 「N clips selected」, no (n/max) (DRA262612P0090) |
| TC-056 | defect | 「Retry」 flash before 「Processing…」 (DRA262612P0093; also on TC-084) |
| TC-062 | defect | 「Photos & Videos」 card: no 「N minutes left」, bar 0 for 12 min (new: ISS-RCAT2-02) |
| TC-072, TC-076 | defect | 「Share to」 lacks IG Reels / Instagram (DRA262612P0097); Shorts now present |
| TC-075 | defect | Back from Add Text / Edit Music goes to Recent Task (DRA262612P0098) |
| TC-079 | defect | Send Feedback attaches no screenshot (DRA262612P0099) |
| TC-080 | defect | 「Photos & Videos」 reels average 12:51 over five runs, limit 5 min (KP-140) (new: ISS-RCAT2-03) |
| TC-084 | defect | First generation from the AI Magic card: 「Try Different Content」 (Error null), refunded +90; retry generated (DRA262612P0100) |
| TC-034 | question | No 「Unsupported File Format」 mask (Q-11, DRA262612P0089) |
| TC-038, TC-045 | question | No settings card on photo templates (Q-16 determined) |
| TC-043 | question | Last photo can be deleted (Q-14 determined) |
| TC-047 | question | Language names in their own wording (Q-17 determined) |
| TC-081 | question | 「Photos & Videos」 label names no count (Q-3 determined; 10-file minimum Q-19 / P0087 NAB) |
| TC-089, TC-092 | question | Reel Creator first-layer on Photo / PIP Photo toolbars, not under Effects (Q-21, DRA262612P0088) |

## Open questions (`android/question-status.json`)

23 questions: 18 determined, 5 filed, 0 open; nothing new this run, no state changed.

- Filed: Q-7 (DRA262612P0091, now 「fixed in 2612101」: TC-017 passes), Q-10 (DRA262612P0084 / P0085, NAB), Q-11
  (DRA262612P0089), Q-19 (DRA262612P0087, NAB), Q-21 (DRA262612P0088): R2 saw the same behaviour for each.
- Determined: Q-1 – Q-6, Q-8, Q-9, Q-12 – Q-18, Q-20, Q-22, Q-23; R2 agrees with every note (Q-3 also answers TC-081).
- Not reached: none.

## eBug drafts

`android/ebugs/2026-12-11-r2/20261211_eBug_drafts_Reel-Creator-AI-Transition-R2_17.0.0.md`, review page
`20261211_eBug_review_Reel-Creator-AI-Transition-R2_17.0.0.html` (built by `ebug-review.ts`; format check 0 errors, 0
warnings; verify pass; red boxes on 6 frames). TRCode box TR261210-0057, build 2612101. Sixteen failed rows match open
same-OS tickets and are kept only in `dedupe.txt`. Nothing filed.

| ISS | Owner | Class / Sev | Short |
|---|---|---|---|
| ISS-RCAT2-01 | RD | Functional S3 | Template preview volume icon and sound disagree after swiping templates (TC-018) |
| ISS-RCAT2-02 | RD | Functional S3 | 「Photos & Videos」 task card shows no time left and an empty bar for 12 min (TC-062; related P0094) |
| ISS-RCAT2-03 | RD | Functional S3 | 「Photos & Videos」 reel takes 12 min 51 s on average, over the 5 min limit (TC-080; team rule KP-140) |
| ISS-RCAT2-04 | RD | UI S3 | Editor time reads past the project end (00:07/00:05) after a Reel Creator reel (O-6; may be held) |

## Observations (`observations.md`)

O-1 / O-4 Stage CMS rows change between launches (only Cinematic + Transitions at first, the full Home after a
relaunch); O-2 only each row's first card plays (P0137); O-3 volume icon vs sound (ISS-RCAT2-01); O-5 「Photos & Videos」
generates, no countdown, task named without a number (contradicts KP-125, KP-189); O-6 editor time past the end after a
generation from an editor entry (ISS-RCAT2-04); O-7 Pro test subscription lapsed, paywall at launch (environment).

## Credits and generations

Bought on Google Play test sheets (REQ-003): Credit Pack 50 and 500 (R2-c), Credit Pack 200 (R2-d). Every charge once
in Mine › Credits › Details; the one failure (TC-084, Travel Recap 01, Error null) refunded +90 within 3 min; no double
charge. Generations: Memory Quest ×5 (◆70, 11:10 – 13:48), Micro Cinema ×1 (◆48, ~4 min), Travel Recap ×5 (◆90; one
refused and refunded, four finished in 3:45 – 4:20). Balance 107 at the start (after R2-a's re-sign-in) → 102 at the end.

## Time, tokens, coverage

- Test time 3 h 22 m (wall 11:27 → 14:49, no idle gap): R2-a 32 m, R2-b 22 m, R2-c 1 h 37 m, R2-d 50 m (`run-log.ts time`).
- Tokens (this run's sessions, `token-usage.ts --since` the run start, at the wrap-up): about 228 M processed, 226.5 M of
  them cache read, 307 k output; `tokens.jsonl` keeps the per-message record.
- Usage (`runs/usage.jsonl`, seat 6.25): weekly 80 % → 86 % by R2-d's start; 5-hour window 19 % → 32 % (R2-a/b), then
  18 % after its reset. The orchestrator logs the end reading.
- Coverage page (`coverage-page.ts … --runs 2026-12-11-r2-full`, `android/coverage.html`): controls 70 pressed (by row) /
  65 n/a / 4 blocked; arrows 51 walked / 6 n/a / 1 blocked. No tap log on Android (actions.jsonl only), so no tap proofs.
- `blocked-reasons.json` written (6 rows). Knowledge parked: I-186 – I-194 (inbox to be processed at the wrap-up).
- New recipes: `recipes/memory-quest-ten.steps` (R2-c), `recipes/cover-story-controls.steps` (R2-d).

## Phone state at the end

A55 R5CXA1FBTFJ, build 2612101, Stage, PDRA on Free (Pro test subscription lapsed), 102 credits, app on the Launcher
Home in en-US (per-app language; system locale zh-Hant-TW unchanged), Wi-Fi on, notifications and media permissions
granted. Recent Task holds Memory Quest ×5, Micro Cinema 01 and Travel Recap 01 – 05; Project tab holds Project 12-11
(Full Edit) and Project 12-11(1) (main photo + overlay photo, made for the editor rows). Live logcat capture stopped
(`pull-logs R2-d --end`; `logcat status`: not running). The A53 R5CTB22S05Y was not touched.
