# P0 evidence review — 1.14.0

For new/materially revised QA issues set `evidencePolicy: "semantic-v1"`. Unmarked history remains compatible but does not claim new-policy acceptance. Do not opt new work out or rewrite published receipts. RD verbatim transfers retain their original rules and must not claim QA replay.

Before final review inspect native replay evidence and authoritative Expected sources. Record reproduction.semanticReview using SemanticReview in scripts/semantic-review.ts: descriptionSha256, build, claimSha256, verdict, reviewer, reviewedAt, observation and assets. Compute claimSha256 with semanticSubjectHash(issue) after inspecting the exact Description, replay, starting state, step provenance and Expected references. Computing a hash is not a review.

Every replay.evidenceRefs and expectedSourceRefs needs one asset: exact ref, local path relative to batch base (absolute supported), sha256, scope actual/expected, real frame/time/page/line locator. Actual evidence needs its observed full build. Save remote Expected sources as provenance-bearing local snapshots. Only record supported when observed; contradictory/unknown cases remain unresolved until reconciled. Missing/stale reviews, duplicate bindings, wrong builds and changed bytes become batch admission gaps. Existing batch snapshots bind reviewed metadata/assets; exact-text approval and publication rules remain intact.

This verifies recorded judgments and bytes, not automatic vision or a new human approval. It grants no product run, filing, upload, cleanup or QR permission.

Paired offline acceptance from this skill folder (PowerShell):

```powershell
$env:PDR_VERIFIER_ROOT = '<actual verifier skill folder>'
node --import tsx --test tests/verifier-bridge.test.ts
```

Uses real Creator Source ZIP functions and selected Verifier CLI: original/relocated Unicode space paths, zero-byte project, changed media, remote Description drift, cleanup sidecar, wrong identity and no-overwrite. Without the variable six bridge tests explicitly skip; ordinary Creator use has no new Verifier/Python dependency. 1.14.0 retains the existing handoff schema; semanticReview is historical metadata only. Imported current result remains NOT RUN/0.
