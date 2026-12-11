

New QA default: [human-readable Description / For AI MD / tagged image HTML](human-delivery.md). This supersedes the older new-draft layout and Reference ZIP default below. Preserve historical qa-v2 / ZIP compatibility, RD originals and all replay/approval gates.
# eBug writing

Write concise eBug text for RD and PM. Treat the eBug as a work item, not a test report; keep measurements and detailed analysis in attachments.

The conventions come from 1,831 MyEdit Biz eBugs. The section structure and brevity guidance may also be used for MyEdit consumer eBugs, but MyEdit Biz tag frequency is not evidence of consumer-product conventions.

## Writing and local filing handoff

## Severity assessment (2026-10-21)

Use the official [functional / UI-UX severity rubric](severity.md), including its retained source image. Historical corpus frequencies are not grading authority. Select the actual failure category, supported criterion IDs and S1–S4 level; explain task impact/reproducibility and supporting evidence in `severityAssessment.rationale`. Keep evidence.status/refs/limitations independent. Insufficient evidence or an undetermined level remains a reviewable draft, held for publication; never downgrade to S3 to hide missing evidence or initiate tests automatically.

Keep the full assessment **outside** Short Description/Description/Note in structured local drafting metadata. It contains policy, category, level, criteria, rationale, evidence and remote.field/value/label/templateId/confirmed/observedRefs/rationale. Existing `severity` is the exact reviewed remote display label; rubric names and PDR labels such as `3 Normal` are distinct. Non-PDR options such as Must Fix require an explicitly reviewed mapping, not a default. Preserve criterion/impact reasoning even though the remote body stays concise. Classification/assessment edits require renewed review; native replay is unchanged if Description/build/starting bytes match.

Run `node --import tsx .codex/skills/ebug-creator/scripts/check-draft.ts <config.json>` before handing a draft to publication. This read-only wrapper uses the shared title and severity checkers; it reports gaps without rewriting text or judging native evidence. See [draft.sample.json](../examples/writing.sample.json) and [functional.sample.json](../examples/writing-functional.sample.json). Existing title-only examples remain title-only inputs for the title checker, not complete publication configurations. Legacy metadata can be inspected without migration; new publication needs the missing assessment/mapping resolved. Handoff the same assessment to this skill for live-field verification and actual remote readback/local synchronization.

All title/severity checkers and the optional historical corpus are bundled in this skill. No sibling eBug skill is needed.

### Workflow responsibilities

This skill decides Short Description wording and tags; Repro Steps, Result, Expect Result, and Note content; and section layout and brevity.

Use local publication.md for product/version targets, form fields, selectors, attachments, and submission. Do not reuse version-bound project IDs, template IDs, release labels, or build numbers from reference material.

## Short Description

New preparation uses `originPolicy: "exclusive-v1"`: specification testing `[AIAgent]`; AI exploration `[AIFound]`, never both. Place the selected origin immediately after product/version. Keep applicable Qt and content tags adjacent. Separate the final closing tag and the module with exactly one ASCII space, e.g. `PDR25.0.11 - [AIAgent] AI Video Enhancement: …`. Other non-exploratory sources retain `[AIAgent]`. Historical records use the compatible unmarked/legacy-v1 path; never auto-rewrite them. See maintenance-1.10.md.

Use:

```text
{Product} {Version} - [AIFound][ContentTag] {Feature}({Sub-feature}): {problem statement}
```

- For new or materially revised PDR QA, use the confirmed target release as the title prefix, e.g. `PDR25.0.11 - `. Preserve the complete tested Build, including any supplied qualifier, in Environment. Resolve the release from the filing target without truncating the Build.
- For exploratory-test bugs, use only `[AIFound]` as the origin tag. Do not use `[AIFound]` for specification-conformance or regression findings.
- Do not use `[Agent Filed]`.
- Add a content tag only when it applies: `[L10N]`, `[UI]`, `[UX]`, `[Quality]`, `[Performance]`, `[SideEffect]`, `[8 Langs]`, `[Strapi]`, `[SEO]`, or `[Spec Update]`. Do not invent tags.
- For confirmed translation errors, missing translations, mixed-language UI or incorrect locale-specific date/number formats, default to `[L10N]`. For language-caused clipping, overlap or layout defects, use `[L10N][UI]`. Generic UI defects alone do not establish localization. Retain historical `[8 Langs]`; do not convert it automatically. See [localization evidence and compatibility](localization-tags.md).
- Use [UI] for a visible mismatch such as layout, icons, text rendering, or control state. Use [UX] when the workflow, prompts, or feedback make the next action hard to understand or the task hard to complete. Apply both when the evidence supports both findings.
- For [HDR], verify the project mode in the same run that reproduced the issue. A project settings capture or an RD log entry such as WorkingColorSpace restored from project data with colorSpace=PQ can establish the mode when tied to that project and run. Treat an unmapped numeric setting, a startup default, or a later passing run as insufficient on its own.
- For PowerDirector, add the feature tag [DMT] when reproduction involves Dual Monitor, such as switching its preview to another display or interacting with the secondary preview. Record the triggering action and affected display in Description. Keep applicable origin and classification tags adjacent, followed by one ASCII space before the module.
- Default to `[SideEffect]` for confirmed current-version NG / previous-version OK observations of the same issue scenario. Record exact builds and comparison evidence; do not infer OK from a lower version number, an untested build, a different operation, or a newer fix. Use the [comparison metadata and compatibility rules](side-effect-tags.md).
- If no content tag fits, keep `[AIFound]` for exploration, or `[AIAgent]` for other sources.
- Produce exactly one Short Description, with no alternative versions.

If the bug source is not exploratory testing, omit `[AIFound]`, retain `[AIAgent]`, and append any applicable established content tag.

## Body layout

New/reorganized QA uses [Summary-first qa-v3](summary-first-1.16.0.md): Summary → Preconditions → Repro Steps → Result → Expect Result → Environment → Reproducibility / Scope → Attachments. The qa-v2 sequence and examples below are historical compatibility fixtures; do not use them as the fresh QA default. No automatic rewrite of retained approvals or published text.


For existing qa-v2 QA drafts, use this order. New QA uses human-delivery.md. Keep one blank line between sections and content on the line after each heading. Existing supported drafts remain readable; opt in to layout checking with `descriptionLayout: "qa-v2"` in writing input or batch issue. This is additive within schemaVersion 1.

1. `Environment:`: one compact product / tested build / TR line. Disclose any material build mismatch here briefly; put full identity details later.
2. `Summary:`: exactly two concise labeled lines, `實際：` then `預期：` (or `Actual:` then `Expected:`), actual then expected (Chinese for a Chinese review audience).
3. `Preconditions:`: necessary starting state and fixture dependencies.
4. `Repro Steps:`: numbered actual actions, preferably one main action per step. Put UI objects, named controls, tabs, clips, tracks and filenames in ASCII double quotes, for example `Click "Edit"` or `Open "PackedProject.pds"`. Quote each named menu item: `"Home" > "Open Project"`. Do not quote generic verbs or invent a control name for an unlabeled chevron. Keep observed action order.
5. `Result:`, then `Expect Result:`: concise facts, followed by applicable actual/highlight and annotated Spec/original citations.
6. `Reproducibility / Scope:`: actual N/M, supported scope and explicit limitations.
7. `Technical Notes:`: full About/executable/TR discrepancy, historical route differences and collection limitations; end with `<Codex Reviewed>`.

Use [writing.sample.json](../examples/writing.sample.json) and [writing-functional.sample.json](../examples/writing-functional.sample.json) for complete synthetic examples. Review object/file quoting manually; the checker detects unique ordered headings, labeled summary lines, consecutive step numbers and unpaired quotes, not semantic object identities. Formatting edits invalidate exact-text approval and the prior Description receipt; reconcile native step refs and starting bytes into a new receipt before marking verified. No new replay is implied when unchanged native evidence substantiates all revised claims.

**RD → PM exception:** preserve source Description bytes verbatim, including original order, punctuation and quotes. Do not add Summary, headings, quote marks or the review marker to RD source text. Keep severity and transfer metadata outside it. Historical worked examples/corpus illustrate wording lessons; their old four-section layout does not override this new QA layout.

## Brevity and wording

Use these corpus medians and p90 values as warning thresholds, not rigid limits:

| Section | Median | p90 |
|---|---:|---:|
| Short Description | 112 | 148 |
| Repro Steps | 119 | 200 |
| Result | 79 | 120 |
| Expect Result | 60 | 101 |
| Note | 92 | 203 |

- Keep Result to one direct sentence. If it exceeds 150 characters, simplify it.
- Keep Result and Short Description semantically aligned without requiring identical wording.
- Prefer plain language over test or media-analysis jargon.
- Do not include internal test IDs such as `r07`, `I-02`, or `BR-05`.
- For new QA drafts, put reproduction counts and supported scope in Reproducibility / Scope, and environment identity details in Technical Notes. Historical Note sections remain supported.
- Do not inflate Technical Notes when there is no useful technical detail; preserve material limitations.

## References and corpus lookup

On first use, read [lessons learned](writing-lessons-learned.md). For a difficult or disputed draft, read the [worked example and checklist](writing-worked-example.md). Read the [format and corpus notes](writing-format-spec.md) when tag usage, length calibration, or examples require more detail.

An optional workspace-local `corpus-compiled.json` may be supplied by its owner. It is intentionally excluded from the shareable ZIP; missing corpus does not block writing or any filing workflow. It contains internal company data; do not expose or transmit it outside the authorized workspace. Do not load the whole file into model context. Query it programmatically with the feature name and inspect only relevant matches. The exported `information` values lost their line breaks, so never infer body layout from the corpus serialization.

Before returning a draft, apply the checklist in `writing-worked-example.md` and resolve every applicable failure. Ignore any legacy `[Agent Filed]` wording found in historical examples; the current rule is `[AIFound]` only for exploratory findings and [AIAgent] only for non-exploratory sources, immediately after product/version.


## 1.8.0 current-policy overlay

New/revised QA drafts follow [filing integrity](filing-integrity.md), including English prose outside permitted Chinese summaries, prior-year highly similar formal links, evidence-support review versus new replay, dedicated Linked Bug Save, and current-state/immutable-history separation. Historical examples remain historical; do not silently rewrite them or treat unmarked compatibility as current-policy compliance.
