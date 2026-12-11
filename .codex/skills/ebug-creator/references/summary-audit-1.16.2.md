# Environment visibility and CRLF reverse audit — 1.16.2

Date: 2026-11-05. Offline synthetic verification only: no product/Figma operation, remote eBug mutation, new browser acceptance or additional user approval.

## Baseline and reproduced defects

Fresh extraction of released `ebug-creator-v1.16.1.zip`, SHA256 `127f3a82ed2a0c638b1a94a52bf4b07249da43263a4ca07823d95651db25a5f0`. Verified extracted files against SHARE-MANIFEST.json. Reverse tests were injected separately; baseline production scripts were not replaced.

The same 14 Description tests pass 12 and fail 2 on the released version, representing two defect classes. Repaired code passes them as part of the 49-test Description/card/delivery suite.

| Defect | Reproduction | Repair |
|---|---|---|
| Invisible-only Environment passes fresh emptiness check | Zero-width/default-ignorable or control characters survive trim and can count as environment information. Six cases cover zero-width space, joiners, word joiner, soft hyphen, NUL and directional isolates | Remove default-ignorable/control characters from the presence-check view, then trim. Reject only fresh empty/invisible-only content. Preserve meaningful original text and bytes. The generator reports the exact preparation gap before creating output |
| Meaningful multiline CRLF Environment falsely fails readback | Description extraction normalizes CRLF to LF while the generated HTML retains the original CRLF environment text. Correctly bound files then fail readability comparison | Normalize both readability views consistently. Keep original files, Description, MD spans, embedded MD and all hashes/downloaded bytes unchanged |

## Supported behavior and compatibility

- Related suites: 49 passed, including 14 Description tests. Full source suite: 477 passed, 0 failures, 0 skips. TypeScript and Skill Creator validation passed.
- Eleven cross-version controls passed, including actual released 1.16.1 producer/approval/completion behavior, retained older Environment-first readback, RD CRLF/unmatched-quote source and direct/HTML evidence delivery.
- Direct and HTML cases with already-approved invisible Environment still resume under their exact original digest and authority and reach durable completion. Running the same content through a new approval is correctly held by the new visibility check. No backfill, content rewrite or renewed approval is applied to historical continuation.
- Meaningful environment containing formatting characters stays valid and retains those exact characters. Only the blankness-check view removes them; no new hardware/model facts are invented.
- Multiline CRLF Description, HTML and MD remain byte-identical after validation. Changing original HTML CRLF bytes to LF without updating its authoritative hash is still rejected even though the readability views would look the same.
- The six inline Environment literal positions, duplicate/missing/misordered headings, ordinary whitespace, fresh marker opt-out, held-case isolation, runtime dedupe/capacity, publication-byte and no-repeat lifecycle tests remain covered.
- Strict CLI parsing is unchanged. Controls cover flags before/after input, unknown or malformed flags, `--`, repeated bare flags, spaced filenames and a literal option-like filename. Inputs remain byte-identical and no confirmation stage is added.
- The first advanced CLI harness attempt could not resolve its bare tsx loader from a temporary cwd. Corrected only the test harness to use its installed absolute loader. Final baseline/control results above execute the actual CLI; that harness failure is not counted as a product defect.

## Scope and release evidence

Only `description.ts`, `readable-cards.ts` and the generator's error-detail handling in `human-delivery.ts` change. CLI parser, snapshot/approval/completion schemas, lifecycle handling, publication writer, Figma checks, Quick Guide, rendering markup and styles stay unchanged. No actual eBug Description, published attachment or RD source was rewritten.

The ZIP includes SHARE-MANIFEST.json with per-file hashes and a separate whole-ZIP SHA256. Independent installation/runtime, final source/extraction equality and complete extracted-package test counts are recorded in the external release acceptance receipt. The installed verifier fixture is used for optional handoff integration; this audit does not modify the verifier.
