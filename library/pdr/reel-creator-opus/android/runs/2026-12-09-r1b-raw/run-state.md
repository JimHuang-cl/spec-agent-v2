# Run state — TR Test: R1-b re-run with raw commands only, against R1's own R1-b (REQ-013)

Table: library/pdr/reel-creator-opus/android/cases.csv
Started: 2026-12-09T07:43:32.410Z

## Environment
(build, server, device, tier, credit balance, Pink toggles, Log stage timings, Write Log)

## Checkpoints

### 2026-12-09T08:29:28Z · all recorded
{"Pass":16,"Fail":4,"Blocked":1}

R1-b done with raw commands only, in the main chat (21 cases, 15:48–16:27 Taipei: 16 Pass, 4 Fail, 1 Blocked, TC-040 run first since media access was denied and not yet asked). Fails: TC-024 (defect: no panel/counter/Next at 0 picks, album dropdown instead of Recents / My Cloud, gettyimages | iStock on Video and Photo tabs), TC-025 (question: 10-file minimum, picks numbered 1 not 01), TC-029 (question: same minimum; one kind accepted at 10), TC-042 (defect: no My Cloud). TC-039 Blocked test-data: all 20 photos & videos templates 40 / 05:00. {N} = 40, {M} = 05:00. Fixtures: three M clips remade 290 / 300 / 301 s and rc-photo-15…42 remade with ffmpeg, pushed, MediaStore rescanned. Build 17.0.0 (2612041), Stage (yellow bar), account PDRA Free (signed in again at setup, O-1), credits 0, nothing charged, nothing generated. Media permissions now granted (all four). App language per-app en-US. Session 30b1b93a, waitForIdleTimeout 0. Logs: logs/R1-b-20261209-162754 sliced by hand (0 failure lines, 16 toasts, no credit authorised). Observations O-1–O-4; knowledge parked I-103. Phone on the PowerDirector Launcher, nothing half-done. Live logcat stopped (no next segment).
