# Summary-first reverse audit — 1.16.1

Date: 2026-11-05. Scope: offline synthetic Description preparation, validation, approval and publication-readback bookkeeping. No actual product test, remote eBug write, Figma access or new browser visual acceptance.

## Baseline and reproduced defects

Fresh extraction of released `ebug-creator-v1.16.0.zip`, SHA256 `5d8a8f76479e8710c5b4f38b18dfe7db0d0f4e04d91297277c3c820477e15776`. Verified files against SHARE-MANIFEST.json; production scripts remain the released baseline. The same 10-test Description suite passes 6 and fails 4 on baseline. Those failures represent three defect classes; two CLI failures test different entry conditions.

| Defect class | Reproduction | Repair and boundary |
|---|---|---|
| Inline text mistaken for heading | Summary/steps/results end with literal `Environment:` before the real Environment heading. Unanchored card extraction reads the wrong span and rejects an otherwise valid new delivery | Match actual line-start headings. Six controls cover actual/expected Summary, preconditions, steps and bilingual English results. Exact duplicate/missing/misordered headings remain checked |
| Blank Environment passes fresh text check | Keep the new Environment heading but remove its value. Header-order validation alone reports no fresh Description gap | Require nonblank Environment content only in fresh QA admission. Retain supplied facts, or state an explicit unavailable reason; do not invent hardware/build values or initiate recollection. Generic historical validation and RD exemption remain unchanged |
| Ambiguous CLI flag handling | `--new-work` before input is treated as a filename; a typo or `--new-work=true/false` silently falls back to historical validation and can return success | Use strict built-in Node argument parsing. Accept the supported boolean flag before or after the single input. Unknown options/unsupported boolean-value syntax fail explicitly before writing anything. Ordinary historical checks without the flag remain supported |

The empty-Environment reproduction concerns the explicit fresh text validator; it is not a claim that an unchanged, naively edited body bypassed the existing Description/MD/semantic hash checks. Those independent checks remain active.

## Compatibility and no-repeat controls

- Combined Description/card/delivery suites: 45 passed, including the expanded 10 Description tests. Original 28 heading swaps, 8 missing and 8 duplicate-heading cases, preamble and CRLF controls remain covered.
- Full source suite: 473 passed, 0 failures, 0 skips. TypeScript and Skill Creator validation passed.
- Nine cross-version controls passed: four using released 1.16.0 producers/approvals/completion, four retaining actual released 1.15.3 Environment-first behavior, and one dedicated released 1.16.0 RD original/readback control.
- Reviewed direct PNG and HTML-contained cases retain original content digest, approval and completion authority. Existing approvals resume without generating another approval; completed work stays complete after receipt expiry. Missing dedupe/capacity/readback and source/attachment checks remain covered by the complete suite.
- Historical Environment-first readback can still be recorded with the current workflow, without rewriting Description. New approval of that old-order content is still held by the fresh-order gate; historical resume uses its original authority instead.
- The RD control retains original UTF-8 bytes, CRLF, original heading position and an unmatched quote. It compares the published receipt before/after and verifies the retained source file bytes, then resumes the durable completion without creation receipts.
- Blank or whitespace-only Environment remains a fresh case-local preparation gap. RD and historical validators do not silently rewrite it or acquire new authority. Existing mixed-case hold/file controls keep eligible cases moving.
- Explicit CLI tests verify both flag positions, reject unknown/malformed flags, preserve input-file bytes and never request user confirmation. Format validation does not authorize publication.

## Change scope

Only `description.ts`, `readable-cards.ts` and `check-draft.ts` production code changes. No snapshot, approval, lifecycle/completion schema, publication writer, remote API, HTML markup/style or Quick Guide change. Figma evidence gates and rendering primitives are unchanged. No receipt migration, approved inventory rewrite or extra human confirmation stage.

The package includes per-file SHARE-MANIFEST.json and an external ZIP SHA256. Final source/extraction equality, independent runtime and complete extracted-package test counts are stored in the external release acceptance receipt. Optional verifier integration uses the installed verifier fixture; no verifier implementation was changed.
