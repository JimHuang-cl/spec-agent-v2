---
name: spec-agent-recording-guard
description: Prepare bounded eBug reproduction recordings and evidence-first crash/hang recovery for authorized Windows/PDR Spec Agent work. Full-session capture is for designated cases; excludes ordinary interaction-only work and Web/Safari capture.
---

# Spec Agent Recording Guard

In this checkout, read `preferences/runs.md`, the selected product's profile (`node scripts/profile.ts <product> spec-agent-recording-guard --platform <platform>`), and the feature's `--for run` knowledge brief before collection. Product-specific app state and recording constraints come from that profile; loading this companion does not authorize collection.

Use this companion alongside the selected existing Windows Spec Agent skill. Read [recording and incident handling](references/recording-and-incidents.md) before product operation. Issue-reproduction recording is the default; full-session capture is for designated cases. Repository AGENTS.md activates this companion alongside original workflows; outside such a rule, invoking an original skill alone retains its original behavior.

## Recording policy (2026-10-20)

Apply this policy to new runs; preserve historical evidence unchanged.

- Use issue-reproduction mode by default: ordinary testing retains screenshots/UIA and actual action telemetry, without FFmpeg admission or per-input recording health checks. Missing capture blocks only reproduction recording, not ordinary testing. No original video is an explicit limitation, not an automatic Claim failure.
- Select full-session mode before collection when continuous recording is explicitly requested or the case targets intermittent anomalies, crash/hang or complex Undo/Redo history. Record the mode and reason in existing notes. Only this mode requires capture admission before ordinary Journey actions. All active recordings use the existing FFmpeg 300-second segmentation, health, stop/probe/hash and ownership rules.
- Preserve the first unexpected result's screenshots/UIA, actual steps and available diagnostics. Attempt at most one controlled recorded reproduction per Test Case worker lifecycle (per approved modeling session), shared across incidents, supplements and replacements. Retain later incidents without additional reproduction attempts.
- Allow a separate maximum 10-minute wall-clock reproduction phase, including safe setup, capture admission, reproduction, result holds and initiation of recorder shutdown. Keep the original testing deadline unchanged. Finish ordinary active actions before this phase and never resume testing to extend its deadline. A shorter explicit hard run deadline or user stop takes precedence. Skip with a reason if safe setup/shutdown cannot fit.
- At the cap stop new product inputs and reconcile the recorder. Mandatory finalization/probing may finish afterwards; report any overrun and do not use it for product actions. No additional worker, retry, supplement, protected action or credit is granted; cumulative side-effect budgets remain unchanged.
- Before dispatch, controllers must include the possible reproduction phase and recorder finalization in lifecycle/stall monitoring, subject to hard run deadlines. Report ordinary-testing time, reproduction time (zero when skipped), and recorder finalization/validation time outside those phases separately. Do not double-count concurrent recording as additional elapsed time.
- Keep evidence-first crash/hang classification and bounded recovery in both modes. Recorder reconciliation, offsets, health and segment validation apply only to recorders actually started; otherwise explicitly record the no-video limitation. Do not invent missing video or telemetry. Preserve original Evidence/Test Case/incident schemas and historical records; no migration or recollection is required.

## Composition

1. Select the original workflow from the user's task: `evidence-suite-controller` for an authorized suite, `windows-desktop-evidence-agent` for a single Evidence collection, or the existing Windows modeling/exploration skill for approved exploration. Follow that skill, its inputs, evidence gates and authorization boundaries. Loading this guard alone does not initiate tests.
2. Include this companion in the current collection instructions. For suites, add the following paragraph to every primary, supplement and replacement collection prompt without editing checked-in worker templates:

   > Use spec-agent-recording-guard at its actual installed SKILL.md path (resolve it before dispatch) alongside the original collector. Default to issue-reproduction mode; select full-session mode for explicit continuous capture or cases targeting intermittent anomalies, crash/hang or complex Undo/Redo. Preserve first-incident evidence, attempt one recorded reproduction in a separate maximum 10-minute phase shared across the worker lifecycle, and preserve original cumulative action/credit limits and hard run deadlines. Account for this phase in lifecycle monitoring. The controller must pass the exact applicable absolute UTC hard deadline, or explicitly state that none applies, in each Windows collection worker prompt, including supplements and replacements. Preserve the original deadline across handoffs. The worker must check the earlier applicable cutoff immediately before every product input, including after waits and recovery. At cutoff, stop product inputs and initiate owned recorder reconciliation. Allow only existing finalization and cleanup after cutoff. Keep the shared worker slot occupied until worker terminal status, recorder reconciliation and window cleanup are verified. A suite-wide hard deadline also prevents dispatch of the next case. Report mode/reason, actual testing/reproduction/validation times, paths and limitations in existing notes. Apply capture admission/health/finalization only to recording phases. Keep evidence-before-recovery rules; video never replaces screenshots/UIA.

3. Collection owns recording and incident observations. The controller remains content-blind and forwards supporting paths/limitations. Before stalled cleanup/replacement, wait for the original worker to become terminal, reconcile and stop only its owned recorder, then apply original lifecycle cleanup rules. An unreconciled recorder blocks another shared-surface collector. Do not start a second recorder from the controller during collection.
4. Reproduction uses the separate bounded phase defined above and the original cumulative action budget; it grants no extra workers, retries, protected actions or credit. For model sessions, save sidecars under the session directory and link actual observations without modifying model schema or discarding user projects.
5. Keep Evidence v2, Test Cases, Claims and review formats unchanged. Store `recordings/` and `incidents/` as supporting sidecars linked through existing notes. Old runs remain valid without retrospective recording. Verify recorder termination, file identities/probes and step/video offsets only when recording occurred; always report incident evidence and reproduction/recovery disposition.

## Invocation

For repeatable activation, name this entrypoint explicitly:

> Use $spec-agent-recording-guard alongside evidence-suite-controller to run the selected Windows suite with issue-reproduction recording and crash/hang handling.

Automatic discovery may select a matching skill, but this directory does not install a global hook or guarantee activation on every original-skill invocation. Repository AGENTS.md may activate this companion automatically, including scheduled runs in that repository. Outside such a rule, name the entrypoint when required; do not edit schedules unless requested.
