# Reel Creator — Opus5.5 templates (Android) — eBug drafts, round R4, PDR-A 17.0.0 build 2612101

**Source:** pdr-spec-agent-v2 run `library/pdr/reel-creator-opus/android/runs/2026-12-15-r4-full/` — round R4 (fourth full run of the approved v1 table, MUI aside: 112 rows, REQ-040), 2026-12-15 11:30 → 18:43 (UTC+8) on Sony Xperia 10 III (XQ-BT52) / adb HQ61563393, Android 12, build 17.0.0 (2612101, TR261210-0057, fresh install), Stage server, account acda.test7 (Google sign-in; Free; credits 87 at the end). Tally: see `runs/2026-12-15-r4-full/report.md`.

**Status:** drafts only, nothing filed. Filing waits for the reviewer's decisions, the account and the TR (TR261210-0057, build 2612101: confirm before filing).

Rules: spec-agent-v2 `ebugs.md` step 1 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line, an image on every entry, the log excerpt on a failure-related entry, no video). A Fail that is the unfixed rest of an existing same-OS ticket is not drafted: it is listed in `dedupe.txt` and under *Not raised*. Four of those tickets are closed as fixed in 17.0.0.2612111, a build newer than the one tested (2612101): their rows are to be rechecked on 2612111, not refiled. No existing ticket was commented on.

**What is drafted:** 1 entry, ISS-RCO-18 (TC-064): on a Free account with too few credits, 「Generate」 opens the 「PowerDirector Pro」 page, which on 2612101 offers a 7-day free trial; R-086 states the credit page and 「沒有免費試用」. It takes over R2's unfiled ISS-RCO-15 (same row, PM question, no trial then): file one of the two, not both. Every other R4 Fail is an existing same-OS ticket, including the photos & videos generation failure (TC-055, TC-057, TC-059, TC-062), which is DRA262612P0216 (filed today on the same TR).

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD or PM.

---

## 1. ISS-RCO-18 — On a Free account, 「Generate」 with too few credits opens a Pro page offering a 7-day free trial instead of the credit page  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-064 (TC-066, TC-136 on the same page; TC-065 reached the credit page from the pill instead)  ·  **Reproduce:** 2/2  ·  **Verified on:** 17.0.0.2612101

> **QA note — not pasted into eBug.** Sony XQ-BT52, acda.test7 (Mine 「Free」, 「Try Pro 7 days for free」), Stage. Six Selfie Shake tasks brought the pill to 37; 〈Paper Play〉 with four 5-s clips and six photos, 「Generate ◆70」: at 18:37:55 and ~18:40 the full-screen 「Christmas Special · PowerDirector Pro」 page opened (「NT$1210/Year 58% OFF with 7-day free trial」, 「Receive 35 credits during free trial」, 「Continue」), never My Credits; no task, no charge (log totalRemain=37, checkCreditRemain:REMAIN_NOT_ENOUGH). ‹ and system Back return to the preview page with the ten files kept (TC-066, TC-136 Pass). R2 / R3 (Samsung, qaapp.pdra, 2612041) saw the same Pro page with no trial text and drafted it as a PM question (ISS-RCO-15, UX, not filed). With the trial shown, the page now breaks R-086's explicit 「沒有免費試用」 as well as 「不夠 → 跳 Credit 頁購買」, both spec-stated, so this card is Functional to RD. If the reviewer reads the Pro upsell as intended product policy, flip it to PM / UX (Proposal: credit page on every tier) and drop R2's ISS-RCO-15. The trial depends on the account's eligibility (Mine offers it to acda.test7); an account without trial eligibility would see the R2 / R3 page. Pro accounts not checked (buying Pro adds 100 credits and ends the too-few state).

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: Too few credits on Free opens a Pro page with a free trial, not the credit page
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with 37 credits
2. Tap 「Reel Creator」 on the Launcher
3. Tap the 「Paper Play」 card
4. Tap 「Use」
5. Tap four 5-s clips on the Video tab
6. Tap six photos on the Photo tab
7. Tap 「Next」
8. Tap 「Generate」

Result:
With 37 credits and a ◆70 price, Generate opens the PowerDirector Pro page offering a 7-day free trial.
摘要：點數不足時點 Generate，開啟的是含 7 天免費試用的 Pro 訂閱頁，而非點數頁。
{17.0.0_rco18_preview_37_credits.jpg} {17.0.0_rco18_generate_opens_pro_trial.jpg} {17.0.0_rco18_not_enough_log.txt}

Expect Result:
With too few credits Generate opens the credit page (My Credits, Buy More) and offers no free trial.
摘要：點數不足時點 Generate 應開啟點數頁（My Credits、Buy More），且不提供免費試用。
Spec string: 「不夠 → 跳 Credit 頁購買」「沒有免費試用」

Note:
Device: Sony Xperia 10 III (XQ-BT52) / Android 12
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page, no free trial) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261215_eBug_drafts_Reel-Creator-Opus-R4_17.0.0_images/01_ISS-RCO-18/`

---

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-055, TC-057, TC-059, TC-062 (TC-058, TC-060, TC-063, TC-084 Blocked behind them) | Every photos & videos task with photos in it fails: card 「View Details」 → only 「Need Help?」; charged 70 and refunded about 1 min later | Same-OS open ticket DRA262612P0216 (「Memory Quest fails after ten uploads and View Details only offers support」, NewCreated, TR261210-0057, build 2612101): `dedupe.txt`. R4 adds that a clips-only set generates (TC-061, O-6); no comment posted (rule 6). DRA262612P0080 (closed, fixed in 2612101): its fix holds, Generate now opens a task. |
| TC-013 | A black video area for ~0.05–0.13 s before the cover at every template preview opening | Same-OS ticket DRA262612P0092 (closed, fixed in 17.0.0.2612111, newer than the tested 2612101): recheck on 2612111. |
| TC-024 | Add Media panel at 0 picks has the counter but no 「Select photos & videos」 line | The unfixed rest of DRA262612P0083 (closed, fixed in 2612101: the panel and counter now show). The ticket is closed, so this rest is tracked nowhere: **reviewer to decide** whether to file it as a new card. |
| TC-067 | New card shows 「Retry」 with no progress for ~16 s during the photo upload | Same-OS ticket DRA262612P0093 (closed, fixed in 17.0.0.2612111 and verified OK there on 2026-12-14): recheck on 2612111. |
| TC-077, TC-081 | 「Share to」 has Shorts and Instagram now, still no 「IG Reels」 | Same-OS ticket DRA262612P0097 (closed, fixed in 17.0.0.2612111): recheck on 2612111. |
| TC-083 | Send Feedback has an attach section now, but no result screenshot attached | Same-OS ticket DRA262612P0099 (closed, fixed in 17.0.0.2612111): recheck on 2612111. |
| TC-080 | Back from Add Text / Edit Music goes to the editor, then Recent Task | Same-OS open ticket DRA262612P0098 (NewCreated): `dedupe.txt`. |
| TC-086 | AI Magic card still 「Cinematic Reel Creator」 (Launcher tile renamed) | Same-OS ticket DRA262612P0081 (BuildResolved; CMS data updated 2026-12-15 16:15, after R4-a, before TC-086 at 17:12): `dedupe.txt`. |
| TC-093, TC-096 | Reel Creator is a first-layer toolbar button, not under Effects (Q-21) | Same-OS open ticket DRA262612P0088 (PM): `dedupe.txt`. |
| TC-084 | Five timed generations not measurable (the input fails, P0216) | Blocked. Performance of the photos & videos template is already DRA262612P0190 (Memory Quest 12 min 51 s average, Assigned). |
| O-8 | Photos & videos card shows 「Processing…」 with an empty bar and no minutes line for its whole run | Same-OS ticket DRA262612P0189 (Propose Won't Fix): `dedupe.txt`. |
| O-12 | Pro page now offers a 7-day free trial | Part of ISS-RCO-18. |
| O-1 – O-5, O-7, O-9 – O-11, O-13, O-14 | Mute icon, Thai `launch --lang`, Golden Year example, broken GIF toast, Stage card art change, refund timing, result page changes, AI Magic card name, tool timing, Back from the preview page clears the picks, Selfie Shake billed as 「AI Transition」 | Tool notes, rechecks of filed tickets or no spec basis. For the reviewer; O-13 (picks cleared by Back from the preview page) is the Design's behaviour (Q-15, TC-050 / TC-133). |
| R2 ISS-RCO-16 | Stage served no Photos & Videos template (2026-12-09 – 12-10) | Resolved: the templates are back on Stage (REQ-017 closed, R4-a). Do not file. |

## Reconciliation against the report

112 rows: 86 Pass, 15 Fail (13 `defect`, 2 `question`), 11 Blocked (4 defect, 7 test-data); 14 observations. 1 entry; the run counts failed cases and this file defects, so the numbers differ by design.

### Delta

| Change | Cases | Running total |
|---|---|---|
| Start: failed cases | 15 | 15 |
| Drop: same-OS open tickets | TC-055, TC-057, TC-059, TC-062 (P0216), TC-080 (P0098), TC-086 (P0081), TC-093, TC-096 (P0088) | 7 |
| Drop: same-OS tickets fixed in 2612111 (newer than tested) | TC-013 (P0092), TC-067 (P0093), TC-077, TC-081 (P0097), TC-083 (P0099) | 2 |
| Drop: unfixed rest of a closed ticket (reviewer to decide) | TC-024 (P0083) | 1 |
| Entry | TC-064 → ISS-RCO-18 | 1 |

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-013 | Fail | defect | not raised (DRA262612P0092, fixed in 2612111) |
| TC-024 | Fail | defect | not raised (rest of DRA262612P0083, closed; reviewer) |
| TC-055 | Fail | defect | not raised (DRA262612P0216) |
| TC-057 | Fail | defect | not raised (DRA262612P0216) |
| TC-059 | Fail | defect | not raised (DRA262612P0216) |
| TC-062 | Fail | defect | not raised (DRA262612P0216) |
| TC-064 | Fail | defect | ISS-RCO-18 |
| TC-067 | Fail | defect | not raised (DRA262612P0093, fixed in 2612111) |
| TC-077 | Fail | defect | not raised (DRA262612P0097, fixed in 2612111) |
| TC-080 | Fail | defect | not raised (DRA262612P0098) |
| TC-081 | Fail | defect | not raised (DRA262612P0097, fixed in 2612111) |
| TC-083 | Fail | defect | not raised (DRA262612P0099, fixed in 2612111) |
| TC-086 | Fail | defect | not raised (DRA262612P0081) |
| TC-093 | Fail | question | not raised (DRA262612P0088) |
| TC-096 | Fail | question | not raised (DRA262612P0088) |
| O-1 – O-5, O-7, O-9 – O-11, O-13, O-14 | observation | — | not raised |
| O-6 | observation | — | not raised (detail of DRA262612P0216) |
| O-8 | observation | — | not raised (DRA262612P0189) |
| O-12 | observation | — | ISS-RCO-18 |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1 |
| PM | — |

The reviewer may move the one RD entry to PM (as R2's PM question).

### Filing order

ISS-RCO-18 only, and then R2's ISS-RCO-15 is not filed. R2's ISS-RCO-16 is obsolete. Nothing is filed until the review page's decisions come back.
