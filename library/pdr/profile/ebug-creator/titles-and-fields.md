# PowerDirector PC: filing titles and fields

Imported source rules, relocated 2026-12-11. Apply only to this product; current live targets and existing approval boundaries still control. Source headings below identify the shared compatibility entrypoints.

### From profiles.md

Read the current named TR and its Create eBug product/project; verify inherited Parent TR Code. TR and eBug template IDs may differ. Preserve raw TR project/version/build separately from actual eBug target. No fixed template, version, account or preferred Classic/Qt line. Preserve full tested executable build in the body. PDR Build No uses the observed TR short token MMDD, retaining a real letter suffix; source TR/build and tested executable/line must be reconciled; explicitly user-accepted identity differences remain disclosed. MasterSR routing retains source SKU and does not overwrite tested identity. Release label comes from captured context; do not infer it from a date.

### From profiles.md

Bug Source is QA for QA/spec/exploratory findings, RD for RD-originated requests, using actual live choices. BugBelong follows the responsible group (RD/PM/PC-Doc etc.) with a proposed reason for review. On new or materially revised QA filings, leave Due Date unset and set Priority(RD) to N/A. Clear any inherited Due Date and verify both fields on initial readback. Use the confirmed release Version for PDR QA titles and retain the exact tested full Build in Environment. PDR severity follows impact: 1 Critical/Blocking, 2 Major, 3 Normal, 4 Minor; do not force 2 Major or apply these integers to another product's scale. Problem Type(RD) is issue-appropriate, e.g. UILayout; QA Functional/UI/UX is separate. Use Misc. only when appropriate or explicitly preferred by the current user.

### From profiles.md

- PDR: `PDR{version} - [AIAgent]{tags} {Feature}: {specific symptom}`. Exploratory findings replace `[AIAgent]` with `[AIFound]`; never combine them. Only the confirmed filing project controls `[Qt]`: add it exactly once immediately after origin/RD tags when the project label contains a standalone Qt marker; omit it for all other projects. Actual executable/UI framework, target.qt and historical titleTagDecision do not override the project. Non-Qt labels are not Qt projects. Apply `[HDR]` and `[DMT]` when the reproduction evidence meets the [Short Description rules](../../../../.claude/skills/ebug-creator/references/writing.md#short-description). Apply `[UI]` or `[UX]` as supported by the evidence. Confirmed localization issues use `[L10N]`; language-caused layout issues use `[L10N][UI]`. Retain historical `[8 Langs]`. See [localization tags](../../../../.claude/skills/ebug-creator/references/localization-tags.md). For confirmed same-scenario current NG / previous OK, default to `[SideEffect]` per [comparison rules](../../../../.claude/skills/ebug-creator/references/side-effect-tags.md). Keep tags adjacent and place exactly one ASCII space before the module. No functional type tag. PDR title target ≤140 characters, without hiding decisive conditions.

### From draft-procedure.md

Before showing a PowerDirector QA Short Description to the user for draft review, check the actual project mode in the reproduction evidence. If the issue reproduced in a confirmed HDR project, add [HDR] as a classification tag and preserve the existing tag order and spacing rules. If it reproduced in both HDR and SDR projects, record the result for each mode in Description. If the evidence shows only an HDR Effect, HDR media, or HDR export settings, mark the project mode as pending confirmation and leave [HDR] out of the draft title. Add [DMT] when the evidence shows the issue involves the Dual Monitor feature or workflow. A second connected display alone does not qualify. For new/materially revised QA, confirmed translation, untranslated/mixed-language text or locale-format defects default to `[L10N]`; language-caused clipping/overlap/layout defects default to `[L10N][UI]`. General UI problems alone do not imply localization. Retain historical `[8 Langs]` without conversion. See [localization tags](../../../../.claude/skills/ebug-creator/references/localization-tags.md). For new/materially revised QA, default to `[SideEffect]` when the same scenario is confirmed NG on the current version and OK on the previous version. Record both exact builds and evidence in `versionComparison`; unknown/untested results do not trigger this tag or a new confirmation. Preserve RD originals, existing approvals and published titles. See [SideEffect comparison](../../../../.claude/skills/ebug-creator/references/side-effect-tags.md) and [Short Description](../../../../.claude/skills/ebug-creator/references/writing.md#short-description).

### From writing.md

- For new or materially revised PDR QA, use the confirmed target release as the title prefix, e.g. `PDR25.0.11 - `. Preserve the complete tested Build, including any supplied qualifier, in Environment. Resolve the release from the filing target without truncating the Build.

### From writing.md

- For PowerDirector, add the feature tag [DMT] when reproduction involves Dual Monitor, such as switching its preview to another display or interacting with the secondary preview. Record the triggering action and affected display in Description. Keep applicable origin and classification tags adjacent, followed by one ASCII space before the module.

### From severity.md

For PDR the observed remote field is Severity(QA). Map S1→the live option numbered 1, S2→2, S3→3, S4→4. Common historical labels are 1 Critical/Blocking, 2 Major, 3 Normal, 4 Minor (Other); these are **remote labels**, not replacements for the rubric names (functional S3 Minor/S4 Trivial; UI/UX S4 Suggestion). Observe the current exact value/label/template and keep both. A differing template must be reconciled; never force 2 Major. For MyEdit/other products, labels such as Must Fix belong to their own scale: require an explicitly reviewed, live-option-supported mapping and rationale, never apply PDR ordinal semantics. Priority(RD) remains separate from severity.
