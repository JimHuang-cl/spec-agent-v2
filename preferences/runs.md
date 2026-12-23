# Team preferences: Runs and the phone

Read before planning or running any segment on a phone, a recheck, or a phase wrap-up. Part of the team's standing rules (`AGENTS.md` › *Team preferences* is the index and holds
the rules for every session). Each rule is one line: what to do, and where the full rule is; **read the file a line
names before doing the work it covers.** Who asked and why: `AGENTS-HISTORY.md` (same title). Used by: `spec-agent-v2/references/run.md` and its platform file.
Add a new rule here dated, in one line, and put the full rule in the skill or reference file that applies it.

Pointers: *overlay* = `ebug-tr-filer/references/spec-agent-v2-overlay.md`; `conformance*.md` and `source.md` are under
`figma/references/`, `verify.md` and `evidence.md` under `qa-report/references/`, `owner.md` and `entry.md` under
`ebug-draft-generator/references/`; other files are under `spec-agent-v2/`.

- **One section per context (2026-10-27).** Every run works section by section (segment, phase wrap-up, board group);
  the user's chat only orchestrates, each section in a new subagent with a self-contained brief, else a cleared
  worker session, else a new chat the user opens (`run.md`, "Keep going without asking").
- **A segment reads one brief (2026-12-14).** Before each segment the orchestrator runs `node scripts/segment-brief.ts
  <run dir>`; the segment's agent reads `<run dir>/briefs/<segment>.md` and no other rule file (it holds the run
  rules, the product's rules and the knowledge its rows touch, cut from the files). A change to how runs are made is
  checked with `node scripts/run-compare.ts <run before> <run after> --segments …` (`run.md` › *What a segment does*).
- **Known failures are carried forward (2026-12-14).** On a repeat run, after `run-log.ts init`, the orchestrator runs
  `node scripts/run-log.ts <run dir> carry`: a case that failed last time on a defect whose linked eBugs eCL still
  shows as not fixed is recorded as a known failure and not run; never on a recheck, a verify run, an MUI run or a
  release candidate, where every case runs (`run.md` › *Known failures carried forward*).
- **Replay the last run's flow (2026-12-14; flows 2026-12-15).** On a repeat run the orchestrator runs `node
  scripts/replay.ts <run dir>` after `init` and `carry`; rows that passed are played back as flows in the last run's
  order, one `do` call each, until a page or element that run did not have; there the AI looks and carries on with
  `do <flow> --from N`. Rows are judged from this build's screenshots, never from old ones (`run.md` step 3, *Replay*).
- **A known way is sent, not found again (2026-12-21).** A Need (credits, a tool, an account state) does not take a
  row out of a replay flow; a passed row with no flow gets its last route (`replay/routes/<segment>.md`), played in
  stretches of one `do` each; the wrap-up step `recipes` turns what `node scripts/recipes.ts <run dir>` lists into
  recipes. About three AI steps a case is a run on known ways; `run-compare.ts` notes six or more (`run.md` step 3,
  *Replay*, *Last route*, *Scripts over hand-driving*).
- **Use the wait (2026-12-14).** Where the product profile says a generation goes on after its page is left, a
  segment runs the rows `phases.json` lists under `while_waiting` during the wait and then goes back for the
  result; timing rows and rows on the progress page wait in place (`run.md` step 9, *Use the wait*).
- **Waits are planned and measured (user, 2026-12-21).** `phases.json` › `wait_plan` names, for each generation of
  90 s or more that may be left, the rows to run during it (the next part's opening rows, never its own); every
  generation is recorded with `run-log.ts <run dir> wait <ID> start|end`, and the report says how much of the
  waiting was used (`run.md` › *Rows for the wait*, step 9). A row that only checks 「no credits are taken」 may
  be planned; if the balance moved during it, it accounts for every line of the credit history between its two
  readings (same place).
- **Stall watchdog, no polling (2026-11-23).** Every segment runs beside a background `scripts/run-watchdog.ts <run
  dir>` (DONE on a new checkpoint, STALL after 20 min without activity); never poll a segment; a stall is checked
  against usage before the segment is stopped and resumed fresh (`run.md`, *Stall watchdog*).
- **Helper scripts in the run folder (2026-12-09).** A shell or Python helper a run writes goes in `<run dir>/tools/`
  with a header comment, uses no absolute checkout path, is named in the result of each case it served, is committed
  with the run, and becomes a recipe or a `scripts/` tool when a second run needs it (`run.md` step 3, *Helper scripts*).
- **Run format (2026-12-10).** Segments run the cases one step at a time, as R1 and R3 did: no per-case call
  budget, a case's record in its own call, nothing reworked to save calls (`run.md` step 3, *Run format*).
- **One Appium server per port (2026-11-12).** Never start `appium` by hand; `device-android.ts start|restart` starts
  the shared server only when none exists (`run-android.md`).
- **On the phone (2026-10-21/27).** Wi-Fi may be toggled for offline cases once the phone is on USB; rows are reached
  only with `scrollto` / `pink`; Auto-Lock Never, `device.ts restart` at every segment (keeps a live WDA under 3 h, 2026-12-10), never uninstall WDA; exit 75
  = BLOCKER, pushed to the user (`run.md` steps 1, 3, 4, with the platform's file: `run-ios.md`, `run-android.md`).
- **Volume at 0 (2026-12-14).** Every test on a device (run, recheck, verify, MUI, design captures) sets the
  phone's media volume to 0 before the first test action; a row that needs to hear sound raises it only as far as
  it can be heard, then back to 0 (`run.md` step 1, *Volume*).
- **Phone settings for fixtures (2026-11-18).** A phone or app setting a row's fixture needs (notifications,
  permissions, media access, gallery contents, in-app account consents) is changed by the run itself and restored
  after the row; Android via `scripts/phone-settings.ts`. Password, purchase and WDA restrictions still apply.
- **QA app resets (2026-12-15).** For any requested QA work, reset app data or uninstall and reinstall the app under
  test when needed without asking again, including loss of local app history and settings. Check the target build is
  available before removal, collect logs first and restore setup afterward (`run.md`, *Fresh installs*).
- **First-launch consent on the phone (2026-11-04).** After a (re)install the agent passes the consent screen itself
  (「Get Started」) and allows every permission the app asks for. The agent never types passwords: sign-in is the
  user's unless the phone signs in with its Google account button (`fixtures.md`).
- **Android sign-in: the phone's Google account first (2026-11-18).** Sign the app in with the Google account already
  on the phone (on the Sony: acda.test7); 「Continue as <name>」 in Chrome may be tapped; only when that fails does
  sign-in go to the user (`fixtures.md`).
- **Phone fixtures (2026-10-27).** What a run needs on the phone or account is in
  `library/<product>/<feature>/<platform>/fixtures.md`.
- **Download files yourself (2026-12-04).** A file the work needs (a ticket attachment, a spec, a sheet) is fetched
  by the agent: from the command line when a token or public link allows it, else by clicking the page's Download
  button in the browser pane or with computer use; ask the user for the file only when both fail
  (`reading-the-spec.md` › *Jira ticket as the spec* step 3).
- **Build downloads (2026-11-05).** The build under test from a TR's OneDrive folder is downloaded without asking;
  say the file name and size in chat, then check the MD5 (`run-android.md`, `fixtures.md`).
- **Credits: use what a row needs (2026-11-26).** Runs, rechecks and verifies spend whatever in-app credits a row
  needs with no separate go-ahead; a row is never Blocked only to save credits; check every path a bug names. Buying
  credits stays under the product's test-purchase rule. **Buying credits (2026-12-07):** on the QA phones' test accounts
  with a test build, buy credit packs whenever rows need them, no go-ahead, while the store sheet shows a test purchase.
- **Enough credits before a run starts (user, 2026-12-22).** A run whose rows use credits starts only when the balance
  covers all of them: work out the need, top up, record the check (`run.md` › *Before a run* › *Credits*; iOS
  `app-setup.ts <run dir> topup --need auto --confirm`, Android `credits.ts`).
- **Seat fixed at 6.25× (2026-12-10; replaces *Seat size in Settings*, 2026-11-17).** The team works on 6.25× Team
  seats only: every usage reading is stamped 6.25, no other size is set, asked for or shown, and the orchestrator
  reads usage itself (`get_usage`) at every segment (`run.md` › Time and token summary).
- **Plan usage (2026-10-21).** The account is shared, so usage-card readings overstate a run: the run plan's main
  figure is a token-rate estimate calibrated on P1 (`library/usage-calibration.json`, shared), the account total shown muted
  (`run.md`; header of `plan-page.ts`).
- **Parallel phones: investigate only.** An open idea in `INVESTIGATE.md`; do not build multi-device support without
  asking.
- **Nothing left running after a run (2026-12-11).** The run's last log pull stops the live capture (Android
  `pull-logs <segment> --end`), a segment stops every wait and background command it started before replying, and
  the orchestrator stops a finished segment subagent still listed (`run.md` › *Keep going without asking*,
  `run-android.md` › *Logs*).
- **A run is finished when the check passes (2026-12-15).** A phase wrap-up ends with `node scripts/run-log.ts <run
  dir> finish`, which lists what the run still lacks (an open case, an empty Actual or unnamed step, the plan's
  Status or Segments table, a report table, a question with no outcome, a wrap-up step not recorded); the report's
  tables come from `run-log.ts <run dir> report-tables --write`, never typed, and a step that could not be done is
  recorded with `run-log.ts <run dir> wrapup <step> not-done "<why>"` (`run.md` › *What a segment does*).
- **Observations have a category and an outcome (2026-12-15).** An off-case finding is recorded with
  `run-log.ts <run dir> observe "<text>" --as finding|knowledge|environment|tooling|spec`, never typed into
  `observations.md`, and by the end of the wrap-up says what became of it (`observe <O-n> --outcome
  ebug|ticket|knowledge|table|fixed|none "<note>"`); `finish` fails otherwise (`run.md` run step 5).
- **Same run on either agent (2026-12-15).** A segment reads its whole brief, in parts of 300 lines (one read is cut
  by the agent's tool), and looks at a screenshot only through `look`, never the PNG or a resize of its own; a thing
  one agent does in a run and the other does not is settled as a rule for both or dropped for both (`run.md` ›
  *What a segment does* step 1, run step 3).
- **Codex usage in the run folder (2026-12-15).** A run made with Codex keeps its AI usage in
  `<run dir>/tokens-codex.jsonl`, written by `run-log.ts <run dir> usage --write` on the computer that ran it and
  committed with the run; `usage` prints both ledgers per segment, each weighed by its own model's price ratios
  (`run.md` › *Time and token summary*).
- **To do after every test on a device (2026-12-10).** The last step of every run on a phone or computer (a full
  run, a recheck, an MUI run, a design check's captures, a TR's bug verification), finished, stopped or blocked, is
  the `whats-next` refresh of that product and platform's 「To do」 summary (`run.md` › *Knowledge during a run*,
  `whats-next/SKILL.md` › *When*).
- **Files to the hub after every test on a device (2026-12-11; during it 2026-12-17).** Right after the To do
  refresh, send the feature's files to the hub: `node scripts/hub.ts push <product>/<feature>`; report its one line;
  a failure is reported once, never retried in a loop, and never holds the wrap-up. It is the wrap-up step `hub`
  (`n/a` where `hub.json` names no hub). During the run `run-log.ts` sends by itself: nothing to do, and never a
  reason to wait (`run.md` › *Knowledge during a run*).
- **Who is running it (2026-12-16).** A table's owner on To do is whoever filed its eBugs; before the first segment
  of a run on a table with no owner on record, ask the user once for the name and save it, never guess
  (`run.md` › *Before a run*).
