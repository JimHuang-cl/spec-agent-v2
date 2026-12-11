# Efficient full and incremental reviews

Use for source ingestion/resume, source changes and pipeline performance. A plan or hash match is not a semantic review. Preserve all four review lenses and the full initial report before interviewing.

## One shared source interpretation

Run `scripts/prepare-review.ts --feature-root <review-root>` after sources and manifest are captured. It writes source-index.json with document/page IDs, file hashes, page summary, source paths and question dependencies. It does not invent requirement facts or change review status. Page summaries are interpretations; raw text and actual page images remain the authority. A Markdown containing whole-document extraction is marked document_wide; never assign its full text to a single page or treat raw regex matches as page-level requirements.

During initial review, maintain optional source-analysis.yaml with schema_version completeness_trial_source_analysis/v1 and pages containing id (manifest document:page), facts, controls, states, journeys and related_pages. Facts should include their actual requirement/page anchors. Only set graph_complete: true after examining every in-scope page and explicitly accounting for cross-page journeys, shared settings, conflicts and dependencies; include related_pages even when empty. A complete graph is a reviewer declaration, not a guarantee inferred from the existence of a file.

Four passes consult this shared interpretation and coverage inventory. Return to original passages/images when a rule is ambiguous, conflicting, truncated or needed as evidence. Do not load repeated whole-document Word text four times. Do not omit source visuals or speaker notes simply to save tokens. For presentation-only changes, read relevant questions and presentation guidance without rerunning source analysis. Computer Use references load only for authorized supplementation.

## Baselines and incremental planning

Use --accept-reviewed-baseline only after the actual source review is complete and the data validator's current successful output is recorded in review-validation.yaml. This stores source-index-baseline.json. Do not accept a new baseline merely because prepare-review, extraction, rendering or schema validation passed; the explicit flag represents the reviewer's completion declaration. An unavailable source remains a coverage limitation.

Run prepare-review before subsequent reviews. Its review-plan.json describes full, incremental, question_update or reuse and always declares review_performed: false. A plan does not automatically update question statuses or replace an approved baseline.

Incremental review includes changed page text, images and metadata, all connected pages in both directions, affected questions and upstream/downstream dependencies. Removed pages/questions, document/scope changes, changed interpretations and incomplete graphs with changed sources force full review. If dependencies cannot be mapped reliably, use full review. An unchanged source index permits reusing source analysis; PM replies or observations still require review of changed questions and dependencies. Existing remote snapshots must be refreshed or verified against available source revision information before assuming the current Spec is unchanged.

The page/crop caches operate on captured local files. They do not replace source acquisition, detect unseen remote revisions, validate product behavior or exempt changed content from visual inspection.

## Crop and output reuse

The crop helper checks original image hash, crop rectangle, output existence and output hash before reusing pixels. Changed, missing or corrupted outputs rebuild; --force rebuilds all crops. Source bytes and image dimensions are read once per distinct original during each run. PNG creation is skipped on valid hits. Existing manifests remain compatible.

The renderer caches image reads within its process and stores each identical image data URI once in an inline JSON registry. All placements retain their labels/alt text, source anchors and zoom controls. A short inline script assigns the original image bytes to each placement; normal JavaScript execution is required for these images as well as filters/zoom. No remote assets or new hosting are needed. Static checks validate registry references separately from actual browser acceptance.

## Measurement

For source analysis, candidate review and independent review, record actual work using `scripts/record-review-work.ts --feature-root <root> --record <relative-work-record.yaml>`. The record uses `schema_version: completeness_trial_work/v1`, `run_id`, `stage`, `evidence` (work log path), and nonnegative `elapsed_ms`, `source_reads`, `pages_read`, `pages_reread`, `pages_reused`, `correction_rounds` (0–2). Count page-read events, rereads as their subset, and reused pages separately; the recorded reuse ratio is reused / (read + reused). These are reviewer-recorded counts, not inferred tool telemetry. Never invent past counters; log as work proceeds. `token_usage` is null unless authoritative telemetry exists, in which case include the integer count and `token_telemetry_evidence` path. A file's existence does not prove telemetry authenticity; inspect it. No hard token cap applies. Keep these internal metrics out of the PM question list. Compare like-for-like inputs and distinguish full/incremental runs.

prepare, crop and render append review-metrics.jsonl with elapsed time and observed counts. Use the same --run-id <id> to group stages. Metrics include total/recheck/reuse pages, rebuilt/reused crops, image placements/distinct assets, before/after HTML bytes and question count where relevant. They describe these script invocations, not all agent time or tool calls.

token_usage remains null unless authoritative telemetry is available. Do not convert file sizes or source lengths to a purported measured token saving. Compare runs with the same input, distinguish cold/warm runs and report actual figures with their limits. Do not repeat a full semantic review merely to benchmark it.
