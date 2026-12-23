# Reel Creator AI Transition · Android R8 · 16 December 2026

The approved 108 non-MUI cases on PowerDirector 17.0.0 (2612101, TR261210-0057) produced **74 Pass, 27 Fail and 7 Blocked** on the Samsung Galaxy A55 SM-A5560, Android 17, Stage, shared PDRA account. Three failures were carried without execution. No eBugs were filed or changed.

## Changes since R7 on the same build

- **TC-085** failed after the source photos for Micro Cinema 05 and 04 were moved. My Artwork showed two empty slots, yet both thumbnails were visible inside Recent Task. Restoring the album and revisiting My Artwork filled both slots. Glide logged ENOENT for both original paths. R7 kept the originals in place.
- **TC-013** captured a 67 ms black flash (DRA262612P0092, verified fixed in 2612111). **TC-054** had an extra Memory Quest failure after upload, with only a help prompt. The 90-credit debit at 16:44 was refunded at 17:01 (DRA262612P0216).
- **TC-071** failed once in two attempts. The notification led to Launcher after an error on Micro Cinema 02. History opened the reel. The next attempt on 04 succeeded. Both logs contained the same URI exception, so that line alone does not establish cause. The transfers took 28.9 s and 1.42 s respectively. DRA262612P0217 was verified on newer build 2612151.
- **TC-072 and TC-076** moved from Fail to Blocked during review. Android package inventory found no Instagram on the A55. KP-273 documents that unavailable destinations are hidden. The two destinations could not be exercised and the YouTube picker was left without choosing an account. Original evidence and recording times were preserved.

## Findings and limits

Five successful Memory Quest runs averaged **790.94 s after upload**, over the 300 s target (DRA262612P0190). All four Travel Recap reels reached the completion notice in about 214, 206, 255 and 208 seconds from Generate. Each showed a brief Retry before processing without intervention and charged 120 once. A Google Play test pack added 500 during editor setup. A separate shared-account pack added 50, and a 90-credit debit and refund cancelled out. The balance went from 187 to 257 over R8-d.

All three editor returns after generation showed 00:10/00:05 with clips and selection preserved. DRA262612P0191 was verified on newer 2612151. These observations on 2612101 do not test the newer fixes. The AI Magic card retained its old name. Photo and PIP Photo still presented the tool beside Split.

Stage had no 2–10 photo template or configurable Aspect Ratio. Cover Story stood in for entry-control checks, with a ten-file minimum and Language only. Aspect Ratio remained untested. Four settings cases were blocked, as were two Instagram cases and the missing moderation fixture. TC-085 replay finished the five required captures through command 32. The later pack purchase embedded in the generated flow was excluded. The required pack was verified separately on a test sheet.

## Review and coverage

[ISS-RCAT8-01 review](../../ebugs/2026-12-16-r8/20261216_eBug_review_Reel-Creator-AI-Transition-R8_17.0.0.html) updates the evidence for unfiled ISS-RCAT6A-01. Review as one finding. Live Android search covered 69 My Artwork and 222 Reel Creator titles. The format gate passed with zero warnings or errors. The secondary verifier rejected the GPT reviewer marker because its two checks require Claude. The review page was checked at 375, 600 and 1100 px with details expanded.

[Coverage](../../coverage.html) counted 63 of 139 control groups by executed rows, 11 blocked and 65 inapplicable. Of 58 arrows, 51 were walked, one blocked and six inapplicable. Android recorded actions but provided no tap screenshots or independent input dismissal count. Zero matched taps does not mean the controls were untouched.

I-269 updated KF-013 and added KF-014. The knowledge review also updated KF-006 and KP-093/100/173/264/268. The run ended in VIP Benefits after restoring zh-Hant-TW. Volume was 0, Pro showed 257 credits, the source album was hidden again and Travel Recap 04 was complete. The last pull was R8-d-20261216-190007 with capture stopped.

## Reading the measurements

See [case-level usage](usage-by-case.csv) for intervals to the original record times, including setup and wrap-up. Use the Codex ledger for R8. The Claude rows below are concurrent activity attributed by the pages server and should be kept separate. Account percentages reflect all account activity. The automatic time calculation labels the 16:44:52–17:01:34 gap idle even though it overlaps a failed generation wait. Its test-time column is not a measurement of hands-on work.

<!-- run-tables:tally (run-log.ts report-tables: do not edit between the markers) -->
## Tally (108 rows of phase R8)

| Segment | Rows | Pass | Fail | Blocked | Inconclusive | Not run | Carried, not run (in Fail / Blocked) |
|---|---|---|---|---|---|---|---|
| R8-a | 29 | 26 | 3 | 0 | 0 | 0 | 1 |
| R8-b | 31 | 20 | 9 | 2 | 0 | 0 | 0 |
| R8-c | 35 | 22 | 8 | 5 | 0 | 0 | 2 |
| R8-d | 13 | 6 | 7 | 0 | 0 | 0 | 0 |
| **Total** | 108 | 74 | 27 | 7 | 0 | 0 | 3 |

By disposition: Fail: 19 defect, 8 question · Blocked: 7 test-data.
<!-- /run-tables:tally -->

<!-- run-tables:carried (run-log.ts report-tables: do not edit between the markers) -->
## Known failures carried forward (not run on this build)

| Case | Result | eBug (status when read) | Read | Last run in | What that run saw |
|---|---|---|---|---|---|
| TC-018 | Fail | DRA262612P0188 (Assigned) | 2026-12-16 | 2026-12-11-r2-full | After a swipe between templates the volume icon and the sound disagree: the next template can show the unmuted icon while it plays silent (and a muted icon while it plays with sound), and the first tap on its icon after… |
| TC-058 | Fail | DRA262612P0212 (Assigned) | 2026-12-16 | 2026-12-15-recheck-tc058 | A colour-bar image among the ten picks is left out of the Memory Quest reel and other picks are shown twice in its place, while ten ordinary photos are all used. |
| TC-075 | Fail | DRA262612P0098 (NewCreated) | 2026-12-16 | 2026-12-11-r2-full | Going back from 「Add Text」 or 「Edit Music」 never returns to the result page: both open the full editor, and Back leaves the editor for Recent Task (DRA262612P0098, unchanged on 2612101). |
<!-- /run-tables:carried -->

<!-- run-tables:fails (run-log.ts report-tables: do not edit between the markers) -->
## Fail and Blocked, by disposition

| Result | Disposition | Case | Carried | What |
|---|---|---|---|---|
| Fail | defect | TC-013 |  | A black preview appears for 67 ms before the cover. |
| Fail | defect | TC-018 | carried | After a swipe between templates the volume icon and the sound disagree: the next template can show the unmuted icon while it plays silent (and a muted icon while it plays with sound), and the first tap on its icon after… |
| Fail | defect | TC-027 |  | The zero-pick panel and disabled Next are missing (DRA262612P0083). |
| Fail | defect | TC-028 |  | The panel reads 「1 clip selected」 instead of Select 6 photos (1/6), DRA262612P0090. |
| Fail | defect | TC-029 |  | Panel reports clips without the photo target (DRA262612P0090). |
| Fail | defect | TC-033 |  | Zero-pick count panel missing (DRA262612P0083). |
| Fail | defect | TC-054 |  | The first funded Traditional Chinese Memory Quest failed after all ten uploads and required a new generation. |
| Fail | defect | TC-058 | carried | A colour-bar image among the ten picks is left out of the Memory Quest reel and other picks are shown twice in its place, while ten ordinary photos are all used. |
| Fail | defect | TC-062 |  | Memory Quest never showed minutes remaining and the progress bar stayed empty for 14 minutes. |
| Fail | defect | TC-071 |  | One of two completion notification taps dropped the user on Launcher with “An error has occurred” instead of the reel. |
| Fail | defect | TC-075 | carried | Going back from 「Add Text」 or 「Edit Music」 never returns to the result page: both open the full editor, and Back leaves the editor for Recent Task (DRA262612P0098, unchanged on 2612101). |
| Fail | defect | TC-079 |  | Send Feedback omitted the automatic result screenshot. |
| Fail | defect | TC-080 |  | Five successful Memory Quest generations averaged 790.94 s after upload to server completion, over the 300 s limit. |
| Fail | defect | TC-081 |  | Neither template name appears in the picker or on the result screen. |
| Fail | defect | TC-082 |  | AI Creation still calls the card 「Cinematic Reel Creator」 instead of 「Reel Creator」. |
| Fail | defect | TC-085 |  | Two thumbnails are blank in My Artwork for Micro Cinema 05 and 04 when the source album is hidden. |
| Fail | defect | TC-088 |  | The editor returned at 00:10/00:05 instead of 00:00/00:05 (DRA262612P0191). |
| Fail | defect | TC-091 |  | The editor returned at 00:10/00:05 instead of 00:00/00:05 (DRA262612P0191). |
| Fail | defect | TC-094 |  | The editor returned at 00:10/00:05 instead of 00:00/00:05 (DRA262612P0191). |
| Fail | question | TC-017 |  | Preview briefly trails the thicker bar during a continuous drag (Q-7, threshold unspecified). |
| Fail | question | TC-034 |  | Unmasked out-of-limit images were refused only after selection (Q-11, DRA262612P0089). |
| Fail | question | TC-038 |  | No settings card for Language or Aspect Ratio (Q-16). |
| Fail | question | TC-043 |  | ✕ deletes the last photo contrary to the Q-14 assumption. |
| Fail | question | TC-045 |  | Micro Cinema omits Aspect Ratio (Q-16, KF-011). |
| Fail | question | TC-047 |  | Language labels use regional names instead of the Design wording (Q-17, DRA262612P0115). |
| Fail | question | TC-089 |  | Reel Creator is beside Split on the Photo toolbar instead of under Effects (Q-21, DRA262612P0088). |
| Fail | question | TC-092 |  | Reel Creator is beside Split on the PIP Photo toolbar instead of under Effects (Q-21, DRA262612P0088). |
| Blocked | test-data | TC-048 |  | No qualifying range template or Aspect Ratio field across eight previews on this Stage roster after relaunch. |
| Blocked | test-data | TC-131 |  | No Aspect Ratio menu to open for system Back on the eight Stage previews in TC-048. |
| Blocked | test-data | TC-053 |  | With 159 credits for the 90-credit stand-in, Memory Quest offered Language with English (United States) and no Aspect Ratio control. |
| Blocked | test-data | TC-055 |  | Memory Quest, 中文 (台灣), 10/40 and 147 credits for 90. |
| Blocked | test-data | TC-066 |  | Not run by policy: needs moderation (no photo the moderation refuses has been provided by RD) |
| Blocked | test-data | TC-072 |  | Instagram is not installed (A55 pm list packages com.instagram, no matches). |
| Blocked | test-data | TC-076 |  | Instagram is not installed (A55 pm list packages com.instagram, no matches). |
<!-- /run-tables:fails -->

<!-- run-tables:replay (run-log.ts report-tables: do not edit between the markers) -->
## Replay (37 rows had a replay list)

| What the result says | Rows | Results | Cases |
|---|---|---|---|
| 「Replayed from <run>」: played to the end, judged from its screenshots | 32 | 31 Pass, 1 Fail | TC-008, TC-123, TC-014, TC-016, TC-124, TC-125, TC-126, TC-026, TC-127, TC-030, TC-032, TC-036, TC-037, TC-128, TC-040, TC-041, TC-042, TC-044, TC-046, TC-049, TC-051, TC-129, TC-130, TC-063, TC-067, TC-068, TC-133, TC-074, TC-078, TC-134, TC-135, TC-085 |
| 「Replay stopped at step N」: finished by hand | 5 | 4 Pass, 1 Fail | TC-025 (step 12), TC-035 (step 24), TC-054 (step 53), TC-056 (step 23), TC-077 (step 18) |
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
## Observations (10: 4 finding, 5 environment, 1 tooling)

| Observation | Category | Closest case | Segment | Outcome | What |
|---|---|---|---|---|---|
| O-1 | environment | TC-004 | R8-a | none: Account state only. No paid action or Pro-only check in R8-a. | Mine went from Pro 309 to Free 309 after reset. |
| O-2 | environment | TC-010 | R8-a | none: Transient, recovered using same Google login. | TC-010 reset got Account Not Found. |
| O-3 | finding | TC-080 | R8-c | ticket: DRA262612P0093 verified on newer 2612111. | Memory Quest run 2 showed Retry at 16:28:23 while cache read Waiting with ten uploads, then returned to Processing… without a tap by 16:28:36 (KP-268, DRA262612P0093). |
| O-4 | environment | TC-080 | R8-c | none: Unrelated shared account movements, reconciled from timed ledger rows. | At 16:38 while A55 remained on its second Memory Quest, the shared ledger gained Credit Pack +50 and Cinematic Reel Creator -72. |
| O-5 | finding | TC-054 | R8-c | ticket: DRA262612P0216 Assigned on 2612101. | TC-054 Memory Quest ApplyFail after 10 uploads showed View Details → Need Help? only, neither reason nor refund information. 147 before, after and on reopen. |
| O-6 | finding | TC-084 | R8-d | ticket: DRA262612P0093 verified on newer 2612111. | Travel Recap 01 initially showed Retry, then Processing… without a tap (same as O-3). |
| O-7 | tooling | TC-085 | R8-d | fixed: Scoped local replay through screenshot 5 only. Original replay preserved. | TC-085 replay included a 500-credit purchase after My Artwork. |
| O-8 | environment | TC-088 | R8-d | none: Shared activity, matched separately from this run. | After the test pack took 67 to 567, shared ledger showed a separate +50, Creative Reel −90 at 18:36, refund +90 at 18:37. |
| O-9 | environment | TC-090 | R8-d | none: Known notification overlay, repeated with no banner. | Stage push caught the tap on ? at 18:44:15, NotificationCheck routed to click_vip. |
| O-10 | finding | TC-094 | R8-d | ticket: DRA262612P0093, older build than the verified fix. | All three editor entries briefly showed Retry on Travel Recap before Processing… resumed automatically, as did AI Magic (O-6). |
<!-- /run-tables:observations -->

<!-- run-tables:time (run-log.ts report-tables: do not edit between the markers) -->
## Time

| Segment | Test time |
|---|---|
| R8-a | 0h 32m |
| R8-b | 0h 23m |
| R8-c | 2h 04m |
| R8-d | 0h 37m |
| **Total** (with the time before the first case and after the last) | 3h 37m |

Wall 3h 54m (2026-12-16T07:07Z → 2026-12-16T11:01Z) · idle 0h 17m in 1 gap(s) over 15 min (`run-log.ts time`).
<!-- /run-tables:time -->

<!-- run-tables:usage (run-log.ts report-tables: do not edit between the markers) -->
## AI usage

| Segment | Made with | Model | AI steps | Input | Cache write | Cache read | Output | Weighted |
|---|---|---|---|---|---|---|---|---|
| R8-a | Codex | gpt-6.3-astra | 126 | 0.11 M | 0.00 M | 10.52 M | 0.01 M | 1.27 M |
| R8-b | Codex | gpt-6.3-astra | 102 | 0.11 M | 0.00 M | 7.96 M | 0.01 M | 0.99 M |
| R8-c | Claude | claude-opus-5-5 | 34 | 0.00 M | 0.33 M | 4.16 M | 0.04 M | 1.00 M |
| R8-c | Codex | gpt-6.3-astra | 180 | 0.14 M | 0.00 M | 17.95 M | 0.02 M | 2.10 M |
| R8-d | Codex | gpt-6.3-astra | 136 | 0.18 M | 0.00 M | 14.32 M | 0.02 M | 1.76 M |
| wrap-up | Codex | gpt-6.3-astra | 36 | 0.08 M | 0.00 M | 3.26 M | 0.01 M | 0.48 M |
| **Total** | Codex | gpt-6.3-astra | 580 | 0.62 M | 0.00 M | 54.01 M | 0.07 M | 6.60 M |
| **Total** | Claude | claude-opus-5-5 | 34 | 0.00 M | 0.33 M | 4.16 M | 0.04 M | 1.00 M |

Weighted: input-token equivalents by each model's own price ratios (Codex input 1, cache write 1, cache read 0.1, output 8; Claude input 1, cache write 1.25, cache read 0.1, output 5). A message counts for the segment of the next case recorded after it. Assumed, not set by the team: Codex: GPT-5 price ratios, scale 1 against Claude.
<!-- /run-tables:usage -->

<!-- run-tables:wrapup (run-log.ts report-tables: do not edit between the markers) -->
## Wrap-up steps

| Step | State | Note |
|---|---|---|
| logs | done | the last log pull, the live capture stopped (the platform file, step 7) |
| ebug-drafts | done | eBug drafts with the reconciliation of every failed case and observation (ebugs.md step 1) |
| ebug-dedupe | done | the whole-pool dedupe, every candidate read (ebugs.md step 3) |
| ebug-review-page | done | the eBug review page built and looked at, 600 px wide (ebugs.md step 4) |
| questions | done | every Open question settled in question-status.json (ebugs.md step 1) |
| coverage | done | the coverage page built, its counts in the report (run.md › Tap log and coverage proof) |
| knowledge | done | the knowledge inbox and the observations processed (run.md › Knowledge during a run) |
| usage | done | time and AI usage read and written in the report (run.md › Time and token summary) |
| todo | done | the To do summary refreshed (whats-next skill) |
<!-- /run-tables:wrapup -->
