# Blank glyph and Environment boundary reverse audit — 1.16.3

Date: 2026-11-05. Offline synthetic verification; no real product/Figma action, remote eBug mutation or new browser visual acceptance.

## Released baseline

Fresh extraction of `ebug-creator-v1.16.2.zip`, SHA256 `099f97e0d38754dc8a3c6751b78204f54a00a6fb9bf9a5b9f9a14fb3fecb3c0a`. Production scripts were verified against SHARE-MANIFEST.json and remain unchanged in the baseline. Final 18-test comparison: baseline passes 16 and fails 2; repaired code passes all cases as part of the 53-test related suite.

| Defect | Reproduction | Repair and boundary |
|---|---|---|
| Blank Braille glyph counts as Environment information | U+2800 is not removed by the default-ignorable/control filter and survives trim; a visibly blank field can pass fresh presence checking | Include U+2800 only in the fresh presence-check view. Five controls include Braille alone/mixed with formatting whitespace and existing filler handling. Meaningful text containing the same character remains byte-identical |
| Terminal CR/template LF seam creates a false readback gap | Source Environment ends in CR. When interpolated before template LF separators, the Description view consumes a CRLF pair, while HTML retains CR before the closing tag | Compare only Environment readability values without terminal CR/LF. Do not trim arbitrary spaces, remove internal information or rewrite any source. Original byte/hash checks remain independent |

## Verification and compatibility

- Related Description/card/delivery suites: 53 passed. The expanded Description suite has 18 cases, retaining heading swaps/missing/duplicates, inline Environment literals, invisible-only values, multiline CRLF and CLI controls.
- Five terminal/leading line-ending variants retain original Description/HTML/MD bytes and pass readability. A separate changed-GPU-fact case stays rejected even after refreshing the HTML hash; view normalization never permits altered information.
- Complete source suite: 481 passed, no failures or skips. TypeScript and Skill Creator validation passed.
- Eighteen cross-version controls passed: seven using released 1.16.2 producers (including approved Braille-blank direct/HTML cases), seven retaining 1.16.1 behavior (including approved zero-width cases), and four retaining older Environment-first behavior. RD CRLF/unmatched-quote originals, original approval digests, publication readback and expired-receipt completion stay supported.
- New approval of Braille-blank content is held, but already-approved identical content resumes under its original authority and remains complete after durable proof. No retroactive backfill, content migration or renewed user confirmation.
- CLI parser and all supported/invalid-flag controls are unchanged. Mixed-case hold/file isolation, required execution receipts, strict remote byte readback, reconciliation and no-repeat lifecycle coverage remain in the complete suite.

## Baseline harness diagnostics

An initial baseline run stalled at an expected failing assertion. Diagnostic hooks localized the stall after the valid fixture check and before the blank-field assertion completed. Adding an explicit assertion message, without changing its predicate or production code, allowed the same 18 cases to finish in about 16 seconds with the expected two failures. This is evidence of an assertion-diagnostic issue, not a third tool defect. The earlier 17-case baseline had also completed with the same two defect classes.

Progress/process records were retained. Only positively identified run-owned Node processes were stopped after fresh executable/command/creation checks; no product or unrelated process was stopped. The explicit-message test remains in the package for clear failure reporting. Its source suite and final independent package are revalidated after the harness adjustment.

## Change scope

Only `description.ts` and `readable-cards.ts` production code changes. No generator markup/style, CLI parser, Figma checks, snapshot/approval/completion schema, publication writer, lifecycle handling or Quick Guide change. No actual RD source, approved Description, published record or attachment is rewritten. This readability rule is a comparison view; original hashes and downloaded bytes remain authoritative.

The ZIP contains SHARE-MANIFEST.json and a separate ZIP SHA256. Final source/extraction equality, independent runtime and complete extracted-package counts are recorded in the external release acceptance receipt. Optional verifier integration reads the installed fixture; this task does not modify that verifier.
