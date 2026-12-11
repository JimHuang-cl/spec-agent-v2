# Bundled local tools

For a received ZIP, use sharing.md and the bundled package.json/package-lock.json: run npm ci --ignore-scripts then npm run check inside the skill folder. Existing authorized workspaces may continue using their installed tsx runtime from the workspace root. Preparation additionally uses Node yaml to validate source Test Case Claims; no dependency installation, network submission or product testing is performed. Non-PNG source conversion needs an available local ffmpeg (macOS may use sips); PNG highlight input needs neither. Browser use follows documented current tool APIs, not a bundled browser client. The separately selected read-only API client below performs scoped network reads; this does not alter the offline behavior of the preparation tools. Node/tsx/yaml are the only package dependencies for the bundled offline workflow.

```text
node --import tsx <skill-root>/scripts/spec-agent-title.ts config.json
node --import tsx <skill-root>/scripts/severity.ts config.json
node --import tsx <skill-root>/scripts/check-draft.ts config.json
node --import tsx <skill-root>/scripts/check-transfer.ts transfer.json
node --import tsx <skill-root>/scripts/prepare-ebug-materials.ts materials.json
node --import tsx <skill-root>/scripts/record-published-ebug.ts record.json
node --import tsx <skill-root>/scripts/record-rd-transfer.ts transfer-record.json
```

The scripts' usage messages describe full material/publication input; examples/ebug-target.config.sample.json gives target/title context, not a complete material config. Add outputDir, featureName, description, actual entries with path/filename/highlightFilename/boxes, spec entries with path or text/filename, fixtures and optional severityAssessment/severity/verificationContract. It creates readable individual attachments and ordered uploadFiles. Required spec/actual/highlight applies to this **spec-oriented helper**; other source modes can stage existing evidence directly according to profiles.md. Inspect all generated highlights before upload. This helper defaults to individual files; user-selected ZIP delivery may subsequently package byte-preserved copies under attachment-delivery.md, retaining member provenance and original staging rows.

Use a new dedicated outputDir for each preparation. Refuse nonempty existing directories by default. Explicit clean is limited to an owned, unpublished preparation directory, never source evidence, existing published records or unrelated files. Preserve required fixtures and source originals.

Preparation rejects duplicate server-visible filenames (including cross-group, case and sanitization collisions), invalid per-file limits and off-image boxes. It retains Description and spec TXT bytes without trimming; attachmentSizes includes SHA256 for every staged copy. Truncated PNG scanlines are rejected, never filled with fabricated pixels. Repository-relative contract paths reject parent traversal with either slash convention. Missing releaseLabel is explicitly Not captured.

Publication input: outputDir (existing manifest), actual bugCode, bugUrl, severity, publishedAt/publishedBy, target/feature when not in manifest and explicit publishVerification fields (detailPageOpened, bugCodeVisible, statusActionsVisible, uploadFileSectionVisible, allExpectedAttachmentsVisible, statusLog, workflowState). Unknown observations remain false/empty/Not observed; no successful legacy defaults. Preserve actual IF3 and legacy detail URL rather than using legacy URL fallback for IF3. severityAssessment persists separately from actual remote severity and gaps. Title edits require verified remote title readback before local synchronization. Existing manifest keys/fix history survive. Generated markdown reports only declared observations. These tools never establish remote truth themselves.

On partial updates, omitted fields retain prior observed publication values; explicit false/empty actions can clear an observation. A different BugCode is rejected before writes. New records require the actual HTTPS URL, while updates can retain the prior observed URL. Optional remoteSeverity records actual field/value/label/templateId/refs, discrepancies against the approved mapping and superseded readback history; no backend value is inferred from its label. A changed label without a newly observed value keeps only the new known label and archives the previous value. Preserved publish-time observations are historical, not a claim of fresh readback.

Read batch-format.md for exact-text HTML/decisions and versioned input, severity.md for independent evidence/mapping gates and rd-transfer.md for the source-preserving path. All paths in this reference resolve to this skill; no legacy eBug skill needs installation.

Publication readback: node --import tsx <skill-root>/scripts/publication-receipt.ts receipt.json. Download paths resolve relative to the receipt file. Expected fields are exact selected values (include target/TR/Creator/source/owner/severity/priority/N/M/previous-build/complete problem-type set). Optional publicationReceiptPath (absolute, or relative to current working directory) on record-published-ebug.ts validates and persists this receipt before writes. Expected attachment metadata must match manifest uploadFiles name/bytes/sha256; archive members are retained separately. No remote network or authorization is provided by this check. See examples/bf045-publication.md and tests/publication.test.ts for the schema and a synthetic runnable receipt.

Optional navigation copy: node --import tsx <skill-root>/scripts/video-guide.ts plan.json new-guide.mp4 <existing-ffmpeg-executable>. See examples/video-guide.sample.json (synthetic; source file/hash must be replaced), GuidePlan/guideTimeline and attachment-delivery.md. Refuses existing outputs/work directories; retains segment encodes and mapping JSON. Probe/decode output with available FFprobe/FFmpeg and visually inspect step/speed/result labels before distribution. These optional existing binaries are runtime prerequisites, not bundled or downloaded by the skill.

Ordinary recorder preserves optional ebugTarget.trCode and synchronizes ebug.trCode when supplied, renders current filing route/source and manifest history, and rebuilds the full uploadFiles list (including a newly added guide). Keep immutable earlier publication/download receipts separately; do not leave a five-file primary list after adding attachment6.

For Launcher refinements, copy the previous plan to a new directory, split only visually reviewed idle ranges, run video-guide.ts to a new filename, regenerate output/source time mapping and recording.index via guideTimeline, probe/decode and inspect speed/operation/result frames. Preserve prior guides and original bytes. Do not substitute new local guide hashes into an existing remotely published manifest unless remote delivery has actually been updated and verified.

Existing-ticket guide update: node --import tsx <skill-root>/scripts/guide-sync.ts maintenance-receipt.json. See guide-sync.md and examples/guide-sync.sample.json. Optional guideSyncReceiptPath on record-published-ebug.ts validates current Description/ticket/complete uploadFiles and stores append-only idempotent guideSyncReceipts; generated Markdown retains the latest verified guide index. It does not infer observed success flags or use new-create dedupe/Profile requirements.

Diagnostic maintenance: record-published-ebug.ts optionally accepts diagnosticMaintenanceReceiptPath; bundled diagnostic-maintenance.ts validates preservation, exact comment, accepted build association and the new-file download hash. See pdr-diagnostics.md and diagnostic-maintenance.sample.json. Legacy/partial receipts stay supported.

Performance/local audit entrypoint: offline-review-audit.ts config.json [--verbose] writes full JSON/Markdown and prints summary by default; optional writebackManifest appends acceptance-only bookkeeping after all gates and exact local binding. See offline-review-audit.md for output migration, per-run read/hash sharing and performance metrics.


Explicitly selected read-only network mode: `node --import tsx <skill-root>/scripts/readonly-api.ts config.json`. See [readonly-api.md](readonly-api.md) for scoped API operations, token environment, reports and limits; offline commands above remain offline.
