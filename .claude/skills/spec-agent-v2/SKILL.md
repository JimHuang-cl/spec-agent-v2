---
name: spec-agent-v2
description: Turn a CyberLink product feature spec (PowerDirector, PhotoDirector and others; PM / Design / MX files) into a plain test-case table (Action + Expected Result per row, one table per platform), get it reviewed on an HTML review page, and keep the approved table as the feature's "correct answer". Use when the user gives spec files and asks for test cases, a test table or a checklist for a feature; asks to review, update or reuse a feature's approved cases; gives an updated spec for a feature that already has a table; or asks to compare test runs, agents or optimizations for management. Formerly named spec-casebook: also use when the user says "casebook", "the casebook" or "spec-casebook". Do not use for exploration testing or eBug filing.
---

# Spec agent v2

**Before starting (2026-12-08).** Team preferences, at the repo root, read the one(s) for the work at hand first:
`preferences/analysis.md` (specs, tables, drafts, MUI), `preferences/runs.md` (any run on a phone),
`preferences/ebugs.md` (eBug steps), `preferences/figma.md` (Figma reads), `preferences/pages.md` (any page).
Knowledge: every analysis reads its brief, every run segment gets its part of it in the segment's own brief, and both
park what they learn (*Domain knowledge* below, `references/analysis.md` › Standing inputs 6, `references/run.md` ›
*Knowledge during a run*).

For a slide or DOCX spec grill or clarification report, follow `references/pm-handoff.md` for the default interactive HTML delivery. A question-only request ends at that delivery.

Produces one reviewed test-case table per **feature × platform** (`ios`, `android`, `pc`, `mac`) from the feature's spec files.
Everything for a feature lives in `library/<product>/<feature>/`; `library/<product>/product.json` holds the
product's app ids and eBug product names:

```
library/<product>/<feature>/
  README.md            generated index (spec sets, platform tables, versions)
  specs/<date>/        one folder per spec set received: original files (git-ignored), spec-set.json,
                       extracted/ (text and notes pulled from the spec; renders in extracted/regions/ are local)
  ios/ | android/      cases.csv (approved table, source of truth), cases.xlsx / cases.html (generated views),
                       requirements.md, manifest.json, history/, drafts/<id>/,
                       runs/<date>/ (evidence from running the table), ebugs/<date>/ (eBug drafts and filing)
```

**Product profile.** This skill and its references are product-neutral. What one product's team does differently is
in `library/<product>/`: `product.json` (app ids, eCL names, ticket prefixes, QR template, MUI languages) and
`profile/` (`preferences.md`: its standing rules; `<skill>.md`: its rules for one skill). Before any work on a
feature run `node scripts/profile.ts <product>/<feature> spec-agent-v2` and follow what it prints; where it differs
from this skill, the profile wins. A rule that holds for one product only is written there, never here
(`node scripts/skill-lint.ts` fails a skill file that gains a product, feature or ticket name).

Domain knowledge (facts about the app no spec states) lives in `knowledge/` folders at three scopes, CyberLink
(`library/knowledge/`), product (`library/<product>/knowledge/`) and feature (`library/<product>/<feature>/knowledge/`),
read merged by `node scripts/knowledge.ts`. Whenever someone gives some (a note, "remember that…", a colleague's
notes), hand it to the **domain-knowledge** skill; during a run only park it (`references/run.md`, *Knowledge during a
run*).

Spec files are copied in by the scripts (`add-spec.ts`, `new-draft.ts`); never store them anywhere else. Put any
other per-feature material the user asks to keep (exports, notes) under `library/<product>/<feature>/`, never at the repo root.

All commands run from the repo root. Scripts are TypeScript run directly by Node ≥ 22.18
(`node scripts/<name>.ts`); run `npm install` once if `node_modules/` is missing.

## Independence

This tool stands alone. Do not read from, write to or depend on the exploration-test folder, the spec agent v1
repo or any other QA tool. A later request may ask to turn exploration findings into new cases; treat that as
a normal draft (new rows, `Change` = `new`, the finding named in `Notes`) and send it through review like any
other change. Never push anything the other way. Requests the user made elsewhere (for example to the spec agent v1)
reach the spec agent v2 only as entries in the feature's `requests.md`; the one-time import of 2026-10-21 is recorded
there. Domain knowledge from those tools reaches it the same way, as a one-time import into `knowledge/sources/`
(the exploration knowledge bases on 2026-11-03, user-approved; domain-knowledge skill). Everything a table, a run or a filing needs is in this repo. The spec agent v1 comparison (`references/analysis.md`) reads a
snapshot of the spec agent v1's cases committed here (`library/<product>/<feature>/spec-agent-v1/<platform>.json`); a clone of the
spec agent v1 repo, when one is on the machine, only refreshes that snapshot (git only, never its working tree).

## What this repo is for (user, 2026-10-27)

Two things, in this order: a **complete, thorough analysis** of the spec files (`references/reading-the-spec.md`, the coverage passes
and the standing inputs in `references/analysis.md` find every rule themselves), and an **on-device run that does not drain tokens** (segments,
recipes, `scrollto` / `waitfor`, parked fixtures, no re-reading in a context that already ran a section).

**Keep refining the analysis itself (user, 2026-10-27).** A better, more complete table comes from improving
how the spec is read and analyzed, never from comparing with another tool's cases and covering what it covers. When
something shows the analysis missed a rule (a run finding no row caught, a reviewer's edit or added case on the
review page, an RD rejection, a bug found outside the table, a question that turned out to be stated in the spec),
find where in the spec it was stated and why the reading or a pass skipped it, then fix that step or pass here so
every future spec gets it, not only the one table. Record each such fix in the step it changes (dated, the rule
only) and the case that showed it in `HISTORY.md` (this skill's folder), where product, feature and ticket names
belong. No comparison runs during an analysis or before a proposal.

## Workflow

**Comparing completed runs?** For a run comparison report, use `references/run-comparison.md` and
`preferences/pages.md` directly. Use existing evidence. A comparison request alone starts no new run.

**PM clarifications (2026-12-22).** During analysis and every update, route unresolved product decisions to
Knowledge Center before writing rows. Use `references/pm-questions.md` and mark them `[PM]` in Open questions.
Run `node scripts/kc-pm.ts <feature> <platform> --draft <id>` to review the offline queue. Do not generate a case,
run, failure or PM eBug solely for a clarification. Sending a question requires explicit approval for that question.

### 0. Identify the feature, platform and spec files

**Started with no arguments (user, 2026-10-29).** Ask which feature to work on (offer the features
`node scripts/status.ts` lists, plus "a new feature"), then which platform when the feature has both. Then:
1. **No spec files or Figma links yet** (a new feature, or no spec set with a `figma-frames.json` `files` entry):
   ask for the spec files (PM / Design / MX PDFs) or the Figma links before anything else (a Figma link alone is
   enough: it is read directly, never sent back for a PDF; `references/reading-the-spec.md`, *Figma-only spec*), and continue with
   step 1 once they arrive. The PDFs are enough to start (user, 2026-10-30): when there are no links, or this machine
   has no signed-in `figma-design` / `figma-pm`, ask once whether to sign in now or go **PDF-only**
   (`references/reading-the-spec.md`, *No Figma access*), and on PDF-only go on without Figma.
2. **Links already there:** check Figma for changes without asking, at the cost of one small call per Figma file
   (never a re-read of every group): `whoami` on `figma-design` and `figma-pm` (on a wrong or signed-out account,
   offer the sign-in of `references/reading-the-spec.md` step 10 or PDF-only, as in 1), then `node scripts/figma-check.ts <feature>`. It writes one check
   call per file (`extracted/figma-check/<role>.js`). Pass each as `code` to `use_figma` on the server it names, with
   the `description` it prints; `node scripts/figma-check.ts <feature> --save` copies the replies from the transcripts.
   Then run `node scripts/figma-check.ts <feature> --compare`.
   Also ask whether new PDF exports arrived since the newest spec set (a PDF cannot be checked from here).
   - `FIGMA: CHANGED`: `figma-check.ts <feature> --plan` (new boards as groups with `--add <group>=<id>[@name],…`, or
     `--ack` a board that is not spec), run the printed calls one at a time per server, `--save`, and repeat until
     *Nothing left to read* (`reading-the-spec.md` step 10, *Plan, call, save*). Then re-capture the
     listed screenshots (a board with something drawn over it is cut from its holder's shot to the printed box), then
     `inventory.ts --sync-arrows` and `figma-check.ts` again (it takes the new hashes from the re-read groups). A
     board also counts as changed when what is drawn over it changed or an arrow over it is missing from its read
     (user, 2026-11-04). Then `node scripts/figma-text.ts <feature>`: what each changed board now says against the
     spec notes, with the requirements that hold each new or gone line. Every line it lists goes into the update plan
     (requirement changed, row modified or retired); once the draft is approved run it with `--accept`. Then
     `node scripts/board-lint.ts <feature> <platform>` for the marks the redraw left stale (`reading-the-spec.md`
     step 10, *Board warnings*). Go on to step
     3 (changed spec → update plan, draft, `check.ts`) and step 4 (review).
   - `FIGMA: UNCHANGED` and no new PDFs: the approved table stands; skip to the run.
   - **A spec set with `extracted/figma-pending.json`** (analysed PDF-only) on a machine where both `whoami` are
     right: tell the user the Figma reads it owes and, on their yes, do them (*No Figma access* › *Catching up*)
     before the run; they may change the table, so a draft and review follow.
   After the review is saved (or with nothing changed), continue to the **on-device run** of the approved table:
   the next round in `phases.json` (rows a draft added or changed first), orchestrated segment by segment
   (`references/run.md`, "Keep going without asking"). Check the phone and `fixtures.md` first; a missing phone or fixture
   stops for the user.

**Started from a Jira ticket (user, 2026-12-04).** A ticket link (or several of one feature) is enough to start: read
it and take the PM and Design links it names, its text and its attachments as the spec set
(`references/reading-the-spec.md`, *Jira ticket as the spec*; `node scripts/jira-ticket.ts`). Do not ask for links
the ticket already holds; then go on as for Figma links (fingerprint, new table or update plan).

- Feature ID: `<product>/<feature>`, both kebab-case (product ids: the folders under `library/`; a new product also
  needs `library/<product>/product.json` and usually a `profile/`, README › Adding a product). Reuse an existing ID from
  `node scripts/status.ts` when the feature is already in the library.
- Platform: `ios`, `android` (the mobile apps), `pc` (Windows) or `mac` (macOS) (the desktop apps, 2026-12-02). Each
  platform has its own table, reviewed and approved separately. The platforms come in two pairs, iOS + Android and
  PC + Mac; "both" below means the pair the spec is for.
  **Each platform is its own feature (user, 2026-12-08).** The two tables of a pair are independent features that
  share a folder: each has its own spec state, rulings, Open questions and answers, request entries, runs and
  versions, and nothing given for one changes the other. A spec, update, Jira ticket, comment, ruling, question
  answer or run finding for one platform is applied to that platform's table only; never draft, check or re-open the
  other table for it, even when the source plainly reads true for both and even when the other table has an Open
  question it would answer. Which platform a source is for: the user's words, else the source itself (a Jira
  ticket's project key, which the product's profile maps to its platform; a TR's or eBug's OS; a spec marked for one
  OS); when neither tells, ask. When a source for one platform also looks relevant to the other, say so in one line
  and leave the other table alone unless the user asks for it there, as that platform's own request.
  **The one link: a new table from the other's rows.** When a platform's table is first created and the other
  platform of the pair already has a table, the new draft may start from that table's rows, adjusted for platform
  differences its own spec states; read every Precondition and Action against this platform's controls (its debug
  menu, log, tier switch, install path, system settings): a step naming a control the platform lacks is rewritten or
  parked, never copied (2026-10-27). After that first draft the two tables go their own ways.
  **When the user names no platform** for a new feature, make both tables of the pair (user, 2026-11-04), each its own
  workflow, the second starting from the first's rows as above; a mobile spec is the mobile pair, a desktop spec the
  desktop pair; ask only when the spec could be either. An update, ticket or ruling is never "both" by default: it is
  for the platform it came for.
- Spec files: every file the user supplied for this feature (PDF, images, exported Figma pages, text).
  Ask for missing ones only if the user said there are more.
- **MUI test (user, 2026-11-24).** When the feature has no `library/<product>/<feature>/mui.json`, it takes the
  product's language list (`product.json` › `mui`; the product profile says whether there is a translation sheet).
  With no product list, ask with the questions above which languages are implemented, whether there is a translation
  sheet (ask for it), and take each language's eBug tag from the sheet, else ask before the run. The table then ends with an `MUI` section, its own run phase
  (Android: translations read from the APK, then a truncation walk per language; iOS: one walk per language), and MUI bugs carry `[MUI]` or language
  tags (`references/mui.md`). "English only" records an empty list and is not asked again.

### 1. Fingerprint the spec

```
node scripts/fingerprint.ts <feature> <platform> <spec files...>
```

| Status | Meaning | Next |
|---|---|---|
| `NEW` | No approved table | Step 2 (new table) |
| `SAME` | Same spec files as the approved version (SHA-256 of the file set) | Tell the user the approved version, date and case count, and **ask whether to use it as is**. If yes, give them `cases.xlsx` / `cases.html` / `cases.csv` and stop. If they want changes, open it for review (step 4, no `--draft`). |
| `CHANGED` | Different spec set | Step 3 (update plan) |

### 2. New table

1. `node scripts/new-draft.ts <feature> <platform> --title "<Feature name>" <spec files...>` → copies the spec set to
   `library/<product>/<feature>/specs/<date>/` (or reuses an identical set) and prints the draft folder. Its output
   has `roadmap` when it linked the table to the roadmap; without it, write the `release.json` entry now (step 4,
   *Roadmap link*).
2. Read every spec file completely, following `references/reading-the-spec.md`, then run the **Coverage passes** and
   apply the **Standing inputs** (`references/analysis.md`). Write `requirements.md` in the draft folder (`references/formats.md`), trace every
   annotation against it (`reading-the-spec.md` step 9).
3. Run the **Value check**, then write `draft.csv` in the draft folder (`references/formats.md`), every row `Change` = `new`.
   List what the value check left out in `update-plan.md` under "Not added" (a new table has no other plan sections).
4. `node scripts/check.ts <feature> <platform> --draft <id>`; fix every error.
5. Step 4 (review).

When a draft's rows are built by a script (many rule-derived rows), keep the script in the draft folder in
TypeScript (`build-draft.ts`) so the draft can be rebuilt.

### 3. Changed spec → update plan

1. `node scripts/new-draft.ts ...` as above (it records which approved version the draft updates).
2. Read the new spec files completely, run the **Coverage passes** and apply the **Standing inputs** (the request
   ledger, tickets and build notes change between updates even when the spec does not), and
   write the new `requirements.md`, then trace every annotation against it (`reading-the-spec.md` step 9; traces of
   unchanged blocks carry over, so only new or changed blocks need a decision). **Keep the ID of every requirement that still exists** (same meaning, even if reworded); give
   new requirements new IDs after the highest existing one; never reuse a removed ID. A new draft on the same spec
   set (e.g. after new requests or a new build) follows this step too: `new-draft.ts` reuses the spec folder.
3. Compare with the approved `library/<product>/<feature>/<platform>/requirements.md` and write `update-plan.md` in the
   draft folder (`references/formats.md`).
4. Run the **Value check**, then write `draft.csv`: every approved row, marked `unchanged`, `modified` (row text
   updated to the new spec) or `removed` (kept in the draft so the reviewer can confirm the removal), plus `new` rows. Every non-`unchanged`
   row gets a one-line `Change Reason` naming the requirement change. Keep existing case IDs; new cases continue
   the numbering; never renumber. **Placement and old rows (user, 2026-10-22):** put a new row right after
   the row it extends, or where its journey step falls in its Section, not at the Section's end (the review page and
   the exports keep file order, so IDs may run out of sequence); move rows an earlier draft appended to where they
   belong. When a new rule is checked on the same screen with the same setup as an old row, modify that row
   (`modified`, reason) instead of adding one. Both are fine between rows that already ran; a changed row is re-run
   in the next round. After every analysis, check whether the order of rows and of the run should change.
   **Removed or reversed rules (2026-11-23).** When a requirement is removed or its
   meaning reversed, search every row's Precondition, Action and Expected Result for its wording (the on-screen
   string, its key phrase), not only the rows whose Spec Ref cites it: a row that cites another requirement can
   still expect the removed behaviour.
5. Show the user the plan summary in chat (counts, the notable changes and open questions) and ask them to
   go ahead with the review. Then `check.ts` and step 4.

### 4. Human review

```
node scripts/review.ts <feature> <platform> --draft <id>     # a draft
node scripts/review.ts <feature> <platform>                  # edit the approved table directly
```

Run it in the background (it is a local server on 127.0.0.1, port 4387 or the next free one), give the user the
printed URL, and tell them what to do. When the user wants the pages shared or together, run
`node scripts/pages.ts <feature> <platform> [--draft <id>] [--lan]` instead (it prints the table's address; when a pages server
already runs it prints that one's and exits, and `/` lists every table): five tabs on one address, **Cases** (this review
page, `…/cases/`), **Progress** (the run plan, `…/progress/`), **Results** and **Coverage** (user, 2026-10-28), and **Design**
(the design check, figma skill), with one
shared tab bar holding the only English / 中文 switch; each row's **Coverage →** opens the coverage page on that case
(its requirements, their spec boards and the controls it presses), **Results →** its run records with the screenshots
and the pass / fail / block reason, and Save works only on this computer:

- Each row: edit any text inline, change Priority, **Keep** or **Delete**. Rows marked `removed` default to Delete.
  `+ Add case` opens a free-text box under that section's header (user, 2026-10-28), not a blank row: the reviewer
  describes the case in their own words. Modified rows show the previous text struck through.
- **Copy decisions** copies a short change list to paste into the chat; **Copy final CSV** copies the whole table.
- **中文 (user, 2026-10-30).** The page's English / 中文 switch (the tab bar's under `pages.ts`) shows the page in
  Traditional Chinese (Taiwan wording). When the draft has a Chinese reading copy `draft.zh-Hant.csv` (same columns,
  Chinese headers), each row shows it above its English fields; rows stay English and only the English is edited and
  saved. Save copies the file (and its row fingerprints) to `cases.zh-Hant.csv`. Every table gets one (user,
  2026-11-11), also shown on Results, Progress and Coverage: build and update it with `scripts/zh-copy.ts`
  (`export` → translate the batches → `merge`) after a draft is built or changed and after a Save changed rows; only
  new and changed rows are translated, and a stale row shows its English. The translation must read as natural
  Chinese, never word by word: `references/zh-copy.md`.
  The Open questions get one too (user, 2026-11-10): `questions.zh-Hant.json` beside the draft's
  `requirements.md` (`{ "Q-1": "<question>。假設：<assumption>" }`, Taiwan wording), shown above each English question
  in 中文 mode and copied to the table on Save. Update it whenever the Open questions change.
- **Save as approved table** writes `cases.csv`, archives the previous version to `history/v<N>.csv`
  (+ its requirements), updates `manifest.json`, and regenerates `cases.xlsx` / `cases.html`. Saving again from
  the same draft overwrites that same version.
  **Roadmap link (user, 2026-12-09; written by the scripts 2026-12-22).** `new-draft.ts` and every Save write that
  platform's entry in the feature's `release.json` themselves when it has none and the roadmap surely has its items
  (the version and the item titles as that platform's roadmap gives them, never the other platform's). When they
  could not, `check.ts` warns on the draft: write the entry by hand before handing the draft over for review, not
  after the Save. Every Save, and every run on a TR for a new version, ends with `node scripts/roadmap.ts <product>
  links` showing no ERROR for it, so the Dashboard lists the table under the version its build is for.

After the user says they saved, read `manifest.json` and `cases.csv` to confirm the version and case count, and
report them. If the user pastes copied decisions instead of saving, apply them to the draft's rows, write the
result with the same columns, and re-open the review (or save on their explicit request by editing `cases.csv`
and re-running `node scripts/export.ts`). Once the user has said they saved, and the save is confirmed, stop the servers started for that table without asking
(user, 2026-11-06); until then leave them running unless the user asks. A `pages.ts` server the user started, or one
serving other tables (`/__hub` lists what runs), stays: its idle pages stop by themselves. Saved open notes that reopen the review (below)
keep them running.

**New-case notes (user, 2026-10-28).** Save appends the notes to `library/<product>/<feature>/<platform>/new-case-notes.json`
(`status: "open"`, the version saved with them); Copy decisions ends with a `NEW CASE NOTES` block. Whenever either
arrives, go over every open note before anything else: split it into the cases it describes, read each against the
spec and `requirements.md` as an analysis would (which requirement it observes, or a new one when the spec states it;
a note with no spec basis becomes a row only if the reviewer asks for it, with Notes 「Reviewer request」 and a
`requests.md` entry), and decide its section from what it tests, not from where it was typed. Write the rows in the
draft format (Precondition, Action, Expected Result, Priority, Spec Ref, Notes, `Change: new`, `Change Reason`
naming the note ID), placed right after the row they extend; an existing row that already covers a note is
modified instead, or the note is answered with that row's ID. If the notes came with a Save, start a new draft whose
`draft.csv`, `requirements.md` and `spec.json` copy the version just saved, add the rows there, run `check.ts`, and open the review again on it; if they
came as pasted text, add them to the open draft. Then set each note's `status` to `done` with the rows (or the
answer) in `new-case-notes.json`, and tell the user which rows each note became.

**Question answers (user, 2026-11-04).** The Cases page lists the Open questions of the draft's `requirements.md` (else
the approved table's) in a collapsed panel above the table, **Questions for the team**: each question in plain words,
the assumption its rows use, its rows and an answer box; each row a question touches shows a small `Q-n ?` marker that
opens it (no separate tab: the user wants the pages few and easy to read). **Save answers** works apart from the table
Save and writes `library/<product>/<feature>/question-answers.json` (platform-scoped PM keys such as `<platform>:Q-4`,
legacy Q-id keys, original text and `status: "open"`). For `[PM]` use `references/pm-questions.md`. For device questions describe what is unclear,
where the sources differ and what the rows assume, ending `Assumption: …` and the R- and TC- ids (the panel shows
the ids as row links). Whenever the user says answers are in, and before any other work on the feature, run
`node scripts/questions.ts <feature> <platform> [--draft <id>]` and settle every open answer as the source it is: an
answer from PM, Design or RD that the spec lacks is a ruling, so record it in `requests.md` (next REQ ID, From = the
name given), then change the requirement and its rows in the open draft (a new draft from the approved version when
there is none, as for new-case notes), move the question out of Open questions with the answer and REQ cited, run
`check.ts` on that platform, and set the answer's `status` to `done` with a one-line `resolution` naming the rows and
requirements changed. An answer that raises a new question stays `open` and gets a reply in chat. Tell the user which
rows each answer changed.

### 5. Later questions about a feature

Answer from `library/<product>/<feature>/<platform>/cases.csv` (and `requirements.md`) directly; for large tables read the
CSV rather than asking the user to open the page. Never edit an approved `cases.csv` without the user's request.

## References — read the one the task needs

| File | Read it for |
|---|---|
| `references/reading-the-spec.md` | Steps 2–3: rendering, OCR, board notes, arrows, Figma frames, annotation trace (reading steps 1–9), *Figma-only spec*, *No Figma access* |
| `references/figma-inventory.md` | Reading step 10 (cited as 「`reading-the-spec.md` step 10」): the Figma inventory of screens, controls and arrows, accounts and quota, *Plan, call, save*, board screenshots, *Board warnings* |
| `references/analysis.md` | Steps 2–3: coverage passes 1–8 (with pointers for 9–12), standing inputs, value check, coverage and verdict rules |
| `references/pm-questions.md` | Route PM decisions, preview locally, submit a confirmed question and reconcile an answer |
| `references/analysis-variants.md` | Coverage passes 9, 10 and 10b (cited as 「`analysis.md` pass 9 / 10 / 10b」): hidden clauses, variants, appearances, combinations, control states |
| `references/analysis-controls.md` | Coverage passes 11 and 12 (cited as 「`analysis.md` pass 11 / 12」): every control traced and pressed, every entry point |
| `references/spec-agent-v1-comparison.md` | The spec agent v1 comparison, only when the user asks for it |
| `references/run-comparison.md` | Management comparison of completed runs, agents or process changes |
| `references/formats.md` | Writing `requirements.md`, `draft.csv` / `cases.csv`, `update-plan.md` |
| `references/run.md` | Any on-device run segment, phase wrap-up or run plan (iPhone and shared run rules) |
| `references/run-android.md` | Android runs, together with `run.md` |
| (none yet) | PC and Mac runs: a desktop table is drafted, reviewed and approved like any other, but this repo has no desktop driver or run reference yet; ask the user before running one |
| `references/ebugs.md` | Turning run failures into eBug drafts, the review page and filing |
| `references/mui.md` | The MUI test: languages, translation sheet and tags, MUI rows, running them, MUI eBug tags |
| `references/page-checks.md` | The formatting check every HTML page or artifact gets before hand-over |
| the `whats-next` skill | Refreshing the Dashboard's 「To do」 summary: at the end of every test on a device (a run, a recheck, an MUI run, a design check, a verification), and after a Save, filed eBugs, a QR or an AT conversion |
| the `crash-rate` skill | The Dashboard's 「Crashes & known bugs」 tab: crash rates read from iDelphiva and saved, the product's open eBugs read from eCL |
| `references/zh-copy.md` | The Traditional Chinese reading copy of a table and its Open questions |
| `HISTORY.md` | Why a rule exists: the run, ticket or request that showed it. Not needed to do the work |

Paths are relative to this skill's folder (`.claude/skills/spec-agent-v2/`, Codex: `.codex/skills/spec-agent-v2/`).
A segment subagent reads only its brief (`node scripts/segment-brief.ts <run dir>`, `run.md` › *What a segment
does*): the parts of `run.md`, its platform's file (`run-ios.md` or `run-android.md`, never both), the product
profile and the knowledge its rows need, cut from those files; not this file and not the analysis references. An analysis reads `reading-the-spec.md`, `figma-inventory.md`, `analysis.md` and its two
pass files in that order; each opens with a contents list.

## Running cases and filing eBugs

This repo carries its own `ebug-draft-generator` and `ebug-tr-filer` skills (shared rules:
`ebug-tr-filer/references/spec-agent-v2-overlay.md`). When the user runs the approved table on a build and reports or asks to file failures, use them with
`references/ebugs.md`. Keep run evidence in `library/<product>/<feature>/<platform>/runs/<date>/` and filing material in
`library/<product>/<feature>/<platform>/ebugs/<date>/`. A failure that shows the table itself is wrong (spec changed, case
mis-written) is a table change: open a draft and send it through review instead of filing it.

## Checks before handing over

- `node scripts/check.ts` passes with no errors (warnings explained to the user).
- Every testable requirement has a case; every case has a Spec Ref.
- The table is on the roadmap: `node scripts/roadmap.ts <product> links` shows no ERROR for it, **before** the review
  page is handed over (the user may Save with no agent turn after it), and the Dashboard lists it under that version.
  When the repo names a hub, `node scripts/hub.ts push <product>/<feature> --light` sends a link written by hand.
- For updates: no approved row silently disappears — removals are rows marked `removed`.
- Every Design arrow in `arrows.json` has a requirement; every open table entry of `requests.md` is cited; the
  job-state grid has no empty cell (all three enforced by `check.ts`).
- What the value check left out is listed in `update-plan.md` → "Not added".
- Every annotation block is traced; the Hidden clauses and Variants grids cover every requirement that needs them
  (`check.ts`).
- When the spec set has `inventory.json`: every control group is pressed by a row or marked n/a, every input has a
  dismissing row (`control-trace.json`, `check.ts`).
