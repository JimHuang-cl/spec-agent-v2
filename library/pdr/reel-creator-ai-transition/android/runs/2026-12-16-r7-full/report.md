# Reel Creator AI Transition · Android R7 on Galaxy A55

On 2026-12-16 the 108 approved non-MUI rows ran again on PowerDirector 17.0.0 build 2612101 (TR261210-0057), on the Samsung SM-A5560 (A55, Android 17), Stage server, account PDRA. Result: 78 Pass, 25 Fail, 5 Blocked. No new defect was found and nothing was filed.

## What changed from R6

- One result changed: TC-085 (My Artwork row) passed, Fail in R6. R6's blank thumbnails came after the two Micro Cinema source photos were moved; this time they stayed in place until the row was done. R6's unfiled draft ISS-RCAT6A-01 is about moved sources, so this pass does not contradict it.
- All other rows have the same result. Three known failures were carried and not run (TC-018, TC-058, TC-075).
- TC-082: the AI Magic card still reads 「Cinematic Reel Creator」 at 12:04 on 2026-12-16 after a fresh launch, although DRA262612P0081 notes a CMS update on 2026-12-15.
- TC-088, TC-091 and TC-094: the editor came back at 00:10/00:05 all three times (DRA262612P0191, fixed in 2612151).
- Several failures belong to tickets already fixed in a later build (DRA262612P0090, P0097, P0099, P0191), so on 2612101 they are expected and say nothing about the fix. DRA262612P0083 and P0091 name 2612101 itself as the fix build: the missing panel (P0083) still shows here with two fixed-count templates, and was verified gone on 2612111. P0091's sustained freeze was not seen; TC-017 fails on a 0.44 s delay at the start of the drag.

## Limits of this run

- Stage has no 「2-10 Photos」 template. Cover Story (Photos & Videos, minimum ten files) stood in for the control walks TC-083, 087, 090 and 093, so a two-photo start and the Aspect Ratio menu were not exercised there.
- TC-048, 053, 055 and 131 are Blocked because no Stage template offers Aspect Ratio, TC-066 because no photo the moderation refuses is available.

## Generations and credits

All generations finished: five Memory Quest (90 each, average 13 min 22 s after the upload), three Micro Cinema (48 each) and four Travel Recap (120 each; 223, 323, 187 and 217 s to the notice). Each was charged once. The account is shared: a monthly Pro bonus (+100), a loyalty bonus (+30), the daily free credits (+3) and another device's charge (-72) entered it during the run, so charges were matched by ledger row. Three credit packs (50, 500, 500) were bought on Google Play test sheets. The balance adds up: 272 + 133 - 72 + 1,050 - 450 - 144 - 480 = 309.

## eBugs

[Review page](../../ebugs/2026-12-16-r7/20261216_eBug_review_Reel-Creator-AI-Transition-R7_17.0.0.html): 0 cards. [Ticket mapping](../../ebugs/2026-12-16-r7/dedupe.txt). Each open 17.0.0 Android ticket on Reel Creator was read against the failed rows; every defect has a ticket and every question is settled. R6's two A55 drafts in `ebugs/2026-12-15-r6-a55` are still unfiled and wait for the user.

## Coverage

Of 139 control groups, 70 had a row run, 4 are blocked and 65 do not apply. Of 58 flow arrows, 51 were walked, 1 is blocked and 6 do not apply. These are counts by row: the Android script writes no `taps.jsonl`, so no press is proven by a tap screenshot (the presses are in `actions.jsonl`). Page: `android/coverage.html` (local).

## End state

Phone on the Launcher Home, app language reset, Stage, Pro, Wi-Fi on, volume 0, no debug toggles. The fixture album `Pictures/RC-R6-ratio` was removed; a hidden copy from R6 is still in `/sdcard/.casebook-hidden/`. The editor project 「Project 12-16(1)」 used its two photos. The A55's log capture is stopped. Two facts went into the knowledge base (inbox I-261, I-262, processed 2026-12-16).

<!-- run-tables:tally (run-log.ts report-tables: do not edit between the markers) -->
## Tally (108 rows of phase R7)

| Segment | Rows | Pass | Fail | Blocked | Inconclusive | Not run | Carried, not run (in Fail / Blocked) |
|---|---|---|---|---|---|---|---|
| R7-a | 29 | 27 | 2 | 0 | 0 | 0 | 1 |
| R7-b | 31 | 20 | 9 | 2 | 0 | 0 | 0 |
| R7-c | 35 | 24 | 8 | 3 | 0 | 0 | 2 |
| R7-d | 13 | 7 | 6 | 0 | 0 | 0 | 0 |
| **Total** | 108 | 78 | 25 | 5 | 0 | 0 | 3 |

By disposition: Fail: 16 defect, 9 question · Blocked: 5 test-data.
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
| Fail | defect | TC-018 | carried | After a swipe between templates the volume icon and the sound disagree: the next template can show the unmuted icon while it plays silent (and a muted icon while it plays with sound), and the first tap on its icon after… |
| Fail | defect | TC-027 |  | Add Media opens without its bottom panel: no 「Select … photos (0/6)」 and no 「Next」 until a photo is picked (DRA262612P0083). |
| Fail | defect | TC-028 |  | The panel reads 「1 clip selected」 instead of 「Select 6 photos (1/6)」 (DRA262612P0090). |
| Fail | defect | TC-029 |  | The panel counts 「2 clips selected」 / 「6 clips selected」 instead of 「Select 6 photos (n/6)」 (DRA262612P0090). |
| Fail | defect | TC-033 |  | Add Media opens without its count panel: no 「Select … photos (0/4)」 and no 「Next」 until a photo is picked (DRA262612P0083). |
| Fail | defect | TC-058 | carried | A colour-bar image among the ten picks is left out of the Memory Quest reel and other picks are shown twice in its place, while ten ordinary photos are all used. |
| Fail | defect | TC-062 |  | The new card shows no minutes left and its progress bar stays empty for the whole generation, so the wait has no moving indicator. |
| Fail | defect | TC-072 |  | IG Reels and Instagram are missing from Share to. |
| Fail | defect | TC-075 | carried | Going back from 「Add Text」 or 「Edit Music」 never returns to the result page: both open the full editor, and Back leaves the editor for Recent Task (DRA262612P0098, unchanged on 2612101). |
| Fail | defect | TC-076 |  | Two requested destinations, IG Reels and Instagram, are absent from Share to. |
| Fail | defect | TC-079 |  | Send Feedback opens without the result screenshot attached. |
| Fail | defect | TC-080 |  | The average processing time of the five Memory Quest generations is 802 s (13 min 22 s), over the 5-minute limit. |
| Fail | defect | TC-082 |  | The AI Creation card still reads 「Cinematic Reel Creator」, not the renamed 「Reel Creator」 (DRA262612P0081). |
| Fail | defect | TC-088 |  | After the Reel Creator round trip the editor's time stands at 00:10/00:05, past the end of the project, instead of 00:00/00:05 where it was left (DRA262612P0191, fixed in 2612151). |
| Fail | defect | TC-091 |  | After the Reel Creator round trip the editor's time stands at 00:10/00:05, past the end of the project, instead of 00:00/00:05 where it was left (DRA262612P0191, fixed in 2612151). |
| Fail | defect | TC-094 |  | After the Reel Creator round trip the editor's time stands at 00:10/00:05, past the end of the project, instead of 00:00/00:05 where it was left (DRA262612P0191, fixed in 2612151). |
| Fail | question | TC-017 |  | The picture does not follow the timeline at once: when the drag starts it stays on the old frame for about 0.44 s, against the assumed 「no visible lag」 (Q-7: the spec states no allowed delay). |
| Fail | question | TC-034 |  | Photos outside the limits carry no 「Unsupported File Format」 mask and are refused only after the tap (Q-11, DRA262612P0089). |
| Fail | question | TC-038 |  | The photo template's preview page has no settings card, so no Language or Aspect Ratio (Q-16). |
| Fail | question | TC-043 |  | The last photo is deleted, against the assumption that it stays (Q-14). |
| Fail | question | TC-045 |  | The 1-photo preview page has no settings card, so no Aspect Ratio field (Q-16, KF-011). |
| Fail | question | TC-047 |  | The menu names languages by region in their own script, 「中文 (台灣)」 instead of 「Traditional Chinese」 (Q-17, DRA262612P0115). |
| Fail | question | TC-081 |  | The template name is missing on Add Media and on the result page, and the 「Photos & Videos」 label does not state the range Add Media enforces. |
| Fail | question | TC-089 |  | Reel Creator is not under 「Effects」 on the Photo toolbar; it is a first-layer button after 「Split」 (Q-21, DRA262612P0088). |
| Fail | question | TC-092 |  | Reel Creator is not under 「Effects」 on the PIP Photo toolbar; it is a first-layer button after 「Split」 (Q-21, DRA262612P0088). |
| Blocked | test-data | TC-048 |  | No Stage template offers Aspect Ratio, so there is no 9:16 / 16:9 menu to open. |
| Blocked | test-data | TC-131 |  | No Aspect Ratio menu to press Back on: none of the eight templates checked for TC-048 (three photo templates, five Photos & Videos templates) shows an Aspect Ratio field on Stage. |
| Blocked | test-data | TC-053 |  | No Stage photo-range template offers a selectable 16:9 (TC-048). |
| Blocked | test-data | TC-055 |  | No Stage photo-range template offers a selectable 16:9 (TC-048). |
| Blocked | test-data | TC-066 |  | Not run by policy: needs moderation (no photo the moderation refuses has been provided by RD) |
<!-- /run-tables:fails -->

<!-- run-tables:replay (run-log.ts report-tables: do not edit between the markers) -->
## Replay (35 rows had a replay list)

| What the result says | Rows | Results | Cases |
|---|---|---|---|
| 「Replayed from <run>」: played to the end, judged from its screenshots | 29 | 29 Pass | TC-008, TC-123, TC-014, TC-016, TC-124, TC-125, TC-126, TC-025, TC-026, TC-127, TC-030, TC-032, TC-035, TC-036, TC-037, TC-128, TC-041, TC-042, TC-044, TC-046, TC-051, TC-129, TC-130, TC-067, TC-068, TC-133, TC-074, TC-078, TC-135 |
| 「Replay stopped at step N」: finished by hand | 4 | 4 Pass | TC-057 (step 57), TC-063 (step 98), TC-077 (step 6), TC-134 (step 26) |
| Had a list, the result names neither: run by hand | 2 | 2 Pass | TC-049, TC-054 |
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
## Observations (9: 3 knowledge, 3 environment, 3 tooling)

| Observation | Category | Closest case | Segment | Outcome | What |
|---|---|---|---|---|---|
| O-1 | tooling | TC-122 | R7-b | fixed: recipes/a55-first-entry.steps waits for the sign-in page (Forgot Password) instead of 4 s, and 8 s after the tap | Sign-in after pm clear: the app's sign-in page loaded later than the recipe's fixed 4 s, so the tap on the Google button did nothing and the recipe stopped at 「You're signed in」;… |
| O-2 | knowledge | TC-038 | R7-c | knowledge: inbox I-261 | Generate prices of the fixed-count Transitions templates rose again on Stage on 2026-12-16: Snap & Sway 72 (54 on 2026-12-15), One Shot Flow 120 (90 on 2026-12-15); Micro Cinema s… |
| O-3 | environment | TC-052 | R7-c | none: account state: the shared PDRA account got its monthly Pro bonus; charges matched by ledger row | A +100 「Monthly Credit Bonus (for Pro Subscribers)」 entered the shared PDRA account at 2026/12/16 09:55 although this run bought nothing and Mine read Free at 09:49; balances of R… |
| O-4 | environment | TC-080 | R7-c | none: account state: another device on the shared account; charges matched by ledger row | The shared PDRA account was charged AI Transition -72 (6 units) at 2026/12/16 10:29:06 while this phone only waited on a Memory Quest task; this phone's Recent Task and task cache… |
| O-5 | tooling | TC-077 | R7-d | none: the stopped rows were run by hand and pass on their own evidence; the flows are this run's files, and the causes (Pro tab label, result page still loading) are named here for the next replay.ts run | Replay flow R7-c-04 stopped four times for reasons outside the rows: the Mine tab reads 「Pro」 on a Pro account (lbl Mine), the Pro My Credits page has other ids, the Use tap at st… |
| O-6 | knowledge | TC-080 | R7-d | knowledge: inbox I-262 | Memory Quest generations took 12 min 51 s to 14 min 13 s after the upload on 2612101 (five runs, average 13 min 22 s, 90 credits each); Micro Cinema took about 4 min. |
| O-7 | environment | TC-088 | R7-d | none: account state: a bonus from another device's sign-in (KP-072, KP-173); charges matched by ledger row | A +30 「Loyalty Credit Bonus (for PowerDirector Subscribers)」 entered the shared PDRA account at 2026/12/16 11:45 while this phone only waited on Travel Recap 02: another device si… |
| O-8 | tooling | TC-084 | R7-d | fixed: recipes/travel-recap-three.steps scrolls to the album first (scrollto); played to the end three times after the change (TC-088, TC-091, TC-094) | travel-recap-three.steps stopped at 「lbl Text to Image」 in TC-084: the album list now has nine albums and Text to Image sits below the screen. |
| O-9 | knowledge | TC-094 | wrap-up | knowledge: inbox I-262 | Travel Recap (Transitions, 3 photos, 120 credits) took 223 s, 323 s, 187 s and 217 s from Generate to the completion notice (average 238 s); KP-246 gives 3 min 45 s to 4 min 20 s,… |
<!-- /run-tables:observations -->

<!-- run-tables:time (run-log.ts report-tables: do not edit between the markers) -->
## Time

| Segment | Test time |
|---|---|
| R7-a | 0h 27m |
| R7-b | 0h 21m |
| R7-c | 1h 40m |
| R7-d | 0h 37m |
| **Total** (with the time before the first case and after the last) | 3h 07m |

Wall 3h 07m (2026-12-16T01:00Z → 2026-12-16T04:07Z) · idle 0h 00m in 0 gap(s) over 15 min (`run-log.ts time`).
<!-- /run-tables:time -->

<!-- run-tables:usage (run-log.ts report-tables: do not edit between the markers) -->
## AI usage

| Segment | Made with | Model | AI steps | Input | Cache write | Cache read | Output | Weighted |
|---|---|---|---|---|---|---|---|---|
| R7-a | Claude | claude-opus-5-5 | 55 | 0.00 M | 0.24 M | 7.91 M | 0.04 M | 1.30 M |
| R7-b | Claude | claude-opus-5-5 | 56 | 0.00 M | 0.21 M | 8.13 M | 0.03 M | 1.24 M |
| R7-c | Claude | claude-opus-5-5 | 95 | 0.00 M | 1.22 M | 16.70 M | 0.05 M | 3.45 M |
| R7-d | Claude | claude-opus-5-5 | 77 | 0.00 M | 0.33 M | 13.47 M | 0.04 M | 1.96 M |
| wrap-up | Claude | claude-opus-5-5 | 10 | 0.00 M | 0.03 M | 2.82 M | 0.01 M | 0.37 M |
| **Total** | Claude | claude-opus-5-5 | 293 | 0.00 M | 2.03 M | 49.03 M | 0.18 M | 8.32 M |

Weighted: input-token equivalents by each model's own price ratios (Codex input 1, cache write 1, cache read 0.1, output 8; Claude input 1, cache write 1.25, cache read 0.1, output 5). A message counts for the segment of the next case recorded after it.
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
