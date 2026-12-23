# AIGC Watermark (iOS) — round R3 (full run, 16.9.0, C2PA metadata only) — report

Build: PowerDirector 16.9.0 (190163), TR261217-0035 (Deluxe, R21), installed 2026-12-17 from TestFlight over 190130 with no uninstall.
Phone: QADM_iPhone_17_Air (iPhone Air, iOS 26.2.1), Developer Server, no CyberLink account signed in, Mine shows Pro+.
Table: approved v9, phase R3 of `drafts/20261207-160000` (306 rows, MUI aside). Run: 2026-12-17 17:29 – 2026-12-18 13:25 (UTC+8), segments R3-a … R3-m and R3-h (`../RUN-PLAN-20261217-R3.md`).

## Scope and format

- **C2PA metadata only (REQ-024).** 16.9.0 ships the Content Credentials signing; the 「Remove AIGC Watermark」 switch, the AI label and the AIGC dialogs were left out in 190130 (DRI261900P0008). The 88 visible-watermark rows and the 5 parked timeline-asset rows (TC-121 – TC-125, Q-13) were recorded Blocked at `run-log init`; 213 rows ran. The scope check at the start of R3-b passed (no switch in Menu › Settings, no AI label on the first Text to Image save).
- **Old run format (REQ-034).** No segment briefs, no carried failures (every case ran, also those with an open eBug), no replay, and no rows during a generation's wait.
- **WDA re-signed on 2026-12-18.** R3-k stopped before TC-232: `device.ts restart` failed and the phone refused WDA because every qawork200 development certificate on this Mac was revoked. At the user's choice WDA was rebuilt with the ethan_hsu Apple Development certificate (team 7J45438A72, bundle `com.ethanhsu7J4.WebDriverAgentRunner`, DerivedData `WebDriverAgent-spec-agent-v2-ethan`), trusted on the phone by the user, and the run went on; profile expires 2026-12-25. Device commands now need `SPEC_AGENT_V2_WDA_DERIVED` and `SPEC_AGENT_V2_WDA_BUNDLE`; Appium is on port 4724 (`../../fixtures.md`).
- **Logs.** The Launcher's debug ⋯ page does not open on 190163 (O-2), so `pull-logs` could not run: every segment copied `Library/Application Support/Log` from the app container with `xcrun devicectl` (last copy `logs/R3-m-container-20261218-132346`).

## Summary

| Result | Count | Split |
|---|---|---|
| Pass | 169 | |
| Fail | 23 | 6 defects (all existing tickets), 17 table questions |
| Blocked | 114 | 99 test data (88 visible watermark, 8 models or templates not offered, 3 no music AIGC dialog), 10 questions, 5 observability |
| Not run | 0 | |

**Content Credentials hold everywhere the app signs.** Every saved image and video result checked carries one valid manifest signed by CyberLink (claim generator PowerDirector 16.9.0), marked AI-generated, with no ingredient and no provider manifest:
- Text to Image, AI Art;
- Image to Video on 7 models;
- Text to Video on 4 models;
- Character Motion Swap, Video Object Removal, AI Storytelling, Cinematic Reel, Video Edit by Chat, AI Anime Video and Talking Avatar.

Every editor export with AI content (Text to Speech, AI Voice Changer, AI Anime, AI Cartoon, AI Sketch) carries one CyberLink manifest marked compositeWithTrainedAlgorithmicMedia. A project with no AI content exports with none (TC-334, Q-24).

**What changed since R2 (16.8.6):**
- Image to Video no longer writes results to Photos by itself (DRI261900P0005, fixed in 190146).
- The Happy Horse rate line now matches the price.
- The AI Cartoon silent failure did not recur.
- Text to Image gained Nano Banana 2 (O-17).
- New since R2: a celebrity check refuses real portraits and clips in several tools (O-4, O-9, O-12, O-18), and any text with the word 「a」 is refused (O-1, O-7, O-20).

## Defects and eBug drafts (`../../ebugs/2026-12-18-r3/`)

The six defect rows are existing iOS tickets, so none is drafted again (`dedupe.txt`):
- **TC-117, TC-118, TC-310, TC-316, TC-322:** each song carries only Google's manifest, as in R2. R2's ISS-AWA-35 was filed as DRI261900P0004 and **closed NAB on 2026-12-11**. RD's ruling is that downloaded songs are not signed by the app; only a song exported in a project goes through the app's C2PA (KF-027). The finding is dropped and the five rows change at the next draft.
- **TC-219:** AI Anime Video's 「Generate for」 charges 40 at the tap, and leaving trim leaves an Error task. This is DRI261900P0007 (Assigned). The 40 came back about 3.5 h later (O-16), as in R2.

Two new drafts. Nothing is filed: filing waits for your decisions on the review page `20261218_eBug_review_AIGC-Watermark-R3_16.9.0.html` (TR261217-0035 prefilled to confirm). The format check found 0 errors.

| Draft | Owner | Sev | Finding |
|---|---|---|---|
| ISS-AWA-40 | RD | S2 | AI Storytelling refuses its own default topic, and Text to Speech refuses 「Hello, this is a test…」. Both pass once 「a」 is removed (O-7, O-20). Text to Image is already DRI261901P0002; fold this card into it if RD's fix covers every tool. |
| ISS-AWA-41 | PM (UX) | S3 | Character Motion Swap and Video Object Removal still write results to Photos with no Save tap (5/5, O-8). RD suggested a separate ticket on DRI261900P0005. The Text to Video part is DRI261889-0064. |

Cited, not drafted:
- O-1 is DRI261901P0002 (Text to Image).
- O-10 is DRI261901P0005 (the music error dialog blames a photo).

## Table questions for the next draft

- **Songs:** TC-117, TC-118, TC-310, TC-316 and TC-322 should stop expecting a CyberLink manifest on the song (KF-027).
- **Entries elsewhere than the rows say (Q-22, as R2):**
  - Video Edit by Chat is not under the clip or PIP Effects (TC-167, TC-172; 8 rows Blocked).
  - Cinematic Reel Creator is on the photo / PIP photo first layer (TC-192, TC-197).
  - AI Cartoon and AI Sketch from the Launcher apply in a new editor project (TC-260, TC-265).
  - TC-156 lists entry inventory gaps.
- **Navigation, as R2:**
  - AI Anime's ‹ goes to its tips sheet first, and from PIP the selection is lost (TC-221, TC-226).
  - From the Music tab entry, ‹ goes back to the Music page, or straight to the editor after a generation (TC-324, O-21).
- **Leftovers on cancel, as R2:**
  - Cancelling Text to Speech leaves its text object (TC-271, TC-276).
  - Closing AI Voice Changer from Global › Audio leaves the clip selected (TC-286).
- **Lengths are rounded up** (TC-163, TC-233).
- **Completion banner:** none for Image to Video from Global › AI Magic (TC-331; TC-332 and TC-333 Blocked). The other tools now show it (O-14).
- **New rows:** a C2PA row per Text to Image model, Nano Banana 2 included (O-17). Portrait inputs need a non-celebrity photo (IMG_0085, O-18).

## Open questions

15 are determined (Q-22 and Q-24 confirmed again by R3). Q-1, Q-14 and Q-16 were not reached: they need the visible watermark, which 16.9.0 does not ship. None needed filing (table below).

## Observations

Each of O-1 … O-22 has an outcome (table below):
- **eBug drafts:** O-7, O-20 → ISS-AWA-40; O-8 → ISS-AWA-41.
- **Existing tickets:** O-1, O-10, O-13, O-16.
- **Next draft:** O-17, O-21.
- **Knowledge entries:** the rest, except O-19 (seen once) and O-22 (a Vidu outage), which were not raised.

The domain-knowledge subagent processed 26 inbox items:
- New entries: KP-277 – KP-282 and KF-027.
- Corrected: KP-002, KP-200, KP-204, KP-206, KP-211, KF-021 and KF-007.
- Stamped verified on 16.9.0 (190163): the entries the run used.

## Coverage (`../../coverage.html`)

2,368 taps:
- **Controls:** 4 with proof, 5 blocked, 32 n/a.
- **Arrows:** 3 ran, 7 blocked.
- **Notes:** 32/32 (8 ran, 10 blocked, 14 n/a).

The blocked controls and arrows are the visible-watermark ones, which are not in 16.9.0.

## Time and AI usage

- **Time:** wall 19 h 56 m, of which 13 h 13 m was testing and 6 h 43 m one overnight gap.
- **AI usage:** Claude Opus 5.5, 2,945 AI steps, 82.37 M weighted tokens (tables below).
- **Credits:** 1868 → 469, every charge matching cl_myedit and the ledger.

## Phone at the end

- **App:** Launcher, build 190163, not signed in, 469 credits, volume 0, Write Log on (logs still written).
- **WDA:** `com.ethanhsu7J4.WebDriverAgentRunner` installed.
- **Storage:** the logs and dedupe clean-ups ran for iOS only, because the Android R6 run is still being written. Up to 4,083 MB of identical files were cloned, and there were 0 MB of unzipped log copies. The media of the older iOS runs (R2, the 12-10 recheck, the two TR verifies: 5,595 files, 9,301 MB) were moved to `~/.Trash/run-media-prune-20261218/pdr-spec-agent-v2/`, so the iOS runs went from 12.6 GB to 3.3 GB. The Trash still has to be emptied.

<!-- run-tables:tally (run-log.ts report-tables: do not edit between the markers) -->
## Tally (306 rows of phase R3)

| Segment | Rows | Pass | Fail | Blocked | Inconclusive | Not run | Carried, not run (in Fail / Blocked) |
|---|---|---|---|---|---|---|---|
| R3-a | 7 | 0 | 0 | 7 | 0 | 0 | 0 |
| R3-b | 15 | 3 | 0 | 12 | 0 | 0 | 0 |
| R3-c | 16 | 7 | 0 | 9 | 0 | 0 | 0 |
| R3-d | 31 | 8 | 0 | 23 | 0 | 0 | 0 |
| R3-e | 13 | 4 | 0 | 9 | 0 | 0 | 0 |
| R3-f | 13 | 1 | 2 | 10 | 0 | 0 | 0 |
| R3-g | 30 | 1 | 1 | 28 | 0 | 0 | 0 |
| R3-i | 36 | 24 | 4 | 8 | 0 | 0 | 0 |
| R3-j | 40 | 35 | 5 | 0 | 0 | 0 | 0 |
| R3-k | 40 | 36 | 4 | 0 | 0 | 0 | 0 |
| R3-l | 35 | 33 | 2 | 0 | 0 | 0 | 0 |
| R3-m | 27 | 17 | 5 | 5 | 0 | 0 | 0 |
| R3-h | 3 | 0 | 0 | 3 | 0 | 0 | 0 |
| **Total** | 306 | 169 | 23 | 114 | 0 | 0 | 0 |

By disposition: Fail: 6 defect, 17 question · Blocked: 10 question, 5 observability, 99 test-data.
<!-- /run-tables:tally -->

<!-- run-tables:fails (run-log.ts report-tables: do not edit between the markers) -->
## Fail and Blocked, by disposition

| Result | Disposition | Case | Carried | What |
|---|---|---|---|---|
| Fail | defect | TC-117 |  | The prompt-only song carries Google's C2PA manifest, not CyberLink's: c2patool reads one manifest signed by 「Google Media Processing Services」 / Google LLC (claim generator 「Google C2PA Core Generator Library」), whereas… |
| Fail | defect | TC-118 |  | The song from lyrics carries Google's C2PA manifest, not CyberLink's: c2patool reads one manifest signed by 「Google Media Processing Services」 / Google LLC, whereas the row expects a single CyberLink manifest and no pro… |
| Fail | defect | TC-219 |  | Step 1 (Generate for) defect: 「Generate for ◆ 40」 takes the 40 credits at the tap, and backing out of the trim page that follows leaves no result and no refund, as R2 / DRI261900P0007 (still unchanged on 190163): 01:20:… |
| Fail | defect | TC-310 |  | The song generated from the editor's Global › Audio entry carries Google's C2PA manifest, not CyberLink's (one Google LLC manifest, no CyberLink manifest), as the primary entry (TC-117 / TC-118, ISS-AWA-35 draft, not fi… |
| Fail | defect | TC-316 |  | The song generated from the editor's Global › AI Magic entry carries Google's C2PA manifest, not CyberLink's (one Google LLC manifest, no CyberLink manifest), as the primary entry (TC-117 / TC-118, ISS-AWA-35 draft, not… |
| Fail | defect | TC-322 |  | The song generated from the editor's Global › Audio › Music › AI Music Generator entry carries Google's C2PA manifest, not CyberLink's (one Google LLC manifest, no CyberLink manifest), as the primary entry (TC-117 / TC-… |
| Fail | question | TC-334 |  | Question for PM, as the row asks (Q-24): the export of a project with no AI content carries no C2PA manifest; c2patool answers 「No claim found」, same as R2 on 16.8.6. |
| Fail | question | TC-156 |  | The inventory again finds entries to this table's tools that requirements.md › ### Entry points does not list (gaps for the next draft; same set as R2 plus the changes noted). |
| Fail | question | TC-163 |  | The length shown for the picked clip is rounded up, as in R2: IMG_2861.MP4 is 7.08 s (ffprobe) but the trim page reads 「Selected Length 00:08」 and the tool page 「0:08」 (whole clip selected), and the button price follows… |
| Fail | question | TC-167 |  | The clip toolbar's 「Effects」 has no 「Video Edit by Chat」 on 16.9.0 (190163), as on 16.8.6: with the non-AI clip IMG_2863 selected (Project 12-17(4)), Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mos… |
| Fail | question | TC-172 |  | The PIP clip toolbar's 「Effects」 has no 「Video Edit by Chat」 on 16.9.0 (190163), as on 16.8.6: Project 12-17(4) with IMG_2863 on the main track and IMG_0209.MOV added by Overlay › Video (selected, PIP trim handles; proj… |
| Fail | question | TC-192 |  | The photo toolbar's 「Effects」 has no 「Cinematic Reel Creator」: this build puts it on the photo toolbar's first layer instead (as R2 on 16.8.6 and Android R3), so the row's Effects path does not exist (Q-22 for PM: the t… |
| Fail | question | TC-197 |  | The PIP photo toolbar's 「Effects」 has no 「Cinematic Reel Creator」: as on the main-track photo (TC-192) and as R2, it sits on the PIP photo toolbar's first layer, so the row's Effects path does not exist (Q-22 for PM: to… |
| Fail | question | TC-221 |  | The AI Anime Video page's ‹ does not return to the editor: it goes back to the tool's tips sheet 「Create AI Anime Video」 (Recommendation / Avoid, Don't show again, Continue), and only that sheet's ✕ shows the editor (tw… |
| Fail | question | TC-226 |  | Two problems on the way out of AI Anime Video from the PIP clip: (1) as TC-221, the page's ‹ goes back to the tool's tips sheet 「Create AI Anime Video」, not to the editor, and only the sheet's ✕ shows the editor (two ta… |
| Fail | question | TC-233 |  | The page shows the selected 6.21 s voice as 「Selected Length 00:07」 (rounded up), where the row expects each value to equal the item's own; same rounding as TC-163 (R3-i) and R2's TC-233, a table question (does the page… |
| Fail | question | TC-260 |  | The AI Cartoon result is not listed in My Artwork and has no 「Save」: from the Launcher entry the style is applied to the photo inside a new editor project, so steps 4–5 as written (My Artwork › AI Cartoon, Save) cannot… |
| Fail | question | TC-265 |  | The AI Sketch result is not listed in My Artwork and has no 「Save」: from the Launcher entry the style is applied to the photo inside a new editor project, so steps 4–5 as written cannot be done; the only way out is the… |
| Fail | question | TC-271 |  | Closing AI Text to Speech without applying leaves the new text object on a new overlay track (selected), where the row expects nothing added to the timeline; the primary entry Global › Audio › Text to Speech does the sa… |
| Fail | question | TC-276 |  | Closing AI Text to Speech without applying leaves a new empty 「Tap to Edit」 text object on overlay track 1 (selected; project 0:06 → 0:07), where the row expects nothing added to the timeline; same as the Text menu and… |
| Fail | question | TC-286 |  | Closing AI Voice Changer with ✕ leaves the main clip selected (video clip toolbar ‹ · Split · Video Edit by Chat · Volume · Audio Tool · Quick Actions…) where nothing was selected before, so the editor does not come bac… |
| Fail | question | TC-324 |  | From Global › Audio › Music › AI Music Generator, the page's ‹ returns to the Music page it was opened from, not to the editor as the row expects; the Music page's ‹ then shows the editor unchanged. |
| Fail | question | TC-331 |  | No completion banner appeared in the editor: Image to Video tasks started from Global › AI Magic finished while the editor stayed open (and once while their own task list was open), and no 「Good news! … Tap here to view… |
| Blocked | question | TC-168 |  | Upstream: the entry Editor › Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-167: Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Video Edit b… |
| Blocked | question | TC-169 |  | Upstream: the entry Editor › Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-167: Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Video Edit b… |
| Blocked | question | TC-170 |  | Upstream: the entry Editor › Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-167: Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Video Edit b… |
| Blocked | question | TC-171 |  | Upstream: the entry Editor › Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-167: Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Video Edit b… |
| Blocked | question | TC-173 |  | Upstream: the entry Editor › PIP Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-172: PIP Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Vide… |
| Blocked | question | TC-174 |  | Upstream: the entry Editor › PIP Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-172: PIP Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Vide… |
| Blocked | question | TC-175 |  | Upstream: the entry Editor › PIP Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-172: PIP Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Vide… |
| Blocked | question | TC-176 |  | Upstream: the entry Editor › PIP Video toolbar › Effects › Video Edit by Chat does not exist on 16.9.0 (190163) (TC-172: PIP Effects lists Filter, Effects, Effect Overlay, Body Effects, Auto Mosaic, AI Anime Video; Vide… |
| Blocked | question | TC-332 |  | Upstream TC-331: no editor completion banner appeared for the Image to Video tasks started from Global › AI Magic (Custom 37 done 13:02 with the editor open, Custom 38 done 13:19 before the editor came back), so there i… |
| Blocked | question | TC-333 |  | Upstream TC-331: no completion banner shows in the editor for an Image to Video task started from Global › AI Magic on 16.9.0 (190163), so there is no 「Close」 to tap; Section Blocked per its note (Q-22). |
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
| Blocked | test-data | TC-109 |  | n/a on 16.9.0 (190163): no Cinematic Reel Creator template uses a BytePlus model, so the 「Ext CineStoryByteplusVendorMusic」 path cannot be made (n/a per the row's note; same as R2 on 16.8.6). |
| Blocked | test-data | TC-111 |  | n/a on 16.9.0 (190163): Video Edit by Chat's model list offers three models, Happy Horse (1080p), Kling O3 (1080p) and PixVerse V6 (720p) (TC-112-03-models), no Google model, so the 「Ext VtvGoogle」 path cannot be made (… |
| Blocked | test-data | TC-012 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-013 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-035 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-036 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-037 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-099 |  | n/a on this build: Text to Video on 16.9.0 (190163) offers eight models: Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1 and Kling O3 (model sheet read 2026-12-17 20:42, scrolle… |
| Blocked | test-data | TC-101 |  | n/a on this build: Text to Video on 16.9.0 (190163) offers eight models: Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1 and Kling O3 (model sheet read 2026-12-17 20:42, scrolle… |
| Blocked | test-data | TC-102 |  | n/a on this build: Text to Video on 16.9.0 (190163) offers eight models: Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1 and Kling O3 (model sheet read 2026-12-17 20:42, scrolle… |
| Blocked | test-data | TC-103 |  | n/a on this build: Text to Video on 16.9.0 (190163) offers eight models: Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1 and Kling O3 (model sheet read 2026-12-17 20:42, scrolle… |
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
| Blocked | test-data | TC-311 |  | Not in 16.9.0: the AIGC dialogs are not in iOS 16.9.0 (and KF-011: no music 「AIGC Watermark」 dialog, Won't Fix), so from Global › Audio › AI Music Generator there is no Cancel to tap; 「Generate Song ◆ 5」 started the gen… |
| Blocked | test-data | TC-317 |  | Not in 16.9.0: the AIGC dialogs are not in iOS 16.9.0 (and KF-011: no music 「AIGC Watermark」 dialog, Won't Fix), so from Global › AI Magic › AI Music Generator there is no Cancel to tap; 「Generate Song ◆ 5」 started the… |
| Blocked | test-data | TC-323 |  | Not in 16.9.0: the AIGC dialogs are not in iOS 16.9.0 (and KF-011: no music 「AIGC Watermark」 dialog, Won't Fix), so from Global › Audio › Music › AI Music Generator there is no Cancel to tap; 「Generate Song ◆ 5」 started… |
| Blocked | test-data | TC-008 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-126 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
| Blocked | test-data | TC-127 |  | Not run by policy: needs visible-watermark (test-data: the visible AIGC watermark (AI label, the 「Remove AIGC Watermark」 switch and its ⓘ sheet, the AIGC dialogs, audio watermark) is not in iOS 16.9.0; only the C2PA met… |
<!-- /run-tables:fails -->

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
## Observations (22: 10 finding, 3 knowledge, 6 environment, 2 tooling, 1 spec)

| Observation | Category | Closest case | Segment | Outcome | What |
|---|---|---|---|---|---|
| O-1 | finding | TC-116 | R3-b | ticket: DRI261901P0002 (Text to Image counts 「a」 as forbidden, Assigned; KP-278) | Text to Image (16.9.0 190163) flags ordinary prompts that contain the word 「a」/「A」 with the red 「Some of the text in the description may violate our terms. |
| O-2 | tooling | - | R3-c | knowledge: KP-002 corrected (debug ⋯ not revealed on 16.9.0), KP-277 (devicectl log copy) | On 16.9.0 (190163) on the iPhone Air the Launcher's debug ⋯ button (launchpadViewController.UIButton.debugSettingBtn) never appeared: app-setup.ts devserver failed twice (「Debug ⋯… |
| O-3 | environment | - | R3-c | knowledge: Pro+ shown with no sign-in agrees with KP-039; nothing new filed | Mine on the QA iPhone (16.9.0 190163) reads 「Pro+ · You're on the highest plan.」 while no CyberLink account is signed in. |
| O-4 | environment | TC-088 | R3-c | knowledge: KP-279 (celebrity check, inputs for the QA iPhone) | Image to Video inputs on 16.9.0 (190163): a real portrait (IMG_4410.JPG, 3035 × 4096, no C2PA) is stopped at upload with 「Celebrity face detected in the uploaded image and it may… |
| O-5 | finding | TC-091 | R3-c | knowledge: KP-279 (a timed-out celebrity check shows the celebrity message) | Image to Video › Kling O1 › Generate with a tulip photo (IMG_4605.JPG, no person) showed 「Celebrity face detected in the uploaded image and it may violate our terms. |
| O-6 | tooling | TC-088 | R3-c | knowledge: KP-280 (every Image to Video task row is labelled View) | device.ts lbl View on the Image to Video task list pressed an older task's View (Custom 22 of 2026-12-16, prompt 「The woman raises her eyebrows and smiles.」) instead of the newest… |
| O-7 | finding | TC-108 | R3-d | ebug: ISS-AWA-40 | AI Storytelling (16.9.0 190163) refuses its own default Video Topic: Hobby & Life › Try Now › media › 「1 Free Trial」 with the prefilled topic 「Create a personal lifestyle video th… |
| O-8 | finding | TC-106 | R3-e | ebug: ISS-AWA-41 (Character Motion Swap, Video Object Removal); Text to Video part is DRI261889-0064; KP-200, KP-282 | Results are still written to Photos with no Save tap on 16.9.0 (190163), as KP-200 / ISS-AWA-36 on 16.8.6: Character Motion Swap Wan 2.2 Animate (IMG_4614, 18:43:47) and Kling Mot… |
| O-9 | environment | TC-107 | R3-e | knowledge: KP-279 (Video Object Removal celebrity check) | Video Object Removal (16.9.0 190163) runs the celebrity check on the source video: the AT clip IMG_2862.MP4 (a real celebrity) stopped at Remove with 「Celebrity face detected in t… |
| O-10 | finding | TC-118 | R3-g | ticket: DRI261901P0005 (music error dialog blames a photo, Assigned) | AI Music Generator (16.9.0 190163): a failed song's ⚠ › View Details shows 「An Error Has Occurred / The server may be busy, or your photo may not meet our terms of service. |
| O-11 | knowledge | TC-154 | R3-i | knowledge: KP-211 corrected (AI Anime Video leaves the source clip on the timeline) | AI Anime Video started from the editor (clip › Effects › AI Anime Video, 190163) did not replace the source clip on the timeline when the task finished (R2 on 16.8.6 saw it replac… |
| O-12 | environment | TC-165 | R3-i | knowledge: KP-279 (Video Edit by Chat celebrity check) | Video Edit by Chat (16.9.0 190163) runs the celebrity check on the source video too: editor Global › AI Magic › Video Edit by Chat with IMG_2861.MP4 (AT clip of a real person; R2… |
| O-13 | finding | TC-219 | R3-j | ticket: DRI261900P0007 (charge at Generate for); the Select Media path was seen once and not on a fresh entry, recorded in KP-211 | AI Anime Video from the editor's clip › Effects (16.9.0 190163) does not always take the selected clip: after the tool page's Terms of Use / Privacy Policy (Safari) and history vi… |
| O-14 | knowledge | TC-195 | R3-k | knowledge: KP-211 / KP-055 (completion banner rules on 16.9.0) | On 16.9.0 (190163) the editor's 「Good news! |
| O-15 | knowledge | TC-230 | R3-k | knowledge: KP-213 (Generate Voice before Generate for) | Talking Avatar (16.9.0 190163): after a script is typed, 「Generate for ◆ 10」 stays greyed until the new 「Generate Voice」 button under Select Voice is pressed (free: cl_myedit ttsp… |
| O-16 | finding | TC-219 | R3-k | ticket: DRI261900P0007 (refund ~3.5 h later, as R2) | TC-219 follow-up: the 40 credits AI Anime Video took at 「Generate for」 (01:21, Vivid Error task) came back as 「Generation failed, credits returned +40」 at 2026-12-18 04:51, about… |
| O-17 | spec | TC-244 | R3-k | table: next draft: a C2PA row per Text to Image model, Nano Banana 2 included (KP-208) | Text to Image on 16.9.0 (190163) offers a fourth model, 「Nano Banana 2 (Gemini 3.1)」 (Pro-grade intelligence with flash-speed…; ◆ 3 at 1K, ◆ 5 at 2K), beside GPT-Image-2.5 Sunburs… |
| O-18 | environment | TC-258 | R3-k | knowledge: KP-279 / KP-217 (IMG_0085 for the portrait tools); fixtures.md at the next draft | 16.9.0 (190163) runs the celebrity check in AI Style Transfer (AI Cartoon from the Launcher's AI Magic tab): IMG_0521.JPEG (AT album portrait that R2 styled on 16.8.6) was refused… |
| O-19 | finding | TC-264 | R3-k | none: seen once; ⌀ cleared Oil Painting and the AI Cartoon styles right after; not raised | AI Style Transfer › AI Sketch (Launcher entry, 16.9.0 190163, IMG_0085): two styles were slow, Colorful ~151 s and Graffiti over 152 s with 「Working our magic」 still in the page (… |
| O-20 | finding | TC-280 | R3-l | ebug: ISS-AWA-40 | AI Text to Speech (16.9.0 190163, editor Text toolbar › Text to Speech) refuses the table's own script 「Hello, this is a test of the AI voice.」 (TC-277 / TC-280 precondition): 「Ge… |
| O-21 | finding | TC-324 | R3-m | table: TC-324 question for the next draft (back stack depends on the visit) | AI Music Generator opened from the editor's Global › Audio › Music tab returns with ‹ to the Music page when nothing was generated, but straight to the editor (skipping the Music… |
| O-22 | environment | TC-331 | wrap-up | none: provider-side Vidu outage, each charge refunded at once; Kling O1 used | Image to Video from the editor's Global › AI Magic (16.9.0 190163, 2026-12-18 12:35–12:59): three tasks on Vidu Q3 (×2) and Vidu Q2 with the tulip IMG_4605, which generated on Vid… |
<!-- /run-tables:observations -->

<!-- run-tables:time (run-log.ts report-tables: do not edit between the markers) -->
## Time

| Segment | Test time |
|---|---|
| R3-a | 0h 00m |
| R3-b | 0h 22m |
| R3-c | 0h 37m |
| R3-d | 2h 10m |
| R3-e | 0h 23m |
| R3-f | 0h 17m |
| R3-g | 0h 36m |
| R3-i | 1h 36m |
| R3-j | 2h 25m |
| R3-k | 2h 02m |
| R3-l | 1h 03m |
| R3-m | 1h 40m |
| R3-h | 0h 00m |
| **Total** (with the time before the first case and after the last) | 13h 13m |

Wall 19h 56m (2026-12-17T09:29Z → 2026-12-18T05:25Z) · idle 6h 43m in 1 gap(s) over 15 min (`run-log.ts time`).
<!-- /run-tables:time -->

<!-- run-tables:usage (run-log.ts report-tables: do not edit between the markers) -->
## AI usage

| Segment | Made with | Model | AI steps | Input | Cache write | Cache read | Output | Weighted |
|---|---|---|---|---|---|---|---|---|
| R3-b | Claude | claude-opus-5-5 | 156 | 0.00 M | 0.28 M | 23.21 M | 0.06 M | 2.95 M |
| R3-c | Claude | claude-opus-5-5 | 118 | 0.00 M | 0.17 M | 18.53 M | 0.05 M | 2.31 M |
| R3-d | Claude | claude-opus-5-5 | 298 | 0.00 M | 0.26 M | 57.96 M | 0.08 M | 6.51 M |
| R3-e | Claude | claude-opus-5-5 | 78 | 0.00 M | 0.21 M | 11.46 M | 0.03 M | 1.56 M |
| R3-f | Claude | claude-opus-5-5 | 121 | 0.00 M | 0.16 M | 17.31 M | 0.03 M | 2.10 M |
| R3-g | Claude | claude-opus-5-5 | 115 | 0.00 M | 0.18 M | 17.77 M | 0.04 M | 2.18 M |
| R3-i | Claude | claude-opus-5-5 | 412 | 0.00 M | 0.36 M | 108.24 M | 0.12 M | 11.89 M |
| R3-j | Claude | claude-opus-5-5 | 397 | 0.00 M | 1.93 M | 116.26 M | 0.14 M | 14.76 M |
| R3-k | Claude | claude-opus-5-5 | 560 | 0.00 M | 0.72 M | 161.15 M | 0.17 M | 17.87 M |
| R3-l | Claude | claude-opus-5-5 | 282 | 0.00 M | 0.47 M | 71.64 M | 0.08 M | 8.16 M |
| R3-m | Claude | claude-opus-5-5 | 323 | 0.00 M | 0.51 M | 86.58 M | 0.09 M | 9.77 M |
| wrap-up | Claude | claude-opus-5-5 | 144 | 0.00 M | 0.55 M | 27.27 M | 0.10 M | 3.91 M |
| **Total** | Claude | claude-opus-5-5 | 3004 | 0.01 M | 5.80 M | 717.39 M | 0.99 M | 83.96 M |

Weighted: input-token equivalents by each model's own price ratios (Codex input 1, cache write 1, cache read 0.1, output 8; Claude input 1, cache write 1.25, cache read 0.1, output 5). A message counts for the segment of the next case recorded after it.
<!-- /run-tables:usage -->

<!-- run-tables:wrapup (run-log.ts report-tables: do not edit between the markers) -->
## Wrap-up steps

| Step | State | Note |
|---|---|---|
| logs | done | last pull: logs/R3-m-container-20261218-132346 (xcrun devicectl copy of Library/Application Support/Log); the debug page does not open on 190163 (O-2), so every segment copied the logs with devicectl; no live capture running |
| ebug-drafts | done | ebugs/2026-12-18-r3: 2 drafts (ISS-AWA-40 RD, ISS-AWA-41 PM UX), every Fail and O-1–O-22 reconciled; TC-117/118/310/316/322 → DRI261900P0004 (NAB ruling), TC-219 → DRI261900P0007; format check 0 errors, frames red-boxed |
| ebug-dedupe | done | iOS pool: dedupe on bodies.json plus searches per tool and all 117 open 16.9.0 tickets read; no duplicate of the 2 drafts; same-OS lines in dedupe.txt (DRI261900P0004, P0007; cited P0002, P0005, DRI261889-0064) |
| ebug-review-page | done | ebugs/2026-12-18-r3/20261218_eBug_review_AIGC-Watermark-R3_16.9.0.html: 2 cards, TR261217-0035 prefilled; opened in the browser pane at 600 px with every section open, nothing past the right edge (scrollWidth 600) |
| questions | done | 18 questions in question-status.json: 15 determined (Q-22, Q-24 re-confirmed by R3), Q-1, Q-14, Q-16 not-reached (visible watermark not in 16.9.0); none filed |
| coverage | done | ios/coverage.html (--runs 2026-12-17-r3-full): 2,368 taps; controls 4 with proof, 5 blocked, 32 n/a; arrows 3 ran, 7 blocked; notes 32/32 (8 ran, 10 blocked, 14 n/a); blocked = visible-watermark controls not in 16.9.0 |
| knowledge | done | fresh subagent (domain-knowledge): 26 inbox items done (I-323–I-325, I-327–I-340, I-343–I-345, I-348, I-349, I-352–I-355); new KP-277–KP-282, KF-027; corrected KP-002, KP-200, KP-204, KP-206, KP-211, KF-021, KF-007; 307 entries check OK |
| usage | done | run-log.ts time and usage read: wall 19 h 56 m, test 13 h 13 m, idle 6 h 43 m (one overnight gap); Claude Opus 5.5, 2,945 AI steps, 82.37 M weighted tokens; written in report.md |
| todo | done | summary.ios.json saved by Claude 2026-12-18, hub push exit 0 |
| hub | done | Hub: sent 217 files (119 MB) to the hub (ethanhsuqa2@ethans-mac-mini…:spec-agent-v2-hub); 3 newer on the hub kept (Android R6 files). Pushed before the orchestrator's To do refresh: push again after it |
| storage | done | runs-storage.ts logs/dedupe pdr/aigc-watermark ios --apply (ios only: the Android R6 run is still being written): 0 MB unzipped log copies, up to 4,083 MB of identical files cloned; media prune of the older iOS runs (R2, the 12-10 recheck, the two TR verifies): 5,595 files, 9,301 MB moved to ~/.Trash/run-media-prune-20261218/pdr-spec-agent-v2/ (layout and small text kept); ios runs now 3,328 MB |
<!-- /run-tables:wrapup -->
