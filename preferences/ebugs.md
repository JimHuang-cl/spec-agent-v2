# Team preferences: eBugs

Read before drafting, reviewing, deduping or filing an eBug, and any eBug step of a run wrap-up. Part of the team's standing rules (`AGENTS.md` › *Team preferences* is the index and holds
the rules for every session). Each rule is one line: what to do, and where the full rule is; **read the file a line
names before doing the work it covers.** Who asked and why: `AGENTS-HISTORY.md` (same title). Used by: `ebug-draft-generator`, `ebug-tr-filer`, `spec-agent-v2/references/ebugs.md`.
Add a new rule here dated, in one line, and put the full rule in the skill or reference file that applies it.

Pointers: *overlay* = `ebug-tr-filer/references/spec-agent-v2-overlay.md`; `conformance*.md` and `source.md` are under
`figma/references/`, `verify.md` and `evidence.md` under `qa-report/references/`, `owner.md` and `entry.md` under
`ebug-draft-generator/references/`; other files are under `spec-agent-v2/`.

- **eBug descriptions (2026-10-21/27).** One action per Repro step; a Spec Link and an image on every entry; the log
  excerpt on every failure-related one; no video unless asked (`check_ebug_format.py`, overlay rules 1–3).
- **Filing account.** Review pages prefill Creator, TRCode, source tag and method from the newest filed batch
  (`node scripts/ebug-defaults.ts`; a feature's first batch: the product's newest, 2026-12-07); "Same build" / "Same TR" means that batch's TR once its header names the tested
  build (overlay rule 4).
- **eBugs go on the TR's own template (2026-11-27).** An API filing uses the eBug template whose name and product
  match the TR's (`ecl_query.py tr <TR>`), never 「AIFound eBugs pool」 by default; `--other-template "<reason>"` only
  for a pool the user named (`ebug-tr-filer/references/api-filing.md`).
- **Ended tickets: read why (2026-11-27).** A cancelled, declined or closed dedupe match is judged by why it ended
  (its eBug comments, `ecl_query.py dedupe`): wrongly filed → the refiled ticket; a ruling → dropped unless a newer
  spec contradicts it; fixed / not reproducible → a card only if it reproduces now; no reason → a card for the
  reviewer. **Closed and failed again (2026-12-02):** a closed ticket from before the feature's newest update never
  stands in for a failure today; the row is a new card naming it (`ebug-tr-filer/references/dedupe.md`).
- **Dedupe per OS (2026-10-28).** A ticket on the other OS never makes a finding a duplicate; a same-OS match is left
  off the drafts and review page (kept in `dedupe.txt`) unless it is closed and the bug is back: then a new card
  naming it (overlay, *Dedupe per OS*).
- **eBug owner and type (RD, 2026-10-21; revertible).** Spec Agent v2 findings are `[AIAgent]` Functional or `[UI]`, owner
  RD, never `[UX]`; a finding with no spec basis goes to PM for a decision; exploration (`[AIFound]`) keeps `[UX]`.
  The 2026-10-20 rule and how to restore it: `AGENTS-HISTORY.md` (same title, "Revert") and overlay rule 5.
- **Text bugs go to RD or PM (2026-11-11).** RD when the spec states the text and the app shows something else; PM
  when the spec's own text must change (wrong, unclear, sheets disagree, none states it) (`owner.md`, overlay rule 5).
- **Translation problems go to PC-Doc (2026-11-26).** Anything fixed by rewording a translated string is BugBelong
  PC-Doc, never PM; RD keeps truncation, mid-word breaks and layout (`owner.md`, overlay rules 5 and 8, `mui.md` §4).
- **Better translations are filed (2026-11-30).** A translation doubt with a confidently better wording, seen on a
  walked screen, is filed to PC-Doc without asking, one bug per language; a possible brand or short form, or one no
  walk showed, stays on the review page (`mui.md` §4).
- **Defects and PM clarifications (2026-12-22).** File plainly wrong behaviour even when wording is undecided. Route a clarification alone to Knowledge Center and cite existing answers (`ebugs.md` step 1, overlay rule 5).
- **PM decisions propose a solution (2026-11-27).** A PM-decision eBug's Expect Result proposes the behaviour
  (`Proposal: … (PM to confirm).`), never only 「PM to decide whether …」 (`entry.md` › *Expect Result*).
- **PM decisions on user experience are `[UX]` (2026-11-11).** Filed only to PM and about user experience →
  `[AIAgent][UX]`, BugBelong PM; text stays `[UI]`, broken behaviour Functional (overlay rule 5).
- **Spec Link URL on its own line (2026-11-11).** `Spec Link: <source>, <board> board (…) -`, then the URL alone on
  the next line (overlay rule 2).
- **TR box = the build's TR (2026-12-07).** The review page's TRCode box starts with the TR whose build the cards were
  run on (`review.json` › `tr`, else the drafts' Source line), never blank or an earlier batch's TR (`ebugs.md` step 4).
- **eBug review page by script (2026-11-19).** Built right after the drafts by `node scripts/ebug-review.ts <batch
  dir>` (optional `review.json`), never by a batch's own generator; handed over in the browser pane and as the file
  (`ebugs.md` step 4).
