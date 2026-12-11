# Source profiles, writing and evidence

These rules resolve older skill conflicts only for ebug-creator. Never rewrite historical records or global settings.

## Targets and fields

Severity is governed by [severity.md](severity.md): separate functional and UI/UX rubrics, criterion-backed rationale, independent evidence sufficiency and live remote mapping. PDR ordinal field labels below describe the remote UI, not the rubric names. Missing/insufficient grading evidence is a hold, never an automatic S3.

Read the current named TR and its Create eBug product/project; verify inherited Parent TR Code. TR and eBug template IDs may differ. Preserve raw TR project/version/build separately from actual eBug target. No fixed template, version, account or preferred Classic/Qt line. Preserve full tested executable build in the body. PDR Build No uses the observed TR short token MMDD, retaining a real letter suffix; source TR/build and tested executable/line must be reconciled; explicitly user-accepted identity differences remain disclosed. MasterSR routing retains source SKU and does not overwrite tested identity. Release label comes from captured context; do not infer it from a date.

Bug Source is QA for QA/spec/exploratory findings, RD for RD-originated requests, using actual live choices. BugBelong follows the responsible group (RD/PM/PC-Doc etc.) with a proposed reason for review. On new or materially revised QA filings, leave Due Date unset and set Priority(RD) to N/A. Clear any inherited Due Date and verify both fields on initial readback. Use the confirmed release Version for PDR QA titles and retain the exact tested full Build in Environment. PDR severity follows impact: 1 Critical/Blocking, 2 Major, 3 Normal, 4 Minor; do not force 2 Major or apply these integers to another product's scale. Problem Type(RD) is issue-appropriate, e.g. UILayout; QA Functional/UI/UX is separate. Use Misc. only when appropriate or explicitly preferred by the current user.

Reproduce probability is actual N/M, denominator > 0; Unknown for untested previous build. Never invent 1/1. The last successful server-verified Creator may prefill the next review with provenance. Compare authenticated account and actual form Creator before submitting; a remembered name is not permission to impersonate it. Store preferences locally without changing global settings.

當前欄位依 [動態欄位／API 規則](live-fields-api.md)：確認 ProblemType hidden/absent 時不要求或虛構分類；未知仍記 unknown。template metadata 不代替當次 Create UI。

## Titles

- PDR: `PDR{version} - [AIAgent]{tags} {Feature}: {specific symptom}`. Exploratory findings replace `[AIAgent]` with `[AIFound]`; never combine them. Only the confirmed filing project controls `[Qt]`: add it exactly once immediately after origin/RD tags when the project label contains a standalone Qt marker; omit it for all other projects. Actual executable/UI framework, target.qt and historical titleTagDecision do not override the project. Non-Qt labels are not Qt projects. Apply `[HDR]` and `[DMT]` when the reproduction evidence meets the [Short Description rules](writing.md#short-description). Apply `[UI]` or `[UX]` as supported by the evidence. Confirmed localization issues use `[L10N]`; language-caused layout issues use `[L10N][UI]`. Retain historical `[8 Langs]`. See [localization tags](localization-tags.md). For confirmed same-scenario current NG / previous OK, default to `[SideEffect]` per [comparison rules](side-effect-tags.md). Keep tags adjacent and place exactly one ASCII space before the module. No functional type tag. PDR title target ≤140 characters, without hiding decisive conditions.
- MyEdit: `{Product} {version} - [AIAgent]{tags} {Feature}({Sub-feature}): {specific symptom}`; omit empty parentheses. `[AIFound]` only for exploration. Applicable established tags include `[L10N]`, `[UI]`, `[UX]`, `[Quality]`, `[Performance]`, `[Side Effect]`, `[8 Langs]`, `[Strapi]`, `[SEO]`, `[Spec Update]`.
- RD → PM: `{Product} {version} - [AIAgent][RD Filed] {Feature}: {source issue title}`.

Produce one title with originPolicy="exclusive-v1" for new preparation: spec testing uses `[AIAgent]`; AI exploration uses `[AIFound]`, never both. Position the chosen tag immediately after product/version and ` - `, before `[Qt]` / `[UI]`. Non-exploratory regression/ad-hoc and RD transfer retain `[AIAgent]`. Legacy combined titles remain readable only as historical records. Do not automatically modify published bugs.

## Body

New QA drafts follow [writing.md](writing.md), with descriptionLayout qa-v3; historical qa-v2 remains supported. RD → PM preserves original bytes and does not use this template.

```text
Environment:
<compact product / tested build / TR; briefly flag identity discrepancies>

Summary:
實際：<concise observed symptom>
預期：<concise source-supported expectation>

Preconditions:
<necessary evidenced starting state and fixture dependencies>

Repro Steps:
1. Open "<actual filename>" using "<observed control>".
2. Select "<actual object>".

Result:
<one direct sentence>
{Actual_readable_filename.png}

Expect Result:
<source-supported expectation>
{Spec_readable_filename.png}

Reproducibility / Scope:
<actual N/M, supported scope and explicit untested boundaries>

Technical Notes:
<full environment identity, diagnostics and recording limitations>
<Codex Reviewed>
```

Use actual on-screen names and quote UI/spec verbatim. Internal Claim IDs and repo paths stay in the local contract, not remote prose. Measurements belong in attachments unless essential to the symptom. Expected behavior needs a spec or explicit accepted product requirement; observation alone is not normative. Suggested replacement strings/Chinese summaries must not masquerade as source quotes. Do not delete necessary steps merely to make text shorter.

Suite findings use the same Evidence Root's `suite-environment.json`: CPU/model/cores/logical processors, GPU/driver/VRAM, RAM, Windows edition/version/build/architecture, primary resolution/scale and DirectX, when captured. Exploratory PDR uses the last reproduction's actual platform receipt. One Environment block suffices; no conflicting duplicate platform block. Missing relevant values remain explicit. Do not copy sample hardware or select inaccurate old hardware choices. HW information file only when requested.

## Attachment policy

- **Spec/test-case**: spec (image preferred, readable source TXT accepted), actual and visually inspected highlight; all necessary fixture bytes, individually or inside the user-selected Repro ZIP (attachment-delivery.md).
- **Exploration/ad-hoc/regression**: decisive actual evidence, necessary inputs; highlight when useful; spec evidence whenever expectation rests on a spec. Lack of a spec screenshot alone is not a blocker. Identify the accepted expectation source.
- **RD → PM**: only existing relevant source images once each; none is valid. No mandatory spec/highlight/fixture bundle or QA replay.
- **Crash/hang**: consume the reviewed diagnostic manifest and available diagnostics. Missing dumps/video stay limitations; filing does not upgrade intermittent observation to confirmed defect.

Use readable Spec_*, Actual_*, Highlight_*, Fixture_* names. Stage copies, retain original bytes, SHA256 and source refs. Default to individual evidence; when the user selects two-ZIP delivery, follow attachment-delivery.md and retain all originals/member hashes. Verify every attachment exists, every cited filename is in the upload list, no stale/duplicate files are silently uploaded. Start with conservative 5 MiB/file; verify live limits and record any confirmed override before review. A hash-verified successful upload/download can establish an operational capacity for the required files, but never proves the server maximum; explicitly retain that distinction in limitSource. Combined size is not the per-file limit. Do not drop approved files to bypass upload failure.

Saved-project reproduction needs the trigger-before PDS copy and necessary linked media/available locating instructions. Open verification applies to the actual attachment copy; unavailable material is a gap. Inspect highlights individually: real error in the box, no clipping/important content covered. If a batch viewer renders black, inspect the original separately before concluding corruption.

## RD original transfer and PM routing

Use the source heading for the issue title and exact `## 原文` bytes for Description. No rewrite, translation, added acceptance criteria, Environment or Reviewed marker. Read source issue and parent list; an existing BugCode prevents duplicate creation unless explicitly requested. Required unknown form values must be resolved, not fabricated. Confirmed hidden/absent ProblemType is not a required unknown; see live-fields-api.md.

Set Bug Source RD. Use a supported initial BugBelong then change to PM if the live flow requires it. Verify actual PM detail state/activity log; a Save click is insufficient. Write BugCode/actual URL, PM state and dated routing note into source issue and parent list. Do not change Main Handler or unrelated tags/comments. Separate ordinary manifest is optional here, not mandatory. The batch ledger still records transfer progress.

For optional marked-images/original-recording/two-ZIP delivery, follow [attachment-delivery.md](attachment-delivery.md). Originals remain byte-preserved and member-bound; upload only attachment rows without archivedIn, retaining member inventory in local records. RD original transfer remains unchanged.

## SubSR to MasterSR routing

User policy (2026-10-21): route newly identified SubSR-build findings to the corresponding MasterSR TR for the same family, version and build. Verify live SR family links, actual Master TR/SR/build and eBug template; do not infer from SR/TR numbering or reuse a fixed sample. If multiple candidate Master TRs or a build mismatch remains, hold routing for resolution. Preserve source SubSR/TR, tested SKU/version type/full executable build separately; Master routing does not claim testing every family SKU. Store masterRouting {sourceSR,sourceTR,masterSR,masterTR,sourceVersion,masterVersion,sourceBuild,masterBuild,familyVerified,observedRefs}; target.trCode is masterTR. Legacy batches without this optional receipt remain readable; discovering a SubSR during current preparation requires filling it and rebuilding review. Existing-ticket relinking requires authorization covering that ticket and before/after readback; retain historical receipt and original Description/replay bytes.

Declare identified actual sources with sourceRelease (examples/source-release.sample.json); declared subsr without masterRouting is a hold. A source/master pair cannot be identical or contradict that source context. Legacy omitted source identity remains unknown rather than evidence of Master routing. Samples are historical context only.

QA API 省略 DueDate 後的指定最小日期，依 2026-12-02 使用者授權可接受為已知限制；保留 raw 值與 create journal proof，不當成空白，也不要求改填假日期。僅此 API 例外，UI 與其他欄位規則照舊，詳見 [API 相容規則](live-fields-api.md)。
