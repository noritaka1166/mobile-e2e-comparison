# S18 · Login layout change · 2026-12-31

[Case records](../results/layout-2026-12-31.csv) · [P0 results](p0-results.md) · [Scenario inventory](benchmark-app.md)

## First run on the changed layout

| Tool | Android valid / invalid | iOS valid / invalid | Maintenance observed |
| --- | --- | --- | --- |
| Appium 3.9.1 | Blocked / blocked | Pass / pass | Both Android cases passed on an isolated boot |
| Maestro 2.14.0 | Blocked / blocked | Pass / pass | Both Android cases passed on an isolated boot |
| Mobilewright 1.5.0 | Pass / pass | Pass / pass | No edits |
| e2e 0.26.1 | Pass / pass | Pass / pass | No edits |
| Airtest 1.4.3 | Miss / miss | Miss / miss | The original login_user crop was not found |
| Midscene.js 1.21.3 | Pass / pass | Pass / pass | No edits to SDK input or external tree logic |

Of 24 primary cases, 16 passed, four missed the first field and four stopped before element lookup. Android Appium could not connect UiAutomation during session creation. Maestro timed out starting its driver for valid input and lost its device server during deviceInfo for rejection. Each tool passed both cases on a separate fresh emulator using unchanged commands. The results do not prove which aspect of the environment caused those blocks.

The CSV distinguishes the primary shared-device run from isolated follow-ups. Case status is the exit code for each independent command or the per-case status recorded by the Airtest wrapper.

## Template refresh results

On a new device per OS, both cases again missed login_user with the original Airtest templates. We then regenerated all five templates on those same devices. Both cases passed on both platforms. Android login_user changed from 996 × 118 to 828 × 118 pixels and iOS from 1083 × 102 to 891 × 102 pixels. No interaction or assertion code changed. Counting edited lines alone would omit the work of updating image assets. Only this fixed-size strategy was tested.

The [CSV](../results/layout-2026-12-31.csv) contains 24 primary cases, four isolated driver rechecks and eight Airtest follow-ups. The follow-ups do not replace primary outcomes.

## Design

How much of the S01 login test survives a narrower form? The [build script](../scripts/build-s18.py) copies only the build inputs under ignored artifacts/s18, then changes the horizontal inset from 16 to 48 dp on Android and from 16 to 48 points on iOS. The iOS stack retains the original 16-point constraints and adds 32-point internal margins. The change also affects the outcome labels inside the login container. It preserves field order, identifiers, labels, handlers and fixture v1. This is one width change on the original phone models, distinct from [S10](display-smoke.md).

The comparison uses the successful [S01 checks](s01-smoke.md), [Airtest templates](airtest-smoke.md) and [Midscene.js coordinate conversion](midscene-smoke.md) from the previous study. It does not repeat the original app as a concurrent control. Each tool attempts valid login followed by rejection on the changed app. Expect Home for valid input and Invalid code with no Home for rejection. A failed lookup before submission leaves the business outcome unverified.

## Reproduction

Use the [baseline build prerequisites](../apps/README.md), the [runner setup](../tests/README.md), Node 24.22.1 and Python 3.11 for Airtest. Build the changed app from the repository root.

```sh
python3 scripts/build-s18.py android
python3 scripts/build-s18.py ios
```

Install artifacts/s18/artifacts/android/Benchmark.apk or artifacts/s18/artifacts/ios/Benchmark.app on a fresh dedicated device. The Android build has its own local debug key. Use a clean emulator to avoid signature conflicts. The observed SHA-256 values identify the tested builds. Signing and build paths can change them.

| File | SHA-256 |
| --- | --- |
| Fixture | 1bdc8d67d543c65046036fd2d7ee02889061e8324885e091f9c2416711542469 |
| S18 APK | 2705e75a1e4e4376854a8dbef30bf4bee450e3c0e3c1901b427e7c2d80e70cdb |
| S18 Simulator executable | 1bffa48bb0c12a28e0de0d363b3b2de5d605f5740ec577dd4b60a516a4208507 |

Use Pixel_7 API 36 (two virtual CPUs, read-only boot) or iPhone 16 Simulator iOS 18.4. Export PLATFORM and DEVICE_ID. For Airtest and Midscene.js on iOS start WDA 16.12.9 on loopback port 8100 as in S01. Keep loopback outside proxies. Before testing the change, generate the five S01 reference crops on the original app using the same device profile and set S01_REF to that directory under artifacts. Never point it at the changed build's calibration output.

```sh
out=$(mktemp -d "$PWD/artifacts/s18/check.XXXXXX")
python3 -B tests/airtest/layout.py "$out/airtest" "$S01_REF"
node tests/midscene/login.mjs S01-valid
node tests/midscene/login.mjs S01-invalid
```

Use the Airtest virtual environment for Python. Stop the standalone WDA before continuing. Run each command separately and retain each status even if a previous case failed. Set MOBILEWRIGHT_ID to Pixel_7 on Android. Start the local Appium server on port 4731 before its command and stop it afterward.

```sh
bash tests/run-s01.sh e2e
bash tests/run-s01.sh mobilewright
bash tests/run-s01.sh appium
bash tests/run-s01.sh maestro
```

The tools share one virtual device per OS in the order above. Device state and startup delays can affect later tools. This study measures observed test edits for one layout, without timing developer effort or testing AI repair. Keep logs, crops and device identifiers out of source control.

### Airtest follow-up

On another clean device of each profile, run the same layout wrapper against the original references first, then invoke the original S01 calibration and check on that same device. Supply a new output path for each. The commands are independent because the first one may exit 1.

```sh
python3 -B tests/airtest/layout.py "$out/frozen" "$S01_REF"
python3 -B tests/airtest/login.py "$out/refreshed"
```

The second command uses tree coordinates for calibration, then performs two new image-based login attempts. Calibration launches are excluded from the case counts. It rewrites five crops in a new directory and keeps the tpl strategy and 0.95 threshold. This measures whether a full template refresh suffices. It does not establish the minimum set of images to replace.
