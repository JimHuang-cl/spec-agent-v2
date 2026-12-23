# Ideas to investigate (not implemented)

## Run segments on several phones at once (user, 2026-10-20)

Idea: with more than one iPhone connected, send different segments to different phones so they run at the same time
and the wall time drops. Status: **investigate only — do not implement yet** (user, 2026-10-20).

What we know so far:
- **Device side looks feasible.** Appium can hold one session per phone; each needs its own WebDriverAgent port
  (`appium:wdaLocalPort` 8100, 8101 …, `appium:mjpegServerPort`), so `device.ts start` would take those per UDID.
  Each phone would get its own run folder (`.session`, results.csv, activity.log), which also avoids two writers on
  one results.csv. `plan-page.ts` already merges the latest result per case across run folders.
- **Shared account is the main conflict.** Credits and the ledger are per account (already noisy from other devices,
  O-2/O-10/O-20/O-25), and so is the daily chat quota. Segments that read balances, ledgers, quotas or tiers must stay
  on one phone; History is local (a fresh install empties it), and Pink toggles are per device.
- **Server load.** Parallel generations (storyboard, video) may hit server limits or change timings, which matters
  for the wait-rule cases.
- **Claude side.** Each phone needs its own segment worker running at the same time. Total tokens stay the same, but
  the usage window drains about twice as fast; one usage-limit stop halts both phones.
- **Bigger win first.** P1 had 7 h 52 m test time in 21 h 53 m wall time; most of the loss was idle (overnight Appium
  session expiry, handoff stalls), not phone time. Measure the next round's idle time with the new one-chat
  orchestration before deciding.

Questions to answer before building:
1. Which segments are independent of account state (candidates to split), and which must share one phone?
2. Do two phones on the same account interfere in the app (History sync, chat quota, credit pill)?
3. Does the Developer Server tolerate two concurrent video generations from one account?
4. Is a second test account available, so each phone has its own credits and quota?

## Button and arrow coverage from Figma (REQ-038, spike 2026-10-28)

Goal: prove every Figma button that should be pressed was pressed and every flow arrow walked (counts + an HTML map).
Spike on the AI Mini Drama Design file (`dZk5HLzZTdcZwWwvN9aZfZ`, page UI_26.10GM, section 10.GM), read-only through
Figma MCP `use_figma`. Status: **built 2026-10-28** (skill: Reading the spec step 10, coverage pass 11, tap log;
AGENTS.md). Open: the PM Figma file (`44RyrcOcWi2MvhGci9bO5F`, section 2016:2) is not inventoried yet — the Figma MCP
limit of the View seat stopped it; its main board 2419:20605 holds 6,119 instances and may need splitting.

Arrows:
- Flow arrows are `VECTOR` nodes named `<layer> --> <frame>` (a flow plugin), arrowhead = the vertex with
  `strokeCap: ARROW_LINES`. There are no `CONNECTOR` nodes and no prototype `reactions`.
- The layer names are stale copies (`Action Button_M --> …` starts on `chips`), so use geometry: tail vertex
  (degree 1, no arrowhead) and head vertex in absolute coordinates, hit-tested against the phone screens
  (frames 300–450 × 600–1000) and the smallest instance under the tail. 237 screens; most arrows resolve to
  source control + from-screen + to-screen. Arrows whose tail is not on a control are automatic transitions.
- 88 named arrows, the same count as `arrows.json` but not the same set. Missing from `arrows.json` and from
  `requirements.md`: `4299:168955` (scene error card 「Edit」 → description editor), `4299:132149` (error card ⓘ →
  popover), `4299:168964` (edited scene → regenerated scene); `2811:105837` is a duplicate stacked on `2811:97718`.
  `arrows.json` instead lists two annotation pointers (`2811:90468`, `2820:113559`, both 「Vector 2758」).
- 9 more arrowheads named 「flow line」 in 「1016_Chat navigation」 (`4877:33073`–`4877:33089`) point at smaller
  cards, not phone screens; they are covered as one frame (R-261 – R-264), not arrow by arrow.

Buttons:
- Buttons are component instances with usable names (`round/ic_*`, `Button/*`, `btn_*`, `Action Button_M`, `chips`,
  `library_select`, `scene` …); labels come from the first visible text inside.
- Outermost tappable-looking instances (status bar, keyboard, backgrounds skipped): 3,508 across 237 screens.
  Deduplicated: 862 by board + name + label + position, 386 by board + name + label, 187 file-wide by name + label.
  List items (template cards, thumbnails, scenes) inflate the counts and should count once per list.
- So a feature's button inventory is a few hundred entries, each traced like an annotation block
  (`R-…` / `n/a: <why>`); the agent's first pass needs review.

Next steps if built: `figma-inventory` read (agent, Figma MCP) → `screens.json` / `controls.json` / rebuilt
`arrows.json` with from/to screen and source control; trace files + `check.ts`; `device.ts` tap log with the element
hit; coverage page.

## Hub hosting and live sync plan (2026-12-17)

**Recommendation.** Add `node scripts/pages.ts --with-hub` for the designated host. Have each working computer send changes after **5 distinct case verdicts or 2 minutes from the first unsent change**, whichever comes first. Send result text ahead of large evidence files. Give every published case, screen and eBug a way to open its supporting evidence.

### What the hub holds today

The working checkout already has a hub-only launcher. It starts the copy of `pages.ts --hub` inside the dedicated hub folder. Directly starting `pages.ts --hub` uses the script's own checkout. Workers send a feature with rsync over SSH at wrap-up. The hub's five-minute Git fast-forward updates its code. [Hub launcher](scripts/hub.ts) · [Sync implementation](scripts/lib/hub.ts) · [Pages startup](scripts/pages.ts) · [Run wrap-up](.claude/skills/spec-agent-v2/references/run.md)

On December 17 the configured Mac had **73 run folders with a results.csv** on the hub. The working checkout contained those 73 plus 11 more. Port 4386 had no listener. The legacy `~/.casebook/settings.json` still marked the Mac as the hub, but the active `~/.spec-agent-v2/` folder had no settings file. The hub clone at `8c57c465` also predates hub mode in the working checkout at `cfc19fc4`. These observations come from the files and local listener state. [State folder selection](scripts/lib/legacy-names.ts)

### Starting the pages

- On a marked host, `pages.ts --with-hub` starts or reuses the shared, read-only hub at its configured address and the working checkout's editable pages on a separate port. Print both labeled URLs. Reserve the advertised hub port first. If another service owns it, identify the conflict and preserve the running service.
- Keep plain `pages.ts` for local work and `hub.ts serve` for hub-only hosting. Route the existing `pages.ts --hub` through the same hub-only startup from either checkout. Verify each reused server's mode and root. Provide the hub address to an ordinary worker that requests co-hosting.
- At opt-in, recognize a saved legacy hub setting when the active setting is absent and preserve its passcode locally. Check that the dedicated clone supports hub mode. Apply the existing fast-forward procedure to that clone when needed. Only a locally enabled host serves the dedicated clone. Apply the hub's read-only rule to Dashboard actions as well as table edits, including local viewers. In hub mode, Progress should read the sender's timing and usage ledgers directly. Today its renderer also consults sessions on the serving computer. [Progress reader](scripts/plan-page.ts)

### When a worker sends

| Trigger | Action |
| --- | --- |
| Run starts or resumes | Announce the run ID, source computer, product, feature, platform, build/TR, table version and planned case IDs. |
| 5 distinct cases recorded or revised, or 120 seconds since the first pending change | Send changed results, activity and ready log excerpts. A correction to one case counts once per batch. A long case can publish activity before its verdict. An idle run with no changes sends nothing. |
| New failure or blocker, segment checkpoint, pause/stop, or finish | Queue the current status immediately. Prioritize the evidence cited by the failure or blocker. At wrap-up, reconcile the final report, counts and evidence references. |
| Table saved, design finding settled, eBug reviewed or filed, or a Dashboard source updated | Queue that change independently, including after a run closes. Combine events from the same save. |

The 112-case Reel Creator Opus R4 run illustrates the trade-off. Replaying its recorded verdict timestamps with a final flush gave a longest wait of **109 minutes** with five cases alone. Five cases or two minutes scheduled **63 batches**, versus **77** with a one-minute timer. These are scheduling estimates before network time. Keep both thresholds configurable. [Run results](library/pdr/reel-creator-opus/android/runs/2026-12-15-r4-full/results.csv)

### What to send

| Hub view | Sync policy |
| --- | --- |
| Cases, Progress and Results | Send approved cases, active draft and phase plan, manifest, requirements, translations/MUI, question answers and blocked reasons. During a run send `results.csv`, `run-state.md`, activity, observations, per-run timing and usage counts, and reviewed per-case log excerpts. On finish include the report, wrap-up and finalized diagnostic logs with secrets removed. Make referenced logs and clips openable from Results. |
| Results images | Transfer the original of every screenshot cited by a result once, including passing evidence. Prioritize failures, blockers and eBug attachments. Generate the existing 480 px JPEG thumbnails on the hub for lists. A case can show **evidence pending** until the original arrives. If an older source has already pruned it, show **original unavailable**. |
| Design and Coverage | Send the Figma crop or full board with its crop coordinates, the app capture and any scroll parts, the design plan, comparison, findings and reviewer decisions. Use full-quality images for comparison and zoom. Use the existing 750 px WebP as a labeled fallback if the app original is gone. Coverage needs the full boards, inventory, control traces, tap records and linked proof images. Resolve shared design files even when another feature owns them. |
| eBugs and verification | Send reviewable ticket text, severity, steps, expected and actual results, case/screen links, decisions, dedupe dispositions, `filed_bugcodes.json`, eCL URLs, status and its read time. Link the reviewed screenshots, clips and log excerpts by relative path. Distinguish draft, duplicate and filed entries. Include linked TR/QR verdicts and evidence. Render a read-only detail view from those files. |
| Dashboard, AT and Rules and knowledge | Include product releases and feature mappings, owners, To do summaries, Skip/Regression marks, AT conversion/checklists and result readings, knowledge and the shared usage calibration. A feature-scoped push misses product- and library-level files. For state outside the repo, export only shared fields for To do comments and step marks, crash readings, weekly known-bug snapshots, released-version quality, eBug/TR status and AT readings. Keep the source and observation time for each reading. |

In the same R4 run, `results.csv` was **161 kB** and its **347 cited images totaled 288 MB**. Let a small status update pass a large transfer. Full-resolution evidence keeps zoom, text and design overlays usable. Transfer each distinct asset once and generate previews and HTML from it on the hub. Keep credentials, personal settings, agent transcripts, device sessions, build files, temporary captures and duplicate upload staging on the producer. Apply the same file selection to initial seeding, manual pushes and live sync. [Results reader](scripts/results-page.ts) · [Thumbnails](scripts/lib/thumbs.ts) · [Design reader](scripts/design-page.ts) · [Coverage reader](scripts/coverage-page.ts) · [Dashboard summary and comments](scripts/lib/summary.ts)

### Delivery and verification

1. **Ship the launcher and inventory first.** Extend the existing dry run to list paths and bytes by category, shared dependencies and missing originals. Use it to reconcile the 11 missing runs and revisions to runs already on the hub.
2. **Add a durable sender on each working computer.** Connect existing run and save events to one queue per checkout. Its timer runs independently of the browser and the next case command. Transfer only changed paths. Snapshot a CSV or JSON file after its writer finishes and send only complete lines of an active log. Keep pending work across restarts, retry transient failures with bounded backoff and report an SSH setup failure once. Reconcile at wrap-up to catch files written by other tools. Protect queued originals through local media cleanup until the receiver confirms them.
3. **Publish consistent revisions.** Keep rsync over SSH and the existing local transfer on the host. Stage files, validate sizes and hashes, then publish the run manifest. The hub reads a complete metadata revision and exposes attachments as each verified file arrives. Key runs by producer and run ID, including product and platform. Merge To do comments by ID and step marks by summary revision. Use one authoritative source per external feed and flag conflicting edits to shared files. Acknowledge verified revisions, preserve earlier evidence and reuse identical assets. Refresh open pages when imported product, AT or shared-design data changes.
4. **Pilot one recorded run and two workers.** Check count and timer triggers, a long case, idle time, offline recovery, a corrected verdict, concurrent senders and a wrap-up during a media transfer. Compare Dashboard counts with the source, open a log and a full result image, inspect design zoom and Coverage tap proof, and follow a case to its eBug. Show last successful sync per source/run, evidence pending and the last error. Measure time to visible results and transferred bytes before expanding the rollout.
