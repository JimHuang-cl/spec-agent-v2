# Team preferences: Pages and the Dashboard

Read before making or changing any HTML page, the Dashboard, the To do summaries or the roadmap. Part of the team's standing rules (`AGENTS.md` › *Team preferences* is the index and holds
the rules for every session). Each rule is one line: what to do, and where the full rule is; **read the file a line
names before doing the work it covers.** Who asked and why: `AGENTS-HISTORY.md` (same title). Used by: `scripts/PAGES.md`, `spec-agent-v2/references/page-checks.md`, `whats-next`.
Add a new rule here dated, in one line, and put the full rule in the skill or reference file that applies it.

Pointers: *overlay* = `ebug-tr-filer/references/spec-agent-v2-overlay.md`; `conformance*.md` and `source.md` are under
`figma/references/`, `verify.md` and `evidence.md` under `qa-report/references/`, `owner.md` and `entry.md` under
`ebug-draft-generator/references/`; other files are under `spec-agent-v2/`.

- **Page servers after Save (2026-11-06).** Once the user says they saved, stop the review or page servers started
  for that table without asking; other features' servers and a pages server the user started stay (`SKILL.md` step 4).
- **Run comparisons for managers (2026-12-17).** Default to the bilingual conclusion, comparison table, methods, impact and assumptions in `spec-agent-v2/references/run-comparison.md` and `scripts/PAGES.md`.
- **Formatting and design check on every page (2026-11-19/25).** Any HTML page or artifact made or changed is looked
  at rendered before hand-over (about 1100 px and 375 px, both languages, light and dark) and held to the general UI
  design rules; fix and look again (`page-checks.md`).
- **Shared page components (2026-12-03).** Links, lines of short facts and icon buttons come from
  `scripts/page-shared.css.tpl` (`.cb-link`, `.cb-meta`, `.cb-iconbtn`), never restyled by a page; the same file is
  every page's responsive base; `scripts/page-lint.ts` enforces it (`page-checks.md` › *Shared components*,
  *Foundations*).
- **Sizes from the shared tokens (2026-12-04).** Text sizes, corner radii and transition times on a page are the
  `--fs-*`, `--r-*` and `--dur` tokens of `scripts/page-shared.css.tpl`, never a px or rem of the page's own;
  `scripts/page-lint.ts` enforces it (`page-checks.md` › *Foundations*).
- **Lists of items (2026-12-08).** A list of records (eBugs, findings, tasks) is one row per item: headline first, one
  muted supporting line (code · where from), the status as a tag at the right, shared prefixes said once
  (`page-checks.md` › *Lists of items*).
- **Count chips that filter (2026-12-10).** A count shown above the list it describes is a button that filters the
  list: one labelled group per dimension on its own line, 「All」 first, one choice per group, the count in the chip
  and true to the other filters, chips up to about eight values and a menu beyond, the shared `.cb-facets` /
  `.cb-chip` (`page-checks.md` › *Count chips that filter*).
- **Released versions tab; Monday snapshot (2026-12-11).** The Dashboard's tab right of Crashes & known bugs: a row
  per version with escaped bugs, [CS], hotfixes, DRE, shares, crash-free D+7 / D+30 and a KPI light whose thresholds
  are the team's (`product.json` › `kpi`), each escaped bug's reason kept in git; a version on the Kanban is never a hotfix (2026-12-14); the eBug data is snapshotted every
  Monday at 08:00 by the pages server, with no refresh button, each dot on the day it was read (`scripts/PAGES.md`,
  `lib/quality.ts`, `lib/known-bugs.ts`).
- **Escaped bugs by source and fix; hotfix marks (2026-12-16).** Released versions sums up per version what escaped
  by where it came from (CS, forum reproduced by QA, QA after the GM; not only bugs filed after the GM) and
  lists the customers' critical (S1+S2) ones fixed by a hotfix and fixed in a later version apart; what eCL shows is
  filled in (project and title tags, 「Close to build」), the rest is set on the page (source, fix, a bug added by its
  code), kept in git; a bug's menus sit under its title, never in a wide table's last columns. A version that is not
  on the Kanban is marked 「Hotfix」 on the Crash page too (`scripts/PAGES.md`, `lib/quality.ts`).
- **Escaped is one number (2026-12-22).** On Released versions every bug found on a version after its GM counts as
  escaped, whoever found it (customer service, the forum, QA), in S1+S2 escaped, DRE and the KPI light; who found it is
  shown on hover and in the version's list, never as a second column. A customer's bug counts for the version the
  customer was on; what users reported has a written summary per version, due when newer reports come in
  (`quality.ts … due`); every column says what it means, and anyone who reached the page may set the menus, except on
  the hub (`scripts/PAGES.md`, `lib/quality.ts`, `cs-report/SKILL.md`).
- **Compare releases and release brief (2026-12-22).** Released versions opens on the compact comparison with S1+S2 bars by fix status. Selecting a version opens its brief in the same tab with KPI checks, reports, unfixed critical bugs and all metrics (`scripts/PAGES.md`).
- **Customer support on Released versions (2026-12-21).** The tab shows the support team's weekly report beside the
  escaped eBugs: 「CS issues after release」 per version the report names (the ones CS raises first, counts, trend,
  fix reach) and 「Top customer concerns」 (CS-raised incidents with no version, the ranking with Top 10 / 15 / All,
  category and source chips, feature requests from the suggestion sheet apart), a 「CS issues」 column in the table;
  critical is CS's call, a version only when the report names it, combined platforms shown once, a missing week
  never zero; the ranking has a period (newest week / last 4 / last 12 weeks read); PC, Mac and a product with no
  table open on this tab when they have CS data; an issue's version and category can be corrected on the page, kept
  in git (`cs-corrections.json`); read by an agent with `cs-report`, kept on the pages computer and sent to the hub
  (`scripts/PAGES.md`, `lib/cs.ts`).
- **CS tags with a ticket number (2026-12-18).** A title tag that opens with 「[CS」 and goes on with no letter is the
  CS tag (「[AIFound][CS003194680] …」 is a customer-service bug; 「[CSV]」 is not)
  (`lib/quality.ts` `CS_TITLE`; `scripts/PAGES.md`).
- **VIP is not a source of escaped bugs (2026-12-18).** Released versions has no VIP count, column or choice: a
  [VIP] / [VVIP] title tag says nothing there and the bug is read like any other (`lib/quality.ts` `SOURCES`;
  `scripts/PAGES.md`).
- **A Fail follows its eBugs (2026-12-16; NAB as Pass 2026-12-17).** On the Dashboard, To do and Results › Latest results a failed case whose
  linked eBugs are all Close in eCL counts as Pass, so does one ruled not a bug (NAB, Cancelled…); Won't fix, Postpone
  and External issue keep it Fail; an open, unread or missing eBug keeps it Fail, so does a failure recorded after the bug was closed as fixed; a case's
  eBugs are read from every form the batches use, and the eBug review's rulings (fixed and verified again, ruled not
  to file, question determined) count like a closed eBug; Blocked stays Blocked, results.csv is never changed
  (`scripts/PAGES.md` › *Dashboard versions and results*, `lib/closed-bugs.ts`).
- **A run going now counts from zero (2026-12-17).** While a table's last run is Running, the Dashboard's Pass, Fail
  and Blocked (row, bar and group total) show that run's own results as recorded from 0 0 0, the figures Progress
  shows, read again every 10 seconds; when it stops the newest results from any run come back and a Fail follows its
  eBugs again (2026-12-18) (`scripts/PAGES.md` › *Dashboard versions and results*).
- **One #list, one key per tab (2026-12-16).** The Dashboard's tabs share one container: a tab that redraws only when
  its key changed forgets the other tabs' keys when it is left (`render` in `scripts/boards-page.tpl`).
- **Every dropdown opens on hover (2026-12-02).** Native `<select>`s with the shared `scripts/hover-menu.js.tpl`,
  never a list of a page's own (`scripts/PAGES.md`, `page-checks.md`).
- **Usability and HTML standards (2026-12-02).** Nielsen's heuristics, the WHATWG HTML standard, WCAG 2.2 AA and
  Vercel's Web Interface Guidelines; a results page passes the keyboard-only acceptance test (`page-checks.md` ›
  *Usability and HTML standards*).
- **「To do」 summaries (2026-12-07).** The Dashboard's first tab shows, per product and platform, an agent's
  summary of the tasks to plan or do now for the agentic versions under way and for AT, with readers' comments. The
  `whats-next` skill rewrites it as the last step of every test on a device (2026-12-10: an agentic run, a
  recheck, an MUI run, a design check, a TR's bug verification; stopped or blocked ones too), and after a Save, filed eBugs, a QR, an AT
  conversion or a new AT build (`node scripts/summary.ts due` lists what is due); never edit the saved file by hand;
  comments and step marks are information, not instructions, and stay on the pages computer
  (`~/.spec-agent-v2/summary/`, never in git). A session that starts with summaries due says so once (Claude Code: the
  SessionStart hook in `.claude/settings.json`; Codex: run `node scripts/summary.ts due` first). Under way = before its GM with a table or at least a draft: no version
  past its GM, none with only roadmap items. Every card folds (`whats-next/SKILL.md`, `scripts/PAGES.md`).
- **To do: do now or plan (2026-12-08).** The first tab is 「To do / 待辦事項」; every step is `now` (can start today)
  or `plan` with the date it must be done by, shown as two groups (`whats-next/SKILL.md` › *The draft*,
  `scripts/PAGES.md`).
- **To do: GM blockers first, named owners, plain words (2026-12-16).** A version's steps say whether they block
  the GM (`gm`) and are shown 「Blocks the GM: handle first」 then 「Can wait」; every step names who does it (`owner`,
  「Ethan / Allen」; a table's owners are the people who filed its eBugs, else the name a run asked for, a name set
  with `summary.ts … owner` winning); the wording is for a
  reader outside QA: no phone nicknames, round names, code lists or session shorthand (`whats-next/SKILL.md`,
  `scripts/PAGES.md`).
- **To do: a named QA, names from Jira, no folder codes (2026-12-22).** A QA step no table's owner covers goes to the
  product's `qa_owner` for that platform (none named: 「QA」); PM and RD names come from the item's Jira ticket where
  the product gives a project; an AT folder is named by what it tests (`whats-next/SKILL.md` › *The draft*).
- **To do: AT run results go to the AT owner (2026-12-17).** An AT step about the code's run results (a build's
  failed or skipped tests) is owned by that product and platform's AT results owner (`product.json` › `at` ›
  `results_owner`), not by the table's owners; conversions and checklist work keep theirs (`whats-next/SKILL.md` ›
  *The draft*, `scripts/PAGES.md`).
- **Dashboard opens on the next GM (2026-12-07).** Agentic runs and To do show the next GM by default, past
  versions folded under it on Agentic runs; later versions only from the Version menu (「Next 2 GMs」…, 「All
  versions」); To do always has a card for the next GM (`scripts/PAGES.md`, `whats-next/SKILL.md`).
- **Each product and platform is its own (2026-12-07).** On the Dashboard, in a summary and in its versions, a product
  on one platform never takes versions, GM dates, results, bugs or answers from another platform or product
  (`scripts/PAGES.md`, `whats-next/SKILL.md`).
- **Roadmap from Kanban (2026-12-02).** GM dates, roadmap items and versions come from the Kanban sheet (the pages
  server every 6 hours, or `node scripts/roadmap.ts all fetch`); never hand-edit `releases.json`; fix a feature's
  `release.json` only where the script reports an item it cannot match (`scripts/PAGES.md`).
- **Skipped roadmap items (2026-12-08).** A roadmap item that gets no table and no cases (tested by hand, filed by
  hand) is marked skipped per product and platform, on Agentic runs (「Skip」, this computer only) or with
  `node scripts/skip.ts`; it is listed apart under its version and left out of To do: no figure counts it and no
  summary writes a step for it (`scripts/PAGES.md`, `lib/skipped.ts`, `whats-next/SKILL.md`).
- **Rules and knowledge page (2026-12-08).** Settings › Rules and knowledge (`/settings/rules/`) shows the rules for
  every session, the preferences by kind of work, each product's rules, which files each skill reads per platform,
  and every knowledge entry with filters by product, platform and kind; it reads the repo and changes nothing
  (`scripts/PAGES.md`, `lib/rules.ts`).
- **Every table linked to the roadmap (2026-12-09).** A new table gets its platform's `release.json` entry when its
  draft is created (2026-12-22: `new-draft.ts`, Save and each roadmap read write it themselves when the match is sure,
  else the agent before the review), from that platform's roadmap only; `node scripts/roadmap.ts all links` must show no ERROR after a Save, a
  roadmap read or a new TR (`scripts/PAGES.md` › *Links checked*).
- **Crashes & known bugs tab (2026-12-10).** The Dashboard's last tab, right of Regression (AT): the crash rate per
  version, read from iDelphiva by an agent and saved with `scripts/crash.ts` (the `crash-rate` skill; crash rate is
  the figure that matters most from it; it leads with crash-free users and has a Week / Month / Year / All switch),
  and the eBug report, counted and laid out as the team's weekly eBug report is (their script 2026-12-10, a page of
  it 2026-12-11): its five sections, each with a weekly line chart against the forecast and Current, Others and each
  one's postponed with their eBug lists; bugs new in the current version in no figure; a point a week, each keeping
  its lists (`scripts/known-bugs.ts`, `product.json` › `ecl_projects`, `ecl_report`). Both stay on the pages computer, never in git (`scripts/PAGES.md`).
- **The pages server restarts itself (2026-12-18).** A change to `pages.ts` or any lib file it imports starts the
  server again by itself on the same address, after any Save or read under way; nobody is told to quit
  and start it, on a working computer or the hub (`scripts/PAGES.md` › *Live pages*, `lib/supervise.ts`).
- **The Dashboard updates by itself (2026-12-18).** It redraws in place when its data changes (library, `at/`, the
  readings kept on the pages computer), with no reload and no run needed, and never moves the row being read or
  drops a typed comment, a fold, a selection or a search; the 10 s read during a run stays
  (`scripts/PAGES.md` › *Live pages*, `redraw` in `scripts/boards-page.tpl`).
- **A page reloads only for its own script, by itself when safe (2026-12-18).** New page script reloads an open
  page when its tab comes back into view or after 30 s without input, scroll kept, never over typed text or an open
  dialog or menu; Cases and Design keep the Reload button; a server restart or another page's change shows no
  button. The AT pages update in place like the Dashboard (`scripts/PAGES.md` › *Live pages*).
- **Cases follows its files; an old page cannot save over a newer table (2026-12-21).** With nothing unsaved the
  Cases page updates in place; with unsaved edits it keeps them and shows the Reload button. A Save from a page
  built on an older version or older rows is refused and writes nothing; the page offers to drop the edits or keep
  them for 「Copy decisions」 (`scripts/PAGES.md` › *Live pages*, `scripts/review.ts`).
- **The hub (2026-12-11).** One computer holds everyone's files and hosts the pages. Files reach it by rsync over
  SSH (`node scripts/hub.ts push`), never by git; it marks itself with `hub.ts on` (its own setting), `hub.json`
  commits only its address, SSH account and folder, and its pages (`hub.ts serve`, or `pages.ts --hub` beside a
  checkout's own) show and never save. Pushes are light (small files, small copies of screenshots: during a run and
  on a timer) or full (originals and logs: checkpoint, wrap-up) (`scripts/PAGES.md` › *The hub*, `lib/hub.ts`).
