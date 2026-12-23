# TR261211-0045 verify — 16.9.0 (190090), iOS — 2026-12-14

Phone: QADM_iPhone_17_Air (iOS 26.2.1). Build installed from TestFlight over 16.8.6 (190051), no uninstall; read back
16.9.0 (190090). Developer Server. Account: Not signed in (Free); tier Pro+ by Pink (log: "User subscribe status: Pro+").
Tester: Ethan Hsu, phone driven by Claude Opus 5.5.

Scope (Creator ETHAN_HSU): DRI261897P0024. Out of scope: DRI261895P0019, DRI261896P0034 (JAMIE_YEH), DRI261897P0032 (BALLY_HSU).

## Verdicts

| Bug | Verdict | Why |
|---|---|---|
| DRI261897P0024 | **Hold** (not on a QR) | AI Mini Drama cannot be opened on 190090, so the template's card, detail page and chat bubble cannot be reached |

No QR filed: with the only bug in scope on Hold there are no OK / Fail rows (Hold is never on a QR).

## Ways into AI Mini Drama tried

- Home shortcuts, both pages: no AI Mini Drama tile (page 1 has AI Storytelling in its place, a different feature:
  six story types, no drama templates).
- AI Magic › AI Mini Drama (`launcher.collectionViewCell.pdrm_launcher_AI_create_AI_Mini_Drama`): no response to a tap
  on the cell, the thumbnail and the fully visible tile, before and after a relaunch; **the user tapped it by hand on
  the phone: it does not open either.** Text to Video beside it opens its intro. No log line at the taps
  (`logs/amd-tap-20261214-091642`). Screenshot `screenshots/04_amd_tile_no_response.png`.
- Template tab: image-to-video templates only, no search. Home top banners: Lyria 3 music, text to video; none opens AI Mini Drama.

## Other observations

- O-1 (filed as DRI261900P0015, ISS-AMD-76, 2026-12-14): on 16.9.0 (190090) the AI Mini Drama entry in AI Magic does nothing when tapped,
  and the Home shortcut is gone; the feature cannot be opened. Dedupe: no open iOS bug on it (search "Mini Drama",
  open only; nothing filed on build 190090). Filed only if the user asks.

## Tooling (this session)

- WDA profile had expired 2026-12-11; rebuilt (Xcode 27 needs IPHONEOS_DEPLOYMENT_TARGET=15.0); `device.ts start`
  now launches that prebuilt WDA; the user re-trusted the certificate. iOS Appium is on port 4725.
