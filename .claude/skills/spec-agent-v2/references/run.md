# On-device run

Part of the spec-agent-v2 skill: read it for any run segment, phase wrap-up or run plan. This file holds what is
true on every phone. **Then read the one file of the table's platform, never the other's (user, 2026-12-08):**
`run-ios.md` (the iPhone: Appium + WebDriverAgent, `device.ts`, `app-setup.ts`) or `run-android.md` (Appium +
UiAutomator2, `device-android.ts`). *Run step N* means the numbered steps under *Run steps* at the end of this
file, and the same number in the platform file is that step's device detail; *verdict rule N* means `analysis.md` ›
Coverage and verdict rules. Why a rule exists (the run that showed it) is in `../HISTORY.md`.

**The product's own run rules come first.** This file names no product: the debug menu and its switches, the tier
switch, the server switch, the log lines, the credit ledger rows and any rule one feature has for its runs are in
the product profile (`node scripts/profile.ts <product>/<feature> spec-agent-v2 --platform <platform>`). A segment
gets its run rules in its brief (*What a segment does*), the orchestrator reads it once at the start of a run; where
the profile differs from this file, the profile wins.

## Contents

| Section | What it holds |
|---|---|
| *What a segment does* | The segment's brief (`segment-brief.ts`), a segment from start to reply, and the check that ends a phase wrap-up (`run-log.ts finish`) |
| *Before a run* | What the phone needs (`fixtures.md`, `feature.json`) |
| *Knowledge during a run* | The knowledge brief, parking new knowledge, the wrap-up subagent |
| *Tap log and coverage proof* | `case <ID>`, `taps.jsonl`, the coverage page at a wrap-up |
| *Phases, rounds and gates* | `phases.json`, merged phases, rounds, full run, needs, policy blocks, the gate |
| *Known failures carried forward* | `run-log.ts carry`: which failed cases a repeat run does not run again, and when it must not be used |
| *Segments and orchestration* | Segments by what each row needs · Segments are the context breaks · *Keep going without asking* · *Stall watchdog* · Resuming |
| *Fresh installs* | Fresh-install cases (the command and the setup tools: the platform file) |
| *Design captures* | Automatic design captures during a segment |
| *Live run plan, time and usage* | The pages server, Progress, why cases are Blocked, *Time and token summary*, what stays in the run folder |
| *Run steps* | 1 device session · 2 recording results · 3 device commands · 4 fault injection, Wi-Fi, *Phone settings for fixtures* · 5 observations · 6 Blocked · 7 logs · 8 refund check · 9 finish the generation |

A segment reads its brief and not this file (*What a segment does*). The orchestrator needs *What a segment does*,
*Phases, rounds and gates*, *Known failures carried forward*, *Segments and orchestration* and *Live run plan, time
and usage*.

## What a segment does

**A segment works from its brief (2026-12-14).** Before it starts a segment's agent the orchestrator runs
`node scripts/segment-brief.ts <run dir> [<segment>]`, which writes `<run dir>/briefs/<segment>.md` (local only) and
costs no AI usage. The brief holds, cut from the files and never reworded (a changed rule is in the next brief):
this section, *Tap log and coverage proof* and *Run steps* (*Fresh installs* and *Design captures* when the
segment's rows need them), the platform file, the verdict rules a run judges by, the product profile's run rules,
the run plan without its Log, the run's environment and last checkpoint, the fixtures, the recipes and helpers that
exist, the knowledge entries the segment's rows touch in full and every other entry by title, and the segment's rows.
The agent reads the brief and no other rule file: not SKILL.md, not this file, not the profile, not the whole
knowledge brief, not the whole run plan (each agent used to read 63–112k tokens before its first phone command and
re-read them at every step). The brief's header lists what it left out and where that is; the agent opens one of
those only when a step needs it: a knowledge entry given by title that bears on the step (`--grep <id>`, before the
step), `mui.md` for MUI rows. For a phase's first segment the orchestrator runs `run-log.ts <run dir> init …` (run
step 2) first, since the brief is cut from results.csv.

A segment, in order:
1. **Read the whole brief, in parts (2026-12-15).** `sed -n '1,300p' <brief>`, then the next 300 lines, to its last
   line (the brief's header gives the count). One read of the whole file is cut by the agent's own tool: one agent
   was given about 10k of a brief's 37k tokens with a 「truncated output」 note and went on, the other had it put
   aside in a file. A segment that ran on a cut brief ran without most of its rules (it recorded rows Blocked that
   earlier runs judged on a stand-in, recorded failures with an eBug as questions and ran no rows during its
   waits). A 「truncated」 note on any output means: read it again in smaller parts.
   **Start.** `<device script> <run dir> restart` (run step 1), then `run-log.ts <run dir> next` and a screenshot to
   confirm the phone matches the last checkpoint. A row the brief shows as recorded is not redone; an Inconclusive
   one is run again at the end of the segment.
2. **Run exactly one segment**, row by row (run steps 2–9), every case recorded, Blocked and Inconclusive included.
3. **Knowledge.** When the phone contradicts an entry, record an observation naming it (`O-3 contradicts <entry id>`)
   and follow the phone. A segment never runs the domain-knowledge skill.
4. **End.** Pull and slice the logs (run step 7) and add the log causes to the results, then
   `run-log.ts <run dir> checkpoint "<state>"`. The state holds what the files don't: the debug toggles that are on,
   the tier, any quota switch, the task in use (its History title) and its stage, the credit balance and when it was
   read, the last log pull, anything half-done (the product profile lists the app's own names for these). Update the
   run plan's Status and append one line to its Log, stop every background command, wait and Monitor the segment
   started, and reply in at most 10 lines: tally, next case, blockers.
5. **Stop early** only for an explicit user stop, a filing, purchase or password boundary, `BLOCKER (device)` (run
   step 1) or a blocker that stops every remaining case, and say so in the reply.

A phase's last segment goes on to the phase wrap-up (*Keep going without asking*), for which it reads what the
wrap-up needs (`ebugs.md` and the files it names).

**A run is finished when the check passes (2026-12-15).** The wrap-up's last command is
`node scripts/run-log.ts <run dir> finish`. It writes nothing and exits 1 with a list of what the run still lacks;
the phase is not reported complete while it does, and each item is done, not explained. Before it, in this order:
1. **Wrap-up steps.** Record each one as it ends: `run-log.ts <run dir> wrapup <step> done` (no arguments lists the
   steps: logs, ebug-drafts, ebug-dedupe, ebug-review-page, questions, coverage, knowledge, usage, todo, recipes, storage). A step that
   could not be done (a command a permission refused, a page that could not be opened or looked at) is recorded
   `not-done "<what stopped it>"`, one that does not apply `n/a "<why>"` (→ `<run dir>/wrapup.json`): never only a
   sentence in the report. A step recorded not-done does not fail the check; `finish` prints it, and the reply and
   the plan's Status name it. `storage` (a run started 2026-12-17 or later) comes last, after the eBug steps have
   read the logs: `node scripts/runs-storage.ts logs <product>/<feature> --apply`, then `dedupe <product>/<feature>
   --apply`, without asking; `finish` fails a `storage done` while the run's `logs/` still hold an unzipped copy the
   zips can restore. Another run of the feature still being written → `not-done` with that reason.
2. **The report's tables.** `run-log.ts <run dir> report-tables --write` puts them into `report.md` between
   `<!-- run-tables:<name> -->` markers, from the records: the tally per segment, the carried failures with their
   eBug and the run each was last run in, Fail and Blocked by disposition, the replay breakdown, the Open questions
   one line each, the observations with category and outcome, the time and the AI usage per segment, the wrap-up
   steps. The same command first adds this computer's Codex usage of the run to `tokens-codex.jsonl` (*Time and
   token summary*). They are never typed or edited by hand. The agent
   writes the narrative around them (build, phone, server and account; what changed since the last run; findings and
   eBug drafts; observations; AI usage; coverage counts; the phone's state at the end), moves a block where it
   reads best, and runs the command again after any later `set`, `wrapup` or `question-status.json` change.
3. **The run plan.** Its Status reads 「phase <id> complete: <tally>; wrap-up done」 (with each step not done), names
   no next case, and its `| Segment | Cases | Status |` table has a row per segment, each `done`.

`finish` also fails on a case Not run or Inconclusive, an empty Actual, a Fail that does not name each step of a row
with several steps (run step 2), a device question with no outcome (`ebugs.md` step 1), an observation with no
category or outcome (run step 5), and AI usage that is in no ledger of the run. A run started before
2026-12-15 is held to the content only (a hand-written table that names every item counts); `--strict` holds it to
this rule.

## Before a run

**What the phone needs** (account, build, photos for the upload cases, settings) is listed per table in
`library/<product>/<feature>/<platform>/fixtures.md`, because none of it can be committed. Check it before the first segment;
when a new row needs a new photo or account state, add it there in the same draft. What the scripts need to know about
the feature (its log files and tags for `log-slice.ts` and `pull-logs`, its debug menu and the switches `fresh` turns
on) is in `library/<product>/<feature>/feature.json`; a new feature adds its own before the first run. What is known
about driving the app (debug menus, tier and server switches, log lines, quirks) is the domain knowledge.

**Who is running it (user, 2026-12-16).** The Dashboard's To do names who owns each table. That comes from the run
itself: the Creator of the eBugs filed from the table (its batches' `filed_bugcodes.json`), so a table whose bugs
were filed needs nothing. Before the first segment of a run, `node scripts/summary.ts <product> <platform> owner
<feature>` says who it is now; when it answers 「nobody yet」 (a new table, nothing filed), ask the user once for the
name of whoever is running it and save it (`… owner <feature> "<Name>"`, or `"<Name>, <Name>"`), then start. Ask
only then: never when a name is on record, and never guess one. A name given by hand stays the owner until it is
changed; give one too when the filing account is not the person who owns the table.

**Credits (user, 2026-12-22).** A run whose rows use credits starts only when the balance covers all of them, so it
never runs dry with nobody there. After `run-log.ts init` and before the first segment:
1. **Figures.** Put what each segment spent last time into `phases.json` › `"credits": { "<segment or case>": <credits>,
   "default": <per row> }` (the last run plan's Log gives the balance before and after each segment; a segment that is
   new or cut differently is added up from its rows' prices). A `credits` row with no figure counts as 50.
   `node scripts/credits.ts <run dir>` prints the need, with a quarter on top for retries and late refunds.
2. **Balance and top-up.** The platform file has the commands. Buy until the need is covered, on a test purchase sheet
   only (the product's purchase rule), and note the balance in the plan's Log.
3. **Short and cannot buy** (the store asks for the account's password, the sheet is not a test purchase): the run does
   not start. Tell the user at once what the phone shows and how many credits are missing, then repeat the check.
The check is kept in `<run dir>/credits.jsonl`; `segment-brief.ts` prints `CREDITS NOT CHECKED` or `CREDITS SHORT` until
one passes (runs started 2026-12-23 or later). Rows that need a low balance (`low-balance`) are planned before the
top-up. During the run each segment still reads its balance at the start; when it is under what the open rows need
(`credits.ts <run dir> --balance <N>` exits 1), top up then, before the segment's first charged row.

## Knowledge during a run

**Knowledge during a run (user, 2026-11-03).** A run spends no tokens on taking knowledge in:
- Each segment gets the run brief of `node scripts/knowledge.ts <feature> <platform> --for run` inside its own brief
  (*What a segment does*): the how-tos, quirks, facts and decisions its rows touch in full (the feature's own, those
  a row names by ID, those sharing two tags with the rows' words), every other entry as a title (`--grep <id>`
  prints one when a case needs it), and any parked `--now` item on top. It never runs the domain-knowledge skill.
  When the phone contradicts an entry it records an observation naming it (`O-3 contradicts <entry id>`) and follows
  the phone.
- Knowledge someone gives the orchestrator mid-run is parked word for word, not processed:
  `knowledge.ts <feature> inbox add "<text>" --from "<who, where>"`, with `--now` when the next segment must follow it
  (it then heads every run brief). Then the orchestrator carries on.
- The **phase wrap-up** ends with one fresh subagent briefed "Process the knowledge inbox and the observations of
  <run dir> per the domain-knowledge skill" (skip it when `knowledge.ts <feature> inbox` shows nothing open and no
  observation names an entry). It corrects contradicted entries, stamps `verified` on entries the run used and found
  true, files the parked items, and replies in at most 10 lines; the phase report quotes them.
- **The Dashboard's summary.** The very last step of every test on a device (user, 2026-12-10: each time a new one
  has run, whatever its kind: a full run's phase wrap-up, a recheck, an MUI run, a design run, a verify run), and of
  a run that ends any other way (stopped, blocked, out of usage), is one fresh subagent briefed "Refresh the To do summary of <product> <platform> per
  the whats-next skill". It replies with the save line; the orchestrator passes it on and does not read the summary.
- **Files to the hub.** Then, when `hub.json` names a hub: `node scripts/hub.ts push <product>/<feature>` (rsync over
  SSH: the feature's cases, results, screenshots, logs and design files, committed or not). The report quotes its
  one line. A failure (the hub off, no SSH key yet) is reported once with what the line says to do; it is never
  retried in a loop and never holds the wrap-up. Record it: `run-log.ts <run dir> wrapup hub done "<its line>"`
  (`n/a` with no hub named). During the run nothing is asked of a segment: each recorded case sends the run's small
  files and small copies of its screenshots in the background, and each `checkpoint` the originals and logs.

## Tap log and coverage proof

**Tap log and coverage proof (user, 2026-10-28).** Every press through `device.ts` (`tap`, `hold`, `burst`,
`id`, `lbl`, `tapif`, `clear`, `setval`) is logged to `<run dir>/taps.jsonl` with the element hit, a small screenshot
taken just before the press (`screenshots/taps/`, local only) and the window size; `hidekb` and `type` are logged as
input events. Start each case with `device.ts <run dir> case <ID>` (one cheap call, or the first line of its recipe)
so the log names it; without it a tap is assigned to the next case recorded in results.csv. Taps are matched to
control groups by score (`lib/coverage.ts`: id, label, icon words, position, element type); near ties are
flagged and a position-only tie is left for review. A control tapped with no row naming it still counts as pressed
and is flagged so the analysis adds the row. Each run aims to press every control of `control-trace.json`, not only
the ones a failing area needs. At every phase wrap-up (and on request) build
`node scripts/coverage-page.ts <feature> <platform> [--draft <id>] --runs <this run's folders>` (self-contained, local
only; `--serve [port] --lan` keeps it live, default port 4391, no auth): counts of controls pressed / inputs dismissed
/ arrows walked, the boards coloured by status, tap screenshots as proof, and what is still not covered. Report the
counts in the phase report.

## Phases, rounds and gates

**Phases, segments and resuming (user, 2026-10-19).** A large table runs in phases, never as one long run. The draft
folder's `phases.json` (written by its builder) puts every row in exactly one phase and one segment:
P1 Core (original cases, interruption and waits, credits and limits), P2 Regression (tickets without a matching core
case; tickets that repeat a core case are folded into that case's Notes), P3 Flow arrows, text and colleague
directions, P4 Templates. Each phase is its own run folder `runs/<YYYY-MM-DD>-<p1-core|p2-regression|p3-flows|p4-templates>/`
with its own report and eBug drafts; filing still waits for the user, and the next phase starts without waiting.
Phases whose cases need the same journey stages may be **merged** (user, 2026-10-20, e.g. `P23`, ordered by stage so
each journey is walked once): the merged phase lists its segments plus `origin` (each case's own phase, kept in
results.csv's Phase column and split out in the report), the original phases carry `merged_into` (`run-log init`
refuses them), and it runs in one folder, e.g. `runs/<date>-p23-regression-flows/`.
- **Rounds (user, 2026-10-22).** Rows a draft added or changed never run only as an appended
  phase: the next round's phase lists them in the stage segments where they belong. A round phase carries
  `"round": true` and `origin` (each row's earlier phase; `P9`-style ID for rows new in that draft); `plan-page.ts`
  then shows only that phase's own results, time and tokens. Phases that never ran get `merged_into` the round. A
  **full run** lists every row but the MUI phase's (`mui.md`, user 2026-11-24) by journey stage (templates after everything but the fresh-install cases), in
  segments of at most 40, with usage snapshots and the time and token summary at every segment.
- **Needs, policy blocks and the gate (user, 2026-10-20).** `phases.json` tags cases with `needs` (`video`,
  `purchase`, `low-balance`, `new-account`, `chat-count`, `voice`, `system-setting`, `app-language`) and lists the
  needs this run cannot meet under `unavailable` with the reason. `run-log init` records those cases Blocked
  (test-data) at once; a reason that starts with a disposition (`"observability: no fault switch makes STT fail"`)
  records that disposition instead. Delete a line from `unavailable` when the user provides the fixture. Phone and
  app settings (`system-setting`, `app-language`, gallery contents such as `no-videos`) are never `unavailable`: the
  run sets them itself (step 4, *Phone settings for fixtures*, user 2026-11-18). MUI rows (Section `MUI`) are their own
  phase, run on request and never in a full run, one language per segment, and need a tag for every language in `mui.json` first: ask the user before the run when
  one is missing (`mui.md` §1, §3, user 2026-11-24). When a phase has `video` cases, its **first** step after setup is the preflight: one journey
  straight to a generated preview (the product profile names the journey and the model; `waitfor` with the success and failure texts), then
  `run-log.ts <run dir> gate video pass|fail "<time, duration, log cause>"`. A fail records every video case Blocked
  (defect, "Gate video failed …", retest queue); keep the preflight's task for the later segments that need one.
  `run-log.ts <run dir> retest` lists the queue. Timing and wait-rule cases ride on generations other cases already
  start: record the seconds `waitfor` prints instead of starting a generation just to time it.

## Known failures carried forward

**A repeat run does not run a known failure again (2026-12-14).** On a new build most cases that failed last time
fail the same way, because their eBug is still open (19 of 100 cases in 13 repeat runs, 29 % of the phone time). So
on a repeat run (a round or a full run of a table that has run before) the orchestrator runs, right after
`run-log.ts <run dir> init …` and before the replay lists (run step 3, *Replay*) and the first segment's brief:

`node scripts/run-log.ts <run dir> carry` (`--dry` lists what it would do and why, changes nothing, and keeps the
list in `carry-dry.json`)

- **What is carried.** A case still Not run whose latest record in any earlier run folder of the table is Fail or
  Blocked with disposition `defect`, whose Action and Expected Result are unchanged since that record, that is
  linked to at least one eBug, and whose every linked eBug eCL shows, read at that moment, as not fixed yet
  (NewCreated, Assigned, BugNeedReview, Postpone: `NOT_FIXED` in `scripts/lib/carry-forward.ts`). Any other status
  runs the case: a fix in code review, a TR made for it, RD resolved, verifying, closed, NAB or one the list does not
  know. When eCL cannot be read, nothing is carried.
- **How it is recorded.** The case keeps the result and disposition it had, so every tally still counts it as
  failing; its Actual opens 「Known failure, not run on this build: <code> (<status>) still open, read <date>; last
  run in <run>」 and the `Carried` column of results.csv holds the codes and that run. A case carried again keeps
  naming the run it was last really run in. `run-log.ts summary` lists the carried cases; a later `set` on one
  (someone ran it after all) clears the mark.
- **Where the links come from.** The table's eBug batches: each draft entry's `Report step:` line with the batch's
  `filed_bugcodes.json`, and the batch's `dedupe.txt` lines (`<code>⇥<what the ticket covers>⇥<case IDs>`,
  `ebugs.md` step 3). A link a batch says another way goes into `<table>/ebugs/case-bugs.json`
  (`{ "TC-016": ["<code>"] }`) at the wrap-up. A failed case with no link always runs.
- **Never on** a recheck, a verify run or an MUI run (they exist to run those cases), nor on a **release
  candidate**: there every case runs, which is also when a carried case that now fails another way is seen. The run
  plan says which kind the run is.
- **In the reports.** The phase report gives the carried cases apart (count, the eBugs, the run each was last run
  in), and they get no new eBug draft: their ticket is the one named. `node scripts/carry-check.ts [<feature>
  <platform>]` back-tests the rule on past runs, and checks a run's `carry-dry.json` against what the run then
  recorded.

## Segments and orchestration

- **Segments by what each row needs (user, 2026-12-07).** Cut segments by the state each row's steps need, not by
  Section: a row any of whose steps needs something only a later segment makes (a generated result, a finished task, a
  purchase, a saved project) goes into that segment, right after the row that makes it, or the making row moves earlier.
  Before `run-log init`, read every row's Precondition and Action against what the segments before it leave on the
  phone; a row never waits for a later segment to finish its steps.
- **Rows for the wait (2026-12-14).** In a segment that generates, about a third of the time is spent waiting for
  results (17–20 of 55–60 min). `phases.json` lists under `"while_waiting": ["<case>", …]` the rows of such a
  segment that may run while a generation another row started is in progress (run step 9, *Use the wait*): a row
  qualifies only when none of its steps needs a generated result, the page that shows the generation or its
  progress, a credit balance or ledger reading, a timing, Wi-Fi off, a reinstall or an app restart, and when it
  leaves the app signed in and on the same server and tier. Tag none where the product profile does not say that the
  feature's generation goes on after its page is left.
  **A 「no credits are taken」 row may be planned (user, 2026-12-21).** A row whose only credit reading is that its
  own presses take nothing (it presses a page's controls, or leaves the page) may be named in a `wait_plan`, never in
  `while_waiting`, where the profile says the generation it runs beside is charged at its Generate press. It reads
  the balance at its start and at its end. If the two differ (a refund of the generation in progress, a late
  charge), it opens the app's credit history and accounts for every line between the two readings, to the credit:
  the row passes that step only when each line belongs to a generation and none to its own presses, and its result
  names the lines; a line it cannot place is a Fail of that step. The generating row's result names the same lines.
  **Planned by generation (2026-12-21).** A list of rows that only "may run" is not used: the rows that qualify are
  mostly the opening rows of the part whose own generation comes next, done before that generation starts. So
  `phases.json` also holds `"wait_plan": { "<generating case>": { "minutes": <n>, "rows": ["<case>", …] } }`: for
  each generation that took 90 s or more in the last run (its *Generation waits* table; the result texts where a run
  has none) and that the profile lets be left, the rows to run during it, in order. Take them from the rows that
  qualify and come after the generating row in the same segment, first the opening, source and controls rows of the
  next part, about as much work as the wait is long; a row is planned once, and never for the generation it leads up
  to. A segment's first generation gets rows of later parts, never of its own. Plan nothing for a generation under
  90 s, for one the profile says is waited for in place, or for the last generation of a segment with no row left;
  where two tools' generations can run at once (the profile says which cannot), the next part's generating row may be
  planned too, so its generation starts inside this one. The brief names the planned rows under the generating row
  as an instruction, and `replay.ts` breaks its flows around them so they can be played during the wait.
- **Segments are the context breaks.** A segment is about 10–40 cases sharing one area and usually one journey. It
  ends with every case recorded, the logs pulled and sliced and a checkpoint (*What a segment does*, step 4).
  Always also break at a phase boundary.
- **Keep going without asking, each segment in a clean context (user, 2026-10-19/20/27).** A segment never continues
  in a context that already ran another. The chat the user talks to is the orchestrator and runs every segment as a
  subagent, one at a time (Claude Code: Agent tool, agent type `segment-runner` (`.claude/agents/segment-runner.md`,
  only the tools a segment uses, 2026-12-15), general-purpose where a session does not list that type; Codex: one new
  native subagent per segment, closed after its reply; wait for it to finish before the next). Before each one it builds the segment's brief
  (`node scripts/segment-brief.ts <run dir>`, *What a segment does*) and starts the agent with the one line "Run
  segment <id> of spec agent v2 run <run dir>: read <run dir>/briefs/<id>.md and follow it. It is everything this
  segment needs: do not read the skill, run.md, the product profile or the knowledge brief. Do exactly one segment
  and reply with at most 10 lines: tally, next case, blockers." A
  phase's last segment adds the phase wrap-up (summary, `time`, tokens, eBug drafts and review page, report.md, and
  every device question accounted for and PM questions tracked separately, `ebugs.md` step 1), and the run's last log pull
  stops the live capture (the platform file, step 7).
  **The wrap-up ends with the check (2026-12-15).** Its last command is `node scripts/run-log.ts <run dir> finish`
  (*What a segment does* › *A run is finished when the check passes*, so every brief carries it), and its reply
  gives the check's first line and each wrap-up step recorded not-done. When that reply is in, the orchestrator
  runs `finish` itself: at exit 1 it briefs one fresh subagent with the printed list ("Finish the wrap-up of <run
  dir>: read its brief's *A run is finished when the check passes*, do each item `finish` lists, reply with its
  first line") and repeats until exit 0; only then does it tell the user the phase is complete, with the steps
  recorded not-done. The orchestrator never fixes the list by editing the report's tables or the results itself.
  **Nothing left running (2026-12-11).** A segment ends with no background task of its own: a wait it armed (a
  Monitor until-loop, a background command) is stopped before it replies, since one still armed keeps the subagent
  listed as waiting; the orchestrator TaskStops a segment subagent still listed once its reply is in, and at the end
  of the run checks that no capture, watchdog or wait of the run is still going (two MUI walk subagents and four
  waits stayed listed for 16 h after their replies). The
  orchestrator reads only that reply (never screenshots or logs), decides the next brief from `run-log next` and
  phases.json, and repeats until every phase in the plan is done, never asking the user between segments; after a
  compaction or restart it resumes from `run-log next`. A phase not yet released carries `hold` in phases.json
  (`run-log init` refuses it; the orchestrator releases it with `SPEC_AGENT_V2_RELEASE_HOLD=1` in the brief). Stop only for
  an explicit user stop, a filing/purchase/password boundary, or a blocker that stops every remaining case; a
  subagent that hits one stops and says so. Without subagents: one worker session the orchestrator clears
  (`clear_session`) and re-briefs after each segment. With neither, stop after the checkpoint and ask the user to open
  a new chat, giving the brief to paste.
- **Stall watchdog, no polling (user, 2026-11-23).** With each segment brief the orchestrator also starts
  `node scripts/run-watchdog.ts <run dir>` as a background command (Claude Code: Bash `run_in_background`; add
  `--also <transcript>` when the segment's transcript path is known). It only reads file times, so waiting costs no
  tokens, and the orchestrator never checks on a segment by polling, sleeping or `ScheduleWakeup` loops. When the
  watchdog exits: `DONE` (exit 0, new checkpoint): nothing to do, the segment's own reply drives the next brief.
  `STALL` (exit 3, nothing in the run folder changed for 20 min, longer when the last command is a `waitfor` with a
  longer `--timeout`): read the usage card first; a usage-limit wait is not a stall, so restart the watchdog and wait.
  Otherwise stop the segment (TaskStop the subagent, or `stop_session` the worker), record in the plan's Log that it
  stalled after the last command the watchdog names, and brief a fresh segment, which resumes from `run-log.ts next`
  as usual. `TIMEOUT` (exit 4, 8 h with activity but no checkpoint): treat like a stall. A segment reply that arrives
  first ends the watchdog's purpose: stop it (TaskStop) before starting the next pair.
- **Resuming** (after a reset, a usage-limit stop or a crash) starts with `device.ts <run dir> status` and
  `run-log.ts <run dir> next`, then a screenshot to confirm the phone matches the last checkpoint. Never redo recorded
  cases; Inconclusive ones are re-run from the recovery queue at the end of their segment.

## Fresh installs

- **Fresh-install cases (user, 2026-10-19).** **Off on any phone the product profile says the app cannot be
  reinstalled on:** never uninstall it there (AGENTS.md); record these cases Blocked `--as test-data` until the
  user lifts that rule. A case whose expected result depends on a first launch or empty local
  data (first-time hints and bubbles, empty History, on-device counters, first-use offers) reinstalls as its own
  first step: its Precondition starts with 「Fresh install (part of this case)」, and every such case reinstalls again,
  even right after another. They go in their phase's last segment (`Fresh install`). Pull the logs first, then use the
  platform's one command (`run-ios.md` › *Fresh install and setup tools*; `run-android.md`): it installs the build
  under test and checks the build number (a different build makes the case Blocked `--as test-data` with both
  numbers), then restores the server, sign-in, tier and logging switches. A reinstall needs no extra approval inside
  a requested run, never runs outside one, and what it removed (local History, debug toggles) goes in the checkpoint.

## Design captures

- **Design captures (user, 2026-11-03; automatic 2026-11-04).** When the feature has a design plan
  (`<table>/design/plan.json`, figma skill › conformance), a segment captures the Design screens its rows reach as it
  passes them, on its own: name each row with `device.ts <run dir> case <ID>` (Android too) before its first step, and
  the device script matches every page source it reads against the row's screens and saves a match (one
  `design: captured …` line; no extra call). Act only on the lines it prints: at `case`, screens with too few texts to
  match; at the next `case`, the screens the last row passed without; capture those by hand
  (`device.ts <run dir> design <screen id>`) only if the row did show them. Only the frame's state counts (its
  language, appearance and the state its name says); list any screen it could not bring about in the segment reply.
  The check and the review run at the phase wrap-up (`figma/references/conformance.md` steps 3–4).

## Live run plan, time and usage

- **Live run plan (user, 2026-10-20/29).** A run starts the full pages server:
  `node scripts/pages.ts <feature> <platform> --plan <RUN-PLAN.md> --plan-draft <draft id> [--lan]` serves
  the table's address on http://127.0.0.1:4386/ with **Progress** (this run plan) beside Cases, Results and Coverage. The
  same command reuses a running pages server (it hands over the plan and prints the address); a new run plan or draft
  is picked up by itself. Never stop it unless asked. Progress is `plan-page.ts --serve`, rebuilt from phases.json, each run folder's results.csv and
  run-state.md and the plan's Log; it polls every 10 s, so each `run-log.ts set` shows up live. It leads with the
  current run (`phases.json` → `"current": [ids]`, else the newest `"round": true` phase onward; two or more rounds
  listed there, as when two phones run at once, are shown as runs of their own, one entry each in the run menu,
  2026-12-15); earlier runs follow
  under 「Earlier runs」, collapsed. Its English / 中文 toggle covers what the page writes itself; a new label in
  `plan-page.tpl` gets its Chinese too (`tx(en, zh)` in the script, `data-zh` on fixed HTML). Without `--serve` it
  writes the static `runs/plan.html` (for publishing). **Why cases are Blocked (2026-10-27):** a panel groups the
  current run's Blocked cases by category (defect / test-data / observability), then reason; when a reason can't be
  read from the result text, the wrap-up adds the case to the run folder's `blocked-reasons.json`
  (`{ "<case>": { "group": "need:<n>" | "gate:<n>" | "upstream", "label": "…", "note": "…" } }`, fields optional) so no
  case sits in "other". `--lan` binds 0.0.0.0 (no auth: only when the user asks). Usage per phase, segment and round
  is shown as % of a 6.25× Team seat and in no other size (user, 2026-12-10; `CB_SEAT` in
  `scripts/page-shared.js.tpl`): the main figure is "est. from token rate", calibrated in
  `library/usage-calibration.json`, one file for every feature and platform (no copies in a feature's `runs/`) (the formula and fields are in the header of `plan-page.ts`; `preferences/runs.md` *Plan usage*);
  "Account total (shared)" stays a muted upper bound, since other users of the account are invisible here.
  **Same figures on every computer (user, 2026-11-03).** Transcripts and screenshots stay on the machine that ran the
  session, so the page keeps what it needs in the run folder: every build appends the messages of sessions that name
  the run folder (inside its active spans) to `<run dir>/tokens.jsonl` (a session names it in its user's words or in tool
  calls that act on it, or by briefing a segment subagent for it; the git status the app attaches, tool output, the
  session's prose and calls that only read the folder — Read, Grep, `ls`, `head`, a scratch script — do not, so
  checking a run while it goes does not add to it, 2026-12-14),
  drops the lines this machine's transcripts show belong to no session of the run (the ledger keeps to the current
  rule; another computer's lines stay), and stamps each evidence file's time once into
  `activity.log` (`<ISO> file <path>`; `scripts/lib/run-ledger.ts`). Keep the page server running on the run machine
  during the run and commit both files with the run; a computer that did not run it shows the same figures after a pull.
  `node scripts/token-ledger.ts [--apply]` checks every run's ledger against the rule (also the runs no page builds any
  more); `pr-check.ts` blocks a push while one holds other sessions' messages (2026-12-14).
  A segment subagent whose brief names the run folder counts in full, also its reading before the first device
  command and a phase wrap-up after the last one, so every brief names the run folder; the orchestrator's own
  messages count only inside the run's spans. A session counts only for the feature whose path names the folder
  (two features may run folders of the same name at once), and one that names it under several features' paths counts
  only through its own segment subagents.
- **Time and token summary (user, 2026-10-19).** device.ts, app-setup.ts and run-log.ts stamp every command into
  `<run dir>/activity.log`. `run-log.ts <run dir> time [--cases]` reports wall, test and idle time (gaps over 15 min)
  per segment and case. `token-usage.ts --since <run start> <transcript.jsonl …>` sums Claude tokens from every
  transcript the run used (`~/.claude/projects/<project>/<session>.jsonl` plus `<session>/subagents/*.jsonl`, and
  handed-off sessions). At each segment start and end the orchestrator reads the app's usage card and runs
  `node scripts/usage-log.ts <runs dir> <5-hour %> <5-hour resetsAt> <weekly %> <weekly resetsAt> [note]` (`-` for
  unknown, `--at <ISO>` to backfill, "approximate" in the note when estimated) → `runs/usage.jsonl`. In the Claude desktop app the orchestrator reads
  the card itself (`get_usage`: the 5-hour and all-models weekly windows), never asking the user. **Seat fixed at
  6.25× (user, 2026-12-10):** the team works on 6.25× Team seats only, so every reading is stamped `proMultiplier`
  6.25, there is no seat to set or ask for, and `--seat` with any other size is refused. On an account switch log a
  marker (all four values `-`, at the switch time);
  the first reading after it is a baseline. Put time, tokens and these percentages in each phase report.
  **A run made with Codex (2026-12-15).** `tokens.jsonl` holds Claude's messages only, and the Progress page turns
  it into a share of the Claude seat, so Codex's usage has its own ledger in the same line format:
  `run-log.ts <run dir> usage --write` (and `report-tables --write`) reads this computer's Codex session logs
  (`~/.codex/sessions/`) and adds the run's responses to `<run dir>/tokens-codex.jsonl`: every response of a
  worker thread that worked on the run, of its approval reviewer, and the orchestrator's inside the run's active
  spans. Run it on the computer that ran the run and commit the file with it. `run-log.ts <run dir> usage` prints
  both ledgers per segment, each message weighed by its own model's price ratios (`scripts/lib/codex-usage.ts`
  `MODEL_WEIGHTS`; Codex's are an assumption until the team sets them), and `run-compare.ts … --ledger` compares
  two runs on those figures. The Progress page shows a Codex run's tokens beside Claude's (「AI tokens」, a Codex
  line in each row) and tops up the ledger of a run active in the last 36 hours; a run made mostly with Codex shows its share of
  the Codex plan where a Claude run shows its share of the seat. Codex logs the account's limit reading with every
  response, and the same command keeps them in `<run dir>/codex-limits.json`: the account figure is the reading at
  the run's last response minus the one at its first (whole percents, anyone else on the account included), and
  the estimate is each response's weighted tokens × its model's rate. **The rate is per model, from every one-point
  rise this computer has logged (2026-12-15):** the reading is a whole percent, so between two rises in a row the
  account used exactly one point; each such interval gives the weighted tokens of one point, and a model's rate is
  1 ÷ the upper quartile of its intervals (someone else's use of the account only shortens an interval; 1 ÷ the
  median is kept as the high figure). The approval reviewer's responses are no part of the plan's reading and count
  for nothing in the estimate. One model's rate is never used for another; a model with no interval yet gets the
  rise of the run's own window, from one rise to another; a plan with no 5-hour limit shows none.
- **Everything stays in the run folder:** `results.csv`, `run-state.md`, `observations.md`, `wrapup.json`, `tokens.jsonl`, `tokens-codex.jsonl`, `codex-limits.json`, `screenshots/`,
  `logs/<case ID>-<YYYYMMDD-HHMMSS>/` (git-ignored) and `ledger/<case ID>-<time>.json`. Nothing goes to ~/Downloads,
  AirDrop or a share target.

## Run steps

1. **Device session.** `<device script> <run dir> status` reuses a live session; `start` only if none. Never stop
   Appium, and never start it by hand in a segment: one shared server per port, which `status` counts
   (`Appium servers: …`). **Every segment starts with `<device script> <run dir> restart`** (a fresh automation
   server on the phone, the app back in front). The script recovers once per command when the phone's automation
   server vanishes; when it cannot, it prints `BLOCKER (device): …` with the fix and exits 75: the segment subagent
   stops with that line in its reply and the orchestrator pushes a notification to the user and waits. Before a run
   the user keeps the phone awake and on the USB cable; the run plan's setup records it.
   **Volume (user, 2026-12-14).** Before the first test action of any test on a device (a run, recheck, verify, MUI
   run or design captures) set the phone's media volume to 0 (how: the platform file, step 1), and leave it there. A row
   that must hear the app (sound on playback, a voice, music) raises it to the lowest level at which it can be
   heard, records that in the result, and sets it back to 0 right after; muting never stands in for a check that
   the sound plays.
   **Device troubleshooting is not run time.** Debug the phone or its automation server in `runs/_wda-debug-<date>/`
   (no results.csv), never in a phase's run folder, whose `activity.log` decides the run's time and tokens; move
   stray commands out. The device script, its units and how the session is kept alive: the platform file, step 1.
2. `node scripts/run-log.ts <run dir> init <cases.csv> --phase <draft>/phases.json <phase id>`, then record every case
   as it is exercised: `set <ID> <Pass|Fail|Blocked|Inconclusive|Not run> "<what was seen>" [--as <disposition>]
   screenshots/<file>.png …` (verdict rule 4). Quote on-screen strings exactly. **A Fail says the problem first
   (user, 2026-11-25):** its text opens with one sentence naming what is wrong (what the app does against what was
   expected), then the details; a row with several steps writes `Step N (…): … pass.` / `Step N: … defect …` per
   step, so the Results page can list the steps and mark the failing one under 「What happened」 (`set` prints a
   note when a Fail leaves a step unnamed or the text is empty, and `finish` fails on it). `summary` shows the tally; the run is
   complete only at 0 Not run and an empty Inconclusive queue, and finished only when `run-log.ts <run dir> finish`
   passes (*What a segment does*).
3. Device commands (the same names on both platforms; units, element fields and the platform's own commands are in
   the platform file, step 3): `shot`, `els [filter]`, `source`, `logs [ID]`, `ledger [ID]`, `tap`, `hold`, `drag`,
   `id`, `lbl`, `type`, `pinch X Y FROM TO [ms]`, `setval <id> <text>` (fast long input), `clear <id>`, `hidekb`,
   `burst X Y [n]`, `scrollto "<exact name>" [X TOP BOTTOM]`. The clipboard can't be set on a real device, so paste
   cases are typed and the result says so.
   **Scripts over hand-driving (user, 2026-10-20).** Round trips are what cost tokens (nearly half of one phase's
   device commands were `els`). Use:
   - `waitfor "<success>|<failure>|…" [--timeout S]` for every wait on a generation or screen change; it prints once,
     with the elapsed seconds.
   - `do <recipe.steps> [args]` or `do "cmd ;; cmd ;; …"`: several commands as one call, stopping at the first failure
     with a screenshot. A sequence needed a second time becomes `library/<product>/<feature>/<platform>/recipes/<name>.steps`
     (one device.ts command per line, `$1`… for arguments, `?` before a line that may fail, a comment saying where
     it starts and ends). Use ids and labels in recipes, coordinates only where nothing else exists.
     **Checked at the wrap-up (2026-12-21).** `node scripts/recipes.ts <run dir>` lists the stretches of four or more
     commands that three or more rows of the run sent in the same order and no recipe of the table holds, largest
     first (it reads actions.jsonl and costs no AI usage). The wrap-up step `recipes` goes through the list: a
     stretch becomes a recipe (`--write <n> <name>` drafts it from the first row that sent it; put `$1`… where a
     row's own value stands and finish its comment), part of one, or is left with the reason in the step's note. A
     table with many rows and few recipes is the sign that every run finds the same ways again.
   - `tapif TEXT` for optional dialogs (「Allow」, intro pages).
   - **Run format (user, 2026-12-10).** A segment drives each case one step at a time, as the case needs: a call
     per step or a short `do` where the sequence is known, a screenshot read where the Expected Result needs it,
     `waitfor` and recipes where they help. There is no per-case call budget, the record of a case is its own call,
     and nothing is reworked to save calls (why: `HISTORY.md`, 2026-12-10). A replay list (below) is not such a
     rework: it is the last run's own steps, and the AI is not asked between them.
     **One step at a time is for finding a way, not for repeating one (2026-12-21).** Where the way is already
     written (a recipe, a replay flow, the row's last route, below), send it: the flow or recipe as one `do`, a route
     in stretches. A row whose way is known takes about three AI steps (set up, play, judge and record); a run that
     takes six or more a case is finding its ways again, and `run-compare.ts` says so.
   - **Screenshots are read small (2026-12-15).** A screenshot is looked at only through `look NAME [NAME…]` (one
     small JPEG of several screenshots side by side; `--crop Y1-Y2` for a part, `--h PX` for more detail), never by
     opening the PNG and never through a resize of the agent's own. A full-size screenshot costs about four times a
     `look` and is re-read at every later step (one run read 123 PNGs: a sixth of its four segments' usage), and
     with one command both agents judge from the same picture. The PNG stays the evidence a result names.
   - **Replay (2026-12-14; flows 2026-12-15).** A row that passed last time on unchanged steps does not need its way
     found again. On a repeat run the orchestrator runs `node scripts/replay.ts <run dir>` after `run-log.ts init`
     (and `carry`): it writes `<run dir>/replay/<segment>-<nn>.steps`, one **flow** per stretch of such rows that the
     last run did one after another, in that run's order, each row under its `case` line: the commands that passed
     it, a screenshot where the last run took one and one at its end, each taken once the screen holds still
     (`shot … --settle`). A flow follows the last run until the phone shows something that run did not have: before
     each press the screen is checked against the page the press was made on then (`page <ids>`, from the first run
     whose actions.jsonl records the page) and the press against the element it hit (`--on`). A row has no list
     when its last pass used something a list cannot check or repeat (a drag or pinch at coordinates, a generation
     wait, a screen recording, Wi-Fi, a language change, a log pull); the script says which, and such a row ends
     the flow before it. **A Need does not take a row out (2026-12-21):** `phases.json` › `needs` says what the run
     must provide, and the row's Precondition is brought about by hand before its flow, so a row tagged for credits, a
     tool on the computer or an account state is listed like any other. Only a need whose state is made once, by
     steps outside the app, keeps its rows out (`purchase`, `new-account`, `fresh-install`, `system-setting`,
     `app-language`, and what the table lists under `phases.json` › `no_replay_needs`). The brief names each flow and its rows. For a flow:
     1. Bring about the Precondition of its first row as for any row (a flow holds no phone setting, account state
        or helper call), and do the rows the last run did before it that have no list.
     2. `<device script> <run dir> do <run dir>/replay/<flow>.steps`, one call.
     3. **✓:** for each row of the flow, read its screenshots (`<ID>-replay-1 …`) in one `look`, judge every line of
        the Expected Result from them, as strictly as by hand, and record the result; the text says 「Replayed from
        <run>」. Whatever the Expected Result asks that the screenshots do not show (a toast, a log line, a balance,
        a value read back) is checked by hand first: a replay never passes a line it did not see.
     4. **✗** (a step met a page or an element the last run did not have there): nothing was pressed at that step,
        and the stop names the row, the step and what is on screen. Look, and decide which it is:
        - *the app is in the way of the same route* (a paywall, a hint, a permission prompt, a banner, a list in
          another order): get the phone onto the page the step expects, then `do <flow> --from <that step>`;
        - *the route itself changed on this build*: finish that row by hand, then carry on with the next row's
          step as the stop gives it (`do <flow> --from <N>`); a route that changed is looked at against the
          Expected Result like any other difference;
        - *the state is unclear*: run that row by hand from its start, then carry on the same way.
        Rows of the flow before the stop are judged as in 3; the stopped row's text says 「Replay stopped at step
        N」 and why. A stop is not a defect by itself: the screen may differ for a reason the row allows.
     A row is never recorded from steps that did not play, nor from the last run's screenshots (run step 6).
   - **Last route (2026-12-21).** A row that passed last time and has no list is still not found again from the
     table's words. `replay.ts` also writes `<run dir>/replay/routes/<segment>.md`: for each such row the commands
     that passed it, in order, with why it has no list; a press at coordinates is marked `# at coordinates`, what a
     list cannot repeat `# by hand` (a log pull, a recording, a Wi-Fi change), and a filtered read of the last pass
     `# read:` (where a balance or a value was read). The brief names the file under the row. A route is a
     reference, never played whole and never a replay:
     1. Read the segment's route file once, before its first such row.
     2. Bring about the Precondition, then send the route in stretches, each one `do "cmd ;; cmd ;; …"`: up to the
        next line marked `# at coordinates` or `# by hand`, or the next wait for a generation. Look after each
        stretch (`shot`, `look`, or the read the route names) before the next; after a press at coordinates always.
     3. Where the phone differs from the route (a `do` stops, a page the route does not have), find the way as for
        any row; the difference is looked at against the Expected Result like any other.
     4. Take this run's own screenshots where the Expected Result needs them, read by hand what they do not show,
        and judge as strictly as by hand. The result does not say 「Replayed」: the row was run.
   - **Helper scripts (user, 2026-12-09).** When no `device.ts` command or recipe does the job (a loop over many
     similar tasks, a log or memory summary, a pixel measurement on a screenshot, a timed Wi-Fi cut, a wrapper that
     pins a segment to one phone), a short shell or Python helper may be written, under these rules:
     - it lives in `<run dir>/tools/` and opens with a comment saying what it does, its usage and the case(s) it
       serves;
     - it finds its paths from its own folder (`$(dirname "$0")`, `__file__`) or the repo root, never from an
       absolute path to this checkout, and reads the phone's serial from the run folder's `.serial` when there is
       one, so it still runs after the checkout is moved or cloned;
     - the result text of each case it served names it (`tools/<name>`), so the measurement can be repeated;
     - it holds no token, password or key, and is committed with the run's other text files;
     - it drives the phone only through `device-<platform>.ts` (its commands or `do` lists), never with its own
       low-level phone commands or WebDriver calls, so every press is logged and named to its case (a run whose
       helpers pressed the phone directly lost 10 tap records), and stops with a message when the screen is not
       what it expects;
     - when a second run needs it (or this run needs it for a second job), it is promoted: a tap sequence becomes a
       recipe, anything else a `scripts/` tool in TypeScript or a `device.ts` command; the run folders keep their
       copies as the record.
   When a command or recipe fails, fix the script rather than driving around it, and note the fix in the checkpoint.
   **Finding a row in a list (user, 2026-10-19):** always `scrollto`, never a hand-written drag-and-grep loop. It
   matches the exact name/label of any element type, steps half a viewport, sweeps both
   ends and exits 1 when the row is not there. Off-screen rows carry stale frames from recycled cells, so never steer
   by an invisible element's position. After `scrollto`, screenshot before tapping, and read back every value a tap
   sets.
4. Fault injection (builds with a debug overlay; the product profile says how to reveal it and where the feature's
   switches are). Record every toggle you change in the result text,
   and set them all back to Off before the run ends. The overlay's simulated failures do not replace a real one: offline
   cases need real network loss.
   **Wi-Fi during a run (user, 2026-10-21):** offline cases may turn Wi-Fi off and on once the phone is
   confirmed on USB (how to confirm it and the command: the platform file, step 4) and `status` shows the live
   session. Turn it back on right after the case and confirm the app is online.
   **Phone settings for fixtures (user, 2026-11-18):** a row whose fixture or setup needs a phone or app setting gets
   it from the run, with no separate go-ahead: app notifications off/on, app permissions (grant every one asked for;
   the user also said "you can access anything you want on the phone"), photo/media access, gallery contents (hide
   the test videos for an empty-album row), language, Airplane mode, and in-app account consents such as Google Drive
   for the test account. Change it right before the row, restore it right after (also when the row fails), read back
   both, and record each change in the result text. Such a row is never Blocked for the setting. How each platform
   changes a setting: the platform file, step 4. Unchanged: never type a password, purchases follow their own rule,
   and never uninstall the app on a phone the product profile says it cannot be reinstalled on.
5. **Observations (categories 2026-12-15).** An off-case finding is recorded with
   `run-log.ts <run dir> observe "<what was seen>" --as <category> [--case <closest case>] [evidence files…]`, which
   writes it to `<run dir>/observations.md` under the next O-id; it is never typed into the file. The category
   says what must become of it: `finding` (the app does something wrong or unexpected that no row covers),
   `knowledge` (how the app, the server or the account behaves that no spec states, or a knowledge entry the phone
   confirms or contradicts: the text names the entry, 「contradicts <entry id>」), `environment` (the server content,
   the account, the phone or a fixture shaped what the run could do), `tooling` (the scripts, the automation or a
   replay list got in the way or were changed), `spec` (the spec says nothing or is unclear about what was seen).
   By the end of the wrap-up each one has an outcome: `run-log.ts <run dir> observe <O-n> --outcome <kind> "<note>"`,
   with `ebug` (the ISS id of its draft), `ticket` (the existing ticket's code), `knowledge` (the inbox or entry
   id), `table` (the question, row or fixture change for the next draft), `fixed` (what changed) or `none` (why).
   `finish` fails on an observation with no category or no outcome.
6. Blocked needs an exact reason (missing fixture, upstream failure, account state). Never mark Pass on prior
   evidence.
7. **Logs (user, 2026-10-19).** Before the first test action turn on every logging switch the feature needs (the
   product profile lists them and where they are; `feature.json` names the ones `fresh` turns on) and screenshot
   them. Re-check them after any relaunch, reinstall or server change. The phone keeps time-stamped logs
   across launches, so pull once:
   - at the end of every segment, before its checkpoint, while nothing is generating;
   - before anything that wipes the app's data (a reinstall, Delete Database);
   - before a hand-off or an expected compaction, if the segment isn't done.
   The platform's `pull-logs <segment>` does it (the platform file, step 7; into `logs/<segment>-<time>/`; never
   send logs to anyone). Then `log-slice.ts <run dir> <pull dir>`
   writes `by-case/<ID>.txt` per recorded case and prints a table; read the excerpts of every Fail, Blocked,
   Inconclusive and charged case and add the cause to its result before the checkpoint (the failure, toast and
   charge lines to look for are the patterns in `feature.json` › `logs`; the product profile says what each means).
   Record each case right after doing it so its window is accurate. eBugs cite excerpts only, checked for
   tokens; logs stay out of git.
8. **Refund check on every failure.** Read the credit balance right before the charged action, after the failure shows,
   and again after leaving and reopening the feature (the balance shown can be stale). Then open the app's credit
   history and run `<device script> <run dir> ledger <case ID>`: the charge rows and the refund row must match, and the
   log shows what was charged (the product profile names the page, the rows and the log line). The account is
   shared, so match rows by time and amount, never by
   balance difference alone. A failed item costs nothing net; a partial failure costs only the items that succeeded.
   Record the balances and ledger rows. A missing or wrong refund is a Fail `--as defect` with its own eBug, even
   when the failure itself is already filed.
9. **Always finish the generation (user, 2026-10-19, until further notice).** Where the product profile says a
   feature's journeys always generate to the end (which model, and what the end is), every journey that reaches the
   generation step does so, even when the case under test ended earlier. Record whether each generation finished,
   how long it took, its credits and any failed parts (with logs).
   **Use the wait (2026-12-14).** Where the product profile says the feature's generation goes on after its page is
   left and how its result is found again, a segment does not sit through a generation it has started: it notes the
   start time, runs the rows its brief names under that row (`phases.json` › `wait_plan`: these are run then, not
   before; where it names none, the rows marked 「May run while a generation is in progress」, `while_waiting`),
   then goes back to the result and carries on with the row that started it; the result text of
   that row says which rows ran meanwhile.
   **A credit reading during a wait (user, 2026-12-21).** A planned row that checks 「no credits are taken」 reads
   the balance at its start and its end; if they differ, open the app's credit history before recording it and
   account for every line between the two readings (a refund or late charge of the generation in progress): the
   step passes only when no line comes from the row's own presses, the result names each line, and the generating
   row's result names them too. A line that cannot be placed fails the step.
   **Every generation is recorded (2026-12-21):** `run-log.ts <run dir> wait <ID> start left|in-place` right after
   the Generate press and `run-log.ts <run dir> wait <ID> end` when its result is ready (`end` prints the rows worked
   on meanwhile). The report's *Generation waits* table and `run-compare.ts` count from these how much of the
   waiting was used, and the next run's `wait_plan` takes its minutes from them.
   Wait in place, as before, when no such row is left, when the row
   in hand or a timing row rides on this generation (its seconds come from `waitfor`), when the row checks the
   progress page itself, or when the profile says nothing about leaving. A generation that fails, is charged twice
   or is lost after the page was left is recorded on the row that started it, with 「left during the wait」 in the
   text, and the next generation of the segment is waited for in place.
   Template rows follow their own stop rule (verdict rule 6); the product profile says when template journeys are Blocked.
