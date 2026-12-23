# AIGC Watermark (iOS) — round R4 (full run, 16.9.0, C2PA metadata only, current run format) — report

Build: PowerDirector 16.9.0 (190163), TR261217-0035, the same build R3 tested (installed 2026-12-17 from TestFlight, no reinstall in R4).
Phone: QADM_iPhone_17_Air (iPhone Air, iOS 26.2.1), Developer Server, no CyberLink account signed in, Mine shows Pro+.
Table: approved v9, phase R4 of `drafts/20261207-160000` (306 rows, MUI aside). Run: 2026-12-18 16:57 – 2026-12-21 12:30 (UTC+8), segments R4-a … R4-m and R4-h (`../RUN-PLAN-20261218-R4.md`). Request: REQ-040.

## Scope and format

- **Same scope as R3 (REQ-024, REQ-034).** 16.9.0 ships the C2PA metadata only: the 88 visible-watermark rows and the 5 parked timeline-asset rows (TC-121 – TC-125, Q-13) were recorded Blocked at `run-log init`. The scope check at the start of R4-b passed (no 「Remove AIGC Watermark」 in Menu › Settings, no AI label on the first Text to Image save).
- **Current run format (REQ-040).** Each segment ran from its brief (`segment-brief.ts`); TC-219 was carried as a known failure (DRI261900P0007, Assigned) and not run; `replay.ts` found no flows (R3 kept no `actions.jsonl`), so every row was driven by hand; rows ran during generation waits where the profile allows it.
- **Device.** WDA `com.ethanhsu7J4.WebDriverAgentRunner` (team 7J45438A72, profile expires 2026-12-25), Appium on port 4724. R4-k stopped once on a `BLOCKER (device)` (a `hold` that never returned, O-15) and was resumed on 2026-12-21.
- **Logs.** Copied from the app container with `xcrun devicectl` at each segment end (KP-277); last copy `logs/R4-m-container-20261221-122143`. `log-slice.ts` windows are UTC while the iOS logs are local time (O-5), so log causes were added by hand.

## Summary

| Result | Count | Split |
|---|---|---|
| Pass | 160 | |
| Fail | 24 | 2 defects (TC-250 new; TC-219 carried), 22 table questions |
| Blocked | 122 | 99 test data, 18 questions, 5 observability |
| Not run | 0 | |

**Content Credentials hold everywhere the app signs, as in R3.** Every saved image and video result and every editor export with AI content checked carries one valid manifest signed by CyberLink with no ingredient and no provider manifest. AI Music songs keep Google's manifest, which is the ruled behaviour (DRI261900P0004 NAB, KF-027): TC-117, TC-118, TC-310, TC-316 and TC-322 are now recorded Fail question (R3: Fail defect) and change at the next draft.

**What changed since R3 (same build, `run-compare.ts`: 14 of 306 rows differ):**
- TC-250 Pass → Fail defect: a Text to Image from the editor's photo Tools ended in 「Error」 after ~12 min with the server task still Waiting, and kept its 3 credits. The ledger was read again at this wrap-up (2026-12-21 12:24 – 12:27, ~59 h later): 「Text to Image -3」 2026-12-19 01:04 and no refund row anywhere since (ISS-AWA-47).
- TC-193 – TC-196 and TC-198 – TC-201 Pass → Blocked question: the photo and PIP photo Effects have no Cinematic Reel Creator (TC-192, TC-197), so the rows' own entry could not be reached; R3 had judged them on another route.
- The five song rows: Fail defect → Fail question (above).
- AI usage −26.8 %, phone time −4.5 %, waiting −77 % against R3.

## Defects and eBug drafts (`../../ebugs/2026-12-21-r4/`)

Nothing filed. Three RD cards on the review page `20261221_eBug_review_AIGC-Watermark-R4_16.9.0.html` (TR261217-0035 prefilled):
- **ISS-AWA-47** (TC-250, S2): a Text to Image that ends in Error keeps its credits with no refund.
- **ISS-AWA-48** (O-14, S3): AI Cartoon shows 「Your image may violate our Terms」 when the safety check itself failed on the server (`verdict=checkFailed, reason=serverFailed`); the same press passes later.
- **ISS-AWA-49** (O-8, S3): ‹ on Text to Image opened from a result page's 「You might also like」 lands on the Launcher Home (2/2).

Dedupe on the iOS pool: no duplicates (`dedupe.txt`). R3's two cards (ISS-AWA-40, ISS-AWA-41, `ebugs/2026-12-18-r3`) are still unfiled; R4 did not re-test them.

## Table questions for the next draft

As R3: entries missing or elsewhere (TC-156, TC-167, TC-172, TC-192, TC-197 and their Blocked rows; Q-22), lengths rounded up (TC-163, TC-233), AI Anime ‹ to its tips sheet (TC-221, TC-226), Text to Speech and AI Voice Changer cancel leaving changes (TC-271, TC-276, TC-286), AI Music back target (TC-324, O-19), the editor banner (TC-331 – TC-333, O-20), AI Cartoon / AI Sketch results not in My Artwork (TC-260, TC-265), and the song rows (KF-027).

## Open questions

All 18 settled: 15 determined, 3 not reached (Q-1, Q-14, Q-16: visible-watermark rows, Blocked on 16.9.0). Table below.

## Observations

21 (O-1 – O-21): 2 became eBug cards (O-8, O-14); O-9 (Veo 3.1 card opening on Gemini Omni Flash) and O-16 (AI Style Transfer ⌀ greyed) were seen once and are watched at the next run; O-19 is a table question; the knowledge and tooling ones are parked in the knowledge inbox (I-379 – I-385) for the wrap-up's knowledge step.

## Coverage (`../../coverage.html`)

`coverage-page.ts pdr/aigc-watermark ios --draft 20261207-160000 --runs 2026-12-18-r4-full`: 2,330 taps; controls 4 with proof, 5 blocked, 32 n/a; arrows 3 ran, 7 blocked; notes 32/32 (8 ran, 10 blocked, 14 n/a). Blocked are the visible-watermark controls not in 16.9.0.

## Time and AI usage

Test time 12 h 44 min over 67 h 33 min wall time (two idle gaps, 54 h 49 min). Claude only, 3,064 AI steps, 61.2 M weighted tokens (tables below). Generation waits recorded from 2026-12-21: 8, 10.4 min, 25 % used for other rows.

## Phone at the end

Launcher Home, Developer Server, not signed in, Mine shows Pro+, no Pink toggle or tier changed. Credits 2668 (My Credits, 2026-12-21 12:29). Volume 0. Write Log on. Newest camera-roll item IMG_4785.MP4.

<!-- run-tables:tally (run-log.ts report-tables: do not edit between the markers) -->
## Tally (306 rows of phase R4)

| Segment | Rows | Pass | Fail | Blocked | Inconclusive | Not run | Carried, not run (in Fail / Blocked) |
|---|---|---|---|---|---|---|---|
| R4-a | 7 | 0 | 0 | 7 | 0 | 0 | 0 |
| R4-b | 15 | 3 | 0 | 12 | 0 | 0 | 0 |
| R4-c | 16 | 7 | 0 | 9 | 0 | 0 | 0 |
| R4-d | 31 | 8 | 0 | 23 | 0 | 0 | 0 |
| R4-e | 13 | 4 | 0 | 9 | 0 | 0 | 0 |
| R4-f | 13 | 1 | 2 | 10 | 0 | 0 | 0 |
| R4-g | 30 | 1 | 1 | 28 | 0 | 0 | 0 |
| R4-i | 36 | 24 | 4 | 8 | 0 | 0 | 0 |
| R4-j | 40 | 27 | 5 | 8 | 0 | 0 | 1 |
| R4-k | 40 | 35 | 5 | 0 | 0 | 0 | 0 |
| R4-l | 35 | 33 | 2 | 0 | 0 | 0 | 0 |
| R4-m | 27 | 17 | 5 | 5 | 0 | 0 | 0 |
| R4-h | 3 | 0 | 0 | 3 | 0 | 0 | 0 |
| **Total** | 306 | 160 | 24 | 122 | 0 | 0 | 1 |

By disposition: Fail: 2 defect, 22 question · Blocked: 18 question, 5 observability, 99 test-data.
<!-- /run-tables:tally -->

<!-- run-tables:carried (run-log.ts report-tables: do not edit between the markers) -->
## Known failures carried forward (not run on this build)

| Case | Result | eBug (status when read) | Read | Last run in | What that run saw |
|---|---|---|---|---|---|
| TC-219 | Fail | DRI261900P0007 (Assigned) | 2026-12-18 | 2026-12-17-r3-full | Step 1 (Generate for) defect: 「Generate for ◆ 40」 takes the 40 credits at the tap, and backing out of the trim page that follows leaves no result and no refund, as R2 / DRI261900P0007 (still unchanged on 190163): 01:20:… |
<!-- /run-tables:carried -->

<!-- run-tables:fails (run-log.ts report-tables: do not edit between the markers) -->
## Fail and Blocked, by disposition

| Result | Disposition | Case | Carried | What |
|---|---|---|---|---|
| Fail | defect | TC-219 | carried | Step 1 (Generate for) defect: 「Generate for ◆ 40」 takes the 40 credits at the tap, and backing out of the trim page that follows leaves no result and no refund, as R2 / DRI261900P0007 (still unchanged on 190163): 01:20:… |
| Fail | defect | TC-250 |  | A failed Text to Image generation kept its 3 credits: the first try from this entry ended in 「Error」 after ~12 min (server task Waiting the whole time) and the ledger shows 「Text to Image -3」 at 01:04 with no 「Generatio… |
| Fail | question | TC-117 |  | The prompt-only song carries Google's C2PA manifest, not CyberLink's: c2patool reads one manifest signed by 「Google Media Processing Services」 / Google LLC (claim generator 「Google C2PA Core Generator Library」), whereas… |
| Fail | question | TC-118 |  | The song from lyrics carries Google's C2PA manifest, not CyberLink's: c2patool reads one manifest signed by 「Google Media Processing Services」 / Google LLC, whereas the row expects a single CyberLink manifest and no pro… |
| Fail | question | TC-334 |  | Question for PM, as the row asks (Q-24): the export of a project with no AI content carries no C2PA manifest; c2patool answers 「Error: No claim found」, same as R3 and R2. |
| Fail | question | TC-156 |  | The inventory again finds entries to this table's tools that requirements.md › ### Entry points does not list (gaps for the next draft; R3's set plus a new hero banner). |
| Fail | question | TC-163 |  | The length shown for the picked clip is rounded up, as in R3: IMG_2861.MP4 is 7.08 s (ffprobe) but the trim page reads 「Selected Length 00:08」 and the tool page 「0:08」 (whole clip selected), and the button price follows… |
| Fail | question | TC-167 |  | The clip toolbar's 「Effects」 has no 「Video Edit by Chat」 on 16.9.0 (190163), as in R3: with the non-AI clip IMG_2863 selected (Project 12-18(16)), Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic… |
| Fail | question | TC-172 |  | The PIP clip toolbar's 「Effects」 has no 「Video Edit by Chat」 on 16.9.0 (190163), as in R3: Project 12-18(16) with IMG_2863 on the main track and IMG_0209.MOV added by Overlay › Video (selected, PIP trim handles; project… |
| Fail | question | TC-192 |  | The photo toolbar's 「Effects」 has no 「Cinematic Reel Creator」 on 16.9.0 (190163), as in R3: with the non-AI photo IMG_0202.JPG selected on the main track (new project, 0:05), Effects opens Auto Mosaic, Filter, Effects,… |
| Fail | question | TC-197 |  | The PIP photo toolbar's 「Effects」 has no 「Cinematic Reel Creator」 on 16.9.0 (190163), as in R3: new project with IMG_0209.MOV (non-AI shuttle video, 1:00) on the main track and IMG_0202.JPG added by Overlay › Photo (sel… |
| Fail | question | TC-221 |  | The AI Anime Video page's ‹ does not return to the editor: it goes back to the tool's tips sheet 「Create AI Anime Video」 (Recommendation / Avoid, Don't show again, Continue), and only that sheet's ✕ shows the editor (tw… |
| Fail | question | TC-226 |  | Two problems on the way out of AI Anime Video from the PIP clip, as R3: (1) as TC-221, the page's ‹ goes back to the tool's tips sheet 「Create AI Anime Video」, not to the editor, and only the sheet's ✕ shows the editor… |
| Fail | question | TC-233 |  | The page shows the selected 6.21 s voice as 「Selected Length 00:07」 (rounded up), where the row expects each value to equal the item's own; same rounding as R3 TC-233 and TC-163, a table question (does the page round up… |
| Fail | question | TC-260 |  | The AI Cartoon result is not listed in My Artwork and has no 「Save」: from the Launcher entry the style is applied to the photo inside a new editor project, so steps 4–5 as written (My Artwork › AI Cartoon, Save) cannot… |
| Fail | question | TC-265 |  | The AI Sketch result is not listed in My Artwork and has no 「Save」: from the Launcher entry the style is applied to the photo inside a new editor project, so steps 4–5 as written cannot be done; the only way out is the… |
| Fail | question | TC-271 |  | Closing AI Text to Speech without applying leaves the new text object on a new overlay track (selected), where the row expects nothing added to the timeline; R3 (same build) found the primary entry Global › Audio › Text… |
| Fail | question | TC-276 |  | Closing AI Text to Speech without applying leaves a new 「Tap to Edit」 text object on overlay track 1 (selected; project 0:05 → 0:07), where the row expects nothing added to the timeline and the same selection; same as R… |
| Fail | question | TC-286 |  | Closing AI Voice Changer with ✕ leaves the main clip selected (video clip toolbar ‹ · Split · Video Edit by Chat · Volume · Audio Tool · Quick Actions…) where nothing was selected before, so the editor does not come bac… |
| Fail | question | TC-310 |  | The song generated from the editor's Global › Audio entry carries Google's C2PA manifest, not CyberLink's: c2patool reads one manifest signed by 「Google Media Processing Services」 / Google LLC, whereas the row expects a… |
| Fail | question | TC-316 |  | The song generated from the editor's Global › AI Magic entry carries Google's C2PA manifest, not CyberLink's: c2patool reads one manifest signed by 「Google Media Processing Services」 / Google LLC, whereas the row expect… |
| Fail | question | TC-322 |  | The song generated from the editor's Global › Audio › Music › AI Music Generator entry carries Google's C2PA manifest, not CyberLink's: c2patool reads one manifest signed by 「Google Media Processing Services」 / Google L… |
| Fail | question | TC-324 |  | From Global › Audio › Music › AI Music Generator, the page's ‹ returns to the Music page it was opened from, not to the editor as the row expects, when pressed right after opening; but after the page's own sub-pages had… |
| Fail | question | TC-331 |  | No completion banner appeared while the editor was left open until the Image to Video task finished (the row's Precondition), and the banner that shows on coming back to the editor closed by itself before its 「View」 cou… |
| Blocked | question | TC-168 |  | Upstream: the entry Editor › Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-167: Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Video Edit b… |
| Blocked | question | TC-169 |  | Upstream: the entry Editor › Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-167: Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Video Edit b… |
| Blocked | question | TC-170 |  | Upstream: the entry Editor › Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-167: Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Video Edit b… |
| Blocked | question | TC-171 |  | Upstream: the entry Editor › Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-167: Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Video Edit b… |
| Blocked | question | TC-173 |  | Upstream: the entry Editor › PIP Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-172: PIP Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Vide… |
| Blocked | question | TC-174 |  | Upstream: the entry Editor › PIP Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-172: PIP Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Vide… |
| Blocked | question | TC-175 |  | Upstream: the entry Editor › PIP Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-172: PIP Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Vide… |
| Blocked | question | TC-176 |  | Upstream: the entry Editor › PIP Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-172: PIP Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Vide… |
| Blocked | question | TC-193 |  | Upstream: the entry Editor › Photo toolbar › Effects › Cinematic Reel Creator does not exist on 16.9.0 (190163) (TC-192: Effects lists Auto Mosaic, Filter, Effects, Effect Overlay, Body Effects; Cinematic Reel Creator s… |
| Blocked | question | TC-194 |  | Upstream: the entry Editor › Photo toolbar › Effects › Cinematic Reel Creator does not exist on 16.9.0 (190163) (TC-192: Effects lists Auto Mosaic, Filter, Effects, Effect Overlay, Body Effects; Cinematic Reel Creator s… |
| Blocked | question | TC-195 |  | Upstream: the entry Editor › Photo toolbar › Effects › Cinematic Reel Creator does not exist on 16.9.0 (190163) (TC-192: Effects lists Auto Mosaic, Filter, Effects, Effect Overlay, Body Effects; Cinematic Reel Creator s… |
| Blocked | question | TC-196 |  | Upstream: the entry Editor › Photo toolbar › Effects › Cinematic Reel Creator does not exist on 16.9.0 (190163) (TC-192: Effects lists Auto Mosaic, Filter, Effects, Effect Overlay, Body Effects; Cinematic Reel Creator s… |
| Blocked | question | TC-198 |  | Upstream: the entry Editor › PIP Photo toolbar › Effects › Cinematic Reel Creator does not exist on 16.9.0 (190163) (TC-197: PIP photo Effects lists Auto Mosaic, Filter, Effects, Effect Overlay, Body Effects; Cinematic… |
| Blocked | question | TC-199 |  | Upstream: the entry Editor › PIP Photo toolbar › Effects › Cinematic Reel Creator does not exist on 16.9.0 (190163) (TC-197: PIP photo Effects lists Auto Mosaic, Filter, Effects, Effect Overlay, Body Effects; Cinematic… |
| Blocked | question | TC-200 |  | Upstream: the entry Editor › PIP Photo toolbar › Effects › Cinematic Reel Creator does not exist on 16.9.0 (190163) (TC-197: PIP photo Effects lists Auto Mosaic, Filter, Effects, Effect Overlay, Body Effects; Cinematic… |
| Blocked | question | TC-201 |  | Upstream: the entry Editor › PIP Photo toolbar › Effects › Cinematic Reel Creator does not exist on 16.9.0 (190163) (TC-197: PIP photo Effects lists Auto Mosaic, Filter, Effects, Effect Overlay, Body Effects; Cinematic… |
| Blocked | question | TC-332 |  | Upstream TC-331: the result page could not be opened from the banner's 「View」, so there is nothing to Save from it; the Section's rest is Blocked per its note (Q-22). |
| Blocked | question | TC-333 |  | Upstream TC-331: the completion banner shows only for about 2–4 s on returning to the editor and closed by itself before 「Close」 could be pressed (O-20), so 「Close」 was not tapped; Section Blocked per its note (Q-22). |
| Blocked | observability | TC-121 |  | Not run by policy: needs observability-asset (observability: a timeline tool's generated asset stays inside the project; no file to read its C2PA manifest from (Q-13)) |
| Blocked | observability | TC-122 |  | Not run by policy: needs observability-asset (observability: a timeline tool's generated asset stays inside the project; no file to read its C2PA manifest from (Q-13)) |
| Blocked | observability | TC-123 |  | Not run by policy: needs observability-asset (observability: a timeline tool's generated asset stays inside the project; no file to read its C2PA manifest from (Q-13)) |
| Blocked | observability | TC-124 |  | Not run by policy: needs observability-asset (observability: a timeline tool's generated asset stays inside the project; no file to read its C2PA manifest from (Q-13)) |
| Blocked | observability | TC-125 |  | Not run by policy: needs observability-asset (observability: a timeline tool's generated asset stays inside the project; no file to read its C2PA manifest from (Q-13)) |
| Blocked | test-data | TC-001 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-002 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-003 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-004 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-005 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-006 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-007 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-009 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-010 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-011 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-046 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-047 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-048 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-049 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-050 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-051 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-052 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-053 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-087 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-020 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-021 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-022 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-044 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-045 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-085 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-086 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-090 |  | n/a: the build offers no Flux model for Image to Video. |
| Blocked | test-data | TC-093 |  | n/a: the build offers no Hailuo model for Image to Video. |
| Blocked | test-data | TC-017 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-018 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-019 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-023 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-024 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-025 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-026 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-027 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-028 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-029 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-030 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-031 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-032 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-033 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-034 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-038 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-039 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-040 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-041 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-042 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-043 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-109 |  | n/a on 16.9.0 (190163): no Cinematic Reel Creator template uses a BytePlus model, so the 「Ext CineStoryByteplusVendorMusic」 path cannot be made (n/a per the row's note; same as R2 and R3). |
| Blocked | test-data | TC-111 |  | n/a on 16.9.0 (190163): Video Edit by Chat's model list offers three models, Happy Horse (1080p), Kling O3 (1080p) and PixVerse V6 (720p) (TC-111-03-models, 18:32), no Google model, so the 「Ext VtvGoogle」 path cannot be… |
| Blocked | test-data | TC-012 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-013 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-035 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-036 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-037 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-099 |  | n/a on this build: Text to Video on 16.9.0 (190163) offers eight models: Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1 and Kling O3 (model sheet read 2026-12-18 at the start o… |
| Blocked | test-data | TC-101 |  | n/a on this build: Text to Video on 16.9.0 (190163) offers eight models: Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1 and Kling O3 (model sheet read 2026-12-18 at the start o… |
| Blocked | test-data | TC-102 |  | n/a on this build: Text to Video on 16.9.0 (190163) offers eight models: Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1 and Kling O3 (model sheet read 2026-12-18 at the start o… |
| Blocked | test-data | TC-103 |  | n/a on this build: Text to Video on 16.9.0 (190163) offers eight models: Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1 and Kling O3 (model sheet read 2026-12-18 at the start o… |
| Blocked | test-data | TC-014 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-054 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-055 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-056 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-057 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-058 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-059 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-060 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-061 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-062 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-063 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-064 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-065 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-066 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-067 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-068 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-069 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-070 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-071 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-072 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-073 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-074 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-075 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-076 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-077 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-078 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-079 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-080 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-081 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-082 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-155 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-083 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-084 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-311 |  | Not in 16.9.0: the AIGC dialogs are not in iOS 16.9.0 (and KF-011: no music 「AIGC Watermark」 dialog, will not be made), so from Global › Audio › AI Music Generator there is no Cancel to tap; 「Generate Song ◆ 5」 started… |
| Blocked | test-data | TC-317 |  | Not in 16.9.0: the AIGC dialogs are not in iOS 16.9.0 (and KF-011: no music 「AIGC Watermark」 dialog, will not be made), so from Global › AI Magic › AI Music Generator there is no Cancel to tap; 「Generate Song ◆ 5」 start… |
| Blocked | test-data | TC-323 |  | Not in 16.9.0: the AIGC dialogs are not in iOS 16.9.0 (and KF-011: no music 「AIGC Watermark」 dialog, will not be made), so from Global › Audio › Music › AI Music Generator there is no Cancel to tap; 「Generate Song ◆ 5」… |
| Blocked | test-data | TC-008 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-126 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-127 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
<!-- /run-tables:fails -->

<!-- run-tables:waits (run-log.ts report-tables: do not edit between the markers) -->
## Generation waits (8 recorded: 10.4 min, 2.6 min of it used for other rows, 25%)

| Generation of | Minutes | How | Minutes used | Rows worked on meanwhile | Planned rows run in it |
|---|---|---|---|---|---|
| TC-310 | 1.1 | in-place | 0.0 |  | none planned |
| TC-316 | 0.9 | in-place | 0.0 |  | none planned |
| TC-322 | 0.8 | in-place | 0.0 |  | none planned |
| TC-331 | 3.9 | in-place | 0.0 |  | none planned |
| TC-331 | 1.2 | in-place | 0.0 |  | none planned |
| TC-332 | 0.9 | in-place | 0.9 | TC-331 | none planned |
| TC-332 | 0.9 | in-place | 0.9 | TC-331 | none planned |
| TC-332 | 0.9 | in-place | 0.9 | TC-331 | none planned |
<!-- /run-tables:waits -->

<!-- run-tables:questions (run-log.ts report-tables: do not edit between the markers) -->
## Open questions (18: 3 not-reached, 15 determined)

| Question | Outcome | eBug | Settled by |
|---|---|---|---|
| Q-1 | not-reached |  | R3 (2026-12-17-r3-full, 16.9.0.190163) |
| Q-2 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-3 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-4 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-6 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-7 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-8 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-9 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-10 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-11 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-12 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-14 | not-reached |  | R3 (2026-12-17-r3-full, 16.9.0.190163) |
| Q-16 | not-reached |  | R3 (2026-12-17-r3-full, 16.9.0.190163) |
| Q-17 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-19 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-20 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-22 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
| Q-24 | determined |  | R2 (2026-12-09-r2-full, 16.8.6.190051) |
<!-- /run-tables:questions -->

<!-- run-tables:observations (run-log.ts report-tables: do not edit between the markers) -->
## Observations (21: 5 finding, 6 knowledge, 10 tooling)

| Observation | Category | Closest case | Segment | Outcome | What |
|---|---|---|---|---|---|
| O-1 | tooling | TC-116 | R4-c | knowledge: I-382 (Text to Image keyboard) | On the Text to Image page, after typing the prompt, device.ts hidekb printed 「keyboard hidden」 but the keyboard stayed up, and the first tap on 「Generate Image for ◆ 3」 (17:00:42)… |
| O-2 | knowledge | TC-089 | R4-c | knowledge: I-379 (Use the wait checked on iOS) | Use the wait on iOS: an Image to Video generation (Seedance 2.0, Custom 47, 17:24:10) left from its task list with ⌂ finished while the app was on other pages and was found again… |
| O-3 | tooling | TC-089 | R4-c | knowledge: I-383 (device.ts quirks: model sheet scrollto, Add Media Recents) | Tooling: (1) scrollto in the Image to Video model sheet swiped the sheet closed after sweeping ("Wan 2.7" not found) — open the sheet and drag inside it instead; (2) scrollto for… |
| O-4 | knowledge | TC-109 | R4-d | knowledge: I-379 (Use the wait checked on iOS) | Use the wait on iOS, Cinematic Reel Creator: four generations started one after another (Fast Cut 18:57:49, One-Take Shot 18:58:44, Time Lapse 18:59:41, Handheld Camera 19:00:37,… |
| O-5 | tooling | TC-100 | R4-f | knowledge: I-384 (log-slice.ts timezone of iOS logs; script fix pending) | Tooling (R4-e): (1) log-slice.ts found no lines for TC-097 – TC-104 although the pulled cl_myedit logs hold each task's downloadFile line (19:43:50, 19:49:06, 19:52:38, 19:57:11 l… |
| O-6 | knowledge | TC-117 | R4-g | knowledge: KF-027 confirmed on 190163; rows TC-117/118/310/316/322 change at the next draft (DRI261900P0004 in dedupe.txt) | KF-027 confirmed on 16.9.0 (190163): AI Music Generator songs (prompt-only TC-117 and lyrics TC-118, 4 songs) keep Google's single C2PA manifest (Google Media Processing Services,… |
| O-7 | tooling | TC-154 | R4-i | knowledge: I-383 (lbl hits the wrong element) | lbl Continue on the AI Anime Video 「You bought 10 seconds, but are only using 8…」 sheet reported 「clicked Continue」 but nothing happened: another element labelled Continue (likely… |
| O-8 | finding | TC-156 | R4-i | ebug: ISS-AWA-49 | Image to Video result page (My Artwork › Image to Video › View) › 「You might also like」 › Text to Image opens the Text to Image page; its ‹ (ttiEntryVC.UIButton.close) lands on th… |
| O-9 | finding | TC-156 | R4-i | none: CMS card preset varied between runs (R3 Veo 3.1, R2 and R4 Gemini Omni Flash 1.1) and the card itself was not captured; watch at the next run, not raised | Launcher › AI-Powered Creation › 「Create with Veo3.1」 opens Image to Video with Add Media open and the model on 「Gemini Omni Flash 1.1」, not Veo 3.1 as the card says (R3 on the sa… |
| O-10 | tooling | TC-160 | R4-i | knowledge: I-383 (lbl hits the wrong element) | device.ts lbl Leave reported 「clicked Leave」 on the 「Leave this page?」 alert but the alert stayed (it hit the StaticText, not the alertController button); tapping the button's pos… |
| O-11 | knowledge | TC-160 | R4-j | knowledge: I-379 (Use the wait checked on iOS) | Use the wait, first check on iOS (profile › AIGC Watermark runs on the iPhone, 「Not yet checked on iOS」): the Video Edit by Chat generation of TC-160 (Launcher entry, 20:55:09) wa… |
| O-12 | knowledge | TC-217 | R4-j | knowledge: I-380 (AI Anime Video start page not stable) | AI Anime Video from the video toolbar › Effects (TC-217 / TC-220, 23:14 on 190163): 「Generate for ◆ 40」 opened the trim page straight on the selected timeline clip IMG_0209, with… |
| O-13 | tooling | TC-245 | R4-k | knowledge: I-382 (Text to Image keyboard) | On the Text to Image page the keyboard opened by setval on the prompt stays up after device.ts hidekb (it prints 「keyboard hidden」) and after taps on the page's labels and empty a… |
| O-14 | finding | TC-259 | R4-k | ebug: ISS-AWA-48 | AI Cartoon (Launcher › AI Magic tab, editor AI Style Transfer panel) refused IMG_0085 five times with 「Your image may violate our Terms. |
| O-15 | tooling | TC-259 | R4-k | knowledge: I-383 (hold on the compare button, WDA BLOCKER) | device.ts hold 388 510 1500 on the AI Style Transfer compare button (rendererViewController.UIButton.compareBtn) never returned (first started in the background with &, then again… |
| O-16 | finding | TC-264 | R4-k | none: seen once, trigger not isolated (another style re-enabled ⌀); watch at the next run, not raised | AI Style Transfer panel (Launcher › AI Magic › AI Sketch entry, 「Project 12-21」): with 「Graffiti」 applied, after the tab row went AI Cartoon › AI Sketch › Body Effects › AI Sketch… |
| O-17 | tooling | TC-280 | R4-l | knowledge: I-383 (toolbar drag moves the title) | Dragging the editor's text clip toolbar sideways (device.ts drag 380,820 → 60,820) with a title selected moved the title below the frame: from then on the preview and the export s… |
| O-18 | tooling | TC-299 | R4-l | knowledge: I-383 (hold takes seconds) | Agent slip: 「device.ts hold 388 510 2000」 meant 2 s but hold takes seconds, so WDA ran a 2000 s touchAndHold on the AI Style Transfer compare button from 10:25:3x; the command was… |
| O-19 | finding | TC-324 | R4-m | table: TC-324 table question (back target depends on what was visited), as R3 | AI Music Generator opened from the editor's Audio › Music › AI Music Generator tab: its ‹ went straight to the editor (skipping the Music page) after Add Media, My AI Music and My… |
| O-20 | tooling | TC-331 | R4-m | knowledge: I-385 (editor banner timing, KP-055 / KP-293) | The editor's 「Good news! |
| O-21 | knowledge | TC-310 | wrap-up | knowledge: I-381 (AI Music keyboard, adds to KP-215) | AI Music Generator's description keyboard (KP-215) stays open after setval and hidekb, and a downward drag closes it only when the form can scroll: with Vocal Off and the short fo… |
<!-- /run-tables:observations -->

<!-- run-tables:time (run-log.ts report-tables: do not edit between the markers) -->
## Time

| Segment | Test time |
|---|---|
| R4-a | 0h 00m |
| R4-b | 0h 15m |
| R4-c | 0h 36m |
| R4-d | 1h 50m |
| R4-e | 0h 20m |
| R4-f | 0h 14m |
| R4-g | 0h 29m |
| R4-i | 1h 28m |
| R4-j | 2h 01m |
| R4-k | 2h 53m |
| R4-l | 1h 21m |
| R4-m | 1h 08m |
| R4-h | 0h 00m |
| **Total** (with the time before the first case and after the last) | 12h 51m |

Wall 67h 40m (2026-12-18T08:57Z → 2026-12-21T04:37Z) · idle 54h 49m in 2 gap(s) over 15 min (`run-log.ts time`).
<!-- /run-tables:time -->

<!-- run-tables:usage (run-log.ts report-tables: do not edit between the markers) -->
## AI usage

| Segment | Made with | Model | AI steps | Input | Cache write | Cache read | Output | Weighted |
|---|---|---|---|---|---|---|---|---|
| R4-a | Claude | claude-opus-5-5, claude-fable-5-2 | 271 | 0.00 M | 0.53 M | 30.50 M | 0.14 M | 4.39 M |
| R4-b | Claude | claude-opus-5-5 | 73 | 0.00 M | 0.11 M | 7.10 M | 0.02 M | 0.96 M |
| R4-c | Claude | claude-opus-5-5 | 152 | 0.00 M | 0.16 M | 16.27 M | 0.04 M | 2.04 M |
| R4-d | Claude | claude-opus-5-5 | 222 | 0.00 M | 0.20 M | 30.33 M | 0.06 M | 3.61 M |
| R4-e | Claude | claude-opus-5-5 | 68 | 0.00 M | 0.27 M | 6.64 M | 0.03 M | 1.14 M |
| R4-f | Claude | claude-opus-5-5 | 96 | 0.00 M | 0.12 M | 9.24 M | 0.03 M | 1.21 M |
| R4-g | Claude | claude-opus-5-5 | 116 | 0.00 M | 0.14 M | 12.20 M | 0.04 M | 1.57 M |
| R4-i | Claude | claude-opus-5-5 | 373 | 0.00 M | 0.30 M | 70.44 M | 0.12 M | 8.04 M |
| R4-j | Claude | claude-opus-5-5 | 348 | 0.00 M | 0.39 M | 68.59 M | 0.10 M | 7.86 M |
| R4-k | Claude | claude-opus-5-5 | 593 | 0.00 M | 0.76 M | 111.89 M | 0.22 M | 13.23 M |
| R4-l | Claude | claude-opus-5-5, claude-fable-5-2 | 318 | 0.00 M | 0.41 M | 59.45 M | 0.12 M | 7.07 M |
| R4-m | Claude | claude-opus-5-5 | 387 | 0.00 M | 0.48 M | 77.97 M | 0.12 M | 8.97 M |
| wrap-up | Claude | claude-opus-5-5 | 172 | 0.00 M | 0.66 M | 27.37 M | 0.10 M | 4.07 M |
| **Total** | Claude | claude-opus-5-5, claude-fable-5-2 | 3189 | 0.01 M | 4.53 M | 527.98 M | 1.14 M | 64.16 M |

Weighted: input-token equivalents by each model's own price ratios (Codex input 1, cache write 1, cache read 0.1, output 8; Claude input 1, cache write 1.25, cache read 0.1, output 5). A message counts for the segment of the next case recorded after it.
<!-- /run-tables:usage -->

<!-- run-tables:wrapup (run-log.ts report-tables: do not edit between the markers) -->
## Wrap-up steps

| Step | State | Note |
|---|---|---|
| logs | done | last pull logs/R4-m-container-20261221-122143 (devicectl, KP-277) at the end of R4-m; R4-h ran no generation (ledger re-read only); iOS keeps no live capture |
| ebug-drafts | done | ebugs/2026-12-21-r4: 3 entries (ISS-AWA-47 TC-250 missing refund, ISS-AWA-48 O-14, ISS-AWA-49 O-8), every Fail and observation reconciled; TC-250 ledger re-read 2026-12-21 12:24-12:27, still no refund; format check 0 errors, verify_ebug_drafts all pass, frames red-boxed |
| ebug-dedupe | done | ecl_query dedupe on PowerDirector Mobile for iOS: 384 + 59 candidates, 2 open 16.9.0 tickets of 443 read against all 3 entries; no duplicate; dedupe.txt (DRI261900P0004 for the song rows; # lines for judged non-duplicates) |
| ebug-review-page | done | 20261221_eBug_review_AIGC-Watermark-R4_16.9.0.html built by ebug-review.ts (3 cards, TR261217-0035); checked at 600 px with every details open in headless Chrome: scrollWidth 600, nothing past the edge. Hand-over in the browser pane is the orchestrator's |
| questions | done | 18 questions all settled: 15 determined, 3 not-reached (Q-1, Q-14, Q-16: visible-watermark rows Blocked on 16.9.0); R4 confirmed Q-22 and Q-24 as R3 |
| coverage | done | ios/coverage.html (--draft 20261207-160000 --runs 2026-12-18-r4-full): 2,330 taps; controls 4 with proof, 5 blocked, 32 n/a; arrows 3 ran, 7 blocked; notes 32/32 (8 ran, 10 blocked, 14 n/a); blocked = visible-watermark controls not in 16.9.0 |
| knowledge | done | the knowledge inbox and the observations processed (run.md › Knowledge during a run) |
| usage | done | report.md › Time and AI usage: test time 12h 44m, 3,064 AI steps, 61.2 M weighted (Claude only; tokens-codex.jsonl 0 lines from this computer) |
| todo | done | the To do summary refreshed (whats-next skill) |
| hub | done | the feature's files sent to the hub, after the To do refresh: hub.ts push <product>/<feature>, its one line in the note; n/a where hub.json names no hub (run.md › Knowledge during a run) |
| storage | done | runs-storage.ts logs pdr/aigc-watermark ios --apply: 0 MB (iOS pulls are devicectl copies, no unzipped/); dedupe --apply: up to 2,206 MB cloned. Older-run media prune (R3, 3.1 GB) left for the orchestrator once finish passes |
<!-- /run-tables:wrapup -->
