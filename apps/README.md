# Build and run the benchmark

Run from the repository root on macOS. Both scripts bundle [baseline-v1.json](fixtures/baseline-v1.json) and print its SHA-256. Compare that digest before running any [scenario](../docs/baseline-v1.md). Outputs and local debug signing material stay under ignored `artifacts/`. These scripts build directly with platform tools. No Gradle or Xcode project generation is required.

## Android

Use JDK 17, Android SDK platform 35 and Build Tools 36.0.0, Python 3, zip and Android Studio. The script defaults to the SDK under ~/Library/Android/sdk and the Kotlin compiler and D8 from Android Studio in /Applications. Override ANDROID_HOME, KOTLIN_HOME (compiler directory) or R8_JAR if needed. The debug keystore is for local test builds only.

With one dedicated emulator running, use the following commands.

```bash
bash apps/android/build.sh
adb="${ANDROID_HOME:-$HOME/Library/Android/sdk}/platform-tools/adb"
"$adb" -e install --no-incremental -r artifacts/android/Benchmark.apk
"$adb" -e shell am start -S -W -n org.mobilee2e.benchmark/.MainActivity --es scenario S04 --es seed 2
```

## iOS Simulator

Use Xcode with an iOS 17 or newer simulator runtime and one booted simulator. This ad hoc build targets the host architecture and cannot be installed on an iPhone.

```bash
bash apps/ios/build.sh
xcrun simctl install booted artifacts/ios/Benchmark.app
xcrun simctl launch --terminate-running-process booted org.mobilee2e.benchmark -scenario S04 -seed 2
```

## Smoke check

Tap Fetch once. Seed 2 requests a 500 ms delay. Expect the count to change to 1, Loading to disappear and Loaded to appear. Inspect the Benchmark log for requested and elapsed delays. Do not use this manual check as a framework timing sample.

Pass Android extras as strings with `--es` and iOS arguments with a single dash. S01 is the default. Use S06 with variant missing or disabled, S07 with base, color or shift, and S04 with a nonnegative 32-bit seed. S10 repeats S01 and S05 on each profile. S16 opens the login screen and requires a failing assertion in the test runner.

## S11 · Embedded form

Both builds include [hybrid.html](fixtures/hybrid.html). Use the S04 commands above with S11 and omit the seed. Choose Blue and submit to see Saved blue on the native screen. On a new launch, submit without changing the selection to see Saved red. The [S11 procedure](../docs/hybrid.md) uses BENCHMARK_OUT to preserve older builds. A separate Android output directory creates its own debug key, so install on a clean test device.

## S12 · Permission prompt

Use a disposable emulator or Simulator. Launch S12 with no seed. Tap Request access and choose foreground access or denial. The status changes to Granted or Denied. No location updates are requested. Follow the [permission procedure](../docs/permissions.md) to reset authorization for the benchmark app between cases.
