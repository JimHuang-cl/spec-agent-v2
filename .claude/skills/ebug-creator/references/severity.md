# Official severity policy

Authority: user-supplied **Bug Severity Definitions / UI/UX Severity Definitions** image, adopted 2026-10-21. Original pixels are retained in [severity-definitions.png](../assets/severity-definitions.png). Policy ID: `severity-definitions-2026-10-21`. This policy supersedes generic impact guidance and the old fixed PDR 2 Major rule. It is a grading rubric, not permission to test or publish. Source SHA256: 4482008D6984762CB151277AE8FC3F990C008CF5388ABE0756DB5971A71BDDB9.

## Functional bugs

| Level | Name | Definition | Criterion IDs (prefix `functional.`) |
|---|---|---|---|
| S1 | Critical | Reproducible system halt, application crash or unresponsiveness; or blocker preventing build shipment/testing | reproducible-halt-crash-unresponsive; shipment-testing-blocker |
| S2 | Major | Unpredictable halt/crash; high-impact performance/quality issue; implementation fails requirements or has monetization-related issues | unpredictable-halt-crash; high-impact-performance-quality; requirement-or-monetization |
| S3 | Minor | Obscure performance/quality issue; difficult to notice or lacking clear evidence | obscure-performance-quality; hard-to-notice-or-unclear-evidence |
| S4 | Trivial | Problem with no functional impact | no-functional-impact |

## UI/UX issues

| Level | Name | Definition | Criterion IDs (prefix `ui-ux.`) |
|---|---|---|---|
| S1 | Critical UI/UX | Blocks completion of core tasks; critical accessibility issue | core-task-blocked; critical-accessibility |
| S2 | Major UI/UX | Usability issue with high user impact; obvious visual or interaction problem | high-user-impact; obvious-visual-interaction |
| S3 | Minor UI/UX | Usability issue with low user impact; minor visual inconsistency | low-user-impact; minor-visual-inconsistency |
| S4 | Suggestion | Feature suggestion or issue that does not affect usability | suggestion-no-usability-impact |

## Grading procedure and uncertainty

Choose functional versus ui-ux from the actual failure, not the title tag or RD Problem Type. In the rationale describe the affected task, observed impact, reproducibility, requirement/accessibility/monetization relevance and evidence supporting each selected criterion. Use only criteria demonstrated by evidence; choose the highest-impact supported level (lowest number). Do not automatically make every minor visual spec discrepancy a functional S2; use the UI/UX rubric. Split independently actionable symptoms or explain the chosen primary category for a mixed issue, retaining the other observation without hiding it. Human review decides semantic relevance; software checks declarations and consistency only.

Evidence sufficiency is independent of severity. The image's S3 wording about unclear evidence is not permission to label an unverified high-impact problem S3. Record evidence.status insufficient, missing observations in limitations and a provisional level only if support exists; otherwise level undetermined. Keep such issues reviewable but held. Do not fabricate evidence, silently lower severity, or launch extra product tests. A low-visibility but adequately evidenced problem may legitimately be S3. S4 UI suggestions do not automatically become confirmed functional defects; preserve disposition/PM review.

## Assessment and remote mapping

Each new draft records `severityAssessment`: policy, category, level, criteria, rationale, evidence.status/refs/limitations, and remote.field/value/label/templateId/confirmed/observedRefs/rationale. The existing issue.severity remains the exact remote display label for compatibility. The JSON structure and CLI are in scripts/severity.ts and examples/severity.sample.json. Mapping reasons must explain semantic grade → observed template option; do not infer a backend option value from its display ordinal.

For PDR the observed remote field is Severity(QA). Map S1→the live option numbered 1, S2→2, S3→3, S4→4. Common historical labels are 1 Critical/Blocking, 2 Major, 3 Normal, 4 Minor (Other); these are **remote labels**, not replacements for the rubric names (functional S3 Minor/S4 Trivial; UI/UX S4 Suggestion). Observe the current exact value/label/template and keep both. A differing template must be reconciled; never force 2 Major. For MyEdit/other products, labels such as Must Fix belong to their own scale: require an explicitly reviewed, live-option-supported mapping and rationale, never apply PDR ordinal semantics. Priority(RD) remains separate from severity.

## Compatibility and approval

Batch schema remains 1. Historical records and non-draft dispositions need no migration or recollection. Legacy drafts lacking an assessment still render with visible gaps and cannot be selected for new publication until reviewed assessment/mapping is added. No existing native evidence is rewritten. Adding/changing assessment or mapping changes the batch digest and requires renewed review; it does not require replay when Description/build/starting bytes match. Bulk editing the remote severity field does not recompute the grade or approve mapping; mismatches hold on rebuilt review.

Before external creation, run the checker and verify the live field matches the approved mapping. Read back the actual severity after publication and retain both the assessment and actual selected label/value in local records. Successful filing does not upgrade evidence sufficiency.


## 1.9.0 新準備流程

新準備／修訂以 [owner handoff 整合規則](owner-handoff-1.9.md) 為準：Source 預設 ZIP／100 MB 雙預檢，receipts-v1 內容核准與執行分離，具名診斷限制、人類 Severity 裁定／依發單 project 決定的 Qt 標籤及 current index。舊格式維持相容；不得以歷史相容冒稱新政策合規，也不得回改歷史核准／Evidence。
