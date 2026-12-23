# Analysis: coverage passes, standing inputs, value check, verdict rules

Part of the spec-agent-v2 skill (workflow steps 2–3), after `reading-the-spec.md`. Run
`node scripts/profile.ts <product>/<feature> spec-agent-v2` first: a product's own analysis rules (its tier and
quota setup, a named feature's sources, its toolbar sheet) are there and win over this file. Why a rule exists (the
run, ticket or request that showed it) is in `../HISTORY.md`.

## Contents

Pass, rule and section numbers are cited across the repo and never change. A pass that moved keeps its number and a
pointer here.

| Where | What | File |
|---|---|---|
| Coverage passes, intro | A cell the spec defines gets a row; *PM decisions and device questions* | here |
| Pass 1 | Flow arrows | here |
| Pass 2 | States per job, *Error classes* | here |
| Pass 3 | Fields × rules | here |
| Pass 4 | Numbers, *Ranges and lookup bands*, *During a gesture*, *Scenarios, not only rules* | here |
| Pass 5 | Persistence and sessions | here |
| Pass 6 | MX flows | here |
| Pass 7 | PM-only features, *Design and PM disagree*, *Design first*, a Design frame older than the newest PM file | here |
| Pass 8 | Exits × stages, *Android system Back* | here |
| Pass 9 | Hidden clauses | `analysis-variants.md` |
| Pass 10 | Variants: appearances, repeated screens, languages, setting values, *Every combination*, category rules | `analysis-variants.md` |
| Pass 10b | Control states | `analysis-variants.md` |
| Pass 11 | Every control, *Twin and look-alike controls* | `analysis-controls.md` |
| Pass 12 | Every entry point, every control once | `analysis-controls.md` |
| Standing inputs 1–6 | Request ledger, tickets, build notes, template roster, run findings, domain knowledge | here |
| Spec agent v1 comparison | A report on request only | `spec-agent-v1-comparison.md` |
| Value check 1–5 | Merge, drop, retire, park (*Look for a free route first*), old spec sets | here |
| Coverage and verdict rules 1–10 | What each row must contain and how a run is judged (*verdict rule N*) | here |

## Coverage passes (user, 2026-10-21)

Reading board by board finds what is drawn; these passes find what the spec states but a reading skips. Run them on
the board notes before writing `requirements.md`, on every new table and every update. Each pass writes its own
requirements (cite the board as usual). A cell the spec defines becomes a requirement and gets a row; a cell the
spec is silent on becomes an Open question, never an invented case, except the user's QA rules (Stop notice, leave
and return, waits), which apply to every job.

**PM decisions and device questions (2026-12-22).** First decide who can answer. A missing rule, unresolved
conflict, unspecified wording, timing threshold or product decision goes to `[PM]` in Open questions. Follow
`pm-questions.md` before writing rows. This applies throughout the passes, including references to assumptions.
An observation of the current app cannot decide intended behaviour. Keep any independent requirement covered.
Only device questions get observing rows. When a device question is
written (in an analysis, from a ruling, or at a phase wrap-up), a row is written with it that takes the app to the
point in question and records what it does. Where the rows can rest on an assumption, the row asserts the assumption;
where nothing can be assumed (「stop, jump back or loop?」), the row's Expected Result says what to record and that any
outcome is recorded as a Fail (question) for the owner, not a pass. The question names the row's TC id, so the next
run reaches it and its wrap-up can determine or file it (`ebugs.md` step 1). A question no row can observe (a spec
file nobody has read) ends `No row: <why>`. `check.ts` warns on an Open question that names no active row: a
question that says 「No row asserts it」 stays open run after run.

1. **Flow arrows.** One requirement per arrow in `arrows.json` (`[DS: flow arrow <node> <Figma URL>]`). Each needs
   a row: its own, or an existing row that walks the edge, named on the requirement as `Walked by: TC-…`
   (`check.ts` accepts that as coverage). A forward edge does not cover its return edge. A row that stops at a
   confirmation dialog covers only the arrow into the dialog: the confirming edge (Delete → the cards are gone) needs a
   row that taps it (2026-10-27).
2. **States per job.** List every job the feature runs (for a chat-driven generator: outline, characters, a
   custom character, chat revision, storyboard, scene image and location, chat image update, storyboard preview,
   scene video, video regeneration, full video, captions, download/export) and fill a grid in `requirements.md` → `### Job
   states`: start/loading, success, failure (copy and refund), retry, second failure, partial success, Stop (notice
   and credits), leave and return, longest wait, done notice (toast, push). The start/loading cell names the row that
   checks that job's own status line (「I'll create a video - give me a moment...」), not another job's (2026-10-27).
   The retry cell checks what the retry brings back (the whole result, e.g. the
   outline with its characters), and the success cell checks that no message claims a result before it exists
   (2026-10-27). Each cell names the rows that check it or
   says `n/a (spec silent)` / `n/a (<reason>)`; `check.ts` fails an empty cell or a row ID that is not active.
   **Error classes (user, 2026-10-22):** a second grid `### Error classes` splits the failure column by the
   classes the spec names (4xxx, 5xxx, 6xxx, …): rows = jobs, each cell the rows that check that class's card copy,
   ⓘ, dialog and refund. A rule stated for one job's class (e.g. 「5xxx cards drop the ⓘ」) is checked on every job it
   names: one failure column hides the classes.
3. **Fields × rules.** List every input (idea, character description, scene description, scene-video description,
   rename, age, voice) and apply every rule the spec states for any input to all the inputs it names: limit and
   counter, paste, recover below the limit, required, each way to finish editing, discard on close. Discard on close
   means every button of the discard dialog (Keep editing keeps every input, Discard saves nothing) and every way to
   close (X, swipe, Android back), not only that the dialog appears (2026-10-27). Option lists (Gender, Ethnicity,
   languages): each option the spec names, once, in the spec's order (2026-10-27).
4. **Numbers.** Every number the spec states (credits, durations, counts, sizes, percentages, line limits) gets a
   requirement that quotes it. A pick "at random from a pool of N" gets a row that draws several times and checks the
   picks vary within the pool, not one that taps twice (2026-10-27). Credit numbers are binding (see requirements.md format).
   **Ranges and lookup bands (user, 2026-11-12).** A stated range or a lookup table of bands
   (「source 1–30 fps → 30fps, 31–60 → 60fps」) gets fixtures at both ends of every band, and at the two outer ends
   of the whole range: its lowest value (the 1 of 「1–30」) and its highest, or the highest a source can have when it
   is open-ended. Edges where two bands meet are not enough (24, 30, 31, 50, 60, 61, 120 and 240 fps leave out
   1 fps, where an app may select nothing). List each range's
   values in the requirement's grid line so `check.ts` readers see which ends a row takes.
   **During a gesture (user, 2026-11-12).** A rule that something follows a drag while it moves (a Preview
   frame following a handle, a time following a knob) is a timing rule: its row's Notes say 「Evidence: screen
   recording of the whole drag」 (`run-android.md`, *Judging a drag*; on iOS a recording through the run tools), its
   Expected Result checks several moments during the movement, not only the end, and when the spec gives no allowed
   delay the analysis queues the threshold as a `[PM]` question. Check the specified motion and record the delay
   without inventing a pass threshold. One screenshot per row passes a lag a recording shows.
   **Scenarios, not only rules (user, 2026-11-12).** A row that checks a rule once does not
   cover its scenarios. Each gesture is run in both directions (a selection body dragged later *and* earlier, each
   handle dragged outward *and* inward). Each limit is approached from just under it, with a start after 00:00 as well
   as from 00:00, and checked to the frame, not only by the rounded label. A price rule is read at several lengths:
   a short one, a middle one and the Mode's own limit (30 s, 90 s and 8:00 / 2:30), and in both directions of a
   setting switch that changes it. A default derived from a source (selection length, fps, resolution) is read on
   the screen that shows it, together with the label of the source it came from. Not enough, for example:
   a price read at 1 s and 3.2 s only, the body dragged one way, 29 / 59 / 119 fps never opened.
5. **Persistence and sessions.** For everything the feature saves (task, title, thumbnail, chat position, episode),
   check reopen, rename, same and new session, reinstall and next episode, as far as the spec states them.
6. **MX flows.** Tiers, daily chats, charge cards, first-use credits, free trial, discount. The MX file is part of
   the spec set (Design, then MX, then PM).
7. **PM-only features (user, 2026-10-21).** A feature, state or rule the newest PM spec states but the Design spec
   does not draw still becomes requirements and rows now, written from the PM spec: source tag `[PM:<board>]`,
   Notes 「PM-only: no Design frame yet (Design <date>)」. Never skip one or hold it back as a question. When a later
   Design spec draws it, the update modifies those rows to the Design version (Change `modified`, reason "Design
   now draws it") or removes them if the Design leaves the feature out on purpose (an explicit removal note, not
   mere absence). Each update re-checks every PM-only row against the new Design.
   **Design and PM disagree (user, 2026-10-22):** use whichever is **newer** when the dates tell (a dated update
   board, a "1005_Update" label, a "10/16 update" note): e.g. PM 10/16 three video models beat the older Design frame,
   and the Design 1005 "Exceed word limit" frame beats PM §13.11 of 10/2. Write the row from the newer source and put
   the other one in Notes; re-check it at every update of either spec. When the dates can't tell which is newer,
   write the row from the Design (default), mark it 「check on device」 in Notes, check the app's behaviour in the next
   run, and decide with the user before filing anything on it.
   **Design first (user, 2026-11-13):** where the two disagree the Design has priority; the PM
   wins only when its item is **newer** (above) or was **created from a bug** (it cites an eBug, or its note says it
   answers one). A newer PM item wins even when it is only a proposal ([建議]) (user, 2026-11-13: a dated PM
   proposal stays over an undated Design note). An older PM item never beats a Design
   frame or a Design note whose words cover the case; an Open question's assumption follows the same order. Date a
   Design item by the label on its own board: a dated label on another board of the same section (「1005_Update」 on
   Main Flow) does not date it; a PM page written to align with a Design version (「對齊 Design 26.09 v2（9/29）」) is
   newer than that version. Put the losing version in Notes and the Open question.
   **A Design frame older than the newest PM spec file (user, 2026-10-22):** where it conflicts with that PM
   file, the PM governs, even when the PM board itself carries an older date (a Design frame labelled 1016 loses to
   a PM spec file of 10/21). What such a frame adds and the PM does not contradict (another exit, a landing page) still
   becomes rows; where the PM says nothing, the newest Design frame beats an older Design frame. Earlier answers
   decided by board dates stand until the user re-decides them.
8. **Exits × stages (user, 2026-10-22).** List every way out of the chat the spec names (Back, system back
   on Android, History, New chat, the credit pill, a sheet's X / Cancel) and every stage (empty chat, outline
   generating, saved with nothing generating, each short job generating, video generating). Fill `### Exit × stage`
   in `requirements.md`: each cell names the rows that check the dialog (or its absence), what Stay / Keep Generating
   does and the page Leave anyway opens, or `n/a (<reason>)`. A rule stated for one exit (「Back during generation
   asks first」) applies to every exit the spec says is equivalent (Design 1016: 「任何階段都適用」). `check.ts` fails an
   empty cell or an inactive row. A failed job is a stage too (outline failed before any outline exists: the chat
   must still ask before leaving and must not be saved; 2026-10-27). Sheets with their own exits get the
   same treatment for each exit × each of their states: X and Cancel, each answer of the dialog they open
   (2026-10-27).
   **Android system Back (user, 2026-10-28):** on an Android table, system Back is an exit of **every** page,
   sheet, dialog, popup, picker, editor and full-screen viewer the feature opens, not only of the chat. List them in
   `### System back` in `requirements.md` (one line per screen, from `inventory.json` screens and panels plus the
   pages the PM spec names): each names the row that presses system Back there and what it must do (the same as the
   screen's own X / Cancel / Back when the spec draws one, the leave dialog where the spec asks first, closing the
   keyboard first when an input has focus), or `n/a (<reason>)`. A screen the spec gives no way out does not stay
   silent: its row records what system Back does and the spec gap is an Open question.

9. **Hidden clauses (user, 2026-10-22).** A clause the screen does not show (what is sent, what does not run, where
   a value comes from, what is charged per item) gets a row that observes it, listed in `### Hidden clauses`.
   Full text: `analysis-variants.md`, pass 9.
10. **Variants (user, 2026-10-22).** A row per tier, model, language, drawn appearance and setting value, and per
   combination of settings chosen together (`### Variants`, `### Repeated screens`, `### Combinations`). Its named
   parts: *Every drawn appearance is a variant*, *Every copy of a screen is read*, *Expected Results name the look*,
   *Languages reach every text screen*, *A setting's values are variants too*, *Every combination*, *A category
   rule names a control only where each member has it*. Full text: `analysis-variants.md`, pass 10.

10b. **Control states (2026-11-11).** A control drawn with more than one state gets its state checked at every
   event that can change it; a panel that covers other controls gets what hides, what stays and every way back.
   Full text: `analysis-variants.md`, pass 10b.
11. **Every control (user, 2026-10-28).** Every control group of `inventory.json` is traced to a row that presses
   it (`controls.ts`, `control-trace.json`), every input to a row that dismisses its keyboard; *Twin and look-alike
   controls* are never one press. Full text: `analysis-controls.md`, pass 11.
12. **Every entry point, every control once (user, 2026-11-26).** The full table runs from the primary entry; every
   other entry gets a UI pass in its own Section (`### Entry points`, `entry-points.ts`). Full text:
   `analysis-controls.md`, pass 12.

## Standing inputs (user, 2026-10-21)

Read these on every new or updated draft, even when the spec set has not changed.

1. **Request ledger** `library/<product>/<feature>/requests.md`: every request from the user, a colleague, a reviewer or RD
   (ID, date, from, request, kind `table` / `run` / `analysis`, platform `ios` / `android` / `pc` / `mac`, status;
   `both` only when the user asked for both tables in words, 2026-12-08: a request about one platform never reaches
   the other). When
   the user asks for coverage, a check or a run rule for a feature, add an entry there in the same session (dated,
   next ID). Re-apply every open `table` entry: its requirements cite the entry (`[Req: REQ-…]`) and the
   `### Request ledger coverage` table in `requirements.md` lists entry → requirements. `check.ts` fails a draft that
   leaves an open table entry for its platform uncited. `run` entries go to the run rules and `phases.json`;
   `analysis` entries change this skill.
2. **Tickets** (rule 3 below).
3. **Build notes.** Read the RD Note on the Testing Request of the build to be tested (「驗證重點 (QA)」 and similar
   "what changed / what to verify" lists; `ecl_query.py` or the TR page). Each point becomes a row in a `Build checks`
   section citing `[Build: <TRCode> RD Note (<build>)]`, unless a row already checks it (then add it to that row).
   A build check retires after it passes on two builds, unless the spec also states it.
4. **Template roster** (rule 6 below), including the category header icons.
5. **Run findings.** An observation (O-n) or a filed bug from an earlier run that no row would have caught gets a
   row in the next draft.
6. **Domain knowledge (user, 2026-11-03).** `node scripts/knowledge.ts <feature> <platform> --for analysis --out
   <draft>/knowledge.md`, read once before the coverage passes (the CyberLink, product and feature entries merged;
   the store is kept by the domain-knowledge skill, which you need only when someone gives new knowledge).
   - `term` entries settle what the spec's words mean (the screen, job or control they name).
   - A `rule` with authority `spec` or `team` applies wherever it names a job, screen or input the feature has, like
     the user's QA rules in the coverage passes: write the requirements it gives, cited `[KB: <entry id>]`, and list every
     applicable rule in `requirements.md` › `### Domain rules` (entry → requirements, or `n/a (<why>)`).
   - A `decision` is applied in the value check: no row asserts what it rules out, and a run finding it explains is
     not filed. A `risk` tells the passes what to vary (an extra variant or hidden clause on the requirement it names).
     A `question` goes to Open questions, citing the entry.
   - An `observed` rule, a `fact` or a `quirk` is an expectation, never a row's only basis: use it to spot what the
     spec leaves unsaid (an Open question, or a hidden clause the spec does state). A finding resting only on one is a
     PM question, not an eBug (`preferences/ebugs.md`, owner and type).
   - Where the spec and an entry disagree, the spec wins for its feature: an Open question, and the entry goes to the
     domain-knowledge skill to be marked `disputed`.
   `check.ts` fails a draft that leaves an applicable rule out and warns when the knowledge changed after the draft
   read it.

## Spec agent v1 comparison (only when the user asks; user, 2026-10-27)

A report for the manager, never a step of the analysis and never a source of rows. Run it only when the user asks
for the comparison, on an approved table or a draft: `spec-agent-v1-comparison.md` (the gaps script, the mapping, the
page and its format). The report only describes; it adds no rows.

## Value check (user, 2026-10-21)

After the passes and inputs, before writing rows. List everything left out in `update-plan.md` → "Not added", one
line each with the reason, so the reviewer can overrule it.

1. **Merge** rows that check the same thing: a regression ticket that repeats a case, including a case added in the
   same draft (fold the ticket into that case's Notes). Never merge the variants of a spec rule (pass 10): each tier,
   model or language the spec names keeps its own row.
2. **Drop** characterizations (record what happens, no expected result) and server behavior a tester cannot see in
   the app, unless the spec states it: a stated server rule (which segments a retry reruns, what was uploaded) is a
   row checked through the app log, parked when no log shows it (pass 9).
3. **Retire** build checks that passed on two builds and regression rows whose ticket is closed (mark them
   `removed` with the reason).
4. **Park, don't drop,** rows that need a fixture the run cannot provide (purchase, new account, finite chat limit,
   failure fixture, microphone): keep them, tag their `needs` in `phases.json` with the reason under `unavailable`,
   so runs record them Blocked without spending time. Money and quota rows matter even when they can't run yet.
   A phone or app setting (notifications, permissions, gallery contents, language) is not such a fixture: the run
   sets it itself (`run.md` step 4, user 2026-11-18).
   **Look for a free route first (user, 2026-11-12).** Before parking, and again at every
   update, check whether the blocker has a route that costs nothing: a store purchase can run with the store's test
   card on a license-tester account (Google Play 「Test card, always approves」, no charge) once the user agrees; a
   page reached only with a low balance may also open from another control the spec draws. Write that route into
   the row's Precondition and the feature's `fixtures.md`, and keep the go-ahead as the only `needs`.
5. Requirements from a spec set that is no longer current (older PM frames the newest set does not contain) are not
   added; note them under "Not added".

## Coverage and verdict rules (adopted from the spec agent v1, 2026-10-19)

Ten rules adopted from the Codex spec agent v1. The coverage passes and standing inputs above produce their rows; these
stay the reference for what each must contain and how a run is judged. The table stays a plain CSV: add rows and
requirements, not contracts or claim files. Each added row still needs a `Spec Ref` in `requirements.md`; a rule-derived requirement
cites its rule (e.g. `[Rule 2: wait thresholds]`), a flow arrow cites its Figma node.

1. **Flow arrows.** Coverage pass 1: every directed edge, including back, cancel, close, error and return edges, cited
   by its Figma node.
2. **Per-stage interruption matrix.** Coverage passes 2 and 8. Stop explains what stops and the credit consequence;
   leaving and returning keeps a recognizable, usable task with nothing silently lost. **Wait thresholds:** a wait
   with no other useful action longer than **5 s with no animation** or **10 s with an animation** is a bug.
3. **Regression rows from past tickets.** Before each run, pull the feature's open and resolved-but-not-closed eBugs
   on the platform (`ecl_query.py bugs --product … --text "<feature>"`, every source tag) and add one recheck row per
   ticket. Expected Result is the ticket's Expect Result; the Notes column names the BugCode. Where a ticket's
   expectation conflicts with the Design spec, say so in Notes; Design wins. A resolved ticket that still
   reproduces is a reopen, not a new bug. A ticket that repeats a case is folded into that case's Notes (also a
   case added in the same draft); a regression row retires (`removed`) once its ticket is closed.
4. **Results and dispositions.** Results are Pass, Fail, Blocked, Inconclusive and Not run. Every Fail and Blocked
   carries a disposition (`run-log.ts set … --as <d>`): `defect`, `spec-addition` (runtime behavior no spec covers →
   ask PM/Design to add it), `question` (a real check exposed an ambiguity → queue the PM decision immediately),
   `observability` (can't be observed or forced → ask RD for a diagnostic or fixture) or `test-data` (fixture,
   account or device state this run can't provide). **Missing required behavior is a Fail**, never Blocked; checks
   that depend on it are Blocked with disposition `defect` and name the failing case. Inconclusive goes to a
   recovery queue and is re-run; it never counts as a pass. Keep these dispositions separate in eBug drafts too.
5. **Account tier and quota setup.** Switch the app tier by the product's debug route (the product profile says
   where it is and which values it has), verify it on the account page, and restore the previous value after the
   tier group; no purchase or extra account is needed. Server-configured limits (daily chats and the like) are
   tested at the values the product profile gives; while a test server lifts a limit, quota cases are
   recorded as accepted assumptions, not passes. First-use credits and trial banners need a fresh install.
6. **Complete template catalog.** Freeze the full template roster for the build, server and locale (every category,
   every lazy-loaded page, duplicate names by position). Per the user's 2026-10-15 rule each template gets its own
   journey through a playable final video. Freeze the roster on the device into the draft folder
   (`template-roster-<date>.json`: category, position, slug, name, count, build, server, locale) and give every
   template its own rows in the table (user rule, 2026-10-19): one for the card, preview and Make my version, one
   for the full journey to a playable video with the credits charged per stage. Never sample templates. If the
   roster on the device differs at run time, report it and re-freeze before running the template rows.
   Template journeys generate to the finished result with the model the product profile names (user, 2026-10-19).
   Run the template rows
   last; before each journey, if the balance is below one journey's cost (the product profile gives it), stop the
   template rows, mark the rest Not run and list them in the run report. Never buy credits to continue.
   **Journeys parked (2026-10-21):** where the product profile says a feature's template journeys are not run, the
   journey rows stay in the table but are recorded Blocked
   (`needs: full-generation`, listed under `unavailable` in `phases.json`). Card rows (cover, preview, Make my
   version, format card) still run.
7. **Text and generated content.** Scan every page and state for spelling, grammar and punctuation in ENU, CHT and JPN.
   Check generated storyboard text for the requested language, empty fields, duplicated lines, garbled characters
   and English quote marks in English output.
8. **Colleague directions.** Custom media: the reference preview shows the selected photo (allowing for an explicit
   crop). Required fields: omit each one separately and record the feedback. Keyboard and layout: entered text never
   overlaps adjacent controls; finishing editing and proceeding works with the keyboard open or closed. Filters:
   compare facet values with the actual collection, including Southeast Asian and Mixed. Output reuse: save → reopen
   → reuse a generated asset in a new task.
9. **Evidence and order.** Capture baseline, trigger and result for each case; use Appium screen recording for audio,
   captions and motion. Order the run by state: first-use, coachmark and bubble checks before anything consumes them,
   then input → outline → character → storyboard → video → History, with destructive and reset cases last. A case
   that needs a fresh install says so in its Precondition.
   **One-way state (user, 2026-11-11).** A row that leaves
   a state the app keeps and the UI cannot undo (「Don't show again」 ticked by any path, a dismissed first-use hint,
   a consent, a setting with no way back) runs after every row that needs the state as it was. When two rows each
   consume it, every one after the first gets a reset: order them last in their phase, each behind its own reset
   (Android: `pm clear` + the phone's sign-in, or uninstall and reinstall, with logs pulled first; on a phone the
   product profile says the app cannot be reinstalled on, Blocked as test-data), and say 「Reset (part of this case)」 in the Precondition. When building
   `phases.json`, list for each row the kept state it sets and the state its Precondition needs, and check the
   order against both. When the later consumer checks the same outcome as the first (both expect the Demo page
   gone after the tick), the first one's evidence is enough: record the later row from it, citing the row and its
   screenshots, and reset only for an outcome no earlier row has observed (user, 2026-11-11). Don't cap generations below what the cases need.
10. **Dedupe and platforms.** Dedupe per OS (`ebugs.md`, step 3). Keep separate iOS and Android tables. The Android
    baseline (which debug controls, tiers, billing and limits differ from iOS) is in the product profile
    (`run-android.md`, *Debug controls*).
