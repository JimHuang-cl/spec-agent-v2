# Reel Creator AI Transition · Android R6 on Galaxy A55

On December 15, 2026, PowerDirector 17.0.0 build 2612101 (TR261210-0057) ran on Stage with the PDRA test account. This report covers the 108 approved non-MUI cases. The A53 run and its filings are separate. No eBugs were filed here.

## What changed from A55 R5

- TC-013 played from the Paper Play card. TC-052 opened Recent Task after a brief spinner. TC-056 and TC-057 produced exact portrait and landscape outputs when given matching source crops. This confirms source-dependent output, without testing an Aspect Ratio control.
- TC-017 showed a 399 ms initial delay while scrubbing. The recording lacks a source timecode, so exact frame error is unknown. The earlier ticket described a sustained freeze and was verified on a newer build.
- TC-085 had two blank thumbnail slots after the two cropped sources were hidden. Both images appeared in Recent Task. Glide logged ENOENT for both original paths. This finding is limited to moved sources.
- Use caution comparing totals. Three known failures were carried, including TC-058. Four fixture gaps concern the missing Aspect Ratio selector and one concerns moderation. The Cover Story control walks test available controls with ten picks. They leave the absent 2–10 range and Aspect Ratio unverified.

## Generations and credits

All five Memory Quest tasks finished. Mean duration from the cache apply timestamp to download completion was 803.4 seconds against 300. Prices rose from 70 to 90 credits. Four Micro Cinema and four Travel Recap tasks also finished. Travel Recap used the same three distinct photos at 120 credits each. Credit Details records the charges. The account started the charged sequence at 184. The test Pro subscription added 100, a small pack added 50 and two Google Play test packs added 500 each, with no real payment. The balance reconciles as 184 + 1,150 − 390 − 192 − 480 = 272.

## Triage

[Review the A55 drafts](../../ebugs/2026-12-15-r6-a55/20261215_eBug_review_RC_17.0.0.html) and [ticket mapping](../../ebugs/2026-12-15-r6-a55/dedupe.txt). The two cards cover the blank thumbnails and the first-visit daily-credit placeholder. Review the closed 16.6.0 wording ticket DRA262608-0114 before filing. Its legacy detail query returned HTTP 500. All five ranked candidates and both open current-version matches were checked. Existing Android tickets and rulings are excluded from the cards. Findings seen on this older build alone do not establish regression after the 2612111 verification.

The format checker accepted the GPT review markers. The separate draft verifier only accepts a Claude marker, so its reviewer checks fail. Drafts keep the actual reviewer. The credits popup wording is a PM proposal.

## Editor and end state

TC-088, TC-091 and TC-094 changed from Pass in R5 to Fail. All three entries returned at 00:10/00:05, beyond the end of the project, with clip selection preserved. The project reopened at zero. The Free account ended on the Stage launcher, locale reset, volume zero. Travel Recap 04 completed and no tasks were pending. The last pull R6-d-20261215-210642 ended logcat capture.

## Coverage and usage

The [coverage page](coverage.html) found 70 control groups with executed rows, 4 blocked and 65 inapplicable. It counted 51 walked arrows by row, 1 blocked and 6 inapplicable. No dismissal was confirmed for either input. Android recorded actions.jsonl but supplied no taps.jsonl, so the page gives no matched tap proof. AI usage below comes from the run ledger. Account-wide plan changes include other activity.

## Knowledge review

> Processed I-257–260. Reset permission was already in the repository rules.  
> Updated KF-010 for build-specific picker text, KF-011 for output orientation and KP-189 for Stage prices.  
> Added KF-013 for blank My Artwork thumbnails after moving source photos.  
> Updated KF-004, KF-005, KP-067, KP-185, KP-231 and KP-247. No new disputes or supersessions.  
> knowledge.ts --check passed for 280 entries. Twelve unrelated inbox items remain.

<!-- run-tables:tally (run-log.ts report-tables: do not edit between the markers) -->
## Tally (108 rows of phase R6)

| Segment | Rows | Pass | Fail | Blocked | Inconclusive | Not run | Carried, not run (in Fail / Blocked) |
|---|---|---|---|---|---|---|---|
| R6-a | 29 | 27 | 2 | 0 | 0 | 0 | 1 |
| R6-b | 31 | 20 | 9 | 2 | 0 | 0 | 0 |
| R6-c | 35 | 24 | 8 | 3 | 0 | 0 | 2 |
| R6-d | 13 | 6 | 7 | 0 | 0 | 0 | 0 |
| **Total** | 108 | 77 | 26 | 5 | 0 | 0 | 3 |

By disposition: Fail: 17 defect, 9 question · Blocked: 5 test-data.
<!-- /run-tables:tally -->

<!-- run-tables:carried (run-log.ts report-tables: do not edit between the markers) -->
## Known failures carried forward (not run on this build)

| Case | Result | eBug (status when read) | Read | Last run in | What that run saw |
|---|---|---|---|---|---|
| TC-018 | Fail | DRA262612P0188 (Assigned) | 2026-12-15 | 2026-12-11-r2-full | After a swipe between templates the volume icon and the sound disagree: the next template can show the unmuted icon while it plays silent (and a muted icon while it plays with sound), and the first tap on its icon after… |
| TC-058 | Fail | DRA262612P0212 (BugNeedReview) | 2026-12-15 | 2026-12-15-recheck-tc058 | A colour-bar image among the ten picks is left out of the Memory Quest reel and other picks are shown twice in its place, while ten ordinary photos are all used. |
| TC-075 | Fail | DRA262612P0098 (NewCreated) | 2026-12-15 | 2026-12-11-r2-full | Going back from 「Add Text」 or 「Edit Music」 never returns to the result page: both open the full editor, and Back leaves the editor for Recent Task (DRA262612P0098, unchanged on 2612101). |
<!-- /run-tables:carried -->

<!-- run-tables:fails (run-log.ts report-tables: do not edit between the markers) -->
## Fail and Blocked, by disposition

| Result | Disposition | Case | Carried | What |
|---|---|---|---|---|
| Fail | defect | TC-018 | carried | After a swipe between templates the volume icon and the sound disagree: the next template can show the unmuted icon while it plays silent (and a muted icon while it plays with sound), and the first tap on its icon after… |
| Fail | defect | TC-027 |  | No zero-count panel or Next on Snap & Sway (DRA262612P0083). |
| Fail | defect | TC-028 |  | Panel omits the denominator (DRA262612P0090). |
| Fail | defect | TC-029 |  | Panel uses clip totals without the limit (DRA262612P0090). |
| Fail | defect | TC-033 |  | Missing zero-count panel also affects One Shot Flow (DRA262612P0083). |
| Fail | defect | TC-058 | carried | A colour-bar image among the ten picks is left out of the Memory Quest reel and other picks are shown twice in its place, while ten ordinary photos are all used. |
| Fail | defect | TC-062 |  | The task omits its ETA and the bar remains empty over 10 seconds. |
| Fail | defect | TC-072 |  | IG Reels and Instagram are missing. |
| Fail | defect | TC-075 | carried | Going back from 「Add Text」 or 「Edit Music」 never returns to the result page: both open the full editor, and Back leaves the editor for Recent Task (DRA262612P0098, unchanged on 2612101). |
| Fail | defect | TC-076 |  | Two requested destinations are absent from Share to. |
| Fail | defect | TC-079 |  | Send Feedback lacks the result screenshot. |
| Fail | defect | TC-080 |  | Average post-upload time was ~803.4 seconds, above 300. |
| Fail | defect | TC-082 |  | AI Creation still labels the card 「Cinematic Reel Creator」 instead of 「Reel Creator」. |
| Fail | defect | TC-085 |  | Two thumbnail slots remain blank in My Artwork while Recent Task shows the corresponding pictures. |
| Fail | defect | TC-088 |  | The editor returned at 00:10/00:05 instead of 00:00/00:05 (DRA262612P0191). |
| Fail | defect | TC-091 |  | The editor returned at 00:10/00:05 instead of 00:00/00:05 (DRA262612P0191). |
| Fail | defect | TC-094 |  | The editor returned at 00:10/00:05 instead of 00:00/00:05 (DRA262612P0191). |
| Fail | question | TC-017 |  | The preview initially held the same image for 399 ms after the scrub bar moved, against the assumed no-visible-lag rule (Q-7). |
| Fail | question | TC-034 |  | Unmasked photos were rejected after tapping (Q-11, DRA262612P0089). |
| Fail | question | TC-038 |  | Snap & Sway has no Language or Aspect Ratio (Q-16, fixed six stand-in). |
| Fail | question | TC-043 |  | The last photo can be removed (Q-14). |
| Fail | question | TC-045 |  | Micro Cinema has no Aspect Ratio field. |
| Fail | question | TC-047 |  | Language uses localized region names, including 中文 (台灣) instead of Traditional Chinese (Q-17, DRA262612P0115). |
| Fail | question | TC-081 |  | Names are omitted on Add Media and the result page. |
| Fail | question | TC-089 |  | Reel Creator sits after Split on the main photo toolbar instead of under Effects (Q-21, DRA262612P0088). |
| Fail | question | TC-092 |  | Reel Creator sits after Split on the overlay photo toolbar instead of under Effects (Q-21, DRA262612P0088). |
| Blocked | test-data | TC-048 |  | No Stage Aspect Ratio fixture found. |
| Blocked | test-data | TC-131 |  | No Aspect Ratio dropdown to open for Back on Cover Story or Memory Quest. |
| Blocked | test-data | TC-053 |  | No Stage range template with selectable 16:9 (TC-048). |
| Blocked | test-data | TC-055 |  | No Stage range template with selectable 16:9 (TC-048). |
| Blocked | test-data | TC-066 |  | Not run by policy: needs moderation (no photo the moderation refuses has been provided by RD) |
<!-- /run-tables:fails -->

<!-- run-tables:replay (run-log.ts report-tables: do not edit between the markers) -->
## Replay (39 rows had a replay list)

| What the result says | Rows | Results | Cases |
|---|---|---|---|
| 「Replayed from <run>」: played to the end, judged from its screenshots | 30 | 29 Pass, 1 Fail | TC-002, TC-014, TC-016, TC-024, TC-125, TC-126, TC-026, TC-127, TC-030, TC-032, TC-035, TC-036, TC-037, TC-128, TC-040, TC-041, TC-042, TC-044, TC-046, TC-049, TC-129, TC-130, TC-050, TC-063, TC-067, TC-133, TC-074, TC-078, TC-134, TC-085 |
| 「Replay stopped at step N」: finished by hand | 9 | 9 Pass | TC-008 (step 20), TC-123 (step 68), TC-025 (step 18), TC-068 (step 30), TC-070 (step 27), TC-071 (step 42), TC-073 (step 3), TC-077 (step 6), TC-135 (step 3) |
| Had a list, the result names neither: run by hand | 0 |  |  |
<!-- /run-tables:replay -->

<!-- run-tables:questions (run-log.ts report-tables: do not edit between the markers) -->
## Open questions (23: 18 determined, 5 filed)

| Question | Outcome | eBug | Settled by |
|---|---|---|---|
| Q-1 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-2 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-3 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-4 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-5 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-6 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-7 | filed | DRA262612P0091 | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-8 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-9 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-10 | filed | DRA262612P0084, DRA262612P0085 | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-11 | filed | DRA262612P0089, DRA262612P0111 | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-12 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-13 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-14 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-15 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-16 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-17 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-18 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-19 | filed | DRA262612P0087 | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-20 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-21 | filed | DRA262612P0088 | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-22 | determined |  | Figma read (figma-design, 2026-12-07) |
| Q-23 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
<!-- /run-tables:questions -->

<!-- run-tables:observations (run-log.ts report-tables: do not edit between the markers) -->
## Observations (5: 1 finding, 1 knowledge, 1 environment, 2 tooling)

| Observation | Category | Closest case | Segment | Outcome | What |
|---|---|---|---|---|---|
| O-1 | tooling | TC-008 | R6-b | none: History is expected to be empty after reset. Manually completed controls and resumed at step 67. | R6-a-01 stopped at step 20 because Recent Task had no cards after pm clear. |
| O-2 | finding | TC-008 | R6-b | ebug: ISS-RCAT6A-02 | First visit to My Credits showed “-- free credits are available daily. |
| O-3 | knowledge | TC-028 | R6-b | knowledge: KF-010 correction submitted via knowledge inbox, differing builds 2612101 and 2612111 | Snap & Sway contradicts KF-010 tip after first pick on A55 2612101: mediaPickerStoryboardTip reads “1 clip selected”. |
| O-4 | environment | TC-080 | R6-c | none: Server prices are variable. Recheck the displayed price immediately before future charges. | At 19:25:49 Memory Quest preview still advertised 70 with balance 74. |
| O-5 | tooling | TC-094 | R6-d | none: Coverage report labels row-based counts explicitly. A new tap capture would need an instrumented run. | Android actions.jsonl exists but taps.jsonl was not written. |
<!-- /run-tables:observations -->

<!-- run-tables:time (run-log.ts report-tables: do not edit between the markers) -->
## Time

| Segment | Test time |
|---|---|
| R6-a | 0h 24m |
| R6-b | 0h 18m |
| R6-c | 1h 56m |
| R6-d | 0h 38m |
| **Total** (with the time before the first case and after the last) | 3h 17m |

Wall 3h 17m (2026-12-15T09:50Z → 2026-12-15T13:07Z) · idle 0h 00m in 0 gap(s) over 15 min (`run-log.ts time`).
<!-- /run-tables:time -->

<!-- run-tables:usage (run-log.ts report-tables: do not edit between the markers) -->
## AI usage

| Segment | Made with | Model | AI steps | Input | Cache write | Cache read | Output | Weighted |
|---|---|---|---|---|---|---|---|---|
| R6-a | Codex | gpt-6.3-astra | 96 | 0.12 M | 0.00 M | 7.43 M | 0.02 M | 0.99 M |
| R6-b | Codex | gpt-6.3-astra | 90 | 0.10 M | 0.00 M | 7.22 M | 0.01 M | 0.90 M |
| R6-c | Codex | gpt-6.3-astra | 174 | 0.15 M | 0.00 M | 19.35 M | 0.02 M | 2.24 M |
| R6-d | Codex | gpt-6.3-astra | 167 | 0.19 M | 0.00 M | 21.04 M | 0.02 M | 2.45 M |
| wrap-up | Codex | gpt-6.3-astra | 43 | 0.06 M | 0.00 M | 8.63 M | 0.01 M | 0.99 M |
| **Total** | Codex | gpt-6.3-astra | 570 | 0.62 M | 0.00 M | 63.66 M | 0.07 M | 7.57 M |

Weighted: input-token equivalents by each model's own price ratios (Codex input 1, cache write 1, cache read 0.1, output 8; Claude input 1, cache write 1.25, cache read 0.1, output 5). A message counts for the segment of the next case recorded after it. Assumed, not set by the team: Codex: GPT-5 price ratios, scale 1 against Claude.
<!-- /run-tables:usage -->

<!-- run-tables:wrapup (run-log.ts report-tables: do not edit between the markers) -->
## Wrap-up steps

| Step | State | Note |
|---|---|---|
| logs | done | the last log pull, the live capture stopped (the platform file, step 7) |
| ebug-drafts | **not done** | Two cards written and format check passed. verify_ebug_drafts.py rejects GPT review markers, requiring Claude. |
| ebug-dedupe | done | the whole-pool dedupe, every candidate read (ebugs.md step 3) |
| ebug-review-page | done | Opened in parent browser pane. Rendered at 320–1100 px in Chrome, including 600 px with all sections open. |
| questions | done | every Open question settled in question-status.json (ebugs.md step 1) |
| coverage | done | the coverage page built, its counts in the report (run.md › Tap log and coverage proof) |
| knowledge | done | the knowledge inbox and the observations processed (run.md › Knowledge during a run) |
| usage | done | time and AI usage read and written in the report (run.md › Time and token summary) |
| todo | done | the To do summary refreshed (whats-next skill) |
<!-- /run-tables:wrapup -->
