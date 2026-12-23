# TR261214-0095 verify — PowerDirector iOS 16.9.0 (190130) — 2026-12-15

Phone: QADM_iPhone_17_Air (iPhone Air, iOS 26.2.1), USB, volume 0. Build installed from TestFlight over 16.9.0 (190090),
no uninstall; read back 16.9.0 (190130). Developer Server (Launcher label). Account: Not signed in; Mine shows Pro+.
Driven by Claude Opus 5.5 over Appium. No credits spent.

| Bug | Verdict | Basis |
|---|---|---|
| DRI261900P0008 | **OK** | Menu › Settings lists only Preferences and User Sign in; no AIGC element in the page source. With the switch stored Off on 190090 (saved image there carries the AI label), 190130 shows no row and a saved image has no label. |

## DRI261900P0008

- RD note: Settings offered the switch though 16.8.6 ships C2PA only → row left out of Settings; `isBadgeEnabled`
  (false) keeps saves unbadged even when an earlier build stored the switch Off.
- Branch 1 (row): 190130 › ☰ Menu › Settings = Preferences, User Sign in; `source` has no `settingsAIGCWatermarkCell`
  (files/settings-source.xml). Screenshot `16.9.0.190130_DRI261900P0008_menu_settings.png`.
- Branch 2 (stored Off ignored): the phone's stored value was On (R2 left it On, 2026-12-10). Reinstalled 190090 (still
  has the row, value 1), turned it Off (value 0, kept after a relaunch); control save of My Artwork › Recent › lighthouse
  Text to Image result → IMG_4602 has the AI label (54×70 box top-left). Reinstalled 190130: same result saved →
  IMG_4603 has no label (`tools/icheck.sh`: no grey box). Crops side by side:
  `16.9.0.190130_DRI261900P0008_topleft_190090_vs_190130.png`.
- Side effects: none seen (places checked: Settings section spacing and its two rows; the saved image still carries
  one valid CyberLink C2PA manifest, trainedAlgorithmicMedia, generator PowerDirector 16.9.0).

## Other observations
- None.

## Notes
- Scope: the tester's own bugs on the TR (one). Phone left on 190130 with the hidden switch stored Off.
- The Appium server (port 4723) was started for this run in a Terminal tab.

## QA Report
Filed 2026-12-15 as **QR261215-0015** (https://ecl.cyberlink.com/IF3/qr/BPM/FormView/QR261215-0015), Standard Report
(QRTemplateID 19038), approved by the tester; 3 evidence files uploaded to DRI261900P0008 first. Read back equal to
`qr-text.txt`; TR now shows DRI261900P0008 verified (Close), 22 others not verified (`qr-receipt.json`).
