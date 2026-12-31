# Native smoke tests

Run from the repository root against a dedicated, booted emulator or Simulator with the [benchmark app installed](../apps/README.md). Use a fresh boot for each framework without unrelated apps or personal data. See the [observed setup issues](../docs/s01-smoke.md). These are functional checks. For timed trials use the [S04 pilot protocol](../docs/s04-pilot.md) or the [isolated benchmark](../docs/s04-benchmark.md).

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

## S06, S07, S08 and S16 · Controls, images and input

Use the same environment as S01. Run only on a dedicated test device. All captures, traces and debug files must stay local. Install the locked Node dependencies for the external image comparison even when using Appium or Maestro.

```bash
bash tests/run-scenarios.sh appium S06 S07 S08 S16
```

Substitute maestro, mobilewright or e2e for appium. Explicit IDs are required for these scenarios. Omitting the list still selects S02–S05. Each S06 expands to missing and disabled. S07 expands to base, color and shift. Run each ID at most once in an invocation. Keep the printed directory and its status.txt. The script continues after a failed test and preserves nonzero status. **A run containing S16 should exit nonzero.** A nonzero exit alone is never proof of a successful negative control.

| ID | How to read the result |
| --- | --- |
| S06 | Verify the initial state and blocked_count=0. Inspect the tap outcome, operation duration and post-action counter independently. A timeout on blocked_button with count still zero is the intended outcome. A tap that returns without changing the count is recorded separately. |
| S07 | Run the external comparison below after all three capture cases finish. Capture success alone does not verify differences. |
| S08 | Input the UTF-8 fixture as one string and verify the stored hex bytes and visible value. The fixture contains Japanese, a decomposed accent and a joined emoji. A byte mismatch fails even if the strings look identical. |
| S16 | Check that Home was verified before the deliberate Wrong home assertion failed. Keep the original failure output and check the reporter's diagnostic artifacts. |

Appium times its explicit lookup and click together. Mobilewright and e2e time the locator tap. Their S06 probes rethrow errors after the post-check and explicitly fail a returned tap. Maestro uses its own tapOn lookup and an onFlowComplete post-check. Its CLI status reflects the flow itself, so inspect commands rather than treating a successful tap as the expected timeout. The 7000 ms fixture budget applies to the code-driven tests. Maestro uses CLI defaults. Do not compare process wall times to action deadlines.

### S07 comparison

Provide the directory printed by the runner, not its per-case subdirectory. For example, with the directory stored in RUN_DIR:

```bash
node tests/compare-s07.mjs "$RUN_DIR"
node --test tests/compare-s07.test.mjs
```

The [external checker](compare-s07.mjs) reads the native PNG captures with pngjs 7.0.0. Maestro stores named captures under its test output. e2e saves them under tests/e2e/artifacts using the run directory name. Keep both trees in place.

The baseline must contain a single solid 64 dp/pt fixture square in its specified RGB color. The checker derives scale and panel origin from that square, then freezes the 200 dp/pt crop for every image of the same size. It compares RGB exactly, ignoring alpha and everything outside the panel. The repeat must be identical. For color and shift it checks every expected pixel against the fixture, so an unrelated difference cannot pass. The shift uses the nearest whole pixel. This calculation assumes the v1 geometry and was designed for the tested profiles. A missing baseline, ambiguous square, unexpected rendering or changed screenshot dimensions is an error. Outputs are diff.json and three diff PNGs with changed pixels in red.

## S10 · Reuse across display profiles

Provision a dedicated device, install the same build, and set the environment as for S01. Supply the actual profile label as the second argument. The wrapper records the connected display configuration on Android or the model identifier and runtime on iOS. It does not provision devices, select a profile based on its label, or change display settings.

```bash
bash tests/run-s10.sh appium small
```

Substitute each tool and each profile label (small, large or tablet). The wrapper creates a unique output directory per invocation. To reproduce the [reported S10 run](../docs/display-smoke.md), share one iOS Simulator per profile across tools in the recorded order and use one Android emulator per tool across profiles. The [S10 wrapper](run-s10.sh) runs the existing S01 valid and invalid cases and S05 without changing selectors or gestures. Inspect all three case statuses. A profile passes only when all three pass. Check display.txt against the intended profile and report device overrides separately from hardware or model-level tablet support.

## S01 and S05 timings

Use the [paired benchmark procedure](../docs/paired-benchmark.md). The paired runner calls S01-valid for the successful login only. The existing S01 command still runs valid and invalid credentials. S05 uses the original target and scroll bounds.

## Airtest · S01–S08, S10 and S16

Follow the [separate Python setup and control procedure](../docs/airtest-smoke.md). See [S02–S05 and threshold checks](../docs/airtest-scenarios.md) and [S06–S08 and S10](../docs/airtest-controls.md) for the other commands. The four-tool shell runner does not dispatch Airtest.

See Midscene.js [S01 and harness control](../docs/midscene-smoke.md), [S02–S05](../docs/midscene-scenarios.md), [S06–S08](../docs/midscene-controls.md) and [S10](../docs/midscene-display.md) for the isolated SDK setup.

## S18 · Login layout change

The [layout study](../docs/layout-change.md) builds separate apps and reuses S01. The [Airtest wrapper](airtest/layout.py) requires the original S01 image directory so that calibration cannot hide an initial failure.

## S11 · Native to WebView and back

See the [S11 report and commands](../docs/hybrid.md) for all six implementations. The four-tool wrapper accepts S11 explicitly. It is excluded from the default S02–S05 batch. Airtest needs a new template output directory. Midscene.js also has a default-color control.

## S12 · Location authorization

The [S12 procedure](../docs/permissions.md) changes only the benchmark app's authorization on dedicated virtual devices. The wrapper expands S12 into allow, deny and recover. A successful recover command alone verifies a launch with a grant. Require the preceding denial check to pass before reporting recovery.
