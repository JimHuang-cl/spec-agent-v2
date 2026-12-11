# Figma gate reverse audit — 1.15.1

Date: 2026-11-05. Scope: offline synthetic evidence and tool behavior; no product replay, Figma access or remote eBug mutation. The renderer, image layout and synthetic preview are unchanged from 1.15.0; this is not a new browser or product visual acceptance.

## Released baseline and reproduction

Tested the released `ebug-creator-v1.15.0.zip`, SHA256 `47768824b6a06eea411f7a1bda9b01fca5ac231bb0f3fb0dc9d4743aaccec01a`. Verified its production scripts in the extracted test directory against SHARE-MANIFEST.json before comparing results. Injected reverse tests only; did not replace baseline production scripts with repaired scripts.

The final focused suite has 20 tests: released 1.15.0 passes 14 and fails 6, representing four defect classes. The repaired code passes all 20. Six failures are not six independent root causes: duplicate delivery and malformed reference handling each have multiple entry-point checks.

| Defect class | Reproduction | Repair and boundary |
|---|---|---|
| Missing provenance routes | A Figma source URL only in attachment sourceRefs, or Figma Agent provenance only in replay sources, escapes fresh admission | Include attachment, reproduction source and replay evidence references. This remains fresh admission; no retroactive migration of historical approvals |
| Unsupported Agent marker | `findingAgent: "Figma"` silently acts like an absent marker | Unsupported values produce an issue-local preparation gap. Supported lowercase values and existing provenance detection remain unchanged |
| Batch exception from malformed replay refs | A comparison bound to a semantic Actual asset calls includes on null; other non-array shapes can also throw in semantic review | Validate array shape in source binding and semantic review. Invalid evidence holds that case while the eligible case continues |
| Duplicate delivery by renamed bytes | A comparison embedded in a verified HTML gallery can also be listed as a renamed standalone PNG | Compare bytes for direct/direct and HTML/direct duplication; share the guard with standalone publication recording, before any writes. Compare file sizes before hashing unrelated files |

## Controls against unnecessary stops

- Fresh approval beside a held malformed comparison selects the eligible case successfully; no extra human confirmation stage is introduced.
- A two-case retained-approval resume holds only the case with invalid replay references and leaves the valid case ready to continue.
- Valid direct PNG and valid HTML-contained comparison both pass full fresh review, approval, execution admission and strict publication byte readback. HTML-contained PNG is not in the direct upload inventory.
- Completed Figma HTML delivery stays complete after execution receipt expiry and a repeated same-ticket observation. A new post-completion create intent/unknown outcome still requires reconciliation; a reused old creation observation cannot clear it.
- Cross-version controls generate synthetic retained approvals using the released 1.15.0 snapshot implementation. Both ordinary and Figma-provenance cases retain the exact digest and continue in 1.15.1; durable completion remains complete without old execution receipts. They are synthetic compatibility evidence, not proof of real user authority.
- Duplicate or unsupported new plans report a preparation gap; the tool does not silently edit an approved attachment inventory. Correct the affected draft under the existing content workflow. Unchanged valid approvals retain their scope; approval schema, lifecycle rules and completion policy are unchanged.

## Verification

- Focused Figma suite: 20 passed, 0 failed, 0 skipped.
- Full source suite: 452 passed, 0 failed, 0 skipped; optional PDR Verifier handoff fixture used installed verifier 1.27.0.
- TypeScript: `npx tsc --noEmit --pretty false` passed.
- Skill Creator quick_validate passed.
- Cross-version compatibility controls: 2 passed, 0 failed.
- The release ZIP uses a per-file SHARE-MANIFEST.json and external whole-ZIP SHA256. Independent extracted-package runtime/test results are recorded outside the package so the package does not need to rewrite its own provenance.

No evidence regeneration, renewed user approval, actual ticket attachment upload or previously completed work is authorized by this audit.
