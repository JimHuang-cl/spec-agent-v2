# Format-only Environment reverse audit — 1.16.4

Date: 2026-11-05. Offline synthetic verification only; no product/Figma operation, remote eBug mutation or new browser visual acceptance.

## Released baseline and finding

Fresh extraction of released `ebug-creator-v1.16.3.zip`, SHA256 `5aaef1b0ba8bf8f2cfdc3a0771c0d41d06798b2ed19c1f1d43d2904bf52e979c`. Extracted files match SHARE-MANIFEST.json. Baseline production scripts were not replaced. The 21-case Description suite passes 20 and fails 1 on baseline; the failure is a fresh Environment presence gap.

Some Unicode format characters (Cf), including interlinear annotation marks, are outside Default_Ignorable. A field consisting only of those marks survives the existing filter and trim despite containing no environment description. Controls cover U+FFF9, U+FFFA, U+FFFB, U+0600, U+06DD and U+070F. This is a format-only information rule; it does not claim every Cf glyph is invisible in every font.

The repair excludes Cf from the fresh presence-check view alongside the existing default-ignorable, control and Braille-blank handling. It never removes characters from original data. Meaningful environment text containing these same marks remains valid and byte-identical. RD and historical inspection do not acquire the new fresh requirement.

## Expanded controls

- Related Description/card/delivery suites: 56 passed, including the expanded 21-case Description suite.
- A 124-case matrix combines four leading line-ending forms with every CR/LF suffix of length zero through four, around a meaningful multiline CRLF environment. All cases pass and retain original Description, HTML and MD bytes. No new CRLF or terminal-CR fix was needed.
- Existing changed-fact-after-rehash and changed-original-file-hash checks still reject alterations. Readability views do not normalize authoritative content or downloaded bytes.
- CLI flag handling stays unchanged: both flag positions, malformed/unknown flags, separators, repetitions, spaced filenames and option-like filenames remain covered.
- Twenty-five cross-version controls passed: seven using actual released 1.16.3 producers (including reviewed format-only direct/HTML cases), seven retaining 1.16.2 behavior, seven retaining 1.16.1 behavior, and four retaining older Environment-first behavior.
- Old approved format-only content resumes under its original exact digest and reaches durable completion; submitting the same content as a new approval is held. Prior Braille/zero-width approvals, RD CRLF/unmatched-quote originals, publication readback and expired-receipt completion remain supported.
- Mixed-case isolation, required runtime receipts, strict publication bytes, unknown-operation reconciliation and no-repeat completion remain in the full suite. No additional user confirmation stage or automatic historical rewrite was added.

## Verification and scope

Full source suite: 484 passed, no failures or skips. TypeScript and Skill Creator validation passed. Only `description.ts` production code changes; no CLI, readable-card normalization, generator markup/styles, Figma module, snapshot/approval/completion schema, publication writer, lifecycle handling or Quick Guide change.

The ZIP includes SHARE-MANIFEST.json and a separate ZIP SHA256. Independent runtime, complete extracted-package counts and final source/extraction equality are recorded in the external release acceptance receipt. Optional verifier integration uses the installed fixture; this task does not modify that verifier.
