# Actual / Figma comparison — 1.15.0

For new or materially revised QA findings from Figma Agent, record `findingAgent: "figma"`. Provenance in expected references, semantic assets and mapped findings also triggers the fresh-preparation requirement. `source: "rd-pm"` means verbatim RD transfer, not the remote BugSource dropdown; it cannot exempt a Figma Agent QA finding.

Use `figmaComparison.category: "layout"` for spacing, alignment and dimensions, or `"appearance"` for visual differences. Both require a reviewed comparison receipt. Only an interaction-only finding can use `category: "interaction"` with `notApplicable: {reason, sourceRefs}` explaining why a static visual comparison is unsuitable. Missing evidence is a preparation gap, not a request for another human approval. Continue independent cases while collecting the affected case's evidence.

## Prepare from authorized source captures

Use original Actual and Figma PNG captures with known scale and exact Figma file/node. Reuse available captures; do not run product tests, download private files or obtain new access merely because the helper exists. Never use an already annotated composite as the two original captures. See `examples/figma-comparison.sample.json` and its clearly synthetic PNG sources; these are not product evidence.

```powershell
npm run figma-compare -- prepare examples/figma-comparison.sample.json NEW-output-directory
npm run figma-compare -- check NEW-output-directory/figma-comparison.json
```

The output directory must be new. The helper validates before writing, copies both originals unchanged into `sources/`, and creates the PNG, receipt and `issue-patch.json`. The check exits 2 while visual review is pending, 1 for invalid input, 0 only when the receipt passes. It never writes remotely.

Plan coordinates are original PNG pixels. `pixelsPerUnit` is source pixels per logical UI pixel, supported by `scaleEvidenceRefs`; do not infer it from image size. `crop` bounds the retained context. `baseline` is a declared original-source coordinate; both sides must place it at the same logical crop offset. `displayScale` is a common integer enlargement, never an independent fit-to-width or downsample. Each layout measurement has an axis, original-source `from`, `to`, perpendicular `at`, and source refs. Its start must be anchored to the declared baseline. Values are `(to-from)/pixelsPerUnit`; delta is Actual minus Expected. For appearance, supply matched `regions` and refs instead of inventing pixel dimensions.

Sources must be non-interlaced 8-bit RGB/RGBA PNG, at most 64 MiB and 16 megapixels. Source scales are 0.5–8, display scale 1–8; output is at most 4096 pixels per dimension and 16 megapixels. Preserve build, environment, capture times, original hashes, exact HTTPS Figma design/file URL with matching node-id, and contextual baseline. The output carries source metadata in a UTF-8 PNG iTXt chunk. An ASCII title/summary keeps the bundled bitmap annotation legible; original screenshot text remains unchanged.

## Inspect, merge and deliver

Actually view the PNG. Check that both crops show the same state, use supported scale and baseline, preserve relevant context, and that each claimed dimension/focus region supports the defect. Unknown or contradicted evidence stays a case-local gap. Generation never self-approves. After inspection, set receipt `review` with exact `imageSha256`, `planSha256` from exported `comparisonPlanHash(plan)`, reviewer, zoned reviewedAt, `verdict: "supported"`, and supporting sourceRefs. This is operator evidence review under existing authority, not a new user confirmation.

Merge the issue patch into the existing issue; append attachments rather than replacing them. Rebase receipt source/output paths to the batch directory and recompute the plan hash after rebasing. Set the comparison attachment `visuallyChecked: true` only after inspection. Bind Actual source hash to the issue's same-build semantic replay evidence and Expected source hash to semantic expected evidence plus `expectedSourceRefs`. Preserve fullBuild and issue ID exactly. The review card displays comparison context, measurements and review status.

Deliver the comparison PNG once: either directly as evidence or as a verified `html-image` in existing humanDelivery. The latter uses the same PNG path/hash in the HTML image inventory and attachment member metadata, with the HTML uploaded directly. Do not upload a duplicate PNG just to satisfy the gate. Keep both original source captures locally for validation; they need not become extra remote attachments. Ensure the local publication manifest retains `figmaComparison`, fullBuild, ID, exact Description and humanDelivery/member metadata. Strict remote byte readback must prove the PNG or its validated HTML container was delivered; an attachment filename alone is insufficient.

Fresh review/approval/new-work checks enforce applicability even without an optional marker. Once comparison metadata is declared, source bytes, canonical image, measured values, review hashes and delivery remain bound during execution. A recomputed hash cannot legitimize an edited output. Older exact approvals without this new field continue under their recorded authority; do not retrofit evidence or request renewed approval for unchanged content. Completion, unknown-operation reconciliation and issue isolation retain the existing workflow. This release does not modify previously published eBugs automatically.


## 1.15.1 admission and isolation fixes

Fresh provenance checks also read attachment sourceRefs and replay source/evidence refs. Supported findingAgent values remain lowercase figma/spec/exploration/manual; an unsupported value becomes a case-local gap. These fresh-admission changes do not retrofit missing comparison metadata onto retained exact approvals.

Malformed replay source arrays stay unsupported evidence for that case, allowing other valid cases to proceed. Byte-identical comparison files count as the same evidence even when renamed: keep one direct PNG or the verified HTML member. The checker reports duplicate delivery before approval and at standalone recording; it does not silently alter approved inventories or request a new confirmation. Merge the generated patch once, preserve existing embedded-member metadata, and remove redundant new-plan rows before the existing content review. Completed/unknown-operation rules are unchanged.


## 1.15.2 source and path identity

Source admission normalizes Figma URL hosts before comparison (including encoded/internationalized hostnames and scheme-relative links). Standalone Figma labels still signal provenance; incidental substrings such as ConfigMap and lookalike domains do not. A real Figma Agent marker or existing comparison assessment remains an explicit signal. This only classifies provenance; receipt plans still require the supported exact HTTPS design/file URL and matching node.

Equivalent local paths are compared by resolved path and actual filesystem canonical identity, without changing stored receipt paths. This supports dot-relative spellings and Windows case variants while preserving case-sensitive filesystem distinctions. Publication still verifies the exact filenames actually uploaded and their downloaded bytes; an equivalent local path never permits a different remote attachment hash. Byte-identical direct/HTML duplication remains a gap. Existing approval digests and completion proofs are not regenerated. Changed local evidence after completion cannot authorize another create; the existing content binding still reports the change.


## 1.15.3 URL parsing and hard links

Source classification uses the same absolute URL parsing semantics as receipt plans. Whole or labelled source URLs may contain backslash separators, special-scheme abbreviations or ASCII controls removed by URL parsing. These forms still identify the official Figma host; Figma words in another host's URL path or user-info do not. Ordinary whitespace boundaries remain intact for separate text source labels. This is offline source classification, not URL navigation or access authority.

Equivalent local file identity also recognizes hard links with matching nonzero bigint inode and device IDs. Ordinary resolved/canonical paths are checked first; unavailable or inconclusive identity stays unsupported. Independent files with identical bytes are not equivalent paths. Hard-link names can bind a comparison receipt to the existing direct PNG or verified HTML image without adding an upload. If an extra alias is also listed as direct delivery, the existing byte-based duplicate check still rejects it. No automatic receipt rewrite, migration or additional user confirmation was added.
