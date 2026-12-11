# Trial catalog extensions

Keep the base spec_open_question_catalog/v1 fields. Each question also requires:

~~~yaml
gap_origin: source_gap # source_gap | source_conflict | journey_derived
journey_basis: null # non-empty explanation required for journey_derived
depends_on: [] # existing question IDs; no self-reference or cycles
generation_gap:
  contract: The observable behavior that cannot be defined.
  test_case: The prerequisite, branch or expected result still missing.
recommendation:
  answer: null # supported answer only
  rationale: null # required with answer
  evidence: [] # source citations required with answer
  normative: false
  unavailable_reason: PM must provide the business rule.
  options:
    - answer: Preserve input when cancelling.
      tradeoff: Easier retry; PM must decide persistence scope.
~~~

With a recommended answer, unavailable_reason is null and rationale/evidence are non-empty. Without one, answer/rationale are null, evidence empty and unavailable_reason explains why. Options remain non-normative. Evidence identifies snapshot page Markdown plus supporting text/control, or an archived authoritative decision; explain the inference. Source conflicts cite both conflicting statements. Missing decisions must be visible to PM, not buried in engineering details.

reviewed_source adds coverage (complete or partial), limitations (string array), optional display_name. source_file points to an archived original or remote-source provenance Markdown. source.label preserves original identity (for example design.pdf · p. 12 or Figma · Export Dialog · node 12:34); source.document and source.url may provide additional context. Positive source.slide remains a local navigation index for Figma. Manifest inventories documents/pages, original identifiers and review status. review_summary is text describing reviewed scope, four-pass coverage and downstream readiness, retained in the collapsed review-details section even with zero questions.

Do not force answers to downstream questions until dependencies are decided. Preserve trial lifecycle independently. Apply approved PM decisions to production only through a separately requested source/contract workflow.


## PM presentation fields

Read [pm-presentation.md](pm-presentation.md) for `pm_review` and `source.snippets`. Existing catalogs without pm_review render using user_review and missing_decisions; new reviews should supply concise PM fields. Word image/text excerpts are required when rendering a Word source, including relevant related pages. Full-page images remain in source.image for provenance, never as the Word preview.
