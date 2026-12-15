# Team preferences: Analysis and tables

Read before reading a spec, writing or changing a table or its drafts, MUI rows, and taking in domain knowledge. Part of the team's standing rules (`AGENTS.md` › *Team preferences* is the index and holds
the rules for every session). Each rule is one line: what to do, and where the full rule is; **read the file a line
names before doing the work it covers.** Who asked and why: `AGENTS-HISTORY.md` (same title). Used by: `spec-agent-v2` (analysis references, `mui.md`), `domain-knowledge`.
Add a new rule here dated, in one line, and put the full rule in the skill or reference file that applies it.

Pointers: *overlay* = `ebug-tr-filer/references/spec-agent-v2-overlay.md`; `conformance*.md` and `source.md` are under
`figma/references/`, `verify.md` and `evidence.md` under `qa-report/references/`, `owner.md` and `entry.md` under
`ebug-draft-generator/references/`; other files are under `spec-agent-v2/`.

- **What the repo is for (2026-10-27, REQ-036 / REQ-037).** A thorough spec analysis, then a run that does not drain
  tokens. Missed rules are fixed in the reading step or pass that skipped them, never by copying another tool's
  cases; the spec agent v1 comparison is a report on request only (`SKILL.md`, `analysis.md`).
- **Design vs PM (2026-10-21/22, REQ-029; Design first 2026-11-13).** PM-only features become rows now (「PM-only: no
  Design frame yet」). In a disagreement the Design has priority unless the PM item is newer (a [建議] proposal
  counts) or was created from a bug; when dates can't tell, check the device and decide with the user (`analysis.md`
  pass 7).
- **The analysis finds spec rules itself (2026-10-22, REQ-030 / REQ-032).** Dated Figma frames newer than the PDF are
  read, every annotation block and linked page is traced, hidden clauses get an observing row, each variant its own
  row (`reading-the-spec.md` steps 8–9, `analysis.md` passes 9–10).
- **Every copy on a Figma page, every appearance (2026-11-27).** Every copy of a screen on a page is read (dark /
  light, landscape, update copies); each appearance is a variant row that sets it in its Precondition, and the
  Expected Result names the look the Design draws (`reading-the-spec.md` step 8, `analysis.md` pass 10; KP-036).
- **Every combination (2026-11-10, REQ-008).** Settings chosen together get a row per combination (the full cross
  product), each priced and checked; `### Combinations` grid (`analysis.md` pass 10).
- **Every control pressed, every arrow walked (2026-10-28, REQ-038 / REQ-052).** Every tappable element the Design, PM
  and MX files draw is inventoried, traced to a row and pressed in runs; superseded versions are Excluded on the
  coverage page (`reading-the-spec.md` step 10, `analysis.md` pass 11, `run.md`).
- **Every entry point, every control once (2026-11-26).** The full table stays on the primary entry; every other entry
  gets a UI pass in its own Section (landing and the values read, every control once, the main action once, every
  exit); nothing is assumed the same from each entry. Toolbar entries: `node scripts/entry-points.ts pdr fetch`
  (`analysis.md` pass 12).
- **One-way state orders the run (2026-11-11).** A row that leaves a state the UI cannot undo runs after every row
  needing the old state; further consumers go last behind a reset, unless an earlier row already observed the
  outcome (`analysis.md` pass 9).
- **New rows go where they belong (2026-10-22, REQ-033).** Right after the row they extend; an old row is modified
  when the check is on the same screen (`SKILL.md` step 3).
- **Every Open question has a row (2026-11-25).** A question is written with a row that observes its point and names
  it, in the same draft (`analysis.md`).
- **No question left open by a completed run (2026-11-25).** At every phase wrap-up each Open question is determined
  (`<platform>/question-status.json`), filed as a PM eBug naming the Q-id, or marked not reached with the reason
  (`ebugs.md` step 1).
- **Controls with states (2026-11-11).** Controls with states get every state-changing event (`analysis.md` pass 10b).
- **A Figma link is the spec (2026-11-04).** A Figma link with no PDF is read directly; do not ask for a PDF export
  (`reading-the-spec.md`, *Figma-only spec*).
- **Jira tickets (2026-12-04).** A ticket link is a spec: read it on the repo's `atlassian` MCP server (v2, each
  user's own sign-in, README Setup 5b), read-only, and analyse from the PM and Design links its fields and text name,
  plus its text, attachments and comments (comments hold rulings, 2026-12-07) (`jira-ticket.ts`, `reading-the-spec.md` › *Jira ticket as the spec*).
- **Kanban links (2026-11-19).** In a Kanban item, `SPEC:` is the PM spec (`figma-pm`) and `Guideline:` the Design
  spec (`figma-design`).
- **One step per line (2026-11-03).** Two or more steps in a table cell: each on its own numbered line (`formats.md`).
- **One item per line in Precondition and Expected Result (2026-11-12).** No `;`-joined lines: preconditions numbered,
  expected checks unnumbered, one per line (`formats.md`).
- **Chinese copy of every table (2026-11-11).** `cases.zh-Hant.csv` in natural Taiwan Chinese, kept current row by row
  with `scripts/zh-copy.ts` after drafts and Saves; run results stay as recorded (`references/zh-copy.md`).
- **MUI test (2026-11-24).** Tables can end with an `MUI` section; at step 0 ask which languages are implemented and
  for the translation sheet. MUI is its own phase, run on request and never in a full run; Android translations come
  from the build's APK (`scripts/mui-strings.ts`), the phone walks each language for truncation. Tags: `[AIAgent][MUI]`
  when every language lacks the translation, else per-language tags; one bug for missing translations, one per
  language for truncation (`mui.md`, overlay rule 8).
- **MUI rows are numbered (2026-11-25).** Every multi-line cell of an MUI row is numbered, the Expected Result too
  (`mui.md` §2).
- **Domain knowledge (2026-11-03).** Facts no spec states go in `knowledge/` at the narrowest true scope (`KC-`
  CyberLink, `KP-` product, `KF-` feature); generated or second-hand ones are `observed`; originals stay local.
  During a run knowledge is only parked (`knowledge.ts … inbox add`) and processed by a fresh subagent at the phase
  wrap-up (`domain-knowledge` skill).

- **Slide / DOCX grill (2026-12-15).** After a spec question review, deliver the portable interactive PM HTML by default. Follow `.claude/skills/spec-agent-v2/references/pm-handoff.md` and `scripts/PAGES.md`.
