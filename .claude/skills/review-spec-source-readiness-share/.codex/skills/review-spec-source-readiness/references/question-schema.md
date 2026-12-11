# Spec Open Question Catalog

Store the catalog at `<feature-root>/spec-open-questions.yaml`.

New and semantically resumed reviews also require the additive intake and per-question fields in [source-answer-review.md](source-answer-review.md). Complete that review before moving candidates into this catalog or rendering PM HTML. The example below shows the historical base shape; it does not certify UI + AI cross-source review.

## Shape

```yaml
schema_version: spec_open_question_catalog/v1
feature_id: example-feature
reviewed_source:
  manifest: manifest.yaml
  source_file: source/example-20260904.pptx
  reviewed_at: 2026-09-04
questions:
  - id: OQ-EXAMPLE-S012-001
    user_review:
      summary: The user-visible situation in plain language.
      question: The decision question phrased from an ordinary user's perspective.
      why_it_matters: The concrete user consequence if the behavior remains undefined.
    review_area: user_journey
    semantic_key:
      surface: completed-result-card
      trigger: delete
      missing_dimension: confirmation-and-deletion-scope
    question: When Delete is activated, is removal immediate or confirmed, and what stored state is removed?
    category: interaction_semantics
    status: open
    priority: P2
    source:
      markdown: active/slide-012-20260904.md
      image: active/slide-012-20260904.jpg
      slide: 12
      anchors:
        - type: visible_control
          value: Delete
    known_facts:
      - A Delete control is visible for a completed result.
      - The active specification does not describe its post-click state.
    assumptions:
      - statement: Delete may require confirmation.
        confidence: medium
        basis: This is a plausible interpretation of a destructive control.
        normative: false
    missing_decisions:
      - Whether confirmation is required.
      - Whether local state, cloud state, or both are removed.
      - The observable success and failure states.
    impact:
      contract_generation: blocked
      test_case_generation: blocked
      affected_surfaces: [completed-result-card]
      affected_journeys: [manage-generated-result]
      affected_contract_ids: []
      affected_test_cases: []
    answer_needed_from: [product_owner, updated_spec]
    related_observation_questions: []
    possible_answers: []
    history:
      - date: 2026-09-04
        event: created
        note: Identified during full completeness review.
    resolution: null
```

## Required controlled values

`category`:

- `interaction_semantics`
- `state_transition`
- `validation`
- `error_handling`
- `recovery`
- `persistence`
- `permission_or_entitlement`
- `boundary_condition`
- `user_journey`
- `content_or_copy`
- `external_dependency`

`status`:

- `open`
- `awaiting_product`
- `awaiting_design`
- `awaiting_observation`
- `deferred`
- `resolved`
- `obsolete`

`review_area`:

- `user_journey`: known or reasonably implied journey behavior;
- `ui_element`: feature-related UI element purpose, state, or interaction;
- `error_or_edge_case`: validation, failure, recovery, destructive, asynchronous, or boundary behavior;
- `other_user_behavior`: other user-visible matters such as persistence, accessibility, localization, permissions, concurrency, ordering, or cross-surface consistency.

Every active question belongs to exactly one primary review area. Do not use area assignment to deduplicate distinct decisions.

`priority`:

- `P1`: an obvious scenario is absent and the user cannot know how to proceed or choose;
- `P2`: multiple materially different reasonable answers exist and the spec must decide;
- `P3`: convention suggests a likely answer, but confirmation is still recommended.

All three priorities remain reportable. Never omit P3 solely to shorten the catalog.

`impact.contract_generation`: `blocked`, `partial`, or `none`.

`impact.test_case_generation`: `blocked`, `partial`, or `none`.

Every assumption must use `normative: false`. Possible answers must identify their source and whether it is authoritative; non-authoritative answers do not resolve a question.

## Resolution

Only `resolved` questions have a non-null resolution:

```yaml
resolution:
  answered_at: 2026-09-10
  answer: Delete requires confirmation and removes cloud state only.
  evidence:
    - supplemental/delete-behavior-pm-decision-2026-09-10.md
  disposition: create_contract
  resulting_contract_ids:
    - EXAMPLE-0910-S012-B001
```

Allowed dispositions are `create_contract`, `update_contract`, `classify_not_testable`, `classify_limitation`, `no_product_requirement`, and `duplicate`.

An `obsolete` question retains its history and uses a null resolution unless an authoritative answer was actually supplied. Record removal or replacement in history.

## Identity and source movement

The normalized tuple `surface`, `trigger`, and `missing_dimension` is the stable semantic identity. Preserve the question ID when slides are reordered or wording changes. Update the active source anchor and append history rather than creating a duplicate question.

## Human-facing language

Every question requires `user_review.summary`, `user_review.question`, and `user_review.why_it_matters`. Write these in the review audience's requested language, using ordinary product language rather than contract, oracle, state-machine, implementation, or test-runner terminology. Keep the canonical `question` and structured impact fields precise for engineering traceability; the HTML presents `user_review` first.
