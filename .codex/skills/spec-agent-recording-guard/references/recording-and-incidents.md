For a standalone two-skill installation, run commands from the ebug-creator directory after installing its locked dependencies. The paths below refer to the sibling guard, regardless of whether the installation parent is .agents/skills or .codex/skills. SPEC_AGENT_FFMPEG_RUNTIME may specify an absolute path to an existing pinned runtime manifest. The helper validates both executable hashes before launch.

# Default recording and product incident handling

Applies when spec-agent-recording-guard accompanies Windows Spec Agent primary, supplement, approved exploration or reproduction collection. Within this companion issue-reproduction mode is the default; original skills remain unchanged. Recording is supporting evidence; Computer Use screenshots, UIA and same-step action telemetry remain mandatory. This grants screen capture within the selected test surface, not testing beyond approved scope. Do not use FFmpeg for UI input or as a substitute screenshot collector. Web/Safari collectors retain their own capture policies.

The mode selection, separate reproduction deadline, cumulative attempt limit and time accounting in SKILL.md apply here. Recorder lifecycle gates below apply only when capture is selected. Ordinary collection in issue-reproduction mode does not require a recorder.

## Recorder lifecycle (active recording only)

Before the first action requiring recording (ordinary Journey in full-session mode, reproduction setup otherwise), resolve FFmpeg and ffprobe executable identities/versions and verify gdigrab, libx264 and segment support. Select a fixed native-resolution desktop rectangle from fresh target/window state that includes relevant dialogs; exclude unrelated windows and sensitive content. Record rectangle, monitor/DPI geometry, target/build, test case, attempt, UTC start and monotonic step offsets. Default is 30 fps, cursor visible, video only; sound-related cases require an explicitly selected audio capture source and verified sync, otherwise mark that evidence limitation. Do not install software or silently substitute Bandicam when capture is unavailable.

Run from repo root in a long-lived exec session (substitute observed integer geometry and a new run-relative destination):

```powershell
node --import tsx ../spec-agent-recording-guard/scripts/record-session.ts <run>/recordings/primary 0 0 1920 1080
```

The helper uses shell-free FFmpeg, H.264/MKV, continuous segment muxing with 300-second keyframes, an unbounded segment CSV, a log and a SHA-256 manifest. Segments target 300 seconds, within frame-time tolerance; the final segment may be shorter. Never restart capture every five minutes or wrap/overwrite earlier segments. MKV originals are retained; MP4 delivery copies may be remuxed after validation without altering originals. FFmpeg references: https://ffmpeg.org/ffmpeg-devices.html#gdigrab and https://ffmpeg.org/ffmpeg-formats.html#segment_002c-stream_005fsegment_002c-ssegment.

An optional final argument selects the verified FFmpeg executable by absolute path when it is not on PATH. Keep the resolved ffprobe path separately for the worker's probe gate. Capability admission requires both binaries; a bundled library decoder alone is insufficient.

This repository's prepared Windows runtime is pinned in `.scratch/tools/ffmpeg/runtime.json` (FFmpeg/ffprobe 9.0.2, gyan.dev essentials build, downloaded archive checked against its published SHA-256). With no explicit executable argument the helper reads this manifest and verifies both executable hashes before launch; if it is absent it falls back to PATH, and if present but corrupt it fails closed. Read the same manifest for the ffprobe path. No global PATH or original skill changes are needed. The helper flushes MKV clusters every second to make live capture/probe checks possible and defaults to legacy30 fps input/output. A separately reviewed per-run `--fps 60` option requests actual60 fps desktop sampling and preserves acquired native timestamps without a forced output frame-rate conversion; it does not change the product's project/output frame rate or guarantee an endpoint. Select it only in the original authorized recording start, after Root adoption and Case/native-method compatibility review. Independently probe the growing native segment and visually inspect coverage, actual cadence, CPU/storage and capture health before Journey; unavailable60/cost concerns remain a blocker rather than a falsely labeled60 stream. No separate trial/start/replay is granted. Recheck capabilities and usable capture each run; installation alone is not evidence of recorder health.

Wait for manifest status `recording`, then independently ffprobe the growing first segment and visually inspect an extracted frame against the current target. A file existing alone does not establish usable capture. Before every Journey action and after each long wait, check recorder process/status and file growth; log pauses, coverage gaps, CPU/storage pressure and geometry changes. If it fails, pause new actions, preserve files and mark the recording gap; permit one recorder restart in a new directory after fixing the cause. If still unavailable, report blocked recording capability. Independent screenshot evidence already collected remains valid; required motion evidence without sufficient observation is blocked/inconclusive. Do not continue a required recording phase silently without capture; ordinary testing in issue-reproduction mode remains independent of capture availability.

The supervisor now writes `health.json` and appends `health.jsonl`
every second, including PID liveness, monotonic elapsed time, cumulative segment
bytes/last growth, segment count, free disk and the capture rectangle. Before
each input, obtain fresh target/dialog geometry through Computer Use, then run:

```powershell
node --import tsx ../spec-agent-recording-guard/scripts/recording-health.ts <recording-dir> J001-before-input <target-x> <target-y> <width> <height>
```

Require exit zero immediately before the paired input. This independently checks
PID existence and disk space, rejects stale (>5 seconds) heartbeats, no recent
growth (>5 seconds), a non-recording manifest or incomplete target containment,
and appends actual UTC/monotonic values to `action-health.jsonl`. The recorder
PID is bound to its supervisor-owned child and pinned executable at launch;
PID existence alone does not establish executable identity. Never substitute
cached geometry or append invented health events after input. Log the input's
actual UTC/monotonic time separately in the persistent collection call and map
it to recorder elapsed time. Recheck after long waits, and reacquire geometry
for dialogs/window moves. The checker reads the last complete journal line,
so a simultaneous partial write cannot admit an incomplete heartbeat.
A failed check pauses input for reconciliation; do
not bypass it by fabricating an infrastructure failure. Old recordings without
these sidecars remain unchanged and retain their documented limitations.

Before opening another case or unrelated app, stop capture by creating an empty `STOP` file in the exact recording directory. Keep the exec session and poll for terminal completion; the helper sends `q` and allows 15 seconds before terminating only its owned FFmpeg child. In finally/incident/interruption paths stop and reconcile that exact recorder before lifecycle cleanup or another collector starts. Never kill FFmpeg by process name. If the supervisor is lost, use recorded PID plus verified executable/start-time identity to stop only its recorder; mark the last segment potentially partial. A worker stall must not leave an orphan recorder.

### Optional controller decision before normal STOP

For a run with repeated collector-initiated premature stops, the controller may
opt into `--controller-stop-policy <policy.json>`. This does not change legacy
callers or grant additional recording starts, product actions or retries. The
policy must be outside the new empty recording directory and use this shape
(paths must identify the actual current run):

```json
{
  "schema_version": "spec_agent_recording_stop_policy/v1",
  "run_id": "example-case-p03",
  "recording_dir": "D:/run/example-case/p03/recordings/primary",
  "permit_path": "D:/run/example-case/p03/controller-stop-permit.json"
}
```

Start the existing recorder with the optional flag:

```powershell
node --import tsx ../spec-agent-recording-guard/scripts/record-session.ts <run>/recordings/primary 0 0 1920 1080 --controller-stop-policy <run>/controller-stop-policy.json
```

After actual completion of all eligible branches, or a concrete terminal
blocker, the collector reports `stage: awaiting_controller_stop` with the real
recording start timestamp, policy, recorder session identity, checkpoint,
branch outcomes, cumulative reservations and reason. Keep capture alive and
the sole case lifecycle occupied. The controller either instructs continued
work in the same attempt (including an authorized model fallback) or writes
the following permit bound to that exact live recording:

```json
{
  "schema_version": "spec_agent_recording_stop_permit/v1",
  "authorized_by": "controller",
  "run_id": "example-case-p03",
  "recording_dir": "D:/run/example-case/p03/recordings/primary",
  "started_at": "2026-10-29T08:00:00.000Z",
  "authorized_at": "2026-10-29T08:10:00.000Z",
  "reason": "journey_complete",
  "decision_ref": "D:/run/example-case/p03/controller-ledger.json"
}
```

Reasons are `journey_complete`, `terminal_blocker`, `user_stop`, or
`safety_stop`. The collector then creates `STOP`, reconciles the original
supervisor, and finishes the existing probe/hash/frame/Evidence output gates.
A bare `STOP`, stale start, different directory or missing controller decision
is logged to `rejected-stop-requests.jsonl` and capture continues. This is an
accidental-stop guard, not an access-control boundary. Signals, recorder
health I/O faults and emergency shutdown remain able to stop owned capture;
record their actual cause and never manufacture completed work to release it.

After stop, ffprobe every segment for decode errors, duration and stream geometry; inspect start/end frames and segment boundaries, retain manifest hashes, CSV timing, and any unreadable partial file. Mark probe failures explicitly; `stopped_pending_probe` is not validated completion. All primary clips are retained by default, including the boundary neighbor when an issue crosses segments; no automatic rolling deletion. Record free disk before collection and after each segment; pause before the next product action if remaining disk is below 2 GiB or projected ten minutes of observed capture size, whichever is larger. Report capture overhead if it may influence performance observations.

## Issue reproduction recording

On an unexpected result, stop new exploratory actions and persist the current screenshot/UIA, ordered actual steps, input/fixture identities, build, preconditions, expected-source reference, actual result and original recording offsets when available; otherwise record that no original video exists in issue-reproduction mode. Preserve the first occurrence even if later reproduction fails. Use `incidents/<id>/incident.json` and a separate `recordings/reproduce-<id>-01/` directory; never overwrite primary Evidence or imply reproduction is the original observation.

Within the separate maximum 10-minute phase and shared lifecycle attempt limit in SKILL.md, attempt one controlled reproduction from a verified equivalent starting state after original evidence is safe. Start and verify recording before setup/steps, hold the start state for two seconds and the result for five seconds, then stop/probe/hash. Record each step's UTC and monotonic offset and matching segment/time range. Use the existing cumulative action budget: generation, downloads, deletion and other protected side effects are not reset by reproduction. If safe setup, credits, fixtures or authorization are unavailable, record `reproduction_blocked` and its reason; do not run the dependent action. Reproduction is not an extra supplement round or permission to change contracts. Report reproduced/not_reproduced/blocked separately from Claim review. Recurrence of crash/hang ends reproduction immediately after evidence capture; do not retry repeatedly.

### Recover an uncertain trigger during controlled reproduction

Use this fallback when the trigger or its post-action read fails, or its outcome cannot be confirmed. Follow Computer Use Recovery. Record the tool response, last confirmed state, and available timestamps, distinguishing input invocation, tool response, and observation. If input may have been sent, capture a fresh screenshot of the target and relevant dialogs first. If capture fails or is inconclusive, use existing read recovery and available UIA or visible evidence within the applicable deadline. Video can correlate timing and observations. Apply the original evidence requirements to the Claim.

Determine input delivery and the product result separately. When the input took effect, continue from the confirmed state and preserve any unexpected result before further input. If required visual evidence is missing, record the evidence gap and apply the original Claim rules. When the outcome stays unknown, reserve the potentially used action allowance and pause dependent steps. Continue independent steps within this reproduction only when their prerequisites and shared application state are verified. Replay requires Computer Use Recovery, fresh targeting, existing authorization, remaining action allowance, and time. Release an uncertain action reservation only when evidence confirms the input was not delivered. An already started reproduction still counts toward the lifecycle limit. Every product input during capture requires the existing pre-input health check.

Keep the same healthy recorder during bounded observation. Reserve time for the existing result hold and shutdown initiation. If no safe check or step remains, record the blocker and begin existing finalization. Coordinate any required normal-stop permit early. At the applicable deadline or user stop, stop product inputs immediately and initiate the existing shutdown procedure. Record any shortened hold and evidence gap. Follow the existing crash, hang, and recorder failure rules. If STOP is rejected, report the recorder as unreconciled and coordinate cleanup of the exact owned recorder. Distinguish a stop request, process exit, and completed validation. Release shared resources only when the existing lifecycle cleanup conditions are met.

## Crash and hang classification

Keep product incidents separate from recorder failure, Computer Use transport/UIA failure and agent-worker stall. Missing UIA or one timed-out tool call alone proves none of these product outcomes.

- `suspected_crash`: unexpected disappearance of the verified target or a crash dialog. `confirmed_crash`: correlate fresh process identity/exit with a visible crash dialog, matching Windows Application Error/WER event, or product crash report. A normal exit, launcher transition or deliberate cleanup is excluded. If correlation is unavailable retain suspected status.
- `suspected_hang`: after an ordinary action, 60 seconds with no visible progress and a verified target window showing Not Responding or an independently observable failed response to one harmless, applicable UI action. Start time is the actual observed loss of response, not a guessed earlier trigger. Capture observations at onset, +30 and +60 seconds using short waits; avoid repeated clicks. If capture itself is unavailable, classify observation/infrastructure failure rather than hang.
- `confirmed_hang`: continued lack of progress and response at +120 seconds, backed by fresh target-window/process observations. Visible rendering/export/AI progress or a known operation still within its declared budget is not hang. For long operations use the Test Case's completion budget before starting the 120-second unresponsive observation window; absent a budget, retain suspected status until human review. A declared timeout without unresponsive evidence is `operation_timeout`, not confirmed hang. Recovery before the threshold is `transient_unresponsive`, with actual duration. These are operational defaults, not new normative product requirements.

## Evidence before recovery

Preserve the triggering step and last confirmed step, target executable/build/PID/start time, timestamped response/progress checks, screenshot/UIA (or actual unavailable reason), dialogs and visible messages, primary segment hashes/time ranges and recorder health when available (otherwise an explicit no-video limitation), pending protected-action outcomes and unsaved-project ownership. Use a bounded target/time-correlated read-only Windows Application Error/WER event query and known product log/crash-report locations; do not export unrelated event history or scan arbitrary user directories. Copy existing relevant reports/dumps unchanged with source path, byte size and hash. Record unavailable diagnostics explicitly. Creating a live process dump can suspend the target and expose memory; do it only under explicit diagnostic authorization with a supported tool, before termination, and record its impact. No invented dumps or retroactive step telemetry.

Incident sidecars use `schema_version: spec_agent_incident/v1`, `id`, `classification`, `test_case`, `journey`, `build`, `target_identity`, `started_at`, `observations`, `steps`, `recording_refs`, `diagnostics`, `reproduction`, `recovery`, and `limitations`. Observations/steps include real UTC and monotonic times; recording refs include relative path, SHA-256 and offsets; diagnostic entries state collected/unavailable and reason. Do not add incident statuses or arbitrary video fields to `windows_desktop_evidence/v2`; reference the sidecar in existing free-text notes. Screenshots supporting existing Claims still use the normal schema. Preserve partial outputs and mark unreachable checkpoints blocked/inconclusive; a controller never converts crash/hang into a Claim verdict automatically.

## Bounded recovery

After original evidence/diagnostics are safe, finalize any active recording before dismissing crash dialogs or closing the product. Apply existing run-owned lifecycle cleanup: one graceful close, fresh prompt inspection, Don't Save only for the identified disposable project, close Launcher, at most one fresh-state retry per surface. Force termination requires existing explicit force-cleanup authorization and freshly verified exact process identity; recording authorization does not grant it. Preserve pre-existing/unknown projects. If diagnostics or closure cannot be safely completed, report the blocker rather than destroy state.

Allow one application relaunch into a verified clean disposable state for the single reproduction attempt. Do not resume an interrupted decisive step blindly, replay a protected action with unknown outcome, or rerun the entire case automatically. Reconcile action budgets first. Original blocked checkpoints stay in the original run; any resumed collection uses normal authorized supplement/replacement rules and a new attempt. If recovery or reproduction crashes/hangs again, preserve it and end that case; continue other suite cases only after target and recorder cleanup is verified. Report cleanup failures separately and block dependent cases while isolation is unavailable. Never mark a case passed merely because restart succeeds.

## Compatibility and output gate

Existing Test Case and Evidence v2 schemas and fixtures are unchanged; old runs remain reviewable without fabricated recordings. The policy applies to new collection only. Before terminal reporting, verify incident classification evidence, reproduction disposition, time accounting and recovery outcome. Only for recorders actually started, also verify termination, referenced files/hashes/probes and available step-to-video mapping. No-video mode requires an explicit limitation, not fabricated recording sidecars. Include relative manifest/incident paths and capture limitations in terminal `blocked_notes`, `inconclusive_notes` or error summary using existing fields; the controller forwards paths without interpreting product outcomes.
