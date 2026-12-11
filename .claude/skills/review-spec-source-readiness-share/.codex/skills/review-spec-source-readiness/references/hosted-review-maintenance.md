# Existing hosted review maintenance

Use for authorized presentation, reply synchronization and publication updates. Read pm-collaboration.md and the available Sites skill for service operations. This reference documents reusable behavior; Site URLs, project IDs, Sheet IDs/ranges, question lists and product-specific wording belong in the selected project's configuration and review-local provenance.

## Architecture and authority

- Keep a portal with stable hash/tab navigation and separately addressable review-round pages. Embedded pages may use same-origin iframes; standalone pages must remain readable. Preserve direct links, lazy loading, responsive height and tab keyboard navigation when present.
- Keep review catalog/source evidence, portable generated HTML, hosted wrapper/client and server API as distinct layers. The catalog supplies questions; Google Sheet supplies formal replies. A hosted wrapper may add live data to the portable artifact without redefining review findings.
- A Worker or equivalent server serves pages and same-origin reply endpoints. Existing rounds may read/write through an authorized Apps Script receiver; a newer round may use a read-only Sheet adapter. Do not route new IDs through an existing write service until that service supports them and real writes have been verified. Read-only integration keeps native Sheet editing links.
- Configure adapters per round: native Sheet identity, current range/columns, expected stable question IDs and supported actions. Normalize to a question ID plus answer, confirmation status, responder, date and decision basis. Validate missing/duplicate/unexpected IDs and malformed columns before applying data. Re-read rows after sorting/insertion; row position is not identity.
- Keep credentials, shared keys and upstream write configuration server-side. Enforce supported IDs/actions, request limits, origin checks and conflict handling for writes. Practice endpoints/tabs stay isolated from formal answers. Never add secrets to snapshots or publication records.

## Shared reply state and fallback

Use a common renderer/client for reply blocks and a shared normalized state for badges, filters and portal totals. For iframe messaging, check exact origin, expected sender and message shape; parent accepts only its owned frames and children accept only the expected parent. Apply updates by ID, not display order. Preserve other rounds when one adapter fails.

Saved replies may provide immediate/offline display. Record capture time, source Sheet/tab identity and included IDs with the snapshot, then show 「保存回覆：<擷取時間>」「正在同步／已同步／同步失敗，顯示保存回覆」 as appropriate. Record the successful sync time separately. Do not erase saved answers on failure, label unqueried records as empty, or silently claim freshness. Empty replies from a successful validated read may clear an older answer. Keep answer status separate from product-decision acceptance.

When adding a round, register its questions in the round page and portal state together. Update counts, reply content, confirmation metadata, badges and relevant filters in the same change. Totals count the configured active IDs once; retired/history entries remain accessible but do not inflate active counts. Do not copy a previous feature's fixed counts or IDs.

## Source update and publication

1. Identify the existing Site from its hosting manifest or service-returned identity. Read current access and open its latest source using the Sites workflow; preserve local changes if remote history advanced.
2. Classify the change. Reply/presentation-only work preserves semantic gates and unresolved branches. Changed source requirements use the skill's incremental/full source-review path.
3. Modify source catalogs, configuration, shared renderer/client or hosted templates. Regenerate outputs. Do not append feature-specific scripts or hand-edit generated reports as the reusable maintenance method. Existing manually assembled sites can be maintained in their source templates while shared rendering is migrated explicitly; do not claim they already use the bundled renderer.
4. Validate affected output and integrations before publication. Run required type checks/tests for code changes and existing supported fixtures for schema/example changes. No schema migration is implied by these presentation rules.
5. Build with the selected project's supported toolchain. Use the current Sites helper to push the exact source, package its matching output, save the version and deploy with the existing audience. Preserve source commit, archive hash, version and deployment IDs. Follow accepted automatic-publication behavior only when the service explicitly returns it.
6. Confirm terminal deployment success. Record URL, source/output hashes, deployed version, verification time, reply snapshot/sync provenance and verification limitations beside the review. Reuse a saved version after a deployment retry; do not create a second Site or duplicate save to recover an uncertain result.

On Windows, pass source credentials only through the helper's hidden stdin and complete the actual terminal line input. If packaging requires an unavailable shell, use a supported runtime or reproduce the documented staging/manifest/archive contract with available tools. Verify the exact pushed commit and matching build; do not skip packaging validation or expose credentials. Follow Sites troubleshooting after failures, and distinguish source push success from package/deploy success.

## Acceptance scope

Check every registered round's ID mapping and reply shape. Verify a nonempty answer, an empty answer, a multiline answer, an answered item awaiting another person's confirmation, and unavailable/malformed upstream data using existing fixtures or focused checks. Verify answer text renders literally, and repeated updates do not duplicate reply blocks or listeners. Preserve history and prior formal answers.

For the delivered UI, check representative answered/pending cards, metadata/basis, Sheet question links, new-round tab/direct links, overview totals, filters, standalone/embedded pages, narrow layout and iframe height after content updates. Check that failed synchronization visibly retains a dated fallback and that successful synchronization refreshes both content and counts. Report sample scope and untested browser behavior; static checks or API success alone do not establish visual acceptance. Publishing read-only presentation changes does not authorize test submissions, Sheet permission changes or sending PM messages.

## Compatibility

These rules add a maintenance mode to the existing trial workflow without changing `source_answer_review/v2`, question catalog schemas, semantic-review gates or Sheet permissions. Existing portable reports and anonymous write integrations remain supported. Legacy snapshots without capture provenance remain usable only with an explicit 「擷取時間未記錄」 limitation until recollected; never invent their capture time or rewrite recorded evidence.
