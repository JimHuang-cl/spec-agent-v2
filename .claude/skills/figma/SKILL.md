---
name: figma
description: Figma work for a product feature, on its own or beside spec-agent-v2, in two branches. Source reads the full data of a feature's Design Figma boards (every node's geometry, styling, text runs and fonts, components, variables and styles, flow arrows, and a cropped image per screen) in a few read-only use_figma calls, Design files only. Conformance (the design check) compares the app with the Design screen by screen: it reaches each screen through the spec agent v2 rows that already do (else the Design's own arrows), captures it on the phone, checks arrival, missing text, truncation, wrapping, padding and centring in each box, borders, gaps between buttons, font size, fill and text colour, icon controls, and by default also each text's words and place against Figma (the standard check, without words and places, when the user asks for it), settles a builder and an independent reviewer pass, shows the result on the Design tab with per-item decisions, drafts the eBug list and rechecks earlier bugs on a new build. Everything another computer needs is committed. Use when someone asks to pull everything from Figma for a feature, needs pixel-level Figma data, or asks whether the app matches the Design / Figma (UI conformance, design check, what the Figma Agent does). Not for the spec agent v2's control and arrow inventory (spec-agent-v2).
---

# Figma

**Before starting (2026-12-08).** Team preferences: `preferences/figma.md` (repo root; read it first).
Knowledge is read before a design check and new facts are parked (*Domain knowledge*, below).

Two branches over one read of the Design file. Read the reference the task needs.

| Branch | Read | For | Main command |
|---|---|---|---|
| **Source** | `references/source.md` | Reading the Design boards (every node, styling, arrows, board images) once; later reads touch only changed boards | `scripts/figma-rest.ts` (default: REST + one `use_figma` call); `scripts/figma-source.ts` (use_figma only, on request) |
| **Conformance** | `references/conformance.md` | The design check: route, capture, check, two review passes, decisions, eBugs, recheck on the next build | `scripts/design.ts` (`status` names the next step) |

Conformance makes **no Figma call of its own**: every Figma value it compares comes from the source read.

`references/conformance.md` is the design check's index: the flow, the files, and each numbered section (§1 – §6)
in a few lines. Read the stage file for the step at hand, not all of them:

| File | Holds |
|---|---|
| `references/conformance-plan.md` | §1 Plan (source read first, routes, *What counts as a screen*), §1b Scope review |
| `references/conformance-capture.md` | §2 Capture while running (automatic captures, *All or again*, a design pass) |
| `references/conformance-check.md` | §3 Check (rule set, *Standard check, on request*, the candidates and how each is measured) |
| `references/conformance-android.md` | Android for §2 and §3: the app's own view data, secure screens, `android-viewdump.ts` |
| `references/conformance-review.md` | §4 Two review passes and settle, §5 Decisions and eBugs |
| `references/conformance-design-tab.md` | *The Design tab*: views, cards, time and plan usage |
| `HISTORY.md` | Why each rule exists (the feature, board or run that showed it); not needed to do the work |

**Product profile.** This skill is product-neutral; a product's own rules for it are in
`library/<product>/profile/`. Before starting, run `node scripts/profile.ts <product>/<feature> figma` and follow
what it prints; where it differs from this skill, the profile wins.

## One feature folder, shared with spec-agent-v2

Both skills keep a feature's files in the same place, `library/<product>/<feature>/`, so neither reads or captures
what the other already has:

| What | Where | Shared in git |
|---|---|---|
| Design link and page | `specs/<set>/extracted/figma-frames.json` › `files.design` | yes |
| Board images (1 px = 1 pt, 256 colours) | `specs/<set>/extracted/figma/<board>.png` + `shots.json`: the spec agent v2's coverage page and the source read use the same file | yes |
| Source read | `specs/<set>/extracted/figma-source/design/`: `source.json` (which route read last), `hashes.json`, `scope.json`, and `rest/boards/*.gz` + `rest/extras.json` (REST route) or `responses/` (use_figma route) | yes |
| Expanded Figma data and crops | `…/figma-source/design/out/` | no: rebuilt from the committed files, by `design.ts` itself after a pull |
| Design check plan | `<platform>/design/plan.json` | yes |
| Captures, results, verdicts | `<platform>/runs/<run>/design/` (a 750 px copy of each capture included) | yes |
| Full screenshots and sheets | `<platform>/runs/<run>/screenshots/design/` | no (local, like every run screenshot) |

So a computer that pulls the repo works on any step with no Figma call and none of the phone's files: it rebuilds
`out/` in seconds, crops from the shared board images, and checks, reviews and shows runs from the shared copies.
Commit what each step writes (the tables above and in each reference say what).

## On its own, or with what the spec agent v2 already has

- **What the spec agent v2 has is used first.** Its Design link, board images and their fingerprints (an image the
  spec agent v2 keeps current is never captured again), its inventory (icon controls), its rows and their traces (the
  route to each screen), its latest results (which row to prefer), its runs and run rules, and its eBug flow.
- **On its own.** For a feature the spec agent v2 has not read, `figma-source.ts <product>/<feature> init <Design link>`
  records the link in a new spec set (no spec files needed), then the source read and the design check run as usual:
  routes come from the Design's own flow arrows (a state drawn beside a reached screen goes through that screen), and
  a design pass walks them. A first run needs the product's app ids (`library/<product>/product.json`, README ›
  Adding a product) and the phone setup in the README.
- **When both exist**, a Design screen only the Design's arrows reach is a **gap** in the spec agent v2 table, fixed by the
  analysis (`preferences/analysis.md` *What the repo is for*); the design check never writes rows. Never edit `cases.csv`,
  `requirements.md` or the inventory from here.

## One Design file, several features

Two features can be drawn in one Design Figma (a shared shell, each feature's own screens). The check is matched to
its features, never put in a folder no table reaches (user, 2026-12-08; `scripts/lib/design-home.ts`):

- **Before a check on its own**, `figma-source.ts … init` looks for features whose spec sets already name the Design
  file (`figma-frames.json` › `files.design.fileKey`). One feature → run the check on that feature. Several → the check
  runs once in a **design home**: a feature folder with no table whose `feature.json` › `design_for` maps each served
  feature to a regex on the screen names only it has (`init … --home` writes the map with empty patterns). A screen
  no pattern matches is shared by all. Set the patterns from the features' own rows (which kinds of screens each
  table tests), show the user the split, and only then review the plan's scope.
- **Each feature sees its part.** The Dashboard's Design column and Design bugs, and each feature's Design tab, read
  the home kept to the feature's screens and the shared ones; a decision saved on either tab goes to the home, so a
  shared screen is decided once. `design.ts` on a served feature stops and names the home: every design command runs
  on the home. A feature with its own `<platform>/design/plan.json` keeps its own check.

## Domain knowledge

The feature's domain knowledge (CyberLink, product and feature entries, kept by the **domain-knowledge** skill) is
read, not written, here: before a design check, `node scripts/knowledge.ts <feature> <platform> --for analysis --tags
<screen or area words>` once. Its terms name the screens; a `decision` that rules a difference acceptable (a copy or
currency the PM accepted) keeps that item off the eBug list; a quirk explains a capture that came out wrong. Knowledge
someone gives during a design check goes to the domain-knowledge skill afterwards; during a spec agent v2 run it is parked
in the inbox (spec-agent-v2 `run.md`, *Knowledge during a run*).

**After a design check on a device (2026-12-10).** Its last step, once its result is on the Design tab, is the
`whats-next` refresh of that product and platform's 「To do」 summary (one fresh subagent briefed "Refresh the To do
summary of <product> <platform> per the whats-next skill"), as after every test on a device.

## Before any Figma call

1. **Design Figma links only** (user, 2026-10-30). The file is `files.design` (`fileKey`, `page`) in the spec set's
   `extracted/figma-frames.json`, read through `figma-design`; `figma-source.ts` refuses any other role. PM and MX
   Figma files keep spec-agent-v2's inventory reads.
2. Follow `preferences/figma.md` › *Figma access*: `whoami` on `figma-design` first, never switch accounts by hand, never use a
   claude.ai Figma connector. Without the sign-in, say so and stop the source branch; conformance still runs on the
   committed read.
3. Quota is small. The default route (REST + one `use_figma` call) costs 2–3 REST calls and 1 MCP call per read; on
   the use_figma-only route (on request), plan calls first, chunk calls and screenshots only for boards whose
   fingerprint changed and whose shared image is not current. Stop (do not retry in a loop) when a quota runs out.
4. The REST route needs qa-dm's personal access token on this computer (README Setup 5; `FIGMA_TOKEN`, the keychain
   item `com.cyberlink.figma-retrieval`, or `~/.spec-agent-v2/figma-token`). Without it, say so and use the use_figma-only
   route. Never print the token or put it in a file in the repo.

## Standard or full check

The design check is the **full** one by default (user, 2026-11-19): besides layout, size, weight and colour it also
holds a text's words (`copy`) and its place on the screen (`position`). When the user asks for the standard check,
which tolerates other words and a text's own absolute place (user, 2026-11-06), run `design.ts … check <run>
--standard`; the run then stays standard until `--full` (conformance.md › *Standard check, on request*).

## Pages

The design check is the **Design** tab of `scripts/pages.ts` (`/design/`, beside Cases, Progress, Results and
Coverage, same language switch); `node scripts/design-page.ts <product>/<feature> <platform> [--serve]` serves or
writes it on its own. Its **Plan** view shows what the check covers before any capture (boards read, each screen's
route and flags, what is measured and what is not) and takes the user's Include / Exclude per screen or board
(`design.ts … scope`); its **Results** view has one small card per screen coloured by status, and the comparison
opens on click, so the grid stays short. A **Time and plan usage** table above both is the Progress page's table for
the design check's work, live while a run works (conformance.md › *The Design tab*).

## Tests

`npm test` runs `scripts/test/design.test.ts`: a synthetic feature with every kind of difference planted, run
through every command (routes with and without a spec agent v2 table, check, Android sources, recheck, shared copies on a
computer without the phone's files, settle, decide, eBug list, status, the page, automatic captures and the Design
tab's token use, and the source read's scope, stale
returns, shared board images and size check). Run it after changing any of these scripts.
