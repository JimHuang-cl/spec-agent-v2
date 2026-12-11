1.12.0：[成功流程與安全界線](sites-visual-workflow.md)。依當次HTTPS入口、正常登入與工具回應執行，不把歷史file:拒絕自動視為永久阻擋；實際policy denial保持pending。

1.11.0 視覺驗收額外前置：[私人網站先行](private-visual.md)。新視覺作業先通過 private-site-first-v1，不能只使用通用 browser-route。policy denial 仍優先，不以重新發布繞過既有拒絕。

Current 1.10.0 additions: [maintenance and origin policy](maintenance-1.10.md). New drafts use exclusive-v1 origin, concise-zh-v1 presentation and attachment-tags-v1 direct roles. Historical examples below retain their original policies.

# Publication and local records

## Conversation approval trace

The read-only HTML is for inspection only. Before publication, bind a real direct human message to the reviewed batch ID/version, exact issue IDs, Creator/method, current batch digest and review SHA256 using workflow.ts approve for receipts-v1 (owner-handoff-1.9.md), or apply-conversation only for legacy RD verbatim transfers (batch-format.md); new QA approval through the legacy route is refused in 1.14.2. Preserve the internal approval file/reference and returned authorization in the local manifest/ledger alongside creation intent; append later authorizations instead of erasing prior scope. Confirm the actual message, not only JSON fields. A changed review or batch requires renewed consent; gap/known/hold gates remain. No export/import or page editing is required from the user. Offline verification is not consent.

當次欄位以 [動態欄位／API 規則](live-fields-api.md) 為準：確認 ProblemType hidden/absent 時不強制分類；metadata／歷史與當前 UI 分別記錄。附件取得與讀回僅 API，失敗列缺項，不改由瀏覽器下載；下文歷史 browser-download 示範保留作追溯，非目前附件取得路徑。

## Browser (default: internal first)

Follow [internal-first-v1](browser-routing.md) before any browser operation. Prefer the internal browser. Only observed unsupported internal login or required functionality permits already authorized Chrome; policy denial stays pending with no surface/transport workaround. Unknown action outcome requires reconciliation before switching.

Before create, require passing severity assessment/evidence/mapping checks under severity.md and verify the live selected value/label/template against the approved remote mapping. Preserve severityAssessment and its rationale/evidence/mapping in the ordinary local manifest alongside the observed ebug.severity. If readback differs, record the actual value and a mapping discrepancy, never silently relabel the assessment. A legacy record missing assessment can retain real publication receipts without claiming grading validation.

Use current documented browser APIs and authenticated session; no credentials in artifacts. Open the exact named TR, scope its Create eBug section (other Create buttons may exist), confirm product/eBug template, follow its Create button and verify inherited Parent TR Code. TR summary template can differ from eBug template. Do not substitute a standalone legacy create URL for a named TR.

IF3 has custom comboboxes and top-level controls; legacy may use QueryEbug iframe/native selects. Inspect live labels/values; dynamic IDs are not stable. Do not enumerate huge OwnerID lists. Verify required controls, actual Creator, source/owner, severity and applicable visible problem type, OS/language, N/M and target build. Use exact reviewed title/body, without newline rewriting after replay receipt creation.

Inspect live upload limit and supported file chooser mechanism. IF3 may use a multi-file input; verify append-versus-replace behavior. Legacy hints: flname1..N are ordinary uploads; flname0 is HW info; add only needed slots, count + controls before selecting the last, no extra trailing row. Do not apply those selectors to IF3. Blocked browser permissions leave a handoff; never bypass them by switching transport or omitting evidence.

Append durable create intent before submit. If response/BugCode is uncertain, search/readback before retry. On success immediately record actual BugCode/URL, then complete pending attachments/readback. Validate actual title/body/target/TR/Creator/classification and every attachment filename. Download/hash readback where supported and authorized; filename-only checks must disclose their limit. Never use legacy default status/action/log values as observed evidence. Keep result tabs for review.

## Pre-submit reconciliation and inherited Profiles

### Distinguish ticket Save from Profile Save

Before any IF3 save, inventory **all** exact Save controls from fresh visible DOM and inspect their local section, button type and form association. In the observed existing-ticket editor, Profile Save is `button[type="button"]` beside Delete / Save as New Profile; the actual ticket Save is `button[type="submit"]` in the Actions footer beside Back without save. Both belong to the same form containing DescribeIssue. Type or shared form membership alone is insufficient. Never choose `.first()`, `.last()`, `.nth()` or the first matching type to resolve ambiguity. Scope the locator to the observed section, require one visible enabled match, and re-observe after navigation or a modal.

Run `node --import tsx scripts/save-target.ts observed-save.json` against the captured metadata (schema/example: [save-target.sample.json](../examples/save-target.sample.json)). Visibility/enabled/form flags must be real JSON booleans, not strings. For the observed Profile control require type=button and a local Profile section without Actions; for the ticket control require type=submit and its Actions footer. The checker is offline: it cannot authenticate DOM observations, locate/click controls or grant permission. Recheck the live match immediately before clicking. An upload-only page may have a different Save layout; inspect that page independently, do not force the editor's selector onto it.

Profile mode also requires backup.path, backup.bytes (1 byte–16 MiB) and backup.sha256; the CLI resolves the file beside the input JSON and hashes its actual bytes. Missing/changed files block the check. Source, identity, freshness and authorization declarations still require independent operator review: matching bytes alone do not establish them. Older ticket-save input remains supported; older Profile metadata-only input now holds until a real backup file is supplied. This intentionally tightens only the new Profile preflight; it does not migrate historical publication receipts or require a Profile change to edit a ticket. [The blocked historical-backup sample](../examples/save-profile-historical.sample.json) is synthetic and should exit 2 even though its local file hash matches. Exit 0 is consistency only, 2 means gaps, 1 means invalid invocation/input; no result replaces conversation approval, replay, dedupe or publication readback gates.

For an authorized reusable Profile change, first retain the actual named live Profile export or a server revision, its bytes/hash, timestamp and identity. A historical ticket's ProfileData, a screenshot of selected fields, identical historical copies or a successful past save is a recovery candidate, not proof of the current reusable Profile immediately before overwrite. Do not turn those into a claimed complete rollback backup. If no verifiable current backup/version is obtainable, keep the Profile unchanged and complete independently authorized ticket edits.

If a ticket-save attempt yields **Save Profile success**, stop further save attempts, preserve the exact message/context and report the side effect. It proves a Profile mutation, not ticket completion. Investigate verified exports/revision history and restore only a supported known version within the authorized scope; otherwise record the unresolved recovery and minimal missing source. Do not delete/recreate the Profile or guess from historical ticket data. Preserve the completed ticket separately and verify its exact text, current attachments and other fields. See [the maintenance incident example](../examples/profile-save-maintenance.md).

Repeat live dedupe immediately before submission, across the relevant product pools (including Classic/Qt where applicable), with Creator/owner/status filters broad enough to include closed/cancelled matches. Save actual query controls, time, result count and receipt references. Explain why each close match differs by trigger/result/scope; search failure remains unknown. Title searches have semantic limits. BF-045's two queries and counts are historical examples, not a universal query set or an exhaustive no-duplicate guarantee.

A Create form may inherit an unrelated saved Profile even when opened from the correct TR. Read live fields, replace stale version/build/title/Description/N/M/severity and, only where the current template exposes Problem Type, clear obsolete checkboxes before selecting the approved ones. Compare the complete applicable selected set; confirmed hidden/absent needs no fabricated selection. For fresh QA filings, clear inherited Due Date and set Priority(RD) to N/A. Record both values in formRdFields. Omit Due Date from expected write fields and record its blank readback. Existing blank Priority(RD) receipts remain compatible. Set qaFilingPolicy to rd-fields-unset-v1 in standalone receipts. Verify optional fields too; leave unsupported OS/hardware choices unset instead of inventing values. Dynamic IDs beginning with a digit require quoted attribute selectors such as select[id="9example"]; do not reuse historical IDs.

Overwriting inherited form values does not itself require saving a reusable Profile. Save/overwrite the existing Profile only when the user's scope includes that persistent change; do not create a new Profile or delete another one implicitly. Record intent and wait for observed Save Profile success (or actual equivalent), then close the modal before opening the upload chooser. A chooser timeout can reflect an unclosed success dialog; inspect current state before retrying. Saving Profile is not Create eBug or Save and submit later.

## Exact readback and byte delivery

After create, capture the actual BugCode/URL immediately, including when a transient DOM timeout is followed by a successful navigation. Resume readback on that ticket; never create again. Compare rendered Description textContent (preserving pre-wrap newlines) and title with exact approved UTF-8 text. IF3 may decorate quoted objects or auto-link ZIP-like names; text equality does not validate those links. Download only the real Attachment-table links, not auto-generated http://filename links in Description. Preserve the approved text; disclose a rendering limitation rather than silently editing it after approval.

For marked images / original recording / two-ZIP delivery, verify exactly the selected non-archived upload rows (BF-045 used five, other issues may differ). Download each from the created ticket, record its actual returned local path/time, size and SHA256, and compare with pre-submit bytes. A pre-existing Downloads file or pre-create upload test is not fresh published readback. Do not infer freshness from a filename; correlate the download with the observed ticket link. Do not trim/transcode media. Hash-identical ZIPs inherit previously verified member integrity; if ZIP bytes differ, revalidate extraction/member hashes and hold delivery completion.

Use bundled scripts/publication-receipt.ts to check an offline receipt containing scoped dedupe, Profile/form checks, exact expected/observed text and fields, full expected attachment inventory and downloaded files. It detects missing/extra/duplicate files and changed bytes; it cannot prove remote truth, freshness or authorization. Supply publicationReceiptPath to record-published-ebug.ts to bind the validated receipt to the manifest's text/attachment hashes and BugCode before any local writes. Omit it for supported historical/partial records, retaining truthful pending flags. See [the BF-045 worked example](../examples/bf045-publication.md).

## IF3 API (explicit optional method)

Requires current user selection and permitted network/authentication tools. A restricted read-only client is bundled (readonly-api.md); the separately gated create-api.ts write module does not expand that client, and no token manager is bundled. See live-fields-api.md for current preparation/execution limits and unresolved DueDate behavior. Before mutation inspect authorized current API documentation/observed traffic, resolve request/response shape, dynamic template fields, Creator semantics, TR linkage and attachment endpoint. Missing schema/auth blocks this method; ask for method/input resolution, not fabricated requests. Never silently switch from browser because upload failed.

Attachment historical hints: TSR.EbugSearch, TSR.TRSearch, TSR.SP.GetOldEbugData and POST /api/TSR/Ebug/Create. These are discovery hints, not an executable contract; TR serial length and old template IDs do not prove current routing. Use the same reviewed bytes, durable ledger and uncertain-create reconciliation as browser. HTTP success does not establish complete attachments or correct TR. Keep tokens out of HTML/source/logs.

## Durable ledger

Use `.scratch/ebug-creator/<batch-id>/filing-ledger.jsonl` with issue ID, time, batch digest, method and observation/receipt refs. Append events before/after each external side effect: intent, uncertain-create, created (BugCode/URL), attachments-pending, readback-pending, complete or held. An intent without confirmed outcome is uncertain, not a retry instruction. Existing BugCode means finish upload/readback, not create. Later events update current stage without deleting history. Complete requires observed readback. Independent approved issues continue when one is held.

## Compatibility with verify-ebug

Ordinary bugs keep `.scratch/create-ebug/<slug>/manifest.json`, `ebug-draft.md`, `published-ebug.md` and adjacent staged evidence. Preserve existing keys/history/verification attempts. Manifest holds:

- `ebugTarget`: product, productId, project, templateId, version, actual submitted buildNo, captured releaseLabel (explicit Not captured when unavailable).
- `featureName`, exact `shortDescription`, exact `description`, ordered `uploadFiles` with group/path, source/batch/ledger refs and attachment hashes.
- Generated Test Case source requires `verificationContract`: real `specSource`, `preflightYaml`, ordered `testCases` containing exact `path`, real `claimIds`, `remoteScope` exact/related_only and reason, actual `collectionProfile`. Validate Claim existence against the exact YAML. No globs. Only published reproduction paths are exact.
- `ebug`: observed `bugCode`, actual `bugUrl`, actual severity, publishedAt/publishedBy and `publishVerification` containing only actual observations/flags; unknown state/log is Not observed. Record real source TR relation, attachment verification limits and publication receipts. Do not invoke a legacy recorder that supplies invented successful defaults.

Publication signals are distinct from later fix verification. Never overwrite immutable verification attempts. Historical records need no migration/recollection. RD transfers update source Markdown/list instead of forcing this second record unless requested. No automatic commit.

## Optional report/KB writeback

When requested, append BugCode/status to KB without changing QA verdict. Use documents skill for a separate sent Word copy: actual Creator/method/TR/version/build, BugCode table, full filed cards and evidence images; render and inspect. Preserve original reports. Counts reconcile confirmed bugs, non-bugs and unresolved observations; known is not newly created. Supply Feature/AI Found/Created/Known dashboard statistics, but modify a shared sheet only on request and with the relevant sheet skill. Missing local images are disclosed, never silently dropped.

For optional marked-images/original-recording/two-ZIP delivery, follow [attachment-delivery.md](attachment-delivery.md). Originals remain byte-preserved and member-bound; upload only attachment rows without archivedIn, retaining member inventory in local records. RD original transfer remains unchanged.


Conversation-binding acceptance: require exact current canonical rendered HTML, not merely a digest string anywhere in a file. Validate matching sidecar manifest and every asset hash before producing a handoff. Old renderer output must be regenerated and newly reviewed; legacy internal apply remains compatible but is not human consent.



Create API and UI filing have distinct field rules. The UI clears inherited Due Date, selects Priority(RD) N/A and verifies Problem Type only when the current selected template exposes it (live-fields-api.md). The Create API does not accept ProblemType. In the single TEST ONLY case [VDE261104P0040](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/VDE261104P0040) on template 23147, omitting ProblemType left the key absent from raw IF3 readback. Record that as absent, without inferring a database value or assuming other templates behave identically. Omitting DueDate returned 0001-01-01T00:00:00. Preserve that raw value in API evidence and treat it as a default date that fails the UI blank Due Date check. This historical result does not settle the current contract: the user now says DueDate optional while the official page read 2026-12-02 still says required. Current preparation omits DueDate, but omission/null/empty behavior remains unverified; do not claim the blank requirement passed (live-fields-api.md). The title and Description matched exactly, both uploaded attachments matched SHA-256, and the test ticket was verified Cancelled. The bundled client remains read-only.
Optional read-only API lookup/download uses [readonly-api.md](readonly-api.md). It does not change the selected publication method, waive approval, certify reproduction or perform automatic local publication writeback.

## HTML-contained delivery

Use directAttachment from human-delivery.ts for uploadFiles: no separate upload for hash-verified embeddedIn image/AI MD rows. Upload the containing HTML once; preserve member rows, humanDelivery and source hashes locally in embeddedAttachments. Verify downloaded remote HTML SHA256, then its embedded image/MD bytes against the reviewed members. A mere link is not delivery; videos, Repro ZIP and diagnostics stay direct unless a supported verified container exists. Never remove prior remote attachments automatically.

For review-v1 QA, follow [filing-checks.md](filing-checks.md): include the proposed formal Linked Ebug plan in conversation approval; after authorized creation verify actual BugBelong and formal Linked Ebug codes/receipts. publicationReceipt is required for review-v1 local publication writeback. Preserve approved snapshots; append observed readback locally, never fabricate linkage or broaden authorization.


## 1.8.0 current-policy overlay

New/revised QA drafts follow [filing integrity](filing-integrity.md), including English prose outside permitted Chinese summaries, prior-year highly similar formal links, evidence-support review versus new replay, dedicated Linked Bug Save, and current-state/immutable-history separation. Historical examples remain historical; do not silently rewrite them or treat unmarked compatibility as current-policy compliance.


## 1.9.0 新準備流程

新準備／修訂以 [owner handoff 整合規則](owner-handoff-1.9.md) 為準：Source 預設 ZIP／100 MB 雙預檢，receipts-v1 內容核准與執行分離，具名診斷限制、人類 Severity 裁定／依發單 project 決定的 Qt 標籤及 current index。舊格式維持相容；不得以歷史相容冒稱新政策合規，也不得回改歷史核准／Evidence。


### Figma comparison — 1.15.0

Fresh Figma Agent visual findings follow [Actual/Figma comparison](figma-comparison.md). Deliver reviewed evidence once directly or as a verified HTML image. Existing exact approvals remain resumable; local generation does not grant remote authorization.


### Summary-first QA — 1.16.0

New/reorganized QA follows [Summary-first Description](summary-first-1.16.0.md). The generator, fresh review, approval and new-work checks enforce the order without optional marker bypass. Historical inspection/resume and publication readback preserve original text; no additional confirmation or migration is introduced.

Use `check-draft --new-work` for standalone fresh drafts, or set the JSON boolean `newWork: true` in standalone draft, title or material inputs. Non-boolean values are rejected. Batch review and approval apply the fresh rules automatically. An existing content approval without the new filing policy continues under its original scope. Preserve observed RD edits on an already completed issue.

QA API 省略 DueDate 後的指定最小日期，依 2026-12-02 使用者授權可接受為已知限制；保留 raw 值與 create journal proof，不當成空白，也不要求改填假日期。僅此 API 例外，UI 與其他欄位規則照舊，詳見 [API 相容規則](live-fields-api.md)。
