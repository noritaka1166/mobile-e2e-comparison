# Native smoke tests

Run from the repository root against a dedicated, booted emulator or Simulator with the [benchmark app installed](../apps/README.md). Use a fresh boot for each framework without unrelated apps or personal data. See the [observed setup issues](../docs/s01-smoke.md). These are functional checks. Do not use runner wall times as benchmark measurements.

## Setup

- Node 24.22.1 and npm. Run `npm ci --prefix tests --ignore-scripts` for Mobilewright and e2e. The lockfile pins the runners and device libraries.
- Appium 3.9.1, UiAutomator2 8.7.3 for Android or XCUITest 12.13.1 for iOS. Start `appium --address 127.0.0.1 --port 4731` in another terminal with ANDROID_HOME set for Android. The [Appium test](appium/s01.mjs) uses Node fetch with the WebDriver protocol.
- Maestro CLI 2.14.0 and JDK 17. Set MAESTRO_BIN to the absolute executable path if maestro is outside PATH.
- Set ANDROID_HOME if the SDK is outside ~/Library/Android/sdk. Use Xcode for iOS. Confirm the dedicated device with `adb devices` or `xcrun simctl list devices booted`.

## S01 · Login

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

Keep raw S01 logs under artifacts/s01. Each invocation prints a new directory containing status.txt and case logs. The e2e runner requires reports inside its project, so its traces are under tests/e2e/artifacts with the same run directory name. Keep these local. Publish only reviewed, sanitized evidence.

## S02–S05 · Matching, waits and scrolling

Use the same device environment and installation as S01. Start a fresh virtual device for each tool. Wait for the device to finish booting before installing the app. Run one device at a time. These commands are alternatives for the respective tool environments.

```bash
bash tests/run-scenarios.sh appium
bash tests/run-scenarios.sh maestro
bash tests/run-scenarios.sh mobilewright
bash tests/run-scenarios.sh e2e
```

Append scenario IDs to run a subset, for example `bash tests/run-scenarios.sh maestro S02 S05`. Use each ID once per invocation. The [runner](run-scenarios.sh) starts a fresh app process per case and preserves each exit status even if an earlier test fails. The app reads the scenario and seed as launch arguments. See the [screen contract](../docs/baseline-v1.md).

| Case | Shared check | Implementation notes |
| --- | --- | --- |
| S02 | Two exact Open labels, three starting with Open, enabled choice_b, tap the second exact match and verify B | Appium queries text on Android and button labels on iOS via XPath. Maestro checks the last expected index and excludes the next. Mobilewright counts button names and e2e counts text matches using regex. The visible B result identifies the intended group even if the platform flattens its parent. |
| S03 | Confirm Ready, tap the delayed button without a fixed sleep, verify Done | This checks eventual interaction. It cannot prove the button was absent for the full three seconds. |
| S04 | Tap once, require Loaded, no visible loading label and count 1 | Default seed 3 requests 3250 ms. To investigate a different delay use e.g. `SEED=0 bash tests/run-scenarios.sh e2e S04`. Seeds 0–4 select the five [fixture](../apps/fixtures/baseline-v1.json) entries. Loading onset needs separate app log evidence. |
| S05 | Scroll to the fixture target, open it, check both detail fields | Appium uses platform gestures and Mobilewright uses scrollIntoViewIfNeeded, each bounded by 20 gestures. Maestro uses scrollUntilVisible with a 30 s search budget. e2e uses screen.scrollUntilVisible. These are functional search strategies with different limits. |

Implementations are in [Appium](appium/scenarios.mjs), [Maestro](maestro/), [Mobilewright](mobilewright/scenarios.test.ts) and [e2e](e2e/scenarios.e2e.ts). Review the printed artifacts/scenarios directory for run metadata, per-case logs and status.txt. The e2e engine writes traces to tests/e2e/artifacts. Preserve both directories locally.
