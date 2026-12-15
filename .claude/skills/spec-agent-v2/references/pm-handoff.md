# PM questions after a slide / DOCX grill

Use by default for a spec slide, PPTX or DOCX question review, including requests phrased as grill, grill-spec or 規格待確認問題. Honor any explicit output preference. This delivery step does not alter the sources, review verdict or approved tables.

1. Use the bundled readiness workflow at `.claude/skills/review-spec-source-readiness-share/.codex/skills/review-spec-source-readiness/SKILL.md`. Cross-check all supplied files, including visuals and acceptance criteria. Ask only for unresolved details. Separate editorial corrections from PM decisions. Keep IDs stable. Use PowerPoint and Word document labels, original page numbers and precise section labels for evidence.
2. Keep the original report and validation records. For a final report with open questions, run from the repository root (substitute the actual paths and identifiers):

       node scripts/pm-handoff.ts "<review-dir>/spec-completeness-review.html" "library/<product>/<feature>/comparisons/<date>_<feature>-pm-handoff.html" "<product>/<feature>" "<platform>-<review-date>"

   Use a new output path. Keep the review ID for compatible revisions. Give independent reviews distinct IDs to isolate browser drafts and JSON imports. For a preliminary or zero-question report, retain the readiness workflow’s own labeled output.
3. Deliver the generated standalone Traditional Chinese file as the primary PM copy. PM decides which questions need RD help. Follow `scripts/PAGES.md` and `references/page-checks.md`. Verify card counts, source excerpts and zoom, combined filters and reset, reply progress on input, filtering on blur, local restore, JSON round trip and RD-only export including IDs, questions and sources. Use an isolated browser context with synthetic replies. Keep the delivered file blank.
