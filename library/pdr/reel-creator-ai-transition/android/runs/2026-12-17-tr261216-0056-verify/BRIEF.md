# Segment brief — TR261216-0056 verify (A then B, one agent)

You verify six existing eBugs on a real Android phone for the repo at `/Users/ethanhsu/Desktop/pdr-spec-casebook` (run every
command from there). RUN = `library/pdr/reel-creator-ai-transition/android/runs/2026-12-17-tr261216-0056-verify`.
Read first: `RUN/verify-plan.md` (what each bug needs), `RUN/rd-notes.json`, `RUN/apk-strings.md` (strings of this build),
`.claude/skills/qa-report/references/verify.md`, `.claude/skills/spec-agent-v2/references/run-android.md` (the phone driver), and
`node scripts/knowledge.ts pdr/reel-creator-ai-transition android --for verify` (grep it; it is long). The filed repro steps are in
`library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-10-mui/*drafts*.md` (entries ISS-RCAT-14, 17, 24, 33, 34) and
`library/pdr/video-enhance/android/ebugs/2026-11-10-r1/*drafts*.md` (ISS-VEA-06).

- **Phone: SM-A5360, serial R5CTB22S05Y only.** A second phone (R5CXA1FBTFJ) is on USB: never touch it. Every raw adb uses `-s R5CTB22S05Y`.
- Build 17.0.0 (2612161) is installed by the orchestrator; check `device-android.ts RUN/A build` first and stop if it differs.
- Driver: `node scripts/device-android.ts RUN/A start R5CTB22S05Y` (then `RUN/B` for the languages), `logcat start`, `els`, `texts`, `tap`,
  `lbl`, `id`, `back`, `shot`, `look`, `launch --lang <code>`, `locale reset`. Never start `appium` by hand. Media volume to 0 first:
  `adb -s R5CTB22S05Y shell cmd media_session volume --stream 3 --set 0`.
- Write down at the start: server (yellow Launcher bar = Stage), account e-mail and tier from the ☰ menu / Mine (read now, never from an old run).
- P0076 clips: `/private/tmp/claude-501/s/635302339468/scratchpad/clips/*.mp4`; push to `/sdcard/Movies/p0076/` and rescan
  (`adb shell content call` or `am broadcast MEDIA_SCANNER_SCAN_FILE`), remove them and rescan at the end. Same clip length is
  checked against ffprobe (all exactly whole seconds). Screenshot panel with length and price for every clip.
- Recipes `library/pdr/reel-creator-ai-transition/android/recipes/mui-walk-1.steps` / `-2.steps` hold the route and ids, but their
  positions are the A55's and their last Generate tap assumes a balance under 54: on this phone **do not tap the reel's Generate**.
- If Recent Task has no failed Reel Creator task: look for another feature's card that opens the same 「Try different content」 dialog
  (RD's string is shared: error_dialog_title_try_different_content, btn_view_details); else say so, do not guess.
- **Verdict per bug:** FIXED / NOT FIXED / HOLD / NEEDS DECISION (P0164, P0165 if only the template names stay in title case). Judge only what you
  saw on 2612161, on every string and path the bug names. Open every screenshot you rely on with `look`. A new problem never fails
  the bug: list it under Other observations with its evidence. For each FIXED bug check the side effects: clipping, wrapping, overlap, legibility.
- Evidence: `RUN/screenshots/17.0.0.2612161_<BugCode>_NN_<what>.png`, 2–4 decisive images per bug (P0076 one per clip is fine), each under
  5 MB; log excerpts `RUN/17.0.0.2612161_<BugCode>_log.txt` without tokens or keys (P0076: the price / create-session / charge lines).
- Rules: never type a password; test purchases only on a Google Play test sheet; never uninstall or `pm clear`; never touch ECL; post or
  send nothing (do not submit Send Feedback); restore language (English), files and settings at the end; stop the log capture with
  `pull-logs A` / `pull-logs B --end` and every background command. Park new facts:
  `node scripts/knowledge.ts pdr/<feature> inbox add "<text>" --from "<who, where>"`.
- Write `RUN/result-A.md` and `RUN/result-B.md`: Build / Server / Account lines, then per bug: Verdict, Steps (one line), What happened
  (exact strings and numbers), Evidence files, RD note, Side effects; then Other observations and what was restored.
- Final reply (max 25 lines): table BugCode | Verdict | exact reason, account and tier, other observations, anything not restored.
