# UI + AI Spec intake and answer review

## Current v2 workflow

Use one complete shared source analysis, including all original visuals and notes. For each candidate retrieve relevant passages, shared definitions and dependency-linked pages; do not repeatedly reload whole documents. Account for every supplied source using the shared analysis to justify relevance. Expand retrieval when uncertain. A `no_answer` conclusion needs a documented search scope, not merely an empty keyword search.

Every inventoried control, state, journey and applicable boundary has a coverage conclusion, reason and original source anchors, including explicit and not_applicable items. Add `conflict` for incompatible source rules. Link every remaining gap to questions. Independent question review does not establish full coverage by itself.

New or semantically resumed catalogs use `source_answer_review/v2`. Keep the v1 fields below, and add:

```yaml
# reviewed_source.source_answer_review
schema_version: source_answer_review/v2
author_id: collector-agent-id
sources:
  - id: ui-spec
    role: ui
    file: source/ui-spec.pdf
    sha256: <actual original file SHA-256>
# Include all UI/AI sources; combined documents are allowed.
independent_review:
  status: passed # blocked or revise permits preliminary reports only
  reviewer_id: separate-reviewer-agent-id
  reviewed_at: '2026-10-08'
  correction_rounds: 0 # initial review=0; two correction/re-review cycles maximum
  fingerprint: <independentReviewFingerprint output>
  evidence: independent-review.md
  questions:
    - id: OQ-EXAMPLE-001
      status: passed
      rationale: 已核對適用 UI 與 AI 原文，題目只追問未定義的重試規則。
```

Each question's `source_answer_review` additionally includes `fingerprint` from `questionReviewFingerprint(question, sources)`. Each source check includes `scope_files`, a nonempty list of `{file, sha256}` for actually inspected page Markdown, original page images/notes or applicable shared rules. Use exported `fileDigest(root,file)` to calculate actual hashes. Hashes certify current bytes, not semantic truth. Bind excerpts covering the complete relevant dependency scope; never select only excerpts supporting the proposed gap. Source membership, question meaning, dependencies or checked excerpt changes invalidate the question check. Refresh original source inventory hashes only after reacquiring and reconciling changed pages. Unaffected checks may remain; rebuild the final independent approval for the current report. The planner forces full review when source changes are not reflected in page extraction or dependencies cannot be trusted.

## Independent reviewer handoff

Dispatch a separate subagent after the collector has completed source review. Supply this reference, the current catalog, source index, coverage ledger, originals and relevant excerpts; do not supply the collector's private reasoning or a requested verdict. Reviewer must retrieve original context independently and may expand beyond proposed excerpts. Check each pending question for an existing answer in UI + AI Specs, correct applicability, faithful quotations, remaining decision scope and PM wording. Record per-question passed/revise/blocked, citations and rationale in `independent-review.md`; return agent identity and artifact path. The collector cannot self-certify reviewer identity or invent its report. If delegation is unavailable, keep formal delivery blocked, explain the limitation and allow a labeled preliminary report.

All pending questions must pass and the coverage ledger must validate before formal HTML. Fully answered candidates move out of the PM list with cited history and reconciled coverage; do not silently delete them or discard a real gap to pass the gate. Review a zero-question report with the independent reviewer as well, checking the candidate exclusion history and coverage inventory. Reviewer findings requiring expanded scope return to collection. Initial review does not count as a correction round; after two unsuccessful correction/re-review cycles, stop automatic retries, keep formal HTML blocked and report unresolved items and needed inputs. On incremental runs, reuse unchanged per-question decisions only with valid hashes; independently approve the current complete pending list. Use `independentReviewFingerprint(catalog,root)` after current per-question checks and coverage are finalized. Editing PM question text, recommendation or coverage after approval invalidates final approval.

Historical v1/extension-free catalogs remain readable for presentation-only regeneration via explicit renderer flag `--legacy-presentation-only`; the default renderer requires v2. This is an intentional CLI migration: old presentation-only invocations add that flag, new/semantically resumed runs perform v2 review. The flag never bypasses failed v2 checks. Migrate on the next semantic review through actual review and independent handoff. Never invent checks to upgrade old runs. Calculate question fingerprints with `questionReviewFingerprint(question, sources, catalog.questions)` to bind upstream decision meanings as well as dependency IDs.

At intake classify each active source as UI, AI, or combined by its actual contents, including notes and linked appendices. Here AI Spec means the AI-expanded behavioral specification supplied by PM (for example a detailed Word/PDF spec alongside UI slides); it does not require the product feature itself to use AI. Record the user's source-role designation and inspect its actual behavioral coverage; do not claim to verify AI authorship. Do not infer presence from a filename or mark AI Spec not_applicable merely because the product feature has no AI model. If AI Spec is absent or unavailable, explicitly remind the user: 「目前來源缺少 AI 擴寫的行為規格，請優先通知 PM 提供 Word／PDF 或規格連結；補齊前受影響範圍不能標示 ready，仍可交付標示限制的初步報告。」 Use the available question tool for text or links; ordinary chat for requesting files. Continue independent UI analysis and preserve provisional candidates. Missing input is a source limitation, never proof of a missing product decision. Only use not_applicable when the user has explicitly excluded this input class from the review scope, with a recorded reason.

Before generating PM HTML, revisit every candidate against all active UI and AI sources: original text, visuals, notes, definitions, shared rules and cross-references. Search by behavior and synonyms, then read the relevant context; keyword absence alone is insufficient. Compare conditions and scope. Record source identity, page/section/node anchors, finding and rationale. This is a separate semantic review pass, not merely validator execution, and requires no human approval of ordinary report generation.

- Fully answered: exclude from PM questions, retain the answer and authoritative citations in candidate history.
- Partly answered: preserve known facts and ask only the remaining decision.
- Conflicting answers: show both passages and ask which applies; do not claim both Specs lack an answer.
- No answer: include only after complete cross-source review.
- Unavailable source or incomplete review: keep candidate pending and disclose the limitation; do not render it as a PM question.

The formal PM renderer blocks release when the catalog has missing AI inputs or unreviewed active questions. Keep intake reminders outside the product-question list. Missing inputs permit preliminary Markdown/HTML through `--preliminary`, with limitations and separate input status; no provisional question may appear as a formal PM question. See [source-readiness.md](source-readiness.md). Recheck on source changes and preserve IDs/history; a new source invalidates previous all-source checks. Pure presentation updates do not require another semantic pass unless sources or question meaning changed.

## Additive v1 catalog extension

New and semantically resumed reviews must populate these fields. Historical catalogs without the extension remain supported by scripts; absence does not certify cross-source review. Migrate through actual source review, never by fabricating checks. Existing snapshots are not rewritten automatically.

```yaml
reviewed_source:
  source_answer_review:
    schema_version: source_answer_review/v1
    ai_status: provided # provided | missing | unknown | not_applicable
    ai_not_applicable_reason: null
    sources:
      - id: ui-spec
        role: ui # ui | ai | combined
        file: source/ui-spec.pdf
      - id: ai-spec
        role: ai
        file: source/ai-spec.pdf
questions:
  - id: OQ-EXAMPLE-001
    source_answer_review:
      result: confirmed_gap
      reviewed_at: '2026-10-08'
      rationale: 已定義成功流程，但兩份 Spec 都未定義失敗後是否可重試。
      checks:
        - source_id: ui-spec
          anchor: 第 3 頁，生成結果畫面與備註
          finding: partial_answer # no_answer | partial_answer | conflict
          rationale: 只描述成功後的畫面。
        - source_id: ai-spec
          anchor: 第 5 頁，生成 API 錯誤處理
          finding: no_answer
          rationale: 定義錯誤種類，未定義重試行為。
```

This is an extension fragment, not a complete catalog. Keep all other required catalog fields. `confirmed_gap` means the remaining question is justified, including partial/conflicting answers; it does not mean no related information exists. Each active question checks every inventoried source exactly once. Scripts enforce structure and source availability; the reviewer must establish semantic truth and current source identity.
