# Why the rules exist

Provenance for the rules in this skill and its references: who asked, which request recorded it and what went wrong.
Not needed to analyse a spec or run a table; read it when a rule looks arbitrary or someone proposes dropping one.
Add a line here, not in the instructions, when a rule changes. `scripts/skill-lint.ts` does not check this file, so
it may name products, features, tickets and requests.

Unless a feature is named, `REQ-` ids are from `library/pdr/ai-mini-drama/requests.md`, where the skill was first
written. 「R1」, 「A2」, 「P9」… are that feature's run rounds and phases. On 2026-12-01 the product, feature, ticket
and request names were moved out of the skill files into this file and `library/<product>/profile/spec-agent-v2.md`.

## SKILL.md

| Date | Rule | What showed it |
|---|---|---|
| 2026-12-07 | run: segments cut by what each row needs, not by Section | Reel Creator AI Transition Android R1: TC-050 (a fixed-ratio template, step 2 checks the generated result) sat in the Preview-page segment R1-b, while generations ran only in R1-c, so its step 2 had to wait a segment |
| 2026-12-04 | Started from a Jira ticket: its PM and Design links, text and attachments are the spec (`jira-ticket.ts`, reading-the-spec › *Jira ticket as the spec*) | User, with PDRA-700 / PDRA-701 (Reel Creator templates): the ticket's 「Figma PM Spec」 and 「Figma Design Final」 fields carry the links the description leaves out |
| 2026-10-22 | New rows go where they belong; rounds list changed rows in their stage segments | User, REQ-033 (rounds also REQ-034) |
| 2026-10-22 | Every annotation traced; Hidden clauses and Variants grids (`check.ts`) | User, REQ-032 (clarifies REQ-031) |
| 2026-10-27 | What this repo is for: thorough analysis, a run that does not drain tokens | User, REQ-036 |
| 2026-10-27 | Keep refining the analysis itself; no comparison during an analysis | User, REQ-037 (replaces REQ-031) |
| 2026-10-27 | Second platform's rows are read against that platform's controls | 13 Android rows named iOS Pink, Developer Server or Log stage timings |
| 2026-10-28 | Every control traced, every input dismissed (`control-trace.json`) | User (relayed request), REQ-038 |
| 2026-11-10 | Chinese copy of the Open questions (`questions.zh-Hant.json`) | User, `phd/cutout` REQ-004 |
| 2026-11-11 | One source for both platforms | `phd/batch-editing` REQ-011: Android, read from 「UI UX flow 2.pdf」, kept Q-16 (「All」 states) and Q-17 (strip in Curve / HSL) open with wrong assumptions while iOS had the PM Figma rules (22 spec agent v1 cases missed or contradicted) |
| 2026-11-23 | Removed or reversed rules: search every row for the wording | `pdr/aigc-watermark` REQ-010: v2 removed the spoken clip (R-017, R-032 – R-036) and fixed the rows citing those IDs, but TC-128 (iOS TC-126) cited only R-030 and still expected the clip |
| — | A draft built by script keeps `build-draft.ts` | First example: `library/pdr/ai-mini-drama/ios/drafts/20261021-150855/` |

## references/analysis.md (passes 1–8, standing inputs, value check, verdict rules)

| Date | Rule | What showed it |
|---|---|---|
| 2026-10-27 | Pass 1: the confirming edge of a dialog needs its own row | No row confirmed a History delete until the Android cross-check found it |
| 2026-10-27 | Pass 2: each job's own status line; what a retry brings back; no result claimed early | The video job borrowed the outline's status line; Try again returned an outline without characters; 「Created the complete storyboard」 came before Generate |
| 2026-10-22 | Pass 2: Error classes grid | User, REQ-030: the scene-video 4xxx / 5xxx rows were missed until 10/22 because one failure column hid them |
| 2026-10-27 | Pass 3: each option once, in the spec's order | 「Other」 listed twice |
| 2026-10-27 | Pass 4: a random pick is drawn several times | 「Surprise me」 from 10 strings |
| 2026-11-12 | Pass 4: Ranges and lookup bands, both outer ends | User, `pdr/video-enhance` REQ-015: Android R1 took 24, 30, 31, 50, 60, 61, 120 and 240 fps (TC-052 – TC-055) but never 1 fps, where the app selects no fps and disables every fps chip |
| 2026-11-12 | Pass 4: During a gesture (recording, several moments) | User, `pdr/video-enhance` REQ-015: R1 passed four such rows (TC-042, TC-214, TC-216, TC-215) from one screenshot each; another tool's recording showed the Preview stuck on older frames mid-drag |
| 2026-11-12 | Pass 4: Scenarios, not only rules | User, `pdr/video-enhance` REQ-016: the 11/10 tables matched all 271 spec agent v1 cases by rule, but about 120 per platform ran only some of their scenarios (price at 1 s and 3.2 s only, the body dragged one way, 29 / 59 / 119 fps never opened) |
| 2026-10-22 | Pass 7: a Design frame older than the newest PM spec file loses to it | User, REQ-029: Design 1016 「Chat navigation」 lost to PM Spec 20261021; earlier answers decided by board dates (Q-12, REQ-028) stand |
| 2026-11-13 | Pass 7: Design first; a newer PM proposal counts as newer | User, `pdr/video-enhance` REQ-018: the Timeline paste-back of PM D4 (9/29) stays over the undated Design routing note |
| 2026-10-22 | Pass 8: Exits × stages | User, REQ-030 |
| 2026-10-27 | Pass 8: a failed job is a stage; sheets with their own exits | O-4 (outline failed before any outline exists); only Cancel → Leave anyway had a row for Finish your characters |
| 2026-10-28 | Pass 8: Android system Back on every screen | User, REQ-051 |
| 2026-11-25 | Every Open question gets an observing row | `pdr/video-enhance` Q-14 said 「No row asserts it」 and stayed open through three runs |
| 2026-11-03 | Standing input 6: domain rules cited `[KB: …]` | First example cited was `[KB: KP-004]` |
| 2026-11-12 | Value check 4: look for a free route first | User, `pdr/video-enhance` REQ-015: R1 parked TC-097 (buy credits → back to the panel) as 「needs purchase」; another tool bought the same pack at no charge and found the app returns to My Credits, not the panel |
| 2026-10-21 | Verdict rule 6: template journeys Blocked | REQ-019: the user was asked not to run that many full generations (now in the PowerDirector profile) |
| 2026-11-11 | Verdict rule 9: One-way state orders the run | User: `pdr/video-enhance` R1 TC-013 turned the Demo page off, so TC-014 was Blocked |

## references/analysis-variants.md (passes 9, 10, 10b)

| Date | Rule | What showed it |
|---|---|---|
| 2026-10-22 | Pass 9: Hidden clauses | User, REQ-032: TC-097 checked 「No captions」 but not "STT not run" |
| 2026-10-22 | Pass 10: a row per variant | User, REQ-032: TC-218 stood for three tiers |
| 2026-11-27 | Pass 10: Every drawn appearance is a variant | `pdr/christmas-new-year-sale` DRA262611P0331: v2 split dark / light only for the Launcher banner, whose PM line said 「dark / light」; the IAP page, drawn as IAP_year dark and light, kept one row whose 「seasonal background」 passed a navy dark-mode card seen in light mode in R2 |
| 2026-11-27 | Pass 10: Every copy of a screen is read; Expected Results name the look | User: the board drew two frames both named 「IAP_year」 side by side and the analysis read one |
| 2026-11-26 | Pass 10: Languages reach every text screen | `pdr/christmas-new-year-sale` REQ-009: v2 gave the 27 languages only to the interstitial the 多國文案 sheet covers; the Not Enough Credit dialog had English rows only |
| 2026-11-04 | Pass 10: A setting's values are variants too | `pdr/video-enhance`, the spec agent v1 comparison of 2026-11-04 (TC-VE2-171, 172, 185–220): no row generated with Professional, Sharp, 60 / 120 fps, 720p or 4K, and none checked the saved file |
| 2026-11-10 | Pass 10: Every combination | User, `pdr/video-enhance` REQ-008: 2 Modes × 2 styles × 3 fps × 3 resolutions = 36 rows; the spec agent v1's 36 combination cases (TC-VE2-185–220) and 36 price cases (TC-VE2-114–149) had only 6 value rows against them |
| 2026-11-18 | Pass 10: A category rule names a control only where each member has it | User, `pdr/aigc-watermark` REQ-003: R-024 (PM 「Image 類 … Full Editor」) put 「Tap Full Editor」 in AI Art's TC-046, but AI Art has no 「Full Editor」 (KP-090), and it was drafted as a bug |
| 2026-11-11 | Pass 10b: Control states | `phd/batch-editing` REQ-011: Android TC-153 stood for eleven state checks (spec agent v1 ADJUSTMENT-ALL-* and CROP-ALL-*); DR-05g changed in place on 2026-11-11, one character |
| 2026-11-12 | Pass 10b: folding a panel keeps its values | `phd/batch-editing` REQ-013, missed until the Figma Agent's `curve-collapse` / `hsl-collapse` |

## references/analysis-controls.md (passes 11, 12) and spec-agent-v1-comparison.md

| Date | Rule | What showed it |
|---|---|---|
| 2026-10-28 | Pass 11: Every control | User (relayed request), REQ-038 |
| 2026-11-04 | Pass 11: Twins | `pdr/video-enhance` TC-VE2-020, 022, 110, 111, 157, 158, 242, 256, 258: every row dragged only the right trim handle |
| 2026-11-04 | Pass 11: Role from the screen, not the name | `pdr/video-enhance` TC-VE2-159–161: the playhead drag control (`round/ic_btn_drag` under the 「00:00」 bubble) was traced as the trim handle, so no row scrubbed the playhead |
| 2026-11-26 | Pass 12: values read from the entry's input | Video Enhance read the wrong fps from a timeline clip |
| 2026-11-26 | Pass 12: one question per real unknown | The first drafts of 2026-11-26 had 42 「the same as the primary?」 questions |
| 2026-11-27 | Pass 12: the toolbar sheet is read for the table's own platform | The Android AIGC Watermark table wrote 12 rows for 「AI Remove (4/E IOS)」 (TC-214 – 225), and DRA262611P0341 reported it missing on Android; sheet: KP-107 |
| 2026-10-27 | Spec agent v1 comparison on request only | User, REQ-036 / REQ-037; replaces REQ-031 |
| 2026-11-04 | Comparison page: never stack a summary over an older page's lists | Video Enhance's 「after the rerun」 page still listed the 50 old gaps; the reference design is `library/pdr/ai-mini-drama/ios/comparisons/20261027_spec-agent-v2-vs-spec-agent-v1.html` |

## references/reading-the-spec.md and figma-inventory.md

| Date | Rule | What showed it |
|---|---|---|
| 2026-11-03 | Step 3: White annotations | `phd/ai-background`: the PM page's notes were white text and rendered blank |
| 2026-10-27 | Step 4: screen and sheet titles come from Design | 15 Android rows said 「Change Characters」 from the PM where the Design and the app say 「Choose Character」 / 「Choose for {name}」 |
| 2026-10-29 | Step 4: a note's scope is the screen and path its heading names | PDRA reviewer (Jane, relayed by the user), REQ-055: 「10/12 update - Scene 編輯頁的「地點圖片」」 is a rule for the Scene edit page, not for the chat storyboard (DRA262610P0345 was not a bug); 「Full Edit 重新生成後返回」 is for regenerating from Full Edit, not for a new generation asked in chat |
| 2026-10-22 | Step 8: Figma frames newer than the PDF | User, REQ-030: the 10/19 Design PDF stopped at the 1014 updates; three 1016 frames were only in Figma |
| 2026-11-27 | Step 8: Same page, several copies | User, `pdr/christmas-new-year-sale` DRA262611P0331: v2 of the Christmas table read one of the two 「IAP_year」 frames and missed the light-mode card |
| 2026-10-22 | Step 9: Trace every annotation | User, REQ-032: the PM note 「只送 crop 後的圖」 was read by OCR (low-confidence) and never became a requirement |
| 2026-10-29 | Step 9: Follow every link | User, REQ-058 (MX board `mx-a-right`, ③ Credit Charging Table) |
| 2026-11-03 | Step 9: a file the spec only names is a link | `phd/creative-reel` Q-21: the title 「spec 依帳本 spec-draft/reel-creator.decisions.md」 was read as a label and the ledger it names never asked for |
| 2026-10-28 | Step 10: the Figma inventory | User (relayed request), REQ-038 |
| 2026-10-22 | Step 10: a close-up as wide as a phone and 300 pt or taller is a panel | REQ-030 |
| 2026-10-28 | Step 10: PM and MX too | User, REQ-052 |
| 2026-10-28 | Step 10: totals count groups, not copies | User, REQ-040 |
| 2026-10-28 | Step 10: the Design's iPhone frames count for Android | User, REQ-050 |
| 2026-10-28 | Step 10: Review before tracing | User, REQ-041 |
| 2026-10-29 | Step 10: `kind` and `merge` overrides written by hand | User, REQ-053 |
| 2026-11-04 | Step 10: What is drawn over a board | User, REQ-078: PM board 11's X → dialog arrow was missed |
| 2026-11-04 | Step 10: Board warnings (`board-lint.ts`) | User, REQ-079 |
| 2026-11-17 | Step 10: a PM arrow drawn between two phones is set `flow: true` | `phd/creative-reel`: 7 of 10 PM arrows were read as pointers; 13 controls read of 59 |
| 2026-11-03 | Step 10: a PDF-only spec keeps committed region images | User, `phd/ai-background`: the PM boards showed blank on the coverage page |
| 2026-11-04 | Figma-only spec | User; first used for `phd/i2v-reuse`, PM page 6336:3478 |
| 2026-11-19 | Figma-only spec: `SPEC:` is PM, `Guideline:` is Design | User, `phd/i2v-reuse` REQ-009: SPEC = PM page 6336:3478, Guideline = Design page 4701:15518 |
| 2026-11-11 | No Figma access: Another table read Figma | `phd/batch-editing` REQ-011 |
| 2026-12-08 | Each platform is its own feature: a spec, ticket, ruling or answer for one platform changes only its table; the only link is a new table starting from the other's rows; `check.ts` no longer asks a PDF-only table to read the other's Figma | User. `pdr/aigc-watermark` REQ-025: the PM ruling on iOS ticket PDRIOS-722 was drafted into the Android table too (draft 20261207-160000), under the 2026-11-11 *One source for both* rule; the user: iOS and Android are different features |
| 2026-12-07 | Jira ticket as the spec: comments are spec, read again on every update; `jira-ticket.ts` writes them | `pdr/aigc-watermark` REQ-025: PM's PDRIOS-722 comment of 2026-10-01 (metadata in every feature) was never read, because the spec set kept only the description; Q-13 asked PM a question already answered there and Android filed DRA262611P0322 on it |

## references/run.md and run-android.md

| Date | Rule | What showed it |
|---|---|---|
| 2026-10-19 | Setup tools (`app-setup.ts`) | Adapted from the user's AT_PDRi suite at `~/Desktop/PDRA AT QE/AT_PDRi` |
| 2026-10-20 | Scripts over hand-driving (`waitfor`, `pink`, `do`, `tapif`) | User: P1 used 4,731 device commands, 2,208 of them `els` |
| 2026-10-21 | Wi-Fi may be toggled for offline cases | User, REQ-020 |
| 2026-10-22 | Rounds | User, REQ-033 / REQ-034 |
| 2026-10-27 | Keeping WDA alive | User: P9 lost a segment when an 18-hour-old WDA died and the phone locked, and the phone later stopped trusting the QA certificate |
| 2026-10-28 | Tap log and coverage proof | User, REQ-038; tap matching by score, REQ-040 |
| 2026-10-29 | Fresh-install cases off on the QA iPhone | User: PowerDirector cannot be installed again there (PowerDirector profile) |
| 2026-11-03 | Knowledge during a run: an observation names the entry it contradicts | First example was `O-3 contradicts KP-002` |
| 2026-11-11 | Every brief names the run folder (tokens counted in full) | `pdr/video-enhance` R2 lost a quarter of its messages to the span filter |
| 2026-10-21 | Run step 9 / verdict rule 6: template journeys Blocked | REQ-019 |
| 2026-10-30 | Android: Drags taken as taps (`fingerdrag`) | REQ-066 (RD / reviewer check of DRA262610P0335 / P0336: both were Appium limits): the AI Mini Drama description box opened its editor instead of scrolling |
| 2026-10-30 | Android: app language by `launch --lang` | User, REQ-063 |
| 2026-11-03 | Android: Debug info and session export | User (RD), REQ-068; the A7 blueprints for DRA262610P0420 / P0421 were lost to the A7-j reinstalls |
| 2026-11-06 | Android: New messages below the screen (`--bottom`) | User, REQ-107: the AI Mini Drama chat pins the sent message to the top (R-250, R-485; ↓ R-088, R-274); seen on 2611061 |
| 2026-11-12 | Android: Judging a drag from a recording | User, `pdr/video-enhance` REQ-015: R1 passed TC-042 / TC-214 / TC-216 / TC-215 from one screenshot each while another tool's recording showed the Preview stuck on older frames mid-drag |
| 2026-11-09 / 11-12 | Android: tier without a sign-in | User, `phd/swipe-collage` REQ-010, KP-131, KP-106 (PhotoDirector profile) |
| 2026-10-27 | Android: Debug controls | Rechecked on PowerDirector 16.8.0 build 2610212 (PowerDirector profile) |

- **Nothing left running at a run's end (2026-12-11).** After the Reel Creator AI Transition and Opus MUI runs
  (Android, A55) the user found four Monitor waits and two walk subagents still listed 16 h after their replies, and
  eight `adb logcat` captures still writing into finished run folders (the oldest 6 days, one into a folder already
  in the Trash, two on the second phone from a Video Enhance verify run). Cause: `pull-logs` always restarted the
  capture, no step stopped it, and each run folder kept its own pid file, so a new run never saw the old capture;
  segment subagents armed waits and replied without stopping them. Fix: `pull-logs --end`, `logcat start` / `stop
  --all` clear leftover captures of the phone, and the segment brief and phase wrap-up end with nothing running.

## references/ebugs.md, mui.md, formats.md, zh-copy.md

| Date | Rule | What showed it |
|---|---|---|
| 2026-10-29 | ebugs step 1: Spec basis check | PDRA reviewer, REQ-055: batch A2 had 4 invalid entries of 40 |
| 2026-11-11 | ebugs step 1: A visible defect is filed, not held | User: `pdr/video-enhance` TC-011, TC-201, TC-046, TC-217 were held in R1; the held-on-purpose example is TC-013's tick saved on ‹; the undecided strings were Q-1 and Q-2 |
| 2026-11-11 | ebugs step 1: only the named Design source | User, `pdr/video-enhance` REQ-010 |
| 2026-11-25 | ebugs step 1: a question no row fails on is still filed | `pdr/video-enhance` R1–R3 left Q-14 and Q-21 unfiled because nothing failed on them |
| 2026-11-30 | ebugs step 2: Red box on every frame, on the API route too | The PDR Android batches of 2026-11-17 – 11-27 (AIGC Watermark, Video Enhance, Cinematic Reel, Recent Task) were filed over the API with unboxed frames because this step was only in the web-form route; the 2026-11-30 Recent Task MUI batch was the first boxed on this route |
| 2026-11-19 | ebugs step 3: Whole pool | `pdr/video-enhance` Android R2: the batch searched 90 of 182 tickets (only Short Descriptions containing 「AI Video Enhance」, not 「Video Enhance」) and the word-overlap ranking scored the rewordings at 0–20 %, so DRA262611P0115 and P0113 were drafted again as ISS-VEA-36 / 42; `dedupe` now also searches the name without 「AI」 |
| 2026-11-24 | mui §1: product language list; no sheet | User: PowerDirector has 27 languages (ENU the base, 26 tested) and no translation sheet |
| 2026-12-01 | mui §2: Right-to-left languages keep the English layout | User; PowerDirector KP-151 |
| 2026-11-24 | mui §4: Short Description examples | Written on `PDR-A 16.9.0 - [AIAgent][MUI] Video Enhance: …` |
| 2026-10-21 | formats: `[Build: …; Req: …]` | First example cited REQ-021 |
| 2026-10-22 | formats: a later row can sit between earlier ones | REQ-033 |
| 2026-12-04 | run: tokens count per feature path, not bare run folder name | Reel Creator Opus and AI Transition both ran `2026-12-04-r1-full` at once; each Progress page counted the other run's session (154 and 95 messages) |
| 2026-12-04 | run: one calibration, `library/usage-calibration.json`, for every feature; the per-feature copies removed | User. Both new Reel Creator features had no hand-made copy, so their 5-hour and weekly estimates were blank |
| 2026-12-07 | ebugs: the review page's TRCode box starts with the TR of the build the run tested | User. The Reel Creator Opus R1 page (TR261204-0027 in `review.json`) came out with an empty box: with no earlier filed batch the page blanked it, and with one it showed the earlier batch's TR |
| 2026-12-07 | ebugs: `dedupe.txt` lines written `<code>⇥<what>⇥<case IDs>`; a first batch's filing defaults come from the product's newest batch | User. Reel Creator AI Transition R1 wrote its 11 same-OS matches as sentences (`… (TC-001, TC-082) — DRA262612P0081`), which the Results page could not read, so every matched Fail row showed 「No eBug linked」 (`results-page.ts` now reads that form too). The same batch's review page showed Creator 「needed」 because the feature had never filed, although Reel Creator Opus had filed on the same TR by ETHAN_HSU that day (`ebug-defaults.ts` falls back to the product). |
| 2026-12-07 | summary: the Dashboard's 「What's next」 tab is written by an agent from `summary.ts … facts` and saved with `save` | User asked for a first Dashboard tab saying what is to be completed next per ongoing version and for AT, kept current although only Claude or Codex can write it, with comments from any reader |
| 2026-12-07 | summary: a draft names the facts fingerprint it was written from (`written_from`) and `save` refuses it once the facts moved on; sentences give dates, never day counts (a review of the tab found 「Up to date」 could be stamped on facts the writer never saw, and 「in 9 days」 going stale) | `whats-next/SKILL.md`, `scripts/lib/summary.ts` |
| 2026-12-07 | run: the wrap-up's last step refreshes the Dashboard's summary with the `whats-next` skill; versions past GM and versions with no table or draft are left out | User: the summary should be refreshed by a skill each time an agentic run completes; a GM-passed version, and one with no cases and no build, do not belong in it |
| 2026-12-08 | run: `run.md` holds what is true on every phone; the iPhone's device detail (WDA upkeep, `app-setup.ts`, the debug-overlay commands, log pull) moved to `run-ios.md`, beside `run-android.md`; a segment reads `run.md` and its platform's file only | User asked whether a run of a skill carries a lot of information from unrelated products or platforms, then to apply the split. `run.md` was the iOS guide and the shared rules in one 35 KB file, so every Android segment read WebDriverAgent and TestFlight detail it could not use |
| 2026-12-08 | the team preferences moved from `AGENTS.md` (37 KB, loaded by every session) to `preferences/<topic>.md`, read when that kind of work starts; `AGENTS.md` keeps the rules for every session and the index; `skill-lint.ts` also holds one platform's tooling out of shared reference files; every skill reads the knowledge brief and parks what it learns | Same request (user: 「apply all of them, also considering knowledge … included every time something is ran and relevant information is gathered」) |
| 2026-12-09 | Run step 3: helper scripts go in `<run dir>/tools/`, with a header, relative paths, named in the results, committed, promoted on second use | User asked how a run decides to write helper scripts; the 17 found had no rule and several held a stale absolute checkout path |
| 2026-12-09 | Run step 3: a few round trips per case (record + next case in one `do`), and `look` montages in place of full screenshots | User asked why the R1-b run without scripts used about 22 % less AI than the run with them. Cache reads of the context were 81–84 % of both runs' cost, so the number of calls decides it: the scripted segment made 188 calls (69 with 1–4 phone commands, 16 only recording a result, 33 full-size screenshot reads) against about 93 (results recorded in the same call as the next case's steps, downscaled montages read once per case). The no-scripts run was slower because its helpers re-read the page and screenshotted before every tap and had to be written and fixed |
| 2026-12-09 | Run step 3, *Safe batches*: `tap`/`hold --on`, `do` refuses an inline coordinate press after a screen change with no check; `waitfor` over fixed waits; helpers only through the device scripts; `run-calls.ts` round-trip audit at each segment end | User: use scripts, let the agent write its own, no wasted commands, and no side effect from grouping steps, at the same speed or faster. 30 of the 52 `do` lists in the scripted R1-b run pressed coordinates right after a tab switch or another press with nothing proving the screen; that run spent 450 s in fixed waits; the no-scripts run's own adb helper lost 10 tap records |
| 2026-12-10 | Run step 3 › *Run format*: the old format (R1, R3) is the standard; *A few round trips per case*, *Safe batches*, the *Round-trip audit* and the `do` refusal of unguarded presses removed | User, `pdr/reel-creator-opus` REQ-019: R2 (batching rules) against R3 (old format), segments a and d: same results, the old format 87 min / 6.8 M tokens against 104 min / 7.3 M; batching helped only on a known path (3.1 vs 4.3 calls per case) |
| 2026-12-10 | run-ios.md: `device.ts restart` keeps a live WDA under 3 h (`--force` restarts), `status` / `start` print the WDA profile expiry, `start` sets `allowProvisioningUpdates` | User asked why WDA was gone and the phone had to re-trust the certificate with the passcode. 2026-12-09 18:53 (aigc-watermark iOS R2-k start): a restart's WDA failed to initialize, the XCUITest driver (10.8.0, driver.js quitAndUninstall) uninstalled WDA, the only app of the free "qa qa" team on the phone, and the next launch was refused as not trusted. Every restart rebuilt and reinstalled WDA (11 in the run). REQ-029 |
| 2026-12-10 | run.md › *Time and token summary*, Progress and Design: usage only as a share of a 6.25× Team seat; the seat is fixed (no `--seat`, no `settings.ts seat N`, no picker in Settings, no Seat column) and every new reading is stamped 6.25 | User: "Only use 6.25x and show 6.25x numbers. no more 1.25x or 1x numbers. everything should be 6.25x number". Since 2026-12-08 the pages gave the 6.25× share as the big number with the same figure for a 1× account as small text, the tables had a Seat column and the notes spoke in 1× units; stored `usage.jsonl` rows keep their `proMultiplier` and are converted |
