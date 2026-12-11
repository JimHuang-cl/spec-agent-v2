# Optional Procedure

當次 Create 欄位或 API 準備先讀 [動態欄位／API 規則](live-fields-api.md)；適用範圍依該頁，不回改歷史或新增 RD／maintenance QA gate。

Paths in commands remain relative to the skill root; document links are relative to this reference. Read only this procedure and its applicable linked rules for the current stage.

- **PDR verifier handoff (offline)**: when handing an existing published PDR issue to powerdirector-bug-verify v1.25, retain the existing manifest, original batch/issue identity, reproduction receipt, expectedSourceRefs and starting-file bytes. The verifier's `verification_result.py handoff` imports these with an observed current remote snapshot; it does not modify this skill's schema, grant testing/publication, or convert historical replay into a current result. See [PDR verifier handoff](pdr-verifier-handoff.md). This is not a filing gate and adds no dependency for ordinary creator use.

- **Read-only API**: explicitly scoped search, form/template readback and current-attachment token downloads/hash comparison use [readonly-api.md](readonly-api.md). No token manager or remote writes; no automatic approval or canonical-record update. Explicit existing token files are supported; verify complete saved readback and append-only local acceptance using the on-demand live lessons/checker in readonly-api.md.

Separately authorized Windows/PDR testing/modeling must load the sibling [spec-agent-recording-guard](../../spec-agent-recording-guard/SKILL.md) and its companion reference from their actual installed paths alongside the collector. Follow the repository's 2026-10-20 policy: issue-reproduction default, bounded reproduction and recorder finalization, no-video limitations explicit. Do not adopt imported continuous-recording or step-count thresholds. Offline preparation does not initiate recording/testing.
