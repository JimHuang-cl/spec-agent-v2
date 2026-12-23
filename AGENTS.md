# spec-agent-v2 — agent instructions

This repo turns CyberLink product feature specs (PowerDirector first, any product with specs) into reviewed test-case tables, one per feature and platform.
Follow the skill in `.claude/skills/spec-agent-v2/SKILL.md` and the `references/` file it names for the task. The
repo also carries its own `ebug-draft-generator` and `ebug-tr-filer` skills for filing failures found while running a
table; their spec agent v2 overlay (`ebug-tr-filer/references/spec-agent-v2-overlay.md`) comes first. A finished table is turned
into an AT checklist and AT code with the `at-conversion` skill. Edit skills only under
`.claude/skills/`, then run `node scripts/sync-skills.ts` to copy them to `.codex/skills/` (`check.ts` warns when the
two differ).

**Skill provenance (2026-12-11).** Unchanged historical receipts, corpus examples and source snapshots explicitly
catalogued by canonical-text SHA-256 in `scripts/skill-provenance.json` are data, not current instructions. The lint
checks all new instruction files and rejects changed/missing provenance. Never catalogue an active rule or a
`SKILL.md` entrypoint as provenance to bypass neutrality; current product rules still belong in product profiles.

**Products.** The skills are product-neutral: they name no product, feature or ticket (`node scripts/skill-lint.ts`;
`check.ts` warns). What one product's team does differently lives in `library/<product>/`: `product.json` (app ids,
eCL names, ticket prefixes, QR template, languages) and `profile/` (`preferences.md` for its standing rules,
`<skill>.md` for its rules on one skill). **Before any work on a feature, read its product's profile:**
`node scripts/profile.ts <product>` (add the skill's name for that skill's part). Where the profile differs from a
skill or from the preferences below, the profile wins.

- The approved table for a feature is `library/<product>/<feature>/<ios|android|pc|mac>/cases.csv`. Treat it as the correct answer
  for that feature; change it only through the review page's Save or an explicit user request.
- Keep this repo independent from the exploration-test folder, the spec agent v1 repo and other QA tools. (One user-approved
  exception, 2026-11-03: a one-time copy of the exploration knowledge bases into `knowledge/sources/`, see below.)
- Table rows are written in English.
- Scripts are TypeScript run directly with Node ≥ 22.18 (types are stripped, not checked). Keep new scripts in
  TypeScript and run `npm run typecheck` after changing any script.
- Each feature lives in `library/<product>/<feature>/` (see its generated `README.md`): `specs/<date>/` holds every spec set
  received (original files git-ignored; `spec-set.json` and `extracted/` text kept), and `ios/` / `android/` hold
  the platform tables. Never put spec files anywhere else.
- **Old name (2026-12-03).** This repo and its main skill were called `spec-casebook`, in speech "the casebook", until
  2026-12-03; it is now **Spec Agent v2** (repo and skill `spec-agent-v2`). When someone says "casebook", "the casebook"
  or "spec-casebook", they mean this repo, its tables or its `spec-agent-v2` skill: act on it under the new name and
  write the new name. "Spec agent" with no version, or "Spec Agent v1", is the earlier, separate tool. The old state
  folder and environment variables still work (`scripts/lib/legacy-names.ts`; README › *Moving a checkout from the old
  name*); nothing new is written under the old name.
- **Old layout (2026-10-29).** The library was `library/<feature>/` before 2026-10-29. If a checkout still has a
  folder straight under `library/` that holds `ios/`, `android/` or `specs/` (e.g. `library/ai-mini-drama/`), it is a
  pre-move checkout's local files: before any other work, tell the user and move them as README › *Moving a checkout
  from the old layout* says (`rsync` into `library/<product>/<feature>/`, then remove the old folder), and have them
  restart any review or pages server with the new ID.
- The review server (`scripts/review.ts`) and the page server (`scripts/pages.ts`: review, plan and coverage on one
  address) are local processes the user may be using; do not stop them unless asked, or until the user says they
  saved (*Page servers after Save*, below).

## Team preferences

Standing rules from the team's sessions, kept in the repo (not in any one person's local agent memory) so everyone who
clones it, in Claude Code or Codex, works the same way. Each rule is one line: what to do, and where the full rule is.
**Read the file a line names before doing the work it covers.** The longer wording of every rule (who asked, the
incident, the ticket) is in `AGENTS-HISTORY.md`, which is not loaded by default.

**The rules are kept by topic (2026-12-08), so a session reads only what its work needs.** The rules for every
session are below; the rest are in `preferences/`, one file per kind of work. **Before starting a kind of work, read
its file** (each skill's `SKILL.md` names its own at the top; the Dashboard's Settings › Rules and knowledge shows
them all):

| Before | Read |
|---|---|
| Drafting, reviewing, deduping or filing an eBug, and any eBug step of a run wrap-up | `preferences/ebugs.md` (15 rules) |
| Reading a spec, writing or changing a table or its drafts, MUI rows, and taking in domain knowledge | `preferences/analysis.md` (21 rules) |
| Any Figma read, the control and arrow inventory, and the design check | `preferences/figma.md` (19 rules) |
| Planning or running any segment on a phone, a recheck, or a phase wrap-up | `preferences/runs.md` (32 rules) |
| Verifying bugs on a TR or writing a QA Report | `preferences/qa-reports.md` (9 rules) |
| Making an HTML page or run comparison report, changing the Dashboard, To do summaries or roadmap | `preferences/pages.md` (33 rules) |
| Converting a table to AT or reading an AT repo | `preferences/at.md` (5 rules) |

Add a new standing preference dated, in one line, and put the full rule in the skill or reference file that applies it:

- every product, every session → *Every session* below; every product, one kind of work → its `preferences/<topic>.md`;
- one product only → `library/<product>/profile/preferences.md` (or `profile/<skill>.md`, `profile/<skill>.<platform>.md`
  for one platform);
- how a page or the Dashboard looks and behaves → `scripts/PAGES.md` (read it before changing a page);
- why a skill's rule exists (the incident, the ticket) → that skill's `HISTORY.md`.

Pointers: *overlay* = `ebug-tr-filer/references/spec-agent-v2-overlay.md`; `conformance*.md` and `source.md` are under
`figma/references/`, `verify.md` and `evidence.md` under `qa-report/references/`, `owner.md` and `entry.md` under
`ebug-draft-generator/references/`; other files are under `spec-agent-v2/`.

### Every session

- **No comments on existing eBugs (2026-10-21, until lifted).** Never comment on, reopen or reject the fix of an
  existing ticket; rechecks and fixed tickets are listed for information only; `ALLOW_ECL_COMMENT=1` only when the
  rule is lifted (overlay rule 6).
- **Request ledger (2026-10-21).** Every request about a feature's tables or runs goes into
  `library/<product>/<feature>/requests.md` the same session with the next REQ ID (`analysis.md` › Standing inputs).
- **Each platform is its own feature (2026-12-08).** iOS and Android (PC and Mac) tables are independent: a spec,
  ticket (its project's platform, e.g. `PDRIOS-…` = iOS), comment, ruling, answer or finding for one platform changes only its table; the only link
  is a new table starting from the other's rows. A new feature with no platform named still gets both tables of the
  pair; knowledge entries take `platform: pc | mac | desktop | all` (`both` stays iOS + Android) (`SKILL.md` step 0).
- **QA app resets (user, 2026-12-15).** In any requested QA task in this repo, app-data resets, uninstalls and
  reinstalls of the app under test are preapproved across products and platforms, including the QA iPhone.
  Keep requested builds, pull logs first and restore setup. Never uninstall WDA or reset the entire device.
  Product purchase rules still apply (PowerDirector uses only Google Play test sheets). See `preferences/runs.md`.
- **Pages shown to the user (2026-11-12).** Opened from the local pages server (`node scripts/pages.ts`) in the
  browser pane, never as a `file://` copy; the agent's own look uses `get_page_text` / `read_page`, or a tab it
  closes before the turn ends.
- **A server the user started is theirs to restart (2026-12-11).** A pages or review server the user opened
  themselves in a terminal is never restarted or stopped by the agent, and the agent does not offer to: when a
  change needs a restart to take effect (server code or a library it holds in memory), say so in one line, with
  what will not show until then. Servers the agent started for its own check are its own to stop.
- **One-off HTML pages (2026-11-05).** A local file, not an artifact, never on the Desktop:
  `library/<product>/<feature>/comparisons/<date>_<topic>.html` (git-ignored).
- **What the repo can do (2026-12-02).** `/capabilities` lists every capability, what it needs and this computer's
  readiness; a new or changed skill updates its card, the script's `CAPS` and README › *Skills*
  (`capabilities/SKILL.md`).
- **Knowledge on every piece of work (2026-12-08).** Before work on a feature, read its knowledge brief
  (`node scripts/knowledge.ts <product>/<feature> <platform> --for <analysis|run|ebug|verify|at>`); whenever the
  work shows a fact no spec states (how the app behaves, a debug switch, a quirk, an id, a ruling), park it the same
  turn (`knowledge.ts <product>/<feature> inbox add "<text>" --from "<who, where>"`) and have the inbox processed at
  the wrap-up (`domain-knowledge` skill). Each skill says where in its steps.
- **Read only your platform's files (2026-12-08).** Where a skill has per-platform references (`run-ios.md` /
  `run-android.md`, `code-ios.md` / `code-android.md`) and a product per-platform profile files, read the table's
  platform's and pass `--platform` to `profile.ts`; `scripts/skill-lint.ts` keeps one platform's detail out of the
  shared files.

### Storage and git

- **Run screenshots stay local (2026-11-06).** Never commit or push a run's screenshots, not even small copies.
- **Run folders on disk (2026-11-06, automatic 2026-12-17).** `scripts/runs-storage.ts` measures them and clears what
  changes no evidence (unzipped log copies, identical files). The agent runs both clean-ups itself, without asking,
  when a run finishes: `logs <product>/<feature> --apply` then `dedupe <product>/<feature> --apply` for that feature,
  never while another run of the feature is still being written, and reports the size freed. It is the wrap-up
  step `storage`, which `run-log.ts <run dir> finish` asks of a run started 2026-12-17 or later. Apart from the next
  rule, screenshots are never removed or converted without the user's decision.
- **Local run media: newest run only (2026-11-20/24).** Keep media only for the newest run in each `runs/`: the newest
  full run plus any recheck, verify or design run made after it (an aborted run with no media doesn't count); when
  that full run is partial, the newest complete full run keeps its media too (MUI rows are not part of a full run).
  When a run finishes, move each older run's images, video, audio, archives, app builds and files over 1 MiB to the
  Trash under `run-media-prune-<YYYYMMDD>/pdr-spec-agent-v2/`, keeping the layout and the small text files. Never
  trim Git-tracked files, a run still being written, `_`-prefixed folders, `ebugs/`, `specs/` or Figma sources.
  Report what moved and its size; the user empties the Trash.
- **APK cache (2026-11-20).** `~/.spec-agent-v2/android/apks/` keeps the two newest builds; older ones go to the Trash once
  a newer build is installed for a run.
- **What never gets pushed (2026-11-04).** Run `node scripts/pr-check.ts` before every push or PR and fix each
  blocker (git-ignored files or `add -f`, credentials, files over 5 MB, whole exports from other tools, a hand-edited
  `cases.csv`); rebase on `origin/main` first (README › *Before you push or open a PR*).
- **Commit and push (2026-10-27; nothing left over 2026-12-01).** "Commit and push" (or "push") pushes to `origin`
  right after the commit with no second confirmation; a plain "commit" stays local. Every change and untracked file
  in the working tree is decided: committed, discarded (moved to the Trash, never `rm`), or made local by a
  `.gitignore` rule; only a running task's files are left alone and named, and the push ends with `git status` empty
  except for those.
