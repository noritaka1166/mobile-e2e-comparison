# S01 · Login smoke tests

Run from the repository root against a dedicated, booted emulator or Simulator with the [benchmark app installed](../apps/README.md). Use a fresh boot for each framework without unrelated apps or personal data. See the [observed setup issues](../docs/s01-smoke.md). These are functional checks. Do not use runner wall times as benchmark measurements.

## Setup

- Node 24.22.1 and npm. Run `npm ci --prefix tests --ignore-scripts` for Mobilewright and e2e. The lockfile pins the runners and device libraries.
- Appium 3.9.1, UiAutomator2 8.7.3 for Android or XCUITest 12.13.1 for iOS. Start `appium --address 127.0.0.1 --port 4731` in another terminal with ANDROID_HOME set for Android. The [Appium test](appium/s01.mjs) uses Node fetch with the WebDriver protocol.
- Maestro CLI 2.14.0 and JDK 17. Set MAESTRO_BIN to the absolute executable path if maestro is outside PATH.
- Set ANDROID_HOME if the SDK is outside ~/Library/Android/sdk. Use Xcode for iOS. Confirm the dedicated device with `adb devices` or `xcrun simctl list devices booted`.

## Run

Example for the Pixel_7 AVD on emulator port 5580. Replace both identifiers to match your environment. Mobilewright uses the AVD name here. For iOS set PLATFORM to ios, DEVICE_ID to the simulator UDID and unset MOBILEWRIGHT_ID.

```bash
export PLATFORM=android DEVICE_ID=emulator-5580 MOBILEWRIGHT_ID=Pixel_7
bash tests/run-s01.sh appium
bash tests/run-s01.sh maestro
bash tests/run-s01.sh mobilewright
bash tests/run-s01.sh e2e
```

[The wrapper](run-s01.sh) runs two independent processes per tool and returns nonzero if either fails. The app opens S01 by default. It reads the same [fixture](../apps/fixtures/baseline-v1.json) as the wrapper. Enter the user and valid code, submit and check visible home_title with text Home. Repeat with invalidCode, require visible login_error with text Invalid code and check that home_title is absent.

- [Maestro](maestro/s01.yaml) taps and types into focused fields. Regex suffixes accommodate the Android package prefix. assertNotVisible checks visibility, so it cannot distinguish a hidden home label from an absent one. The app removes the label. The default assertVisible wait is 7 s.
- [Mobilewright](mobilewright/s01.test.ts) uses automatic launch and [e2e](e2e/s01.e2e.ts) opens the app explicitly. Both fill fields by ID, then check text, visibility and zero home matches on rejection. The e2e engine can warm up before app.open. Neither test uses an AI goal.
- The fixture supplies a 7 s budget for Mobilewright and e2e actions and assertions and Appium lookup polling. A WebDriver request in flight can outlast the polling budget. Session setup and device boot are separate. No automatic test retries.

Keep raw logs under artifacts/s01. Each invocation prints a new directory containing status.txt and case logs. The e2e runner requires reports inside its project, so its traces are under tests/e2e/artifacts with the same run directory name. Keep these local. Publish only reviewed, sanitized evidence.
