# Design check: the Design tab

Part of the design check (`conformance.md`): the page that shows the plan, the results and the design check's time
and plan usage. The scope review on its Plan view is `conformance-plan.md` §1b; decisions are `conformance-review.md` §5.

## The Design tab

`scripts/pages.ts` (`/design/`) or `design-page.ts --serve`, with two views: **Plan** (the scope review, §1b) and
**Results**: one card per Design screen, coloured by status
(**Differs**, **Question**, **Unreviewed**, **Matches**, **Not captured**, **No route**), filtered by board and kind of
difference. A card opens Figma and the app side by side (click either to see it full size over the page, with its
boxes; boxes can be hidden; clicking a box or an item selects both) with the
build, the route (row, or Design path and any gap), an arrival warning, the recheck, and every difference boxed on
both sides with its verdict and decision buttons. Info items stay folded. Every computer that pulled the repo sees
both images: the shared board images and the shared capture copies.

**Time and plan usage** (user, 2026-11-04): above both views, the Progress page's table (wall, test,
idle gaps, Claude tokens, the token-rate estimate and the shared account total as shares of a 6.25× seat, and what fell
outside), one row per run folder with design work, figured by the same code (`scripts/lib/usage-estimate.ts`
`spanStats`: the same price weights, `usage-calibration.json` estimate and the run folder's `tokens.jsonl` ledger). Design work is the messages of sessions naming the run folder
inside the design check's active spans: `design/activity.log` (every `design.ts` command on the run writes a line) and
the first sight of `compare` / `builder` / `reviewer` / `findings.json`; for a design pass on its own, also the run's
own activity (captures, taps). A spec agent v2 run's automatic captures cost nothing of their own, so under such a run the
panel shows that run's own figure (the same as Progress, not to be added). Served live, the page polls `usage.json`
every 10 s and redraws only the panel. A review subagent starts with `design.ts … status <run dir>`, which marks the
start of its span.
