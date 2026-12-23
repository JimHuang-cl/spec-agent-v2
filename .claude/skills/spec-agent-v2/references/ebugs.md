# eBug drafts and review page

Part of the spec-agent-v2 skill. The eBug skills carry the full rules (the shared rules in `ebug-tr-filer/references/spec-agent-v2-overlay.md` come first, then the
product's own: `node scripts/profile.ts <feature> ebug-draft-generator`); this is the spec agent v2 order of work.
Before drafting, read `node scripts/knowledge.ts <feature> <platform> --for ebug` once: the app's names for screens and
controls, and the `decision` entries (Won't Fix, NAB, PM rulings) that make a finding not a bug.

1. Write `ebugs/<date>/<YYYYMMDD>_eBug_drafts_<Feature>_<version>.md` with `ebug-draft-generator` rules: merge
   failed cases that share one defect, cite the case IDs on each entry's `Report step:` line, and map every
   failed case and observation in the reconciliation. A case carried forward as a known failure (results.csv ›
   `Carried`, `run.md` › *Known failures carried forward*) was not run: it gets no draft and no dedupe line, and the
   reconciliation lists it under the eBug it names. A generator script for the batch can live in
   `ebugs/<date>/generators/`. Follow the reviewer rules of the eBug spec agent v2 overlay (one action per Repro step,
   a `Spec Link:` on every entry, image and log attachments, no video unless asked, no `[UX]`).
   **Spec basis check (reviewer, 2026-10-29).** Before an entry goes on the
   review page, open the spec text its Expect Result rests on and confirm each point, else hold it as a PM question
   or drop it:
   - **A visible defect is filed, not held (user, 2026-11-11).**
     When the app is plainly wrong whatever the open point decides (another feature's text on this screen, system
     Back doing something other than ‹, a selection going under the spec's minimum), it is a bug even when the exact
     expected wording is only a PM proposal or an open question: the Expect says what must be true (「a description
     of this feature」), quotes the proposal as the proposal and names the Q-id. Owner by the text rule (PM when the
     spec must supply the text, RD when the spec states it) or RD for behaviour. Hold only a finding whose wrongness
     itself hangs on the open question (the app's behaviour may be the intended one, e.g. a tick saved on ‹).
   - **A PM clarification goes to Knowledge Center (2026-12-22).** Keep `[PM]` questions out of eBug batches,
     test rows, rechecks and Fail counts. Follow `pm-questions.md`. A decision found during a run goes into the
     next draft for this platform, with an observation linking it to the real check if relevant. Keep independently
     provable defects in the usual filing flow. Never duplicate an existing ruling or ticket.
   - **Account for every Open question at wrap-up.** The report lists PM decisions as `pm-pending` (unsent),
     `pm-check` (verify delivery or reconcile a changed question) or `pm-submitted` (verified KC number).
     They may remain pending after a completed run. Do not mark them determined, not reached or filed to close the run.
     Use these outcomes for device checks and historical entries only:
     1. **Determined:** the device, a ruling or an existing ticket answers it. Record it in the table's
        `question-status.json` (`"Q-5": { "state": "determined", "by": "<phase> (<run id>, <version>)", "at":
        "<date>", "note": "<what the app does, with the rows; or the ticket that rules>" }`): per platform, because a
        device answers for its own app only. A row whose expectation the answer changes is named in the note and
        changed at the next draft. (`question-answers.json` is for the team's answers about the spec itself.)
     2. **Filed:** a confirmed defect has an eBug. Its draft entry and Note name the Q-id exactly (`Q-13`), and a
        question an existing same-OS ticket covers has its Q-id and that ticket's code on one line of `dedupe.txt`:
        that is how the pages link it (`lib/boards.ts` `filedQuestions`). An older batch that carries the question
        without naming its Q-id is linked in `question-status.json` instead (`"state": "filed", "codes": ["DRA…"]`). Only actual defects and historical filings use this outcome.
     3. **Not reached:** its rows were Blocked or not in this phase (a question with no row at all gets one now,
        in the next draft: `analysis.md`, *PM decisions and device questions*): `"state": "not-reached"` with the reason. It
        stays open for the next run. One that must be filed but needs a check first is
        `"state": "to-file"` with what is missing; it stays open, flagged, until it is filed.
     Settled questions (determined or filed) leave the Cases page's question list for its closed 「Settled」 list.
     The Dashboard's Questions figure counts only what is neither answered nor filed, so after a full run it should
     include any pending KC decisions alongside device checks still to be reached.
     **The list in `report.md` is generated (2026-12-15):** `run-log.ts <run dir> report-tables --write` writes the
     `## Open questions` table, one line per question of `requirements.md` and `question-status.json` with its
     outcome and eBug, and `run-log.ts <run dir> finish` fails while a question has none (`run.md` › *A run is
     finished when the check passes*). Counts alone (「18 determined, 5 filed」) are not the list.
   - the rule is written for the screen, state and entry path in the Repro steps; when the row's own path could not
     be reached, the row is Blocked (test-data) — never a finding on a nearby screen or a substitute flow;
   - **only the named Design source (user, 2026-11-11):** when the user names the Design page or
     section that is the spec (`figma-frames.json` `design_only`), every Design Spec Link and every Design-based Expect
     is inside it; a frame on any other page of the Design file is not a source, newer or not. Check filed batches too
     when the rule arrives after filing;
   - no newer dated Design or PM frame draws what the app does (check every set in `specs/`, newest first), and the
     Expect quotes the Design string where Design and PM differ;
   - the expectation is the spec's own words, not our paraphrase (`arrows.json` `expected`, requirement wording) and
     not sample AI text; a team rule (wait thresholds, R-1xx user rules) or an 「待 RD 確認」 item is named as such;
   - the Spec Link points at the board that states the rule, not one that matches the app;
   - **MUI findings (user, 2026-11-24)** follow `references/mui.md` §4: `[AIAgent][MUI]` when a translation is
     missing in every implemented language, else `[AIAgent][<LANG>]…` with one bug for the missing translations of
     the same languages and one truncation bug per language; a `MUI:` Note line; the translation sheet as Spec Link;
     tags only from `mui.json` (ask the user for a missing one before filing);
   - Repro steps say what the run did (a `setval` is not 「Paste」), with the platform condition (Android version,
     permission state), and every attachment shows the defect.
2. `drafts_to_bodies.py … --out upload/bodies.json --stage upload/`, then `check_ebug_format.py` (0 errors) and
   `verify_ebug_drafts.py`. Avoid `{n}`-style placeholders in body text; they are read as attachments. The format
   check fails a `>` / `›` inside a Repro step, a missing or empty `Spec Link:`, an entry with no image, a video
   attachment without `--videos-requested`, and `[AIAgent][UX]`; with `--mui <feature>/mui.json` (passed by
   `ebug-review.ts` when the file exists) it holds MUI entries to `references/mui.md` §4.
   **Red box on every frame (user, 2026-11-30; overlay rule 3, `ebug-tr-filer/references/web-form.md` › *Marking
   the problem area*).** Read each staged frame, write the batch's `boxes.json` (fractions of the frame, tight around
   the wrong element; `[]` only for a frame that shows nothing wrong), run
   `make_filing_sheets.py upload/ --boxes boxes.json --no-sheet --out upload_filing/`, read one boxed frame back,
   then copy the boxed frames over the draft's `_images/` copies so the review page and every later staging carry
   the box. Keep `boxes.json` in the batch folder, not in `upload/`, so a frame is never boxed twice. The step
   holds on the API route as on the web-form route.
3. Dedupe with `ecl_query.py dedupe upload/bodies.json --product "<ecl_product>"` (the tested platform's `ecl_product` in
   `library/<product>/product.json`) (the
   tested OS only) and read each candidate with `ecl_query.py bug <code>`. **Per OS (user, 2026-10-28):** a match on
   the other OS is not a duplicate (new entry; its BugCode may go in the Note); a match on the same OS's TRs, open or
   resolved, is left off the drafts and the review page entirely and recorded only in `dedupe.txt`, one line per
   ticket written `<code>⇥<what the ticket covers>⇥<case IDs>` (tabs; a Q-id may lead the middle field), which is how
   the Results page links those rows (user, 2026-12-07; candidates judged not duplicates go on `#` lines); a **closed**
   same-OS ticket whose bug is back stays a new entry naming the closed ticket as related. A **cancelled or declined**
   match is judged by why it ended, from the comments `dedupe` prints under it (user, 2026-11-27): wrongly filed →
   judge against the refiled ticket; a ruling → dropped unless a newer spec contradicts it; fixed / not reproducible →
   a card only if it reproduces now; no reason → a card naming it for the reviewer (`ebug-tr-filer/references/dedupe.md`
   › *Ended tickets: read why*).
   **Whole pool (2026-11-19).** Check that each entry's `searched N candidate(s)` matches the
   pool (`ecl_query.py bugs --text "<feature core>" --product "<ecl_product>"`), and read every ticket in the
   closing 「Open in the pool on <version>」 list against every entry, ranked or not. A search on one spelling of the
   feature's name misses tickets filed under another (with or without a leading 「AI」), and the word-overlap ranking
   scores a reworded duplicate near 0 %; `dedupe`
   also searches the name without 「AI」 and prints that list (`ebug-tr-filer/references/dedupe.md`).
4. Build the review page with `node scripts/ebug-review.ts library/<product>/<feature>/<platform>/ebugs/<batch>` right
   after the drafts, every time they change (user, 2026-11-19): it runs `drafts_to_bodies.py` and the format check, then
   writes `<date>_eBug_review_<…>.html` next to the drafts from `scripts/ebug-review-page.tpl`; no per-batch review
   generator. What the drafts do not say (TR, a card's one-line why, context) goes in the batch's optional
   `review.json` (keys in the script header). Hand it over without being asked (user, 2026-11-19): open it for the user in the browser pane (a
   static server on the batch folder, tab fronted) and send the HTML file itself in chat, then stop. Log excerpts on
   the cards start collapsed (`<details>`) and wrap (`pre-wrap`); nothing on the page may run past the right edge in a
   half-width window (user, 2026-10-28): check at 600 px with every section open before handing it over. Filing
   waits for the reviewer's Copy decisions, the account, the TRCode and the source tag. The page prefills Creator,
   TRCode, source tag and method from the newest filed batch (`node scripts/ebug-defaults.ts <feature> <platform>
   --json --before <batch>`, read by `ebug-review.ts`), each marked 「from <batch> — confirm」 rather than left blank;
   a feature's first batch takes them from the newest filed batch of the same product and platform, naming that
   feature (user, 2026-12-07).
   **The TRCode box (user, 2026-12-07)** starts with the TR whose build the run tested (the TR the user named for the
   run; `review.json` › `tr`, else the drafts' **Source:** line), never blank and never an earlier batch's TR; when a
   batch has no such TR, say so on the page rather than leaving the box to the reviewer.
5. On the decisions: "Same build" / "Same TR" means the previous batch's TR when the build matches — read the TR
   header first and stop if it names another build. Save the decisions verbatim as `ebugs/<date>/decisions.md`
   (with any split or rewrite note), rewrite the entries, regenerate bodies, format check to 0 errors, dedupe again
   for any new entry, file (IF3: `ecl_if3.py create` then `upload`), read every bug back (Creator, severity, belong,
   TR, build, attachments on the page), write `filed_bugcodes.json` / `.md` (`ecl_if3.py export-filing`), rebuild the
   review page with the BugCodes, and add one line per batch to the run plan's Log. Existing same-OS tickets are
   never commented on (they stay in `dedupe.txt`).

**At a phase wrap-up, each step above is recorded (2026-12-15).** `run-log.ts <run dir> wrapup ebug-drafts done`
after step 1 (also when the run has no new finding and the batch has 0 entries), `wrapup ebug-dedupe done` after
step 3, `wrapup ebug-review-page done` after step 4's look at 600 px, `wrapup questions done` once every question
has its outcome. Each observation gets its outcome as the reconciliation maps it (`run-log.ts <run dir> observe
<O-n> --outcome ebug "<ISS id>"`, `ticket "<code>"` for one in `dedupe.txt`, or the kind that fits: `run.md` run
step 5). A step that could not be done is recorded `not-done "<what stopped it>"`: the dedupe command a
permission refused, the review page that could not be opened in a browser. The wrap-up then ends with
`run-log.ts <run dir> report-tables --write` and `run-log.ts <run dir> finish` (`run.md` › *A run is finished when
the check passes*).
