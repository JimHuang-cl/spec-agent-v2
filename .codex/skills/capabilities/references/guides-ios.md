# Guides: setting up the QA iPhone (runs, MUI, design check, TR verification)

A Mac is required. The long form is README › Setup 4. `node scripts/capabilities.ts run-ios` says what is still missing.

## On the Mac, once

1. Install **Xcode**, open it once, and sign in under Xcode › Settings › Accounts with an Apple ID in the team that
   signs WebDriverAgent (README › Setup 4 names the default team).
2. Appium and its iOS driver: `npm install -g appium`, then `appium driver install xcuitest`.
3. The phone's id: `xcrun xctrace list devices`, then `export SPEC_AGENT_V2_UDID=<the phone's UDID>` (or give it to
   the first start). Set the WDA team and bundle variables only if you signed WebDriverAgent under another account.

## On the iPhone, once (your part)

1. Install the QA build from TestFlight.
2. Connect by USB and tap **Trust**.
3. Settings › Privacy & Security › **Developer Mode** on (the phone restarts), then Settings › Developer ›
   **Enable UI Automation**.
4. Auto-Lock **Never**.

## First start

1. Start Appium in its own terminal and leave it running: `appium --relaxed-security`.
2. `node scripts/device.ts <run dir> start` (the agent does this in a run). The first start builds WebDriverAgent
   on the phone and takes a few minutes.
3. On an untrusted-certificate stop: on the phone, Settings › General › VPN & Device Management › trust the
   Developer App certificate, then start again.

## Each time

- Leave Appium running; the scripts reuse the live session and never stop Appium or WDA.
- **Never uninstall WDA** from the phone (it forgets the certificate trust) and never reset the whole device.
  App-data resets and reinstalls of the app under test need no asking.
- Any password is typed by you.
