# Figma URL and file identity reverse audit — 1.15.3

Date: 2026-11-05. Scope: offline tool verification with synthetic sources and receipts. No actual product/Figma/eBug operation or remote attachment upload. Image rendering/layout is unchanged; this is not a new browser visual acceptance.

## Released baseline and reproduced defects

Freshly extracted `ebug-creator-v1.15.2.zip`, SHA256 `aeaa93dcfab86159fcb4653fd5c5eb7b91a7e7258925edf9b08caae87c1dc36c`. Compared its extracted files to SHARE-MANIFEST.json. Injected reverse tests separately; baseline production scripts remain the released versions.

The final focused suite contains 31 tests. Released 1.15.2 passes 26 and fails 5; repaired 1.15.3 passes all 31. The failures represent two defect classes with multiple entry-point checks, not five independent defects.

| Defect | Reproduction | Repair |
|---|---|---|
| URL parser/classifier inconsistency | Encoded official Figma hosts in absolute URL forms accepted by the receipt parser escape the source detector: backslash separators, abbreviated HTTPS syntax, or ASCII controls removed by URL parsing. Figma words inside unrelated backslash/abbreviated URLs can also be misclassified as labels | Parse whole references with absolute URL semantics; scan labelled URL candidates using the same parser. Support parser-compatible separators and controls. Mask URL text separately using ordinary whitespace boundaries, preserving the next line's actual source label |
| Hard-link identity false rejection | A receipt names a hard link to the same PNG already in the direct or HTML delivery inventory, but realpath strings differ. Preparation stops despite correct file bytes and source binding | After resolved/canonical path comparison, compare nonzero bigint inode and device IDs for regular files. Recognize confirmed hard links without changing stored paths, approved content or uploaded filenames |

## Controls against bypasses and unnecessary stops

- Source positives cover ordinary, encoded, internationalized, abbreviated, backslash, scheme-relative and ASCII-control URL forms, both whole and labelled references. Existing explicit Figma Agent/FigmaAgent/FigmaSpec/FigmaDesign markers remain supported.
- Negative controls retain ConfigMap, lookalike hosts, misleading URL user-info, Figma words inside unrelated URL paths/queries, and parser-compatible unrelated URLs. A separate newline Figma source label is not swallowed by the preceding unrelated URL. Classification does not grant URL access or broaden receipt-plan requirements.
- Direct PNG and HTML-contained end-to-end tests run with dot/case path spellings and hard-link receipt names, through fresh approval, execution admission, publication readback and standalone recording. Hard links require actual filesystem identity, not just matching content.
- An independent byte-identical copy remains a distinct path and cannot substitute for the reviewed inventory entry. Adding a hard-link alias as another direct upload still fails byte-based duplicate delivery checks. Existing renamed direct/HTML duplication remains rejected before publication recording writes.
- The previous 42 malformed comparison metadata shapes remain issue-local gaps. Mixed-case approval/resume still holds the invalid case and continues the eligible one.
- Four cross-version controls actually use released 1.15.2 fixture preparation, snapshot, approval and completion recording implementations: ordinary retained approval, retained Figma provenance, reviewed direct delivery, and reviewed HTML delivery. Original digest and authority remain intact; expired creation receipts do not rerun proven completion.
- Repeated completion observations remain complete. Later mutation intent/unknown outcome still requires reconciliation; reusing old creation evidence does not clear it. Evidence drift after completion fails the existing binding rather than granting another create.

No batch snapshot, approval, lifecycle or completion schema changed. No receipt migration, extra user confirmation, automatic inventory rewrite or actual evidence recollection was added. Inconclusive/unavailable file identity stays a preparation gap for the affected case.

## Verification

- Focused comparison suite: 31 passed, 0 failed, 0 skipped.
- Full source suite: 463 passed, 0 failed, 0 skipped.
- Cross-version controls: 4 passed, 0 failed.
- TypeScript and Skill Creator format validation passed.
- Optional verifier handoff uses the installed verifier fixture; no verifier code was changed.
- Bundled synthetic comparison PNG and raster rendering primitives are unchanged from 1.15.2; no new visual acceptance is claimed.

The release ZIP includes a per-file SHARE-MANIFEST.json and separate ZIP SHA256. Source/extracted hash equality, independent installation/runtime and complete extracted-package tests are captured in the external release acceptance receipt, without rewriting the archive after validation.
