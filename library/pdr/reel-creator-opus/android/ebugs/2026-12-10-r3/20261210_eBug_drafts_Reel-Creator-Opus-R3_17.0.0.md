# Reel Creator — Opus5.5 templates (Android) — eBug drafts, round R3, PDR-A 17.0.0 build 2612041

**Source:** pdr-spec-agent-v2 run `library/pdr/reel-creator-opus/android/runs/2026-12-10-r3-full/` — round R3 (third full run of the approved v1 table, MUI aside: 112 rows, old-format control run, REQ-018; under REQ-017, every generation row on a photo template), 2026-12-10 11:53 → 14:32 (UTC+8) on Samsung SM-A5560 / adb R5CXA1FBTFJ, Android 17, build 17.0.0 (2612041, adb install from TR261204-0027), Stage server, account qaapp.pdra@gmail.com (Free; credits 56 at the end). Tally: see `runs/2026-12-10-r3-full/report.md`.

**Status:** drafts only, nothing filed. Filing waits for the reviewer's decisions, the account and the TR (TR261204-0027, build 2612041: confirm before filing).

Rules: spec-agent-v2 `ebugs.md` step 1 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line, an image on every entry, the log excerpt on a failure-related entry, no video). Repeats of filed tickets (DRA262612P0080 – P0100) are not drafted again: they are in `dedupe.txt` (open tickets) or ruled NAB (P0084, P0085, P0087). R2's two unfiled drafts (ebugs/2026-12-10-r2: ISS-RCO-15 Free → Pro page, ISS-RCO-16 no Photos & Videos template on Stage) reproduced again in R3 and are not drafted twice: file them from the R2 batch. No existing ticket was commented on.

**What is drafted:** nothing new. The one new Fail of R3, TC-016 (on photo template 「One-Take Shot」 the template preview's timeline drag shows one dimmed still frame until release; drafted first as ISS-RCO-17), is the same-OS open ticket DRA262612P0091 (「Template preview frame does not follow a fast timeline drag」, filed 2026-12-07 from Reel Creator AI Transition R1, NeedCodeReview: RD's fix turns on scrubbing while the timeline is dragged, for all templates): it is in `dedupe.txt` only, and the ID ISS-RCO-17 is not reused. R3 also saw the picture dimmed during the drag (the Design's 「拖曳時間軸」 state draws it undimmed): a note for the P0091 recheck, not a new ticket.

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD or PM.

---

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-016 | Template preview timeline drag shows one dimmed still frame until release (photo template One-Take Shot; drafted first as ISS-RCO-17) | Same-OS ticket DRA262612P0091 (NeedCodeReview, fix for all templates): `dedupe.txt`. Recheck the dimming with its fix. |
| TC-064 (TC-065, TC-066, TC-136 on the same page) | Free account with too few credits gets the 「PowerDirector Pro」 page, not the credit page | Already drafted, not filed: ISS-RCO-15 in ebugs/2026-12-10-r2 (PM, UX). R3-f reproduced it at 14:27 and 14:29 (pill 6, ◆36). |
| O-3 (TC-013, TC-024 – TC-039, TC-043 – TC-056, TC-134, TC-135, TC-061, TC-063, TC-085, TC-087, TC-091, TC-094, TC-097, TC-084 Blocked) | Stage serves no Photos & Videos template, only Cinematic and Transitions | Already drafted, not filed: ISS-RCO-16 in ebugs/2026-12-10-r2. Still so at every R3 segment start (11:53, 11:55, 12:28, 12:39, 12:45, 13:40, 14:25). |
| TC-001, TC-086 | Launcher shortcut and AI Magic card still 「Cinematic Reel Creator」 | Same-OS ticket DRA262612P0081: `dedupe.txt`. |
| TC-018 (TC-019, TC-020, TC-129 Blocked behind it) | No 「More」 on a cut description | Same-OS ticket DRA262612P0082: `dedupe.txt`. |
| TC-070 | Offline card frozen, no Retry, no resume | Same-OS ticket DRA262612P0096: `dedupe.txt`. |
| TC-077, TC-081 | 「Share to」 lacks Shorts, IG Reels, Instagram | Same-OS ticket DRA262612P0097: `dedupe.txt`. |
| TC-080 | Back from Add Text / Edit Music goes to the editor, then Recent Task | Same-OS ticket DRA262612P0098: `dedupe.txt`. |
| TC-083 | Send Feedback attaches no result screenshot | Same-OS ticket DRA262612P0099: `dedupe.txt`. |
| TC-093, TC-096 | Reel Creator is a first-layer toolbar button, not under Effects (Q-21) | Same-OS ticket DRA262612P0088: `dedupe.txt`. |
| TC-042 (Pass) | Step 7 My Cloud not asserted | Ruled: DRA262612P0084 closed NAB (Recents and My Cloud are iOS-only, KP-195). The row's My Cloud step changes at the next draft. |
| O-1 | 「Claim daily credits」 offered again after a pm clear although today's claim was taken; no credit given | Follows local app data; nothing charged or lost. For the reviewer. |
| O-2 | Muted preview stays muted after a swipe while the icon shows unmuted (as R1 / R2 O-1) | Seen again; no spec states the mute carries over. For the reviewer. |
| O-4 | Credit pill 「--」 after an offline launch until relaunch | Known, KP-067; no spec states a refresh. |
| O-5 | A full-screen AI Mini Drama intro at one en-US launch | Another feature's launch promotion; not Reel Creator. |
| O-6, O-7 | Server moderation failures on test photos that generated at other times; refunded | Same-OS ticket DRA262612P0100: `dedupe.txt`; refund correct both times (R-094). |
| O-8 | Editor playhead at 00:04 after an entry round trip that generated a reel | Position only, no edit; no spec states where the playhead returns. For the reviewer. |
| DRA262612P0080 | Photos & Videos Generate 「An error has occurred」 | Not rechecked: no Photos & Videos template on Stage (ISS-RCO-16). Photo templates generated 12 tasks in R3 (2 moderation failures, refunded). |

## Reconciliation against the report

112 rows: 55 Pass, 12 Fail (9 `defect`, 3 `question`), 45 Blocked (44 defect, 1 test-data); 8 observations. 0 entries; the run counts failed cases and this file defects, so the numbers differ by design.

### Delta

| Change | Cases | Running total |
|---|---|---|
| Start: failed cases | 12 | 12 |
| Drop: same-OS open tickets | TC-001, TC-086 (P0081), TC-018 (P0082), TC-093, TC-096 (P0088), TC-016 (P0091) | 6 |
| Drop: same-OS open tickets filed on this build | TC-070 (P0096), TC-077, TC-081 (P0097), TC-080 (P0098), TC-083 (P0099) | 1 |
| Drop: drafted in R2, not filed | TC-064 (ISS-RCO-15) | 0 |

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-001 | Fail | defect | not raised (DRA262612P0081) |
| TC-016 | Fail | defect | not raised (DRA262612P0091) |
| TC-018 | Fail | defect | not raised (DRA262612P0082) |
| TC-064 | Fail | question | not raised (R2 draft ISS-RCO-15) |
| TC-070 | Fail | defect | not raised (DRA262612P0096) |
| TC-077 | Fail | defect | not raised (DRA262612P0097) |
| TC-080 | Fail | defect | not raised (DRA262612P0098) |
| TC-081 | Fail | defect | not raised (DRA262612P0097) |
| TC-083 | Fail | defect | not raised (DRA262612P0099) |
| TC-086 | Fail | defect | not raised (DRA262612P0081) |
| TC-093 | Fail | question | not raised (DRA262612P0088) |
| TC-096 | Fail | question | not raised (DRA262612P0088) |
| O-1 | observation | — | not raised |
| O-2 | observation | — | not raised |
| O-3 | observation | to file | not raised (R2 draft ISS-RCO-16) |
| O-4 | observation | — | not raised |
| O-5 | observation | — | not raised |
| O-6 | observation | — | not raised (DRA262612P0100) |
| O-7 | observation | — | not raised (DRA262612P0100) |
| O-8 | observation | — | not raised |

### Owner split

| Owner | Entries |
|---|---|
| RD | 0 |
| PM | 0 |

### Filing order

Nothing new to file from R3. R2's **ISS-RCO-16** and **ISS-RCO-15** (ebugs/2026-12-10-r2) are still to file, R3 reproduced both. Nothing is filed until the review page's decisions come back.
