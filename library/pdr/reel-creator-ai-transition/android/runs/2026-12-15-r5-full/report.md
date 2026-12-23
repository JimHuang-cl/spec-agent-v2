# pdr/reel-creator-ai-transition (android) — 2026-12-15-r5-full — report

Round R5, a full run of approved table v1 (every row but MUI), REQ-017. Two eBugs filed afterwards on the user's decisions (REQ-018).

- **Build and phone:** PowerDirector 17.0.0 (2612101, TR261210-0057), already installed and kept; Samsung Galaxy A55 SM-A5560 (R5CXA1FBTFJ), USB, Stage server, app in en-US (zh-Hant for TC-051 / TC-054), volume 0.
- **Account:** PDRA (shared). Free at the start; R5-c bought the Pro test subscription (+100), a 500 pack and a 50 pack, R5-d another 500 pack, all on Google Play test sheets. Another device spent 54 credits during R5-b (O-2). 154 credits at the end.
- **Run kind:** repeat run on R4's build, so `carry` set aside five known failures (TC-001, TC-018, TC-058, TC-075, TC-082). TC-001 and TC-082 were run anyway because R4 O-1 saw the CMS label change; three stayed carried.
- **Against R4:** 107 of 108 results the same. **TC-001 Fail → Pass**: the Launcher tile now reads 「Reel Creator」 with NEW (O-1). The AI Magic card still reads 「Cinematic Reel Creator」 (TC-082 Fail, DRA262612P0081).
- **Findings:** the failures of R4 remain (Add Media count panel and badges, TC-027 – 033; Share to without IG Reels / Instagram, TC-072 / 076; Micro Cinema square result, TC-056; no screenshot in Send Feedback, TC-079; Memory Quest mean 12 min 30 s against 5 min, TC-080; Year in Pages never plays, TC-013). New: Generate can wait about 10 s on the preview page before Recent Task opens (TC-052, ISS-RCAT5-01); opening a result from the in-app 「Good news!」 notice drops Reel Creator's back stack (O-7, ISS-RCAT5-02); a server-side Memory Quest failure was refunded after about 15 min with no notice (O-6, same as R6's ISS-RCAT6-01, not drafted twice).
- **eBugs:** `ebugs/2026-12-15-r5/`, 2 entries, dedupe found no duplicate; filed on the user's review decisions (REQ-018) as DRA262612P0214 (ISS-RCAT5-01) and DRA262612P0215 (ISS-RCAT5-02) on TR261210-0057 (`filed_bugcodes.md`); OS Language left for the web form.
- **Replay:** 31 rows had a flow; 17 played to the end and passed from their screenshots, 1 stopped and was finished by hand, 13 were run by hand (photo-tile elements changed since R4, O-5).
- **Network:** CL-WiFi was poor 12:27 – 12:31 (O-4); generation timings in that window are marked.
- **Phone at the end:** Launcher Home, Stage, Pro, 154 credits, volume 0, locale reset, log capture stopped, no task pending.

<!-- run-tables:tally (run-log.ts report-tables: do not edit between the markers) -->
## Tally (108 rows of phase R5)

| Segment | Rows | Pass | Fail | Blocked | Inconclusive | Not run | Carried, not run (in Fail / Blocked) |
|---|---|---|---|---|---|---|---|
| R5-a | 29 | 27 | 2 | 0 | 0 | 0 | 1 |
| R5-b | 31 | 20 | 9 | 2 | 0 | 0 | 0 |
| R5-c | 35 | 21 | 10 | 4 | 0 | 0 | 2 |
| R5-d | 13 | 10 | 3 | 0 | 0 | 0 | 0 |
| **Total** | 108 | 78 | 24 | 6 | 0 | 0 | 3 |

By disposition: Fail: 16 defect, 8 question · Blocked: 6 test-data.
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
| Fail | defect | TC-013 |  | A template opened from the Home's second card (Year in Pages) never plays: it stays on its still cover with no video, timeline or sound (unchanged from R4, KF-009), and opening Paper Play showed a black frame before its… |
| Fail | defect | TC-018 | carried | After a swipe between templates the volume icon and the sound disagree: the next template can show the unmuted icon while it plays silent (and a muted icon while it plays with sound), and the first tap on its icon after… |
| Fail | defect | TC-027 |  | Add Media at zero picks shows neither the 「Select … photos (0/…)」 panel nor a disabled 「Next」. |
| Fail | defect | TC-028 |  | After one pick the panel reads 「1 clip selected」, not 「Select 6 photos (1/6)」, and the badge is 「1」, not 「01」. |
| Fail | defect | TC-029 |  | Badges are 「1」…「6」 without leading zeros and the panel reads 「2 clips selected」 / 「6 clips selected」 with no 「(n/…)」 count. |
| Fail | defect | TC-033 |  | Travel Recap (「3 Photos」, a fixed-count stand-in: Stage has no range template other than the 「Photos & Videos」 ones, KF-001) shows no 「Select 3–3 photos (0/3)」 panel. |
| Fail | defect | TC-052 |  | Recent Task does not open at once: after 「Generate」 the preview page can stay about 10–11 s with 「Generate ◆70」 greyed and a spinner on one photo cell before Recent Task opens — here 12:20:00.5 → 12:20:11.2 (recordings/… |
| Fail | defect | TC-056 |  | The result is square, not 9:16: Micro Cinema delivered 1440 × 1440 (1:1), and the new card first showed 「Retry」 for about 4 s before 「Processing…」 while online (as R4; DRA262612P0093). |
| Fail | defect | TC-058 | carried | A colour-bar image among the ten picks is left out of the Memory Quest reel and other picks are shown twice in its place, while ten ordinary photos are all used. |
| Fail | defect | TC-062 |  | The Memory Quest card shows no 「N minutes left ...」 and its bar stays at 0.0 without moving for the whole 11 min (as R3/R4); no 「Downloading...」 was seen. |
| Fail | defect | TC-072 |  | Share to omits 「IG Reels」 and 「Instagram」: the row reads Shorts, YouTube, TikTok, Facebook, More (as R3/R4, DRA262612P0097). |
| Fail | defect | TC-075 | carried | Going back from 「Add Text」 or 「Edit Music」 never returns to the result page: both open the full editor, and Back leaves the editor for Recent Task (DRA262612P0098, unchanged on 2612101). |
| Fail | defect | TC-076 |  | 「IG Reels」 and 「Instagram」 are missing from 「Share to」, so steps 4–5 cannot be done; the row ends with 「Facebook」 and 「More」 (as R3/R4, DRA262612P0097). |
| Fail | defect | TC-079 |  | No screenshot of the result is attached: 「Attach Screenshots (Images)」 is empty (only the + tile, 「0 MB of 5 MB used」) (as R3/R4, DRA262612P0099). |
| Fail | defect | TC-080 |  | The average processing time of five Memory Quest generations is 12 min 30 s (749.8 s), over the 5-minute limit (KP-140), as R3/R4. |
| Fail | defect | TC-082 |  | The AI Magic › AI Creation card still reads 「Cinematic Reel Creator」, not the renamed 「Reel Creator」, on 2612101 (DRA262612P0081), although the Launcher shortcut now reads 「Reel Creator」 with NEW (R4 O-1, KP-234). |
| Fail | question | TC-034 |  | No photo shows the 「Unsupported File Format」 mask: out-of-limit photos look normal and are refused only after the tap (Q-11). |
| Fail | question | TC-038 |  | Snap & Sway's preview page has no settings card: no 「Language」 or 「Aspect Ratio」 (Q-16; Snap & Sway, a fixed 「6 Photos」 template, stands in for 「2-10 Photos」). |
| Fail | question | TC-043 |  | The last photo is deleted, against the PM assumption that it stays (Q-14). |
| Fail | question | TC-045 |  | Micro Cinema's preview page still has no settings card: no 「Aspect Ratio」 shows (Q-16). |
| Fail | question | TC-047 |  | The Language menu names languages as locales in their own script (「English (United States)」, 「中文 (台灣)」), not 「English」 / 「Traditional Chinese」 (Q-17). |
| Fail | question | TC-081 |  | The 「Photos & Videos」 label gives no count, so it does not state the 10–40 range Add Media enforces (as R3/R4; PM question). |
| Fail | question | TC-089 |  | Reel Creator is not under the main photo toolbar's Effects: it is a first-layer button between Split and Duration (Q-21, DRA262612P0088, same as R3/R4). |
| Fail | question | TC-092 |  | Reel Creator is not under the overlay (PIP) photo toolbar's Effects: it is a first-layer button between Split and Duration (Q-21, DRA262612P0088, same as R3/R4). |
| Blocked | test-data | TC-048 |  | No template on Stage offers an Aspect Ratio field: Micro Cinema, Snap & Sway and Travel Recap preview pages have no settings card; Memory Quest and Cover Story (「Photos & Videos」) show only Language (as in R4 after a re… |
| Blocked | test-data | TC-131 |  | The Aspect Ratio menu cannot be opened: no Stage template offers Aspect Ratio (same missing fixture as TC-048; Memory Quest and Cover Story show only Language). |
| Blocked | test-data | TC-053 |  | No template on Stage offers an Aspect Ratio row, so 「16:9」 cannot be set (as R3/R4; TC-048). |
| Blocked | test-data | TC-055 |  | No template on Stage offers an Aspect Ratio row, so 「16:9」 cannot be set with 「Traditional Chinese」 (as R3/R4; TC-048). |
| Blocked | test-data | TC-057 |  | Micro Cinema (「1 Photo」 0:08, Cinematic) shows no Aspect Ratio row on its preview page (only Your media 1/1 and 「Generate ◆48」), and no 1-photo template on Stage offers one, so 「16:9」 cannot be set (as R3/R4). |
| Blocked | test-data | TC-066 |  | Not run by policy: needs moderation (no photo the moderation refuses has been provided by RD) |
<!-- /run-tables:fails -->

<!-- run-tables:replay (run-log.ts report-tables: do not edit between the markers) -->
## Replay (31 rows had a replay list)

| What the result says | Rows | Results | Cases |
|---|---|---|---|
| 「Replayed from <run>」: played to the end, judged from its screenshots | 17 | 17 Pass | TC-014, TC-016, TC-024, TC-125, TC-126, TC-025, TC-026, TC-127, TC-032, TC-035, TC-037, TC-041, TC-129, TC-130, TC-074, TC-078, TC-134 |
| 「Replay stopped at step N」: finished by hand | 1 | 1 Pass | TC-008 (step 24) |
| Had a list, the result names neither: run by hand | 13 | 13 Pass | TC-030, TC-036, TC-128, TC-040, TC-044, TC-046, TC-049, TC-054, TC-063, TC-068, TC-133, TC-073, TC-135 |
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
## Observations (8: 2 finding, 2 knowledge, 2 environment, 2 tooling)

| Observation | Category | Closest case | Segment | Outcome | What |
|---|---|---|---|---|---|
| O-1 | knowledge | TC-001 | R5-b | knowledge: Launcher tile now 「Reel Creator」 with NEW on Stage en-US (AI Magic card unchanged, TC-082): for the knowledge inbox at the wrap-up (KP-012 / KP-184 / KP-234) | On Stage 2612101 en-US the Launcher shortcut read 「Reel Creator」 with NEW at the segment start and after each of three pm clear resets (TC-001, TC-003, TC-122): the carried TC-001… |
| O-2 | environment | TC-032 | R5-b | none: shared-account spend from another device; R5-d bought a 500 test pack before its generations | The PDRA balance fell from 65 to 11 (−54) between 11:59:55 and 12:01:27 with no Generate on the A55 (no upload or applyEffect in logcat; CreditSystemManager totalRemain 65 → 11). |
| O-3 | tooling | TC-047 | R5-b | none: run fixed by hand; rule: scroll an open dropdown with fingerdrag only (noted in the observation) | During TC-047, scrollto "中文 (台灣)" (which sweeps the page, not the open dropdown) and the drags after it closed the Language menu and moved the app from the Memory Quest preview pa… |
| O-4 | environment | TC-052 | R5-c | none: network condition of 12:27–12:31; timings of that window are marked in TC-052 / TC-080 | From ~12:27 the A55 on 「CL-WiFi」 had a poor link: ping 8.8.8.8 RTT ~0.5–1.0 s with 10–33% loss. |
| O-5 | tooling | TC-135 | R5-c | none: TC-135 run by hand; the replay list is rebuilt from this run's own steps next time | Replay flow R5-c-02 (TC-135) cannot play from the result page: step 3 expects R4's leave dialog already open, and from step 6 its 「waitfor Warning」 comes before the 「back」 that ra… |
| O-6 | finding | TC-054 | R5-c | ebug: ISS-RCAT6-01 (R6 batch 2026-12-15-r6, same finding on the A53; not drafted twice) | TC-054's first Memory Quest task (中文 (台灣), ten ordinary photos, Generate 12:43:34, charged 「Creative Reel -70」 12:44) failed on the server: task cache resultStatus ApplyFail (uplo… |
| O-7 | finding | TC-084 | R5-d | ebug: ISS-RCAT5-02 | Tapping View on the in-app 「Good news! |
| O-8 | knowledge | TC-084 | R5-d | knowledge: Retry flash right after Generate on Travel Recap: for the knowledge inbox (DRA262612P0093, KF-020) | Right after Generate on Travel Recap (3 photos, 14:28:32) the new card showed 「Retry」 for a few seconds and then went back to 「5 minutes left…」 by itself and finished (~206 s), as… |
<!-- /run-tables:observations -->

<!-- run-tables:time (run-log.ts report-tables: do not edit between the markers) -->
## Time

| Segment | Test time |
|---|---|
| R5-a | 0h 21m |
| R5-b | 0h 23m |
| R5-c | 1h 47m |
| R5-d | 0h 41m |
| **Total** (with the time before the first case and after the last) | 3h 12m |

Wall 3h 28m (2026-12-15T03:29Z → 2026-12-15T06:57Z) · idle 0h 17m in 1 gap(s) over 15 min (`run-log.ts time`).
<!-- /run-tables:time -->

<!-- run-tables:usage (run-log.ts report-tables: do not edit between the markers) -->
## AI usage

| Segment | Made with | Model | AI steps | Input | Cache write | Cache read | Output | Weighted |
|---|---|---|---|---|---|---|---|---|
| R5-a | Claude | claude-opus-5-5 | 118 | 0.00 M | 0.21 M | 20.80 M | 0.04 M | 2.54 M |
| R5-b | Claude | claude-opus-5-5 | 127 | 0.00 M | 0.23 M | 24.47 M | 0.04 M | 2.96 M |
| R5-c | Claude | claude-opus-5-5 | 299 | 0.00 M | 0.35 M | 78.01 M | 0.09 M | 8.69 M |
| R5-d | Claude | claude-opus-5-5 | 157 | 0.00 M | 0.38 M | 30.17 M | 0.05 M | 3.72 M |
| wrap-up | Claude | claude-opus-5-5 | 52 | 0.00 M | 0.08 M | 16.67 M | 0.03 M | 1.89 M |
| **Total** | Claude | claude-opus-5-5 | 753 | 0.00 M | 1.24 M | 170.11 M | 0.25 M | 19.80 M |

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
