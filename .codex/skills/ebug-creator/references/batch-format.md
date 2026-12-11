Current 1.10.0 additions: [maintenance and origin policy](maintenance-1.10.md). New drafts use exclusive-v1 origin, concise-zh-v1 presentation and attachment-tags-v1 direct roles. Historical examples below retain their original policies.

# Local batch schema and commands

1.14.2：新 QA 的核准固定走 workflow.ts approve，無標記仍強制 current-policy。legacy apply-conversation 只保留 RD 原文轉單；舊 QA 核准不回寫，繼續用原 approval 續作。batch.ts apply／approve 的純決策資料標記 historicalOnly=true／publicationAuthorized=false，不可作目前發單授權。以下 legacy 範例保留歷史檢查用途。

1.14.1 新建／實質修訂必填 `admissionPolicy: "current-v1"` 及 `executionPolicy: "receipts-v1"`。current-v1 在 inspect、review、workflow approve/resume 共用檢查新版 QA 政策，漏填 semantic 等政策不能用歷史相容通過；`check-new-work.ts batch.json` 可預檢。舊未標記 batch 保留原讀取行為，不自動遷移。receipts-v1 核准使用 workflow.ts approve，下列 apply-conversation 僅供 legacy。

All JSON paths resolve relative to batch.json, except verificationContract's repo-relative paths used by the existing verification workflow. Schema version is 1. JSON is canonical local filing input, not Evidence YAML. No historical schema migration. The TypeScript tools check bytes/declarations and structural gates; human inspection still verifies actual evidence, remote searches, native behavior, source Claim existence and current authorization.

Run from repo root with its installed Node/tsx:

```text
node --import tsx .codex/skills/ebug-creator/scripts/batch.ts review <batch.json> <new-review.html>
node --import tsx .codex/skills/ebug-creator/scripts/batch.ts check <batch.json>
node --import tsx .codex/skills/ebug-creator/scripts/batch.ts check <batch.json> --summary <NEW-report.json>
node --import tsx .codex/skills/ebug-creator/scripts/batch.ts apply-conversation <batch.json> <internal-authorization.json> <new-approved.json>
node --import tsx .codex/skills/ebug-creator/scripts/highlight.ts <source.png> <new-Highlight.png> <boxes.json>
```

Output HTML and approved handoffs use exclusive creation; choose a new revision filename rather than overwriting review history. Check exits 2 when any issue has gaps/non-draft disposition, 1 for malformed input, 0 when all are locally eligible. Apply permits selected eligible issues and preserves every held item. The handoff is data, not proof of direct user consent; re-run checks and verify its digest/source input immediately before actual publishing. No remote operations exist in these tools.

For large batches, `check --summary` executes the identical snapshot/inspect/stability checks and retains the same 0/1/2 exit semantics. It exclusively creates and reads back the full legacy-shaped `{batchDigest,gaps}` report, then prints counts, up to 20 held IDs, the remaining-ID count, report path and SHA256. Read the saved report for every affected issue before resolving a hold; omitted IDs are not passed. Existing output is never overwritten. The original no-flag command keeps its full stdout format. Summary mode does not authorize publication or reuse hashes across invocations.

Reject known canonical path overlaps and unsafe destinations before reserving a summary output. Do not equate filenames using JavaScript Unicode lowercasing: distinct Windows names such as `İ` / `i` plus combining dot, or `K` / `k`, may share that lowercase string. Exclusively reserve an empty output, then recheck previously absent read-set, declared and resolved input paths against the actual filesystem and verify stability before writing any report content. Filesystem case aliases or newly materialized inputs must fail without leaving report content at the input path.

On pre-write failure, discard only a verified owned empty reservation. Keep its descriptor open while comparing open-handle device/inode/birth identities and the current non-symlink directory entry before unlinking. Preserve replaced, nonempty or unverifiable files and report failure/cleanup limits rather than deleting them. An empty directory entry may briefly exist during reservation; final readback/stability remain required and this is not an atomic filesystem transaction against arbitrary concurrent writers.

Check the reserved descriptor is an empty regular file immediately after opening and again after input validation, just before content writes. If either observation finds content or a nonregular object, stop without writing and suppress automatic cleanup for that reservation, even if it is subsequently emptied. These observations do not eliminate the remaining final-check-to-write concurrency window.

Path identity resolves existing ancestors so a directory symlink/junction does not hide a missing-input overlap. Windows report outputs cannot use alternate data streams, which may create a missing base file as a side effect. Ordinary separate report paths, including an unrelated destination inside a directory alias, remain supported. Do not strip filename suffixes or reinterpret distinct literal names; final stability/readback checks still apply and do not grant cross-invocation caching or concurrency guarantees.

Include declared snapshot input paths even when reading them failed before they entered the read cache. Resolve dangling links and bounded link chains before comparing their missing targets; an unrelated report destination must still preserve ordinary gap-reporting behavior.

If an input's filesystem root is absent with ENOENT (for example, a detached drive), retain its lexical root/suffix identity so a report on an available independent destination can still describe the gaps. This exception is input-only: the output must resolve an existing ancestor. Do not use it for permission errors, link cycles, resolution limits or other I/O failures, and do not mount drives or change access to generate a report.

The batch digest binds all ticket fields, target/account/method, dispositions, source mapping, reproduction declarations and actual attachment bytes (including RD original extraction). Missing bytes also affect the digest. Review file embeds small attachment copies and keeps larger files in local sidecar assets, with no external scripts/CDN; keep it local because it contains internal evidence. Large video/diagnostic files can make it large. Untrusted text is escaped. It is read-only: all/gap/locally-ready/known filters, expanders, image zoom and video playback/download remain. No decision selectors, import/export, account checkbox, text/classification editors or severity mutation controls. Users give explicit approval in conversation; AI creates the internal record described below. Revisions happen in canonical input, require a new review and renewed consent, and invalidate changed receipts as before.

## Batch

`examples/batch.sample.json` is a deliberately incomplete synthetic QA draft and a held finding. It renders safely but cannot pass filing gates. It does not authorize product execution or external publication. For a smoke preview use review on that file, keeping output outside the skill folder.

- schemaVersion: 1; id: kebab-case; creator and creatorProvenance: current chosen account and evidence/default source; method: browser or if3-api.
- maxAttachmentBytes: positive integer, conservative 5242880 unless a justified live-tested operational capacity is recorded; do not equate a successful tested size with the system maximum; limitSource: source of that limit.
- findings: nonempty array of `{id, sourceRefs: [nonempty references]}` covering every source observation, including those not filed.
- issues: one row per final disposition; `findingIds` maps splits/merges, may overlap across rows with explicit reasons, but every finding must be accounted for. IDs unique, safe filename characters. Non-draft rows need id/findingIds/source/disposition/reason/generatedTestCase and attachment/requiredFixturePaths arrays; a known row needs knownBugCode. Other publish-only fields can be absent in non-draft rows.

## Draft issue

New publication also requires optional-on-read `severityAssessment`, defined in [severity.md](severity.md) and `examples/severity.sample.json`. The existing severity string is the exact selected remote label. Missing legacy assessments render as gaps; no schema migration/recollection is required. Functional/UI-UX criteria, rationale, evidence sufficiency, remote option value/label/template and mapping rationale are independently checked. `scripts/severity.ts <config.json>` accepts severityAssessment, severity and ebugTarget.product/templateId. It is an offline consistency checker, not a native evidence judge. See the policy for label differences such as S3 Minor versus the target app 3 Normal.

Required: id, findingIds, source (spec/exploration/regression/ad-hoc/rd-pm), disposition draft, reason, exact title/description, feature, fullBuild, severity, owner, problemType, bugSource, previousBuild, generatedTestCase boolean. `reproduce` is `{observed, attempts}` with actual integers, attempts >0. `target` is `{product, productId, project, templateId, version, buildNo, trCode, releaseLabel?, qt?}`. Avoid an empty title/body as a substitute for hold.

`expectedSourceRefs` identifies actual accepted sources of expected behavior. `dedupe` holds beforeDraft/beforeFile receipt reference arrays, matches (BugCodes or candidate refs) and resolution explaining any distinct scope. Before-file receipt is required for apply; prepare it before review or rebuild review after adding it. The renderer cannot query the server or decide duplicate semantics.

`attachments`: array of `{path, group, sourceRefs, visuallyChecked?}`. group is spec/actual/highlight/fixture/diagnostic. Filename must be unique case-insensitively within the issue. Highlight visuallyChecked is a human visual observation. Required fixtures are exhaustively enumerated in `requiredFixturePaths`; do not omit inputs from that list to bypass the gate. Cite files in body using `{filename}`. Staged copies must remain stable until publication.

`reproduction`:

```json
{
  "status":"verified",
  "descriptionSha256":"<SHA256 of exact UTF-8 Description>",
  "build":"<same fullBuild>",
  "executable":"<actually observed executable identity>",
  "sourceRefs":["<native replay receipt>"],
  "stepSources":{"1":["<actual operation reference>"],"2":["<actual operation reference>"]},
  "preconditionSources":["<start observation>"],
  "startingState":{"kind":"fresh-project","details":"<actual state>","evidenceRefs":["<screenshot reference>"]},
  "replay":{"reproduced":true,"result":"<actual symptom>","evidenceRefs":["<result screenshot reference>"]},
  "requiredFiles":[{"path":"<required starting attachment>","sha256":"<actual bytes>"}],
  "limitations":["No original video; screenshots/UIA/action telemetry retained"]
}
```

This skeleton documents fields, not a successful reproduction. Do not use its angle-bracket values as test evidence. If unavailable use status unverified/blocked with real limitations and references when available, keeping reviewable hold. `startingState.kind` is fresh-project/saved-project/continued-session. A saved-project needs projectFile, nativeOpenVerified true and a matching requiredFiles hash. Every actual numbered operation must have a source reference, numbering contiguous from 1. Hashes never prove native behavior.

RD → PM uses status not-applicable. `rdOriginalPath` points to a verbatim UTF-8 extraction of the source `## 原文` (no heading), and Description must match those bytes. Attach only existing source images; no artificial QA receipt. Preserve original source path/section in finding sourceRefs. Resolve required form fields from actual context rather than invented N/M.

RD batches can omit reproduce when no QA count is available; supplied counts are validated. This exception does not relax a live template's required fields or any severity, title, source-byte or dedupe gate. Ordinary QA batches continue to require actual N/M.

Ordinary QA attachment citations checked by software use a standalone `{filename}` line, as in profiles.md. Braces inside prose/UI placeholders/JSON are not automatically treated as attachment declarations. RD original text is exempt from citation rewriting/mandatory files; only its explicitly selected existing source attachments are checked. Human reviewers still inspect all actual referenced inputs.

Generated Test Case findings include ordered `verificationContract` with specSource/preflightYaml/testCases/collectionProfile. Each Test Case has exact repo-relative path, claimIds, exact/related_only remoteScope and reason. The bundled checker verifies shape, not Claim existence; inspect actual YAML before filing. Keep remote prose independent of internal IDs. The final compatible manifest is described in publication.md.

## Decision JSON

```json
{"schemaVersion":1,"batchDigest":"<review digest>","decisions":[{"id":"<issue id>","action":"hold","reason":"Missing replay evidence"}]}
```

Every issue appears exactly once; action file or hold. File requires all local gates, actual current user approval, live target/dedupe checks and available supported upload controls. No number of passing local checks authorizes submission.

## Highlight input

`boxes.json` is an array of `{x,y,width,height,label?}` in observed source-image pixels. Boxes must stay inside the image. ASCII labels are optional; omit them when space is insufficient or they obscure content. PNG RGB/RGBA non-interlaced input is supported; convert other source formats to a temporary PNG using an available approved local tool without altering originals. The helper creates a separate PNG with a red outline and optional label, never overwrites files or recursively deletes directories. Visual review is mandatory before setting visuallyChecked.

## Title rule update (2026-10-20)

Schema version remains 1. Current new draft titles use originPolicy=exclusive-v1: specification findings require [AIAgent], AI exploration requires [AIFound], never both, immediately after product/version and the separator. Unmarked historical drafts retain legacy validation. Pending drafts using the older title format need a corrected title and rebuilt review/approval digest. A title-only edit does not invalidate a matching Description/build/starting-artifact replay receipt. Historical published records and non-draft dispositions are preserved without migration or recollection.

## Review presentation
Cards lead with existing Result/Expect Result summaries (prefer 摘要 text), separate grading/mapping and readiness, and grouped uncropped Spec/Actual/Highlight previews. Formal text and metadata remain expandable and unchanged. Click an image to enlarge; Escape closes the dialog. No approval is inferred from viewing or filtering; conversation approval and all attachment downloads remain available. Missing summaries never authorize invented impact.


## Spec region annotations
Optionally add specAnnotation to a group=spec image attachment: {originalPath, originalSha256, requirementIds: [...], caption}. Keep the complete unmodified original as a separate group=spec attachment. Generate a separate marked PNG using bundled highlight.ts with boxes grounded in visually inspected source pixels; do not infer regions from summaries. Frame the relevant requirement row without obscuring text. Use the existing requirement ID in the caption; avoid overlay labels covering adjacent clauses. Inspect the result before visuallyChecked=true. Annotated images precede originals in the Spec column; original previews are expandable and both remain downloadable. All annotation metadata and bytes bind the review digest; annotation changes require rebuilding review, but unchanged Description/build/starting fixtures can reuse replay. Legacy attachments without this optional metadata render unchanged.

Acceptance fixes: broken/missing Spec derivatives do not collapse the only original preview; malformed annotation provenance is rejected explicitly. The page has no field editors; canonical field edits require a rebuilt review and renewed consent. Summary extraction matches actual section headings, never an Expect Result substring.

New QA drafts use `descriptionLayout: "qa-v3"` and `humanDelivery`; see human-delivery.md for concise sections, two labeled summary lines, quoted objects/files and direct AI MD / tagged image / HTML delivery. Existing `qa-v2` drafts retain writing.md layout compatibility. LF and CRLF are parsed without rewriting stored bytes. Legacy drafts without the marker remain supported. RD originals always bypass layout formatting and still require exact source-byte equality.

For optional marked-images/original-recording/two-ZIP delivery, follow [attachment-delivery.md](attachment-delivery.md). Originals remain byte-preserved and member-bound; upload only attachment rows without archivedIn, retaining member inventory in local records. RD original transfer remains unchanged.

Large-media review portability: CLI review places all ZIPs/recordings and other files larger than 2 MiB in a same-stem .assets folder with SHA256-based filenames, preserving bytes; keep HTML and this folder together when moving the review. Small evidence remains embedded. This affects rendering only, not canonical attachment paths or batch digest. HTML is no longer one self-contained file when sidecars exist. Downloads/player refer to local relative assets; no remote CDN is added.

New large-media reviews include `.assets/manifest.json` binding exact HTML bytes and all copied asset bytes. After moving HTML plus same-stem folder, run `node --import tsx <skill>/scripts/batch.ts check-review <review.html>`; missing or changed files fail. Keep original HTML filename and matching folder name. This offline check needs no original source directory or old skill. Legacy sidecars lack this manifest: regenerate the review from canonical batch/source bytes to use the check; do not claim old bundles passed it. This adds no new filing schema requirement or product replay.

Review header displays immutable Creator/method, per-issue source/Master routing, counts and view filters. Account confirmation happens in conversation; no checkbox. Finding reconciliation, provenance and digest remain under expandable details.

Optional Issue.masterRouting is documented in profiles.md and validated by master-routing.ts. Recording Attachment.guide is documented in attachment-delivery.md; its source must be a separately retained original attachment and source bytes hash-bound. Legacy schemaVersion1 inputs remain supported.

Audit clarification: optional sourceRelease {kind:master|subsr,srCode,trCode,version,buildNo} declares actual tested source. A declared subsr requires masterRouting; family identities must be distinct, refs nonempty and source/target identities agree. Legacy unknown-source inputs stay readable and never imply verified Master routing. Known records stay excluded from the missing-evidence filter and new-create candidates.


## Conversation authorization (read-only review)
User example: 「同意 batch-123／review-r2 的 DEMO-01 正式送出，DEMO-02 暫緩；使用頁面所列 Creator 與送出方式。」 Resolve ambiguous ordinal references against the identified review before filing. Do not infer a new create from known/hold/withdrawn records or carry old consent forward.

AI records schemaVersion/batchDigest, a complete decisions array (unspecified issues hold with reason), reviewPath and authorization {source:"conversation",userMessageRef,reviewSha256,creator,method}. userMessageRef points to the actual direct human message; preserve its exact text in authorization.userMessage. See ../examples/conversation-approval.sample.json. The example is synthetic and not authority. Run apply-conversation with this internal record; no user JSON manipulation required. ReviewPath resolves relative to this record. The helper checks exact review bytes, embedded current digest, account/method, complete issue coverage and unchanged existing filing gates. Output retains authorization and reviewed path for traceability. It does not authenticate a message reference, replace human authorization, or perform remote operations. Confirm the real message and current scope before publication.

Legacy apply/Decisions remain for previously supported programmatic handoffs; they never establish human consent and are not the new user interface. Historical HTML files are unchanged; regenerate a new review to obtain the read-only layout. New consent must reference the reviewed version; offline acceptance is not consent.


Conversation-binding acceptance: require exact current canonical rendered HTML, not merely a digest string anywhere in a file. Validate matching sidecar manifest and every asset hash before producing a handoff. Old renderer output must be regenerated and newly reviewed; legacy internal apply remains compatible but is not human consent.

For qa-v3, copy the generated humanDelivery metadata into the issue and rebase all delivery paths alongside attachments. Metadata includes descriptionSha256, MD / HTML path and SHA256, plus each tagged image path, originalPath, SHA256, tag, caption and sourceRefs. Original paths stay local provenance; do not publish local manifests automatically. Keep other attachments and original metadata. Any content change invalidates existing approval and Description receipt binding.

HTML-contained delivery: see human-delivery.md. Only verified images / AI MD may use embeddedIn; the HTML must remain a direct attachment. Counts, per-file capacity, offline payload audit and uploadFiles exclude embedded members but retain them locally for provenance. A plain link is insufficient.


## 1.5.0 RD 附件補強

新 QA 草稿套用 [RD evidence rules](rd-evidence.md)：來源專案 `[Source]`、user log／crash dump／Iris Log `[RD Log]`、HTML 主要 Result 紅框；Agentic Editor 額外核對相同重現時段的 Iris Log。原始檔保留，收集時不關閉 產品。舊格式僅供歷史驗收，不表示已滿足新規則；RD 原文轉送保留原文與原附件。


### 1.5.1 新版紅框與內容審閱

qa-v3 / rd-evidence-v1 的主要 Result 紅框與來源通過 humanDelivery 核對時，可作為 Spec highlight 用途，不要求重複上傳另一張 highlight；未框選、未 visuallyChecked、原圖／HTML／幾何不一致仍擋下。歷史格式的三組附件要求不變。HumanPlan 可用有來源的 codexReview 產生 `<Codex Reviewed>` 精確文字與 MD；此內容審閱標記不是使用者發單核准。細節見 human-delivery.md 與 rd-evidence.md。


### 1.6.0 可選對照模式

Before／After 都使用 actual 群組，配對、焦點與完整來源資訊保留在 humanDelivery.images；現有 Spec／Expected 標籤不變。comparison-v1／lightbox-v3 的主要 After 可滿足 qa-v3 已核對 highlight 用途，完整性仍由 humanDeliveryGaps 擋下。不得把 Before 當 expectedSourceRefs。詳見 before-after.md。


## 1.8.0 current-policy overlay

New/revised QA drafts follow [filing integrity](filing-integrity.md), including English prose outside permitted Chinese summaries, prior-year highly similar formal links, evidence-support review versus new replay, dedicated Linked Bug Save, and current-state/immutable-history separation. Historical examples remain historical; do not silently rewrite them or treat unmarked compatibility as current-policy compliance.


## 1.9.0 新準備流程

新準備／修訂以 [owner handoff 整合規則](owner-handoff-1.9.md) 為準：Source 預設 ZIP／100 MB 雙預檢，receipts-v1 內容核准與執行分離，具名診斷限制、人類 Severity 裁定／依發單 project 決定的 Qt 標籤及 current index。舊格式維持相容；不得以歷史相容冒稱新政策合規，也不得回改歷史核准／Evidence。


## 1.12.2 Qt project title policy

For new/revised drafts, only target.project (the confirmed live filing project label) determines [Qt]. A standalone Qt marker requires exactly one [Qt] immediately after origin/RD tags; all other projects forbid it. Missing filing project remains an input gap, not an inferred product line. target.qt and titleTagDecision remain readable historical fields and cannot override the rule. RD transfer follows the same project rule without changing original Description. Existing published records/receipts remain unchanged; title edits require the existing exact-content review/approval flow.


### Figma comparison — 1.15.0

Fresh Figma Agent visual findings follow [Actual/Figma comparison](figma-comparison.md). Deliver reviewed evidence once directly or as a verified HTML image. Existing exact approvals remain resumable; local generation does not grant remote authorization.


### Summary-first QA — 1.16.0

New/reorganized QA follows [Summary-first Description](summary-first-1.16.0.md). The generator, fresh review, approval and new-work checks enforce the order without optional marker bypass. Historical inspection/resume and publication readback preserve original text; no additional confirmation or migration is introduced.

Summary output also verifies the pathname still identifies the held empty reservation immediately before writing. A missing, replaced, linked or unverifiable entry fails with preservation latched; the renamed original is not written. This is a bounded identity observation, not an atomic namespace lock; the final observation-to-write and cleanup observation-to-unlink windows remain.
