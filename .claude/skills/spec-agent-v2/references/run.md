# On-device run

Part of the spec-agent-v2 skill: read it for any run segment, phase wrap-up or run plan. This file holds what is
true on every phone. **Then read the one file of the table's platform, never the other's (user, 2026-12-08):**
`run-ios.md` (the iPhone: Appium + WebDriverAgent, `device.ts`, `app-setup.ts`) or `run-android.md` (Appium +
UiAutomator2, `device-android.ts`). *Run step N* means the numbered steps under *Run steps* at the end of this
file, and the same number in the platform file is that step's device detail; *verdict rule N* means `analysis.md` ›
Coverage and verdict rules. Why a rule exists (the run that showed it) is in `../HISTORY.md`.

**The product's own run rules come first.** This file names no product: the debug menu and its switches, the tier
switch, the server switch, the log lines, the credit ledger rows and any rule one feature has for its runs are in
the product profile. Every segment reads `node scripts/profile.ts <product>/<feature> spec-agent-v2 --platform
<platform>` once at its
start, with the knowledge brief below; where the profile differs from this file, the profile wins.

## Contents

| Section | What it holds |
|---|---|
| *Before a run* | What the phone needs (`fixtures.md`, `feature.json`) |
| *Knowledge during a run* | The knowledge brief, parking new knowledge, the wrap-up subagent |
| *Tap log and coverage proof* | `case <ID>`, `taps.jsonl`, the coverage page at a wrap-up |
| *Phases, rounds and gates* | `phases.json`, merged phases, rounds, full run, needs, policy blocks, the gate |
| *Segments and orchestration* | Segments by what each row needs · Segments are the context breaks · *Keep going without asking* · *Stall watchdog* · Resuming |
| *Fresh installs* | Fresh-install cases (the command and the setup tools: the platform file) |
| *Design captures* | Automatic design captures during a segment |
| *Live run plan, time and usage* | The pages server, Progress, why cases are Blocked, *Time and token summary*, what stays in the run folder |
| *Run steps* | 1 device session · 2 recording results · 3 device commands · 4 fault injection, Wi-Fi, *Phone settings for fixtures* · 5 observations · 6 Blocked · 7 logs · 8 refund check · 9 finish the generation |

A segment needs: the profile and knowledge brief, *Segments and orchestration* (its own bullet), *Tap log*, run
steps 1–9 and its platform file. The orchestrator also needs *Phases, rounds and gates*, *Keep going without asking*, *Stall watchdog*
and *Live run plan, time and usage*.

## Before a run

**What the phone needs** (account, build, photos for the upload cases, settings) is listed per table in
`library/<product>/<feature>/<platform>/fixtures.md`, because none of it can be committed. Check it before the first segment;
when a new row needs a new photo or account state, add it there in the same draft. What the scripts need to know about
the feature (its log files and tags for `log-slice.ts` and `pull-logs`, its debug menu and the switches `fresh` turns
on) is in `library/<product>/<feature>/feature.json`; a new feature adds its own before the first run. What is known
about driving the app (debug menus, tier and server switches, log lines, quirks) is the domain knowledge.

## Knowledge during a run

**Knowledge during a run (user, 2026-11-03).** A run spends no tokens on taking knowledge in:
- Each segment reads `node scripts/knowledge.ts <feature> <platform> --for run [--tags <area>]` once at its start:
  how-tos, quirks, facts and decisions in full, rules, risks, questions and terms as titles (`--grep <id>` prints
  one when a case needs it), and any parked `--now` item on top. It never runs the domain-knowledge skill. When the
  phone contradicts an entry it records an observation naming it (`O-3 contradicts <entry id>`) and follows the phone.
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

## Segments and orchestration

- **Segments by what each row needs (user, 2026-12-07).** Cut segments by the state each row's steps need, not by
  Section: a row any of whose steps needs something only a later segment makes (a generated result, a finished task, a
  purchase, a saved project) goes into that segment, right after the row that makes it, or the making row moves earlier.
  Before `run-log init`, read every row's Precondition and Action against what the segments before it leave on the
  phone; a row never waits for a later segment to finish its steps.
- **Segments are the context breaks.** A segment is about 10–40 cases sharing one area and usually one journey. Finish
  it (every case recorded, including Blocked/Inconclusive), `pull-logs` and `log-slice` (run step 7), add the log
  causes to the results, then `run-log.ts <run dir> checkpoint "<state>"`. The state holds what the files don't: the
  debug toggles that are on, the tier, any quota switch, the task in use (its History title) and its stage, the credit
  balance and when it was read, the last log pull, anything half-done (the product profile lists the app's own
  names for these). Always also break at a phase boundary.
- **Keep going without asking, each segment in a clean context (user, 2026-10-19/20/27).** A segment never continues
  in a context that already ran another. The chat the user talks to is the orchestrator and runs every segment as a
  subagent, one at a time (Claude Code: Agent tool, general-purpose; Codex: one new native subagent per segment,
  closed after its reply; wait for it to finish before the next), with the one-line brief "Resume spec agent v2 run
  <run dir> (or start phase <Pn>) per <RUN-PLAN>: read the plan, run-state.md and `run-log.ts <run dir> next`;
  follow the spec-agent-v2 skill (SKILL.md, references/run.md and run-<platform>.md), the product profile (`profile.ts <product>/<feature> spec-agent-v2 --platform <platform>`) and read `knowledge.ts <feature> <platform> --for run`; do exactly one segment, then pull and slice the logs,
  checkpoint, update the plan's Status and Log, stop every background command and Monitor you started, and reply with at most 10 lines: tally, next case, blockers." A
  phase's last segment adds the phase wrap-up (summary, `time`, tokens, eBug drafts and review page, report.md, and
  every Open question settled: determined, filed or not reached, `ebugs.md` step 1), and the run's last log pull
  stops the live capture (the platform file, step 7).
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
  current run (`phases.json` → `"current": [ids]`, else the newest `"round": true` phase onward); earlier runs follow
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
  the run folder (inside its active spans) to `<run dir>/tokens.jsonl` and stamps each evidence file's time once into
  `activity.log` (`<ISO> file <path>`; `scripts/lib/run-ledger.ts`). Keep the page server running on the run machine
  during the run and commit both files with the run; a computer that did not run it shows the same figures after a pull.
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
- **Everything stays in the run folder:** `results.csv`, `run-state.md`, `observations.md`, `screenshots/`,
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
   **Device troubleshooting is not run time.** Debug the phone or its automation server in `runs/_wda-debug-<date>/`
   (no results.csv), never in a phase's run folder, whose `activity.log` decides the run's time and tokens; move
   stray commands out. The device script, its units and how the session is kept alive: the platform file, step 1.
2. `node scripts/run-log.ts <run dir> init <cases.csv> --phase <draft>/phases.json <phase id>`, then record every case
   as it is exercised: `set <ID> <Pass|Fail|Blocked|Inconclusive|Not run> "<what was seen>" [--as <disposition>]
   screenshots/<file>.png …` (verdict rule 4). Quote on-screen strings exactly. **A Fail says the problem first
   (user, 2026-11-25):** its text opens with one sentence naming what is wrong (what the app does against what was
   expected), then the details; a row with several steps writes `Step N (…): … pass.` / `Step N: … defect …` per
   step, so the Results page can list the steps and mark the failing one under 「What happened」. `summary` shows the tally; the run is
   complete only at 0 Not run and an empty Inconclusive queue.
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
   - `tapif TEXT` for optional dialogs (「Allow」, intro pages).
   - **Run format (user, 2026-12-10).** A segment drives each case one step at a time, as the case needs: a call
     per step or a short `do` where the sequence is known, a screenshot read where the Expected Result needs it,
     `waitfor` and recipes where they help. There is no per-case call budget, the record of a case is its own call,
     and nothing is reworked to save calls (why: `HISTORY.md`, 2026-12-10).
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
5. Keep off-case findings in `<run dir>/observations.md` (O-1, O-2 …, closest case, evidence).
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
   Template rows follow their own stop rule (verdict rule 6); the product profile says when template journeys are Blocked.
