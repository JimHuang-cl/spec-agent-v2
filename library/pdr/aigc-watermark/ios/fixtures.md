# AIGC Watermark (iOS) — what the phone and the computer need before a run

What a run needs on the phone, the account and the computer, because none of it can be committed. Check it before the
first segment; a new row that needs something new adds it here in the same draft.

## Phone, app and account
- Phone: QADM_iPhone_17_Air, iOS 26.2.1 (UDID 00008150-00081D403A38401C), connected on USB on 2026-12-07 (it replaced
  the iPhone 16 Plus QADM_DST2411010 named on 2026-11-17). Auto-Lock Never. **Never uninstall PowerDirector** (AGENTS.md): the fresh-install default row
  (TC-008) is Blocked as test-data.
- Build: 16.8.6 (190051), TR261208-0048, installed 2026-12-09 from TestFlight over 16.9.0 (189947) with
  `app-setup.ts <run dir> install 16.8.6 190051` (no uninstall). It ships the AI badge, the 「Remove AIGC Watermark」
  switch and the C2PA signing (the TR's RD note; REQ-027), so the tier and switch fixtures below are needed.
  (The metadata-only scope of REQ-024 was written for a 17.0.0 build that has not arrived.)
- Device commands on this computer (2026-12-18, R3): `export APPIUM_URL=http://127.0.0.1:4724
  SPEC_AGENT_V2_WDA_BUNDLE=com.ethanhsu7J4.WebDriverAgentRunner
  SPEC_AGENT_V2_WDA_DERIVED=~/Library/Developer/Xcode/DerivedData/WebDriverAgent-spec-agent-v2-ethan`. Appium runs on
  port 4724 (shared, never stop it). WDA is `com.ethanhsu7J4.WebDriverAgentRunner`, team 7J45438A72, built into that
  DerivedData folder (re-signed 2026-12-18; profile expires 2026-12-25). The qawork200 certificates (team LR55RBG94F,
  `com.qawork200.WebDriverAgentRunner`) are revoked: do not use them.
- Tier: Launcher › Pink › ☰ › [0] IAP › status (Free / Pro / Pro+, KP-004); restore it after the tier rows. Never buy,
  never type a password.
- Credits: about 150 generations for a full run (one per feature and per model the C2PA rows name, plus one
  main action per entry Section). Read the balance at each segment start.

## Media
| Media | Used by | Notes |
| --- | --- | --- |
| A portrait photo (a person, 1080 × 1920 or larger) | Image to Video, Character Motion Swap, Talking Avatar, AI Anime | Photos |
| A 5–10 s non-AI video clip | timeline rows, the 「非 AI 素材 first」 row | Photos |
| A short video with an object to remove | Video Object Removal | Photos |

## Apps on the phone
- Instagram installed and signed in (share rows). **Never post**: stop in the composer.
  **Missing on 2026-12-10:** Instagram is not signed in on the QA iPhone; the R2 share rows were Blocked. The user
  signs it in before the next run (the agent never types a password).
- Export AIGC dialog: 「Don't show again」 was ticked on 2026-12-10 (TC-127, one-way); rows needing that dialog stay
  Blocked until the app's data is reset in an allowed way.

## Computer
- ffmpeg / ffprobe (installed: /opt/homebrew/bin) to grab frames at 0.0 / 1.9 / 2.1 s and read resolutions.
- c2patool 0.29.0 (installed 2026-11-17, /opt/homebrew/bin) reads the C2PA metadata (Content Credentials) of each
  saved file: `c2patool <file>` prints the manifest and its signer, or says none is found.
- Saved files come off the phone through Image Capture (or Photos import) at full resolution, never a screenshot;
  keep them in the run folder's `files/` (local only, never committed).
- Draft 20261125-190000: keep the files TC-064, TC-065 and TC-070 exported in `files/`: TC-154 reads their Content
  Credentials. TC-082 and TC-155 need an Image to Video result that was never saved with the switch Off (a new
  generation, or a result saved only with the switch On).
