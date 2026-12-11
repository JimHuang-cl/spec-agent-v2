# Rd Procedure

Paths in commands remain relative to the skill root; document links are relative to this reference. Read only this procedure and its applicable linked rules for the current stage.

If the authorized scope includes remote create, upload or PM routing, first read [publication.md](publication.md) and the applicable remote steps in [execution-procedure.md](execution-procedure.md), especially live account/Creator/target/required fields, Save target, durable intent/uncertain outcome and complete readback. Apply RD-specific authorization and receipts from rd-transfer.md: an already-authorized direct create still requires no mandatory HTML checkpoint, QA replay or repeated approval. For an existing BugCode, reconcile/reroute/read back instead of recreating.

- **RD → PM**: preserve source `## 原文`, attach only existing relevant source images, verify PM routing and update source issue/list. No mandatory QA replay or annotation.

Severity authority: read [severity.md](severity.md) and its retained user-supplied image before grading. Record separate functional/ui-ux assessment, supported criterion IDs, rationale, evidence sufficiency and observed remote mapping in severityAssessment. Missing/insufficient assessment stays reviewable but cannot be filed. No fixed 2 Major and no automatic downgrade to S3 for missing evidence. Preserve assessment/mapping in local published records and verify actual remote readback.

1. Read [profiles.md](profiles.md) and [batch-format.md](batch-format.md). Identify findings, source evidence, current product/version/full build/TR/eBug template, Creator, method and output destinations. Record sourceRelease for an identified tested source; a declared subsr requires matching masterRouting. For SubSR findings, resolve the corresponding same-family/build MasterSR TR while retaining actual source SKU/SubSR/TR (profiles.md). Prefill choices established in this session; collect unresolved material questions together.

2. Reconcile every source finding to draft, known, hold, withdrawn or non-bug, preserving split/merge mappings and reasons. Search local records and the live product pool before drafting and before submission; include matches across the applicable product lines named in its profile. Search failure is unknown, not proof of no duplicate. Known or withdrawn issues are never automatically recreated.

HTML review is optional for RD verbatim transfer. Only when review is requested or needed for the current approval scope, prepare batch.json and run scripts/batch.ts review; keep review.html and its same-stem .assets together. For explicitly requested full offline review acceptance, read [offline-review-audit.md](offline-review-audit.md); browser visual acceptance remains pending. No mandatory HTML checkpoint is added to an already-authorized direct RD create.

- RD original → PM: read [rd-transfer.md](rd-transfer.md), use `scripts/check-transfer.ts` to check original bytes/title/severity, then authorized direct create/PM routing and `scripts/record-rd-transfer.ts` for source/parent writeback. No QA bundle or native replay is added; optional HTML review uses the same batch tooling.

RD titles retain [AIAgent] under exclusive-v1; never combine [AIFound]. Preserve original Description bytes and [RD Filed] / applicable classification as defined in rd-transfer.md.
