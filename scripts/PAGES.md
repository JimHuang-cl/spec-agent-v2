# Pages and Dashboard: standing rules

How the pages server's pages (Dashboard, Cases, Progress, Results, Coverage, Design, AT pages, Settings) must look
and behave. These are the team's standing preferences for the pages, moved out of `AGENTS.md` on 2026-12-01: read
this file before changing any `scripts/*.tpl`, `scripts/*-page.ts` or `scripts/pages.ts`. Add new page preferences
here, dated. Every page is also held to `.claude/skills/spec-agent-v2/references/page-checks.md` before hand-over,
including its usability and HTML standards (user, 2026-12-02: Nielsen's heuristics, WHATWG HTML, WCAG 2.2 AA): the
rules here decide how a page looks, those standards whether everyone can use it.
**Shared components (user, 2026-12-03):** links, lines of facts (`.cb-meta`, which draws its own `·`) and icon
buttons come from `scripts/page-shared.css.tpl` on every page, the Dashboard's Signal look included; a page places
them and never restyles them, and `scripts/page-lint.ts` enforces it (`page-checks.md` › *Shared components*). The
same file gives every page its responsive and general base (user, 2026-12-03): breakpoints 600 / 760 / 1060 px,
self-responsive layouts (`.cb-cluster`, `.cb-grid`, `.cb-stack`, `.cb-scroll`), spacing and type tokens, focus,
reduced motion, print (`page-checks.md` › *Foundations*). **Sizes from the tokens only (user, 2026-12-04):** every
text size is `--fs-*`, every corner `--r-*`, every transition `--dur`; a page writes none of its own, and the
Dashboard sets Signal's values on the same tokens (`page-lint.ts`).

- **Run comparisons for managers (user, 2026-12-17).** Use `scripts/comparison-page.tpl` via
  `node scripts/comparison-page.ts <comparison.json> <report.html>`. Follow
  `spec-agent-v2/references/run-comparison.md` for the figures and audience. One reading column, English and
  Traditional Chinese switch, conclusion first. Keep related rows together in one four-column table. Emphasize
  signed changes over the original and new values, or show unlike plans side by side. Use green for reductions,
  amber for increases and neutral text for incomparable or missing figures. On phones keep the labels with each
  row. Follow with numbered changes, the two conditional impact figures, assumptions and the run count and dates.
  Keep diagnostics in the evidence files. The spec agent v1 coverage comparison has its own format.
  To explain a measurement caveat below the table, provide `analysis.title` and bilingual `analysis.findings`
  in the comparison draft. For a savings breakdown, also provide `analysis.activities` and `analysis.basis`. Give each matched
  run its total `activity.tokens` (input, output, cache writes and cache reads) and disjoint `activity.parts`
  in `analysis.activities` order. Each part contains its own tokens, estimated weekly percentage points and
  active minutes. Use the run's Progress estimate in proportion to the part's weighted usage. Keep the same
  cases in each group before and after, count overlapping activities once, and use `null` on both sides when a
  group does not apply. Leave unassigned work for the calculated remainder. The combined view sums savings
  before computing shares. Explain the measurement window and limits in `analysis.basis`. When several changes
  ran together, report observed shares by activity and avoid claiming an isolated effect for each change.
  For a manager's test-agent-only comparison, keep the original `weeklyPct` from Progress and supply
  `testAgents: { weighted, runWeighted }` for each run. Use the matched cases' `weighted` in
  `run-compare.ts --json` (source `segment agents`) and the same run's `stats.wt` from Progress. This excludes
  unrelated sessions and final reporting while retaining the Progress calibration. Use that same scope for
  activity totals. Group overlapping or inseparable work in the remainder. Report the percentage of usage
  and time savings in each activity, with the details collapsed. The annual scenario uses one round of
  each projected suite, comparing total new usage with total old usage. Separate cross-plan comparisons
  keep their full-run estimates and stay outside the projection.
  To show an explanation above the activity chart, set `analysis.title` and `analysis.findings` for the
  explanation and `analysis.breakdownTitle` for the chart. Use `analysis.otherWork` for a short bilingual
  example of what remains after the named activities. It appears beside the remainder in every view.
- **「To do」, the Dashboard's first tab (user, 2026-12-07).** Left of Agentic runs, and where a first visit
  lands: per product and platform, the tasks to plan or do now. **Named 「To do / 待辦事項」 (user, 2026-12-08)**,
  formerly 「What's next / 下一步」; section headings 「Agentic runs: to do」「Regression (AT): to do」; internal names
  (`whats-next` skill, `summary.ts`, tab id `next`) unchanged. **Do now / Plan (user, 2026-12-08):** each card's steps
  come in two groups, 「Do now / 現在執行」 in the agent's order, then 「Plan / 排入計畫」 sorted by the date each must be
  done by (an amber 「By 12-14 / 12-14 前」 badge); a summary saved before then shows all its steps under Do now. One card per agentic version under way, then one card for the AT side, then Comments.
  **GM blockers first, named owners (user, 2026-12-16:** 「讓所有人都看得懂」, 「放的東西應該是什麼會擋 GM 需要先處理」,
  「誰待辦應該要列是誰，e.g. Reel Creator: Ethan / Allen」**):** a version's steps each say whether they block its GM
  (`gm`), and the card shows 「Blocks the GM: handle first / 會擋 GM：優先處理」 (rose heading; 「Nothing is blocking
  the GM now」 when empty), then 「Can wait: does not block the GM / 可稍後：不擋 GM」; inside each, the steps to do
  now in the agent's order, then the planned ones by date with their 「By」 badge. The AT card has no GM and keeps Do
  now / Plan, as does a summary saved before then. Every step carries a blue badge with who does it and the kind of
  work (「Ethan / Allen · QA」, `owner` + `who`); a step with no owner (an older summary) shows the role alone. **A
  table's owners come from its eBug filing (user, 2026-12-16:** "use the ebug filing when running the case to mark
  them … alternatively before running new tests ask the user for the name"**):** the Creator of every ticket in the
  table's `filed_bugcodes.json`, most tickets first, shown by the name the team uses (the login's first part;
  `library/people.json` › `names` where that differs); a table with nothing filed is asked about before its run
  starts (`run.md` › *Before a run*), and a name given by hand (`feature.json` › `owners` › `<platform>`,
  `node scripts/summary.ts <product> <platform> owner <feature> ["<Name>, <Name>"]`; with no names it prints who and
  why) wins over the filers. They are given to the agent in the facts and left out of the fingerprint; `save` refuses
  a step with no `owner`, and a version's step with no `gm`. **AT run results have their own owner (user,
  2026-12-17:** "if it's related to the code running results (eg. video enhance have a lot of fails and skips), then
  it should go to the respective owner for that product platform combination"**):** an AT step about what the code's
  runs show is owned by the product's `at` › `results_owner` › `<platform>` in `product.json` (in the facts as
  `at.results_owner`), not by the table's owners; a QA step no table's owner covers by `qa_owner` › `<platform>` (2026-12-22); `save` refuses an AT step that links `at-results` under another
  name. The wording rules for a reader outside QA are in
  `whats-next/SKILL.md` › *Wording*.
  **Next GM by default (user, 2026-12-07):** the same Version menu as Agentic runs, alone in the toolbar: 「Next GM」
  (the default) shows the next GM's card only, which is always under way (with its roadmap items, even with no table
  yet); 「Next 2 GMs」… the cards among the roadmap's next 2… versions (offered only when it adds a card); 「All versions」
  every version under way. The summary still covers every version under way.
  **Under way (user, 2026-12-07, same day):** the next GM, and a version still before its GM (or not on the roadmap yet) with a table
  or at least a draft; a version past its GM is never listed, and neither is one with roadmap items but no table or
  draft (no cases, no build: nothing is being prepared). **Every card folds (user, 2026-12-07):** a version card and
  the AT card to their heading and today's figures, Comments to its heading, from the heading or with 「Collapse all」
  on the top line, remembered per browser. **Two sources, kept apart:** the figures on a card are today's, read by the server
  (`lib/summary.ts` `summaryFacts`); the sentences are an agent's (Claude or Codex), saved in
  `library/<product>/summary.<platform>.json` with the facts they were written from. The line on top says who wrote it
  and when, 「Up to date」 or 「Figures changed since」 with the list of what changed, and 「Ask for an update」 (any
  computer; a request the next agent session picks up with `node scripts/summary.ts due`). Each version: a status
  paragraph, then numbered steps (what to do, why, who it waits on: QA, the agent, PM, RD, Design, and the page to
  open). The summary is never written by the server and never edited by hand: `scripts/summary.ts … facts` → a draft →
  `save`, which checks it (every version under way covered, both languages, known features) before it shows
  (the `whats-next` skill, run as the last step of every completed run). **Comments:** anyone who can open the page writes under the summary, signed with the
  name from Settings; a comment is deleted by the browser that wrote it or by this computer, with an Undo. Each
  comment is a block of its own (initial, name, time, the words at reading size; user, 2026-12-07: the plain list
  was hard to see) and says 「Read for the <date> summary」 or, in apricot, 「New since the summary」 (a saved summary
  lists the comments it was written with, `comments_read`). **Steps:** a reader marks a step 「Done」 or 「Not relevant」
  (signed, struck through, Undo by anyone); the marks belong to the summary shown and go to the next writer as
  information. **Readers' data** (comments, asks, marks) is the pages computer's own,
  `~/.spec-agent-v2/summary/<product>.<platform>.json`, never in git: an agent on another computer writes without
  them. **Out of date** means what changes the next steps moved since the summary was written (a run recorded,
  eBugs filed or closed, questions, a table or draft, an AT build, a GM date; `significant` in `lib/summary.ts`),
  not any figure: the figures on the cards are today's either way. No toolbar or legend on this tab; a redraw never empties a comment
  being typed (`scripts/boards-page.tpl` `renderNext`). **After a review of the tab (2026-12-07):** the steps come
  first: a card shows its headline figures, then the steps, and the longer status sits behind a closed disclosure
  (「Where this version stands」); who a step is for is a badge beside its title. The Core AT suite's name, passes and
  failures are three facts that wrap between them, never one clipped line. A comment draft belongs to the product
  and platform it was typed under. A link from a card to another tab (「2 tables」) gets its own history entry, so
  Back returns to the summary. The days to GM are counted in the browser from the reader's date, and the summary's
  own sentences give dates, never countdowns. `save` takes a draft only when its `written_from` is the fingerprint
  `facts` printed and still today's, so 「Up to date」 means the facts the writer read.
  **AT figures (user, 2026-12-07):** the AT card leads with the suite's whole launch, the 「Total」 ReportPortal shows
  (7,610, not the 5,666 left once the converted tables' folders are taken out), with a bar beside its heading as the
  version cards have; the converted tables' share is the second line. On Regression (AT) the Core AT suite's
  heading counts only the suite's own tests, its line's figures (user, 2026-12-08; it counted the whole launch from
  2026-12-07), and the whole launch's complete figures (how many of them are in converted
  tables, how many are the suite's legacy tests) are a band across the page above the Core AT suite (user,
  2026-12-08; it was a 「Whole launch」 row in the suite's card): like the head of the Results page, its name and facts
  (job, Jenkins build, version, ran, Report), a full-width 12px bar in the result colours, then a labelled chip per
  figure (`launchBand`); the suite's row stays the tests no table was converted into. Pass, Fail,
  Blocked and Skipped each have a colour (green, rose, apricot, indigo `--skip`): the figures above 0 in the
  table, the bar under a name and the heading's gauge (`stackGauge`) all use the same four.
- **「Crashes & known bugs」, the Dashboard's last tab (user, 2026-12-10).** Right of Regression (AT) (tab id `live`),
  for the product and platform chosen; no toolbar or legend of the Dashboard's own. **Crash rate first** (the figure
  that matters most from iDelphiva): iDelphiva is an MCP connector of an agent's session, so the server cannot read
  it; an agent reads the figures and saves them (`scripts/crash.ts … save`, the `crash-rate` skill, `lib/crash.ts`),
  and the tab shows the newest reading: its period, when and by whom it was read and its source on the heading's
  line (「Over a week old」 in apricot once the period ended more than 7 days ago). **It leads with crash-free users**
  (user, 2026-12-10: "is there a better way to represent the crash rate?"; users with no crash ÷ users, as Firebase,
  Play Console and App Store show it): tiles for the whole app, the version most users are on with its share of
  sessions, the newest release when that is another version, and crashes ÷ sessions for the whole app, each with
  its change since the reading before (a rise in crash-free users is green, a rise in the crash rate rose) or the
  counts behind it. Then two line charts side by side (one column on a phone): crash-free users per day for the
  whole app with a Week / Month / Year / All switch (2026-12-10; `crange`; Week and Month are days, Year and All
  the source's own ISO weeks; days and weeks of every saved reading are merged, so the history grows), and the current release against the one before it by day since launch (`--s1` blue,
  `--s2` orange, validated for colour-blind separation on both surfaces; legend and end labels; a crosshair tooltip
  that lists both, also with ← →; 「Show as a table」 under each; a day far below the rest is drawn at the floor
  with its figure, so one outage does not flatten the other days; a day under 1,000 users is left out). Then the
  table, a row per version (and build): Share of sessions as a bar and a figure, Crash-free users, Crashes ÷
  sessions, Sessions, Crashes, Users, change; versions under 1% of sessions are folded under 「N versions under 1%
  of sessions」; under it the definition, the note and the query ids. A reading with no users shows by its crash
  rate alone. No reading: one sentence saying how one is made. **Hotfix versions are marked (user, 2026-12-16:**
  「Hotfix 版要標出來（不在 kanban 的就是 hotfix）」**):** a version that is not on the Kanban roadmap and is newer than
  the roadmap's oldest version gets an amber 「Hotfix」 badge wherever the section names it (the table, the tiles;
  「16.8.2 (hotfix)」 in the chart's legend and end label), its tooltip naming the Kanban version before it, and a
  note under the table says what the badge means (`markHotfixes` / `hotfixBase` in `lib/quality.ts`, added to
  `/live.json`; the saved reading itself is unchanged).
  **The eBug report** below it: the team's weekly eBug report, counted and laid out as that report is (user, 2026-12-11, with a page of
  it: "dashboard's ebug report should be similar to this"). The current version is the next GM on the roadmap and its
  project the eCL project whose name carries it (「Generic v17.0」, the report's 「current: 17.0」). Counted are the valid
  S1 to S4 bugs that wait for RD, are with RD or are proposed to postpone, in the report's projects: the team's list
  where the product has it (`product.json` › `<platform>` › `ecl_projects`), else, inferred from the report page, the
  projects named like the current one of this major version and the one before, with the current version counted from
  the day after the last GM before it (an inferred list is said on the page). A bug new in the current version is in
  no figure, by the report's Moved-From and found-in-version checks; those are listed apart (`lib/known-bugs.ts`);
  taken every Monday at 08:00 Taipei by the pages server, as the team's report runs (user, 2026-12-11: "the script snapshots the data every monday morning at 8am (so no need for refresh button), and the data should be the same day as the dot"); a server that was off on Monday takes it when it next runs, and a point sits on the day its data was read. There is no refresh button (`node scripts/known-bugs.ts all snapshot` takes a due one by hand; this computer's token,
  reading only).
  **In the report's format, a point a week** (user, 2026-12-10: "known bug should use the attached zip format, the
  visual representation should be similar to the crash rate line graph (per week etc.). the full list should still
  be accessible but shouldn't be the main point. the list maybe should be a snapshot of when the new point is added
  on the graph?"): each read writes the ISO week's point (the report's 「2026W50」: total, s1_s2, s1_s2_rd, s3_s4,
  long_open) and the list as it stood (the snapshot); a second read in a week replaces both; the team's own weekly
  history is taken in with `known-bugs.ts <product> <platform> import <weekly.json>` (figures only, for the weeks
  no read made). **Shown as the report's five sections, in its order and with its titles**: 「Open Bug Count
  (S1+S2)(RD Only) Actual vs Forecast」, 「(S1+S2) Actual vs Forecast」, 「(> 3 Months)」, 「(S1+S2+S3+S4)」, 「(S3 +
  S4)」, each with 「current: 17.0 (total: N)」, its weekly line chart on the left (counts from 0, the two S1+S2 charts
  with the report's forecast as a dashed grey line over its weeks, `product.json` › `ecl_report`) and the report's
  「eBug Info: N」 block on the right: Current, Others, Current_postpone and Others_postpone with their counts, each
  with a folded 「eBug list (N)」 in the report's columns (BugCode, Status, RD Assigned, P, S, ShortDescription,
  Project, Creator). The five charts share one range of days (user, 2026-12-14: "all the rows doesn't have the same
  range"): every week's point and the forecast's weeks, so a week sits at the same place in each (`lineChart` › `opt.domain`). Under them 「New in <version>」 with its own list, and the notes (first point, inferred list,
  bugs kept unchecked). With more than one read week, a Snapshot menu (`kweek`) shows an earlier week's lists. The
  chips, search and the single folded list of 2026-12-10 were replaced by this. Both kinds of data are fetched when the tab opens (`/live.json`), not
  with the Dashboard's own, and stay on the pages computer (`~/.spec-agent-v2/crash/`, `known-bugs/`), never in
  git (`renderLive` in `scripts/boards-page.tpl`, `scripts/test/live.test.ts`).
- **「Released versions」, the tab right of Crashes & known bugs (user, 2026-12-11).** Tab id `rel`; quality after
  release, built on every suggestion of the review 「PowerDirector Android Dashboard 加強建議」 the user linked ("all of
  them"). From `/quality.json` (`lib/quality.ts`): every bug of the product filed in the last 400 days, read from eCL
  with the Monday snapshot (and once when the tab is first opened with nothing read), kept on the pages computer.
  **One row per version of the roadmap**, newest first, the next GM on top in grey, eight rows then 「Show all」:
  GM day, the KPI light, found before GM, escaped (filed after the GM day, or a ticket of the customer-service
  project; 2026-12-14: the column, the list under the table, S1+S2 escaped and DRE all count the same bugs), S1+S2
  escaped in rose, [CS] (the customer-service tickets among them), hotfixes (user, 2026-12-14: "anything that's on
  the kanban is not a hotfix": later patch versions of the same minor that are not on the roadmap, seen in the crash
  readings or in at least 3 eBug titles, each under the roadmap version it followed), DRE (found before ÷ (before + escaped)), the share of S1+S2 and of agent-found bugs (title tags) as
  bars, and crash-free users over the first 7 and 30 days from launch. **The light** is a tag with words, never
  colour alone: 「Missed」 red when a threshold is missed, 「Not all judged yet」 amber when none is missed but one
  cannot be judged, 「All met」 green; its tooltip lists each check. Thresholds are `product.json` › `<platform>` ›
  `kpi` (`escapes_s12_max`, `crash_not_below_previous`, optional `dre_min`, `crash_free_min`); with none set, the
  review's two examples (no S1+S2 escape; crash-free users not below the version before) and the page says so.
  **Under the table**, each version's escaped bugs folded (code, S, status, title, filed) with two menus per bug:
  why it was missed (no case covered it / a case covered it and the run missed it / outside what is tested) and the
  table that should have caught it (the one its title names is marked); set from this computer only, kept in git
  (`library/<product>/escapes.<platform>.json`, also `scripts/quality.ts … tag`); the server never guesses a
  reason. **Then one line chart**: the open bugs on each Monday of the last 26 weeks, all and S1+S2, rebuilt from
  create and close times, with a note that it is not the eBug report's count. Notes under it state the definitions
  and what is not available: FCS days and a hotfix record (the roadmap has GM days only), and fatal crashes apart
  from ANRs (GA4 has no such field; Crashlytics and Play Console are not connected).
  **What escaped, by source and by fix (user, 2026-12-16:** how many critical CS / VIP issues each version had
  after it went out, those a hotfix fixed and those a later version fixed listed apart, read automatically where
  possible and filled in on the page where not; each version sums up what leaked, from CS, from VIP, and what QA
  saw on the forum and reproduced, 「不只是 GM 後發的 bug」; and the two menus had not shown**).** A bug is escaped by
  where it came from: a customer-service ticket (the 「[CS] …」 project, a 「_CS:」 or [CS] title);
  a CS tag also with its ticket number, 「[CS003194680]」: anything opening with 「[CS」 that goes on
  with no letter (user, 2026-12-18), a forum report QA reproduced ([Forum], or said on the page: eCL has no mark for it), or a bug QA
  filed after the GM day for that version. A customer's report counts for the release that was out when it was
  filed, whatever version its title names; a QA bug filed after the GM day whose fix went into a build of that same
  version did not escape (it counts as found before). Where a fix went comes from eCL's 「Close to build」
  (「17.0.0.2612151」 → 17.0.0): a version off the Kanban is a hotfix, a later Kanban version is 「later」, a bug still
  open is 「not fixed yet」, a closed one with no build is 「not said」. Critical = S1 or S2. **VIP is not a source (user, 2026-12-18:** VIP is no longer part of CS, so the tab drops it too**):** no VIP count, column, chip or menu choice; a [VIP] / [VVIP] title tag says nothing here, so such a bug is read like any other (a QA bug: escaped only when filed after the GM day and not fixed in that version), and an older 「vip」 mark is read as not said. **The table** replaces
  [CS] with 「CS critical」 (the critical ones from CS and the forum; its tooltip counts those not fixed
  or not said), 「Fixed by hotfix」 and 「Fixed in later version」. **Under the table**, a folded block per released
  version, its summary line the counts by source (「16.8.0: 15 escaped · CS 2 · forum 0 · QA after GM 13 ·
  14 critical」); inside, one sentence on the customers' critical issues by fix, two rows of count chips that filter
  the list (Came from; Fix: the shared `.cb-facets`, each count true to the other choice), then one row per bug:
  its title without the shared 「PDR-A 16.8.0 - 」 prefix, a muted line (code, S, status, filed), the source and the
  fix as tags at the right, and **four labelled menus under the title, wrapping** (Came from, Fix went into, Why it
  was missed, Table that should have caught it; `.esel`, 32 px). They were the last two columns of a table wider
  than the window and were scrolled out of sight; nothing a person must set sits in a scrolled table now. The first
  option of Came from and Fix is what eCL shows (「From eCL: CS」); choosing another is a person's word, 「Not an
  escape」 keeps the bug listed, dimmed and out of every figure. A form adds a bug the list lacks by its code to that
  version, with its source (forum by default), and such a bug has 「Take off the list」. All of it from this computer
  only (`POST /escapes/tag` sends the one field that changed), kept in git in
  `library/<product>/escapes.<platform>.json` (`reason`, `table`, `source`, `fix`, `version`; also
  `scripts/quality.ts … mark`). The store keeps each bug's build and 「Close to build」 since 2026-12-16; a store read
  before shows the fix after its next read, and the notes say so.
- **Escaped is one number (user, 2026-12-22:** "count all, maybe it should just be one number?"**).** This replaces the
  two entries above where they differ. **Escaped** = every bug found on a version after its GM, by customer service, the
  forum or QA, and all of them are in S1+S2 escaped, DRE and the KPI light. There is no second column: hovering the
  number says who found them, and the version's own block says it in its heading, with what QA's came from (exploration
  testing, server content, other testing) and the day most were filed when it was one batch. **Which version:** a person's word; else the version eCL holds for a bug filed for
  the support team (`[CS] …` project or `_CS:` title; read once per bug, `QBug.seen`), a hotfix counting for the
  version it followed; else the version the title names or the build belongs to, where it was out by the day the
  customer reported it; else the release out that day. That day comes from the CS ticket number, which rises with time
  across all products (「reported by 09-14」 on the row), not from the day QA filed the eBug. The same report filed twice
  under one title counts once. **Fix:** a 「Close to build」 that is a build number alone is matched to its version. DRE is
  empty where nothing was filed before the GM. **The table** has 「Not fixed yet」 and no longer 「CS critical」; each column has a tooltip, and 「What each figure means」 sits folded under the table.
  **Per version**, always open: a heading with the counts, the written summary of what users reported (`escapes.<platform>.json` ›
  `summaries`, with the bugs it was written from, so the page says 「2 reported since this was written」), one line on
  the critical ones; folded under it, one list of the escaped bugs with chips by who found them and by fix, and those left out. **The menus**
  can be set by anyone who reached the page, with the name typed once (`/escapes/tag` keeps `by`); the hub saves
  nothing (`can_set`).
- **Compare releases and open a release brief (user, 2026-12-22).** This is the default layout for Released
  versions, replacing the wide table above. Show the next GM beside the heading. Compare the seven most recent
  released versions with an option to show all. Keep the GM date, KPI, escaped total, S1+S2, unfixed S1+S2,
  DRE, crash-free D+7 and CS issues together. Scale all S1+S2 bars to the largest visible count. Rose shows
  unfixed bugs, green a recorded hotfix or later fix, and stripes an unknown fix version. Keep zero distinct
  from unavailable data. On a phone keep the version, KPI and three bug counts visible without sideways scrolling.
  The selected release starts with its breakdown under the comparison. Selecting a version opens its release
  brief in the same tab, with a version picker, the actual KPI checks and the unfixed critical bugs first
  when there are any. Both views offer reports, unfixed S1+S2 and all metrics, with links to the full lists.
  Keep the weekly CS counts separate from eBugs. Compare releases returns to the table. The address keeps
  `release`, `brief`, `detail` and `releases=all` for this product and platform independently of `ver`.
- **Customer support on Released versions (user, 2026-12-21).** Beside the escaped eBugs, the tab shows what the
  customer-support team's weekly report says, from `/quality.json` › `cs` (`lib/cs.ts`; readings an agent saves with
  the `cs-report` skill and `scripts/cs.ts`, kept on the pages computer, never in git). **Two blocks, between the
  version table and 「Escaped bugs and why they were missed」.** 「CS issues after release」: one line per report with
  its title, week, dates, what it counted, who read it and when, a warning when the expected week is not read, and
  the reading's note; then a folded block per version the report names (the newest open on the first visit), its
  summary the counts (「16.9.0: 2 issues, 2 raised by CS, 1 new, 1 improving」), inside one row per issue: title,
  a muted line of facts (tickets, store reviews, share, the week before, combined platforms, first reported), the
  description, then CS's status, cited eBugs and where the fix stands; at the right the tags 「Raised by CS」 (the
  support team's own call: its summary, watch or incident part), 「Fix not with users」 and how it moves (New,
  Worsening, Ongoing, Improving, Resolved, Awaiting update). 「Top customer concerns」: the concerns the report ties
  to no version: those raised by CS first, then the ranking, numbered, with count chips (Show: Top 10 by default /
  Top 15 / All; Category; Source: CS / Store reviews; each count true to the other choice), then, where the product
  has a suggestion sheet for the platform, 「Feature requests」 ranked apart (by Cumulative, Last 12 weeks, Last 4
  weeks or Newest week) so long-standing requests do not bury the week's problems. **The table** gains 「CS
  issues」 after 「S1+S2 escaped」: the issues tied to that version, red when CS raises one, a link that opens the
  version's block; 「CS critical」 (S1+S2 eBugs from customers), DRE and the KPI light are unchanged and count none
  of this. **Rules of the figures:** counts are the report's own, in its unit (tickets, cases, inquiries), tickets
  and store reviews never added into one figure on the page; an issue belongs to a version only when the report
  names it, never to the newest by date; an item the report does not split by platform is shown once as combined
  (「Android + iOS together, Android 43」); a week with no reading is missing, never zero; an issue the newest
  report no longer mentions is 「Awaiting update」 for eight weeks, never resolved by silence; a fix RD made and a
  fix users have are told apart. **Period:** the ranking's first chips are 「Newest week (WK50)」, 「Last 4 weeks」 and
  「Last 12 weeks」; a period sums the weeks read in it per concern, says which weeks those are (「WK48, WK50 (2 of
  4)」) and how many of them each concern appeared in, and shows a platform's own share of a combined item only when
  every week gave it. **PC, Mac and a product with no table:** on this tab alone the platform menu also offers the
  platforms the product has customer-support data for (`product.json` › `cs`; the Dashboard's data carries them as
  `cs`), so PowerDirector and PhotoDirector on PC and Mac and MyEdit can be opened; with no eCL product name the
  card says no eBugs are read and shows the two blocks only; leaving the tab goes back to a platform with tables.
  **Corrections:** under each issue of the newest week, on this computer only, two menus: 「Version」 (as the report
  says / tied to no version / a version) and 「Category」; the first choice says what the report says and takes the
  correction back; a corrected issue says 「corrected here」. Kept in git
  (`library/<product>/cs-corrections.json`, also `scripts/cs.ts <product> correct`), applied to that issue in every
  week; the readings are never changed, and whether CS raised an issue is not correctable; taking the last
  correction back removes the file. **Refinements (user, 2026-12-21).** A report is 「not read yet」 by its own
  rhythm: its last period's end, plus a week, plus six days for the mail (`reportDue`), never by the calendar
  week, since the teams' weeks differ. An issue the report ties to several versions counts in each version's
  「CS issues」 and summary, and is listed in full once, under the newest of them; under the others a single row
  names it and links there (「Listed in full under 25.0.1208.0」). In a period, tickets and store reviews are summed
  and customers are not (one customer can write in two weeks): the row says 「up to 12 customers in a week (WK48)」
  and ranks by that. A report that counts every environment as one names them in its settings
  (`product.json` › `cs` › `reports` › `scope`, 「all environments」) and the page says 「All environments together」
  in place of a list of platforms.
- **AT pages and Confirm (user, 2026-12-01).** A table's conversion lives in `at/<platform>/<product>/<feature>/` at the repo root
  (moved out of the library 2026-12-04). Once its `conversion.json` exists the Dashboard lists the table under Regression (AT) as 「Waiting to be confirmed」
  while it stays under Agentic runs, where its AT cell is 「Confirm AT」 (this computer only): the checklist is
  accepted, and the whole table leaves Agentic runs. On the Regression (AT) tab a converted feature opens its AT
  pages, a page set of its own apart from the five agentic tabs: Coverage (each chosen case: in the
  checklist, partly, left out, not ready), Checklist and AT results in that order (user, 2026-12-02: Coverage first; the
  addresses are unchanged, `/at/` is still the Checklist), with a link to the agentic Results
  (`scripts/at-page.tpl`, `/<feature>/<platform>/at/`); a converted table's agentic pages link back with
  「AT checklist ↗」 in their tab bar. Tables converted outside the skill keep the AT menu.
- **AT results, test by test (user, 2026-12-04).** The report is not embedded (ReportPortal sends `X-Frame-Options:
  DENY`); its data is read instead. At a refresh, a table whose result comes from a ReportPortal launch gets every test
  of it (its folder) with its last 9 launches of the same name, and each failure's assertion lines and the eBug codes
  its code names, read once per launch (`readTests` in `lib/at-results.ts`; at most 60 failure logs). The AT results
  tab lays them on the checklist (`Test_<section>::test_NNN` is step NNN): tiles (Pass, Fail, Not reached: skipped
  after a failure in its section, Not in the run, Flaky); Failures first, each with its step, message, cases and their
  agentic result, eBug codes, how many later steps it stopped, its last runs and its ReportPortal log, ordered likely
  regression (the agent passed a case of it) → no agentic verdict → setup step (a step of no case) → known (the agent
  failed it too, or the code names its eBug); AT against the agentic run per case (only the disagreements listed);
  Every step with a filter and search kept in the address (`?show=F|S|N|flaky&q=`); the open [AT Found] eBugs; the
  AT code. On the Dashboard a converted table's line links 「AT results」 and its Fail figure opens the failures.
- **The name goes home (user, 2026-12-07).** 「Spec Agent v2」 in the Dashboard's top bar is a link to where the
  Dashboard starts: To do, with no version filter or search, on the product and platform shown.
- **Dashboard (user, 2026-11-25).** The pages server's first page is the Dashboard: To do (2026-12-07, above), then two tabs, Agentic runs (tables
  waiting for their conversion to AT) and Regression (AT) (converted), then Crashes & known bugs (2026-12-10, above) and Released versions (2026-12-11, above), above them the product switch and then its platform switch (user, 2026-11-26: product first, then platform;
  PowerDirector, PhotoDirector, Promeo, MyEdit Web · PC, Mac, Android, iOS, one without a table dimmed; platforms are
  never listed together), one toolbar (Version, Sort, Search), then per product and app version
  (16.9.0, never the build or the TR, and no build number anywhere on the page) one aligned line per feature: Cases,
  Last run, Pass, Fail, Blocked (a column each), eBugs open / filed, Questions, MUI, Design, AT, and a total line.
  **Running (2026-12-04):** the last run recorded a result or stamped a device command in its `activity.log` in the
  last 20 minutes (the newest time written in the log, not the file's own time; `lib/boards.ts` `lastRun`). The latest
  run and its time are its newest `Recorded At` too, never results.csv's file time (user, 2026-12-08: a git pull sets
  every file's time, which made finished runs Running on the computer that pulled). Only a
  line that starts with an ISO time counts (2026-12-08: a note's continuation line 「40 files · Video 00:20」 parsed as
  the year 2040 and kept a finished run Running), and never a time later than now.
  **Design from a design home (2026-12-08):** a feature a design home serves (`lib/design-home.ts`) shows the home's
  design check in its Design column, Design bugs and Design tab, kept to its own and the shared screens.
  Keep it a table: no sentences of figures in a cell (the first version was 「way too messy」), every column says what
  its number is, and every figure opens the exact place behind it (Questions opens the Cases page's question panel,
  a result count opens Results on that run and result). **MUI stays out of the counts:** cases, run tallies and eBugs
  leave out MUI rows, runs and eBugs, which show only in the MUI column. **eBugs are open / filed** in three kinds
  that never overlap: functional and UX (eBugs column), MUI (MUI column), [UI] (Design column); 「Refresh eBugs」 on a
  version group reads their status from eCL (this computer only, statuses only, `lib/ebug-status.ts`; reading, never
  commenting). A table is marked converted with 「Mark as AT」 on its line (this computer only) or
  `node scripts/regression.ts <feature> <ios|android|pc|mac|both>` (`regression.json` in the feature folder, committed), only
  when the user says it is converted (`scripts/boards-page.tpl`, `lib/boards.ts`, `lib/regression.ts`).
  **2026-11-26:** no feature/table totals under the title and no counts on the product and platform switches or the two tabs; the
  columns are eBugs, MUI bugs, Design bugs (each open / filed, nothing else in the cell; a Design bugs figure always opens the
  table's Design tab, user 2026-12-02) and PM questions; 「Refresh
  eBugs」 works from any computer that reached the page, one read at a time per group (a second click joins the first),
  read by bug-code prefix so a group takes seconds; every feature is listed under the version the Kanban roadmap
  puts it in (`release.json` in the feature folder: per platform the version and the roadmap items it covers; written
  when a feature is added or the roadmap moves it), one the roadmap does not list goes by the version it was tested on,
  else 「Not tested yet」; a table run on another version than its group says 「on 16.9.0」 under the run date, highlighted
  when that is the newest version tested; each version's header says how many of its cases have been run on a device, of the
  cases created, written short (「Cases run 374/997」; a case with a result from any run, MUI left out; cases, never
  roadmap items), beside the version's GM date from the roadmap (`library/<product>/releases.json`).
- **Dashboard style: Signal (user, 2026-12-02; replaces the Vercel / Geist style of 2026-11-27).** The Dashboard
  follows the Signal rules listed at the top of `scripts/boards-page.tpl`, chosen from a comparison of four looks:
  warm greys, one green accent meaning progress (selected tab, cases-run gauge, the pass share of each bar, Next GM),
  DM Sans with tabular figures (no monospace face) centred in their columns, as are the column heads and band labels
  (user, 2026-12-02: right-aligned figures crowded the dividers), 18px card corners and fully round badges, tints and chips. Each
  feature has a thin result bar under its name (pass · fail · blocked · not run, or skipped on Regression (AT)), with
  its legend once under the toolbar; PM questions are a chip filled only when something waits. The layout stays: top
  bar `Spec Agent v2 / product / platform` (two menus), underline tabs, one section and card per version with its gauge,
  the grouped table below. All of it is the repo's own CSS: nothing (stylesheet, script, font, icon) is loaded from a
  third party, and DM Sans is only named (a computer without it shows its system font). Other pages keep the shared
  palette. The interface rules kept from 2026-11-27: 4px grid, keyboard tabs, 24px / 44px touch targets, 16px fields
  on a phone, visible labels over hover tips, the view in the address, undo instead of a confirm box.
  **Rollback** — the Geist look is `scripts/boards-page.tpl` in the commit before this entry (`git log -S "Dashboard
  style: Signal" -- scripts/PAGES.md`); keep the grouped table and the rose / apricot colours when restoring it.
- **Grouped table (user, 2026-12-02).** The Dashboard's column heads sit under bands with a divider before each later
  band down the card: Agentic runs 「Results」 (Cases, Pass, Fail, Blocked) · 「Bugs · open / filed」 (eBugs, MUI bugs,
  Design bugs, whose own heads then drop 「open / filed」) · 「Follow-up」 (PM questions, AT); Regression (AT) one band
  over the build's figures, then [AT Found] eBugs and Report after a divider. Pass, Fail and Blocked figures above 0 sit on a green /
  rose / apricot tint (Pass added by the user, 2026-12-02, so the three results read as one set). Below 1060px the bands and dividers go and each figure keeps its label (`BANDS`, `headLine` in
  `scripts/boards-page.tpl`; chosen from a layout study's 「Grouped table」).
- **Dashboard colours: rose and apricot (user, 2026-12-02).** The Dashboard's alarm colours are a softer pair: rose for
  failures and open bugs, apricot for blocked and drafts, each with its own pale tint behind Fail and Blocked figures (Pass on the accent's green tint),
  in light and dark (the exact values are in the 「Colour」 line at the top of `scripts/boards-page.tpl`). This replaces
  the harsher red and lemon amber; green is the Signal accent (above), blue only the Running badge and focus ring.
- **Every dropdown opens on hover (user, 2026-12-02; first the product and platform switches, then every page).**
  With a mouse, resting the pointer on any dropdown opens its list at once (option groups as headings, the chosen one
  marked, unavailable ones dimmed, e.g. a platform with no table) and one click chooses. One shared script does it for
  every native `<select>` on every page, drawn later too: `scripts/hover-menu.js.tpl`, added by `lib/page-shared.ts`
  and inlined by `ebug-review.ts`; its look uses each page's own tokens. The select stays for keyboard, touch and
  screen readers. No page builds its own hover list (`page-checks.md`).
- **Dashboard columns, AT states and the AT tab (user, 2026-11-27).** Cases is its own column on Agentic runs (not under
  the feature's name); a visit without a view in its address lands on PowerDirector · Android. Each table's AT menu is
  Waiting, Mark as AT or **Not AT-capable** (stays on Agentic runs; `regression.json` `"state": "na"`, `regression.ts
  … --na`). Regression (AT) lists one line per table with its latest completed Jenkins build: Tests, Pass, Fail,
  Blocked, Skipped, [AT Found] eBugs (this run / open: filed since the latest build started, of every one still open; eCL Short Descriptions tagged `[AT Found]`, or `[AT]`; user, 2026-12-02; no PM column), and the build's own
  report last (Allure, ReportPortal, else JUnit). The job is `at.json` in the feature folder (「Link Jenkins job」 or
  `regression.ts … --jenkins <job URL>`); keys stay in `config/at-credentials.json` (git-ignored, user 2026-11-27: copy `config/at-credentials.example.json`; `~/.spec-agent-v2/` still read) (`lib/at-results.ts`).
  **Allure suites (user, 2026-12-18; PhotoDirector Android, `PHD_Android_SFT`):** a suite job that publishes an Allure
  report on Jenkins and nothing else is read from that report (`product.json` › `at`: `"jenkins"`, `"source":
  "allure"`; a build that lists no Allure action is still asked for the report before its console counts). Each
  Allure suite the entry names (`suites[].allure_suite`) is a line of its own, 「<job> › <Allure suite>」, counted from
  the report's suite tree; a sub-suite (one scenario file's id) is a folder, as a ReportPortal folder is. A converted
  table links itself to the sub-suite its one scenario file names (`@allure.sub_suite`) and is counted by its own
  stories (its checklist's scenarios): where its blocks were merged into a file the team already had, only those
  stories are its figures and the rest stay on the suite's line; until one of them is in the latest build it stays
  「Not run yet」. Its AT results page reads each test from the report (class and method, message, the report's
  history) and lays it on the checklist by story and title: in a scenario suite a step with a title is a test, the
  action steps before it run inside it. The job's [AT Found] eBugs are counted on its first suite line only.
  **Core AT suite (user, 2026-11-27):** the automated cases the spec agent v2 did not create are one line, named after its
  job, from the product's suite job (`product.json` › `at`; PDR Android: `PDR_Android_SFT`). **SFT only, a section of
  its own (user, 2026-12-03):** the suite shows SFT results alone (no BFT or other jobs) in a 「Core AT suite」 section
  above the versions, in no version and shown whatever version is chosen; its line says the version its build tested
  (「on 16.9.0」). Its figures and report are the build's ReportPortal launch
  (`http://192.168.17.37:9090`, project pdra, launch 「SFT」), else the console's pytest summary. A converted feature
  whose tests sit in the suite is linked to its top-level folder (`regression.ts <feature> android --folder
  <folder>`, or 「Link AT results」), and its row is that folder of the same launch. **Linked by itself (user,
  2026-12-04):** a converted table with no link is linked at the next refresh when its AT code's one tests folder
  (`at/<platform>/<product>/<feature>/code/tests/<folder>`) is a folder of that launch by exactly that name; unlinking keeps it off (`"auto": false`). **The suite row holds only the
  cases not created by the spec agent v2 (user, 2026-11-27):** a converted table's linked folder leaves its figures. Folders
  are not spec agent v2 features by name: `ai_video_upscaler` is AI Video Upscaler, not Video Enhance (KP-138).
- **Settings: this computer and this browser (user, 2026-11-27).** The Settings page keeps this computer's settings
  (the fixed 6.25× seat, stated as a fact since 2026-12-10) apart from this browser's, which apply at once from any computer: Appearance
  (System / Light / Dark on every page, `lib/page-shared.ts` sets it before the page draws), Language, the name signed
  under question answers, and 「Forget remembered views」 (never the language, theme, name or unsaved answers).
  **Rollback** — when the user asks to roll the Dashboard back: the earlier look is `scripts/boards-page.tpl` at commit
  `07e93e8` (`git show 07e93e8:scripts/boards-page.tpl`); restore that file, carry over any data columns added since,
  and remove this entry.
- **Dashboard versions and results (user, 2026-11-27).** Pass, Fail and Blocked count each case at its newest result
  from any run (R1 pass, pass, fail; R2 re-runs 2 and 3 as fail, blocked → 1 / 1 / 1), opening Results' 「Latest
  results」 (`boards.ts latestTally`, `results-page.ts`). **A run going now counts from zero (user, 2026-12-17):** while a
  table's last run is Running, its Pass, Fail and Blocked, the bar under its name and the group's total show that run's
  own results as recorded, 0 0 0 when it starts and rising as it records, the same figures Progress shows (user,
  2026-12-18: no Fail follows its eBugs while the run goes; that rule counts again when it has stopped), each count opening
  Results on that run; the page reads them again every 10 seconds while any run is Running, as Progress does. When
  the run is no longer Running the newest results from any run come back (`latestTally` › `only`, `running` in
  `/boards.json`, `shown` in `boards-page.tpl`). **A Fail follows its eBugs (user, 2026-12-16):** 「Refresh
  eBugs」 lowered the open eBugs but left the Fail count, so a version read as few bugs with many failures. A case whose
  newest result is Fail and whose linked eBugs are all finished in eCL is counted by what eCL says, on the Dashboard,
  in To do and on Results › Latest results alike, without touching results.csv: all Close (fix verified) → Pass; all
  finished with one ruled not a bug (NAB, Cancelled, CreatorClose, Not reproducible, or the eBug review's ruling) →
  Pass too, and a finished eBug that leaves the problem in the app (Won't fix, Postpone, External issue) keeps the case
  Fail (user, 2026-12-17: 「NAB should be pass, postpone and won't fix are fail」; until then ruled cases were counted
  apart and Pass + Fail + Blocked fell short of Cases); the Pass figure's hover says how many. Still Fail: an eBug open or not read,
  no eBug linked, or a failure recorded after eCL closed the bug as fixed or not reproducible (its CloseTime, kept
  with the status: the bug came back, or it is another problem; a ruling stands whenever it was made). The links are
  every way the batches name a case's eBug (user, same day: 「I thought that I have asked for all failed cases to be
  linked to a bug」; they were, the reader knew two forms of six): the Report step of an entry filed, filed under a
  「Filed as / by」 line or left unfiled as a repeat of an existing ticket (`filed_bugcodes.json` › `dispositions`),
  a draft's summary-table row, and dedupe.txt's three forms. **The eBug review's rulings count too (user, same
  day):** an entry's disposition 「已修正（重驗）」 → Pass (for a failure recorded no later than that batch's day);
  「不開單（使用者 / 審核者裁示…）」, 「撤回」, a WITHDRAWN entry, or a summary-table row that says the question was
  determined or 「not a defect / not an eBug」 → Pass, like NAB (user, 2026-12-17); an entry on hold, or drafted with no eBug
  and no ruling, keeps its cases Fail (these are the real 「Fail with no eBug」). Blocked stays Blocked: nobody has seen it pass. A
  run's own view on Results always shows what the run recorded. 「Refresh eBugs」 reads the existing tickets the cases
  are linked to as well as the ones the tables filed (`lib/closed-bugs.ts`). Versions follow the roadmap's GM dates: the next version before
  its GM on top, with its roadmap items that no table covers (`releases.json` › `items`, read from the Kanban sheet),
  then later ones, then versions past GM, folded to one line; every version folds from its heading (per browser).
  **Next GMs and folding (user, 2026-12-02):** versions run newest first (upcoming ones with the furthest GM on top,
  then past ones). **Next GM by default (user, 2026-12-07; replaces 2026-12-02's 「All versions」 default):** Agentic
  runs opens on the Version menu's 「Next GM」 (`ver=` empty): the next GM, open, with its roadmap items and even with no
  table yet, and the versions past their GM (and 「Not tested yet」) folded under it; later versions show only when the
  menu adds them: 「Next 2 GMs」… (`ver=next2`) the roadmap's next 2… versions, each open, or 「All versions」
  (`ver=all`) every one. The next N carry no count; a search looks in every version whatever the menu shows. Regression
  (AT) offers no 「Next N」 and shows every version. **Each product and platform is its own (user, 2026-12-07):** its
  next GM, versions and items come only from its own platform's rows of `releases.json` and its own tables'
  `release.json` entry, never from another platform of the product or another product.
  Every version but the next GM starts folded (the next N chosen from the menu start open); **on Regression (AT) the version that GM'd last starts open instead
  (user, 2026-12-03)**, marked 「Latest GM」: the next GM's tables reach AT only once it has GM'd and they are converted; one opened or folded from its heading stays so in that browser, and a
  version chosen alone or holding a search's matches opens unless folded by hand. The next GM moves on by itself the
  day after its GM date, from `releases.json`.
  **Roadmap read from Kanban (user, 2026-12-02):** `releases.json` (GM dates and items) is no longer a hand-made snapshot:
  the pages server reads the sheet's CSV export (no sign-in) every 6 hours (`lib/roadmap.ts`, `product.json` › `roadmap`)
  and moves each feature's `release.json` to where the sheet now lists its items; `node scripts/roadmap.ts all fetch`
  reads it at once. The note under the toolbar links the sheet and says when this computer read it, in apricot when the
  read failed or is over a day old. **Reload (user, 2026-12-03):** a small round button beside the link reads the sheet
  now (`POST /roadmap/refresh`, any computer that reached the page) and redraws. **iOS and Android apart (user,
  2026-12-03):** a sheet row with only an OS (「iOS」, no GM date, no version) starts a block of that OS not scheduled
  yet, whose items are left out instead of joining the release above it; an item with its own OS goes only to that OS's
  release; a version listed again with no items keeps its GM date (`lib/roadmap.ts`, `scripts/test/roadmap.test.ts`).
  **Links checked (user, 2026-12-09):** every table with a `cases.csv` needs its platform's entry in `release.json`
  (each platform its own: its own roadmap's titles, never the other platform's), and `node scripts/roadmap.ts
  <product|all> links` (`lib/roadmap-links.ts`) lists what would misplace one: no entry (with the item of that
  platform's roadmap that fits), an item the roadmap does not have (with the closest one), items split over versions,
  and a build tested for an earlier version still before its GM than the one linked (link that version's item: the
  Dashboard then lists the table where its build is). A platform whose roadmap has no item for the feature keeps a
  version, no items and a `note` saying why. Every roadmap read prints the same list, and `check.ts` warns on the table
  it checks. An item the sheet rewrote is followed when one item alone shares at least three words and 3/4 of the
  shorter title (`findItem`).
  **Linked by the scripts (user, 2026-12-22):** a table or first draft with no entry gets one from `autoLink`
  (`new-draft.ts`, Save, every roadmap read) when the match is sure: the items its Jira tickets are named after, else
  the items holding every telling word of the feature's folder name; items that differ only in a bracket
  (「… (Portrait)」, 「… (Landscape)」) are one feature. An entry that is there is never changed by it. `links` lists
  first drafts too.
  An empty figure is 「–」 when it never had a value and 0 when it had one and is now none (questions all settled: 0).
- **Design tab: filed eBugs where they came from (user, 2026-12-02).** Like Results shows a failed case's eBugs, each
  Design item shows the eBug it became once its batch is filed (「Filed as DRA…」, or 「Already filed as」 the ticket it was
  left off for), linked to eCL, and each screen card counts its eBugs; read from the batch's files by
  `lib/design-ebugs.ts`, nothing recorded by hand. The [UI] eBugs filed from spec agent v2 runs instead are one folded list
  below the usage box (status, title, cases opening Results), so the Dashboard's Design bugs figure, which opens the
  Design tab, finds all of them there.
- **Results: one run menu, two tool rows (user, 2026-12-03).** The run is one dropdown (「Latest results」, then every
  run newest first with its date and size), not a card per run: with seven runs the cards had grown to two rows. A
  page opened with no run named shows Latest results, whose line names the runs its results come from (「from R5」).
  The tools are two rows: the result chips with the count and Compact list, then Segment, Disposition, Evidence (one
  choice: any, with screenshots, with an eBug, failed with no eBug; the old `shots=1`, `bugs=1`, `nobug=1` links
  still work) and the search. **A feature's name on the Dashboard** opens the tab it was last seen on, and on
  Results always Latest results with nothing filtered (`?run=latest&res=all`): it had reopened a filter an eBugs
  figure left in the browser tab.
- **Results say the problem (user, 2026-11-25).** A failed case opens with a highlighted Problem block across the card
  (each eBug's title and ticket, else the first sentence recorded), and 「What happened」, the run's own record one line
  per step, is highlighted too; a Fail's recorded text starts with the problem sentence (`run.md` step 2,
  `scripts/results-page.ts`).
- **eBugs on Results (user, 2026-11-04).** A failed case on the Results page links its eBugs (filed from the run,
  the existing ticket it repeats, or named in the result) to eCL (`scripts/results-page.ts` header).
- **Live pages (user, 2026-10-28).** `scripts/pages.ts` serves Cases, Progress, Results, Coverage and Design with one
  shared tab bar holding the only language switch. `+ Add case` takes free text; the agent turns open notes into rows
  (`SKILL.md` step 4, New-case notes). No new tabs without asking (user, 2026-11-04: keep the pages few and readable);
  a table's Open questions sit on Cases above the table with answer boxes, applied as rulings (`SKILL.md` step 4,
  Question answers). PM questions show their local Knowledge Center delivery state or verified question number
  here (2026-12-22). A page load or Save never sends a question to Knowledge Center.
  Open pages update only when what they show changed (user, 2026-11-05): Progress, Results, Coverage and
  Design redraw in place, patching only what differs; Cases offers a Reload button (`scripts/pages.ts` header).
  **The server starts again by itself (user, 2026-12-18).** A running server holds `pages.ts` and every lib file it
  imports in memory (32 files; `importClosure`), so a change to any of them needs a new process: the first process of
  a start only keeps the server running (`lib/supervise.ts`), the server ends with code 75 once no Save, other
  change, roadmap or eCL read or pull is under way (2 minutes at most), and the next one takes over the same port and
  handed-over run plans, so open pages find it again within seconds and nobody signs in again.
  New code that does not start is said once and tried again (after 3 s, then every 30 s). Only a change to
  `lib/supervise.ts` needs Ctrl+C and a new start; `SPEC_AGENT_V2_SUPERVISED=0` runs one plain process as before.
  **The Dashboard updates by itself (user, 2026-12-18).** It listens to the server's stamps like the table pages
  (`cbLive`; from another computer `/__stamp` is asked every 3 s): `dash` moves with the library, the repo's `at/`
  folder and the readings in the state folder (eBug statuses, AT results, TR versions, To do summaries), `crash` and
  `quality` with what the last two tabs fetch, read again only for the tab that is open. On a new `dash` it asks
  `/boards.json?v=<its version>` (204 while the list is the same) and redraws inside `cbQuiet`, so only the nodes
  that differ are touched and focus, selection, a typed comment, folds and the search stay; version sections and
  feature rows carry ids (`s-…`, `r-…`) so they are kept as nodes, and the first row in view is put back where it was
  when rows came or went above it (`redraw` in `boards-page.tpl`); an open hover menu is waited for. A hidden tab
  asks for nothing and catches up when shown. The 10 s read while a run is going stays. **One build for everyone:**
  the lists are built once and kept until `dash` moves, at most 10 s while a run is going and a minute otherwise
  (a run going quiet, the day turning over), never while a page is writing a change (`boardsLists` in `pages.ts`):
  about 130 ms per view became about 4 ms, and a look that finds nothing new about 2 ms.
  **The AT pages update by themselves too (user, 2026-12-18).** `…/at/data.json?v=` answers 204 while the data is the
  same; the page asks when the table's files, the repo's `at/` folder or the AT readings moved and redraws with
  `cbKeep` (in `pages.ts`, shared with the Dashboard and, as `SPEC_AGENT_V2.keep`, the table pages): the row being
  read stays where it is and every `<details>` stays as the reader left it.
  **A page reloads only for its own script (user, 2026-12-18).** The stamps carry a short hash per kind of page
  (`pageCodes`: its template, for Cases the files `lib/render.ts` is made of, the shared styles and script). A page
  whose hash moved shows the Reload button (the table pages) and reloads by itself once that disturbs nobody: when
  its tab comes back into view, or after 30 s with no pointer, key or scroll, never while text is being typed or a
  dialog or menu is open, with the scroll position kept (`cbFresh`, `cbReload`). Cases and Design hold unsaved edits
  and keep the button (a page can say otherwise with `SPEC_AGENT_V2.busy`); the Dashboard waits for a comment being
  written. Any other scripts change, and a server that started again, only makes open pages read their data again:
  no button.
  **Cases updates in place while nothing is unsaved (user, 2026-12-21).** The page takes new data like the others
  (`review.ts` `/data.json`, `applyData` in `templates/table.html`), the row being read staying where it is inside
  the table's own scroll box; with an edit, a deletion or a new-case note not saved yet it changes nothing and the
  tab bar shows 「Files changed · Reload」 as before. Its own Save coming back is not a change: the button goes on
  saying 「Saved as version N」. New page script reloads it by itself only while nothing is unsaved.
  **A Save from a page older than the table is refused (user, 2026-12-21).** Save sends what the page was built from:
  the approved version of that moment and a hash of the rows file (`src`; edits kept in the browser keep the one they
  were started on). When the version moved on, the page says to reload (the edits stay in the browser); when the
  rows themselves changed, it asks whether to drop the edits for the current cases or keep them for 「Copy
  decisions」. Nothing is written either way (`review.ts` `save`, 409). The template is outside `scripts/`
  (`templates/table.html`): `pages.ts` watches that folder too.
  **Images are sent with `sendFile` (2026-12-21).** A page's server sends a screenshot, a board or its small copy
  with `scripts/lib/send-file.ts`: streamed, with its length and date, and answered 304 with no bytes when the
  browser's copy is still the file. Never `res.end(readFileSync(image))`. Pages are compressed off the server's own
  thread (`sendText`). A page's process stops after 10 minutes without a request, 30 on the hub (`--idle`).
  Measured and left alone: the shared CSS and script as separate cacheable files (about 11 KB of a 129 KB compressed
  Dashboard, for one more request and a second thing to keep in step).
- **One pages server, only what is open (user, 2026-11-06).** `node scripts/pages.ts [--lan]` opens a navigation page
  for every table; a page's process starts on its first visit and stops when idle, and what the pages leave on disk
  is cleared (`scripts/pages.ts` header, `lib/housekeeping.ts`). A second start reuses the running server.
- **`--lan` passcode, optional (user, 2026-11-06; no passcode by default 2026-12-22).** Shared pages ask other
  computers for nothing unless a passcode is set: `--passcode <code>`, or on the hub `hub.ts on --passcode <code>`
  (`--no-passcode` drops it). This computer never needs one (`lib/passcode.ts`).
- **The hub (user, 2026-12-11).** One computer holds every computer's files and hosts the pages, so its Dashboard is
  the complete one. **Files travel by rsync over SSH, never by git** (user, the same day: "it shouldn't be using git
  to sync"; expected on the hub: logs, key images, cases, results, design boards): `node scripts/hub.ts push` sends a
  checkout's `library/` and `at/`, git-ignored files included, `-a -u` with no delete, so a file newer on the hub is
  never replaced; session and pid files, app builds and evidence ZIPs are left out; each push leaves a mark the hub's
  `hub.ts` lists. **The hub's folder** (`hub.json` › `folder`, `~/spec-agent-v2-hub`) is its own clone, not a working
  checkout: sparse, with `library/` and `at/` outside git's hands, so git only keeps the code on `origin/main`
  (`lib/hub.ts` › `pullOnce`, fast-forward only, every 5 minutes from the server) and never meets the synced files.
  **A computer marks itself** (`hub.ts on`: its own `settings.json`, a passcode only if its owner chose one; nothing in git can make a
  hub); **where the hub is, is committed** (`hub.json`: address, SSH account, folder; never a passcode or key).
  `hub.ts serve` runs `pages.ts --hub` from the folder: `--lan` (with that passcode, if any) on the address's port, and
  every Save is refused there (the hub shows, working computers save and push). A plain `pages.ts` on the same
  computer stays that checkout's own server on the next port.
  **One start for both, and while a run is going (user, 2026-12-17).** `node scripts/pages.ts --hub` from a working
  checkout on the hub computer keeps that checkout's own pages and starts the hub's beside them (`hub.ts on
  --with-pages` makes every start do so; `hub.ts autostart on` starts the hub at login and keeps the computer awake);
  a working server never takes the hub's port. **A push is light or full** (`lib/hub.ts` › TIERS). Light: the small
  files and a 480 px copy of each run screenshot (`<run>/.thumbs/`, git-ignored), which Results shows until the
  original arrives. Full: the originals, logs and recordings too. **When** (chosen over "every N cases", which a
  20-second case and a 20-minute one make uneven): light after each recorded case (at most every 2 minutes), after a
  Save and a To do save, every 10 minutes for a feature with a run that recorded something, every hour for everything
  (the last two from a running `pages.ts`); full at each checkpoint and at the wrap-up (step `hub` of `run-log.ts
  finish`). One push at a time per computer; a background push that fails says so once, and `hub.ts` shows the last
  one. **Also sent:** this computer's readings (eBug statuses, TR details, crash, known-bug and released-version
  snapshots, the customer-support readings and suggestion sheets), which the hub folds into its own (`mergeState`: the newest per bug, the newest file per snapshot);
  never settings, tokens, the passcode or the To do comments (typed on the hub's pages, kept there). **Removed
  folders:** a run or eBug batch folder its sender no longer has is moved to `<hub folder>/removed/<date>/` unless
  another computer has it (`tidy`); a file is never taken out of a folder that is still there, so the hub keeps the
  originals a computer cleared under the newest-run rule. A file newer on the hub that differs is named in the push's
  line and kept. The hub's server tidies every 5 minutes and starts again by itself when
  a pull changed its own code (any file it holds, 2026-12-18: *Live pages*); when the pulled code does not start, it
  pulls again before each new try, so a fix on main still arrives. Not built yet: a key limited to the hub's folder for the SSH account, a way in from
  outside the office network, a limit on how long the hub keeps originals; and still: the state folder's data (To do
  summaries and comments, crash readings, known bugs, AT and Skip marks) and runs in progress reaching the hub.
- **Full images where things are compared (user, 2026-11-06).** Coverage boards and Design comparisons stay full quality and
  load in the background behind a small copy; only Design's screen cards use the small copy itself.
- **Usage table stays on top (user, 2026-11-06).** Progress and Design open with the time and plan usage, clear and
  visible on entering the page: make it more compact, never collapse it or move it below the content.
  Design's table lists only runs with design work; spec agent v2 runs that only carried captures share one line pointing to
  Progress, and the five usage tiles sit on one row (user, 2026-12-02: the box had grown to 1.5 screens).
- **Codex usage on Progress (user, 2026-12-15).** A run made with Codex shows its tokens from the run folder's
  `tokens-codex.jsonl`: the tokens tile reads 「AI tokens」 with the total, then a Codex line and a Claude line, each
  with its weighted figure, and every table row gives the same two lines. **A run made mostly with Codex shows Codex's
  % (same day):** the estimate tiles and cells give its share of the Codex plan (「of the Codex plan」, a 「Codex
  plan」 tag in the table; never divided by the seat), a limit the plan does not have shows a dash with the reason,
  the account tile gives the rise of the Codex account's own readings (「2% → 5%」), and the little Claude usage is
  said under each tile as a share of the 6.25× seat. **The estimate's rate is per model (same day, later):** from
  every one-point rise of the reading this computer logged, the approval reviewer's responses left out
  (`lib/codex-usage.ts` › *the Codex plan's limits*); the footnote says how many intervals it rests on. A Claude run with some Codex usage keeps Claude's estimates,
  marked 「Claude only」. A run with no Codex ledger looks as before (`plan-page.ts`, `cbUsageTiles` in `page-shared.js.tpl`).
- **Rounds under way at once are separate runs (user, 2026-12-15).** When `phases.json` › `current` lists two or
  more phases marked `round` (two phones running R5 and R6), Progress never merges them into one 「R5 + R6」 run: the
  run menu has an entry for each, both marked current, the page opens on the first, and each shows only its own
  results, time and usage. Phases of one run (P1 + P2) still share the top of the page (`plan-page.tpl` `splitCur`).
- **Page layout (user, 2026-11-06).** Every tab has the same page width and side gutter (`--gutter` in
  `scripts/page-shared.css.tpl`); Results shows each case in full by default, with Compact list as the option.
- **Usage in a 6.25× seat only (user, 2026-12-10; replaces 2026-12-08).** Every usage strip, table and note (Progress,
  Design) gives its figures as % of a 6.25× Team seat and in no other size: no figure for a smaller account beside it,
  no Seat column, no seat picker in Settings (the seat is fixed; `CB_SEAT` in `scripts/page-shared.js.tpl`, `SEAT` in
  `scripts/lib/settings.ts`). Stored rows keep their `proMultiplier` and are converted (plan-% × it ÷ 6.25).
- **Design tab eBug list (user, 2026-12-08).** One 「[UI] eBugs」 list above the screens: those filed from the design
  check (the screens they came from as plain text, no links) and those filed from spec agent v2 runs; the Dashboard's
  Design bugs figure opens it unfolded (`design/?bugs=1`); open sections stay open across a redraw or reload.
- **Settings › Rules and knowledge (user, 2026-12-08).** `/settings/rules/` (`rules-page.tpl`, `lib/rules.ts`), linked
  from the Settings page and its top bar: what the agent is told and what it knows, read from the repo on every view
  and never changed there. Two views. **Rules:** 「Every session」 (`AGENTS.md`), 「By kind of work」
  (`preferences/<topic>.md`, each folded with its 「Read before …」 line and count), 「Each product's own rules」
  (`library/<product>/profile/`, a one-platform file tagged 「iOS only」), and 「What each skill reads」 (per skill:
  shared files and size, then the files only one platform's work reads). **Knowledge:** every entry of every scope
  (company, product, one feature) grouped by product, then area file or feature, one row per entry (title, then id,
  kind, platforms and tags, the status as a tag: Verified / Not verified yet / Verified long ago / Disputed /
  Superseded), a long body folded, the open inbox items on top. Filters: Product, Platform, Kind (Knowledge only) and
  a search that marks its hits; a box the reader opened stays open across a redraw. Rule and knowledge texts stay
  as recorded (English); the page's own words are in both languages.
- **Skipped roadmap items (user, 2026-12-08).** A roadmap item with no table that the team will not give cases
  (small enough, or another reason, to be tested by hand and filed by hand) is marked skipped, per product and
  platform: 「Skip」 beside its 「No table yet」 line on Agentic runs (this computer only; it asks for the reason,
  optional, and offers an Undo) or `node scripts/skip.ts <product> <platform> "<item title>" [--note "<why>"]`
  (`--off` lists it again). The mark is `library/<product>/skipped.json`, committed (`lib/skipped.ts`); it follows the
  item by its title whatever version the roadmap moves it to, and each platform is its own. On Agentic runs a skipped
  item sits under its version's other items, muted, as 「Skipped · Tested by hand · since 12-08 · <reason>」 with
  「List again」, and the version's heading counts it apart (「3 roadmap items without a table · 2 skipped」). **To do
  leaves it out:** it is not in a card's 「Roadmap items without a table」 figure nor in the facts' `uncovered_items`
  (`skipped_items` names them, so the writer knows not to write a step for them), and marking one makes a summary
  that counted it out of date (「1 roadmap item marked skipped」).

- **Spec questions from slides and DOCX (2026-12-15).** Use `scripts/pm-handoff.html.tpl` via `scripts/pm-handoff.ts` for the portable PM copy. Show priority totals, all-question progress, four combined dropdowns (priority, area, RD assistance, reply status), visible count, reset and synced quick links. Keep evidence and review details collapsed. Each question has a PM reply and an independent RD checkbox. Whitespace alone is unanswered. Update progress during typing and refresh the filtered list on blur. Restore drafts locally per feature and review. Support JSON round trips and a separate export of checked questions with references. Keep question IDs stable across revisions.
