# Figma source and delivery reverse audit — 1.15.2

Date: 2026-11-05. Offline tool verification with synthetic captures, approvals and publication receipts. No real Figma access, product test or remote eBug mutation. Existing synthetic preview/layout is unchanged; this audit does not claim a new browser visual acceptance.

## Released baseline

Used a fresh extraction of `ebug-creator-v1.15.1.zip`, SHA256 `fdebc323318e0038d79f59f427a9dd0da75f34c393b277bcb7ada962d428d1d3`. Verified extracted files against its SHARE-MANIFEST.json. Reverse tests were added separately; production scripts stayed as released.

The final focused suite contains 25 tests. Released 1.15.1 passes 20 and fails 5, representing three defect classes. Repaired 1.15.2 passes all 25. Two direct/HTML path failures and two provenance matrix failures are overlapping checks, not additional root causes.

| Defect | Reproduction | Repair |
|---|---|---|
| Provenance false positive | `ConfigMap` in attachment/replay references contains the substring figma and unnecessarily demands a comparison | Match standalone Figma labels and conventional FigmaAgent/FigmaSpec/FigmaDesign labels rather than arbitrary substrings; retain explicit findingAgent and declared comparison signals |
| Encoded official host omitted | A real URL such as `https://www.fi%67ma.com/design/...` or its fullwidth hostname form has no literal figma substring | Parse URL hostnames before classification; normalize encoding, internationalized host spelling and terminal root dot. Also recognize scheme-relative links. Ignore Figma text only inside a different URL's host/path/user-info |
| Equivalent local image rejected | An embedded receipt uses `./` for the same PNG; Windows filename case variants can also fail comparison inventory or published-record checks despite correct bytes | Resolve local path identity consistently, then consult filesystem canonical identity when needed. Direct recording uses the actual manifest upload filename; HTML recording uses the same resolved image identity. Remote filenames and downloaded hashes remain exact |

## Controls and limits

- Positive source cases include explicit Figma Agent, FigmaAgent, FigmaSpec, figma_agent, Chinese Figma labels, ordinary/encoded/internationalized official URLs, terminal root dot and scheme-relative sources.
- Negative controls include ConfigMap, nonfigma, lookalike domains, Figma in a different URL's path, and a misleading Figma username before another host. URL classification does not broaden the receipt plan's supported exact HTTPS design/file URL and node requirements.
- The complete direct and embedded filing tests use equivalent local receipt paths, including Windows case variants on the verification host. Both reach strict publication recording. Renamed byte-identical standalone PNG beside an embedded PNG remains rejected before local writes.
- Seven comparison metadata locations are mutated to six JSON shapes each: 42 unsupported-data cases remain issue-local gaps. Existing mixed-case approval/resume tests still allow the eligible issue while holding the invalid one.
- Cross-version tests actually use released 1.15.1 preparation, canonical review, approval and completion recording code. Four controls cover ordinary retained approval, retained Figma provenance without retrofitting metadata, reviewed direct PNG, and reviewed HTML delivery. Current code preserves the original content digest and completes after execution-receipt expiry without renewed approval.
- Repeated observations of proven completion remain complete. Later create intent/unknown outcome still requires reconciliation; an old observed creation cannot clear it. Local evidence changed after completion fails the existing content binding and never authorizes another create. No automatic evidence replacement, content migration or renewed user confirmation stage was added.
- Local identity comparison does not lowercase all paths blindly: equivalent existing files use filesystem canonical identity, preserving distinctions on case-sensitive filesystems. No stored path, approval schema, snapshot construction, lifecycle policy or completion schema changed.

## Verification record

Focused suite: 25 passed. Full source suite: 457 passed, no failures or skips. Four cross-version controls passed. TypeScript and Skill Creator validation passed. Optional verifier integration uses the installed PowerDirector verifier 1.29.0 fixture; no verifier implementation was changed.

The packaged PNG and rendering primitives remain byte-identical to 1.15.1. The release ZIP includes per-file hashes in SHARE-MANIFEST.json and a separate whole-ZIP SHA256. Final source/extraction equality, isolated installation/runtime and complete extracted-package tests are recorded in the external release acceptance receipt, without rewriting the ZIP after validation.
