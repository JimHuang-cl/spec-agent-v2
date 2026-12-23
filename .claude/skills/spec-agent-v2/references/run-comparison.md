# Comparing completed runs for managers

Use this by default for a report comparing test processes, optimizations or agents (2026-12-17).
Respect a requested format or audience. A technical case diff can still use `scripts/run-compare.ts` directly.
Table coverage against an older tool follows `spec-agent-v1-comparison.md`. A verification on a TR uses
the QA Report skill. A request for a comparison starts no device work and grants no publishing permission.

## How the manager's example reads

1. **State the result.** Identify product, workflow and platform. Give a conclusion as the headline. In two
   or three sentences quantify the change, time saved or lost per workflow and what happened to quality.
   Use “estimated weekly usage” for a plan share. Reserve “tokens” for an actual token count.
2. **Support it with one table.** What we compared, estimated weekly usage, active testing time and estimated
   cost per round. Group by reader-facing workflow, original process before new, then agent comparisons on the
   same process. Use plain names and the agents in order. Leave round IDs, ticket lists, replay logs and case
   details in the local working files. For different plans show both shares side by side, without a savings claim.
3. **Explain the methods.** One numbered title and one short sentence per change explaining how it worked.
   The example used shorter briefs, carrying eligible known failures, replaying prior actions and testing during
   waits. Check which actually ran in each workflow. Name exceptions and important confounders. Adapt the list
   to the comparison, including regressions or tradeoffs.
4. **Translate into business impact.** When the evidence supports it, show two alternative scenarios side by
   side: potential annual savings at the same volume, and test volume at the same usage. State what would need
   to hold for the sample to generalize. Keep any supplied conservative forecast separate from observed results.
5. **Expose assumptions.** Put adjustments, prices, coverage limits and the source of estimates below the
   figures. Close with the number of distinct runs and dates. Keep the same facts in English and Traditional
   Chinese. The example provides the structure. Its conclusions, prices, multipliers and budget are specific
   to that report.

## Prepare and render

Read `preferences/pages.md`, `scripts/PAGES.md` and each feature's profile and run knowledge brief. Keep
the draft and HTML in the primary feature's git-ignored `comparisons/` directory. Use a fresh name for a new
report. Copy `templates/comparison.example.json` as the starting draft and replace **all** fictional content.

```sh
node scripts/run-compare.ts <before-dir> <after-dir> --json
node scripts/comparison-page.ts <comparison.json> <report.html>
```

- For each pair check build, device, scope, dates and case IDs. Inspect `differ`, `onlyBefore`, `onlyAfter`
  and both `results.csv` files, including Carried, blocked rows, substitutions and changed failure reasons.
  Equal pass counts alone justify only “pass counts held steady”. Include relevant quality changes even
  when they qualify the headline. Compare like scopes and keep platform results separate.
- Enter each run once under a private key in `runs`. Use the matched case totals' `time / 60000` for
  `activeMinutes` (idle gaps over 15 minutes and post-case wrap-up excluded). Keep wall time, waits and
  setup/review outside that window separate. Never apply a full-run weekly estimate to a segment.
- For `weeklyPct`, read the **per-run weekly estimate** from Progress, before display rounding. Use
  `phases[].stats.estW / 6.25` for a Claude Team seat or `phases[].stats.codexWeek` directly for Codex.
  A 5% estimate is `5`. Never use shared account changes or a combined token ledger. Use `null` when
  unavailable. Apply an explicitly supplied adjustment once via `adjustment.factor` with a bilingual reason.
- Give distinct `plan` names to different allowances. Set `monthlyUSD` by plan only from supplied or verified
  fees. Per-round allocated cost = adjusted weekly percentage ÷ 100 × monthly fee × 12 ÷ 52. This is an
  estimate of subscription capacity used. Missing fees leave cost unavailable. Round only for display.
- Each `comparisons` entry names a workflow, bilingual label, and two run keys. Only set `project: true`
  for representative, comparable same-plan reductions. Do not cherry-pick wins when the set is mixed.
  For reduction r = 1 − new / original, potential volume = 1 / (1 − r). For annual savings supply
  `annual.spend`, its currency code and `testingPct`. The renderer uses spend × testingPct / 100 × r,
  showing the low and high scenarios across selected pairs. Omit `annual` without a budget. Omit projections
  altogether where extrapolation is unjustified. Use `notes` for remaining caveats.
- Check the output against the sources and `page-checks.md` in both languages and themes. Give the local
  HTML to the user. Share elsewhere only on explicit request.
