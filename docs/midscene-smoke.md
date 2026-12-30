# Midscene.js 1.21.3 · S01 device input · 2026-12-30

[Evidence](../results/midscene-2026-12-30.csv) · [Runner](../tests/midscene/login.mjs) · [Tree helper](../tests/midscene/tree.py) · [Specification review](visual-tools.md)

| Virtual device | S01 valid | S01 invalid | S16 harness control |
| --- | --- | --- | --- |
| Pixel_7 API 36 | Home on second attempt | Invalid code | Expected Node assertion failure, exit 1 |
| iPhone 16 Simulator, iOS 18.4 | Home on first attempt | Invalid code | Expected Node assertion failure, exit 1 |

Android attempt 1 passed raw pixel centers to a 411 × 914 logical viewport. ADB logged a tap at x=1419 outside the screen. Home was missing and the command stopped before the invalid case. Attempt 2 scaled each axis by logical size divided by the active screen resolution. iOS used WDA points directly in a 393 × 852 viewport. Each completed S01 command exited 0. S16 ran in a separate process on the same device after S01.

## Attribution

We used the device classes from the [Android SDK](https://www.midscenejs.com/sdk/android.md) and [iOS SDK](https://www.midscenejs.com/sdk/ios.md) (accessed 2026-12-30). The [locked packages](../tests/midscene/package-lock.json) provide the tested inputPrimitives.pointer.tap and inputPrimitives.keyboard.typeText methods. No agent was created. Model calls, AI cache and model charges were outside this path. Natural-language location, visual assertions, replay, framework reports and performance remain unevaluated.

The harness restarts the app with ADB or simctl. It takes field and button centers from the initial UI Automator or WDA XML and reads a fresh tree one second after submission. Node checks the exact expected label and absence of the opposite ID. This is a hybrid S01 smoke check. S16 intentionally compares a verified Home title with Wrong home in Node. Only that specific failure establishes the harness control. It cannot establish Midscene assertion or reporting support.

## Reproduction

Use Node 24.22.1 and Python 3 on macOS with the [S01 binaries and fixture](s01-smoke.md). Install the app on a dedicated portrait virtual device. For Android put platform-tools on PATH and set ANDROID_HOME. For iOS start WebDriverAgent 16.12.9 on the same Simulator at 127.0.0.1 port 8100, as in the [Airtest setup](airtest-smoke.md). The port must be dedicated to that Simulator. Set PLATFORM to android or ios and DEVICE_ID to the emulator serial or Simulator UDID. Keep raw logs private because ADB debug output includes typed values.

```sh
npm ci --prefix tests/midscene --ignore-scripts --no-audit --no-fund
export NO_PROXY=localhost,127.0.0.1
root="$PWD"
mkdir -p artifacts/midscene
cd "$(mktemp -d "$root/artifacts/midscene/run.XXXXXX")" || exit 1
node "$root/tests/midscene/login.mjs" S01 >run.log 2>&1 &&
  node "$root/tests/midscene/login.mjs" S16 >control.log 2>&1
```
