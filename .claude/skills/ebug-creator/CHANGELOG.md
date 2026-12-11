# Changelog

## 1.18.2 — 2026-12-02

- Accept the server minimum date only for proven omitted-DueDate QA API creation; retain raw value and known limitation, keeping UI, other dates, Priority and publication checks.
- Permit missing initial UploadFiles only with matching confirmed creation journal, exact form/request fields and empty official attachment history, before any upload attempt. Post-upload membership and byte/hash checks stay strict.
- Bind publication exceptions to canonical creation proof and approved workflow scope; retain legacy receipts, RD/maintenance and path protections.
- Validate a TEST ONLY API service flow from create through initial inventory, two uploads, API downloads/hash matching and UI verification/cancellation.

## 1.18.1 — 2026-12-02

- Accept explicit null/empty current attachment inventory without querying historical attachments; preserve raw null and fail closed on missing/invalid inventory or expected missing files.
- Add delivery regressions for null, empty and missing inventory; expose QA DueDate publication gaps alongside raw readback without weakening completion gates.
- Record live service validation: omitted DueDate creates a default date, null is rejected; two synthetic attachments passed upload/API download byte/hash verification, and the test ticket was cancelled via UI. Full QA API publication remains blocked by blank-date compatibility.

## 1.18.0 — 2026-12-02

- Add evidence-bound live Create field contracts and scoped, readonly ProjectTemplate/TemplateData discovery; distinguish common UI observations from hidden template fields.
- Allow blank Problem Type only with matching hidden/absent observations, preserving legacy/visible-field checks, approval digests and publication binding. Bind current previous-build and N/M readback; preserve QA Priority N/A and blank DueDate rules.
- Add separately gated API preparation, journaled creation and delivery/readback helpers; no executable mutation CLI or remote mutation acceptance is implied. Current DueDate omission/null/empty persistence remains unverified.
- Default readonly CLI credentials to per-machine ECL_TOKEN_FILE when configured; selected-file failures never fall back. Retain explicit file/environment compatibility.
- Preserve summary output, native Unicode/path safeguards, historical receipts, RD verbatim and maintenance routing.

## 1.17.66 — 2026-11-16

- Summary writing now verifies the current pathname still identifies the held empty reservation before writing. Renamed originals and replacement files are preserved on mismatch.
- Retain initial/prewrite nonempty preservation latch, owned-empty failure cleanup, Unicode/native path checks and historical/RD/maintenance behavior.
- Add deterministic renamed-reservation regression coverage. Final observation-to-write/unlink windows remain non-atomic.

## 1.17.65 — 2026-11-16

- Reverse-test content arriving in an exclusive empty reservation. Check the descriptor immediately after open and again after input validation before writing; observed nonempty/nonregular reservations fail without report writes or automatic cleanup, even if later cleared.
- Preserve Unicode/native filesystem equivalence, existing path/ADS/unmounted-root defenses, normal report bytes, RD/maintenance routes and historical approvals/resume. Add deterministic reservation-content tests without claiming atomicity against arbitrary external writers.

## 1.17.64 — 2026-11-16

- Reverse-test Unicode filenames: remove Unicode-lowercase identity folding that falsely merged distinct Windows `İ` / `i` plus combining dot and `K` / `k` report names. Keep canonical known-overlap, link, ADS and unavailable-output prechecks.
- Reserve the exclusive output empty, recheck absent original/resolved inputs against actual filesystem semantics and verify stability before content writes. On failure, remove only an owned empty file verified with open-handle identities; preserve replacement/partial/unverifiable data. No schema, canonical report/review, approval digest or RD/maintenance gate changes.
- Add native-filesystem Unicode-equivalence and failure-injection regressions, including replacement/empty-replacement/partial report preservation. Keep detached-drive gap reporting and existing readback/stability checks.
- Recheck the latest directory entry's empty state and birth identity during cleanup; preserve data observed after the earlier handle observation. Add a deterministic late-data injection case without claiming atomic unlink against arbitrary writers.

## 1.17.63 — 2026-11-16

- Reverse-test detached-drive evidence: restore independent summary gap reports when an input root is absent with ENOENT. Preserve lexical missing-root identity only for inputs; unavailable output roots still fail before writing.
- Keep junction/dangling-link/chain collision checks, Windows report ADS refusal, normal report bytes/exit codes and final stability/readback. Permission errors, cycles and other resolution failures remain fail-closed; no drive mounting or access changes.
- RD/maintenance/execution routes, schemas, approval digests, canonical rendering and historical resume behavior remain unchanged.

## 1.17.62 — 2026-11-16

- Reverse-test 1.17.61 report paths: resolve existing ancestors before comparing missing-input/output identities, blocking directory symlink/junction aliases in either direction before writing.
- Refuse Windows alternate-data-stream report outputs before they can create a missing base evidence file. Preserve separate literal filenames (including suffixes) and unrelated report destinations inside directory aliases.
- Include declared unreadable inputs and resolve dangling links/link chains before comparing missing targets. Preserve unrelated gap reports without materializing the target.
- Reconfirm RD/maintenance remote handoffs, direct-RD optional HTML, maintenance-specific receipts and legacy approvals/resume. No routing, content gate, schema, canonical report/render or digest changes.

## 1.17.61 — 2026-11-16

- Reverse-audit the 1.17.60 stage routes. Make the required remote-stage handoff explicit for RD direct create and existing-ticket maintenance: read publication and applicable execution checks before writes, including account/Creator, Save target, durable intent/reconciliation and complete readback.
- Preserve direct RD's optional HTML and QA exemptions, maintenance-specific receipts/no-create behavior, existing valid approvals and historical completion/resume. No schema, approval digest or rendering changes.
- Reverse-test summary output colliding with a missing evidence file: reject checked-input path overlap before creating the report, including Windows case variants. Previously the final stability check correctly failed but the report file had already been created at the missing-input path. Preserve all content gates, report bytes, digest and normal exit behavior.

## 1.17.60 — 2026-11-16

- Route preparation, approval/resume, RD transfer, maintenance and optional work to stage-specific procedures. Relocate prior instructions without changing filing gates, historical schema/approvals or recording behavior; load applicable references only for the current stage.
- Shorten installation instructions; preserve previous setup/acceptance detail in sharing-history-1.17.59.md. Read Quick Guide in a browser instead of loading its HTML source by default.
- Add opt-in `batch.ts check batch.json --summary NEW-report.json`: run identical checks, retain exit codes and legacy full stdout, save/read back the complete report and print bounded IDs/counts plus report SHA256. No changes to approval digests, canonical review rendering or remote operations.
- Measured document/CLI comparisons and their limits: [efficiency acceptance](references/performance-1.17.60.md).

## 1.17.59 — 2026-11-13

- Reject invisible-only locale names and localization evidence references when deciding whether to apply L10N/UI. Inspect a presence view without altering original metadata or approval hashes. Regress zero-width, Braille blank, format/control-only values and meaningful wrapped text.
- Catch repeated L10N in fresh QA titles even without optional localization metadata; keep one manually classified tag compatible and retain RD/historical paths.
- Reverse-test L10N/UI composition across origin tags, 8 Langs and SideEffect, repeated preparation, and unchanged compatibility inspection/digests.

## 1.17.58 — 2026-11-13

- Add evidence-based [L10N] defaults for translation, missing/mixed-language text and locale-format issues; language-caused layout issues default to [L10N][UI]. Wire optional localization metadata through material preparation, fresh draft/title checks and batch review. Preserve [8 Langs], RD originals, existing approvals and published text; unconfirmed/general UI evidence adds no new tag or confirmation.

## 1.17.57 — 2026-11-12

- Default new/materially revised QA titles to canonical [SideEffect] for explicitly evidenced same-scenario current NG / previous OK. Add shared draft preparation/checking and optional versionComparison metadata in batch, draft and title checks; preserve historical approvals, published text and RD originals. Unknown/untested comparisons add no confirmation. Retain legacy [Side Effect] parsing. Read-only VDE261110P0020 comparison documented.

## 1.17.56 — 2026-11-12

- Validate required files and guard module type from the exact payload snapshot as well as the initial fast preflight. Regress mutation between preflight and collection.
- Clean up only outputs exclusively created by this packaging attempt on ZIP/checksum write or verification failure. Preserve competing writers using file identity checks. Verify from the owned ZIP handle with explicit checks (also under Python -O). Regress partial ZIP/checksum failures, checksum creation failure and competing checksum preservation.

## 1.17.55 — 2026-11-12

- Reject absolute and file: runtime imports that cannot survive relocation. Parse the exact staged archive payload, then reject source changes before creating outputs. Preserve exclusion diagnostics for omitted dependencies. Regress absolute imports and deterministic mid-packaging mutation; clarify sibling-skill installation.

## 1.17.54 — 2026-11-12

- Apply case-insensitive exclusion consistently to directory traversal, resolved imports and payload names. Detect Windows junctions using reparse tags on supported Python versions. Regress case variants, similarly named retained directories and cross-skill imports.

## 1.17.53 — 2026-11-12

- Traverse resolved runtime imports outside scripts instead of marking them external after the first check. Enforce skill boundaries and excluded paths before loading dependencies. Validate output protection before parser setup. Regress nested missing/valid imports and missing packaging runtime without producing an archive.

## 1.17.52 — 2026-11-12

- Replace ad-hoc import scanning with the installed esbuild parser/resolver. Cover regex literals, escaped specifiers, literal template imports and TypeScript .js-to-.ts resolution. Require every resolved local runtime dependency to be in the archive. Verify excluded dependency junctions do not block packaging. Packaging now requires the installed locked Node dependencies.

## 1.17.51 — 2026-11-12

- Ignore module examples in comments and strings while recognizing comments between import tokens, re-exports, literal dynamic imports and require. Reject relative imports into excluded dependency directories. Add reverse cases for missing and excluded modules plus harmless examples.

## 1.17.50 — 2026-11-12

- Check relative script imports before packaging so missing transitive modules cannot hide behind intact entrypoints. Prune excluded directories before traversal and reject linked directories in the payload. Extend missing-dependency and exclusion regressions.

## 1.17.49 — 2026-11-12

- Validate Creator entrypoint and install prerequisites before packaging. Create the checksum exclusively and reject dangling checksum links. Excluded local dependency directories do not trigger portable-link rejection. Extend reverse archive tests to both skill output paths and missing Creator files.

## 1.17.48 — 2026-11-12

- Reject incomplete companion skills, output inside either skill and pre-existing checksum files. Exclude unlisted root outputs and reject symbolic links. Make guard command examples resolve the sibling directory after relocation. Add archive inventory/hash regression.

## 1.17.47 — 2026-11-12

- Package spec-agent-recording-guard as a separate sibling skill, with install guidance, portable activation paths, archive inventory and SHA-256 verification. Draft review remains independent of the companion.

## 1.17.46 — 2026-11-12

- Absent option fields now have present=false, no raw property and no synthetic option item. Preserve null, empty string and empty-array distinctions in serialized reports and independent field comparisons.

## 1.17.45 — 2026-11-12

- Record Create API versus UI field behavior observed in cancelled TEST ONLY VDE261104P0040. Preserve absent ProblemType and default DueDate in raw API evidence. Add explicit option-field presence to read-only reports and regression coverage for missing/null/empty values and UI default-date rejection.

## 1.17.44 — 2026-11-12

- Document evidence requirements for [HDR] and [DMT] and distinguish [UI] from [UX]. Accept the new tags in fresh title checks while retaining one ASCII space before the module. All 502 offline tests passed.

## 1.17.43 — 2026-11-12

- Compare the Summary with reviewed Chinese results at fresh QA admission. Review Traditional Chinese wording and bilingual meaning in the existing draft review.
- Apply the same Summary comparison in material preparation, check-draft --new-work, batch review and approval. Offline regression passed all 502 tests, including the six Creator-to-Verifier integration cases.

## 1.17.42 — 2026-11-11

- Reuse batch file digests for semantic review evidence.

## 1.17.41 — 2026-11-11

- Share file reads and hashes between Figma comparison and batch evidence checks.

## 1.17.40 — 2026-11-11

- Avoid an intermediate file-stability sweep when publication builds resume state internally. Standalone resume and completion still verify before returning.

## 1.17.39 — 2026-11-11

- Verify new-work preflight file stability before returning gate results.

## 1.17.38 — 2026-11-11

- Reject invalid approval scope before rebuilding canonical evidence.

## 1.17.37 — 2026-11-11

- Reject stale or invalid legacy decisions before inspecting issue evidence.

## 1.17.36 — 2026-11-11

- Reuse snapshot, file checks and canonical review gate results in legacy batch and RD handoffs.

## 1.17.35 — 2026-11-11

- Reuse the canonical review gate results during approval.

## 1.17.34 — 2026-11-11

- Reuse the approval snapshot when rendering the canonical review.

## 1.17.33 — 2026-11-11

- Reuse the validated snapshot for CLI review and check output.

## 1.17.32 — 2026-11-11

- Verify the exact review sidecar directory inventory.

## 1.17.31 — 2026-11-11

- Recheck reviewed HTML and sidecar stability before returning standalone verification results.

## 1.17.30 — 2026-11-11

- Obtain attachment size and hash together in batch snapshots and publication, avoiding redundant file status checks.

## 1.17.29 — 2026-11-11

- Share file reads and hashes across batch publication verification and recheck file stability before completion.

## 1.17.28 — 2026-11-11

- Detect missing attachments that appear during a cached invocation and verify file stability at the end of resume.
- Restore direct entry links to fresh admission and resumable execution rules.

## 1.17.27 — 2026-11-11

- Move historical entry-point notes into this changelog.
- Reuse attachment reads and hashes within review, approval and resume.

## 1.17.26 — 2026-11-11

- Apply consistent visible-text validation to execution and publication evidence references.

## 1.17.25 — 2026-11-11

- Reject invisible-only required publication text and evidence references.

## 1.17.24 — 2026-11-11

- Validate publication text and expected field types before comparing readback.

## 1.17.23 — 2026-11-11

- Apply the workflow calendar and timezone checks to publication receipt timestamps.

## 1.17.22 — 2026-11-11

- Validate publication evidence reference lists and verification flags before recording.

## 1.17.21 — 2026-11-11

- Report invalid publication attachment inventories before local writeback.

## 1.17.20 — 2026-11-11

- Align standalone attachment receipt verification with batch publication.

## 1.17.19 — 2026-11-11

- Verify publication attachments by filename, size and hash independently of receipt ordering.

## 1.17.18 — 2026-11-11

- Compare observed formal link BugCodes case-insensitively and reject duplicates regardless of case.

## 1.17.17 — 2026-11-11

- Reject malformed or out-of-order creation timestamps on completion receipts while retaining legacy receipts without that field.

## 1.17.16 — 2026-11-11

- Preserve observed creation time in completion receipts and reject conflicting timestamps on later readback.

## 1.17.15 — 2026-11-11

- Compare BugCodes case-insensitively during resume and publication without changing lifecycle proof hashes.

## 1.17.14 — 2026-11-11

- Require observed creation before writing a completion receipt, matching the existing resume rule.

## 1.17.13 — 2026-11-11

- Require an observed creation before accepting a completion marker for the same BugCode.

## 1.17.12 — 2026-11-11

- Keep completed issues complete after local attachment cleanup when their durable proof and lifecycle remain valid.

## 1.17.11 — 2026-11-11

- Report a hold when an existing issue has blocking content gaps, while retaining its BugCode and prioritizing unresolved operation reconciliation.

## 1.17.10 — 2026-11-11

- Set QA Priority(RD) to N/A and keep Due Date blank. Continue to read existing blank-priority receipts.
- Bind the approved file inventory to the existing batch digest and isolate missing or changed attachments by issue on resume.

## 1.17.9 — 2026-11-11

- Bind the publication QA filing policy to Bug Source QA and reject it on RD transfer records.

## 1.17.8 — 2026-11-11

- Retain the validated QA filing policy across standalone publication readbacks.

## 1.17.7 — 2026-11-11

- Check the fresh QA Description before staging standalone materials.

## 1.17.6 — 2026-11-11

- Apply JSON newWork consistently in standalone draft, title and material entry points, and reject malformed flags.

## 1.17.5 — 2026-11-11

- Recognize Unicode Build suffix separators and allow ignorable formatting immediately before sentence punctuation.

## 1.17.4 — 2026-11-11

- Check attached Build suffixes across repeated separators and invisible formatting while accepting ordinary sentence punctuation.

## 1.17.3 — 2026-11-11

- Reject invisible characters at the module boundary and partial Build matches with attached suffixes. Apply the PDR release gate in the standalone fresh title checker.

## 1.17.2 — 2026-11-11

- Verify spacing after the final QA title tag, including Qt and content tags. Reject partial matches inside malformed full Build values.

## 1.17.1 — 2026-11-11

- Require one ASCII space between the QA origin tag and the module in fresh titles.

## 1.17.0 — 2026-11-11

- Use the confirmed PDR release in fresh QA titles and verify the complete tested Build in Environment.
- Keep Due Date and Priority(RD) blank for fresh QA. Check the live form and initial readback without a second authorization. Preserve legacy approvals and RD transfers.

## 1.16.4 — 2026-11-05

- Reverse-test released 1.16.3: format-only Environment can pass when its Cf markers are outside Default_Ignorable (21 baseline tests, one failure).
- Exclude all format marks from the fresh presence-check view; preserve meaningful original characters and exact historical approval/readback bytes. No runtime backfill or schema changes.
- Verify 124 CR/LF prefix/suffix combinations without byte changes, preserve rehash/changed-fact rejection and strict CLI controls, and extend actual released-producer continuation controls to format-only approvals.


## 1.16.3 — 2026-11-05

- Reverse-test released 1.16.2: visually blank Braille patterns escape the presence check; a trailing CR in Environment can pair with template LF and falsely reject valid readback.
- Include U+2800 in the fresh blankness view; keep meaningful original characters and historical authority untouched.
- Compare Environment readability values without terminal CR/LF only, preserving all facts and independent original byte/hash checks. No source/file rewriting or broad whitespace folding.
- Retain strict flag controls and extend cross-version controls to already-approved Braille-blank descriptions, old invisible content, RD and Environment-first history. No snapshot/approval/lifecycle schema changes.


## 1.16.2 — 2026-11-05

- Reverse-test released 1.16.1: invisible-only Environment can pass trim-based fresh checks; meaningful multiline CRLF Environment is falsely rejected during readable-card readback.
- Judge fresh Environment presence using a view without default-ignorable/control characters; retain meaningful original text and all original bytes. Return the precise preparation gap before output writes. Historical/RD validation remains compatible.
- Normalize CRLF consistently only within Description/HTML readability views. Original hashes, embedded MD, semantic bindings and downloaded bytes stay exact.
- Retain strict CLI parsing; extend controls for separators, repeated flags, spaced/option-like filenames, and old approved invisible-environment content without renewed approval. No schema or lifecycle changes.


## 1.16.1 — 2026-11-05

- Reverse-test released 1.16.0: reproduce inline-heading readback rejection, blank Environment fresh-text acceptance, and ambiguous CLI flag handling (four failing tests, three defect classes).
- Anchor readable-card section extraction to actual line-start headings, retaining literal Environment: text in Summary, preconditions, steps and bilingual results.
- Require nonempty Environment only for fresh QA description admission; generic history/RD inspection and exact approved scope remain unchanged.
- Parse check-draft flags strictly with Node built-in parseArgs: --new-work works before/after the single input; unknown options and boolean-value spellings fail explicitly rather than falling back to historical checks. No new approval stage.


## 1.16.0 — 2026-11-05

- Generate new QA Description with Summary first, then preconditions, steps, actual/expected, Environment, observed scope and attachment references. Preserve supplied environment/setup text and all existing evidence/language/filing checks.
- Enforce fresh ordering in receipt-workflow review, approval and explicit new-work admission independently of optional markers. Add check-draft --new-work for explicit fresh text checking. Generic historical inspection/resume stays compatible.
- Accept both supported qa-v3 orders during historical validation and human-delivery readback; preserve qa-v2 and verbatim RD. No snapshot/approval/completion schema change, migration, remote rewrite or additional confirmation stage.
- Update Quick Guide Description-order wording without layout/interaction changes. Keep HTML card markup/layout intact; update its Description environment extraction and regenerate new MD spans/download hashes from the new text.


## 1.15.3 — 2026-11-05

- Reverse-test released 1.15.2: reproduce URL parser/classifier inconsistency and hard-link identity rejection.
- Parse whole source URLs using the same absolute URL semantics as receipt plans; scan labelled references for parser-compatible URL forms, including backslashes, abbreviated special-scheme syntax and ASCII controls. Keep whitespace boundaries for text labels and ignore Figma words inside unrelated URLs.
- Recognize hard links only through matching nonzero bigint file identity on the same device, after canonical-path comparison. Separate byte-identical files stay distinct paths; duplicate direct/HTML delivery remains rejected by bytes.
- Expand direct and HTML end-to-end approval/publication tests to hard-link receipt paths, retain metadata isolation and no-repeat lifecycle controls, and verify exact released approvals/completion without schema or digest changes.


## 1.15.2 — 2026-11-05

- Reverse-test released 1.15.1: reproduce three defect classes with five focused failures: ConfigMap false provenance, encoded Figma host omission, and equivalent local path rejection during comparison delivery/recording.
- Normalize URL hosts (including host encoding, internationalized forms, trailing root dot and scheme-relative links); distinguish standalone Figma labels from substring lookalikes and non-Figma URLs. Explicit Agent provenance still applies.
- Compare resolved local file identities for comparison inventory, HTML membership and direct publication recording; preserve actual uploaded filenames and strict remote byte/hash checks. Keep byte-based duplicate-delivery rejection.
- Exercise malformed comparison metadata across 42 JSON shapes, no-create after evidence drift, and exact released approvals/completion across ordinary, retained Figma, direct and HTML cases. Approval/snapshot/completion schemas are unchanged.


## 1.15.1 — 2026-11-05

- Reverse-test the released 1.15.0 ZIP: four defect classes reproduced (provenance omission, unsupported findingAgent, case-wide exception from malformed replay refs, renamed duplicate PNG delivery).
- Include attachment and replay provenance in fresh Figma admission; report unsupported agent markers as case-local preparation gaps. Preserve historical approval schema and unchanged continuation.
- Treat malformed replay reference shapes as unsupported evidence without throwing across cases. Detect comparison delivery duplication by bytes, including direct/HTML combinations; share this check with standalone publication recording. Filter by size before hashing unrelated direct files.
- Add Figma-specific controls for eligible-case approval beside held malformed content, isolated resume, expired execution receipts after completion and post-completion unknown-operation reconciliation. No remote eBug changes.


## 1.15.0 — 2026-11-05

- Add deterministic portable Actual/Figma comparison PNGs with original source hashes, exact node, common scale/baseline, build and measured deltas. Appearance uses supported focus regions without invented metrics.
- Enforce fresh Figma visual evidence during review, approval and new-work checks; allow sourced interaction-only exemption. Preserve exact historical approvals.
- Bind reviewed canonical PNG and sources to content digest, semantic evidence and direct/HTML delivery. Strict publication byte readback supports delivery once. Generation leaves operator visual review pending.


## 1.14.4 — 2026-11-05

- Reverse-test the released 1.14.3 ZIP: four defect classes reproduced by four focused tests and a 125-sequence state matrix; existing-approval control passes.
- Select execution receipts by issue and approval digest before kind/sequence. Reject observation-time rollback, including inner capacity observation; superseded future metadata does not poison current valid evidence.
- Reject replayed pre-intent creation observations as reconciliation. Bind new completion receipts to a portable lifecycleDigest; retain legacy ordinary completion, relocation and read-only-repeat behavior.
- Preserve ContentApproval schema and original authority; new evidence records do not require renewed human approval.


## 1.14.3 — 2026-11-05

- Reverse-test the released 1.14.2 ZIP: five continuation/isolation/completion regressions reproduced, with unchanged historical-approval control passing.
- Evaluate latest per-kind receipts at the relevant checkpoint; retain history and reject bad latest entries. Make malformed capacity/event payloads issue-local gaps.
- Preserve proven completion across repeated same-ticket observations; a later mutation intent/unknown outcome always routes to reconciliation, even with an older BugCode or replayed completion file.
- Re-record proven completion without requiring ephemeral creation receipts; still verify supplied publication text, fields, links and attachment bytes. Approval schema and authority remain unchanged.


## 1.14.2 — 2026-11-05

- Reverse-test eight regressions against the released 1.14.1 ZIP. Enforce current-policy for fresh QA approval regardless of marker, and refuse fresh QA conversation approval through legacy apply. Retain existing approval resume and RD verbatim route.
- Isolate known-issue receipt time/source gaps; keep global journal identity/order checks. Separate creationGaps from readback/reconciliation, recognize hash-scope-matching durable completion, skip capacity without uploads and compare capacity file identities independent of order.
- Share review sidecar planning between writer and approver, fixing large embedded-image false rejection without relaxing canonical/byte checks.


## 1.14.1 — 2026-11-05

- Add current-v1 new/revised QA admission shared by review, approval and resume, with an optional checker; retain legacy reads.
- Reject corrupt approval bindings, unknown receipt/event scope, invalid workflow time and conflicting BugCodes; bind Bug Source in completion.
- Evaluate creation receipts at observed createdAt during completion, avoiding repeated pre-create checks after expiry; preserve current checks before new creates.
- Resolve new/legacy approval routing and document automatic continuation and complete gate coverage.


## 1.14.0 — 2026-11-02

- Add semantic-v1 QA evidence admission: recorded native/Expected judgments bound to exact Description/replay/build and source bytes; no automatic vision or new authority.
- Add opt-in paired Creator Source ZIP -> Verifier CLI regressions; ordinary use retains no Verifier dependency. Preserve legacy receipts and publication rules.

## 1.13.0 — 2026-11-02

- Add offline resumable cleanup journals: verify complete independent downloaded inventory; check each authorized removal; preserve uncertain Save outcomes for readback, never automatic replay; produce current status and summary from the same journal. Existing tag-maintenance and progress schemas remain supported without migration.
- Add observed-cause download classification and explicit-purpose minimal-attachment advice, preserving paired logs and local-only restrictions. Route approval reuse and tool-required action-time confirmation in the cleanup reference.
- Include the independently hash-bound JSON attachment exception alongside HTML; mismatched/unlisted JSON error responses are not persisted. No credential search, transport switch or remote operation is implied.


## 1.12.3 — 2026-11-02

- Remove stale human Qt-tag override wording from current Guide/reference overlays; retain historical receipts. Document v1.25.1 explicit path mapping and v1.12.x handoff compatibility. Creator runtime/schema unchanged from 1.12.2; updated Guide visual acceptance remains pending.


## 1.12.2 — 2026-11-02

- Qt title tag is determined solely by the confirmed filing project label, never runtime qt flags or historical titleTagDecision. Enforce exact count and position for new/revised drafts, including RD transfers. Preserve existing published records and immutable receipts. Wire project checks into batch, material preparation, draft/transfer and standalone title checks; add regression coverage.


## 1.12.1 — 2026-11-02

- Document the offline handoff to PDR Verifier v1.25, preserving v1.12.0 schema, source bytes and publication gates. No Creator runtime changes. Package and lock versions synchronized. Historical v1.12.0 visual/deployment receipts do not establish new visual acceptance.

## 1.12.0 — 2026-11-02

- Three-round sharing audit: resolve relative image/tagged/crop provenance against the declared base (absolute legacy paths unchanged), emit Source/Log direct roles, stat the entire Source inventory before reading contents, and fix test file-URL decoding for spaced paths. Add six relocation/role/preflight regressions; isolated npm test387/387 and root tsc pass. Final package checks and historical visual-pending status remain separately recorded.

- Actual offline invocation by the current Codex turn using the isolated project skill: prepare human-readable synthetic draft, Source ZIP and receipts-v1 review, read back output and retain publication holds. Permit explicit unmeasured Scope and unresolved links during draft generation only; default filing checks remain strict. Fix stale Quick Guide install prompt and add a regression. Isolated381/381 and root tsc pass. Modified Guide prompt visual acceptance is pending; prior screenshots stay historical.

- Actual Codex recognition follow-up: installed in a separate project .agents/skills, queried the local app-server skills/list with forceReload, observed ebug-creator enabled/repo and its real SKILL.md path. Bound1.12.0 to files at that path and input ZIP bytes (API has no version field). Preserve existing installs and legacy .codex guidance; no inference, credentials or remote actions.

- Standalone follow-up: freshly extracted outside main project, installed locked local dependencies with empty npm configs/cache, passed380/380 synthetic tests and guarded offline smoke. Split single-skill installation from legacy eight-skill bundle guidance; document tested planner/Source commands and portable acceptance links. No main-project runtime dependency or new remote/visual operation.

- Offline delivery follow-up: bundle byte-preserved safe visual/deployment/access receipts with relative links, snapshot the current relevant AGENTS sections, and distinguish development-stage pending from completed acceptance. Refresh sharing guidance; preserve deployed Guide/workflow bytes, historical packages and formats. No new deployment/browser/PDR/eBug operation.

- Subsequent authorized visual acceptance: reused owner-private Site version5, internal browser, Quick Guide and Sites workflow at three declared sizes (6/6); 61/61 anonymous routes returned401. Fixed stale pending wording, republished and recaptured; affected42/42 tests and root tsc pass. Only Site source committed/pushed; development-stage and historical receipts preserved. See references/browser-visual-acceptance-1.12.0.md.

- Integrate the actual successful owner-private Sites → normal internal-browser login → page/asset access checks → responsive screenshots workflow. Keep 1.11.1 real acceptance historical; 1.12 acceptance subsequently completed (see dated receipt below).
- Add a pure staged Sites visual planner and preflight mode. Login waits do not block independently authorized source prep/push/publication; uncertain registration, push and deployment reconcile before retries.
- Preserve Site-only commit/push and memory/hidden-stdin-only short-lived credential rules; verify separate Git root and Site manifest, never main-project commit, eBug token, bypass token, credential output or persistence.
- Add evidence-bound current hosted HTTPS route review for historical protocol-only denial; current denial and actual applicable operation/content restrictions remain pending. No permanent ban inferred from file history or abstract additional permission requirement.
- Validation: 380/380 regression tests, repository tsc and both documented planner CLI examples pass; 204 historical asset/acceptance files byte-preserved, AGENTS change limited to visual acceptance.
- Update AGENTS.md, Quick Guide/readable rule pages, examples and regression tests; preserve legacy formats and historical receipts. No remote eBug, PDR, credentials, browser/deployment or commits during this release task.

## 1.11.1 — 2026-11-02

- Private Sites visual acceptance completed with internal browser: Quick Guide and three rule pages at 1440×900, 390×844 and 360×800; 15 final screenshots, 57 anonymous paths denied with401. Native owner-private publish succeeded; user completed normal login. Historical file rejection/pending records remain unchanged.
- Fix latest-version navigation, readable semantic rule HTML and six-step ordered list rendering; retain Markdown source/hash and add deterministic/escaping/list regression tests. Full363/363 and TypeScript checks pass. Only the separate Site source repository was committed/pushed; credentials stayed in memory/hidden stdin, no eBug token or main-project commit.

- Correct prior-denial scope handling: a rejected file protocol before page load is not proof of a content ban or a permanent block on unrelated operations. Retain explicit same-operation anti-workaround restrictions.
- Add optional evidence-bound priorDenialReview; explicit tool-policy evidence of an unrelated current operation may clear the historical review gate. Current denial, same-operation, unclear/missing authority remain pending. Preserve legacy inputs and all historical receipts.
- Validation: 360/360 offline regression tests and repository tsc pass; corrected real admission remains scope-review-pending, not a content ban.
- Synchronize AGENTS.md and additive scope-correction record. Investigate Sites metadata/docs only; no create/deploy/credential call, browser action, token access, PDR run or commit. Real visual acceptance remains pending.

## 1.11.0 — 2026-11-02

- Acceptance follow-up: prior Quick Guide browser policy denial blocks rehosting the same visual scope; private admission pending before deployment. No new browser action or denial claimed. Independent 30-test offline check passes; desktop/mobile remain pending. See references/browser-visual-acceptance-1.11.0.md.

- Require access-controlled private publication before new visual acceptance, then prefer internal browser. Unlisted URLs are not private; bind reviewed deployment digest, exact pages, anonymous denial, authorized read and protected supporting assets to fresh observations.
- Add offline private-visual admission checker and preflight mode. No publication/client implementation, credentials or implicit permission expansion.
- Preserve internal-first Chrome capability fallback; current/prior policy denial stays pending and cannot be bypassed by republishing/mirroring blocked content. Historical 1.10.1 denial remains unchanged.
- Update AGENTS.md, entrypoint, Quick Guide, routing/publication references, synthetic examples and tests. Legacy receipts and commands remain supported; new visual tasks must use private-visual admission.
- Validation: 358/358 offline regression tests, repository tsc and both documented private-visual CLI examples pass. Actual private deployment/access and desktop/mobile visual acceptance were not performed.
- No website deployment, browser execution, remote eBug update, PDR run, token access, dependency installation or automatic commit. New actual desktop/mobile visual acceptance remains pending.

## 1.10.1 — 2026-10-30

- Visual acceptance attempt: internal browser file: URL rejected by policy before load; desktop/mobile remain pending. No Chrome/localhost/alternate renderer fallback. Actual denial and independent offline checks retained in references/browser-visual-acceptance-1.10.1.md.

- Prefer the internal browser for new browser operations. Fall back only for observed unsupported internal login/required functionality, using already authorized and ready Chrome. Expired login needs human authentication; unknown capability stays pending.
- Policy denial dominates all fallback paths; uncertain remote outcomes require reconciliation before switching or retrying. No API/token/localhost workaround.
- Add pure browser-routing.ts decision checker, preflight browser-route mode, synthetic example and positive/negative CLI tests. Update entrypoint, publication/maintenance/API references and Quick Guide; historical records remain unchanged.
- Validation: 345/345 regression tests, repository tsc and both documented offline routing CLI examples pass.
- No remote operations, product run, credential access, browser launch, dependency installation or automatic commit. Real browser capability and new visual acceptance remain pending.

## 1.10.0 — 2026-10-30

- Exclusive origin policy: spec testing uses [AIAgent], AI exploration [AIFound], never both. Historical unmarked/legacy-v1 formats remain supported; AGENTS.md synchronized without rewriting remote bugs.
- Add role-tagged byte-preserving attachment maintenance: exact approval/deletion IDs, downloaded replacement verification, original-history preservation, per-removal inventory guard and final retained-set check. No remote client included.
- Add concise-zh-v1 Summary/setup/Scope validation, exact Description/review/MD and embedded payload checks, immediate-upload inventory checks and fail-closed download recovery policy.
- Extend append-only current index with download-verified, cleanup-pending and cleanup-complete stages; update Quick Guide, examples and maintenance reference. New visual acceptance remains pending; no historical screenshot promotion.
- Validation: 335/335 tests and repository tsc pass. Strict standalone runtime is blocked until package-local tsx/yaml are installed; repo dependencies were used, no installation performed. New browser visual acceptance pending.
- Add positive/negative offline regressions. No remote eBug writes, PDR run, token access or automatic commit.

## 1.9.0 — 2026-10-30

- Visual acceptance fixes: receipts-v1 review keeps execution dedupe out of content gaps; Source size/member/hash expectations are visible; control markers stay out of summaries; current-status history wraps long receipts and displays held reasons/localized stages. Original content/events remain unchanged.

- Default reviewed Source ZIP preparation with decimal 100 MB raw/delivered prechecks, zero-byte preservation, safe UTF-8 relative members, README/SHA256SUMS and original-download member verification. Explicit one-file exceptions, no duplicate member uploads; legacy delivery remains supported.
- Add supported receipts-v1 review/approval/resume/record workflow: immutable reviewed content, append-only fresh scoped dedupe/capacity receipts, existing/uncertain-create reconciliation, strict publication readback. Legacy approval cannot bypass this workflow.
- Preserve diagnostic technical gaps with exact hash/session/interval-bound coverage acceptance; preserve assessed Severity plus direct human decision; decouple Qt title presentation from actual target identity.
- Add concise Scope gate, download-attempt reconciliation, selected-field set diff, observed same-origin frame routing, review capability handoff, runtime capability reporting and event-derived read-only current index.
- Add synthetic examples, positive/negative integration coverage and 12-item handoff mapping. No token access, remote eBug mutation, PDR replay, automatic dependency installation or commit. 1.9 local Chrome acceptance now covers Quick Guide, synthetic Source ZIP review and current-status pages at 1440×900, 390×844 and 360×800; see references/browser-visual-acceptance-1.9.0.md. Historical 1.8 acceptance is not promoted.

## 1.8.0 — 2026-10-30

- Add explicit english-v1 Description validation in draft/batch tools and English attachment prose in the HTML/MD generator; technical limitations stay in MD/HTML. Retain unmarked historical formats and RD verbatim transfers, with sourced literal exceptions.
- Add recent-similar-v1 formal-link eligibility and dedicated single-code Edit Linked Bug Save validation. Preserve human removals; remove only the duplicate empty origin-tag heading in AGENTS.md.
- Add independent create/text/attachment/current-state reconciliation and automatically version/hash-bound append-only publication history on checked writeback. Missing linked readback stays unknown.
- Document exact trigger mapping, evidence-support review versus new replay, common-canvas comparison and original-download transport admission. Retain existing strict current HTML attachment download implementation and regression tests.
- Add synthetic fixtures and local regression coverage. No historical case migration, remote edits, PDR replay or automatic commit. Local Chrome visual acceptance for Quick Guide and the English synthetic example passed at 1440×900, 390×844 and 360×800, including original-size/close and actual MD download byte checks; see references/browser-visual-acceptance-1.8.0.md. Broader UI/product scopes remain unverified; 1.7.2 acceptance is historical.

## 1.7.2 (retained baseline)

Existing card-based review, read-only review controls, image/video viewer and browser acceptance records remain in references/browser-visual-acceptance-1.7.2.md. Existing pre-upgrade work was preserved.

## 歷史入口紀錄

1.17.15：BugCode 比對忽略大小寫，保留既有收據摘要。

1.17.14：寫入完成收據前也須有同 BugCode 的建單觀察。

1.17.13：完成事件須有同 BugCode 的先前建單觀察，保留正常歷史收據的續作。

1.17.12：有效完成收據保留完成狀態，即使本機附件已移走。未完成案件仍受附件閘門保護。

1.17.11：已有 BugCode 的案件若核准附件遺失或變動，保留 BugCode 並標示暫停讀回。

1.17.10：新批次核准保留附件清單，個別附件變動只暫停受影響案件，既有核准沿用原驗證。

1.17.9：發布收據的 QA 留空政策須與 Bug Source QA 相符，RD 轉單維持原讀回規則。

1.17.8：本機發布紀錄保存已驗證的新 QA 留空政策，後續讀回可沿用並保留 RD 已填資料。

1.17.7：獨立新稿材料準備在產出前執行 Summary 優先與 Environment 內容檢查。

1.17.6：獨立入口一致辨識 JSON 新稿旗標，拒絕錯型別造成的靜默降級。

1.17.5：完整 Build 比對補上全形／Unicode 黏接符號，接受句末標點前的純格式字元。

1.17.4：完整 Build 比對涵蓋連續黏接符號、組合字元及不可見字元遮住的黏接邊界。

1.17.3：補上標籤後不可見字元、Environment 完整 Build 後綴邊界及獨立標題檢查的發行版號驗證。

1.17.2：支援相鄰的 Qt 與內容標籤，檢查最後一個標籤與模組之間的半形空格。

1.17.1：新建或實質修訂的 QA 標題，origin tag 與模組名稱之間留一個半形空格。

1.17.0：新建或實質修訂的 PDR QA 標題使用已確認的發行版號，完整 Build 留在 Environment。QA 發單時 Due Date 留空、Priority(RD) 設為 N/A，Severity 沿用原分級。既有核准可續作，RD 轉單與已發布內容沿用原流程。

1.16.4：[格式標記與換行矩陣反向驗證](references/summary-audit-1.16.4.md)。新建環境只有 Unicode 格式標記（Cf）仍不能算提供環境資訊，補齊不屬 Default_Ignorable 的格式標記；有效文字中的標記與原始 bytes 不改寫。CR／LF、原文雜湊、旗標、RD、既有核准與完成流程沿用，不新增確認。

1.16.3：[空白字形與換行邊界反向驗證](references/summary-audit-1.16.3.md)。新建環境只有點字空格 U+2800 時仍屬空白；有實際資訊的原文字元不刪改。環境值末尾 CR 與模板換行交界不再誤報，僅在可讀性視圖忽略末尾換行，原始 bytes／雜湊及環境事實仍嚴格驗證。既有核准不回套新限制，旗標與 RD／發布流程沿用。

1.16.2：[不可見環境與 CRLF 讀回反向驗證](references/summary-audit-1.16.2.md)。新建環境僅含零寬／不可見控制字元時視為空白，檢查視圖不改原文；多行 CRLF 環境的 HTML／Description 比較使用一致視圖，原始 bytes／雜湊仍逐字驗證。既有核准不回套新空白限制，RD 與已發布內容不改寫，旗標規則沿用。

1.16.1：[Summary 優先反向驗證](references/summary-audit-1.16.1.md)。段落抽取只認行首標題，不把摘要／步驟內的 Environment: 誤當標題；新建 Environment 不可留白，可沿用已知資料或明列無法取得的原因。check-draft 嚴格辨識旗標且接受 --new-work 放在檔名前後；歷史核准、RD 原文與發布讀回不套用新增的新建限制。

1.16.0：[Summary 優先 Description](references/summary-first-1.16.0.md)。新建／實質整理的 QA 依 Summary → Preconditions → Repro Steps → Result／Expect Result → Environment → Reproducibility／Scope → Attachments；環境關鍵條件先在摘要或前提點明，完整環境後置。新準備、審核與核准採新順序；RD 原文、既有核准與已發布內容不改寫、不要求升版重審。

1.15.3：[網址與檔案身分反向驗證](references/figma-audit-1.15.3.md)。來源判定沿用收據的網址解析語意，涵蓋反斜線、簡寫及 URL 會移除的 ASCII 控制字元；本機硬連結須以非零檔案身分確認等價，獨立副本仍不等價。保留重複交付閘門、既有核准及完成狀態，不新增使用者確認。

1.15.2：[來源與交付反向驗證](references/figma-audit-1.15.2.md)。Figma 來源採網址網域正規化及獨立文字標記，避免 ConfigMap 誤判與網域編碼漏判；對照圖路徑依本機實際檔案識別，支援等價相對路徑與 Windows 大小寫。既有核准／完成收據不改寫，不新增使用者確認。

1.15.1：[Figma 閘門反向驗證與修補](references/figma-audit-1.15.1.md)。來源判定涵蓋附件／重播紀錄；無效 Agent 標記、缺損的重播參照各自列為本案缺口。HTML 已內嵌的對照圖不得改名重複列為獨立上傳；原核准範圍不默改，不新增確認流程。

1.15.0: Fresh Figma Agent visual findings require the [Actual/Figma comparison workflow](references/figma-comparison.md): same scale and baseline, original sources, measured or visual evidence, operator inspection and existing approval/delivery checks. Preserve unchanged existing approvals and completion.


版本 **1.17.26**：[Figma comparison](references/figma-comparison.md)。以下 1.14.4 狀態修補持續適用：：[1.14.3 收據／狀態反向驗證](references/admission-audit-1.14.4.md)。執行收據先按 issue＋核准 digest 分流，再取同 kind 最新序號；不得以更高序號回退觀察時間，容量內層觀察亦適用。未知結果不能用先前已用過的 created receiptRef 解除，須自行保留當次真實對帳的新不可變觀察；不需要新的使用者核准。新完成收據加可攜 lifecycleDigest，舊完成檔不能重新掛到後續副作用階段。既有 ContentApproval schema／digest 不變，普通歷史完成紀錄仍可讀，純重複觀察不觸發重跑。

版本 **1.14.3**：[1.14.2 續作／隔離／完成狀態反向驗證](references/resume-audit-1.14.3.md)。保留既有核准 schema 與原 digest；同 kind 新收據可解除舊收據缺口，但最新壞收據不能退回舊成功。單案 malformed 容量／事件只影響本案。匹配完成收據後的同 BugCode 重複觀察維持 complete；完成後新的 intent／uncertain 必先 reconcile，不能以舊完成檔或單一 complete marker 消除。已驗證完成的本地重記不索取舊建立收據，仍核對所供 PublicationReceipt 的文字、欄位與附件 bytes。

版本 **1.14.2**：[1.14.1 反向驗證與修補](references/reverse-audit-1.14.2.md)。新 QA 核准無論 current-v1 標記有無，必經 current-policy；legacy apply-conversation 不再產生新的 QA 核准。既有真實核准繼續用原 snapshot／approval 續作，不因升版重審。readback／未知結果對帳不需要新建用收據；已有匹配的本地完成收據返回 complete，不重複遠端讀回。creationGaps 只約束 Create／record 的建立當時驗證，不得據此要求 readback 再核准。

版本 **1.14.1**：先讀 [閘門盤查與自主續作](references/gate-audit-1.14.1.md)。新建／實質修訂 batch 必填 `admissionPolicy: "current-v1"`，由審核／核准／續作共用閘門攔截漏項。最終 review 前可執行 `node --import tsx scripts/check-new-work.ts batch.json`，確認無 draft 缺口；歷史 inspect 通過不代表符合新版政策。相同內容的執行收據更新、讀回與內部紀錄自動續作，不重複要求核准。

版本 **1.14.0**：[P0 證據語意審核與配對回歸](references/semantic-evidence-review.md)。新建／實質修訂 QA issue 啟用 evidencePolicy=semantic-v1，實際檢視原生證據與 Expected 後記錄雜湊綁定審核；沿用既有內容核准、發布／續作及 RD 原文規則。以下 1.13.0 機制沿用。

版本 **1.13.0**。附件維護新增 [可續作清理與下載判定](references/attachment-cleanup.md)：獨立雜湊核對、逐筆精確移除、Save 不明結果對帳，以及由同一 journal 產生最新狀態／摘要。HTML／JSON 附件採相同的獨立 bytes 驗證界線。舊 schema 與歷史收據維持相容；本版未啟動任何遠端操作。

1.12.3 歷史：本版清理 Quick Guide／參考文件殘留舊 Qt 說法，補上與 PDR Verifier 1.25.1 的可攜交接說明；Creator 執行程式與 1.12.2 相同，資料 schema 不變。

1.12.2 現行標題規則：本版標題 [Qt] 僅依已確認的發單 project：名稱有獨立 Qt 標識才帶一次，其他 project 一律不帶；target.qt 與歷史 titleTagDecision 不再決定標籤。新建／修訂草稿適用，已發布歷史不自動改寫。

1.12.1 歷史：本次僅新增 PDR Verifier v1.25 交接文件及版本同步，不改 Creator 執行程式／資料 schema；v1.12.0 視覺／分享驗收保留原次 hash 範圍，不視為新版完整重驗。最新分享包 [三輪稽核](references/final-audit-1.12.0.md) 已修正來源相對路徑、用途欄位及100MB預檢，387項回歸通過；後續歷史紀錄仍按原次hash與範圍解讀。本輪 [獨立專案離線呼叫](references/offline-invocation-1.12.0.md) 已完成合成草稿及審核；Quick Guide新增單包安裝提示的視覺驗收pending，以下先前通過僅指原次hash版本。本版 [私人網站實際視覺驗收](references/browser-visual-acceptance-1.12.0.md) 已完成：2頁×3尺寸、61條匿名路徑401；歷史紀錄保留。私人發布與視覺驗收先讀 [Sites＋internal browser 完整流程](references/sites-visual-workflow.md)：依當次工具回應分階段前進，不把 file: 拒絕擴大成 HTTPS 永久阻擋；登入等待不阻斷獨立的已授權來源準備。Site短期憑證僅記憶體／hidden stdin、commit/push僅獨立網站倉庫；實際 policy 拒絕保留 pending，不繞過。

沿用 [1.10 附件／文字維護](references/maintenance-1.10.md) 與 [1.9 Source／核准流程](references/owner-handoff-1.9.md)：新準備採 exclusive-v1、receipts-v1、source-zip-v1，Source原始／成品皆低於100 MB，歷史相容不冒稱新版合規。改版不啟動部署、產品測試或遠端 eBug 操作。

歷史 **1.8.0**：新準備／修訂 QA 必讀 [發單完整性](references/filing-integrity.md)：先整理起始狀態 → 觸發 → 異常；套用 english-v1 語言與 recent-similar-v1 正式關聯政策。歷史及 RD 原文保留相容，不能以未標記資料冒稱新版合規。版本紀錄見 [CHANGELOG](CHANGELOG.md)。


[1.10.1 internal browser 視覺驗收紀錄](references/browser-visual-acceptance-1.10.1.md)：本機 file: URL 遭明確 policy 拒絕，桌面／手機均 pending，未改用 Chrome 或 localhost 繞過；離線檢查不當視覺通過。

[1.11.0 私人網站驗收前置紀錄](references/browser-visual-acceptance-1.11.0.md)：同一 Quick Guide 視覺範圍仍受既有 policy 拒絕限制，未發布／未操作瀏覽器，desktop/mobile 均 pending；本次獨立離線檢查30項通過。

[1.11.1 私人網站實際視覺驗收](references/browser-visual-acceptance-1.11.1.md)：owner-only Sites＋internal browser，4頁×3尺寸通過，57條匿名路徑均401；新版導航與語意化規則頁已修正，歷史pending保留原範圍。

繁體中文圖解入門：[Quick Guide HTML](Quick-Guide.html)。供使用者快速理解流程、審核頁與離線驗收；正式操作規則以本文件及 references 為準。

[1.9.0 本機三種頁面驗收](references/browser-visual-acceptance-1.9.0.md)：Quick Guide、合成 Source ZIP 審核與最新狀態頁；含下載／成員核對，僅響應式 viewport。

[1.8.0 本機桌面／手機尺寸驗收](references/browser-visual-acceptance-1.8.0.md)：Quick Guide、新版英文合成範例及 MD 下載；不代表實體手機、完整 review 或產品重播。

[1.7.2 Chrome 視覺驗收紀錄](references/browser-visual-acceptance-1.7.2.md)：新版四卡片、唯讀檢查區、篩選、圖片及影片的桌面／手機視窗合成驗收；不代表實體手機、真實案件重播或發布授權。歷史 [1.6.5 紀錄](references/browser-visual-acceptance-1.6.5.md) 保留原範圍。

本機 Codex 已辨識獨立專案的 ebug-creator／1.12.0，名稱與載入路徑取自實際清單、版本綁定該路徑檔案，見 [Codex 辨識紀錄](references/codex-recognition-1.12.0.md)。

獨立解壓首次安裝與離線指令已實測，見 [單包驗證](references/standalone-acceptance-1.12.0.md)。

交付核對見 [1.12.0 交付一致性紀錄](references/delivery-audit-1.12.0.md)、[AGENTS 相關規則快照](references/repository-rules-1.12.0.md) 與本版驗收報告；安全收據與截圖隨包可攜，快照不覆寫接收專案規則或新增授權。
