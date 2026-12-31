# S12 · OS permission prompts and recovery · 2026-12-31

[Case records](../results/permissions-2026-12-31.csv) · [Scenario inventory](benchmark-app.md) · [Setup script](../tests/prepare-permission.sh)

## Results

All six implementations completed all three cases on both platforms after targeted rechecks. **19 of 36 initial cases passed.** Nine failed during execution, five recovery cases lacked a verified denial and three were blocked before setup. All 18 recheck cases passed. These counts describe one sequence of runs, including shared-device interference. They are unsuitable for ranking reliability.

| Tool | Android initial / 3 | iOS initial / 3 | Rechecks |
| --- | ---: | ---: | --- |
| Appium 3.9.1 | 1 | 0 | Android 3/3, iOS 3/3 |
| Maestro 2.14.0 | 3 | 0 | iOS 3/3 |
| Mobilewright 1.5.0 | 3 | 0 | iOS 3/3 |
| e2e 0.26.1 | 3 | 0 | iOS 3/3 |
| Airtest 1.4.3 | 3 | 0 (setup blocked) | iOS 3/3 |
| Midscene.js 1.21.3 | 3 | 3 | None |

The Android Appium first run passed allow. Its deny action failed, so the subsequent Granted label could only verify launch state. No iOS case in the first four-tool group established recovery on the initial run. The later four-tool group passed 12/12 with a fresh Simulator and revised selectors.

## Contract

The [Android app](../apps/android/MainActivity.kt) requests coarse location. The [iOS app](../apps/ios/Benchmark.swift) requests location while in use. Neither reads coordinates. The benchmark UI uses English. Android system prompts used English and the iOS Simulator displayed Japanese labels. The request button is permission_request and the status label is permission_status.

| Case | Required sequence |
| --- | --- |
| allow | Reset authorization, verify Ready, tap Request access, choose While using the app or アプリの使用中は許可 and verify Granted. |
| deny | Reset again, verify Ready, tap Request access, choose the denial button and verify Denied. |
| recover | After verified denial, stop the app, grant authorization externally, relaunch S12 and verify Granted without another prompt action. |

A granted-state check following a failed denial does not establish recovery. It is recorded separately. On Android Ready means permission is not currently granted. The explicit OS button action and the callback result distinguish a real prompt from that initial state. The recovery path covers a cold start after a grant. It does not exercise navigation through Settings, a warm resume, one-time grants, precise location or actual GPS access.

## Reproduction

Follow the [build instructions](../apps/README.md) and [test prerequisites](../tests/README.md). Use a new English Pixel_7 API 36 emulator or an iPhone 16 Simulator on iOS 18.4. Install only the S12 build on a disposable device. The separate Android output directory uses its own debug key.

```sh
BENCHMARK_OUT="$PWD/artifacts/s12/android" bash apps/android/build.sh
BENCHMARK_OUT="$PWD/artifacts/s12/ios" bash apps/ios/build.sh
```

Set PLATFORM and DEVICE_ID explicitly. Use the active emulator serial or Simulator UDID. The helper revokes the benchmark app's Android permission and clears user-set and user-fixed flags before each prompt. On iOS it resets location authorization for the same bundle with simctl privacy. Recovery uses pm grant or simctl privacy grant. The app is org.mobilee2e.benchmark. Never target a personal device.

Start the Appium server on loopback port 4731 for its run only. Set MOBILEWRIGHT_ID to Pixel_7 on Android. The [runner](../tests/run-scenarios.sh) records each case separately even if a previous one failed. Run each command independently.

```sh
bash tests/run-scenarios.sh appium S12
bash tests/run-scenarios.sh maestro S12
bash tests/run-scenarios.sh e2e S12
bash tests/run-scenarios.sh mobilewright S12
```

The first group shared one fresh virtual device per OS in the order shown. [Maestro](../tests/maestro/S12.yaml) used an external app launch via ADB or simctl to keep authorization setup under harness control. [e2e](../tests/e2e/scenarios.e2e.ts) and [Mobilewright](../tests/mobilewright/scenarios.test.ts) used text locators. [Appium](../tests/appium/scenarios.mjs) used native WebDriver elements.

Use a second fresh virtual device for the [Airtest](../tests/airtest/permission.py) and [Midscene.js](../tests/midscene/permission.mjs) group. Follow the [Airtest setup](airtest-smoke.md) and [Midscene.js setup](midscene-smoke.md). On iOS start standalone WDA 16.12.9 on port 8100. Use the Airtest Python environment. Include 127.0.0.01 in NO_PROXY and no_proxy for the S12 Airtest connection. Run each stage even if a previous command failed.

```sh
out=$(mktemp -d "$PWD/artifacts/s12/check.XXXXXX")
python3 -B tests/airtest/permission.py "$out/airtest"
root="$PWD"
for mode in allow deny recover; do
  (cd "$out" && node "$root/tests/midscene/permission.mjs" "$mode") >"$out/$mode.log" 2>&1
done
```

Airtest uses UI Automator or WDA to locate and crop each button in a separate calibration launch. A new permission reset precedes the actual image-based taps at threshold 0.95. It checks status via the UI tree. Midscene.js uses SDK coordinate taps, an external tree helper and Node assertions. Neither calibration nor standalone granted-state reads count as successful dialog interactions. No AI model, real location or paid service was used.

## Provenance

Node 24.22.1, Python 3.11 for Airtest. See the [baseline environment](s01-smoke.md) for driver versions. Host load, driver state, dialog localization and different wait defaults can affect these single observations. These checks are outside the speed benchmarks.

- APK SHA-256 `e1dc0907110b2a3435bd5b629c66040afa7f3daa9af4367a1eed9308cb68b835`
- Simulator executable SHA-256 `6bdb787f424a9576a7a844320bafc98772d86accdfeb92179b85a860d2bb5d3e`

## Attempt history

The initial selectors used English system labels. In the first Android Appium denial case a button reference became stale during enumeration. The subsequent grant was visible but there was no verified denial. The isolated rerun used an XPath query for the requested button, avoiding the extra text reads. Both the selector and device state changed.

In the first iOS group, Appium enumerated application buttons but did not locate either system choice. The next tool, Maestro, failed before it could request access. Its recorded hierarchy contained a pending Japanese location prompt. The e2e trace also showed that prompt while waiting for permission_status. Mobilewright timed out waiting for the app to enter the foreground. The exact reason for each downstream timeout cannot be isolated. A shell parse error also occurred at the end of this first Mobilewright batch because the runner file was edited during execution. All three case exit codes and individual failure logs had already been written.

The second iOS group used a new Simulator, the same tool order and selectors accepting Japanese and English. Appium switched to the XCUITest driver's mobile: alert command. Its log confirmed the button labels アプリの使用中は許可 and 許可しない. This avoids choosing 1度だけ許可. The [Appium implementation](../tests/appium/scenarios.mjs) and [runner](../tests/run-scenarios.sh) reflect the revised approach. The recheck does not isolate localization from prompt handling and clean device state.

A zero exit code in a recover row means the granted label was observed on launch. The CSV marks recovery as not_evaluated whenever the preceding denial in that batch did not pass, preserving the actual exit code and observation.

The first iOS Airtest process exited 1 before calibration. Its HTTP address with a trailing dot failed name resolution. All three cases are marked blocked with empty case exit codes. The S12 rerun uses 127.0.0.01 on a fresh Simulator. We verified that this numeric alias resolves to 127.0.0.1 on the test Mac. This keeps Airtest on HTTP instead of triggering USB discovery for the literal localhost address. Other Airtest scenarios keep their original configuration.
