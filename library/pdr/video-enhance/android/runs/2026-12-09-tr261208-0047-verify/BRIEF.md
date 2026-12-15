# Segment brief — TR261208-0047 verify (read this first in every segment)

You run one segment of a bug-verify journey on a real Android phone for the repo at
`/Users/ethanhsu/Desktop/pdr-spec-casebook`. Read `AGENTS.md` (team rules), `preferences/runs.md`,
`node scripts/profile.ts pdr --platform android` (PowerDirector rules), then
`.claude/skills/spec-agent-v2/references/run-android.md` (how `scripts/device-android.ts` drives the phone), then in
this run folder: `verify-plan.md` (the journey and what each bug needs — your segment's rows), `bugs.md` (each bug's
header and comments; `python3 .claude/skills/ebug-tr-filer/scripts/ecl_query.py bug <code>` prints the full
description with Repro / Expect Result — read it for each of your bugs), `rd-notes.txt` (RD's newest fix note and
comments per bug), and `.claude/skills/qa-report/references/verify.md` (RD's notes first; side effects of a fix).
Knowledge: `node scripts/knowledge.ts pdr/<feature> android --for verify` for your segment's feature.

- Run folder (RUN): `library/pdr/video-enhance/android/runs/2026-12-09-tr261208-0047-verify`
- Phone: **Samsung SM-A5360 (Galaxy A53), serial R5CTB22S05Y**, Android 15, 1080 × 2400, 450 dpi (384 dp wide).
  Another phone (SM-A5560, R5CXA1FBTFJ) is on USB too: **never touch it**; every raw adb command uses
  `adb -s R5CTB22S05Y`. Since Segment B the app is the **official release APK** (the re-signed debuggable one blocked
  sign-in and purchases, I-105): no view dump; measure dp = px × 160 / 450 from page-source bounds.
- Driver state per segment: `node scripts/device-android.ts RUN/<segment> start R5CTB22S05Y` (segment folder `RUN/A`,
  `RUN/B` or `RUN/C`), `restart` at the segment start, `logcat start`, `els`, `texts`, `tap`, `lbl`, `id`, `drag`,
  `shot NAME`, `back`, `launch`; `pull-logs <segment>` at the end. Helper scripts go in `RUN/tools/` with a header
  comment. Look at screenshots yourself (Read the png) before judging anything visual.
- App: PowerDirector `com.cyberlink.powerdirector.DRA140225_01`, build **17.0.0.2612081** (the TR's build; official APK installed fresh after an uninstall the user approved on 2026-12-09, so the first
  launch shows consent and permissions: pass them yourself, allow everything;
  check `device-android.ts RUN/<seg> build` reads 2612081). Server: read the Launcher bar (yellow = Stage) and write
  it in your result. Account: read it with its tier from the Launcher ☰ menu at the start and write it in your result
  (`Account: <e-mail> (Premium|Pro|Free)`); signed out → the phone's Google account button, never a password. If a
  bug needs Pro and Mine shows Free, buy the Pro test subscription from the app's own subscription page on a Google
  Play **test** sheet (profile rule); a real payment method or a password prompt stops for the user.
- **RD's note first:** for every bug, read its block in `rd-notes.txt`, keep the root cause in mind and test whether
  that cause is gone on every branch the Solution names, then walk the impact field (`Function:`) for side effects.
  A filed repro you cannot reach is not Hold while another way into the same code path exists: try it first.
- Evidence: screenshots `RUN/screenshots/17.0.0.2612081_<BugCode>_NN_<what>.png` (`mkdir -p` it; copy from your
  driver's shot folder); log excerpts `RUN/17.0.0.2612081_<BugCode>_log.txt` (no tokens, keys or e-mails except the
  test account). 2–4 decisive images per bug. Each file under 5 MB.
- Verdicts per bug: **FIXED** (does what the bug's Expect Result / RD's Solution says on every path the bug names),
  **NOT FIXED** (any original symptom still happens; say what you saw vs. expected), **HOLD** (a path not checked or a
  state not reachable after every way was tried; say what you tried). A new problem seen on the way never fails the
  bug: list it under "Other observations" with evidence. For each FIXED bug, look at what the fix changed on screen
  (legibility, clipping, overlap, layout, Design value) and the impact area; write `Side effects: none seen (places
  checked: …)` or the finding.
- Rules: spend credits a bug needs (no separate go-ahead); test purchases only on a Google Play test sheet; never type
  a password; allow every permission the app asks; never post or send anything to other people; restore every setting
  you change (Wi-Fi, language, orientation, appearance, notifications, debug switches) before you finish; never
  uninstall or `pm clear` the app; never comment on eBugs or touch ECL; park any new fact no spec states with
  `node scripts/knowledge.ts pdr/<feature> inbox add "<text>" --from "<who, where>"`.
- Write your section into `RUN/result-<segment>.md`: heading `## Segment <X> — Samsung SM-A5360`, then Build / Server
  / Account lines, then per bug a short block: Verdict, Steps (one line), What happened, Evidence files,
  `RD note: <root cause> → <solution>`, Side effects. End with `CHECKPOINT <segment> done <time>` and append that line
  to `RUN/<segment>/run-state.md`. Your final reply: a compact table BugCode | Verdict | one-line reason, then anything
  not restored or worth knowing (e.g. an I2V / T2V result left in Recent for segment C).
