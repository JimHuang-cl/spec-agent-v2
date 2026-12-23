# Reel Creator — Opus5.5 templates (Android) — round R5 (full run, MUI aside, new run format, Use the wait on) — report

Table: approved v1 (`../../cases.csv`), phase `R5` of `drafts/20261204-153133/phases.json` (112 rows). Plan `../RUN-PLAN-20261216-R5.md`
(REQ-027). Samsung Galaxy A53 SM-A5360 R5CTB22S05Y, Android 15, build 17.0.0 (2612151, TR261215-0049), Stage, account qau2 CLT
(Free), 2026-12-16 17:45 to 22:53 (UTC+8). A repeat of R4 the same day on the same build and phone, in the new run format: segment
briefs, known failures carried forward, replay flows, rows run during four generations. Nothing filed on eCL, no ticket commented on.

## Summary

- **88 Pass, 10 Fail (8 defect, 2 question), 14 Blocked (all test-data), 0 Not run.** R4: 88 / 12 / 12. 108 of 112 verdicts are the same.
- **One new eBug draft, ISS-RCO-41** (TC-009): the first template's example video stops for 3.7 to 5.0 s just after it starts, 3 of 4
  tries. It is at or under the team's 5-s wait rule, so it may be judged minor. Four other failed rows repeat R4's drafts ISS-RCO-37
  to 39, which are still not filed; the rest repeat open tickets.
- **Performance (TC-084): processing 9 min 56 s on average, limit 5 min: Fail. Upload 4 s, limit 50 s: pass.** R4 read 13 min 17 s a
  few hours earlier, so the server's time varies by the hour; no reel of either run came under 8 min.
- **Not tested: too few credits (TC-064, TC-065, TC-066, TC-136).** The account holds about 24,000 credits and a reel costs 90.
- **Nobody listened to the narration of any reel**, as in R4.

## What changed since R4

| Case | R4 | R5 | Why |
|---|---|---|---|
| TC-009 | Pass | Fail | R4 judged one try with no stop. R5 made four, three stopped; R4's own recording of TC-010 shows the same stop. Not a new build. |
| TC-086 | Fail | Pass | The AI Magic card now reads 「Reel Creator」: the CMS name was corrected that day (DRA262612P0081, O-11). |
| TC-077, TC-081 | Fail (question) | Blocked | TikTok is not installed on this phone, and hiding a missing app is by design (KP-273). The rows need a phone with TikTok. |

The broken emoji of R4 (DRA262612P0232) is gone too: verified OK and closed that evening (O-1).

## Failed rows and their eBugs

| Case | eBug | Status read 2026-12-16 |
|---|---|---|
| TC-009 | **draft ISS-RCO-41** | new |
| TC-035 | draft ISS-RCO-37 (R4): Add Media dims 5-s clips that a tap still selects | not filed yet |
| TC-059, TC-060 | draft ISS-RCO-38 (R4): English titles and captions in a Traditional Chinese reel | not filed yet |
| TC-067 | draft ISS-RCO-39 (R4): no 「Downloading...」; DRA262612P0189: no time left, empty bar | not filed yet; QA Propose Wont Fix |
| TC-084 | DRA262612P0190 | Assigned |
| TC-093, TC-096 | DRA262612P0088 (Q-21) | NewCreated, PM |
| TC-017, TC-080 (carried, not run) | DRA262612P0188, DRA262612P0098 | Assigned; NewCreated, PM |

Draft and review page: `../../ebugs/2026-12-16-r5/` (224 tickets searched, the 49 open on 17.0.0 read against the card; `dedupe.txt`).
R4's three drafts are on their own page in `../../ebugs/2026-12-16-r4/`.

## Credits and purchase

17 Paper Play reels at ◆90, each finished and charged once, none refunded: 1530 credits (25660, +3 daily claim, to 24133). One test
purchase, 22:50: the 50-credit pack (NT$330) on a Google Play sheet that read 「Test card, always approves」 and 「This is a test order,
you will not be charged.」; balance 24183. The four low-credit rows were looked at from the credit pill instead of 「Generate」: ‹ and system
Back return to the preview page with the ten items and the Language kept; after the purchase the app stays on My Credits, and one
Back shows the preview page with the new balance. This does not stand in for the rows, which stay Blocked.

## The new run format against R4

| | R4 (old format) | R5 (new format) |
|---|---|---|
| Test time | 6 h 19 min | 4 h 49 min |
| AI usage, weighted (table below; wrap-up as far as recorded) | 25.7 M | about 12 M |
| Reels generated | 17 | 17 |
| Rows run during a generation's wait | 0 | 25 |
| Rows replayed to the end | 0 | 24, all Pass |

Not a clean comparison: the reels were also faster in R5 (9 min 56 s against 13 min 17 s in TC-084), R5 did not run two carried rows,
and its agents had R4's recipes and helpers. Replayed rows were judged from this run's screenshots. The replay lists stopped or had
to be finished by hand on TC-028, TC-036 and TC-095 (O-4, O-12). The reels that had rows running meanwhile were no slower.
Account usage readings (shared account, another run going on at the same time): weekly 60 % at the start, 65 % at the start of R5-f.

## Limits of this run's evidence

- ISS-RCO-41 was seen on Paper Play only, on a cleared app; the cause (the app's own downloads) is likely, not proven.
- Every generation used Paper Play and test-pattern media. No Stage template offers Aspect Ratio.
- In R5-f the results of TC-064, TC-066 and TC-136 were recorded together, so their log windows are off; use 22:49 to 22:51 in
  `logs/R5-f-20261216-225255`. No failure line there.

## Table changes for the next draft

TC-077 and TC-081: name the TikTok phone, or say that a target whose app is missing is hidden (O-10). TC-009: try it at once and after
25 s on the Home. R4's list still stands (TC-073, TC-025, TC-029, TC-024, TC-042, a Q-id for TC-064, boundary clips without audio).
A low-credit account for TC-064, TC-065, TC-066 and TC-136 (`fixtures.md`).

## Coverage page

`coverage-page.ts … --runs 2026-12-16-r5-full` (local `android/coverage.html`): 139 controls, 67 in a row that ran, 12 blocked, 60 not
applicable; 58 arrows, 46 walked, 3 blocked, 9 not applicable; notes 13 / 127. R4: 74 controls ran, 5 blocked. The page holds no tap
proof for this run (no `taps.jsonl`): the figures come from the rows, not from recorded presses.

## Knowledge

14 observations processed; no parked inbox item was this feature's. New: KF-035. Corrected: KP-270 (O-1), KP-184, KP-234 and KP-012
(O-11), KP-246, KP-254, KP-255, KP-041, KP-247, KP-262, KF-021, KF-008. Twelve inbox items of other features stay open.
To fix: the replay guard `--on View` also accepts the class name View (O-12).

## Phone at the end

Launcher, app language en-US, media volume 0, Wi-Fi 17F-QAAPP-2.4G, no debug switch, log capture stopped, nothing generating. Account
Free, 24183 credits. Left on the phone: the rc-opus media, 17 tasks in Recent Task, two editor projects.

<!-- run-tables:tally (run-log.ts report-tables: do not edit between the markers) -->
## Tally (112 rows of phase R5)

| Segment | Rows | Pass | Fail | Blocked | Inconclusive | Not run | Carried, not run (in Fail / Blocked) |
|---|---|---|---|---|---|---|---|
| R5-a | 16 | 15 | 1 | 0 | 0 | 0 | 0 |
| R5-b | 21 | 19 | 1 | 1 | 0 | 0 | 0 |
| R5-c | 26 | 20 | 2 | 4 | 0 | 0 | 1 |
| R5-d | 32 | 23 | 4 | 5 | 0 | 0 | 1 |
| R5-e | 13 | 11 | 2 | 0 | 0 | 0 | 0 |
| R5-f | 4 | 0 | 0 | 4 | 0 | 0 | 0 |
| **Total** | 112 | 88 | 10 | 14 | 0 | 0 | 2 |

By disposition: Fail: 8 defect, 2 question · Blocked: 14 test-data.
<!-- /run-tables:tally -->

<!-- run-tables:carried (run-log.ts report-tables: do not edit between the markers) -->
## Known failures carried forward (not run on this build)

| Case | Result | eBug (status when read) | Read | Last run in | What that run saw |
|---|---|---|---|---|---|
| TC-017 | Fail | DRA262612P0188 (Assigned) | 2026-12-16 | 2026-12-16-r4-full | After muting, the next template plays muted while its volume icon shows sound on, so the icon says the opposite of what is heard. |
| TC-080 | Fail | DRA262612P0098 (NewCreated) | 2026-12-16 | 2026-12-16-r4-full | Leaving Add Text or Edit Music never brings the result page back: Back leads to the editor and then to Recent Task. |
<!-- /run-tables:carried -->

<!-- run-tables:fails (run-log.ts report-tables: do not edit between the markers) -->
## Fail and Blocked, by disposition

| Result | Disposition | Case | Carried | What |
|---|---|---|---|---|
| Fail | defect | TC-009 |  | The example video stands still for about 4-5 s right after the first-time hint fades, instead of playing on, with nothing on screen to say it is loading (3 of 4 tries). |
| Fail | defect | TC-035 |  | With 5 s of video time left the 5-s clips stay dimmed as if they did not fit, yet a tap on such a dimmed clip selects it. |
| Fail | defect | TC-084 |  | The average processing time is 9 min 56 s, over the 5-minute limit; uploads are fast. |
| Fail | defect | TC-017 | carried | After muting, the next template plays muted while its volume icon shows sound on, so the icon says the opposite of what is heard. |
| Fail | defect | TC-067 |  | The processing card never shows 「N minutes left ...」 and nothing on it moves: for about 10 min it reads 「Processing…」 over a still, empty progress bar. |
| Fail | defect | TC-080 | carried | Leaving Add Text or Edit Music never brings the result page back: Back leads to the editor and then to Recent Task. |
| Fail | defect | TC-059 |  | The reel made with Language 「中文 (台灣)」 mixes English captions into the Traditional Chinese text. |
| Fail | defect | TC-060 |  | The reel made with Language 「中文 (台灣)」 mixes English captions into the Traditional Chinese text (as TC-059), and 16:9 cannot be chosen (no Photos & Videos template on Stage has an Aspect Ratio row, TC-052: test-data). |
| Fail | question | TC-093 |  | 「Reel Creator」 is not under the Photo Toolbar's 「Effects」, where the toolbar sheet (R-006) puts it: it is a first-layer button of the Photo Toolbar, between 「Split」 and 「Duration」 (same as R4). |
| Fail | question | TC-096 |  | 「Reel Creator」 is not under the PIP Photo Toolbar's 「Effects」, where the toolbar sheet (R-007) puts it: it is a first-layer button of the PIP Photo Toolbar, between 「Split」 and 「Duration」 (same as R4). |
| Blocked | test-data | TC-039 |  | No photos & videos template on Stage has other limits than Paper Play's. |
| Blocked | test-data | TC-043 |  | Run during generation 2 of TC-084. |
| Blocked | test-data | TC-052 |  | Run during generations 3 and 4 of TC-084. |
| Blocked | test-data | TC-135 |  | No template offers Aspect Ratio, so there is no open menu to press Back on. |
| Blocked | test-data | TC-054 |  | No photos & videos template without settings on Stage: checked in this run, during generations 3 and 4 of TC-084: all 20 photos & videos templates show 「Language」 only (survey in TC-052, tools/survey-settings.sh); CMS c… |
| Blocked | test-data | TC-053 |  | No photos & videos template without Language on Stage: the template list the app holds (reel_creator_template_cache.list, read 2026-12-16 in this segment) has 20 Photos & Videos templates, every one with can_select_lang… |
| Blocked | test-data | TC-077 |  | 「TikTok」 cannot be judged on this phone: TikTok is not installed and the app hides a share target whose app is missing, by design (KP-273), so the 「TikTok」 line of step 2 needs a phone with TikTok; everything else passe… |
| Blocked | test-data | TC-081 |  | Step 3 cannot be run on this phone: TikTok is not installed and the result page hides a target whose app is missing, by design (KP-273), so there is no 「TikTok」 to tap and no store page; it needs a phone with TikTok. |
| Blocked | test-data | TC-058 |  | 16:9 cannot be chosen: Paper Play, like every Photos & Videos template on Stage, has no Aspect Ratio row (TC-052, CMS content). |
| Blocked | test-data | TC-071 |  | Not run by policy: needs moderation (test-data: no clip the moderation refuses (RD fixture not provided)) |
| Blocked | test-data | TC-064 |  | Not reached: the account holds 24133 credits (read on the page right before) and a reel costs 90, so 「Generate」 never finds too few credits. |
| Blocked | test-data | TC-066 |  | Not reached by the row's path: with 24133 credits the credit page cannot be opened from 「Generate」 with too few credits (TC-064). |
| Blocked | test-data | TC-136 |  | Not reached by the row's path: with 24133 credits the credit page cannot be opened from 「Generate」 with too few credits (TC-064). |
| Blocked | test-data | TC-065 |  | Not reached by the row's path: with 24133 credits the credit page cannot be opened from 「Generate」 with too few credits (TC-064), so whether a purchase there returns to the preview page by itself was not tested; 「16:9」… |
<!-- /run-tables:fails -->

<!-- run-tables:replay (run-log.ts report-tables: do not edit between the markers) -->
## Replay (27 rows had a replay list)

| What the result says | Rows | Results | Cases |
|---|---|---|---|
| 「Replayed from <run>」: played to the end, judged from its screenshots | 24 | 24 Pass | TC-008, TC-127, TC-024, TC-025, TC-041, TC-042, TC-131, TC-040, TC-015, TC-129, TC-021, TC-130, TC-128, TC-134, TC-137, TC-079, TC-082, TC-138, TC-139, TC-062, TC-063, TC-073, TC-088, TC-089 |
| 「Replay stopped at step N」: finished by hand | 2 | 2 Pass | TC-028 (step 15), TC-036 (step 34) |
| Had a list, the result names neither: run by hand | 1 | 1 Pass | TC-095 |
<!-- /run-tables:replay -->

<!-- run-tables:questions (run-log.ts report-tables: do not edit between the markers) -->
## Open questions (28: 26 determined, 2 filed)

| Question | Outcome | eBug | Settled by |
|---|---|---|---|
| Q-1 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-2 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-3 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-4 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-5 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-6 | determined |  | R2 (2026-12-09-r2-full, 17.0.0.2612041) |
| Q-7 | determined | DRA262612P0091 | R4 (2026-12-16-r4-full, 17.0.0.2612151) |
| Q-8 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-9 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-10 | determined | DRA262612P0085 | R3 (2026-12-10-r3-full, 17.0.0.2612041) |
| Q-11 | filed | DRA262612P0089 | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-12 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-13 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-14 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-15 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-16 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-17 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-18 | determined |  | R4 (2026-12-16-r4-full, 17.0.0.2612151) |
| Q-19 | determined | DRA262612P0087 | R3 (2026-12-10-r3-full, 17.0.0.2612041) |
| Q-20 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-21 | filed | DRA262612P0088 | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-22 | determined |  | Figma read (figma-design, 2026-12-07) |
| Q-23 | determined |  | R2 (2026-12-09-r2-full, 17.0.0.2612041) |
| Q-24 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-25 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-26 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-27 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
| Q-28 | determined |  | R1 (2026-12-04-r1-full, 17.0.0.2612041) |
<!-- /run-tables:questions -->

<!-- run-tables:observations (run-log.ts report-tables: do not edit between the markers) -->
## Observations (14: 9 knowledge, 2 environment, 3 tooling)

| Observation | Category | Closest case | Segment | Outcome | What |
|---|---|---|---|---|---|
| O-1 | knowledge | TC-005 | R5-a | knowledge: KP-270 corrected, KP-262 adjusted; DRA262612P0232 read 2026-12-16: verified OK, closed | contradicts KP-270: on 2026-12-16 17:47 Stage's Reel Creator row titles show the right emoji again on every row (fire, calendar, film camera, film strip, teddy bear, boxing glove)… |
| O-2 | knowledge | TC-009 | R5-b | knowledge: KF-035 (new); likely cause on draft ISS-RCO-41 | After a first entry on a cleared app the phone downloads 10-20 Mbps for more than 30 s from the Reel Creator Home's opening (17F-QAAPP-2.4G, A53); a template preview opened meanwh… |
| O-3 | environment | TC-007 | R5-b | table: fixtures.md: check the Wi-Fi after an offline row (KP-105) | After Wi-Fi off and on the phone can join 17F_QA_Wifi_5G instead of 17F-QAAPP-2.4G: check wifi status and tap 17F-QAAPP-2.4G in Settings > Wi-Fi (done after TC-007). |
| O-4 | tooling | TC-036 | R5-c | none: Two replay lists made from R4; both rows were finished and judged; the next run's lists are cut from R5 | Replay flow R5-b-03 (TC-036) runs on past the row into R4's extra check with album rcx-exact, which R4 removed from the phone, so it stops at step 34 after the row's own steps; th… |
| O-5 | knowledge | TC-027 | R5-c | knowledge: KF-008 and fixtures.md | On the A53 the album rc-opus on the All tab lists only the 22 videos: the videos (Movies/rc-opus) and photos (Pictures/rc-opus) are two albums of the same name, and the Photo tab… |
| O-6 | knowledge | TC-084 | R5-d | knowledge: KP-246, KP-254 | Use the wait on the A53, 2612151: four Paper Play reels went on after their page was left (template preview, Add Media, 20 templates opened meanwhile), each finished with one char… |
| O-7 | knowledge | TC-084 | R5-d | knowledge: KP-041 | Opening My Credits from Mine shows 「Claim daily credits」 first on a Free account; claiming adds 3 credits (25210 to 25213, ledger 「Daily Credit Bonus +3」 19:33). |
| O-8 | knowledge | TC-076 | R5-d | knowledge: KP-255, KP-254 | With PowerDirector in the background (Home screen) during a generation, the app's task cache turned to NetworkError about a minute after Generate (TC-060's task 28713700, 20:41:01… |
| O-9 | knowledge | TC-061 | R5-d | knowledge: KP-246: plan waits on 21 min | A Paper Play reel of ten 5-s clips (TC-061, task 28713761, 17.0.0 2612151) took 20 min 39 s from Generate to the server's finish, with the uploads done in 4 s and no error in the… |
| O-10 | environment | TC-081 | R5-e | table: fixtures.md names the TikTok phone; next draft rewords TC-077 and TC-081 (KP-273) | TC-077 (step 2) and TC-081 (step 3) name 「TikTok」, which this phone (A53) does not have; by KP-273 the result page hides a missing app, so both rows are Blocked test-data here ins… |
| O-11 | knowledge | TC-086 | R5-e | knowledge: KP-184, KP-234, KP-012 corrected | On the evening of 2026-12-16 (Stage, 2612151, en-US) AI Magic › AI Creation reads 「Reel Creator」 (2 of 2 launches); at 14:30 the same day (R4) it still read 「Cinematic Reel Creato… |
| O-12 | tooling | TC-095 | R5-e | none: Guard not changed: device scripts are shared with the AI Transition run in progress; to fix after it (match id, text, content-desc, not the class View); nothing was harmed | Replay flow R5-e-02 pressed 916,668 (--on View) on the card that was still 「Processing…」: the guard accepted the element's class name 「View」 (card_background) as the button text 「… |
| O-13 | knowledge | TC-098 | R5-f | knowledge: KP-246, KP-247, KF-021 | More Paper Play times on 2612151 (A53, ◆90, 8 photos + 2 clips, one task at a time, evening of 2026-12-16), Generate to the notice: 9 min 43 s, 9 min 23 s, 11 min 0 s, 10 min 57 s… |
| O-14 | tooling | TC-065 | wrap-up | fixed: launch-to-launcher.steps now waits for 「Reel Creator」, which matches both names; replayed OK | Recipe launch-to-launcher.steps waited for the tile label 「Cinematic Reel Creator」, which the Stage CMS now shows as 「Reel Creator」 on the Launcher, so it stopped at its last step… |
<!-- /run-tables:observations -->

<!-- run-tables:time (run-log.ts report-tables: do not edit between the markers) -->
## Time

| Segment | Test time |
|---|---|
| R5-a | 0h 25m |
| R5-b | 0h 27m |
| R5-c | 0h 58m |
| R5-d | 1h 50m |
| R5-e | 1h 04m |
| R5-f | 0h 04m |
| **Total** (with the time before the first case and after the last) | 4h 55m |

Wall 5h 14m (2026-12-16T09:45Z → 2026-12-16T14:58Z) · idle 0h 19m in 1 gap(s) over 15 min (`run-log.ts time`).
<!-- /run-tables:time -->

<!-- run-tables:usage (run-log.ts report-tables: do not edit between the markers) -->
## AI usage

| Segment | Made with | Model | AI steps | Input | Cache write | Cache read | Output | Weighted |
|---|---|---|---|---|---|---|---|---|
| R5-a | Claude | claude-opus-5-5 | 44 | 0.00 M | 0.22 M | 6.18 M | 0.04 M | 1.11 M |
| R5-b | Claude | claude-opus-5-5 | 53 | 0.00 M | 0.22 M | 8.10 M | 0.04 M | 1.27 M |
| R5-c | Claude | claude-opus-5-5 | 61 | 0.00 M | 0.54 M | 9.51 M | 0.04 M | 1.84 M |
| R5-d | Claude | claude-opus-5-5 | 80 | 0.00 M | 2.28 M | 13.55 M | 0.06 M | 4.50 M |
| R5-e | Claude | claude-opus-5-5 | 55 | 0.00 M | 0.82 M | 7.61 M | 0.04 M | 1.97 M |
| R5-f | Claude | claude-opus-5-5 | 21 | 0.00 M | 0.19 M | 2.27 M | 0.01 M | 0.53 M |
| wrap-up | Claude | claude-opus-5-5 | 25 | 0.00 M | 0.17 M | 5.20 M | 0.03 M | 0.89 M |
| **Total** | Claude | claude-opus-5-5 | 339 | 0.00 M | 4.45 M | 52.43 M | 0.26 M | 12.11 M |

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
