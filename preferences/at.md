# Team preferences: Tables to AT

Read before converting a table to AT or reading an AT repo. Part of the team's standing rules (`AGENTS.md` › *Team preferences* is the index and holds
the rules for every session). Each rule is one line: what to do, and where the full rule is; **read the file a line
names before doing the work it covers.** Who asked and why: `AGENTS-HISTORY.md` (same title). Used by: `at-conversion`.
Add a new rule here dated, in one line, and put the full rule in the skill or reference file that applies it.

Pointers: *overlay* = `ebug-tr-filer/references/spec-agent-v2-overlay.md`; `conformance*.md` and `source.md` are under
`figma/references/`, `verify.md` and `evidence.md` under `qa-report/references/`, `owner.md` and `entry.md` under
`ebug-draft-generator/references/`; other files are under `spec-agent-v2/`.

- **Tables to AT (2026-12-01/03).** A finished table (Android; iOS since 2026-12-08, next line but one) is converted with the `at-conversion` skill
  (`scripts/at.ts`): ask which priorities (P1, P2, P3 or a combination) when not said; cases that failed in the run
  are always included; MUI rows and design checks are never converted; locators come only from what runs recorded
  (`actions.jsonl`: runs call `case <ID>` at every row and prefer `id` / `lbl` over `tap X Y`); files go in
  `at/<platform>/<product>/<feature>/` at the repo root (2026-12-04), and nothing is copied into the AT checkout or marked as AT until the
  user says so; test files come only from the product's AT material album, `product.json` › `at.material`
  (2026-12-04, `at-conversion/references/code-android.md` › *Test files*) (`at-conversion/SKILL.md`).
- **AT chains link only actions (2026-12-07).** In converted AT code a `Check …` step is no link of the dependency
  chain, so a failed check skips nothing; positional presses never become invented XPath axes; first-use screens of the
  AT phones are closed where the module asks them passed (`at-conversion/references/code-android.md`).
- **AT references per platform, per framework and per feature (2026-12-08; frameworks 2026-12-15).** A table is
  converted with the references of its own platform and of its product's AT framework there (`product.json` ›
  `at.<platform>[].framework`: Android `pom-chain` → `code-android.md`, Android `scenario` →
  `code-scenario-android.md`, iOS `recorder` → `code-ios.md`, iOS `pom-chain` → `code-pom-chain-ios.md`, with
  `checklist-<platform>.md`; `at.ts … --platform` writes and checks all four; a framework on a platform it was
  never read on has no shape and `at.ts` refuses its `code`, never writing another suite's shape)
  and the product's profile for that platform (`profile/at-conversion.<platform>.md`), and each feature is written
  against its own slice of the product's AT reference (`node scripts/at-reference.ts <product>/<feature> <platform>`,
  read from the team's AT repo into `library/<product>/profile/at/<platform>/`; no test data or credential is
  copied; a locator the reference shows counts as recorded) (`at-conversion/SKILL.md` › *Platforms*, *The feature's reference*).
- **AT results linked by themselves (2026-12-04).** A converted table's Regression (AT) row links itself to the suite
  launch's folder named exactly as its `at/<platform>/<product>/<feature>/code/tests/<folder>`; never by a similar name (`scripts/PAGES.md`).
- **AT results from an Allure report (2026-12-18).** A suite whose Jenkins job publishes Allure (`product.json` ›
  `at`: `jenkins`, `source: allure`, `suites[].allure_suite`) shows one line per Allure suite; a converted table is
  the sub-suite its scenario file names, counted only by its own stories where it shares the file with the team's
  tests (`scripts/PAGES.md` › *Allure suites*, `lib/at-results.ts`).
