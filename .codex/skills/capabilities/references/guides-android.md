# Guides: setting up an Android phone (runs, MUI, design check, TR verification)

The long form is README › Setup 4b. `node scripts/capabilities.ts run-android` says what is still missing.

## On the computer, once (Mac)

1. Android tools and Java:
   `brew install --cask android-platform-tools android-commandlinetools`, then `brew install openjdk@17`.
2. Point the tools at them (put this in your shell profile):
   `export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home ANDROID_HOME=$HOME/Library/Android/sdk`
3. Accept the licences and install the build tools:
   `yes | sdkmanager --sdk_root=$ANDROID_HOME --licenses && sdkmanager --sdk_root=$ANDROID_HOME "platform-tools" "build-tools;35.0.0"`
4. Appium and its Android driver: `npm install -g appium`, then `appium driver install uiautomator2`.

On Windows: `adb` from Android Studio's SDK Manager or `winget install Google.PlatformTools`, Java 17 (`JAVA_HOME`),
`ANDROID_HOME`, and the same Appium driver.

## On the phone, once (your part: these are system settings)

1. Developer options › **USB debugging** on.
2. Connect by USB and accept 「Allow USB debugging?」 with *Always allow from this computer*.
3. Screen lock None or Swipe (a PIN stops the scripts) and **Stay awake** on.
4. `adb devices -l` must list the phone as `device`.

## Each time

- Do not start Appium by hand: the run starts the shared Android server itself when none answers.
- With several phones connected, say which one (its adb serial), or set `SPEC_AGENT_V2_SERIAL`.
- The app is signed in with the phone's own Google account; any password is typed by you.
- The build under test is installed from the TR's folder; app-data resets and reinstalls of the app under test
  need no asking. Purchases only on a test sheet.
- The design check also needs a re-signed debuggable build of the app, for view data.
