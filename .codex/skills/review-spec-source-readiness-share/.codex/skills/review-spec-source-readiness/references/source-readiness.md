# Source readiness and compatibility

Use this review before Contract/Test Case generation. `review-spec-completeness` remains the whole-feature audit after a stable validated source and Contract baseline exists. Include grounded non-blocking questions, not only blockers. Do not generate or modify Contracts/Test Cases; recording authoritative PM answers permits reevaluation only.

New and semantically resumed catalogs add this extension to the existing question schema:

```yaml
reviewed_source:
  readiness:
    schema_version: spec_source_readiness/v1
    delivery: preliminary # preliminary | formal
    overall: blocked # ready | partial | blocked; summarize scopes
    limitations:
      - AI 擴寫行為規格尚未取得，來源核對與獨立審查未完成。
    scopes:
      - id: export-success
        journey: 匯出影片
        branch: 成功匯出
        status: blocked
        input_status: missing # complete | missing | unavailable | unknown
        source_review: partial # reviewed | partial | not_reviewed
        reason: 尚缺匯出行為規格，無法確認預期結果。
        sources: [UI Spec p.3]
        questions: [] # existing formal question IDs; candidates live separately
```

This is an extension fragment, not a complete catalog. A ready scope has complete reviewed sources and enough information for a unique Contract and executable Test Case. Partial means specified paths are usable but meaningful branches remain unresolved. Blocked means the required behavior or expected result cannot be defined. Input availability and review completion are separate facts: missing/unreviewed inputs do not prove a product decision is absent. Missing inputs never allow ready for affected scopes. Summarize all-ready as ready, all-blocked as blocked, other combinations as partial. Preserve scope IDs across revisions.

Formal readiness and the PM list require independent approval, including a zero-question report. Add readiness to the independent-review fingerprint. Changes invalidate that approval. At most two correction/re-review rounds are allowed; rejection or unavailable delegation keeps formal delivery blocked. Preliminary reports remain available and cannot claim ready before approval.

For preliminary delivery, set delivery to preliminary, describe limitations, and keep all provisional questions in a separate `question-candidates.yaml`; the preliminary catalog's questions array stays empty. Render:

```sh
node --import tsx .codex/skills/review-spec-source-readiness/scripts/render-spec-completeness-review.ts --feature-root <review-root> --preliminary
node --import tsx .codex/skills/review-spec-source-readiness/scripts/validate-open-questions.ts --feature-root <review-root> --preliminary
```

The preliminary validator checks only readiness/progress structure, not full source review or independent approval; success is not formal certification. The preliminary HTML is a separate portable artifact, `spec-source-readiness-preliminary.html`. It displays scope states, input availability and limitations, not formal PM question cards. Preserve formal HTML when producing progress reports. Inspect the HTML visually when browser access is available; disclose unavailable UI verification.

Formal delivery uses delivery formal and the normal renderer/validator, retaining source-answer-review/v2 and independent review gates. Record readiness in Markdown as well as HTML; include source provenance, scope IDs, decision IDs and remaining branches in the handoff. A ready result is informational, not authorization to generate artifacts.

Canonical invocation: `$review-spec-source-readiness`. The legacy `$review-spec-completeness-trial` and TypeScript script paths forward to the canonical implementation. Existing report roots, question IDs, schema names (`completeness_trial_coverage/v2`, etc.) and historical archives remain compatible; do not rename historical files or manufacture review observations. New reviews use `reviews/source-readiness/<review-id>/`. Legacy presentation-only regeneration keeps `--legacy-presentation-only` for renderer and v2 validator; new or semantically resumed reviews add readiness through actual source analysis and independent review, not synthetic migration.
