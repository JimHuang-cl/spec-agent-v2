# On-device run (iOS)

Part of the spec-agent-v2 skill. iOS runs follow every rule of `run.md`; this file is the iPhone's side of it: the
client `node scripts/device.ts <run dir> <command>` (Appium + WebDriverAgent on the real QA iPhone), the setup tool
`scripts/app-setup.ts`, and the device detail of the run steps, under the same step numbers. An Android run does
not read this file (`run-android.md`).

What one product's iOS build has (its debug overlay and rows, tier and server switches, log lines) is in the
product profile, printed by `node scripts/profile.ts <product>/<feature> spec-agent-v2 --platform ios`; read it at
the segment start, with `run.md`. Why a rule exists is in `../HISTORY.md`.

## Step 1: the device session and WDA

`node scripts/device.ts <run dir> status` — reuse a live session; `start <udid>` only if none. Never stop Appium,
and never start it by hand in a segment: one shared server per port, which `status` counts (`Appium servers: …`).
Taps are in points (screenshot pixels ÷ 3 on the 3× phones).
**Keeping WDA alive (user, 2026-10-27):**
- Before a run the user sets Auto-Lock to Never and keeps the phone on the USB cable; the run plan's setup records it.
- **Every segment starts with `device.ts <run dir> restart`**: it keeps a live WDA younger than 3 h (the app back in
  front) and starts a fresh one otherwise (`--force` always does); `status` prints WDA's uptime and the WDA profile's
  expiry. Never use `useNewWDA` or uninstall WDA: removing the last app signed by the QA certificate drops the
  phone's trust in it.
- **WDA owned by `device.ts` (2026-12-21).** `start` launches the prebuilt WDA itself (`xcodebuild
  test-without-building` on the build's `.xctestrun`, log in `~/.spec-agent-v2/wda/<udid>.log`), forwards
  `127.0.0.1:8200` to the phone's 8100 over USB (`scripts/wda-forward.ts`, kept running) and gives Appium only
  `appium:webDriverAgentUrl`: Appium never builds, signs, installs or uninstalls WDA, so a failed launch (locked phone,
  「Timed out while enabling automation mode」, revoked or expired build) leaves WDA and the trust on the phone and
  ends in a BLOCKER naming the cause. `SPEC_AGENT_V2_WDA_APPIUM=1` lets Appium launch it the old way (it then
  uninstalls WDA after a failed launch); a build without an `.xctestrun` also falls back to it.
- `device.ts` recovers once per command when WDA vanishes (restart, re-activate, retry). When WDA cannot launch it
  prints `BLOCKER (device): …` with the fix and exits 75; the segment subagent stops with that line in its reply and
  the orchestrator pushes a notification to the user and waits.
- `start` launches WDA through xcodebuild. **Which WDA build (2026-12-18):** `start`, `install-wda` and `status` pick
  the same `DerivedData/WebDriverAgent-*` build: `SPEC_AGENT_V2_WDA_DERIVED` if set, else of the builds whose signing
  certificate is not revoked or expired and whose profile is live, the one whose bundle is already on the phone (its
  developer is trusted there), else the newest; its team and bundle become the signing caps. A build signed with a
  revoked certificate fails to install (0xe8008018) and Appium then uninstalls the phone's WDA, losing the trust, so
  `start` refuses it with a BLOCKER before Appium sees it; `status` names the build and lists the refused ones. A shared
  free Apple ID's certificate is revoked whenever another Mac signs in to Xcode with it: rebuild under an account whose
  certificate is valid. `SPEC_AGENT_V2_WDA_PREINSTALLED=1` launches the WDA already on the phone
  instead (never uninstalls), but on iOS 26.2 it never listened on port 8100 (10/27), so it is not the default.
  Appium uninstalls WDA after a failed xcodebuild launch, and when WDA is its developer's only app the phone drops
  the trust with it. **Trust anchor (2026-12-21):** `start` and `install-wda` also install `<team prefix>.TrustAnchor`
  (WDA's IntegrationApp signed by the WDA build's team, built once into `DerivedData/TrustAnchor-<team>`), never
  launched or uninstalled, so the trust survives a failed launch; `status` warns when it is missing. Never remove it.
  Without `APPIUM_LOG` the BLOCKER reads the shared server's log (`~/Library/Logs/appium-android-<port>.log`). Point `APPIUM_LOG` at another Appium log so the BLOCKER names
  the exact cause.
- **The WDA profile lasts 7 days (2026-10-30).** A team provisioning profile expires a week after the build; then
  xcodebuild fails (code 65, reported like an untrusted certificate), WDA ends up uninstalled, and the old build
  cannot go back on ("This provisioning profile has expired"). Before a run and at each segment start, read the expiry `device.ts <dir> status` prints for the newest build (it
  warns within 24 h); `start` asks Appium to let xcodebuild renew it (`allowProvisioningUpdates`).
  Within a day of it, rebuild (renews the profile through the Apple developer account signed in to Xcode; the phone
  need not be connected), from `~/.appium/node_modules/appium-xcuitest-driver/node_modules/appium-webdriveragent`:
  `xcodebuild build-for-testing -project WebDriverAgent.xcodeproj -scheme WebDriverAgentRunner -destination
  'generic/platform=iOS' -allowProvisioningUpdates DEVELOPMENT_TEAM=LR55RBG94F CODE_SIGN_STYLE=Automatic
  "CODE_SIGN_IDENTITY=Apple Development" PRODUCT_BUNDLE_IDENTIFIER=com.cyberlinkqa1-4.WebDriverAgentRunner
  IPHONEOS_DEPLOYMENT_TARGET=15.0 -derivedDataPath ~/Library/Developer/Xcode/DerivedData/WebDriverAgent-spec-agent-v2`. Since Xcode 27 the
  project's own target (12.0) does not build, so Appium cannot build WDA itself: `device.ts start` launches this
  build prebuilt whenever its folder holds an `.xctestrun` (2026-12-14). If WDA is missing from the phone,
  `device.ts <dir> install-wda` installs the build `start` would launch (SPEC_AGENT_V2_UDID set when the run folder has no `.udid`),
  then the user trusts the certificate once (Settings › General › VPN & Device Management).
- **Volume at 0 (user, 2026-12-14; `run.md` step 1).** Press volume down (WDA `pressButton` `volumeDown`) until the
  volume indicator is empty, before the first test action; a row that must hear sound presses volume up once, then
  down again.
- **Device troubleshooting is not run time.** Debug WDA or the phone in `runs/_wda-debug-<date>/` (no results.csv),
  never in a phase's run folder, whose `activity.log` decides the run's time and tokens; move stray commands out.

## Step 3: device commands on iOS

- Taps are in **points** (screenshot pixels ÷ 3 on the 3× phones). `els` prints
  `type | name | label | value | x,y,w,h`; `id` takes an accessibility id, `lbl` / `tapif` / `waitfor` match name or label.
- Every action that succeeds is also written whole to `<run dir>/actions.jsonl` with the element it hit (from
  2026-12-21), which is what the next run's replay lists are made from: a run made before that gives none.
- Every press is logged to `<run dir>/taps.jsonl` with the element under it (`run.md` › *Tap log*); the
  `at-conversion` skill reads locators from it, so name every row with `case <ID>` and press by `id` where the
  element has one.
- `pink open "<the feature's debug menu row>"`, `pink set "<row>" on|off|<option>`, `pink tap "<row>"`, `pink show`,
  `pink close`, `pink tier Free|Pro|Pro+|System` (set and tier read the row back and screenshot it; `pink tier`
  is slow, ~6 min, fix pending). The `pink` commands drive the debug overlay of builds that have one; the product
  profile says which builds, how it opens and what its rows are called.
- `launch --lang en|zh-Hant|ja` runs the app in another language (plain `launch` returns to the device language);
  `appearance light|dark` switches Light/Dark (restore dark).
- Lookups: prefer accessibility ids and iOS predicates without `visible == 1` (it makes WDA compute visibility for
  the whole tree, ~4 s a query against ~0.6 s). Never start a drag on the debug overlay's panel or bubble.
- A debug-menu row is a `Switch`: `scrollto` finds it by its exact name. Inside the debug panel (use the `pink`
  commands) taps below the band hit the Dismiss bar or the Launcher, and picking an option in a value list pops back
  one level by itself (do not tap Back again).

## Step 4: Wi-Fi and phone settings on iOS

- **On USB** means `xcrun devicectl device info details --device <udid>` shows transport `wired` (a loopback proxy
  to the phone's Wi-Fi address is still Wi-Fi) and `device.ts <run dir> status` shows the live session.
- **Phone settings** are not scripted on iOS yet: the agent changes them through the Settings app with Appium, and
  restores them after the row. Never uninstall WDA.

## Step 7: logs on iOS

`app-setup.ts <run dir> pull-logs <segment>` pulls from any screen (⋯ › Send logs via..., into
`logs/<segment>-<time>/`, share sheet closed; never send logs to anyone). On the ⋯ page never tap Delete Database,
Delete files in sandbox, Reset user default or Trigger Crash, and never capture the token rows.

## Fresh install and setup tools

- **Fresh install** (`run.md` › *Fresh installs*): `app-setup.ts <run dir> fresh <version> <build> [--tier
  Free|Pro|Pro+|System]` — uninstall, install the build under test, check the build number, restore Developer
  Server, sign in, set the tier, turn on the logging switches `feature.json` names and Write Log, screenshot the
  Launcher. Off on any phone the product profile says the app cannot be reinstalled on.
- **Setup tools** (`scripts/app-setup.ts <run dir> …`, adapted from the team's own AT suite, which the product
  profile names; never run that suite itself, it can buy credits and consume generations):
  `build` (installed version and build), `reinstall <version> <build>` (from TestFlight › Previous Builds, verified;
  `--check-only` just confirms TestFlight still offers it), `first-launch` (build notes, tracking → Ask App Not to
  Track, GDPR Get Started, photo access, IAP close, notifications, until the Launcher), `server` (Launcher backend
  label), `credits`, `claim-daily`, `topup --need auto --confirm` (*Credits before a run*, below), `devserver` (⋯ debug page: Write Log ON, 「Use developer server:」 ON, 「Server Changed」 › OK,
  relaunch, Launcher label check), `fresh` (above). A run's first step is `build` and `reinstall … --check-only` to
  record whether a newer build exists; which build to test is the user's call.

## Credits before a run on iOS

`node scripts/app-setup.ts <run dir> topup --need auto --confirm` is the whole check (`run.md` › *Before a run* ›
*Credits*): it reads the balance, works out what the open rows need, buys as many sandbox packs of 2000 as that takes
(none when the balance covers it; the app is relaunched before each purchase), reads the balance back and records the
check. `--need <N>` sets the figure by hand, `--segment <id>` limits it to one segment, `topup --confirm` alone buys one
pack. It taps Purchase only on an Apple sheet that says 「You will not be charged」.

**Apple asks for the account's password.** The command prints `WAITING`, waits for the user to answer on the phone
(`--wait <minutes>`, 10 by default) and goes on by itself; run it in the background and tell the user at once. Exit 3:
nobody answered; the prompt is still there, so ask the user and run the command again. Never type a password, keep one
in a file or script one. This is why the packs for the whole run are bought before it starts, while the user is there. After any
other error, run `credits` and read the balance before buying again: the purchase may have gone through.

## Prompts that need a person, and how to end them

Three different prompts stop an unattended run (user, 2026-12-22). Each has its own fix, made once by the phone's
owner; the agent never types a passcode or password and never changes these settings itself.
- **Trust in Settings › General › VPN & Device Management.** It comes with WDA signed by a free Apple team: its
  profile lasts 7 days, and a revoked certificate or the loss of that developer's last app drops the trust. Fix: build
  WDA under a paid Apple Developer Program team that has the phone registered (profiles last about a year), then point
  `SPEC_AGENT_V2_WDA_DERIVED` and `SPEC_AGENT_V2_WDA_BUNDLE` at that build. Until then: the trust anchor, and a rebuild
  before the profile expires (step 1).
- **The phone's passcode when a session starts** (UI automation; seen here as 「Timed out while enabling automation
  mode」). Appium's documented way round it is a phone with no passcode: for a dedicated test phone only, and the
  owner's decision.
- **The Apple Account password on a purchase sheet.** No setting is known to end it for beta builds. One answer has
  covered the packs bought straight after it, so buy ahead while the user is there (`topup --need <N> --confirm`, a
  figure that covers several runs), or have the product's team add
  credits on the test server.
