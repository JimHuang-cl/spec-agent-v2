# Reel Creator — Opus5.5 templates (Android) — eBug drafts, round R2, PDR-A 17.0.0 build 2612041

**Source:** pdr-spec-agent-v2 run `library/pdr/reel-creator-opus/android/runs/2026-12-09-r2-full/` — round R2 (second full run of the approved v1 table, MUI aside: 112 rows, REQ-016; from R2-c on under REQ-017, every generation row on a photo template), 2026-12-09 17:25 → 2026-12-10 11:08 (UTC+8) on Samsung SM-A5560 / adb R5CXA1FBTFJ, Android 17, build 17.0.0 (2612041, adb install from TR261204-0027), Stage server, account qaapp.pdra@gmail.com (Free; credits 66 at the end). Tally: see `runs/2026-12-09-r2-full/report.md`.

**Status:** drafts only, nothing filed. Filing waits for the reviewer's decisions, the account and the TR (TR261204-0027, build 2612041: confirm before filing).

Rules: spec-agent-v2 `ebugs.md` step 1 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line, an image on every entry, the log excerpt on a failure-related entry, no video). Entries to file come first; the ISS-ID, not the number, identifies an entry. Repeats of R1's filed tickets (DRA262612P0080 – P0089) are not drafted again: they are in `dedupe.txt` (open tickets) or ruled NAB (P0084, P0085, P0087); no existing ticket was commented on.

**What is drafted:** 2 entries: one question for PM (ISS-RCO-15, the Free tier's Generate with too few credits) and the to-file observation O-3 (ISS-RCO-16: Stage serves no Photos & Videos template since 2026-12-09 18:48, which blocked 21 rows of this run). The four result-page defects R2-d found (drafted first as ISS-RCO-11 – 14) are already filed on this build as DRA262612P0096 – P0099 (same OS, open): they are in `dedupe.txt` only, and their IDs are not reused.

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD or PM.

---

## 1. ISS-RCO-15 — On a Free account, 「Generate」 with too few credits opens the 「PowerDirector Pro」 page instead of the credit page  ·  Class: UX  ·  Severity: S3  ·  Owner: PM

**Report step:** TC-064 (TC-065, TC-066, TC-136 run on the same page)  ·  **Reproduce:** 4/4  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** New question, no Q-id in the table (R-086). Free account (Mine 「Free / Claim offer」), pill 16, photo template 「Selfie Shake」 「Generate ◆36」: each of four taps in R2-f (11:03 – 11:07) opened the full-screen 「PowerDirector Pro」 subscription page ($1190/Year, $240/Month, Continue; no free-trial text), never My Credits; also on 2026-12-07 (Travel Recap ◆90 at 77, I-067) and in R2-c (◆48 at 3). No task, no charge (totalRemain=16 throughout). ‹ and system Back on it return to the preview page with the photos kept (TC-066, TC-136 Pass on that page). The spec names no tier exception: the Design's 「不夠 → 跳 Credit 頁購買」 and 「沒有免費試用」 for everyone. Pro accounts were not checked (buying Pro adds 100 credits and ends the too-few state). Filed to PM as a UX decision (overlay rule 5): the Pro upsell may be intended product policy for Free users; if PM rules it so, R-086 / TC-064 change at the next draft.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][UX] Reel Creator: Free account with too few credits gets the Pro page, not the credit page
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with 16 credits
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Tap the 「Selfie Shake」 card
4. Tap 「Use」
5. Tap four photos
6. Tap 「Next」
7. Tap 「Generate」

Result:
With 16 credits and a ◆36 price, Generate on a Free account opens the 「PowerDirector Pro」 subscription page.
摘要：Free 帳號點數不足時點 Generate，開啟的是 PowerDirector Pro 訂閱頁而非點數頁。
{17.0.0_rco15_preview_16_credits.jpg} {17.0.0_rco15_generate_opens_pro_page.jpg}

Expect Result:
Proposal: with too few credits Generate opens the credit page (My Credits, Buy More) on every tier (PM to confirm).
摘要：建議：點數不足時各方案都開啟點數頁（My Credits、Buy More）（請 PM 確認）。
Spec string: 「不夠 → 跳 Credit 頁購買」「沒有免費試用」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page, no free trial) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-R2_17.0.0_images/01_ISS-RCO-15/`

---

## 2. ISS-RCO-16 — Stage serves no Photos & Videos template: the Reel Creator Home lists only Cinematic and Transitions  ·  Class: Functional  ·  Severity: S2  ·  Owner: RD

**Report step:** O-3 (blocks TC-043 – TC-056, TC-134, TC-135, TC-061, TC-063, TC-085, TC-087, TC-091, TC-094, TC-097, TC-084)  ·  **Reproduce:** 8/8  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** Up to 2026-12-09 18:44 (R2-b) the Stage Home showed Trending, Year-End Recap, Cinematic, Transitions, Daily and Sport with 20 Photos & Videos templates (Paper Play, Color Rush …; Q-4). From 18:48 only 「Cinematic」 and 「Transitions」 (photo templates, first card 「One-Take Shot」), from the Launcher and from AI Magic, on every relaunch: 6 relaunches 18:49 – 18:56, ten 18:57 – 19:26 (tools/wait-cms.sh), and rechecks 2026-12-10 08:50, 09:00, 09:28, 10:17 and 11:00. Stage (yellow bar, testserver.config present), en-US, build 2612041, nothing changed on the phone in between. The log says nothing about the template list (only the usual checkFeatureCredit JsonSyntaxException, KP-067), so no log is attached. Likely the Stage CMS (whoever owns it: the reviewer may move the owner); Production not checked. Impact: 21 rows of R2 Blocked, and DRA262612P0080 (Photos & Videos Generate error) cannot be rechecked. User asked to file it (2026-12-10, REQ-017).

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent] Reel Creator: Stage Home lists no Photos & Videos template, only Cinematic and Transitions
```

**Description:**

```
Repro Steps:
1. Launch the APP on the Stage server
2. Tap 「Cinematic Reel Creator」 on the Launcher
3. Scroll the Reel Creator Home to the end
4. Check the theme rows

Result:
Since 2026-12-09 18:48 the Home shows only 「Cinematic」 and 「Transitions」; no Photos & Videos template is offered.
摘要：12/09 18:48 起首頁只剩 Cinematic 與 Transitions，無影音模板。
{17.0.0_rco16_home_no_photos_videos_1209.jpg} {17.0.0_rco16_home_no_photos_videos_1210.jpg}

Expect Result:
The Home lists the CMS themes with their Photos & Videos templates (Trending, Year-End Recap, Daily, Sport) as before.
摘要：首頁應列出 CMS 主題與 Photos & Videos 模板（如 Trending）。
Spec string: 「主題名稱、排序、template 由 CMS 設定」

Note:
Device: Samsung SM-A5560 / Android 17
Spec Link: Reel Creator Design spec, Main Flow board (Home: one row per theme, themes and templates set in the CMS) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-R2_17.0.0_images/02_ISS-RCO-16/`

---

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-077, TC-081 | 「Share to」 lacks Shorts, IG Reels, Instagram (drafted as ISS-RCO-11) | Same-OS ticket DRA262612P0097 (Assigned, 2612041): `dedupe.txt`. |
| TC-080 | Back from Add Text / Edit Music does not return to the result page (ISS-RCO-12) | Same-OS ticket DRA262612P0098 (NewCreated): `dedupe.txt`. |
| TC-083 | Send Feedback attaches no screenshot (ISS-RCO-13) | Same-OS ticket DRA262612P0099 (Assigned): `dedupe.txt`. |
| TC-070 | Offline card never shows Retry, stays frozen after reconnect (ISS-RCO-14) | Same-OS ticket DRA262612P0096 (Assigned): `dedupe.txt`. |
| TC-001, TC-086 | Launcher shortcut and AI Magic card still 「Cinematic Reel Creator」 | Same-OS ticket DRA262612P0081 (NewCreated): `dedupe.txt`. |
| TC-018 (TC-019, TC-020, TC-129 Blocked behind it) | No 「More」 on a cut description | Same-OS ticket DRA262612P0082 (Assigned): `dedupe.txt`. |
| TC-024 | No panel or counter at 0 picks | Same-OS ticket DRA262612P0083 (Assigned): `dedupe.txt`. |
| TC-024, TC-042 | No Recents / My Cloud; stock sources on Video / Photo | Ruled: DRA262612P0084 and DRA262612P0085 closed NAB 2026-12-08 (My Cloud and Recents are iOS-only; Android lists Local + 3rd party). No newer spec contradicts it. |
| TC-025, TC-029 | 10-file minimum on Photos & Videos templates (Q-19) | Ruled: DRA262612P0087 closed NAB, 「SPEC changed」: the minimum follows the template (GARY_HSIEH 2026-12-08). |
| TC-093, TC-096 | Reel Creator is a first-layer toolbar button, not under Effects (Q-21) | Same-OS ticket DRA262612P0088 (NewCreated): `dedupe.txt`. |
| 28 other Blocked rows | Not tested | TC-043 – TC-056, TC-134, TC-135, TC-061, TC-063, TC-085, TC-087, TC-091, TC-094, TC-097, TC-084: behind ISS-RCO-16 (O-3). TC-039 test-data (no template with other limits), TC-071 policy (no moderation fixture). |
| DRA262612P0080 | Photos & Videos Generate 「An error has occurred」 | Not rechecked: no Photos & Videos template on Stage (ISS-RCO-16). Photo templates generate (14 tasks in R2). |
| O-1 | Mute icon once wrong after a swipe (as R1 O-1) | Seen once again on the first pass only; for the reviewer. |
| O-2 | Credit pill 「--」 after an offline launch until relaunch | Close to KP-067; no spec states a refresh. |
| O-4 | 「Retry」 on a card for ~5 s while its photo uploads | Same-OS ticket DRA262612P0093 (NeedCodeReview): `dedupe.txt`. |
| O-5 | Photo templates have no settings card; 「N clips selected」 | Expected for photo templates (R-076: card removed when neither setting is offered). |
| O-6 | Saved reel goes to 「Video Enhance」 as 「ImageToVideo …mp4」 | Known, KP-099. |
| O-7 | Back on the 「Before sharing to …」 notice goes on with the share | No spec states that notice; for the reviewer. |
| O-8 | My Artwork tile 「Processing...」 after the task finished | Known, KP-103. |
| O-9 | Result page from the push shows a spinner ~85 s | Download timing; no spec limit for it. For the reviewer. |
| O-10, O-11 | Server moderation failures on the same test photos that pass at other times | Same-OS ticket DRA262612P0100 (Assigned): `dedupe.txt`; refund correct both times (R-094). |

## Reconciliation against the report

112 rows: 68 Pass, 15 Fail (10 `defect`, 5 `question`), 29 Blocked (27 defect, 2 test-data); 11 observations (O-3 to file). 2 entries; the run counts failed cases and this file defects, so the numbers differ by design.

### Delta

| Change | Cases | Running total |
|---|---|---|
| Start: failed cases | 15 | 15 |
| Drop: same-OS open tickets | TC-001, TC-086 (P0081), TC-018 (P0082), TC-093, TC-096 (P0088) | 10 |
| Drop: ruled NAB or covered by an open ticket | TC-024 (P0083 open; P0084 / P0085 NAB), TC-042 (P0084 NAB), TC-025, TC-029 (P0087 NAB) | 6 |
| Drop: same-OS open tickets filed on this build | TC-077, TC-081 (P0097), TC-080 (P0098), TC-083 (P0099), TC-070 (P0096) | 1 |
| Add: to-file observation | O-3 → ISS-RCO-16 | 2 |

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-001 | Fail | defect | not raised (DRA262612P0081) |
| TC-018 | Fail | defect | not raised (DRA262612P0082) |
| TC-024 | Fail | defect | not raised (DRA262612P0083; P0084 / P0085 NAB) |
| TC-025 | Fail | question | not raised (DRA262612P0087 NAB) |
| TC-029 | Fail | question | not raised (DRA262612P0087 NAB) |
| TC-042 | Fail | defect | not raised (DRA262612P0084 NAB) |
| TC-070 | Fail | defect | not raised (DRA262612P0096) |
| TC-077 | Fail | defect | not raised (DRA262612P0097) |
| TC-080 | Fail | defect | not raised (DRA262612P0098) |
| TC-081 | Fail | defect | not raised (DRA262612P0097) |
| TC-083 | Fail | defect | not raised (DRA262612P0099) |
| TC-086 | Fail | defect | not raised (DRA262612P0081) |
| TC-093 | Fail | question | not raised (DRA262612P0088) |
| TC-096 | Fail | question | not raised (DRA262612P0088) |
| TC-064 | Fail | question | 1. ISS-RCO-15 |
| O-1 | observation | — | not raised |
| O-2 | observation | — | not raised |
| O-3 | observation | to file | 2. ISS-RCO-16 |
| O-4 | observation | — | not raised |
| O-5 | observation | — | not raised |
| O-6 | observation | — | not raised |
| O-7 | observation | — | not raised |
| O-8 | observation | — | not raised |
| O-9 | observation | — | not raised |
| O-10 | observation | — | not raised |
| O-11 | observation | — | not raised |

### Owner split

| Owner | Entries |
|---|---|
| RD | 2 |
| PM | 1 |

### Filing order

**2**, **1**. Nothing is filed until the review page's decisions come back.
