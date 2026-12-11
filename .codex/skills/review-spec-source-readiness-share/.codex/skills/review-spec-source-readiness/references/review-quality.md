# Review provenance, coverage and acceptance

Read for initial source review, legacy supplementation, owner routing or final validation. Keep Spec facts, observations and PM decisions distinct. The catalog remains the source for questions and PM copy; linked ledgers are the source for observations and coverage. Do not patch generated HTML.

## Linked artifacts

```yaml
reviewed_source:
  coverage_ledger: coverage-ledger.yaml
  observations: observations/<session-id>/legacy-observations.yaml # optional
presentation:
  default_owner: product # optional; only after questions have been classified
questions:
  - id: OQ-EXAMPLE-001
    review_route:
      owner: engineering # product | engineering | design
      reason: 先查證沿用的舊行為，有產品選擇再請 PM 決定。
```

Owner identifies the next person to supply information, not an approved decision or automatic lifecycle change. Keep stable IDs, statuses, response URLs and reply history. New reviews classify every question; older catalogs without routing display 尚未分派. PM filters must retain access to all questions and reveal dependencies hidden by a filter. Update user_review and pm_review together when refining a question; preserve the original question in history. Do not rewrite external Sheet guidance or answers without task authorization.

## Observation ledger

Use `schema: legacy_behavior_observations/v1` and `authority: observed_only_not_product_decision`. Required session fields: date, method, product, version, preconditions (list), unverified (list), observations (list). Each observation requires question_id, summary, source (Spec page or established journey), findings (list), remaining and images (snippet IDs, possibly empty). Optional route is a short next-step explanation. For checks not performed, explicitly say 未實測 in findings/summary rather than imply a successful observation.

The optional snippet_manifest lists unique id, label, source (original screenshot), image (relevant bounded/cropped screenshot), sha256 (image checksum) and crop (rectangle or null for an already bounded screenshot). Paths are relative to the observation ledger directory and must stay inside it. Preserve the original and visually inspect boundaries. Image checksums detect changed evidence; they do not establish that the depicted behavior is correct. Do not include unrelated camera feed content in PM excerpts.

## Coverage ledger

New reviews use `schema_version: completeness_trial_coverage/v2`. Include exactly four passes, each with area, reviewed and questions. Every active question must appear in at least one pass. `dimension_inventory` records each inventoried control, state, journey or other dimension:

```yaml
dimension_inventory:
  - id: naming-invalid-input
    kind: control # control | state | journey | other
    area: error_or_edge_case
    dimension: 名稱欄位輸入無效名稱
    status: partial # explicit | partial | inferred | absent | not_applicable
    sources: [Word p.5 §6]
    reason: 沿用舊驗證，但適用版本尚未指定。
    questions: [OQ-EXAMPLE-001]
excluded:
  - item: Mac
    reason: 來源明確限定 Windows。
```

All items need source anchors and a reason. partial/inferred/absent items need linked questions; explicit/not_applicable may have none. The validator checks references, not semantic completeness: the reviewer must still compare the inventory against all in-scope sources and flows. A migration of an old aggregate ledger must disclose its coarse granularity; do not claim that adding IDs constitutes a new exhaustive UI audit. v1 remains readable with a warning about missing item-to-question links.

## Separate acceptance checks

Use `review-validation.yaml` with `schema_version: completeness_trial_validation/v1`. Record data, static_html, interaction and visual separately as passed/failed/blocked/not_run, with note, checked_at, artifact and artifact_sha256. A manually passed check requires evidence pointing to actual results/screenshots. Changes to an artifact invalidate its previous acceptance; never report syntax or file checks as visible UI verification.

After rendering and running the catalog validator, capture its actual output as data evidence. Then run:

```text
node --import tsx <skill>/scripts/record-review-validation.ts --feature-root <review-root>
node --import tsx <skill>/scripts/record-review-validation.ts --feature-root <review-root> --check visual --status blocked --note "本機檔案網址被瀏覽器政策阻擋，未完成畫面驗收。"
```

The first command performs static HTML checks; it does not operate a browser. Use the same tool with --check data/interaction/visual, --status, --note and --evidence to record a genuine manual result. --html can select a versioned HTML artifact. Respect browser policy stops; do not use another surface or local server to circumvent a blocked action. Leave unavailable checks blocked/not_run and disclose them.
