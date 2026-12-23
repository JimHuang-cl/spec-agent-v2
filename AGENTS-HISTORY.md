# Team preferences: full wording and history

The longer wording of every standing rule in `AGENTS.md` › *Team preferences* as it stood on 2026-12-03, with who
asked, the incident and the ticket. `AGENTS.md` now keeps one line per rule (what to do, where the full rule is) so
it costs fewer tokens in every session; this file is not loaded by default. Read a rule here when its line in
`AGENTS.md` or its reference file does not settle a case. A new rule gets its line in `AGENTS.md`, its full text in
the skill or reference file that applies it, and its history in that skill's `HISTORY.md`; add it here only when it
belongs to no skill.

- **eBug descriptions (reviewers, 2026-10-21/27).** One action per Repro step, a Spec Link on every entry, an image on
  every entry and the log excerpt on every failure-related one (shown on the review card), no video unless asked;
  `check_ebug_format.py` enforces them (overlay rules 1–3).
- **Filing account.** Review pages prefill Creator, TRCode, source tag and method from the newest filed batch
  (`node scripts/ebug-defaults.ts`); "Same build" / "Same TR" means that batch's TR once its header names the tested
  build (overlay rule 4).
- **eBugs go on the TR's own template (user, 2026-11-27).** An API filing uses the eBug template whose name and
  product match the TR's (`ecl_query.py tr <TR>`, e.g. 「Generic v16.9」), never 「AIFound eBugs pool」 by default;
  `ecl_if3.py create` refuses any other template or a TR for another build, and `--other-template "<reason>"` is
  only for a pool the user named (Video Enhance R4: P0335 – P0337 cancelled, refiled as P0338 – P0340;
  `ebug-tr-filer/references/api-filing.md`).
- **No comments on existing eBugs (2026-10-21, until lifted).** Never comment on, reopen or reject the fix of an
  existing ticket; rechecks and fixed tickets are listed for information only (overlay).
- **Ended tickets: read why (user, 2026-11-27).** A cancelled, declined or closed dedupe match is judged by why it
  ended, from its eBug comments (`TSR.EbugComments`, printed by `ecl_query.py dedupe`): wrongly filed → the refiled
  ticket; a ruling → dropped unless a newer spec contradicts it; fixed / not reproducible → a card only if it
  reproduces now; no reason → a card for the reviewer (`ebug-tr-filer/references/dedupe.md`).
  **Closed and failed again (user, 2026-12-02):** a closed ticket from before the feature's newest update (old
  feature, new update) never stands in for a failure today: the row is a new card naming it, ruling or not
  (DRA242410-0142 on Video Enhance; `dedupe.md` › *Closed and failing again on an updated feature*). The add-comment API
  stays blocked by the rule below (`ALLOW_ECL_COMMENT=1` only when it is lifted).
- **Dedupe per OS (user, 2026-10-28).** A ticket on the other OS never makes a finding a duplicate; a same-OS match is
  left off the drafts and review page (kept only in `dedupe.txt`), unless that ticket is **closed** and the bug is
  back: then it is a new card naming the closed ticket (overlay, *Dedupe per OS*).
- **eBug owner and type (RD, 2026-10-21 — replaces the 2026-10-20 rule; revertible).** Spec Agent v2 findings are
  `[AIAgent]` Functional or `[UI]`, owner RD, never `[UX]`; RD forwards to PM when it wants a ruling. A
  finding with no spec basis is filed to PM for a decision (2026-11-11, below). Exploration (`[AIFound]`) keeps filing `[UX]`.
  The 2026-11-13 restore of the 2026-10-20 rule (PR 7, PhotoDirector Android) was not adopted (user, 2026-11-26).
  **Revert** — the user may restore the 2026-10-20 rule: "A UX problem goes to PM (BugBelong PM), who decides before
  handing it to RD. A problem that plainly needs an RD fix (performance, waits, missing behaviour) is Functional,
  owner RD, with no `[UX]` tag." Put that text back here, then follow the revert steps in overlay rule 5
  (`--allow-agent-ux` / `ALLOW_AGENT_UX=1`).
- **Text bugs go to RD or PM (user, 2026-11-11).** Text that differs from the spec is RD when the spec states it and
  the app shows something else (fix the app's text), PM when the spec's own text must change (wrong, unclear, two
  sheets disagree, or none states it); translations: next rule (`ebug-draft-generator/references/owner.md`, overlay rule 5).
- **Translation problems go to PC-Doc (user, 2026-11-26).** Anything whose fix is the wording of a translated string
  (wrong, missing, left in English, half-translated screen, capitalisation or punctuation of a translation, a filed
  translation doubt) is BugBelong PC-Doc, never PM; RD keeps truncation, mid-word breaks and layout. The English
  source text keeps the rule above (`ebug-draft-generator/references/owner.md`, overlay rules 5 and 8, `mui.md` §4).
- **Better translations are filed (user, 2026-11-30).** A translation doubt the run is confident has a better wording
  (shown on a screen the walk reached, the better wording stated) is filed to PC-Doc without waiting for File / Fine
  as is, one bug per language listing all its strings; a doubt that may be an intended brand or short form, or that no
  walk showed, stays on the review page for the user (`mui.md` §4).
- **Visible defects and open questions are filed (user, 2026-11-11).** A plainly wrong screen is filed even when its
  exact expected wording is only a PM proposal or open question; a question the run cannot settle (an undecided
  string, a proposal the app differs from) is filed to PM (BugBelong PM) for a decision, not held; one already
  answered by a ruling or ticket is cited instead (`ebugs.md` step 1, overlay rule 5).
- **PM decisions propose a solution (user, 2026-11-27).** An eBug asking PM to decide has an Expect Result that
  proposes the behaviour (`Proposal: Back from My Artwork returns to the Menu it was opened from (PM to confirm).`),
  never only 「PM to decide whether …」; `check_ebug_format.py` fails it (`ebug-draft-generator/references/entry.md` › *Expect Result*).
- **PM decisions on user experience are `[UX]` (user, 2026-11-11).** A problem filed only to PM for a decision that is
  a user-experience problem is `[AIAgent][UX]`, BugBelong PM; text stays `[UI]`, broken behaviour Functional (overlay
  rule 5; `check_ebug_format.py` allows `[AIAgent][UX]` only with BugBelong PM).
- **One-way state orders the run (user, 2026-11-11).** A row that leaves a kept state the UI cannot undo (「Don't show
  again」…) runs after every row needing the old state; further consumers go last behind a reset (Android `pm clear`
  or reinstall), unless an earlier row already observed the same outcome: then its evidence records the later
  row (`analysis.md` pass 9).
- **Request ledger (2026-10-21).** Every request about a feature's tables or runs (from anyone) goes into
  `library/<product>/<feature>/requests.md` the same session with the next REQ ID (`analysis.md` › Standing inputs).
- **Design vs PM (2026-10-21/22, REQ-029).** PM-only features become rows now (「PM-only: no Design frame yet」) and are
  updated when the Design draws them; where the two disagree the newer wins, a Design frame older than the newest PM
  file loses to it, and when dates can't tell, check the device and decide with the user (`analysis.md` pass 7).
  **Design first (user, 2026-11-13):** in a disagreement the Design has priority unless the PM item is newer or was
  created from a bug; a newer PM proposal ([建議]) counts as newer; an Open question's assumption follows the same
  order, and a Design item is dated by its own board's label (`analysis.md` pass 7).
- **What the repo is for (user, 2026-10-27, REQ-036 / REQ-037).** A thorough spec analysis, then a run that does not
  drain tokens. Missed rules are fixed in the reading step or pass that skipped them, never by copying another
  tool's cases; the spec agent v1 comparison is a report on request only (`SKILL.md`, `analysis.md`).
- **Spec Link URL on its own line (user, 2026-11-11).** In an eBug Note, `Spec Link: <source>, <board> board (…) -`
  then the URL alone on the next line; `check_ebug_format.py` fails a URL on the label's line (overlay rule 2).
- **Every copy on a Figma page, every appearance (user, 2026-11-27, DRA262611P0331).** Every copy of a screen drawn
  on a page is read (dark / light, landscape, update copies: none is a duplicate unless a label says so), each
  appearance is a variant row that sets it in its Precondition, and the Expected Result names the look the Design
  draws (「pale cream card」, never just 「seasonal background」); `### Repeated screens`, `check.ts`
  (`reading-the-spec.md` step 8, `analysis.md` pass 10; KP-036).
- **Every combination (user, 2026-11-10, REQ-008).** Settings chosen together get a row per combination of their
  values (the full cross product), each priced and checked in the result; `### Combinations` grid, `check.ts`
  (`analysis.md` pass 10).
- **The analysis finds spec rules itself (user, 2026-10-22, REQ-030 / REQ-032).** Dated Figma frames newer than the
  PDF are read, every annotation block and linked page is traced, hidden clauses get an observing row, and each
  variant gets its own row (`reading-the-spec.md` steps 8–9, `analysis.md` passes 9–10).
- **New rows go where they belong (user, 2026-10-22, REQ-033).** Right after the row they extend, an old row modified
  when checked on the same screen, and the next round lists them in their stage segments (`SKILL.md` step 3).
- **Every control pressed, every arrow walked (user, 2026-10-28, REQ-038 / REQ-052).** Every tappable element the
  Design, PM and MX Figma files draw is inventoried, traced to a row and pressed in runs; the coverage page proves it
  and marks everything on every board, superseded versions as Excluded (`reading-the-spec.md` step 10, `analysis.md`
  pass 11, `run.md`).
- **Every entry point, every control once (user, 2026-11-26).** A feature reached from several places (toolbar
  entries, Launcher, AI Magic, banners…) keeps its full table on the primary entry. Every other entry gets a UI pass
  in its own Section: the landing and the values read from its input (fps, resolution, length), every control and
  option pressed once with no error, the main action once, and every exit. Nothing is assumed to behave the same from
  each entry. Editor-toolbar entries come from the newest dated tab of the toolbar sheet
  (`node scripts/entry-points.ts pdr fetch`, KP-107). Other entries come from the spec, Figma and knowledge
  (`analysis.md` pass 12).
- **Figma access (user, 2026-10-28/29).** Design only through the `figma-design` MCP server (qa-dm@cyberlink.com), PM
  and MX only through `figma-pm` (qa1@cyberlink.com); never swap accounts by hand or use a claude.ai Figma connector (`.claude/settings.json` blocks it for terminal and IDE
  sessions; desktop app users disconnect it at claude.ai › Settings › Connectors);
  `whoami` before a read. Sign-ins are the user's: the agent opens a Terminal tab with `claude` and walks them through
  README Setup 5. Figma is not a gate (user, 2026-10-30): without the sign-ins an analysis runs **PDF-only**
  (`extracted/figma-pending.json`) and a machine with them catches up later (`reading-the-spec.md`, *No Figma access*). Quota is small: bulk reads per board group, changes found by fingerprint (`figma-check.ts`), every
  read committed (`reading-the-spec.md` step 10).
- **Figma reads by plan, call, save (user, 2026-11-05).** Inventory re-reads go `figma-check.ts --plan` → the printed
  calls, one at a time per server, with their exact description → `--save` (replies copied from the transcripts,
  never retyped; leftovers re-packed) until nothing is left; a read stops at its time budget and keeps what it read
  (`figma-inventory.md`, *Plan, call, save*).
- **Full Figma data by script (user, 2026-10-30; route changed 2026-11-11).** When every node's geometry and styling
  is needed (not just controls and arrows), read it with the `figma` skill's source branch, on Design Figma links only
  (never PM or MX), never per-frame or per-instance MCP reads. **Default route (user, 2026-11-11): REST + one
  `use_figma` call** (`scripts/figma-rest.ts`): one REST node call for every board, one read-only `use_figma` call for
  what REST lacks (variable and mode names, vertex caps and joins, boolean radius, video fills), board images by one
  REST image call with `get_screenshot` only for boards too large for it; on AI Mini Drama 2 REST + 1 MCP call against
  207, with the same fingerprints, screens, arrows and design-check result. **The use_figma-only route stays available
  when the user asks for it** (`figma-source.ts`, one script per output chunk). The REST token is qa-dm's personal
  access token (scope File content › Read): `FIGMA_TOKEN`, else the keychain item `com.cyberlink.figma-retrieval`, else
  `~/.spec-agent-v2/figma-token`; never in the repo or a log (README Setup 5; `figma/references/source.md`).
- **What is drawn over a board (user, 2026-11-04, REQ-078).** Arrows, connectors and notes drawn over a Figma board
  are part of it: reads, the change check and board images include them, and a changed board's words are compared
  with its spec notes (`figma-text.ts`) so its rows follow the redraw; `board-lint.ts` (REQ-079) checks every mark
  against the board's screenshot text (`reading-the-spec.md` step 10).
- **Design check on the spec agent v2's flows (user, 2026-11-03).** Whether the app matches the Design is the `figma`
  skill's conformance branch (`scripts/design.ts`): the rows that already reach each Design screen are its navigation
  (else the Design's own arrows), captures ride on spec agent v2 runs, two independent review passes settle the findings,
  and the Design tab shows them; a screen only the Design's arrows reach is a gap for the analysis
  (`figma/references/conformance.md`). It also works with no spec agent v2 table (`figma-source.ts init`).
- **Figma data shared, one folder per feature (user, 2026-11-03).** Both skills keep a feature's Figma files in
  `library/<product>/<feature>/specs/<set>/extracted/` (board images in `figma/` with `shots.json`, used by both) and
  commit what another computer needs (source responses, board images, design plans, captures as 750 px copies, results
  and verdicts), so a pull needs no Figma call or phone file (`figma/SKILL.md` › *One feature folder*). `npm test`
  covers the figma scripts.
- **Domain knowledge (user, 2026-11-03).** Facts about an app that no spec states go in `knowledge/` at the
  narrowest true scope: CyberLink (`library/knowledge/`, `KC-`), product (`library/<product>/knowledge/`, `KP-`) or
  feature (`library/<product>/<feature>/knowledge/`, `KF-`); `scripts/knowledge.ts` merges them for analyses
  (Standing inputs 6) and run segments. Generated or second-hand ones go in as `observed`; originals stay local, only
  entries, `source.json` and extracted text are committed. Intake and upkeep are the `domain-knowledge` skill; during a
  run knowledge is only parked (`knowledge.ts … inbox add`) and processed by a fresh subagent at the phase wrap-up.
- **QA Reports (user, 2026-11-03, REQ-072 / REQ-073).** A TR's QR is written with the `qa-report` skill (`scripts/qa-report.ts`): only OK and Fail rows; a bug not fully verified is left off the QR and left alone (still "Not yet verified"), never filed as NotVerified. A scenario that can no longer be completed or triggered by any means counts as fixed (OK, with a Note saying why). Lettered Details like the team's QRs, `qr-review.html` approved by the tester before the IF3 Standard Report is filled and saved once. Replaces the Spec agent v1's `verify-tr-ebugs` report format here.
- **QR review page images (user, 2026-11-30).** `qr-review.html` carries its images inline and is shown from
  `http://127.0.0.1:<port>/` (the run folder served locally), never `file://`; every image is checked loaded before
  hand-over (`qa-report/SKILL.md` step 3).
- **RD's notes before a verify (user, 2026-12-01).** Every bug verify, on every product, first reads RD's newest
  resolve note and RD's / PM's comments (`ecl_query.py rd <codes>`), keeps the root cause in mind and tests the
  mechanism it names, trying the way RD names before holding a bug (`qa-report/references/verify.md`).
- **Verify in one journey (user, 2026-11-05, REQ-093).** `/qa-report <TR>` verifies the tester's bugs on the TR's
  build first when they have no verdicts; the checks are ordered along the flow in `verify-plan.md` so one drama
  carries as many bugs as it passes, shared steps and long waits are reused, never a fresh start per bug
  (`qa-report/references/verify.md`).
- **Side effects of a fix (user, 2026-11-06, REQ-102).** A bug judged fixed is also checked as it looks: everything
  the fix added or changed, everywhere it shows, from the screenshot (legibility and contrast, clipping, layout, the
  Design), not only the page source; findings go under Other observations (`qa-report/references/verify.md` › *Side effects of the fix*; P0354's fix missed P0038).
- **Evidence on each eBug (user, 2026-11-05, REQ-099).** A QR's screenshots and logs are uploaded to each bug in it
  (`qa-report.ts upload … --send`, before Create) and its Reason names them like a description (`{file.png}`); no
  ZIP goes on the QR (REQ-101), readers check the bug and its files; uploads can't be removed, so only after the tester approves (`qa-report/references/evidence.md`). The one exception to *No comments on existing eBugs*: files only, never a comment.
- **QR account line (user, 2026-11-05, REQ-100).** A QR's Details name the phone's signed-in account as the app's menu
  shows it, with its tier (`Account: cltqauiap2@gmail.com (Premium)`), read from the menu at each verify run
  (`qa-report/SKILL.md` › *Wording*). An app not signed in is written `Not signed in (Free)`; no sign-in just for
  the QR (user, 2026-11-13).
- **Bug verify against today's spec (user, 2026-11-05, REQ-091).** Before verifying a bug, check its Expect Result
  against the current spec in the repo (ticket comments, row, `requirements.md` changes and open questions, newer
  frames in `extracted/`), then judge the build's current behaviour against that. An open question means Hold
  (`qa-report/references/verify.md` › *Expected = today's spec*). But a build that does what the bug expected is OK even
  with a board unread or a question open (user, 2026-11-05, REQ-098).
- **Credits: use what a row needs (user, 2026-11-26; replaces the AI Mini Drama rule of 2026-11-03, REQ-073).** On
  every feature, runs, rechecks and verifies spend whatever in-app credits a row needs (generations, enhances, full
  videos, a new result to test on) with no separate go-ahead, and a row is never Blocked only to save credits. Check
  every path a bug names rather than stopping at one. Buying credits stays under *Test purchases in the app*.
  **2026-12-07 (user, Reel Creator AI Transition R1, REQ-003):** 「this is a test account running a test build, you are
  free to purchase credits on these devices and builds」, said when the A55 held 89 credits for a segment needing about
  a dozen generations. The store sheet must still show a test purchase; a real payment method stops for the user.
- **Chinese copy of every table (user, 2026-11-11).** Each table has a Traditional Chinese reading copy
  (`cases.zh-Hant.csv`) that the 中文 switch shows on Cases, Results, Progress and Coverage; it is natural Taiwan
  Chinese, never word by word, kept current row by row with `scripts/zh-copy.ts` after drafts and Saves; run results
  stay as recorded (`references/zh-copy.md`, `SKILL.md` step 4).
- **MUI test (user, 2026-11-24).** Tables can end with an `MUI` section (translation and truncation per screen ×
  language). At step 0 ask which languages are implemented and for the translation sheet; eBug language tags come
  from the sheet, else ask the user before the run (`mui.json`). MUI bugs: `[AIAgent][MUI]` when every language lacks
  the translation, else `[AIAgent][JPN][DEU]…`, one bug for missing translations, one per language for truncation
  (`spec-agent-v2/references/mui.md`, overlay rule 8). A product's own language list and translation sheet are in its profile. **MUI is its
  own phase (user, 2026-11-24)**, run on request and never in a full run; Android translations are read from the
  build's APK (`scripts/mui-strings.ts`, no phone), the phone walks each language for truncation (iOS: translation
  too) and starts no new task.
- **What the repo can do (user, 2026-12-02).** `/capabilities` lists every capability with what it needs (information,
  sign-ins and permissions, equipment, what stays the person's) and this computer's readiness
  (`scripts/capabilities.ts`), then asks what the person wants to do. A new or changed skill updates its card, the
  script's `CAPS` and README › *Skills* (`capabilities/SKILL.md`).
- **Tables to AT (user, 2026-12-01).** A finished Android table is converted with the `at-conversion` skill
  (`scripts/at.ts`): the user picks P1, P2, P3 or a combination (ask when not said); cases that failed in the run
  are always included, asserted as the spec expects (user, 2026-12-03); the cases become a checklist in the team's sheet format (their 「PDR-A SFT.xlsx」: one sheet per feature,
  Step / Expected Result / Note, UI names in double quotes, each step and each check its own row, no image link;
  user, 2026-12-01). The cases are wired together along the last completed run's segments, never a section per case;
  repeated checks are merged into one row naming their cases; a generation is tapped once and every other generating
  case stops at the row before the tap (user, 2026-12-01); such a case counts as covered unless something different must be checked after the tap (user, 2026-12-03). A combination grid is one walk, one tap per combination, each checked by its selected options and price, and its cases count as covered (user, 2026-12-03). MUI rows and Figma (design) checks are never converted
  (user, 2026-12-01). Ask the user for a sample when the format reference is missing. Then pytest code in the AT
  repo's shape. Locators come only from what
  runs recorded: `device-android.ts` writes every press with its element to `<run dir>/actions.jsonl`, so runs call
  `case <ID>` at every row and prefer `id` / `lbl` over `tap X Y`. Files in `library/<product>/<feature>/android/at/`;
  nothing is copied into the AT checkout or marked as AT until the user says so. Test files (user, 2026-12-04): the
  user gave the link to the album the team's AT tests use (「00PDRa_Testing_Material」 on AllenCW Chen's OneDrive) and
  said the scripts created must use it too; its list is `library/pdr/product.json` › `at.material`, and `at.ts check`
  refuses a media file the code names that is not in it, unless the line says `# TODO: add <file> to the AT material`.
- **AT references per platform and framework (user, 2026-12-15).** The user pointed to PowerDirector's iOS AT
  checkout (`AT_PDRi`, `BiaggiLi-cl/AT_PDRi` at `2de7025`) and PhotoDirector's Android AT repo
  (`CyberLink-Team/qadm-phd-android` at `c84404a`) and asked for the skill references of both. Until then a platform
  implied a shape (Android = Page Object + chained classes, iOS = the recorder suite); both new repos break that:
  PowerDirector iOS is Page Object + chained classes laid out its own way (one file per feature under
  `tests/new_sft_ios/`, locators as iOS predicates at the top of the file), PhotoDirector Android is the older
  ATFramework scenario layout (one method per `[Verify]`, locators in `pages/locator/`). So the references are now
  chosen by platform **and** framework (`code-pom-chain-ios.md`, `code-scenario-android.md`), each product has a
  profile per platform, and `at.ts` writes, checks and exports all four shapes (the two new ones in
  `scripts/lib/at-shapes.ts`, added the same day on the user's 「Yes, add both」); a framework on a platform it was
  never read on has no shape, and `at.ts` refuses rather than write another suite's.
- **AT results linked by themselves (user, 2026-12-04).** Video Enhance Android had been converted and run in the SFT
  suite (ReportPortal launch 「SFT」, folder `video_enhance`), but the Regression (AT) tab showed 「No Jenkins job
  linked」: a table was read only after someone linked it by hand. The user expected the Dashboard to pick the results
  up by itself. Now `refreshAt` (`scripts/lib/at-results.ts`) links a converted table with no link to the suite folder
  named exactly as the one folder under its `at/code/tests/`, when the launch has it, and writes `at.json` as
  「Link AT results」 would. Never by a similar name (KP-138: `ai_video_upscaler` is not Video Enhance). Unlinking a
  converted table writes `{ "auto": false }` so the refresh does not link it again.
- **No question left open by a completed run (user, 2026-11-25).** At every phase wrap-up each Open question is
  determined (`<platform>/question-status.json`), filed as a PM eBug whose entry names the Q-id (also when no row
  failed on it), or marked not reached with the reason; settled ones leave the Cases page's question list for its
  closed 「Settled」 list and the Dashboard counts only what is open
  (`spec-agent-v2/references/ebugs.md` step 1).
- **Every Open question has a row (user, 2026-11-25).** A question is written together with a row that observes its
  point and is named in it, so the next run reaches it; a new question from a ruling or a wrap-up gets its row in the
  same draft. `check.ts` warns on a question no active row observes (`spec-agent-v2/references/analysis.md`).
- **MUI rows are numbered (user, 2026-11-25).** Every multi-line cell of an MUI row is numbered, the Expected Result
  too, never plain line breaks; `check.ts` warns (`spec-agent-v2/references/mui.md` §2).
- **One step per line (user, 2026-11-03).** When a table cell holds two or more steps, each goes on its own
  numbered line, whether they were numbered (`1. … 2. …`) or plain sentences (`Open X, then tap Y`); `check.ts`
  warns (`formats.md`, writing rules).
- **One item per line in Precondition and Expected Result (user, 2026-11-12).** No `;`-joined lines: each
  precondition on its own numbered line, each expected check on its own unnumbered line (a step prefix repeated on
  every line of that step); `check.ts` warns (`formats.md`, writing rules).
- **Source read before the design check (user, 2026-11-04, REQ-081).** Every Design board the spec agent v2 inventories
  is read whole before any design pass walks its rows; `design.ts status` stops on a source gap until it is read or
  excluded with a reason (`figma/references/conformance.md` › *Plan*, `source.md` step 1).
- **Every Design state is a screen (user, 2026-11-19, video-enhance REQ-030).** A close-up of part of a phone (a
  tooltip drawn open on the panel) is a `partial` screen of the design check and a panel of the inventory, whatever
  its name, and so is a dialog drawn beside the phones (2026-11-19); every other frame on a read board, GROUPs and
  lone boards included, is listed by `design.ts … status` until it is made a screen (`plan --as-screen`) or skipped
  with a reason, with no Figma call (`figma/references/conformance.md` › *What counts as a screen*).
- **Design captures ride on runs (user, 2026-11-04).** In a spec agent v2 run, `device.ts … case <ID>` arms automatic
  design captures (every page source already read is matched to the row's Design screens); a design pass walks only
  what runs left (`screens --left`), and the Design tab shows the Progress page's time and usage table for it (`figma/references/conformance.md`
  §2, *The Design tab*).
- **Design check: only this feature's part, and decisions with a reason (user, 2026-11-04, REQ-082).** On a shared
  screen (the Launcher) other features' controls are traced `n/a: other feature: …` and the design check leaves their
  areas out; every item on the Design tab takes Bug / OK / N/A with a reason (required to overturn a bug); a capture's
  screenshot and page source are of one moment (`figma/references/conformance.md` §2, §3, §5).
- **Design check: exact data first (user, 2026-11-04, REQ-084).** Figma from the source read (render bounds), the
  phone from the page source (Android layers by drawing order, keyboard window); the screenshot only for colours and,
  by OCR, glyph geometry and a layer cross-check. Captures must match the frame's dark/light and keyboard state;
  reviewers quote texts from compare.json, never from images (`figma/references/conformance.md` §2–§4).
- **A design check needs every screen (user, 2026-11-11, video-enhance REQ-013).** A run that left Design screens
  uncaptured or in the wrong state (Android: or without view data) is discarded for the design check, not topped up:
  once the phone is free, a design pass on the re-signed debuggable build captures every routed screen again
  (`figma/references/conformance.md` §2, *All or again*).
- **Full design check by default (user, 2026-11-19; replaces the 2026-11-06 / 11-09 order).** `design.ts … check` holds
  the app to a text box's padding and border, font size and centring, the gaps between buttons, and also a text's
  words (`copy`) and its place on the screen (`position`). The standard check (user, 2026-11-06: no words, no own
  place; texts pair by place when the words differ) is optional: `check <run> --standard`, only when asked, kept for
  that run until `--full`. A run checked before 2026-11-19 (no `rules` in its compare.json) was standard and stays so
  (`figma/references/conformance-check.md` §3, *Standard check, on request*).
- **Ported from the spec agent v1's Android branch (user, 2026-11-11).** From rdqe-spec-contract-agent
  `feat/figma-android-ui-conformance`, copied by hand: Figma replies cut by the host are refused on save; Android
  design captures clear FLAG_SECURE for the screenshot and refuse a blank one; `unspecced` lists tappable app controls
  where Figma draws nothing; icon buttons are measured by the icon they paint (`figma/references/conformance.md`).
- **One design problem, one eBug (user, 2026-11-30).** A problem repeated on several Design screens is linked by
  settle (`problem_key`), decided once on the Design tab for all of them and drafted as one eBug naming every screen
  (`figma/references/conformance.md` §5).
- **Design questions are problems to decide (user, 2026-11-30).** A Design-tab question says what is wrong and shows
  Figma and the app side by side; OK against N/A is no question (settles N/A). `figma/references/conformance.md` §4.
- **Design tab items for Design and RD (user, 2026-11-06).** Each item opens with a plain sentence (what differs,
  Design's value, the app's); raw values sit under 「How it was measured」; review notes avoid ΔE and tool terms
  (`figma/references/conformance.md` §4).
- **Colours set and drawn (user, 2026-11-05).** A design check colour item lists the value set (Figma fill and token,
  the app's value and resource) beside the colour drawn on each image; `check` reports app values the screen does not
  show (`figma/references/conformance-check.md` §3).
- **Each platform is its own feature (user, 2026-12-08).** "PDRIOS-722 means it's an iOS specific Jira ticket …
  in the future iOS and android versions are completely independent features, other than creating cases when the
  other one already have some." Said after the PDRIOS-722 PM comment (REQ-025) was drafted into the Android table as
  well. Replaces *One source for both platforms* below: a spec, ticket, comment, ruling, answer or finding for one
  platform changes only that platform's table; the only link is a new table that starts from the other's rows;
  `check.ts` no longer warns that a PDF-only table should read the other's Figma. The default of both tables for a
  new feature with no platform named stays (`SKILL.md` step 0).
- **One source for both platforms (user, 2026-11-11, batch-editing REQ-011; replaced 2026-12-08).** Both tables of a feature read the same,
  newest spec state: a PDF-only table also reads the Figma set the other table used, the Figma text wins, an Open
  question the other table answers is a gap; `check.ts` warns. Controls with states get every state-changing event
  (`analysis.md` pass 10b); Figma-only board text is compared exactly (`figma-text.ts`) (`SKILL.md` step 0).
- **Both platforms by default (user, 2026-11-04).** A feature gets an iOS and an Android table unless the user names
  one platform (`SKILL.md` step 0). **PC and Mac (user, 2026-12-02):** desktop apps are the platforms `pc` (Windows)
  and `mac`, a pair like iOS + Android: a desktop spec gets a PC and a Mac table by default, and the two read one spec
  state (`twinPlatform`). Knowledge entries take `platform: pc | mac | desktop | all` (`both` stays iOS + Android).
- **A Figma link is the spec (user, 2026-11-04).** When the user sends a Figma link and no PDF, read the spec from
  Figma directly; do not ask for a PDF export (`reading-the-spec.md`, *Figma-only spec*).
- **Kanban links (user, 2026-11-19).** In a Kanban item, `SPEC:` is the PM spec (`figma-pm`) and `Guideline:` the
  Design spec (`figma-design`) (`reading-the-spec.md`, *Figma-only spec*).
- **Download files yourself (user, 2026-12-04).** When a file is needed, the agent downloads it itself: by the
  command line, or by clicking the Download button (browser pane or computer use). Said after the PDRA-700 attachment
  `reel-creator-pm-spec.md` was first reported as needing the user (the atlassian MCP server lists attachments
  without content, and the browser pane got a 403 before the user signed in to Jira there).
- **Build downloads (user, 2026-11-05).** The build under test from a TR's OneDrive folder is always downloaded
  without asking; say the file name and size in chat, then check the MD5 (`run-android.md`, `fixtures.md`).
- **Phone fixtures (2026-10-27).** What a run needs on the phone or account is in
  `library/<product>/<feature>/<platform>/fixtures.md`.
- **Roadmap from Kanban (user, 2026-12-02).** GM dates, roadmap items and the version a feature belongs to come from the
  Kanban sheet (`product.json` › `roadmap`), read by the pages server every 6 hours or `node scripts/roadmap.ts all
  fetch`; never hand-edit `releases.json`, and fix a feature's `release.json` only where the script reports an item it
  cannot match (`scripts/PAGES.md`).
- **Pages shown to the user (user, 2026-11-12).** A table or run page the user should see opens from the local pages
  server (`node scripts/pages.ts`) in the browser pane, never as a `file://` copy; the agent's own look at a page uses
  `get_page_text` / `read_page` on that server, or a tab it closes again before the turn ends.
- **Run folders on disk (user, 2026-11-06).** `scripts/runs-storage.ts` measures them and clears what changes no
  evidence: unzipped log copies (restorable with `unpack`) and identical files (APFS clones). Apart from the
  newest-run rule below, screenshots are never removed or converted without the user's decision, and the agent leaves
  `--apply` to the user.
- **Local run media: newest run only (user, 2026-11-20).** Keep screenshots, recordings and other media on this
  computer only for the newest run in each `library/<product>/<feature>/<platform>/runs/`. That is the newest full
  run plus any recheck, verify or design runs made after it; an aborted run with no media doesn't count. **At least
  one complete full run is always kept (user, 2026-11-24):** when the newest full run is partial (stopped, aborted
  or still running while a row is still 「Not run」), the newest full run in which every row is Pass, Fail or
  Blocked keeps its media too. MUI rows are not part of a full run (their own phase), so they never make one incomplete. When a run
  finishes, trim each older run in the same `runs/`: move images, video, audio, archives, app builds and any file
  over 1 MiB to the Trash under `run-media-prune-<YYYYMMDD>/pdr-spec-agent-v2/`, keeping the folder layout. Keep
  small text (notes, JSON/YAML, ledgers, page-source XML, HTML, logs up to 1 MiB) for reference. Never trim
  Git-tracked files, a run still being written, `_`-prefixed setup/debug folders, `ebugs/`, `specs/` or Figma
  sources. Report what moved and its size; the user empties the Trash. Pages already say when a run's images are not
  on this computer.
- **APK cache (user, 2026-11-20).** In `~/.spec-agent-v2/android/apks/`, keep the two newest builds and move older ones to
  the Trash once a newer build is installed for a run.
- **Page servers after Save (user, 2026-11-06).** Once the user says they saved a table's page, stop the review or
  page servers started for it, without asking; other features' servers stay, and so does a pages server the user
  started or one serving other tables: its idle pages stop by themselves (`SKILL.md` step 4).
- **Run screenshots stay local (user, 2026-11-06).** Never commit or push a run's screenshots, not even small copies:
  runs are too frequent and the repo would bloat. Pages say when a run's images are not on this computer.
- **Formatting and design check on every page (user, 2026-11-19; design rules 2026-11-25).** Any HTML page or artifact
  made or changed is looked at rendered before hand-over (about 1100 px and 375 px, both languages, light and dark): no
  mark orphaned on its own line, even columns, unambiguous legends, a better side on every compared row. A page with
  controls is also held to the general UI design rules: one control style per kind of choice, a toolbar on one line
  with nothing stranded, visible hierarchy, filter options scoped to their parent, every number labelled, quiet by
  default. Judge the screenshot as a designer would; fix and look again
  (`spec-agent-v2/references/page-checks.md`).
- **Shared page components (user, 2026-12-03).** Links, lines of short facts and icon buttons are one definition in
  `scripts/page-shared.css.tpl` (`.cb-link`, `.cb-meta` drawing its own `·`, `.cb-iconbtn`), used by every page and
  never restyled by one; `scripts/page-lint.ts` enforces it in `npm test` and `pr-check.ts` (`page-checks.md` ›
  *Shared components*). The same file is every page's responsive and general base (breakpoints 600 / 760 / 1060 px,
  layouts that wrap by themselves, spacing and type tokens, focus, reduced motion, print; `page-checks.md` ›
  *Foundations*).
- **Every dropdown opens on hover (user, 2026-12-02).** On every page, resting the mouse on a dropdown opens its list
  and one click chooses; pages use native `<select>`s and the shared `scripts/hover-menu.js.tpl`, never a list of
  their own (`scripts/PAGES.md`, `page-checks.md`).
- **Usability and HTML standards (user, 2026-12-02).** Every page, artifact and template is also held to published
  standards: Nielsen's 10 heuristics (with Shneiderman's golden rules) for the reader's task, the WHATWG HTML standard
  for markup, WCAG 2.2 AA for access (contrast 4.5:1, nothing by colour alone, keyboard-only use, 200 % zoom and
  320 px reflow, 24 px targets, data tables as tables, status messages announced), Vercel's Web Interface Guidelines
  for interaction detail under the page's own look. A results page passes the acceptance test: by keyboard alone, find
  a failed case, tell why without colour, open its evidence, return to the same view (`page-checks.md` › *Usability
  and HTML standards*).
- **One-off HTML pages (user, 2026-11-05).** A page asked for as HTML is a local file, not an artifact, and never goes
  on the Desktop: it goes in `library/<product>/<feature>/comparisons/` (git-ignored, local only), named
  `<date>_<topic>.html`. The committed spec agent v1 comparisons stay in `<platform>/comparisons/`.
- **First-launch consent on the phone (user, 2026-11-04).** After a (re)install the agent gets past the app's
  GDPR/consent screen itself (「Get Started」 accepts the Terms of Service and Privacy Policy, authorized by the user);
  sign-in stays the user's when the agent cannot log in (the agent never types passwords); where a phone signs in with
  its Google account button and no password (the SM-A5360, `fixtures.md`), the agent does it. Every permission the app
  asks for (notifications, photos, microphone…) is allowed (user, 2026-11-04).
- **Android sign-in: the phone's Google account first (user, 2026-11-18).** On Android the agent signs the app in with
  the Google account already on the phone (its account button, no password) before asking the user for anything; on
  the Sony that is acda.test7. When the app's Google button opens Chrome, the agent may tap 「Continue as <name>」,
  signing Chrome on the test phone into that account too (user, 2026-11-18). Only when that fails does sign-in go to
  the user (`fixtures.md`).
- **On the phone (2026-10-21/27).** Wi-Fi may be toggled for offline cases once the phone is on USB (other settings
  a row needs: *Phone settings for fixtures*, below); rows are reached only with `scrollto` / `pink`; Auto-Lock Never, `device.ts
  restart` at every segment, never uninstall WDA; exit 75 = BLOCKER, pushed to the user (`run.md` steps 1, 3, 4).
- **Helper scripts in the run folder (user, 2026-12-09).** The user asked which scripts runs generate and how a run
  decides to write them. Recipes had a rule, but the 17 shell and Python helpers found in run folders (upload loops,
  logcat and memory summaries, pixel measurements, a timed Wi-Fi cut, wrappers that pinned a segment to one phone, a
  C2PA reader standing in for `c2patool`) had none: they were scattered across the folder, some committed and some
  not, and several held the absolute path of a checkout folder that no longer existed, so they could no longer run.
  Rule: `<run dir>/tools/`, a header comment, paths from the script's own folder, the serial from `.serial`, named in
  the results of the cases it served, committed with the run, no secrets; a second use promotes it to a recipe, a
  `scripts/` tool or a `device.ts` command (`run.md` step 3, *Helper scripts*).
- **A few round trips per case (user, 2026-12-09).** The user asked why the R1-b run with no repo scripts (REQ-011)
  used about 22 % less AI than the run with them (REQ-009), and to bring that into the scripts without slowing runs.
  In both, re-reading the context made 81–84 % of the cost, so the number of calls decides it: the scripted segment
  made 188 calls (69 carrying one to four phone commands, 16 that only recorded a result, 33 full-size screenshot
  reads); the other about 93, recording each result in the same call as the next case's steps and reading one
  downscaled montage per case. It was slower for other reasons (its helpers re-read the page and took a screenshot
  before every tap, and had to be written and fixed). Rule: record + next case in one `do`, no calls of their own for
  checks, `look` for screens (`run.md` step 3, *A few round trips per case*).
  Same day the user added: keep scripts and let the agent write its own, but no wasted commands, no side effect from
  grouping steps, and no slower runs. So grouping got guards (`tap`/`hold --on`; `do` refuses an inline coordinate
  press after a screen change with no `expect` / `waitfor`, which 30 of the scripted run's 52 lists would have hit),
  `waitfor` replaces fixed waits (450 s of that run), helpers go through the device scripts (an adb helper had lost
  10 tap records), and `run-calls.ts` audits every segment's round trips (`run.md` › *Safe batches*, *Round-trip audit*).
  **Withdrawn 2026-12-10 (user):** the R2 (these rules) against R3 (the old format) comparison of segments a and d
  (`pdr/reel-creator-opus` REQ-019) gave the same results, and the old format took 87 min and 6.8 M tokens against
  104 min and 7.3 M. The user kept the old format: *A few round trips per case*, *Safe batches*, the segment-end
  *Round-trip audit* and the `do` refusal are removed; runs follow `run.md` step 3 › *Run format*. Kept: `look`,
  `--on` (optional commands), helpers only through the device scripts, `run-calls.ts` as a measurement only.
- **Phone settings for fixtures (user, 2026-11-18).** When a row's fixture or setup needs a phone or app setting (app
  notifications off/on, app permissions, photo/media access, gallery contents such as hiding the test videos for an
  empty-album row, in-app account consents such as Google Drive for the test account), the run changes it itself, with
  no separate go-ahead, and restores it after the row; Android via `scripts/phone-settings.ts` (`run.md` step 4,
  `run-android.md`). Never typing passwords, purchases, and the no-uninstall rules (PowerDirector on the QA iPhone, WDA) stay.
- **eBug review page by script (user, 2026-11-19).** Every batch's review page is built automatically right after its
  drafts by `node scripts/ebug-review.ts <batch dir>` from `scripts/ebug-review-page.tpl` (per-batch wording in an
  optional `review.json`), never by a batch's own generator, and handed over by opening it in the browser pane and
  sending the file (`spec-agent-v2/references/ebugs.md` step 4).
- **One Appium server per port (user, 2026-11-12).** Segments never start `appium` by hand; `device-android.ts
  start|restart` starts the shared server only when none exists (also on Windows) and `status` counts them
  (`scripts/lib/appium-server.ts`, `run-android.md`).
- **One section per context (user, 2026-10-27).** Every run works section by section (segment, phase wrap-up, board
  group); the user's chat only orchestrates, each section in a new subagent with a self-contained brief, else a
  cleared worker session, else a new chat the user opens (`run.md`, "Keep going without asking").
- **A segment reads one brief (user, 2026-12-14).** The H1 2027 plan's first change, "a shorter briefing": every
  step of a segment re-reads all its agent carries, and each agent read SKILL.md, run.md, its platform file, the
  product profile, the whole knowledge brief and the whole run plan first (52k tokens at its first message, 121–164k
  at its first phone command on `pdr/reel-creator-opus` Android R3). `scripts/segment-brief.ts` cuts one brief per
  segment from those files (27–35k tokens for the same segments) and `scripts/run-compare.ts` compares the same
  segments of two runs; the plan expects about 10 % less AI usage per run, to be confirmed on a phone
  (`spec-agent-v2/references/run.md` › *What a segment does*).
- **Known failures are carried forward (user, 2026-12-14).** The H1 2027 plan's second change, "do not re-run known
  failures": in 13 repeat runs 19 of 100 cases failed the same way as the run before and took 29 % of the phone
  time. `run-log.ts <run dir> carry` records such a case as a known failure, not run, while eCL shows every eBug
  linked to it as not fixed (NewCreated, Assigned, BugNeedReview, Postpone); it runs again once a ticket moves on,
  and every case runs on a release candidate. The trade-off the plan names: a carried case is not looked at until
  then, so a change in how it fails is seen later. Back-test on 40 past repeat runs: 11 % of cases, 15 % of the
  phone time, 12 % of the AI usage (`spec-agent-v2/references/run.md` › *Known failures carried forward*).
- **Replay a row that passed (user, 2026-12-14).** The H1 2027 plan's third change, "replay instead of rerun": in
  13 repeat runs 32 of 100 cases had passed the run before and took 36 % of the AI usage, the AI finding the same
  way again. `scripts/replay.ts` turns the last run's recorded commands for such a row into a guarded `do` list;
  the AI judges once, from this build's screenshots. The back-test gives a list to about 45 % of the passed cases
  where the last run recorded its actions, fewer than the half the plan counts on replaying cleanly, so the 10 %
  is to be confirmed on a phone (`spec-agent-v2/references/run.md` step 3, *Replay*).
- **Replay follows the last run's flow (user, 2026-12-15).** Asked after R3 of `pdr/reel-creator-ai-transition`
  Android used 9 of 36 lists: the lists of rows the last run did one after another are joined into flows, each press
  is checked against the page it was made on (recorded in actions.jsonl from 2026-12-15) and the element it hit, and
  a flow that stops is looked at by the AI and carried on with `do <flow> --from N` (`run.md` step 3, *Replay*).
- **Use the wait (user, 2026-12-14).** The plan's fourth change: a generation segment waits about a third of its
  time (17–20 of 55–60 min). Rows that need no generated result run during the wait (`phases.json` ›
  `while_waiting`), where the product profile says the generation survives leaving its page
  (`spec-agent-v2/references/run.md` step 9, *Use the wait*).
- **A run is finished when the check passes (user, 2026-12-15).** On 2026-12-14 the same full run of
  `pdr/reel-creator-ai-transition` Android was made twice on build 2612101, R3 by Claude and R4 by Codex, each
  segment from the same brief. Both recorded all 108 cases, but R4's wrap-up differed: its run plan had no Segments
  table and its Status stopped at 「R4-c complete. Next TC-083」, its `report.md` was prose with no carried-failures
  table, no table of the fails by disposition and only counts for the Open questions, two of its Fails named no
  step, and two wrap-up steps a permission refused (the full eBug dedupe, the look at the review page) were said
  only in a sentence. The rules were in the brief; nothing checked them: `run-log.ts set` checked a result's shape
  and no script looked at a finished run. Now `run-log.ts <run dir> finish` lists what a run lacks and a wrap-up is
  not complete until it passes, `report-tables --write` generates the report's tables from the records so they
  are the same whoever ran the run, and `wrapup <step> done|not-done|n/a` keeps the wrap-up steps in
  `wrapup.json`. Runs started before 2026-12-15 are held to the content only (R3 passes, R4 fails on eight items).
  (`spec-agent-v2/references/run.md` › *What a segment does*, `scripts/lib/run-finish.ts`).
- **Observations have a category and an outcome (user, 2026-12-15).** Asked with the check above. `observations.md`
  was free text in a different form in almost every run (bullets, tables, headings), so no report could list the
  observations and nothing showed whether one had become an eBug, a knowledge entry or nothing. `run-log.ts <run
  dir> observe` writes each one with a category (finding, knowledge, environment, tooling, spec) and later its
  outcome (ebug, ticket, knowledge, table, fixed, none, each with which or why); the report carries the table and
  `finish` fails on one without either. Older files are read by O-id and take a category when settled
  (`spec-agent-v2/references/run.md` run step 5).
- **Codex usage in the run folder (user, 2026-12-15).** Asked with the check above. R4's `tokens.jsonl` held 11
  Claude lines and its Codex usage was a hand-made `usage.csv`, because the ledger was built from Claude Code
  transcripts only. `scripts/lib/codex-usage.ts` reads Codex's session logs (one `token_usage_record` per
  response), keeps the ledger's fields (cached input taken out of input) and writes `<run dir>/tokens-codex.jsonl`:
  a second file, because the Progress page turns `tokens.jsonl` into a share of the Claude seat. A worker thread
  belongs to the first run folder its tool calls name when it ran the run's commands; a session that only read a
  run counts for none. Each message is weighed by its own model's price ratios; Codex's (cached input 0.1, output
  8, scale 1 against Claude) are an assumption until the team sets the price of the model in use. The same change
  made a run's plan the one whose `Run folder:` line names it: the newest plan naming R4 was the recheck's
  (`spec-agent-v2/references/run.md` › *Time and token summary*).
- **What never gets pushed (user, 2026-11-04).** Run `node scripts/pr-check.ts` before every push or PR and fix
  each blocker: no git-ignored files (no `add -f`), no credentials, no file over 5 MB, no whole exports from other
  tools, nothing under `library/` outside a feature or `knowledge/`, no hand-edited `cases.csv`. Rebase on
  `origin/main` first; a table main approved meanwhile is re-saved as the next version, a clashing `REQ-` is
  renumbered (README › *Before you push or open a PR*).
- **Commit and push (user, 2026-10-27).** "Commit and push" (or "push") means push to `origin` right after the
  commit, with no second confirmation; a plain "commit" stays local.
  **Nothing left over (user, 2026-12-01):** every change and untracked file in the working tree is decided, not
  just the task's own: committed, or discarded (moved to the Trash, never `rm`), or made local by a `.gitignore`
  rule when the repo's rules keep it on this computer (logs, screenshots, the newest run's media). Only files of a
  task still running (a device run, a segment being written) are left alone and named. Large or generated files are
  summarised or kept local, never committed to bloat the repo; the push ends with `git status` empty except for those
  (README › *Before you push or open a PR*).
- **Stall watchdog, no polling (user, 2026-11-23).** Every segment runs beside a background
  `scripts/run-watchdog.ts <run dir>` that exits on a new checkpoint (DONE) or 20 min without run-folder activity
  (STALL); the orchestrator never polls a segment, and a stall is checked against usage before the segment is stopped
  and resumed fresh (`run.md`, *Stall watchdog*).
- **Parallel phones: investigate only.** Running segments on several phones at once is an open idea in
  `INVESTIGATE.md`; do not build multi-device support without asking.
- **Seat size in Settings (user, 2026-11-17).** The account's seat size (Pro 1, Team 1.25 / 6.25) is set per computer on
  the pages server's Settings page (from All features) or `scripts/settings.ts seat N`; usage readings use it, the
  orchestrator reads the usage card itself (`get_usage`) at every segment, and asks for the seat only when none is set
  (`run.md` › Time and token summary).
  **Replaced 2026-12-10 (user):** "Only use 6.25x and show 6.25x numbers. no more 1.25x or 1x numbers. everything
  should be 6.25x number". The seat is fixed at 6.25× (the team's Team seats): no picker in Settings, no
  `settings.ts seat N` or `usage-log.ts --seat` for another size, every new reading stamped 6.25, and every usage
  figure, table and note on Progress and Design is a share of a 6.25× seat (no smaller-account figure beside it, as
  2026-12-08 had, and no Seat column). Stored readings keep the size they were taken on and are converted.
- **Plan usage (2026-10-21).** The account is shared, so usage-card readings overstate a run. The run plan's main
  figure is a token-rate estimate calibrated on P1 (`runs/usage-calibration.json`: P1 ≈ 3 full 5-hour windows of a 1×
  Pro account); the account total is shown muted. Seat sizes: round 1/P1 1× Pro, round 2 a Team seat = 6.25× Pro,
  round 3 (from 2026-10-22) a 1.25× Team account.
- **Product rules that stop an action.** Some moved rules forbid something outright; they are in the product's
  profile and still in force: on PowerDirector, never uninstall or reinstall the app on the QA iPhone
  (`app-setup.ts` refuses), and test purchases only on a Google Play test sheet (`library/pdr/profile/preferences.md`).
- **Old name (2026-12-03).** User: the repo changes from casebook to Spec Agent v2; the GitHub repository was renamed
  first, then everything in the repo (skill, scripts, docs, records, file names); a pointer from the old name is
  allowed, so "casebook" still resolves to this repo. Decided the same day: the earlier tool is written Spec Agent
  v1; records, recorded paths and phone folder names are renamed too; the old state folder and environment
  variables keep working through `scripts/lib/legacy-names.ts`.
- **「What's next」 summaries (2026-12-07).** User: a new Dashboard tab left of Agentic runs with a detailed but easy
  summary of what is to be completed next for each ongoing agentic version of a product (when one version has tests
  completed and the next has cases created and ready to run, both are covered), a section on what is next for AT read
  from the AT results, a way to keep it updated although only Claude or Codex can write it, and comments under it
  from anyone with access to the website. Decided the same day: the tab is named 「What's next」; the server reads the
  figures and an agent writes the sentences with `scripts/summary.ts` (facts → draft → save), the page marking a
  summary whose facts moved on and taking 「Ask for an update」 requests; neither `claude` nor `codex` is installed as
  a command on the pages computer, so the server starts no agent itself.
  Later the same day: the refresh becomes a skill of its own (`whats-next`) run as the last step of every completed
  run; a refresh button that starts a `claude` or `codex` session waits until one of them is installed as a command
  on the pages computer. Versions past their GM are not summarised, nor is a version with no table or draft
  (「PowerDirector 17.0.1 has no cases and doesn't have build yet」; a feature being prepared has at least a draft).
  Every card on the tab can be folded for easy reading. After a Codex review the user passed on the same day:
  steps before the status (now a disclosure), the owner badge beside the step title, the AT suite figures as
  wrapping facts, comment drafts per product and platform, Back from 「2 tables」 returns to the summary, `save`
  refuses a draft whose `written_from` fingerprint is not today's, and sentences give dates while the page counts
  the days to GM itself. User, same day: the launch in ReportPortal says 「Total: 7610」 but the AT section showed
  only the older tests (5,666): the whole launch is the headline figure, with a status bar like the agentic cards;
  on Regression (AT) Pass, Fail, Blocked and Skipped each get a colour in the table and the same colours in the
  progress bar. Process review, same day (user: 「Do all five, also make the comment clearer」): a session start
  lists the summaries due (hook; Codex runs `due`); a summary is out of date only when what changes the next steps
  moved (runs, eBugs, questions, tables, AT builds, GM), not on every figure; each comment shows whether the
  summary shown was written with it in view; a reader can mark a step done or not relevant; readers' data moved out
  of git to the pages computer's state folder; comments are drawn as blocks of their own, new ones in apricot.
- **「What's next」 renamed 「To do」 (2026-12-08).** User: find a better name for What's next / 下一步; the page should
  tell whoever views it what tasks are to be completed and should be planned or executed now. Chosen: 「To do / 待辦事項」;
  section headings 「Agentic runs: to do」「Regression (AT): to do」; internal names (`whats-next`, `summary.ts`) kept.
  Same day, user asked for the other changes proposed: remaining 「done next」 wording, and each step marked `now` (can
  start today) or `plan` with a `by` date, shown as 「Do now」 and 「Plan」 groups; the save check refuses a step without them.
- **Dashboard opens on the next GM; each product and platform is its own (2026-12-07).** User, on PowerDirector iOS:
  「why is it showing all the way to 17.1.0 when the next GM is 16.8.6?」, then: 「the default rule for the dashboard
  should be showing the past ones folded, and showing the "Next GM", then only showing the others when selected via
  the dropdown」, and What's next follows the same rule. Asked whether iOS and Android had been treated as the same
  feature: 「each product and platform combination should be treated as its own individual thing and not effect each
  other」. The Dashboard code already read each platform's own roadmap rows; the iOS summary, however, cited Android's
  runs and suggested carrying Android's answers over. The summary facts now always hold the next GM (a card even with
  no table), cards run by GM date, and the whats-next skill forbids citing another platform. Replaces the 2026-12-02
  「All versions」 default and the rule that 「Next GM」 is never offered.
- **Skipped roadmap items (2026-12-08).** User: 「for the dashboard I'll need a way to mark a feature to be "skipped",
  meaning that it won't have any cases and is small enough or have other reasons to be tested by hand and filed by
  hand so that these kind of features are not included in the todo summary and pollute the results」. A feature with
  no cases is, on the Dashboard, a roadmap item with no table (agent's reading), so the mark is on roadmap items:
  `library/<product>/skipped.json` per platform, 「Skip」 on Agentic runs or `scripts/skip.ts`; the To do facts leave
  skipped items out of `uncovered_items`.
- **Crashes & known bugs tab; To do after every test on a device (2026-12-10).** User, with the team's 「iDelphiva
  使用指南（RD / QA）v2」: 「todo什麼時候update? 每次執行完新的on device test」; 「New tab to the right of AT: iDelphia mcp, crash
  rate is the most important metrics from this; get known bug status (Make a version first, I'll get the script from
  team members to use as reference)」. The To do refresh was the last step of an agentic run's phase wrap-up only; it
  is now the last step of every test on a device (recheck, MUI, design check, verification too). The tab: iDelphiva
  is a connector of a Claude session (not connected in the session that built this), so crash rates are read by an
  agent and saved (`crash.ts`, the `crash-rate` skill), kept on the pages computer; known bugs are the agent's first
  version (every open eBug of the platform's eCL product from the last 365 days, grouped by status), to be aligned
  with the team's script when the user brings it. Agent's choices, not the user's words: the tab's name, keeping
  both kinds of data out of git, the 365 days and the status groups.

- **Known bugs by the team's rule; first crash readings (2026-12-10).** User, the same day, gave the team's weekly
  eBug report script (`ForJim_ebug_261207.zip`: `CLeBugReporter.py`, `ebug_api.py`, a configuration for PhotoDirector
  Android and iOS) "for the known bug page". `lib/known-bugs.ts` now follows it (project list, the report's three
  status sets, S1 to S4, without the bugs new in the current version by its Moved-From and found-in-version checks);
  the two PhotoDirector project lists were copied into `library/phd/product.json`. PowerDirector has no list yet, so
  its reading leaves nothing out as new. The current version is worked out from the start dates, where the team's
  configuration marks it by hand. The first crash readings were saved the same day from GA4 through iDelphiva
  (crashes = `app_exception` events ÷ sessions per app version; the agent's choice of definition, to be confirmed):
  each product's `profile/crash-rate.<platform>.md`.
- **Count chips that filter (2026-12-10).** User, on the known-bugs counts (a screenshot of one wrapping run of
  pills): "these should be clickable, and this formatting is bad, make sure the formatting is following the rule, if
  there's no rule for this, search online for how this is generally handled and put them into the rule". No rule
  covered counts above a list; the new section of `page-checks.md` is drawn from published chip and facet guidance,
  and the shared `.cb-facets` / `.cb-chip` replaced the pills and the Severity and Status menus.
- **Crash-free users, share of sessions and trends (2026-12-10).** User: "is there a better way to represent the
  crash rate?", then "go ahead, build all of it" on four proposals: lead with crash-free users, headline the version
  most users are on and the whole app, show each version's share of sessions and mute the tiny ones (12 crashes in
  290 sessions had read as 4.14%, the worst row), and add a 28-day trend and a comparison of the current release
  with the one before at the same days since launch. A target line was left out: the threshold is the team's.
- **Known bugs as weekly points; crash trend periods (2026-12-10).** User: "known bug should use the attached zip
  format, the visual representation should be similar to the crash rate line graph (per week etc.). the full list
  should still be accessible but shouldn't be the main point. the list maybe should be a snapshot of when the new
  point is added on the graph? crash rate should have week/month/year/all toggles". Known bugs became one point per
  ISO week with the report's five figures and its forecast, each point keeping its list; the crash trend got the
  four periods, with two years of weekly history read from GA4. Past known-bug weeks were not estimated: eCL has no
  status history to rebuild them from, so the line starts on 2026-12-10.
- **Known bugs are the current version's open bugs (2026-12-10).** User, on the weekly charts: "the bugs should be
  open bugs for this current version"; asked which, chose every open bug in the version's eBug project (not only
  the ones found in it, and not the report's known-issue rule) with the current version taken from the roadmap's
  next GM (not the team's project list). The report's Moved-From and found-in-version checks and the PhotoDirector
  project lists were removed with the rule they served; its weekly format, status sets and forecast stayed.
- **The eBug report as the team's (2026-12-11).** User, with the team's report page for PowerDirector Android
  (2026-12-08): "here's the ebug report that is currently implemented, dashboard's ebug report should be similar to
  this". The page showed what the day before's choice had dropped: Current (the version's project, carried-over
  bugs only), Others (the 16.x projects), each one's postponed, and the 17.0.0 bugs filed since the cycle began in
  none of them. The report's rule and its Moved-From checks came back, the section took the report's five sections
  and lists, and PowerDirector's project list, not in the repo, is inferred from that page (it reproduced the
  page's Others 85 and Others_postpone 10 exactly). The chips and the single folded list were replaced.
- **Monday snapshot; Released versions tab (2026-12-11).** User, on the eBug data: "since it should be the same as
  the provided python file, make sure that the script snapshots the data every monday morning at 8am (so no need for
  refresh button), and the data should be the same day as the dot (currently it's 12-07, but the data is from
  12-11)". Then, on the six suggestions of a review artifact of the Dashboard (someone else's, 「PowerDirector Android
  Dashboard 加強建議」): "all of them". Built: the Released versions tab (1), KPI thresholds and lights with the
  review's two examples as defaults (2), the open-bug trend rebuilt from create and close times with the S1+S2 and
  agent-found shares (3), crash-free D+7 and D+30 (4), and a reason per escaped bug (6). Not possible from what is
  connected: fatal crashes apart from ANRs and top crashes linked to eBugs (5; GA4 has no such field, Crashlytics
  and Play Console are not connected). FCS days and hotfix records are not in the repo either: GM days and later
  patch versions stand in, and the page says so.
- **A server the user started is theirs to restart (2026-12-11).** User, after several turns that each ended by
  asking whether to restart the pages server on port 4386: "remember this in the repo, if it's a external server
  (one that I manually opened in terminal), I'll always restart it myself, just tell me I need to do so when a
  change requires it".
- **The hub (2026-12-11).** User: an earlier session (on another computer, never pushed) had been about making one
  computer with the repo "a hosting server for the entire project, so that every products' results and logs etc.
  will be synced to one computer and the dashboard will be complete"; asked to design it here. Decided the same day:
  this Mac mini is the hub "for now"; a computer marks itself as the hub locally (asked whether that was possible
  "or does it have to be set when pushed to github"), and the hub's address is committed in the repo (chosen over
  setting it on each computer). A first build had the hub only pull from GitHub; the user: "I was expecting at least
  the logs, key images, and cases, results, design boards will be synced? last time I researched I was recommended
  rsync ssh to sync the files, it shouldn't be using git to sync". Rebuilt so: `hub.ts push` (rsync over SSH, the
  whole `library/` and `at/`, logs included), and the hub's data in its own folder outside any working checkout
  (chosen over syncing into the checkout), where git keeps only the code current. Still to build: the state
  folder's data (To do summaries and comments, crash readings, known bugs, AT and Skip marks) having the hub as its
  one owner, and runs in progress.
- **The hub while a run is going (2026-12-17).** User, after asking whether another computer's results and ongoing
  runs reach this one periodically (they did not): "the hub should have an option to be ran with the hosting pages
  script", "figure out when the file should be synced (every x amount of cases? every y amount of time?)", "what
  should be synced (logs and results; images for the results and design page, full image or thumbnail; ebug content;
  anything else?)", "check the hub and see if there's anything else that should be included"; then "Build it" on the
  plan. Decided by the agent in that plan: events with a time floor rather than a case count; small copies first and
  originals at checkpoints; the hub keeps every original (no limit yet); removed folders are moved aside, never
  deleted. Found on the way: this Mac's hub setting was gone and its folder followed the old repository address.
  Left to the user: Remote Login, starting the shared server, `--with-pages` and `autostart`.
- **The pages server restarts itself (2026-12-18).** User: "some parts of the pages can refresh without reloading
  the entire page, some parts require reloading the entire page, and some parts require stopping and starting the
  pages/hub again … is it possible to make it so that the page can refresh without reloading the entire page or
  quitting and restarting again?" Found: the server held 32 files in memory, its watcher asked for a restart for 2 of
  them and the hub restarted itself for 3, so the hub served a pulled `boards-page.tpl` with the old `lib/quality.ts`
  the same afternoon. Phase 1 of the plan agreed that day (branch `pages-live-updates`): every start is supervised
  and restarts for any file it imports. Phase 2, the same day: the Dashboard listens to the server's stamps (it only
  refreshed on coming back to the tab, on its own buttons, or every 10 s during a run), the repo's `at/` folder and
  the state folder's readings are watched (nothing watched them), the lists are built once for every viewer (130 ms
  per view, each holding the server up), and a background redraw holds the row being read (taken from a second
  agent's plan the user shared, with the rule that a run going quiet changes the page with no file changing; its
  worker hot-swap, status light and per-dataset revisions were left out as more than this needs). Cutting repeated
  file reads in `listBoards` was dropped: once the lists are kept it runs once per change, not per view. Phase 3
  (2026-12-21): the AT pages update in place; a page is asked to reload only when its own script changed (before,
  every scripts change and every server restart showed the Reload button), and does so by itself when its tab comes
  back into view or after 30 s without input (the agent's recommendation, offered with "the button always" as the
  other choice; the user went on to the phase without choosing). Phase 4 (2026-12-21): Cases takes new data in place while nothing
  is unsaved, and a Save says what the page was built from. Found on the way: Save had no check at all (a page opened
  on v3 wrote v5 from v3's rows after someone else's v4), edits kept in the browser were put back over a draft that
  had changed on disk, and `templates/table.html` was watched by nothing. The refusal asks before dropping edits (a
  native confirm, the agent's choice: no new control on the page). Phase 5 (2026-12-21): images streamed and
  answered 304 (`lib/send-file.ts`; the Results page read each 0.7 to 1.4 MB PNG whole into memory and sent it again
  every five minutes), pages compressed off the server's thread (6 ms for a Dashboard and 20 ms for a Progress page
  during which nothing else was answered), 30 minutes of idle time on the hub. Shared CSS and script as cacheable
  files was measured and dropped: about 11 KB of 129 KB.
- **The hub's push key (2026-12-18).** User asked why a pushing computer must type the hub computer's password
  (`ssh-copy-id`, once per computer) and whether it could go: the repo is only reached by authorized people, and they
  wanted the fewest manual steps, "no putting in passcode or sending files manually", a key in the repo that works
  for everyone being fine. Chosen over automatic enrolment through the hub's pages: one key pair committed in
  `hub-key/`, which the hub installs limited to `scripts/hub-gate.ts` (rsync receiving into the hub folder's data,
  in a sandbox on a Mac). This ends "no key is ever committed" for that one key, and `pr-check.ts` lets that file
  through. Rule: `scripts/lib/hub.ts` › PUSH KEY; README › *The hub*.
- **Escaped bugs by source and fix; hotfix marks; To do for everyone (2026-12-16).** User, as a list of notes on the
  Dashboard (from a review of it): on the Crash page, 「Hotfix 版要標出來（不在 kanban 的就是 hotfix）」; per released
  version, how many critical CS / VIP issues it had (「hotfix 修掉的，後續版本解掉的，這兩個可以分開列」; 「可以自動撈就
  自動撈，不能就讓 user 自己上去填（像是 todo 的 comment）」), a summary of what escaped (from CS, from VIP, what QA saw
  on the forum and reproduced; 「不只是 GM 後發的 bug」), and 「外漏原因、應涵蓋的測試表 這兩個下拉選單沒出現」; on To do,
  「讓所有人都看得懂」, 「放的東西應該是什麼會擋 GM 需要先處理」, 「誰待辦應該要列是誰，e.g. Reel Creator - Ethan/Allen」;
  and a bug: from Agentic runs to Crashes to Released versions the page could still show the crash page. Found: the
  two menus were the last columns of a table wider than the window; eCL keeps the build a fix went into (「Close to
  build」), so hotfix or later version is read, not typed; eCL has no field for the source, so CS and VIP come from
  the project and title tags and a forum report is said on the page; the tabs shared one container and each kept
  its own redraw key. Decided by the agent, to be confirmed: critical = S1 or S2; 「CS / VIP critical」 includes the
  forum; a QA bug filed after the GM day but fixed in a build of that same version is not an escape; [VIP] and
  [VVIP] title tags mean a VIP user's report.
- **Owners from the eBug filing (2026-12-16).** User, asked for the names of the tables that showed only a team:
  "use the ebug filing when running the case to mark them, update the process to include this information if it's
  not there yet, alternatively before running new tests ask the user for the name". The filed batches already kept
  each ticket's Creator, so nothing was added to the filing; the owner is read from it, and a run on a table with
  nothing filed asks first.
- **A run going now counts from zero (2026-12-17).** User: "on the dashboard, when a new run is started, the results
  column should be cleared to be 0 0 0 and start going up in real time like the progress page". Before, the columns
  kept every case's newest result from any run, so a new run changed them one case at a time and the page was read
  again only when it came back into view. 2026-12-18, on a run whose Dashboard Fail (5) differed from Progress (13)
  because eight failures had eBugs ruled not a bug: "match progress, update to follow the ebug rule at the end".
- **A Fail follows its eBugs (2026-12-16).** User, on the Dashboard's Agentic tab: "when clicking the 'refresh ebug'
  button, if a bug have been closed, the ebug number gets updated, but the case results didn't so the numbers gave the
  appearance that there's little bugs with a lot of failures" (Christmas & New Year Sales Android showed Fail 88 beside
  eBugs 2 / 13). Asked how to count a failed case whose eBugs are all closed, the user chose: Close counts as Pass;
  NAB, Won't fix, Cancelled and Not reproducible leave Fail and are counted apart. Blocked cases were left as Blocked
  (the agent's choice: nobody has seen them pass). **Changed 2026-12-17:** the ruled cases left Pass + Fail + Blocked
  short of Cases (Reel Creator AI Transition 74 + 24 + 7 = 105 of 108, Christmas & New Year Sales 197 of 203), and the
  user ruled "NAB should be pass, postpone and won't fix are fail": NAB, Cancelled, CreatorClose, Not reproducible and
  the eBug review's not-a-bug rulings count as Pass; Won't fix, Postpone and External issue keep the case Fail. Asked about the other statuses eCL uses (37 in 2026), the
  user ruled: NewFeature stays Fail, ProposeNAB stays Fail until eCL says NAB, Cancelled / CreatorClose and
  NotReproducible (a failure recorded before the close) count as Pass.
  Later the same day: "why are there still 'fail' cases that are not filed?", "I thought that I have asked for all
  failed cases to be linked to a bug?" They were: the reader knew two of the six ways the batches name a case's eBug
  (440 of 754 failed cases tied to an eBug, 626 once it read them all). A fix settles only a failure recorded before
  eCL's CloseTime. Asked whether the eBug review's rulings should count too: "Yes, count rulings".
- **Run-folder clean-ups run automatically (2026-12-17).** User, on finding the repo folder at 34 GB (one iOS run
  held 16 pulls of the same app logs, each unzipped; `logs --apply` and `dedupe --apply` had never been run because
  the rule left `--apply` to the user): "--apply should be ran automatically". The agent now applies both when a run
  finishes, for that run's feature, skipping a feature with a run still being written.
  Then: "add the cleanup as an enforced wrap-up step in run-log.ts finish". It is the step `storage`, asked of a run
  started 2026-12-17 or later (the agent's choice, so the runs already finished keep passing); `finish` also fails
  a `storage done` whose run folder still holds a restorable unzipped log copy.
- **Not as expected = Fail (2026-12-17).** User, on two bugs held because RD asked to split off the part not fixed
  (DRA262612P0164 / P0165, TR261216-0056): "if the results doesn't follow the expected result or any comments in the
  bug, it's not fixed and should be a fail". Comments that change the expectation still replace that part of it (the
  agent's reading, to keep the 2026-12-01 rule on RD's Solution); Hold stays for paths not checked.
  Corrected the same day: the agent had read the rule as covering RD's request to split; RD objected on both bugs, and
  the user said "do both, and modify the QR" (the PM ticket and the rule). A split RD asks for in the bug is now the
  exception: OK with a Note, the separate ticket drafted in the same job.
- **To do: AT run results go to the AT owner (2026-12-17).** User: "for the AT todo, if it's related to the code
  running results (eg. video enhance have a lot of fails and skips), then it should go to the respective owner for
  that product platform combination (pdra - Allen, pdri - Angol, phda phdi - Willy)". Until then every AT step
  carried the table's owners (who filed its eBugs), so the failures of a build were listed under the person who
  tested the table by hand. Kept per product in `product.json` › `at` › `results_owner`; `save` refuses an AT step
  linking `at-results` under another name. The agent's reading: conversions, priorities and checklist steps with no
  code keep the table's owners.

- **AT results from an Allure report (user, 2026-12-18).** "this is the jenkins location of the phda results, figure
  out how the AT tab should be wired in" (`http://192.168.17.37:8080/job/PHD_Android_SFT/`), then "Wire it in". The
  job publishes only an Allure report (no ReportPortal launch, no JUnit), lists no Allure action, and its console's
  pytest lines made the reader report 0 tests; five of the ten converted PhotoDirector Android tables are blocks
  merged into a scenario file the team already had, so a sub-suite alone would have counted the team's tests as the
  table's. The agent's reading: two lines (editor and GenAI), since their pass rates differ widely.
- **CS tags with a ticket number (user, 2026-12-18).** "for anything regarding CS tag (CS/VIP), add regular
  expression or add the \"[CS\" string (or both)", with four filed bugs titled 「PDR-A 17.0.0 - [AIFound][CS003194680]
  …」: the Released versions tab matched only a bare [CS], so these were not counted as customer-service bugs. The
  agent's reading: a letter after the tag's name ([CSV]) is another tag. The agent had widened [VIP] / [VVIP] the same
  way; the user had it taken out the same day ("remove vip from CS section").
- **VIP is not a source on Released versions (user, 2026-12-18).** "since VIP is no longer included in CS, the
  released version should remove that as well": the VIP count, the 「CS / VIP critical」 column name (now 「CS
  critical」), the VIP chip and the menu choice are gone. The agent's reading: a [VIP] / [VVIP] title is then read
  like any other bug (a QA bug, escaped only when filed after the GM day and not fixed in that version), not
  dropped and not counted as CS; an older 「vip」 mark is read as not said.
- **Escaped is what users reported (user, 2026-12-22).** "figure out the escaped bug and after GM etc., are the numbers
  correct, what does each thing mean, is there a better way to implement that". The sums followed the rules, but QA's own
  bugs after the GM were 340 of 379 escapes on PowerDirector Android and 262 of 301 on iOS; 74 of 16.9.0's came from one
  exploration batch filed on 12-04. Four old customer tickets filed again on 12-18 had counted against 17.0.0, two days
  after its GM. The agent's reading: the user's list of 12-16 named CS and the forum as the sources, so QA's own bugs
  are listed and not counted.
- **Escaped is one number (user, 2026-12-22, later the same day).** Shown the split, the user answered 「count all, maybe
  it should just be one number?」. Every bug found after the GM counts again and the 「QA after GM」 column is gone; the
  version a customer's bug belongs to, the summaries and the explanations stay. Who found the bugs is a detail.
- **To do: a named QA (user, 2026-12-22).** Asked who takes QA steps with no tester: PhotoDirector, both platforms,
  「Willy」; PowerDirector 「for now leave them as QA, there is jira tickets that could be checked」. The Jira look-up gave
  PM and RD names for the items that have a ticket. The two look-ups of `product.json` first shared one cache entry, so
  the QA owner read as the AT results owner; table owners had the same fault between platforms.
