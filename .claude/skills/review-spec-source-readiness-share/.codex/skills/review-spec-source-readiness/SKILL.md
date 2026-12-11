---
name: review-spec-source-readiness
description: Assess raw or archived specification sources before Contract and Test Case generation, report readiness by journey and branch, and prepare source-grounded PM decisions. Use for pre-generation source readiness; use review-spec-completeness for a completed Spec and Contract baseline.
metadata:
  version: "1.3.0"
  release_stage: "stable"
  release_date: "2026-10-13"
---

# Review Spec Source Readiness — v1.3.0

New and semantically resumed reviews use `source_answer_review/v2`, source/excerpt hashes, complete v2 coverage conclusions and a separate subagent reviewer before formal PM HTML. Read [references/source-answer-review.md](references/source-answer-review.md) for the gate and reviewer handoff. Reuse one full source analysis across four lenses, then retrieve relevant original passages per question. Use reviewed dependency-based incremental planning; uncertain dependency mapping requires full review. Missing necessary sources blocks readiness for affected scope, not preliminary reporting. Ask the user to obtain missing inputs without messaging PM yourself. A reviewer rejection blocks formal conclusions and the formal PM list; a preliminary report remains allowed, with at most two correction/re-review rounds. Record actual work metrics without a hard token cap; absent authoritative token telemetry stays unknown.

Inventory UI and AI Specs at intake. Only confirmed remaining gaps may enter the PM question catalog. Source analysis can continue while inputs are pending; keep unverified candidates in a separate review-local `question-candidates.yaml`. Historical presentation-only regeneration requires `--legacy-presentation-only`; it does not certify the new review gates.

Initial release v1.0.0 (2026-10-06). The canonical invocation is `$review-spec-source-readiness`; `$review-spec-completeness-trial` forwards to this same workflow. Preserve historical report paths and IDs; new reviews use `reviews/source-readiness/<review-id>/`. This release covers source completeness for contracts/tests, question-first PM HTML, optional legacy verification, response Sheets, authorized hosting/access and evidence-backed UI acceptance. Sheet, hosting and Computer Use operations depend on available connectors/tools; supporting instructions do not imply a working integration in every environment.

Independent from `review-spec-completeness`, which audits a stable Spec/Contract baseline after generation. Never edit that skill or production review artifacts. Existing contracts and test cases are optional diagnostic inputs, never requirement authority. Contract/test generation is not a prerequisite.

Read repository instructions and choose the current task mode before loading supporting files:

- Initial/full source review: read references/closure-analysis.md, references/question-schema.md, references/trial-review.md, references/review-quality.md and [references/review-efficiency.md](references/review-efficiency.md). Build one shared source interpretation; apply four separate review lenses to it, returning to original text/visuals when needed.
- Changed sources or resumed review: read review-efficiency.md and run scripts/prepare-review.ts to plan affected pages/questions. A plan is not a performed review; missing reviewed baselines or incomplete dependencies force full review.
- PM copy, cropping or HTML only: read [references/pm-presentation.md](references/pm-presentation.md) and the relevant catalog/evidence. Do not repeat semantic review for presentation-only edits.
- PM response Sheet, sharing, publishing or IM handoff: read [references/pm-collaboration.md](references/pm-collaboration.md), then the available service skill for the requested operation.
- Existing hosted review maintenance, new review tabs or reply display/sync: also read [references/hosted-review-maintenance.md](references/hosted-review-maintenance.md). Preserve Site identity, stable question IDs and formal replies; update per-question content, answer badges and overview counts together. Presentation-only maintenance does not require a new semantic review.
- Legacy supplementation or final validation: read references/review-quality.md; read Computer Use guidance only for an authorized operation.

Do not reload already-read references without a relevant change. Full-review requirements apply to source analysis; pure presentation and evidence updates preserve the existing scope and unanswered branches.

## Readiness and delivery

Read [references/source-readiness.md](references/source-readiness.md) before creating a new or semantically resumed review. Record `reviewed_source.readiness` with per-journey/branch `ready`, `partial` or `blocked`, separate input availability/review status, and a derived overall summary. Include source-grounded non-blocking P1/P2/P3 questions as well as generation blockers. Readiness does not authorize generation.

Missing inputs, incomplete source analysis or pending/rejected independent review permit a clearly labeled preliminary Markdown/HTML report. Keep unverified questions in `question-candidates.yaml`, outside the formal PM question catalog. Use `--preliminary` to render a separate `spec-source-readiness-preliminary.html`; do not overwrite the formal report. Formal conclusions and the formal PM list require an independent reviewer, including zero-question reports. PM answers may be recorded with provenance and readiness reevaluated, but never generate or modify Contracts/Test Cases here.

## Isolated source baseline

Default outputs: test-specs/features/<feature-id>/reviews/source-readiness/<review-id>/. Preserve prior runs and production catalogs. Store review-local manifest.yaml, source originals/provenance, rendered pages, page Markdown, spec-open-questions.yaml, spec-completeness-review.md and spec-completeness-review.html. These snapshots do not replace feature.yaml.

Accept original PPTX, PDF, Word/DOCX, Figma Design or archived feature specs. Use available format skills for extraction and visual inspection; do not invoke contract generation merely to prepare inputs. Review all in-scope pages and visuals, including notes and raw extraction, in logical order. Existing archives use all active manifest pages, excluding superseded sources. Copy needed evidence into this review snapshot without changing archives. For Figma preserve URL, frame/node IDs, capture time and available revision information in an archived provenance file; do not fabricate original files. source_file references that provenance file or an archived original.

Each page Markdown has a title and headings 頁面描述, Spec 整理, 原始抽取文字; preserve genuine source text separately from interpretation and attach a genuine rendered image. Keep paths relative to the review root. Preserve original slide/PDF page numbers; Figma uses a local index with a visible frame/node label, not an invented original page number. Record document identity for mixed sources. Manifest inventories every in-scope page, review status and unavailable inputs. Missing access/extraction permits a partial report with explicit limitations, never fabricated previews or a claim of full review.

## Quality artifacts

Read [references/review-quality.md](references/review-quality.md) when reviewing sources, supplementing legacy behavior, routing questions or validating a report. New reviews maintain a v2 coverage ledger with item-to-question links, classify each question by its next answer owner, and record data, static HTML, interaction and visual acceptance separately. Link observation and coverage ledgers from reviewed_source; the bundled renderer and validator consume them directly. Missing browser access leaves UI acceptance blocked/not_run, never passed.

## Full review before interview

Run four independent passes: user journeys, UI elements, errors/edges, other user-visible behavior. Inventory entry points, controls, states, inputs/outputs and dependencies; classify applicable dimensions explicit, partial, inferred, absent or not applicable with a reason. Trace principal and meaningful alternate paths from prerequisites through outcome, recovery and continuation.

Judge whether Spec-Contract Agent can uniquely define trigger, prerequisites, observable behavior and scope, and whether a test case can define starting state, data, action, expected result and necessary branches. Preserve explicitly testable paths while marking unresolved branches partial or blocked. Do not invent downstream IDs when artifacts do not yet exist.

Borrow grilling's branch/dependency analysis: find facts in all supplied sources first, separate independent decisions and track upstream questions. Produce the complete report first without requiring the user to answer questions or approve ordinary report generation. After delivery, optionally ask one question at a time, dependencies first, with a grounded recommendation and wait for the answer.

Every question cites source text/control/page or a named journey established by cited pages. Distinguish source gaps, conflicting source statements and journey-derived decisions. Include material P1/P2/P3 questions without a quota; exclude unrelated feature requests and internal implementation details. Preserve IDs by semantic identity when resuming; never delete resolved/obsolete history.

Each question includes known facts, missing information, a PM-readable question/consequence, source anchors, dependencies and concrete contract/test-case impact. Recommend an answer only with cited evidence and rationale; otherwise explain why no answer is supportable and offer meaningful options/tradeoffs where possible. Never invent numerical limits, entitlement, billing or business rules. Every unconfirmed suggestion is non-normative and labeled 待 PM 確認. Only authoritative decisions can resolve questions; live behavior or convention cannot resolve them.

## Optional legacy behavior verification

Deliver the complete initial HTML before requesting legacy verification. When the Spec says to reuse current/old behavior but does not define it, identify the relevant question IDs and source pages or established journeys. After delivery, ask whether the user wants to operate the installed/current version through Computer Use to supplement those specific gaps. Example: 「這幾題需要確認舊版行為，是否使用 Computer Use 操作目前版本，補上結果與相關截圖，再整理哪些仍需 PM 決定？」 If the user already authorized Computer Use for this scope, proceed without asking again. If declined, leave the questions and limitations visible; do not hold the initial report for this choice.

For an authorized check, read the available computer-use skill and use its supported workflow. Confirm the installed product/version and whether it is a suitable legacy baseline; do not label it an old version solely because it is installed. Inspect only the relevant feature flows. Record date, version/build, starting state, actions, observable results and untested branches in review-local evidence, linked to stable question IDs and Spec page/journey anchors. Preserve original screenshots; show only visually inspected, relevant regions in PM-facing HTML. Do not treat an existing user's configured value as a first-use default or generalize one device, folder, format or path into a universal rule. Follow tool stopping conditions and disclose checks that could not be completed.

Separate three outcomes: observed legacy details that can be supplied directly; unverified behavior that QA/RD must reproduce; and product choices that PM must decide, including whether the observed version is the intended baseline and whether the new feature should inherit that behavior. Refine the PM questions around the remaining choices, avoiding requests to redescribe already observed details. Preserve IDs, original source anchors, history and unresolved branches. Live observations remain non-normative and cannot resolve a question or become contracts/test expectations without an authoritative decision. Do not fill PM's formal replies with observations.

Supplement the catalog and Markdown with evidence provenance and remaining questions, then regenerate the HTML with the bundled renderer; extend its reusable presentation only when necessary instead of hand-editing HTML or replacing it with a feature-specific renderer. Keep the question and required reply prominent, distinguish 「舊版實測」 from 「Spec 原文」, collapse detailed execution records, and preserve response links. Validate and visually inspect the updated report where tools permit. If Computer Use is unavailable or stops, retain partial evidence and report the unverified scope rather than assuming the outcome.

## Deliver and validate

Write the Markdown report with source/version/scope, missing inputs, four-pass coverage, status/priority counts, contract/test readiness, unresolved dependencies and exclusions. Set reviewed_source.coverage and limitations and write review_summary in the catalog for HTML. PM-facing text uses plain Traditional Chinese and Taiwan terminology. Rewrite the meaning, not merely simplified characters: prefer 檔案、資料夾、設定、預設、影片、攝影機、麥克風 and describe what the user does and what PM must decide. Keep genuine source wording verbatim; label translated/paraphrased summaries.

For preparation/resume, run scripts/prepare-review.ts --feature-root <review-root>; review-plan.json and source-index.json support reuse but never mark semantic work complete. Crop/render tools append review-metrics.jsonl; group stages with --run-id. Token usage is unknown unless authoritative telemetry is supplied.

For image excerpts, define crop rectangles from visually inspected source pages, then run `scripts/crop-source-snippets.ts --feature-root <review-root>` before rendering. It uses Sharp; if unavailable in the current Node environment, discover the bundled workspace runtime and pass `--sharp-module <absolute module entry or file URL>`. Do not install a new dependency solely for cropping. Valid crop hashes reuse pixels; --force rebuilds them. Inspect changed/new crops and report cache counts. Verbatim text excerpts are also accepted with original page/section anchors.

Run:

    node --import tsx .codex/skills/review-spec-source-readiness/scripts/render-spec-completeness-review.ts --feature-root <review-root>
    node --import tsx .codex/skills/review-spec-source-readiness/scripts/validate-open-questions.ts --feature-root <review-root>

Do not hand-edit generated HTML. Use the bundled renderer, not a feature-specific replacement. The default view shows a short question title, the question, 請確認／補充 and a plain-language summary of the current Spec. Sort pending items by priority and retain four review-area filters and stable IDs. Relevant source excerpts, recommendations, alternatives, dependencies and test impact remain accessible; extraction procedures, raw tracking data, validation, coverage/readiness and limitations belong in collapsed details. Never put page-extraction explanations before the questions. For Word, render only the question-related rows/paragraphs using source.snippets; never fall back to a full Word page. Keep original page numbers and unchanged full-page snapshots for audit. Compare conflicts using all relevant passages. HTML must remain self-contained and portable. Zero questions is valid; still include coverage and readiness under review details. Visually inspect with an available browser for excerpt boundaries (no cut-off lines or unrelated rows), image legibility, source/question correspondence, question-first hierarchy, collapsed execution details, narrow layout and expandable details; disclose if unavailable.

Save later confirmed decisions with provenance and regenerate trial reports. Do not edit source specs, generate/promote contracts/test cases or send feedback to PM unless separately requested. Finish with artifact links, scope, question/blocked counts, validation/limitations and an invocation example.
