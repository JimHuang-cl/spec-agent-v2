# Reel Creator — Opus5.5 templates (Android) — round R4 (full run, MUI aside, old run format) — report

Table: approved v1 (`../../cases.csv`), phase `R4` of `drafts/20261204-153133/phases.json` (112 rows, the six segments of R1 to R3).
Plan `../RUN-PLAN-20261216-R4.md` (REQ-025). Samsung Galaxy A53 SM-A5360 R5CTB22S05Y, Android 15, build 17.0.0 (2612151,
TR261215-0049), Stage, account qau2 CLT (Free), 2026-12-16 10:56 to 17:09 (UTC+8). Every case run by hand: no segment briefs,
nothing carried forward, no replay, no rows during a generation's wait. Nothing filed on eCL, no ticket commented on.

## Summary

- **88 Pass, 12 Fail (8 defect, 4 question), 12 Blocked (all test-data), 0 Not run.** R3: 55 / 12 / 45; R1: 52 / 18 / 42.
- **Photos & Videos templates generate on this build.** It is the first full run where the rows ran on the templates they are
  written for: 17 Paper Play reels (◆90 each), all finished, each charged once, none refunded.
- **Performance (TC-084): processing 13 min 17 s on average, limit 5 min: Fail. Upload 7 s on average, limit 50 s: pass.**
- **Three new eBug drafts** (ISS-RCO-37 to 39). Six failed rows repeat open same-OS tickets; TC-077 and TC-081 stay a question.
- **Not tested: too few credits.** The account holds about 25,600 credits and a reel costs 90, so TC-064, TC-065, TC-066 and
  TC-136 are Blocked. They need a test account with fewer than 90 credits.
- **Nobody listened to the narration of any reel.** The narration's language and wording are unchecked in every generation row.

## TC-084, five timed generations (6 photos + 4 five-second clips, 10/40, video 00:20)

| Reel | Generate tapped | Upload | 「View」 | Processing |
|---|---|---|---|---|
| 1 | 15:57:01 | 6 s | 16:10:58 | 13 min 51 s |
| 2 | 16:11:17 | 7 s | 16:25:26 | 14 min 2 s |
| 3 | 16:25:46 | 6 s | 16:39:07 | 13 min 15 s |
| 4 | 16:39:24 | 8 s | 16:51:18 | 11 min 46 s |
| 5 | 16:51:41 | 10 s | 17:05:24 | 13 min 33 s |
| **Average** | | **7 s** | | **13 min 17 s** |

Logcat has no upload or apply line for these templates (KP-125), so the times come from the app's own task cache, read about every
2 s (`tools/gen-timing.py`, raw lines in `tools/gen-timing.log`). Upload = tap to the apply time; processing = apply time to the
finished state, which the app learns by polling, so a reel can be up to about 10 s quicker than shown.

## Credits and purchase

R4-f: 26060 before, 450 charged (five ledger rows of -90), 25610. One test purchase, 17:08: the 50-credit pack (NT$330) on a Google
Play sheet that read 「Test card, always approves」 and 「This is a test order, you will not be charged.」; balance 25660.
The whole run used 17 × 90 = 1530 credits (27140 at the start). The daily credits were not claimed.

## Compared with R1 and R3

Both earlier runs were on the A55 with build 2612041. R1 could not generate at all (DRA262612P0080) and R3 had no Photos & Videos
template on Stage, so many of their rows were Blocked or ran on a photo template.

| Change | Cases |
|---|---|
| Fail in R3, Pass now | TC-001 (shortcut name), TC-016 (drag preview), TC-018 (「More」), TC-070 (Retry offline), TC-083 (feedback screenshot) |
| Fail in R1 and Blocked in R3, Pass now | TC-024, TC-025, TC-029, TC-046, TC-047, TC-048, TC-055 (TC-025 and TC-029: the 10-file minimum was ruled expected, DRA262612P0087) |
| Pass in R3, Fail now | TC-017 (icon against the sound), TC-059 and TC-060 (English captions; R3 used a photo template with no Language), TC-067 (R3 used a photo template, whose card shows the time left) |
| Blocked in R3, Fail now | TC-035 (Pass in R1), TC-084 (first time measured) |
| Fail in R3 and now | TC-077, TC-081 (R3: Shorts, IG Reels, Instagram missing; now only TikTok), TC-080, TC-086, TC-093, TC-096 |
| Run in R3, Blocked now | TC-064, TC-065, TC-066, TC-136 (R3's account had 6 credits), TC-058 (16:9) |

In all, 36 rows went from Blocked to Pass. R3 to R4 on the same verdict: 47 Pass, 6 Fail, 7 Blocked.

## Failed rows and their eBugs

| Case | eBug | Status read 2026-12-16 |
|---|---|---|
| TC-035 | **draft ISS-RCO-37**: Add Media dims 5-s clips that a tap still selects | new |
| TC-059, TC-060 | **draft ISS-RCO-38**: the Traditional Chinese reel has English titles and captions | new |
| TC-067 | **draft ISS-RCO-39** for the missing 「Downloading...」; DRA262612P0189 for the time left and the empty bar | new; QA Propose Wont Fix (PM agreed) |
| TC-017 | DRA262612P0188 | Assigned |
| TC-080 | DRA262612P0098 | NewCreated, PM to define the behaviour |
| TC-084 | DRA262612P0190 | Assigned |
| TC-086 | DRA262612P0081 | Fail (a colleague verified it as failing on 2612151 the same day) |
| TC-093, TC-096 | DRA262612P0088 (Q-21) | NewCreated, PM reconsidering |
| TC-077, TC-081 | none: question, below | |

Drafts and review page: `../../ebugs/2026-12-16-r4/` (222 tickets searched, 88 open on 17.0.0 read against each card; `dedupe.txt`).
R2's unfiled draft ISS-RCO-15 (Free account with too few credits gets the Pro page) was not reached; ISS-RCO-16 no longer holds.

## Questions kept as questions

- **TC-077, TC-081, TikTok:** the result page has no 「TikTok」 on this phone, where TikTok is not installed. RD's note on
  DRA262612P0097 calls hiding a target that is not installed 「the intended install check」, said of Instagram, and R3's phone listed
  TikTok. So it is probably by design; a recheck with TikTok installed would settle it. Give it a Q-id at the next draft.
- **TC-093, TC-096, Q-21:** Reel Creator is on the first toolbar layer, not under 「Effects」. Waits for PM (DRA262612P0088).
- **Q-11:** which files are unsupported. Waits on DRA262612P0089.
- **TC-064:** what 「Generate」 opens with too few credits on a Free account. Not reached.

## Broken emoji on the Home (O-18 corrects O-15)

The results of TC-090, TC-091, TC-093, TC-094, TC-096 and TC-097 cite O-15, which blamed the editor entry. **Read O-18 instead:** every
Reel Creator Home shows the wrong characters since the app fetched newly published Stage data at 14:56, whatever the entry, and still
at 17:08 after a relaunch. The evidence points to the Stage CMS data, not the app: the build did not change, and the app's saved copy of
the server's list held whole emoji at 12:16 and cut ones (U+F525 for U+1F525) afterwards. The raw server answer was not captured, so the
app's own parsing is not fully excluded. A colleague filed it the same day as DRA262612P0232, in the CMS content project.
The verdicts of those rows do not depend on it.

## Limits of this run's evidence

- **R4-d's log slices do not match its cases:** its results were recorded in batches, so `by-case/` windows are off. Use the clock times
  in the results to find the log lines (`logs/R4-d-20261216-142826`). The other segments' windows match.
- TC-065, TC-066 and TC-136 were seen only on the credit page opened from the credit pill, not from 「Generate」.
- TC-093's verdict was given after earlier results had been read.
- All generations used 「Paper Play」 and test-pattern media. Aspect Ratio could not be tested: no Stage template offers it.

## Table changes for the next draft

TC-073 (the home icon leads to the Launcher, O-12); TC-025 and TC-029 (template minimum), TC-024 and TC-042 (as R3 noted); a Q-id for
TikTok and one for TC-064; boundary rows need clips without audio (O-5); TC-064 to TC-066 and TC-136 need a low-credit account in
`fixtures.md`.

## Coverage page

`coverage-page.ts … --runs 2026-12-16-r4-full` (local `android/coverage.html`): 139 controls, 74 pressed by a row that ran, 5 blocked,
60 not applicable; 58 arrows, 46 walked, 3 blocked, 9 not applicable; notes 13 / 127. R3: 57 and 31.

## Knowledge

Inbox items I-263 to I-268 and 12 observations processed. New: KF-034, KP-270 to KP-273. Corrected: KF-004, KF-021, KF-028, KP-247.
Open: `open-add-media.steps` has an outdated note, and `buy-credits-50.steps` does not work on the A53 (English Play sheet).

## Phone at the end

Launcher, app language en-US (no per-app override), media volume 0, notifications on, stay awake on, no debug switch, log capture stopped.
**Wi-Fi is left on 17F-QAAPP-2.4G; before the run it was 17F_QA_Wifi_5G.** Account Free, 25660 credits. Left on the phone: the rc-opus
media, 17 tasks in Recent Task, four editor projects, one saved reel.

## Account usage readings

The shared account's weekly figure went from 43 % (11:00) to 54 % (15:54, the last reading, before R4-f), with another run on the same
account at the time. The ledger table below counts this run only; R4-f's wrap-up after its last case is not in its row.

<!-- run-tables:tally (run-log.ts report-tables: do not edit between the markers) -->
## Tally (112 rows of phase R4)

| Segment | Rows | Pass | Fail | Blocked | Inconclusive | Not run | Carried, not run (in Fail / Blocked) |
|---|---|---|---|---|---|---|---|
| R4-a | 28 | 27 | 1 | 0 | 0 | 0 | 0 |
| R4-b | 21 | 19 | 1 | 1 | 0 | 0 | 0 |
| R4-c | 17 | 12 | 0 | 5 | 0 | 0 | 0 |
| R4-d | 28 | 20 | 6 | 2 | 0 | 0 | 0 |
| R4-e | 13 | 10 | 3 | 0 | 0 | 0 | 0 |
| R4-f | 5 | 0 | 1 | 4 | 0 | 0 | 0 |
| **Total** | 112 | 88 | 12 | 12 | 0 | 0 | 0 |

By disposition: Fail: 8 defect, 4 question · Blocked: 12 test-data.
<!-- /run-tables:tally -->

<!-- run-tables:fails (run-log.ts report-tables: do not edit between the markers) -->
## Fail and Blocked, by disposition

| Result | Disposition | Case | Carried | What |
|---|---|---|---|---|
| Fail | defect | TC-017 |  | After muting, the next template plays muted while its volume icon shows sound on, so the icon says the opposite of what is heard. |
| Fail | defect | TC-035 |  | With 5 s of video time left the 5-s clips stay dimmed as if they did not fit, yet a tap on such a dimmed clip selects it. |
| Fail | defect | TC-067 |  | The processing card never shows 「N minutes left ...」 and nothing on it moves: for 15 min 39 s it reads 「Processing…」 over a still, empty progress bar. |
| Fail | defect | TC-080 |  | Leaving Add Text or Edit Music never brings the result page back: Back leads to the editor and then to Recent Task. |
| Fail | defect | TC-059 |  | The reel made with Language 「中文 (台灣)」 mixes English captions into the Traditional Chinese text. |
| Fail | defect | TC-060 |  | The reel made with Language 「中文 (台灣)」 mixes English captions into the Traditional Chinese text (as TC-059), and 16:9 cannot be chosen (no photos & videos template on Stage has an Aspect Ratio row, TC-052: test-data). |
| Fail | defect | TC-086 |  | The AI Magic card still reads 「Cinematic Reel Creator」, not the new name 「Reel Creator」 (2 of 2: also after a fresh launch; the Launcher shortcut reads 「Reel Creator」; the card name comes from the CMS, KP-012). |
| Fail | defect | TC-084 |  | The average processing time is 13 min 17 s, over the 5-minute limit; uploads are fast. |
| Fail | question | TC-077 |  | 「Share to」 has no 「TikTok」: on this phone, where TikTok is not installed, the row reads Shorts, YouTube, IG Reels, Instagram, Facebook, More (Instagram, YouTube and Facebook are installed; the app seems to hide an app t… |
| Fail | question | TC-081 |  | TikTok cannot be reached: the result page shows no 「TikTok」 (the app is not installed on the phone), neither a share nor the store page. |
| Fail | question | TC-093 |  | 「Reel Creator」 is not under the Photo Toolbar's 「Effects」, where the toolbar sheet (R-006) puts it: it is a first-layer button of the Photo Toolbar, between 「Split」 and 「Duration」. |
| Fail | question | TC-096 |  | 「Reel Creator」 is not under the PIP Photo Toolbar's 「Effects」, where the toolbar sheet (R-007) puts it: it is a first-layer button of the PIP Photo Toolbar, between 「Split」 and 「Duration」. |
| Blocked | test-data | TC-039 |  | No photos & videos template on Stage has other limits than Paper Play's. |
| Blocked | test-data | TC-043 |  | The 「Aspect Ratio」 row of the settings card cannot be checked: no photos & videos template on Stage offers it (survey of all 20 in TC-052, CMS content). |
| Blocked | test-data | TC-052 |  | No template offers Aspect Ratio, so there is no menu to open. |
| Blocked | test-data | TC-135 |  | No template offers Aspect Ratio, so there is no open menu to press Back on. |
| Blocked | test-data | TC-054 |  | No photos & videos template without settings on Stage: all 20 show a settings card with 「Language」 on this build (survey in TC-052, tools/survey-settings.sh; CMS can_select_language = true on each). |
| Blocked | test-data | TC-053 |  | No photos & videos template without Language on Stage: all 20 show the 「Language」 row on this build (survey in TC-052, tools/survey-settings.sh; CMS can_select_language = true on each), so nothing was generated for this… |
| Blocked | test-data | TC-058 |  | 16:9 cannot be chosen: Paper Play, like every photos & videos template on Stage, has no Aspect Ratio row (TC-052, CMS content). |
| Blocked | test-data | TC-071 |  | Not run by policy: needs moderation (test-data: no clip the moderation refuses (RD fixture not provided)) |
| Blocked | test-data | TC-064 |  | Not reached: the account holds 25610 credits and a reel costs 90, so 「Generate」 never finds too few credits. |
| Blocked | test-data | TC-066 |  | Not reached by the row's path: with 25610 credits the credit page cannot be opened from 「Generate」 with too few credits (TC-064). |
| Blocked | test-data | TC-136 |  | Not reached by the row's path: with 25610 credits the credit page cannot be opened from 「Generate」 with too few credits (TC-064). |
| Blocked | test-data | TC-065 |  | Not reached by the row's path: with 25610 credits the credit page cannot be opened from 「Generate」 with too few credits (TC-064), so whether a purchase there returns to the preview page by itself was not tested; 「16:9」… |
<!-- /run-tables:fails -->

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
## Observations (22: 7 finding, 13 knowledge, 1 environment, 1 spec)

| Observation | Category | Closest case | Segment | Outcome | What |
|---|---|---|---|---|---|
| O-1 | finding | TC-002 | R4-a | none: Slow 17F_QA_Wifi_5G network (KP-105); the Demo looped normally after 60 s and on the other network | On the first entry after pm clear (Samsung A53, 2612151) the Demo page's video crawled for the first 45 s: one scene each held about 14 s, 12 s and 15 s in a 60 fps recording with… |
| O-2 | finding | TC-006 | R4-a | ticket: DRA262612P0133 (Close): its fix leaves a card plain after a failed load; the failure came from the slow network | Reel Creator Home card images (webp, one measured at 4.9 MB) failed to load on 17F_QA_Wifi_5G: logcat Glide 'Load failed' with SocketTimeoutException / Socket is closed. |
| O-3 | environment | TC-009 | R4-a | none: Network (KP-105); the run moved to 17F-QAAPP-2.4G | On 17F_QA_Wifi_5G template example videos stopped for 5-7 s a moment after they opened (Paper Play near 1.7 s, Retro Poster near 1.1 s) with no loading sign; about 86 kB/s arrived… |
| O-4 | knowledge | TC-016 | R4-a | knowledge: KF-028 | The template preview's timeline drag now shows the frame under the finger in both directions on Paper Play (20 s example, A53, 2612151), contradicts KF-028 (one still frame, or a… |
| O-5 | knowledge | TC-036 | R4-c | ebug: ISS-RCO-37 | The rc-opus clips carry an audio track that makes Android's MediaStore read them 21 ms long (5.021 s, 290.021 s, 300.021 s). |
| O-6 | knowledge | TC-024 | R4-c | knowledge: KF-034 | On 2612151 Add Media's bottom panel with 「0/40 files · Video 00:00 / 05:00」 shows before any pick (the earlier build's missing panel, DRA262612P0083, is gone); there is still no 「… |
| O-7 | knowledge | TC-026 | R4-c | knowledge: KP-189 | Paper Play's preview page reads Generate ◆90 (27140 credits, Free, 2612151); KF-005 gives ◆70, KP-189 says ◆90 for Cover Story and Memory Quest since December 15. |
| O-8 | knowledge | TC-052 | R4-c | knowledge: KP-271, KF-001, KF-004 | The app keeps Reel Creator's template list as the CMS sends it in /sdcard/Android/data/<pkg>/files/CinematicReelCreator/reel_creator_template_cache.list (JSON, adb-readable, 32 te… |
| O-9 | knowledge | TC-055 | R4-d | knowledge: KF-033, KP-246, KP-272 | Paper Play (4 clips + 6 photos, ◆90) on 2612151 took 11 min 12 s from Generate to 「View」 with an empty progress bar, then the result opened at once; agrees with KF-033 and KP-246. |
| O-10 | finding | TC-078 | R4-d | ticket: DRA262611P0369 | 「Save」 on a Reel Creator result writes the file to the album folder Movies/cyberlink/PowerDirector/Video Enhance/ (ReelCreator_28707147 - <ms>.mp4), another tool's name. |
| O-11 | finding | TC-076 | R4-d | none: Same toast as DRA252508-0017, closed NAB without a reason; no spec basis, listed under Not raised for the reviewer | Opening PowerDirector from the completion push shows the toast 「PiP video was enabled before.」 over the splash and the loading result page (17.0.0.2612151, A53): reads like a debu… |
| O-12 | spec | TC-073 | R4-e | table: Answers Q-6: TC-073's home icon leads to the Launcher Home; change the row at the next draft | Recent Task's home icon leads to the PowerDirector Launcher Home, also when Recent Task was opened from the Reel Creator Home (2612151, A53); answers the assumption of Q-6 / R-096. |
| O-13 | knowledge | TC-074 | R4-e | knowledge: KF-021 | The reel is downloaded by the app itself right after the completion notice (DownloadUriTask 13:21:51 – 13:22:02 after the push at 13:21:48), before any 「View」: adds to / contradic… |
| O-14 | knowledge | TC-057 | R4-e | knowledge: KP-246, KP-189 | Seven Paper Play reels on 2612151 (◆90 each) took 15 min 39 s, 9 min 36 s, 9 min 41 s, 9 min 54 s, 8 min 47 s (clips only), 11 min 6 s (photos only) and 11 min 5 s; none failed, n… |
| O-15 | finding | TC-090 | R4-e | none: wrong cause, corrected by O-18 | Reel Creator Home opened from the editor (Global › AI Magic) draws a wrong Chinese-looking character instead of each row title's emoji: 「Trending 灥」, 「Year-End Recap 喎」, 「Cinemati… |
| O-16 | finding | TC-095 | R4-e | ebug: ISS-RCO-39 | A Reel Creator task reads 「View」 as soon as the server is done, but the result page then shows only a spinner until the app has downloaded the reel: 54 s for a 64 MB reel (TC-092,… |
| O-17 | knowledge | TC-095 | R4-e | knowledge: KF-021, KP-254 | The completion notice can come late: in TC-095 Recent Task showed 「View」 from 15:34:53, the push and the in-app 「Good news!」 banner came at 15:37:17, 2 min 24 s later and after th… |
| O-18 | finding | TC-090 | R4-f | ticket: DRA262612P0232 | Corrects O-15 (it is not the editor entry): since 14:56 every Reel Creator Home, from the Launcher and after a relaunch too, draws a wrong Chinese-looking character instead of the… |
| O-19 | knowledge | TC-092 | R4-f | knowledge: KP-247 | DRA262612P0191 (KP-247) does not reproduce on 2612151: after a full generation and viewing the reel, ‹ back to the editor leaves the time at 00:00/00:05, selection and clips uncha… |
| O-20 | knowledge | TC-088 | R4-f | knowledge: KP-246 | Four Paper Play reels (8 photos + 2 clips, ◆90) on 2612151 took 14 min 29 s, 15 min 19 s, 9 min 53 s and 8 min 33 s from Generate to the notice or 「View」; all finished, each charg… |
| O-21 | knowledge | TC-084 | wrap-up | knowledge: KP-254, KP-246, KP-125 | Reel Creator's task cache (KP-254) times a Photos & Videos task end to end although logcat has no upload line: resultStatus.a goes Uploading, TaskCreateSuccess, Waiting (about 60… |
| O-22 | knowledge | TC-065 | wrap-up | knowledge: KP-071, KF-019, KP-197 | Buying a 50-credit pack from My Credits opened with the credit pill (2612151, Free, SKU pdrm_50_credit_freeuser): the Play sheet is in English on this A53 (「Test card, always appr… |
<!-- /run-tables:observations -->

<!-- run-tables:time (run-log.ts report-tables: do not edit between the markers) -->
## Time

| Segment | Test time |
|---|---|
| R4-a | 0h 39m |
| R4-b | 0h 29m |
| R4-c | 0h 39m |
| R4-d | 1h 46m |
| R4-e | 1h 23m |
| R4-f | 1h 17m |
| **Total** (with the time before the first case and after the last) | 6h 19m |

Wall 6h 19m (2026-12-16T02:56Z → 2026-12-16T09:15Z) · idle 0h 00m in 0 gap(s) over 15 min (`run-log.ts time`).
<!-- /run-tables:time -->

<!-- run-tables:usage (run-log.ts report-tables: do not edit between the markers) -->
## AI usage

| Segment | Made with | Model | AI steps | Input | Cache write | Cache read | Output | Weighted |
|---|---|---|---|---|---|---|---|---|
| R4-a | Claude | claude-opus-5-5 | 130 | 0.00 M | 0.84 M | 27.77 M | 0.08 M | 4.24 M |
| R4-b | Claude | claude-opus-5-5 | 131 | 0.00 M | 0.45 M | 31.27 M | 0.08 M | 4.10 M |
| R4-c | Claude | claude-opus-5-5 | 115 | 0.00 M | 0.85 M | 22.60 M | 0.08 M | 3.74 M |
| R4-d | Claude | claude-opus-5-5 | 103 | 0.00 M | 2.16 M | 22.18 M | 0.07 M | 5.27 M |
| R4-e | Claude | claude-opus-5-5 | 97 | 0.00 M | 1.67 M | 20.72 M | 0.07 M | 4.51 M |
| R4-f | Claude | claude-opus-5-5 | 55 | 0.00 M | 1.86 M | 13.22 M | 0.05 M | 3.88 M |
| **Total** | Claude | claude-opus-5-5 | 631 | 0.00 M | 7.84 M | 137.76 M | 0.43 M | 25.74 M |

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
| todo | done | To do summary of pdr android rewritten and saved 2026-12-16 (library/pdr/summary.android.json) |
<!-- /run-tables:wrapup -->
