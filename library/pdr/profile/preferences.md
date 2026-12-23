# PowerDirector: standing rules

The PowerDirector team's own preferences, moved out of `AGENTS.md` on 2026-12-01 so the shared rules stay
product-neutral. Read before any work on a PowerDirector feature (`node scripts/profile.ts pdr`). Add new
PowerDirector-only preferences here, dated, in one or two lines; a rule for one skill goes in `<skill>.md` beside
this file.

- **No right-to-left layout (user, 2026-12-01).** RTL is not supported: in Arabic, Persian and Hebrew every screen
  keeps the English left-to-right layout (only the text in a label runs right to left), MUI rows expect that, and an
  unmirrored layout is never a fail, doubt, question or eBug (`mui.md` §2, KP-151).
- **Pink fault switches, AI Mini Drama (2026-10-20).** 「Fail turn」 fails an LLM chat turn (outline, cast confirm,
  storyboard offer); 「Inject failure status」 only applies to a video beat once filming starts. An injected failure
  logs `AppTweaks injected <Tool> failure #N`; `status=tool_error` alone is the server's own failure. Re-check any bug
  found with injection on with every fault switch Off (or the correct one), and name the switch in the Repro steps
  (RD rejected DRI261896P0043 for using the wrong switch).
- **Spec agent v1 cases as an input, Video Enhance (user, 2026-11-10, REQ-008).** For `pdr/video-enhance` the spec agent v1's
  colleague-checked cases are a source: the table covers all of them; their rules win only where today's board is
  silent (ECL pricing, Android tier). Their main PDF is a 2026-10-07 export of the old 26.09_v2 state, so a case that
  today's board contradicts is dropped, never filed (user, 2026-11-11, REQ-011: the 2K+ block, DRA262611P0072). Other
  features keep REQ-037 unless the user says otherwise.
- **Video Enhance Design source (user, 2026-11-11, REQ-010).** The only Design spec for `pdr/video-enhance` is page
  2974:19965, section 「AI Video Enhance_26.09_v2」 (`figma-frames.json` `design_only`); every Design link and Expect in
  its eBugs comes from there (`ebugs.md` step 1).
- **Toolbar sheet per platform (user, 2026-11-27).** The toolbar sheet marks iOS-only and Android-only places and
  behaviours (「4/E IOS」, 「(iOS)」, 「Android沒有」, 「only Android」); a table reads it for its own platform only
  (`entry-points.ts … --platform`) and never checks, questions or files the other platform's items (KP-107,
  `analysis.md` pass 12; DRA262611P0341 reported the iOS-only 「AI Remove」 missing on Android).
- **Android view data from inside the app (user, 2026-11-04, REQ-085).** `scripts/android-viewdump.ts` re-signs the
  installed PowerDirector debuggable (rdqe-spec-contract-agent's viewdump, copied with the user's approval) and dumps
  exact text colour, size, weight, lines and drawables; the first install replaces the app with an uninstall (data
  cleared) only with `--yes-uninstall` (covered by standing QA app reset approval). With that build, Android design captures save the view data and
  the check reads it before OCR and pixels (REQ-086; `figma/references/conformance.md` §3).
- **Android text against the Android font (user, 2026-11-06).** Figma is drawn for iOS (SF Pro); on Android the design
  check holds weights to the PDRM guideline's Roboto equivalents (Semibold 600 → Medium 500), KP-066
  (`library/pdr/knowledge/design-guideline.md`). Padding is measured from the letters' pixels, so a chip narrower only
  because Roboto is narrower is fine, and a chip whose padding differs is a `padding` item, never the next chip's
  position (`figma/references/conformance.md` §3).
- **QA app resets (user, 2026-12-15).** The user lifted the 2026-10-29 QA iPhone restriction. All QA workflows
  may clear PowerDirector data and uninstall or reinstall it. On iOS first confirm TestFlight offers the target
  with `app-setup.ts <run dir> reinstall <version> <build> --check-only`, then set `SPEC_AGENT_V2_ALLOW_REINSTALL=1`
  for the reinstall or fresh command. Keep WDA installed.
- **Chat waits go to the bottom (user, 2026-11-06, REQ-107).** The AI Mini Drama chat pins the sent message to the
  top (R-250), so a wait or check for a new card taps ↓ first (`waitfor … --bottom`, `expect … --bottom`, `bottom`),
  except in the rows that test the scrolling itself (`run-android.md`).
- **iOS: no sign-in, sandbox credits as needed (user, 2026-12-16).** iOS runs and verifies need no signed-in account;
  the agent buys sandbox credits (`topup --need auto --confirm`, 「You will not be charged」 only) before a run starts and
  whenever rows need them, no go-ahead (`profile/spec-agent-v2.md` › *Runs on the iPhone*).
- **Test purchases in the app (user, 2026-11-19).** The agent may always buy the Pro test subscription and credit
  packs in PowerDirector on the test account, with no separate go-ahead, as long as the Google Play sheet shows a test
  purchase (license tester, 「Test card, always approves」); a sheet showing a real payment method stops for the user
  (`fixtures.md`). Never types a password. Claude Code's auto mode allows it through `autoMode.allow` in
  `.claude/settings.json` (the safety check refused the tap without it). **2026-12-07 (user):** this holds on every QA
  phone (Sony, Samsung A53 and A55) with a test build: buy credit packs whenever rows need them, no go-ahead.
  **2026-12-08 (user):** the same for Pro: when the test account's Pro test subscription has lapsed (Mine shows Free)
  and the rows run on Pro, the run buys it again itself before those rows, on the same test sheet. Restoring Pro is
  never a task for QA or the user: no run plan, Dashboard To do step or blocked case asks for it
  (`profile/spec-agent-v2.md` › *Android tier*).
- **MUI languages (user, 2026-11-24).** every feature is tested in the 26 languages of `library/pdr/product.json` › `mui` (tags ENU…UKR); there is no translation sheet, so the run judges each translation, files the doubts it has a better wording for (2026-11-30, above) and lists the rest on the eBug review page for the user to file or accept.
