# Consolidated capability checklist

All rows are local to this skill. Legacy skills are preserved unchanged. Historical corpus examples remain source data, not instructions or current approvals.

| Capability | Implementation / reference | Validation |
|---|---|---|
| Product/version, exclusive AIAgent or exploratory AIFound, RD Filed | spec-agent-title.ts, batch.ts; profiles.md | batch title matrix and isolated CLI checks |
| Functional/UI-UX S1–S4, rationale, independent insufficient evidence, exact remote mapping | severity.ts, severity.md and original image | severity.test.ts; missing/mismatch/bulk-change gates |
| Concise title/body, source quotations, content tags, statistical guidance, worked examples/lessons and optional corpus lookup | writing.md, writing-* references, optional authorized workspace corpus | local writing examples through check-draft.ts; workspace corpus remains unchanged and is excluded from sharing |
| Actual/spec/text/highlight/fixture copies, readable names, individual upload order, per-file limit, red-box inspection | prepare-ebug-materials.ts, highlight.ts; profiles/local-tools | isolated PNG/text/fixture and no-overwrite tests |
| Exact YAML Test Case/Claim provenance and exact/related_only remote scope | prepare-ebug-materials.ts; publication.md | isolated valid contract and invalid Claim rejection |
| Source reconciliation, holds/known/withdrawal, exact-text HTML, read-only batch filters, conversation-bound internal authorization | batch.ts; batch-format.md | batch.test.ts incl stale bytes, finding accounting and holds |
| Dedupe, target TR/Creator, browser/optional explicit API, uncertain-create reconciliation and lifecycle ledger | publication.md, SKILL workflow | procedural pre-submit/readback gates; no live submission claimed |
| Ordinary manifest/draft/published record, actual URL/severity/readback, history preservation and title synchronization | record-published-ebug.ts | isolated record, IF3 code and actual-vs-unknown observations |
| Direct RD original→PM, optional source images/no forced QA bundle, exact source bytes | check-transfer.ts, rd-transfer.md | isolated original-preserving transfer and altered-body rejection |
| RD source/parent writeback, complete grading metadata and actual routing/severity, idempotence | record-rd-transfer.ts | original-without-final-newline, routing-failure, retry and duplicate-code tests |
| Optional requested KB/Word/statistics; compatible downstream verification records | publication.md | compatible field/history checks; specialist output remains optional |
| Self-contained packaging / old skills untouched | all relative script imports local; local runtime dependencies only | isolated single-folder execution, archive hashes and old-folder hash inventory |

External browser/API behavior, attachment limits and current template values require authorized live inspection. Tests use synthetic fixtures and do not certify native reproduction or remote publication. Node/tsx/yaml and documented browser controls are runtime prerequisites; optional media conversion uses an available local tool. Optional fix verification/document/sheet/test workflows are outside filing and do not require installing the old eBug skills.

Acceptance regressions are in acceptance.test.ts: partial updates preserve IF3 identity/URL/history, actual remote option readback and discrepancies; new records require actual URLs; missing release labels are explicit; staged names cannot collide; Description/spec bytes and copy hashes survive; invalid boxes/limits/contract traversal/truncated PNGs are rejected; post-publication RD recording retains grading gaps without weakening pre-submit gates. batch.test.ts also checks RD counts/brace text are consistent with direct transfer. Local HTML interactions and archive-isolation results are recorded in the workspace acceptance report, not as product Evidence.

Optional ZIP delivery and separate original recording: archive.ts / batch.ts / review-card.ts and attachment-delivery.md; tested for exact stored/deflate bytes, unsafe/corrupted/duplicate member rejection, member/source changes, stale approvals, recording hashes/time indices and standalone downloads.

BF-045 publication lessons: publication.md and examples/bf045-publication.md cover inherited Profile overwrite/save authorization, immediate scoped dedupe, transient post-create reconciliation, exact rendered text, authoritative Attachment links, fresh byte/hash readback and compatible history-preserving records. publication-receipt.ts plus optional recorder binding are covered by publication.test.ts (stale Profile fields, newline changes, missing/extra/duplicate/corrupt downloads, uncertain dedupe and fail-before-write).

MasterSR routing and consolidated review header: master-routing.ts / review-header.ts, profiles.md, routing-guide.test.ts and batch.test.ts verify family/build/target conflicts, approval invalidation, account/transport display and draft/known counts. Optional step-labeled navigation video: video-guide.ts preserves full source span/order and original hash, accepts acceleration only for reviewed unchanged waits; review-card.ts prioritizes derivative with separately retained original, and batch checks both byte hashes. Real BF-045 probe/decode and remote upload/download receipts stay in workspace output, not the distributable skill.

Full-audit regressions additionally cover explicit SubSR missing/self/inconsistent routing, known-row gap-filter exclusion, read-only controls and conversation account/review/digest gates, recorder current TR and six-file Markdown/history, and guide receipt original/output duration separation. VM checks do not certify browser layout.

Launcher refinement regression: routing-guide.test.ts validates4x reviewed idle with1x initial/input guards, immutable original plan and downstream chapter remapping. Optional local candidates remain distinct from existing remote attachment receipts.

Launcher full-audit regression: guideChapters/guideRecordingGaps bind chapter labels, order and times to the speed plan, detect old pre-Launcher indices and inconsistent original/derived duration, and tolerate bounded frame rounding.

Existing-ticket guide sync: guide-sync.md / guide-sync.ts and optional record-published-ebug.ts binding preserve before-plus-added files, complete original identity, exact new-guide index comment, fresh download byte checks and immutable history. guide-sync.test.ts covers preservation/corruption, comment/index/Description mismatch, ticket binding, idempotence and no invented flags. Historical BF-045 outcome is examples/bf045-guide-sync.md, not execution authority or a seven-file requirement.

Existing-ticket user-log supplementation: pdr-diagnostics.md, diagnostic-maintenance.ts, diagnostic-maintenance.test.ts; distinct internal/executable build association, explained non-crash applicability, append-only attachments, fresh-new-file hash scope, append-only receipts and separate latest diagnostic/guide comments.

Complete offline review acceptance: offline-review-audit.md and scripts/offline-review-audit.ts verify direct diagnostic markup, delivered payload bytes, independent identities, ZIP members and sidecar integrity; no browser execution or remote mutation.

Single-command completion readback: acceptance-completion.ts binds compact/full results and saved local acceptance-only changes; scoped timing and completion-verification.json do not promote pending browser or remote status.


Read-only API: readonly-api.ts / readonly-api.md / readonly-api.sample.json; tests/readonly-api.test.ts covers response envelopes, scoped search pagination, current-vs-historical membership, field mapping/cache, hashes, credential handling and bounded failure. No remote mutation.


Offline acceptance refinements (2026-10-27): require RFC6750-compatible token syntax and refuse credential reflection in config/output paths; current objectKey and fileURL must agree (same-origin attachment path, unique o); reject duplicate/invalid current file IDs. Query operands are validated, JSON is bounded to16MiB, and the run caps1000 requests/1000 current attachments per ticket. Unknown selected option mappings remain explicit gaps. Aggregate all form gaps even when a later operation fails. Saved full report and summary are reread and compared; completion-readback failures cannot return passed results and leave failed reports. API tests remain synthetic; no browser or remote pass is inferred.


Dated live API lessons: examples/readonly-api-live-0057-0058.md; reusable token-file loader in readonly-api.ts; offline readonly-api-acceptance.ts checks complete saved reports/bytes and append-only manifest objects. Synthetic10+12-file tests do not depend on production receipts.

## Human-readable QA delivery

New qa-v3: concise Description + `[For AI]` detailed MD, byte-preserving `[Result]` / `[Expected]` / `[Spec]` copies and self-contained image HTML replace new Reference ZIP plans. See human-delivery.md; human-delivery.ts prepares, check-draft.ts / batch.ts enforce hashes and direct attachments. Existing qa-v2/ZIP and RD original routes stay supported.

## IF3 save-target preflight

publication.md / scripts/save-target.ts / tests/save-target.test.ts: distinguish ticket Actions Save from Profile Save using unique supplied control metadata, strict booleans and local context; reject positional locators. Profile mode reads actual backup bytes/hash and rejects historical ticket ProfileData as rollback authority. save-target.sample.json is a passing ticket metadata example; save-profile-historical.sample.json is a deliberately blocked synthetic example. Metadata, matching bytes and offline passage do not authenticate origin/freshness, replace human consent or perform a remote action. Existing receipts remain historical; no migration or product run is initiated.

1.7.0 filing review: filing-checks.ts checks minimal evidence/reasons, bilingual text, owner mappings and formal linked-code readback. human-delivery.ts embeds the same metadata in AI MD; batch/draft/receipt checks bind the reviewed plan. filing-checks.test.ts plus batch/human-delivery/publication regressions cover compatibility and fail-closed behavior.

1.7.1 regressions reject inherited routing keys, misplaced/duplicate bilingual sections, malformed/duplicate Linked Ebug plans and missing outer review metadata; post-publication readback additions preserve the approved plan. Missing linked data remains renderable as explicit gaps.


## 1.9.0 owner handoff additions

| Capability | Implementation | Validation |
|---|---|---|
| Default Source ZIP / 100 MB / empty members | source-bundle.ts / archive.ts | handoff-1.9.test.ts |
| Immutable content + execution receipts | workflow.ts / batch.ts | complete synthetic approval-to-record integration |
| Accepted diagnostic coverage / human Severity / title tags | pdr-diagnostics.ts / severity.ts / task-policy.ts | bound acceptance, stale/hash/session negative cases |
| Download reconciliation / capacity / Profile set diff / frames / capability | preflight.ts / check-runtime.mjs | safe local fixtures; no live backend claims |
| Current index without rewriting approvals | current-status.ts | event replay, revision and BugCode preservation |

Policy/schema/CLI instructions: [1.9.0 reference](owner-handoff-1.9.md).

1.10.0 maintenance: attachment-maintenance.ts (prepare/verify/cleanup, row transitions, upload inventory, policy recovery), delivery-sync.ts (exact surfaces/payloads), task-policy.ts (concise-zh-v1), current-status.ts (download/cleanup stages). Synthetic regression coverage: maintenance-1.10.test.ts; see maintenance-1.10.md.

1.10.1: browser-routing.ts / preflight.ts browser-route implement internal-first-v1 decision receipts; see browser-routing.md and browser-routing.test.ts. Selection is offline, not browser admission or publication authority.

1.11.0: private-visual.ts / preflight private-visual: exact authorized deployment, audience/anonymous/assets checks, digest/time/page binding then internal-first routing. Offline tests private-visual.test.ts; no hosting or browser automation included.

1.12.0: sites-visual-workflow.ts / preflight sites-visual plan registration, observed HTTPS entry, memory-only source access, separate Site Git root, push/archive/deploy reconciliation, independent human login and exact screenshot matrix. Pure metadata-only planner; no credential/remote implementation.


### Figma comparison — 1.15.0

Fresh Figma Agent visual findings follow [Actual/Figma comparison](figma-comparison.md). Deliver reviewed evidence once directly or as a verified HTML image. Existing exact approvals remain resumable; local generation does not grant remote authorization.


### Summary-first QA — 1.16.0

New/reorganized QA follows [Summary-first Description](summary-first-1.16.0.md). The generator, fresh review, approval and new-work checks enforce the order without optional marker bypass. Historical inspection/resume and publication readback preserve original text; no additional confirmation or migration is introduced.
