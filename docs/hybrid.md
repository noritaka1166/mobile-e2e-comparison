# S11 · Native to WebView and back · 2026-12-31

[Case records](../results/hybrid-2026-12-31.csv) · [Scenario inventory](benchmark-app.md) · [Shared HTML](../apps/fixtures/hybrid.html)

## Results

**All 12 primary checks passed on the first attempt.** Each of six tools selected Blue and reached the native Saved blue label on Android and iOS. Two additional Midscene.js launches submitted the initial selection without tapping Blue. Both produced Saved red. The controls establish that submitting alone would not satisfy the primary assertion. They are excluded from the 12 checks.

| Tool | Android | iOS | Default Red control |
| --- | --- | --- | --- |
| Appium | Pass | Pass | Not evaluated |
| Maestro | Pass | Pass | Not evaluated |
| Mobilewright | Pass | Pass | Not evaluated |
| e2e | Pass | Pass | Not evaluated |
| Airtest | Pass | Pass | Not evaluated |
| Midscene.js | Pass | Pass | Passed on both |

## What counts as a pass

Start S11 in a fresh app process. Tap the native hybrid_open button, select Blue instead of the default Red in the embedded radio group, then tap Submit. Require the native hybrid_result label to read exactly Saved blue. The [Android WebView](../apps/android/MainActivity.kt) and [iOS WKWebView](../apps/ios/Benchmark.swift) load the same bundled HTML. Native code intercepts the form navigation, reads the submitted color, removes the WebView and creates the result label. There is no backend dependency. A separate control omits the selection and expects Saved red.

This covers the user-visible round trip in ACT-03. It does not establish DOM access, WebDriver context switching, iframe handling, JavaScript execution, remote navigation or third-party authentication support. The runners do not enable web inspection or attach a browser driver. A helper timeout or a calibration failure is not evidence that the framework lacks WebView support.

## Implementations

| Tool | Identification and assertion |
| --- | --- |
| [Appium 3.9.1](../tests/appium/scenarios.mjs) | Native IDs and native-context XPath on text, content description or label. Last match in document order when a parent and child share a label. |
| [Maestro 2.14.0](../tests/maestro/S11.yaml) | Native ID patterns and anchored text expressions in one flow. |
| [Mobilewright 1.5.0](../tests/mobilewright/scenarios.test.ts) | Native test IDs and exact text expressions for web controls. |
| [e2e 0.26.1](../tests/e2e/scenarios.e2e.ts) | Native test IDs and exact text expressions for web controls. |
| [Airtest 1.4.3](../tests/airtest/hybrid.py) | First launch calibrates with UI Automator or WDA. A second launch uses template matching at 0.95, followed by an exact native result check. Calibration is excluded from test counts. |
| [Midscene.js 1.21.3](../tests/midscene/hybrid.mjs) | The [tree helper](../tests/midscene/tree.py) locates elements, SDK primitives tap coordinates and Node checks the returned value. No agent or model calls. |

## Reproduction

Use the [app prerequisites](../apps/README.md) and [test environment](../tests/README.md). Build into separate directories to preserve previous binaries. Install the new APK or Simulator app on a fresh, dedicated virtual device. The Android build has a separate local signing key.

```sh
BENCHMARK_OUT="$PWD/artifacts/s11/android" bash apps/android/build.sh
BENCHMARK_OUT="$PWD/artifacts/s11/ios" bash apps/ios/build.sh
```

Export PLATFORM and DEVICE_ID. Set MOBILEWRIGHT_ID to Pixel_7 on Android. On each OS run the following individually, starting the local Appium server on port 4731 for the first command and stopping it afterward. Retain each status under artifacts/scenarios.

```sh
bash tests/run-scenarios.sh appium S11
bash tests/run-scenarios.sh maestro S11
bash tests/run-scenarios.sh e2e S11
bash tests/run-scenarios.sh mobilewright S11
```

For the second group use another fresh device per OS. Follow the [Airtest environment instructions](airtest-smoke.md) and [Midscene.js setup](midscene-smoke.md), including standalone WDA 16.12.9 on loopback port 8100 for iOS. Run from the repository root with the Airtest Python environment active. Keep screenshots and logs under ignored artifacts.

```sh
out=$(mktemp -d "$PWD/artifacts/s11/check.XXXXXX")
python3 -B tests/airtest/hybrid.py "$out/airtest"
root="$PWD"
(cd "$out" && node "$root/tests/midscene/hybrid.mjs")
(cd "$out" && node "$root/tests/midscene/hybrid.mjs" --default-color)
```

The seven-second fixture budget applies to explicit lookups. Tool defaults and blocking driver calls can extend wall time. The two groups share devices within each group in the order shown. These single observations are outside performance benchmarks.

## Provenance

- Pixel_7 API 36, two virtual CPUs, Android System WebView 133.0.6943.137. iPhone 16 Simulator, iOS 18.4.
- Node 24.22.1, Python 3.11 for Airtest. [Baseline environment](s01-smoke.md).
- HTML SHA-256 `e2f0a212b9bdff77e012b031034180cb44353ecac8823fab512b80f51c8c95b2`
- APK SHA-256 `630f29146459280284aa19df2174619b3a777fa01af64710490852b6e8d1c761`
- Simulator executable SHA-256 `d2bfc1e140d1a7dc64e8c0e861139fb6a84b14ff72e8377dad7e241f8d01c385`
