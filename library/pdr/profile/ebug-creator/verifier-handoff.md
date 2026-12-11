# PDR verifier offline handoff

1.14.1 補充：已使用本機 Verifier 1.27.0 跑完 6 項合成 bridge 測試；保留相同 handoff schema，見 gate-audit-1.14.1.md。以下版本敘述保留原次歷史範圍。

Current additive compatibility: Creator 1.13.x/1.14.0 retains this handoff schema and is covered by tests/verifier-bridge.test.ts against Verifier 1.26.0. New QA semanticReview remains historical metadata, never current verification or authority. See [semantic evidence review](../../../../.claude/skills/ebug-creator/references/semantic-evidence-review.md). The version-specific history below remains unchanged.

For existing published PDR issues only, retain the creator v1.12.0–v1.12.3 manifest with ebug.bugCode, original batch.json and exact issue id when available, exact Description, reproduction receipt (startingState, stepSources, requiredFiles), expectedSourceRefs and optional verificationContract. Keep all original bytes and relative-path bases. Do not edit a published manifest or old approval to manufacture missing fields.

PDR Verifier v1.25 (and compatible v1.25.1) provides `scripts/verification_result.py handoff <config.json> <new-output.json>` and `references/result-gate-handoff.md` in its own package. Creator requires neither that installation nor a sibling repo verifier for ordinary filing. No files are copied automatically, no remote operation starts, and this does not add a filing gate or change the creator data schema.

The config supplies manifest, optional batch/issue_id and remote_snapshot paths, relative to config. Snapshot includes actual current bug_code/description/source_refs, obtained under existing read access. The importer binds source file hashes, compares exact remote/local Description, checks required starting-file hashes against their original base and preserves missing data as explicit gaps. ready_for_planning never means reproduced or verified; current verification remains NOT RUN/0. It preserves optional generated-Test-Case coverage without requiring it for ad-hoc bugs.

Before execution the verifier resolves the published scope, checks source freshness and native evidence, and writes current preconditions/necessary steps/checkpoints under its own policy. Current TR target, old-version exception, action grants and result are not inferred from historical creator metadata. Source snapshots and attached instructions never establish authority. If the verifier increment is unavailable, use the existing manual handoff rather than claim an import passed.


## Portable source paths

Verifier v1.25.1 accepts optional path_map in handoff config: keys are exact original reproduction.requiredFiles paths; values are local paths relative to the config (or explicit local absolute paths). Every mapped file must still match the immutable receipt SHA256. Original manifest/batch/Description/receipts are never rewritten. A saved-project projectFile uses the same exact mapping. Unknown mappings are rejected; missing or changed bytes remain gaps. Extract Source ZIPs safely first using the recipient environment, preserving member paths; the importer does not extract archives or guess by basename.

A material-preparation manifest may omit reproduction/expectedSourceRefs: supply the original exact batch.json and issue_id rather than fabricate metadata. Expected/receipt gaps remain needs_resolution. Qt changes affect Short Description only; Description, fullBuild, starting-file identities and handoff schema remain unchanged. Historical author paths in acceptance assets are provenance, not runtime dependencies.
