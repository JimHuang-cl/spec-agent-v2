# Spec Agent v2 eBug rules — shared by ebug-draft-generator and ebug-tr-filer

Both eBug skills read this file before drafting or filing. Rule numbers are cited elsewhere (`preferences/ebugs.md`, AGENTS.md: "rule 5 of the eBug overlays"); keep them stable.

## Reviewer rules (user, 2026-10-21, from the eBug reviewers) — every entry, every batch

1. **One action per Repro step.** Each numbered step is one tap, one typed entry, one swipe or one wait. No `>` /
   `›` chains: 「Mine > Credits > Details」 is three steps (Tap Mine · Tap Credits · Tap Details), and "Tap Filter,
   select Male and Indigenous, apply" is four. `check_ebug_format.py` fails a step that contains `>` or `›`.
2. **A Spec Link on every entry**, to the spec used as the reference: the Figma URL with `node-id` — the frame or
   flow-arrow node that `requirements.md` gives for the requirement when it has one, otherwise the file URL from
   `library/<product>/<feature>/specs/<date>/spec-set.json` (`figma`) with the board title from `extracted/boards.json` /
   `board-notes.md`. Only when no URL exists: the PDF name + board ID. Entries resting on a QA rule (rule 7 text,
   rule 8 checks) cite the board that shows the screen or string they are about. The format check fails an entry
   with no `Spec Link:` line, `Spec Link: none`, or a link with neither a URL nor a PDF name.
   The URL goes alone on the line under its label (`Spec Link: <source>, <board> board (<what>) -`, then the URL;
   user, 2026-11-11); the check fails a URL on the Spec Link line itself.
3. **Attachments on every entry:** at least one image (red-boxed frame) per bug, cited inline as `{<ver>_<slug>.jpg}`;
   plus the relevant log excerpt (`<ver>_<slug>_log.txt`) when the finding has a log cause. **Every failure-related
   entry carries its log (user, 2026-10-27):** a failed generation, turn, upload or retry, an error card or dialog,
   a charge or a missing refund, a step that ends with nothing — attach the excerpt of that failure's time window
   (the failing tool line, `status=…` / `error=…`, the `authorized, credit=N` and refund lines) even when the screen
   already shows the error, cite it inline under Result, and show it on the review page card (a 「Log」 section with
   the excerpt text) so the reviewer sees it before deciding (a 10/27 batch attached a log the page then hid). Scan
   each excerpt for tokens, `Bearer`/`authorization` lines and signed URL queries before staging it. Layout and
   content findings need no log. **No video unless the user explicitly asks for one** for that batch or entry (then
   pass `--videos-requested` to the format check); keep recordings in the run folder. The format check fails an
   entry with no image reference and any video attachment without that flag.
4. **Filing account memory.** Review pages prefill Creator, TRCode, source tag and method from the newest
   `filed_bugcodes.json` under the feature's `ebugs/` folders (`meta.creator`, `meta.tr`, the tag of the filed Short
   Descriptions, `meta.method`) — `node scripts/ebug-defaults.ts <feature> <platform>` prints them (`--json` for
   generators) — shown as 「from <batch> — confirm」, never blank. In a user's decisions, "Same build" / "Same TR"
   means that previous batch's TR when the build matches: read the TR header (`ecl_query.py tr <TR>`) and confirm it
   still names the build the findings were verified on before filing; if not, stop and ask.
   **The Creator is also the table's owner (user, 2026-12-16):** the Dashboard's To do names who owns a table from
   the `creator` of each ticket in its `filed_bugcodes.json`, so `export-filing` must run for every batch, with the
   Creator as read back. A login the team calls by another name than its first part gets a line in
   `library/people.json` › `names` (`node scripts/summary.ts <product> <platform> owner <feature>` shows the result).
5. **No `[UX]` on spec agent v2 findings (RD, 2026-10-21 — in force until the user reverts it).** The spec agent v2 tests
   against the spec, so every finding is `[AIAgent]` (Functional) or `[AIAgent][UI]`, owner RD (text: RD when the spec states it and the app differs, PM when the spec's own text must change; a translation problem, i.e. the wording of a translated string, is PC-Doc, never PM (user, 2026-11-26); user, 2026-11-11, `ebug-draft-generator/references/owner.md` › Owner) —
   interaction and flow problems included; RD forwards one to PM when it wants a ruling. A plainly visible defect whose
   exact expected wording is only a proposal or open question is filed. A clarification alone goes to Knowledge Center
   as a `[PM]` question (2026-12-22, spec-agent-v2 `pm-questions.md`), with no eBug. **A problem filed only to PM for a
   decision that is a user-experience problem (how a flow feels or behaves, not wrong text or a broken function) is
   `[AIAgent][UX]`, BugBelong PM (user, 2026-11-11)**; its Expect Result proposes a solution (`Proposal: … (PM to
   confirm).`, user 2026-11-27), never only 「PM to decide whether …」: the drafts propose Type UX for it, and the reviewer's Type UX on
   the review page adds the tag. `check_ebug_format.py` fails `[AIAgent][UX]` owned by anyone but PM. This supersedes
   the 2026-10-20 rule "a UX problem goes to PM (BugBelong PM)" for RD-owned findings.
   **To revert** (back to `[AIAgent][UX]` with BugBelong PM): delete this rule 5 from this file (`.claude` and
   `.codex` copies), restore the 2026-10-20 wording of *eBug owner and type* in `preferences/ebugs.md` (kept in
   `AGENTS-HISTORY.md` under "Revert"), drop the UX line in the spec agent v2 skill's *eBug drafts and review page* step 1, and run
   `check_ebug_format.py --allow-agent-ux` and `ALLOW_AGENT_UX=1 verify_ebug_drafts.py`.
6. **No comments on existing tickets (user, 2026-10-21, until the user lifts it; a QR's own evidence files may be
   added to the bugs in that QR, `qa-report/references/evidence.md`).** Never post a comment on, reopen
   or reject the fix of an existing eBug — not for rechecks, not for "still reproduces", not for fixed tickets. Only
   new tickets the user decided to file are created. Reading comments is fine; `ecl_if3.py comment` (the add-comment
   API) refuses unless `ALLOW_ECL_COMMENT=1`, which only the user lifting this rule allows.
7. **Dedupe per OS (user, 2026-10-28).** iOS and Android bugs are deduped separately: search only the tested OS's
   product (`product.json` › `<platform>.ecl_product`). A ticket on the other OS never makes a finding a
   duplicate: the finding is a new entry for this OS (the other OS's BugCode may go in its Note). A finding that
   matches an existing ticket on the same OS's TRs is **not listed** — no card on the review page, no Rechecks
   section, no on-hold entry; it is kept only in the batch's `dedupe.txt` for traceability, one line per ticket:
   `<code>⇥<what the ticket covers>⇥<case IDs>` (tab-separated; the Results page links the rows from it). Exception: a same-OS ticket that is **closed** while the bug is back does not hide the finding; it
   stays a new card that names the closed ticket as related; so does any closed ticket from before the feature's newest
   update whose behaviour fails again, ruling or not (user, 2026-12-02). A cancelled, declined or closed match is judged by why
   it ended, from its comments, which `dedupe` prints (user, 2026-11-27; `references/dedupe.md` › *Ended tickets:
   read why*). The search covers the whole pool and every open
   ticket on the build's version is read against every entry (2026-11-19: a batch missed two open
   tickets on a 90-of-182 search; `references/dedupe.md` › *Whole pool*).
8. **MUI bugs (user, 2026-11-24).** Findings of a table's MUI section (spec-agent-v2 `references/mui.md` §4) carry
   `[AIAgent][MUI] <Feature>: …` when a translation is missing in every implemented language, else one tag per
   language, `[AIAgent][JPN][DEU] <Feature>: …`: missing translations of the same languages are one bug, truncation
   is one bug per language. No `[UI]` beside them; Class UI in the drafts. The language tags come from the
   translation sheet, else from the user, asked before the run, and live in `library/<product>/<feature>/mui.json`.
   Each entry has a `MUI: <translation|truncation> — <tags|all>` Note line and the sheet as Spec Link;
   `check_ebug_format.py --mui <mui.json>` enforces it. Owner: a missing, wrong or doubtful translation is BugBelong
   `PC-Doc`, never PM (user, 2026-11-26); truncation and layout stay RD.
