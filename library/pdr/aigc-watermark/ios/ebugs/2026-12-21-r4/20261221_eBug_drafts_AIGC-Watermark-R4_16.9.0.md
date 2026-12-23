# AIGC Watermark (iOS) — eBug drafts, round R4 (full run, table v9, current run format), PDR-I 16.9.0 build 190163

**Source:** pdr-spec-agent-v2 run `library/pdr/aigc-watermark/ios/runs/2026-12-18-r4-full/` — round R4 of draft `drafts/20261207-160000` (approved v9 table, 306 non-MUI rows, C2PA metadata only: REQ-024, REQ-034, REQ-040), 2026-12-18 16:57 → 2026-12-21 12:27 (UTC+8) on QADM_iPhone_17_Air (iPhone Air, iOS 26.2.1), build 16.9.0 (190163) from TestFlight, TR261217-0035, Developer Server, no CyberLink account signed in, Mine shows Pro+. Tally: 160 Pass, 24 Fail (2 defect, 22 question), 122 Blocked (99 test-data, 18 question, 5 observability); TC-219 carried as a known failure (see `runs/2026-12-18-r4-full/report.md`).

**Status:** drafts only, nothing filed. Filing waits for the reviewer's decisions, the account and the TR (TR261217-0035 is the build's TR, to confirm). R3's batch (`ebugs/2026-12-18-r3`, ISS-AWA-40 and ISS-AWA-41) is still unfiled; R4 did not re-test those two (prompts avoided the word 「a」, and no row reads Photos for the CMS / VOR copies), so they are not repeated here.

Rules: spec-agent-v2 `ebugs.md` step 1 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line, an image on every entry, the log excerpt on a failure-related entry, no video). Dedupe on the iOS pool only (「PowerDirector Mobile for iOS」); Android tickets never make an iOS finding a duplicate.

**What is drafted:** 3 entries, all outside the C2PA checks themselves. Every saved image and video result and every editor export with AI content again carries one CyberLink manifest with no ingredient and no provider manifest. The songs' Google manifest (TC-117, TC-118, TC-310, TC-316, TC-322) is DRI261900P0004 (NAB ruling, KF-027: table change) and the AI Anime Video charge (TC-219, carried) is DRI261900P0007 (`dedupe.txt`).

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD or PM.

---

## 1. ISS-AWA-47 — A Text to Image generation that ends in 「Error」 keeps its 3 credits  ·  Class: Functional  ·  Severity: S2  ·  Owner: RD

**Report step:** TC-250  ·  **Reproduce:** 1/2 (the first generation ended in Error and was not refunded; the second, same inputs, finished after ~9 min)  ·  **Verified on:** 16.9.0.190163

> **QA note — not pasted into eBug.** Entry: editor photo toolbar › Tools › Text to Image (Project 12-18(17), photo selected), GPT-Image-2.5 Sunburst, 16:9, 1K, prompt 「Yellow sunflower in blue ceramic pot on white table」. 「Generate Image for ◆ 3」 at 01:04:41; the server task (consumeTaskId 91806379) stayed `status=Waiting` on every 2 s poll until 01:16:48, when the page showed 「Error」 (only Report and 「Generate ◆ 3」 active). Pill 2758 → 2755 after leaving and reopening. Credits › Details: 「Text to Image -3」 2026-12-19 01:04 and no 「Generation failed, credits returned」 row at 01:24, 01:38, and again on 2026-12-21 12:24–12:27 (~59 h later, R4 wrap-up; every row from 12-21 12:18 down to 12-18 17:24 read, no + row at all). The failed task is not in the Text to Image history either. The app seems to give up on its own after ~12 min while the server task never ends, so nothing triggers a refund. The account is shared; rows matched by time and amount. Basis is the team rule KP-007 (a failed generation refunds its credits) and the app's own refund rows on other tools; the AIGC spec has no failure path.

**Short Description:**

```
PDR-I 16.9.0 - [AIAgent] Text to Image: A generation that ends in Error keeps its credits with no refund
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「New Project」
3. Select a photo
4. Tap the photo on the timeline
5. Tap 「Tools」
6. Tap 「Text to Image」
7. Type a prompt
8. Tap 「Generate Image for 3」
9. Wait until the page shows 「Error」 (about 12 minutes)
10. Tap the home button
11. Tap 「Mine」
12. Tap the credits row
13. Tap 「Details」

Result:
The 3 credits stay charged: Details lists 「Text to Image -3」 and no refund row, still none 2.5 days later.
摘要：生成失敗（Error）後 3 點未退還，Details 只有扣點紀錄，兩天半後仍無退款。
{16.9.0_awa47_tti_error.jpg} {16.9.0_awa47_ledger_no_refund.jpg} {16.9.0_awa47_log.txt}

Expect Result:
A generation that ends in Error costs nothing: a 「Generation failed, credits returned +3」 row gives the 3 back.
摘要：生成失敗不應扣點，應退回並顯示退款紀錄。

Note:
Device: iPhone Air / iOS 26.2.1
Basis: In-product — the app's own 「Generation failed, credits returned」 rows refund failed generations of other tools (QA rule KP-007). The server task stayed Waiting until the app showed Error (log).
Spec Link: Remove AIGC Watermark PM spec, scope board (Text to Image is among the feature's tools) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=0-1
<Claude Reviewed>
```

**Images:** `20261221_eBug_drafts_AIGC-Watermark-R4_16.9.0_images/01_ISS-AWA-47/`

---

## 2. ISS-AWA-48 — AI Cartoon says the photo may violate the Terms when the safety check itself failed  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** O-14 (TC-259)  ·  **Reproduce:** 6/6 checks that failed on the server (01:51–01:56), each shown as a terms violation; the same photo and styles applied when pressed again (verdict=safe)  ·  **Verified on:** 16.9.0.190163

> **QA note — not pasted into eBug.** Launcher › AI Magic tab › AI Cartoon, photo IMG_0085 (two people), editor AI Style Transfer panel. Presses on Elf, Princess, Cowboy, Prince and School got 「Your image may violate our Terms. For more information, please review our Terms of Service.」 with OK, while the log has `[GenAI][moderation] phase=result, verdict=checkFailed, reason=serverFailed` after each upload of `pdrios_CelebrityChecker.jpg`; pressed again a few minutes later the same styles applied (`verdict=safe`). So a failed check is reported to the user as a violation and the user is told their photo is at fault. Compare KP-279 (a timed-out celebrity check shows the celebrity message). Related: DRI261885-0029 (AI Sketch, PM: the terms dialog blames the user when the cause is no usable subject) and DRI261900P0006 (AI Cartoon timeout with no message): other causes, not duplicates.

**Short Description:**

```
PDR-I 16.9.0 - [AIAgent] AI Cartoon: A failed safety check is shown as a Terms violation
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「AI Magic」
3. Tap 「AI Cartoon」
4. Select a photo of two people
5. Tap the 「Elf」 style
6. Wait for the result

Result:
「Your image may violate our Terms」 shows when the check itself failed on the server; tapped again, the style applies.
摘要：伺服器安全檢查失敗時，App 卻顯示「圖片可能違反條款」；再按一次同一風格即可套用。
{16.9.0_awa48_terms_dialog.jpg} {16.9.0_awa48_log.txt}

Expect Result:
The Terms message shows only for an unsafe photo; a failed check says to try again.
摘要：僅在檢查判定違規時顯示條款訊息；檢查本身失敗時應提示稍後重試。

Note:
Device: iPhone Air / iOS 26.2.1
Basis: In-product — verdict=checkFailed, reason=serverFailed in the log, verdict=safe on the next press of the same photo. Related: DRI261885-0029 (AI Sketch, other cause).
Spec Link: Remove AIGC Watermark PM spec, scope board (AI Cartoon is among the feature's tools) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=0-1
<Claude Reviewed>
```

**Images:** `20261221_eBug_drafts_AIGC-Watermark-R4_16.9.0_images/02_ISS-AWA-48/`

---

## 3. ISS-AWA-49 — Back from Text to Image opened from a result page's 「You might also like」 lands on the Launcher Home  ·  Class: Functional  ·  Severity: S3  ·  Owner: RD

**Report step:** O-8 (TC-156)  ·  **Reproduce:** 2/2 (21:07 and 21:12 on 2026-12-18)  ·  **Verified on:** 16.9.0.190163

> **QA note — not pasted into eBug.** AI Magic › My Artwork › Image to Video › View (a finished Vidu result) › 「You might also like」 › Text to Image opens the Text to Image page; its ‹ (`ttiEntryVC.UIButton.close`) shows the Launcher Home tab instead of the result page or My Artwork. The first time, the next tap on Home opened a Recent Project in the editor. The other tools of that list were not checked for the same. Basis: the table's rule R-061 (leaving a tool before anything is made returns to the screen it was opened from) is a QA rule (Rule 12), so the Spec Link names the board that shows the tool.

**Short Description:**

```
PDR-I 16.9.0 - [AIAgent] Text to Image: Back from a result page's You might also like goes to Home, not the result page
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「AI Magic」
3. Tap 「My Artwork」
4. Tap 「Image to Video」
5. Tap 「View」 on a finished task
6. Scroll down to 「You might also like」
7. Tap 「Text to Image」
8. Tap the back button

Result:
The Launcher Home tab shows; the result page and My Artwork are gone from the way back.
摘要：從結果頁「You might also like」進入 Text to Image 後按返回，直接回到首頁，而非結果頁。
{16.9.0_awa49_result_page.jpg} {16.9.0_awa49_back_lands_home.jpg}

Expect Result:
Back returns to the result page Text to Image was opened from.
摘要：返回應回到開啟 Text to Image 前的結果頁。

Note:
Device: iPhone Air / iOS 26.2.1
Basis: In-product — ‹ skips the result page the tool was opened from (QA rule 12, R-061: back returns to the opening screen).
Spec Link: Remove AIGC Watermark PM spec, My Artwork page (the result page and its tools) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=0-1
<Claude Reviewed>
```

**Images:** `20261221_eBug_drafts_AIGC-Watermark-R4_16.9.0_images/03_ISS-AWA-49/`

---

## Already filed (same OS, in `dedupe.txt`)

| Item | Ticket | Status | Why not drafted |
|---|---|---|---|
| TC-117, TC-118, TC-310, TC-316, TC-322 (Fail question), O-6 | DRI261900P0004 | NAB (closed 2026-12-11) | A ruling: songs downloaded from AI Music Generator are not signed by the app by design (KF-027). Recorded Fail question in R4; the five rows change at the next draft. |
| TC-219 (Fail defect, carried) | DRI261900P0007 | Assigned | Known failure carried forward, not run on this build (AI Anime Video 「Generate for」 charge). |

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-156, TC-167, TC-172 (TC-168 – TC-171, TC-173 – TC-176 Blocked), TC-192, TC-197 (TC-193 – TC-196, TC-198 – TC-201 Blocked), TC-260, TC-265 | Entries elsewhere than the rows say | Table questions for the next draft (Q-22, as R3 and R2); not eBugs. |
| TC-163, TC-233 | Length rounded up | Table question (Android ruling DRA262611P0343: rounding up is expected). |
| TC-221, TC-226 | AI Anime ‹ goes to its tips sheet first | Table questions, as R3 and R2. |
| TC-271, TC-276, TC-286 | Text to Speech cancel leaves its text object; AI Voice Changer ✕ leaves the clip selected | Table questions, as R3 (Android PM tickets DRA262611P0348 / P0349, other OS). |
| TC-324, O-19 | ‹ from the Music tab's AI Music Generator: the Music page or the editor, depending on what was visited | Table question, as R3; the back stack depends on the visit. |
| TC-331 (TC-332, TC-333 Blocked) | No editor banner while the editor stays open; the banner on return closes in 2–4 s | Table question (Q-22, KP-055), as R3; O-20 tooling. |
| TC-334 | A non-AI project exports with no C2PA manifest (Q-24) | Q-24 determined (as R3, R2). |
| O-9 | 「Create with Veo3.1」 card opened Image to Video on Gemini Omni Flash 1.1 | CMS card; its preset varied between runs (R3 Veo 3.1, R2 Gemini) and the card itself was not captured: watch at the next run. |
| O-16 | AI Style Transfer ⌀ greyed with a style still applied | Seen once, trigger not isolated; another style re-enabled it. Watch at the next run. |
| O-1, O-3, O-5, O-7, O-10, O-13, O-15, O-17, O-18, O-20 | device.ts, WDA, keyboard, log-slice, banner timing | Tooling; not app defects. |
| O-2, O-4, O-6, O-11, O-12, O-21 | Use the wait checks, KF-027, AI Anime start page, AI Music keyboard | Knowledge (inbox). |
| 99 Blocked (test-data) | Visible watermark not in 16.9.0, models or templates not offered, no AIGC dialogs | Not raised. |
| TC-121 – TC-125 | Timeline tool assets | Blocked at init (observability, Q-13 parked). |

## Reconciliation against the report

306 rows (MUI aside): 160 Pass, 24 Fail (2 defect, 22 question), 122 Blocked (99 test-data, 18 question, 5 observability); observations O-1 – O-21. 3 entries; every other failure cited, ruled or listed as a table question (above).

### Row-by-row map

| Item | Result | Became |
|---|---|---|
| TC-250 | Fail (defect) | ISS-AWA-47 |
| O-14 (TC-259 Pass) | observation | ISS-AWA-48 |
| O-8 (TC-156) | observation | ISS-AWA-49 |
| TC-117, TC-118, TC-310, TC-316, TC-322 | Fail (question) | DRI261900P0004 (NAB ruling; table change) |
| TC-219 | Fail (defect), carried | DRI261900P0007 |
| TC-156, 163, 167, 172, 192, 197, 221, 226, 233, 260, 265, 271, 276, 286, 324, 331 | Fail (question) | table question |
| TC-334 | Fail (question), Q-24 | determined |
| TC-168 – 171, 173 – 176, 193 – 196, 198 – 201, 332, 333 | Blocked (question) | table question |
| 99 Blocked test-data, TC-121 – TC-125 | Blocked | not raised |
| O-9, O-16 | observation | not raised (watch) |
| other observations | observations | tooling or knowledge (above) |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1, 2, 3 |
| PM | — |

### Filing order

| Order | Entry |
|---|---|
| 1 | **1** ISS-AWA-47 |
| 2 | **2** ISS-AWA-48 |
| 3 | **3** ISS-AWA-49 |
