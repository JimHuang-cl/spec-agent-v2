---
name: capabilities
description: Tell the person everything this spec agent v2 repo can do, and for each capability what it needs from them (information and files), which accounts, sign-ins and permissions, what equipment, what stays their decision, and whether this computer is ready for it. Covers every part of the repo, not only the big workflows: tables, runs, eBugs, QA Reports, the design check, AT, and also the domain knowledge (reading it, adding to it, seeing it), the rules and product profiles, starting, sharing and stopping the page servers, the Dashboard and its Settings, the roadmap, disk clean-up, the checks before a push, and how the skills themselves are kept. Use when someone types /capabilities, asks for help with the repo, asks "what can you do", "what does this repo do", "how do I start", "how do I open / start / share the pages", "where is … kept", "what do I need to run / file / convert …", or seems unsure which skill, script or page fits their goal. Ends by asking what they want to do and starting it. Not for answering a question about one feature's table or run (read that feature's files instead).
---

# What this repo can do

A guide, not a workflow: it shows the menu, checks this computer, and hands over to the skill that does the work.

## Steps

1. **Check this computer** (reading only, a second or two):
   `node scripts/capabilities.ts --json` gives each capability's id, whether it is ready, what is missing and how to
   fix it, and the products in this checkout. Never print or ask for a token's value.
2. **If the person already named a goal** ("I want to file the bugs from yesterday's run"), skip the menu: answer with
   that capability's card (step 4) and offer to start it.
3. **Otherwise show the menu**: the table under *Capabilities* as a short list, one line each (what it does, the
   skill or page, ✓ ready / ✗ what is missing here), then ask what they want to do. Use the question tool with the
   four work groups as options (Tables and analysis · Runs on a phone · Bugs, verifies and reports · Design, Figma, AT
   and pages); the fifth group (Knowledge, rules and upkeep) is in the list you showed and is reached by naming it:
   the person's "Other" answer is free text. A second question narrows the group when it holds several.
   **A question about the repo itself** ("where are the rules", "how do I start the pages", "what does the agent
   know about X", "how do I add a product") is answered from *Knowledge, rules and upkeep* and *Where things are*,
   with the command or page, not with the menu.
4. **Give the card for the chosen capability**, from *What each one needs*: what to bring, the access it uses, the
   equipment, what stays theirs, what it makes and where, and one sentence they can say to start it. Add this
   computer's readiness from step 1, with the fix for anything missing. When a product is involved, name its standing
   rules with `node scripts/profile.ts <product>` (they win over a skill).
5. **Offer to start**: on a yes, load the named skill (or open the page from the pages server) and follow it. Starting
   is the person's call: nothing is run, filed, bought or signed in on from this skill.

Answer in the person's language (English or Traditional Chinese), plainly, without internal file paths unless they ask.

## Capabilities

| Group | Capability | Skill / page | Script id |
|---|---|---|---|
| Tables and analysis | Turn a spec (PM / Design / MX PDF, Figma link or Jira ticket) into a reviewed test-case table per platform; update it for a new spec; reuse an approved one | `spec-agent-v2` | `table` |
| Tables and analysis | Grill slide / DOCX specs and deliver an interactive PM question report | `spec-agent-v2` | `table` |
| Tables and analysis | Answer open questions, add a check or a standing rule, record a ruling | `spec-agent-v2` (request ledger) | `table` |
| Tables and analysis | Add domain knowledge (terms, product rules, PM decisions, debug menus, quirks) | `domain-knowledge` | `knowledge` |
| Tables and analysis | Compare the spec agent v2 with another tool's cases (on request only) | `spec-agent-v2` | `table` |
| Runs on a phone | Run a table on an Android phone, phase by phase, with logs, credits and screenshots per case | `spec-agent-v2` (run) | `run-android` |
| Runs on a phone | Run a table on the QA iPhone | `spec-agent-v2` (run) | `run-ios` |
| Runs on a phone | Recheck the open questions a run left not reached (only their rows; a Figma reading question is read in Figma) | `spec-agent-v2` (run) | `run-android` / `run-ios` |
| Runs on a phone | MUI phase: translations and truncation per language | `spec-agent-v2` (MUI) | `mui` |
| Bugs, verifies and reports | Draft eBugs from a run's failures and show them on a review page | `ebug-draft-generator` | `ebugs` |
| Bugs, verifies and reports | Dedupe, format-check and file the reviewed eBugs on a TR | `ebug-tr-filer` | `ebugs` |
| Bugs, verifies and reports | Verify a TR's bugs on its build and file the QA Report | `qa-report` | `qr` |
| Bugs, verifies and reports | Imported drafting/review/publication workflow with product-specific profiles | `ebug-creator` | `creator` |
| Bugs, verifies and reports | Imported desktop old/new-build fix verification and QR preparation | `powerdirector-bug-verify` | `desktop-verify` |
| Design, Figma, AT and pages | Bounded desktop issue-reproduction recording and incident evidence | `spec-agent-recording-guard` | `desktop-recording` |
| Design, Figma, AT and pages | Design check: does the app match the Design, screen by screen | `figma` (conformance) | `design` |
| Design, Figma, AT and pages | Full Design Figma data (geometry, styling, text, variables, arrows) | `figma` (source) | `figma-data` |
| Design, Figma, AT and pages | Convert a finished table to an AT checklist (team sheet format) and pytest code | `at-conversion` | `at` |
| Design, Figma, AT and pages | Refresh the Dashboard's 「To do」 summary (done by itself after every test on a device) | `whats-next` | `whats-next` |
| Design, Figma, AT and pages | Crash rates from iDelphiva and the product's known bugs from eCL, on the Dashboard's last tab | `crash-rate` | `crash` |
| Design, Figma, AT and pages | Read a team's AT repo into the product's AT reference; mark a table as AT and read its AT results | `at-conversion`, `scripts/at-reference.ts`, `scripts/regression.ts` | `at` |
| Design, Figma, AT and pages | Dashboard and pages: Cases, Progress, Results, Coverage, Design, AT, Settings | `node scripts/pages.ts` | `dashboard` |
| Design, Figma, AT and pages | Start, share on the network, and stop the page servers | `node scripts/pages.ts` | `dashboard` |
| Knowledge, rules and upkeep | See what the agent knows and is told: every knowledge entry and every rule, by product and platform | Settings › Rules and knowledge | `dashboard` |
| Knowledge, rules and upkeep | Read the knowledge that applies to a feature; check it; see what is parked | `scripts/knowledge.ts` | `knowledge` |
| Knowledge, rules and upkeep | Add or change a standing rule; a product's own rules; add a product | `AGENTS.md`, `preferences/`, `library/<product>/profile/` | `rules` |
| Knowledge, rules and upkeep | This browser's settings (appearance, language, name) | Settings page, `scripts/settings.ts` | `dashboard` |
| Knowledge, rules and upkeep | Refresh the roadmap (GM dates, versions) and a product's entry points from the team's sheets | `scripts/roadmap.ts`, `scripts/entry-points.ts`, `scripts/skip.ts` | `roadmap` |
| Knowledge, rules and upkeep | See every table and open draft; export a table to Excel / HTML | `scripts/status.ts`, `scripts/export.ts` | `table` |
| Knowledge, rules and upkeep | Disk used by run folders and safe clean-ups; what stays local | `scripts/runs-storage.ts` | `upkeep` |
| Knowledge, rules and upkeep | Check before a commit or push; keep skills and pages to their rules | `scripts/pr-check.ts`, `skill-lint.ts`, `page-lint.ts`, `npm test` | `upkeep` |
| Knowledge, rules and upkeep | Check this computer's setup, and fix what is missing | `scripts/capabilities.ts`, README › Setup | (all) |

## What each one needs

**Imported QA workflows** (`creator`, `desktop-verify`, `desktop-recording`)
- Bring: the product/platform, source findings or target TR/builds, fixtures and requested scope. Load `profile.ts <product> <skill> --platform <platform>` before choosing product-specific titles, fields, diagnostics or installation paths.
- Runtime: Creator has its own Node/tsx/yaml setup. The desktop verifier needs Python 3 and current agent desktop/browser tools. Actual recording additionally needs Windows, verified FFmpeg/ffprobe and a usable interactive desktop; missing recording does not prevent screenshot-only testing.
- Access and decisions: apply repository eBug/run/QA preferences and current authorization. Imports, historical approvals and installation do not permit testing or publication. Read the applicable product profile branch instead of inheriting historical examples.
- Readiness: `verification_needed` lists checks a CLI cannot establish, such as current agent tools, builds, browser access and capture health. Report these as pending verification even when packages are installed. These workflows do not implement the planned generic PC table driver.
- Say: "Prepare these findings with the imported creator", "Verify this desktop TR", or "Record this authorized reproduction".

**Spec → table** (`spec-agent-v2`)
- Slide / DOCX grill: bring the source files and feature scope. The portable PM HTML includes filters, answers and RD JSON export. See `spec-agent-v2/references/pm-handoff.md`.
- Bring: the spec files (PM, Design, MX PDFs), the Figma links (a Kanban item: `SPEC:` is PM, `Guideline:` Design) or
  the Jira ticket link; the product and feature name; the platforms if not both (iOS + Android, or PC + Mac for
  desktop specs); for an MUI section, the implemented languages and the translation sheet. Each platform is its own
  feature: an update, ticket or ruling given for one platform changes only that platform's table.
- Access: Figma sign-ins on the two Figma MCP servers (Design account and PM account, the agent walks you through them
  once); without them the analysis runs PDF-only and catches up later. A Jira ticket link is read on the `atlassian`
  server (your own sign-in, README › Setup 5b), else paste its text. Reading a new PDF set needs a Mac.
- Stays yours: reviewing the draft on the Cases page and pressing Save; answers to open questions.
- Makes: `library/<product>/<feature>/<platform>/cases.csv` (the approved table) and its Chinese reading copy.
- Say: "Make the Android and iOS test cases for <feature> from these spec files." or "Run spec agent v2 on
  <Jira ticket link>" (the ticket's PM and Design links, text, attachments and comments are used, for the platform
  of the ticket's project).

**Run on a phone** (`spec-agent-v2`, run)
- Bring: which table and platform; the build under test or its TR (the build is downloaded from the TR's folder
  without asking); any fixture the feature's `fixtures.md` lists that the phone lacks.
- Access: the phone on USB (Android: USB debugging; iPhone: the Mac's WebDriverAgent setup); the app signed in (on
  Android the agent uses the phone's own Google account; passwords are always typed by you). Credits a row needs are
  spent without asking; purchases only on a test sheet.
- Equipment and time: one phone per run; a full run takes hours and is split into segments in fresh contexts. Usage
  is always shown as a share of a 6.25× Team seat; there is no seat size to set.
- Stays yours: sign-ins that need a password, anything the run marks BLOCKER.
- Makes: a run folder with `results.csv`, screenshots, logs and a report; the Progress and Results pages.
- Scripts the run writes (2026-12-09): the run scripts what it would otherwise drive by hand where that helps
  (`run.md` › *Scripts over hand-driving*). A tap sequence needed a second time becomes a recipe,
  `library/<product>/<feature>/<platform>/recipes/<name>.steps` (one `device.ts` command per line, run with `do`), kept
  for later runs. Where `device.ts` has no command for the job, the agent may write a small shell or
  Python helper in the run folder: a loop over many similar tasks, a log or memory summary, a pixel measurement on
  a screenshot, a timed Wi-Fi cut, or a wrapper that pins a segment to one phone when several are connected. Such a
  helper goes in the run folder's `tools/`, says what it does at the top, uses no absolute path to the checkout,
  is named in the results of the cases it served and is committed with the run; a second run that needs it gets
  it as a recipe or a `scripts/` tool instead (`run.md` › *Helper scripts*).
- Say: "Run the <feature> Android table on the phone." To recheck only what a run left open: "Do a run to check the
  open questions for <feature>." (the rows of the not-reached questions; the step that blocked them is tried first,
  and a question still blocked stays not reached with what was narrowed).

**MUI phase** (`spec-agent-v2`, MUI)
- Bring: the languages implemented and the translation sheet (else the run lists doubtful translations for you).
- Access: as a run; Android translations are read from the build's APK first.
- Say: "Run the MUI phase for <feature> on Android."

**eBug drafts and filing** (`ebug-draft-generator`, then `ebug-tr-filer`)
- Bring: the run (or findings) to draft from; the TR to file on and its build.
- Access: an eCL API token in `~/.ecl_token` (dedupe, filing, read-back).
- Stays yours: every decision on the review page (file or not, severity, owner); nothing is filed before it.
  Existing tickets are never commented on.
- Makes: a batch folder under `<platform>/ebugs/` with drafts, the review page, and after filing the bug codes.
- Say: "Draft the eBugs for the last run", then "file them" after the review.

**TR verify and QA Report** (`qa-report`)
- Bring: the TR code; which phones to use if several are connected.
- Access: the eCL token; the phone(s) with the TR's build (downloaded automatically).
- Stays yours: approving the QR review page before it is filed.
- Makes: a verify run folder, uploads of the evidence to each bug, and the filed QR.
- Say: "/qa-report <TR>".

**Design check** (`figma`, conformance)
- Bring: the feature and platform (it reuses the table's runs to reach each screen).
- Access: the Design Figma sign-in; on Android a re-signed debuggable build for view data; optionally the Figma REST
  token for full data in fewer calls.
- Stays yours: a Bug / OK / N/A decision with a reason on each item on the Design tab.
- Say: "Does the <feature> Android app match the Design?"

**Full Design Figma data** (`figma`, source)
- Bring: the Design Figma link. Access: the Design sign-in, and the REST token for the default route.
- Say: "Pull everything from the Design Figma for <feature>."

**Domain knowledge** (`domain-knowledge`, `scripts/knowledge.ts`)
- What it is: facts no spec states (terms, product-wide rules, PM decisions, debug menus, tier and server switches,
  log lines, quirks), kept as short entries at three scopes: every CyberLink product (`KC-`), one product (`KP-`),
  one feature (`KF-`), each tagged with its platforms.
- **Adding**: bring the note, document or explanation. Access: none. Originals stay on this computer; only summaries
  are committed. Say: "Remember that …" or "Take in these notes."
- **It is used on every piece of work**: every skill reads the brief for its feature and platform before starting
  (`node scripts/knowledge.ts <product>/<feature> <platform> --for analysis|run|ebug|verify|at`) and parks whatever
  it learns the same turn (`… inbox add "<text>" --from "<who, where>"`); the parked items are filed at the wrap-up.
  Nothing for the person to do.
- **Seeing it**: the pages server's Settings › Rules and knowledge › Knowledge lists every entry by product, then
  area or feature, with filters for product, platform and kind, a search, and each entry's status (Verified, Not
  verified yet, Disputed, Superseded), plus what is parked. From the command line: `knowledge.ts <product>/<feature>
  <platform> --ids` (one line each), `--grep <word>`, `--check` (validates), `inbox` (what is parked).
- Say: "What do you know about <topic> on <product>?", "Show me the knowledge page.", "Process the knowledge inbox."

**AT conversion** (`at-conversion`; Android, and iOS where the product has an iOS AT repo)
- Bring: the platform and the priorities to convert (P1, P2, P3 or a mix); the team's checklist sample if the
  platform's format reference has none; for a product or platform new to AT, the AT repo's checkout (it is read
  into the product's AT reference: `scripts/at-reference.ts`).
- Access: none to convert; Jenkins / ReportPortal credentials only to read AT results on the Dashboard.
- Stays yours: confirming the checklist (Confirm AT) and any export into the AT repo.
- Say: "Convert the <feature> Android table to AT, P1." or "Convert the <feature> iOS table to AT, P1."

**To do** (`whats-next`)
- Bring: nothing. Access: none. It runs by itself at the end of every test on a device (a run, a recheck, an MUI
  run, a design check, a TR's bug verification) and after a Save, a filing or an AT conversion; the page's 「Ask for an update」 leaves a request the next session picks up.
- Say: "Refresh the dashboard summary."

**Crashes and known bugs** (`crash-rate`)
- Bring: the product and platform. Access: for crash rates, the iDelphiva connector connected in Claude (eCL
  sign-in; the team's 「iDelphiva 使用指南」 has the steps) and your account on its user list; for known bugs, the eCL
  token (`~/.ecl_token`).
- Stays yours: connecting the connector; any notification, schedule or alert it could send.
- Say: "Update the crash rates of <product> <platform>." The eBug report and the Released versions tab update
  themselves every Monday at 08:00; "Say why the escaped bugs of <version> were missed." tags them.

**Starting, sharing and stopping the page servers** (`node scripts/pages.ts`)
- **Start**: `node scripts/pages.ts` serves everything on `http://127.0.0.1:4386/` (the Dashboard; each table under
  `/<product>/<feature>/<platform>/cases|progress|results|coverage|design|at/`; Settings under `/settings/`). With a
  table (`pages.ts <product>/<feature> <platform> [--draft <id>] [--plan <RUN-PLAN.md>]`) it prints that table's
  address. One server is enough: a second start prints the running one's address and ends. The agent opens pages
  for you in the browser pane from this server, never as a file.
- **It looks after itself**: a table's pages start on the first visit and stop after 10 idle minutes (`--idle
  <minutes>`); a change to a script or to the library reaches open pages without a restart (only a change to
  `pages.ts` itself needs one). A second server for a test goes on its own port (`--port <n>`).
- **Share on the network**: `--lan` lets other computers open it after a passcode (printed at start; `--passcode
  <code>` keeps people signed in across restarts). Pages are not encrypted. Saving a review, marking AT and changing
  Settings work only on the computer running the server.
- **Stop**: Ctrl+C in its terminal. The agent stops a server it started for a table once you say you saved, and
  never stops one you started or another feature's without being asked.
- **One page alone** (rarely needed, no passcode): `review.ts`, `plan-page.ts --serve`, `results-page.ts --serve`,
  `coverage-page.ts --serve`, `design-page.ts --serve` (README › *Live pages and the Dashboard*).
- Access: none to read; the eCL token or AT credentials only to refresh eBug or AT figures.
- Say: "Open the dashboard.", "Start the pages so my colleague can open them.", "Stop the page server."

**Pages** (`node scripts/pages.ts`)
- The Dashboard opens on 「To do」: per product and platform, an agent's summary of the tasks to plan or do now
  for the versions under way and for AT, with comments from any reader.
- The Dashboard lists every product, platform and table; each table has Cases, Progress, Results, Coverage and Design
  tabs, and its AT pages once converted. Refreshing eBug or AT figures needs the eCL token or AT credentials.
- **Settings** (`/settings/`): the fixed seat as a fact (usage is a share of a 6.25× Team seat), and this browser's appearance, language, name and remembered views. **Settings › Rules and knowledge** shows
  every rule and every knowledge entry (below).
- Say: "Open the dashboard."

**Rules, product profiles and adding a product** (no skill: files the agent edits when you ask)
- Where the rules are: the rules for every session in `AGENTS.md`; the team's preferences by kind of work in
  `preferences/` (eBugs, analysis and tables, Figma, runs, QA Reports, pages, AT), read when that work starts; one
  product's own rules in `library/<product>/profile/` (`preferences.md`, `<skill>.md`, `<skill>.<platform>.md` for
  one platform), which win over a skill. Why a rule exists: `AGENTS-HISTORY.md` and each skill's `HISTORY.md`.
- **Seeing them**: Settings › Rules and knowledge › Rules (every session, by kind of work, each product's, and which
  files each skill reads on every platform or on one). From the command line: `node scripts/profile.ts <product>
  [<skill>] [--platform <p>]`, `--list`.
- **Adding or changing one**: say it ("From now on …", "For this product only …"); the agent writes it dated, in
  one line, in the right file, with the full rule in the skill that applies it. A rule about one feature's table goes
  in that feature's request ledger instead.
- **Adding a product**: a `library/<product>/product.json` (app ids, eCL names, prefixes per platform) and a
  `profile/` folder; then its first feature (README › *Adding a product*).
- Stays yours: what the rule is. Say: "From now on, <rule>." or "Add <product> as a product."

**Roadmap and entry points** (`scripts/roadmap.ts`, `scripts/entry-points.ts`, `scripts/skip.ts`)
- GM dates, versions and roadmap items come from the team's Kanban sheet; the pages server re-reads it every 6 hours.
  `node scripts/roadmap.ts all fetch` reads it now (`--dry-run` previews). A product's toolbar entry points:
  `node scripts/entry-points.ts <product> fetch`. Access: none (public sheet exports). Never edited by hand.
- A roadmap item that gets no table (tested by hand, filed by hand) is marked skipped so the Dashboard lists it apart
  and To do leaves it out: 「Skip」 on Agentic runs (this computer), or `node scripts/skip.ts <product> <platform>
  "<item title>" [--note "<why>"]` (`--off` undoes it; no arguments lists them). Stays yours: which items to skip.
- Say: "Refresh the roadmap.", "Skip <roadmap item> on <platform>: we test it by hand."

**Tables at a glance, and exports** (`scripts/status.ts`, `scripts/export.ts`)
- `node scripts/status.ts` lists every approved table and open draft; `node scripts/export.ts <product>/<feature>
  <platform>` writes the table's Excel and HTML views. The Dashboard shows the same per product and platform.
- Say: "What tables and drafts are there?", "Export the <feature> table to Excel."

**AT reference and AT results** (`scripts/at-reference.ts`, `scripts/regression.ts`)
- Bring: the folder of the team's AT repo on this computer (the agent never clones it without your word). It is read
  into `library/<product>/profile/at/<platform>/` (steps and locators only; no test data or credential), and a
  conversion then reads the slice for its feature.
- Marking a converted table as AT (「Confirm AT」 on the Dashboard, this computer only) and linking its Jenkins job
  stay yours; reading AT results needs the Jenkins / ReportPortal credentials.
- Say: "Read this AT repo into the reference for <product> <platform>.", "Which AT tests already cover <feature>?"

**Disk and what stays local** (`scripts/runs-storage.ts`)
- `node scripts/runs-storage.ts` measures the run folders; `logs` and `dedupe` are clean-ups that change no evidence
  and do nothing without `--apply`, which is left to you. Run screenshots, logs, original spec files and app builds
  are never committed; older runs' media are moved to the Trash when a newer run finishes (you empty it).
- Say: "How much disk do the runs use?"

**Before a commit or push, and keeping the skills** (`scripts/pr-check.ts`, `skill-lint.ts`, `page-lint.ts`, `sync-skills.ts`)
- "Commit" stays local; "commit and push" pushes right after. Before every push the agent runs `node
  scripts/pr-check.ts` (no ignored files, credentials, large files or hand-edited tables) and decides every changed
  file. After a script change: `npm run typecheck` and `npm test`.
- Skills are edited under `.claude/skills/` only and copied to `.codex/skills/` with `node scripts/sync-skills.ts`.
  `node scripts/skill-lint.ts` keeps them product-neutral and keeps one platform's detail in that platform's file;
  `node scripts/page-lint.ts` holds pages to the shared components.
- Provenance: `scripts/skill-provenance.json` catalogues unchanged historical receipts/examples/source snapshots by canonical-text SHA-256. It is not an allowlist for current rules: never put an active procedure or entrypoint there. Missing/changed artifacts fail validation and new files are linted normally; active product rules belong in profiles. Baselines may only decrease.
- Say: "Commit and push."

**Setting up this computer** (`scripts/capabilities.ts`, README › Setup)
- `node scripts/capabilities.ts` says, per capability, Ready or what is missing and the fix (Node, npm packages,
  Python, the eCL token, the Figma and Atlassian servers, each phone's tools, AT credentials).
  Sign-ins and tokens are yours to do; the agent walks you through each and never prints a token.
- Say: "Is this computer ready for Android runs?"

## Where things are

| You are looking for | It is in |
|---|---|
| A feature's approved table, drafts, runs, eBug batches, fixtures | `library/<product>/<feature>/<platform>/` (`cases.csv`, `drafts/`, `runs/`, `ebugs/`, `fixtures.md`) |
| A feature's spec files and what was read from them | `library/<product>/<feature>/specs/<date>/` |
| Every request made about a feature | `library/<product>/<feature>/requests.md` |
| Knowledge | `library/knowledge/`, `library/<product>/knowledge/`, `library/<product>/<feature>/knowledge/` |
| Rules | `AGENTS.md`, `preferences/`, `library/<product>/profile/` |
| A product's app ids, eCL names, languages, AT suites | `library/<product>/product.json` |
| AT conversions | `at/<platform>/<feature>/` |
| How a page must look and behave | `scripts/PAGES.md` |
| The skills | `.claude/skills/<skill>/` (`SKILL.md`, `references/`, `HISTORY.md`) |
| This computer's settings and tokens (never in the repo) | `~/.spec-agent-v2/`, `~/.ecl_token` |
| Setup, every script and the folder layout | `README.md` |

## Rules this skill keeps

- Reading only: `capabilities.ts` checks presence, never values; nothing is installed, signed in on or changed
  without the person asking.
- When a capability is missing something, give the fix from the script (or README › Setup) and let the person choose
  whether to set it up now.
- Keep the menu and cards in step with the repo, not only the skills (user, 2026-12-08): when a skill, a script a
  person would ask for, a page or a place where things are kept is added or changes, update this file, the `CAPS`
  list in `scripts/capabilities.ts` and README (*What to ask for*, *Skills*, *Scripts*, *Repository layout*).
