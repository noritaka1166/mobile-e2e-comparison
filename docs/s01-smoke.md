# S01 · Login smoke checks, 2026-12-29

[Reproduction steps](../tests/README.md) · [Screen contract](baseline-v1.md) · [Protocol](methodology.md)

These are local functional checks for ACT-01. No latency or reliability estimates are reported. Setup changed during troubleshooting and some Android and iOS runs overlapped on the same host. No physical devices, cloud providers or AI goals were used.

## Environment

- App revision f20d4d922a2ea5aa7ff87ea59e432a1192291ac1, fixture v1. Native builds from the [app scripts](../apps/README.md).
- macOS 27.2.1 arm64, Xcode 27.3, JDK 17, Node 24.22.1. Android Pixel_7 AVD (API 36, arm64), iPhone 16 Simulator (iOS 18.4).
- Appium 3.9.1 with UiAutomator2 8.7.3 and XCUITest 12.13.1, Maestro CLI 2.14.0, Mobilewright and @mobilewright/test 1.5.0, e2e 0.26.1 with @e2e-dev/mobile 0.13.1 and agent-device 0.21.45. The installed Appium stack and agent-device differ from the [documentation review](feature-comparison.md). See the [npm lockfile](../tests/package-lock.json).
- Fixture SHA-256 `1bdc8d67d543c65046036fd2d7ee02889061e8324885e091f9c2416711542469`
- APK SHA-256 `448328fa87587483142d6530e03d4c144e0fd561994537bae9a36fa0020bbc26`
- Simulator executable SHA-256 `9a91821e9dbcb8f2d106cfe2dda0d8b8ee82d859daabe7921e932c537700c894`

## Checks

Each pair runs valid code first and invalid code second in separate processes. A pass on the second case means rejection worked. The Maestro negative check uses visibility as described in the reproduction steps. A setup block gives no evidence about login behavior.

| Tool | Android valid | Android invalid | iOS valid | iOS invalid |
| --- | --- | --- | --- | --- |
| Appium | Passed | Passed | Passed on rerun | Passed |
| Maestro | Passed | Passed | Passed | Passed |
| Mobilewright | Passed on rerun | Passed on rerun | Passed | Passed |
| e2e | Passed on fresh emulator | Passed on fresh emulator | Passed on rerun | Passed |

## Attempt history

- Android Appium and Maestro passed both checks on the first run. Android Mobilewright could not allocate a device for either case with the ADB serial. Supplying the AVD name Pixel_7 through MOBILEWRIGHT_ID allowed both cases to pass.
- iOS Appium initially exceeded the 90 s client timeout during session creation. WebDriverAgent reported ready after about 93 s. The rejection case passed. Both checks passed on a warm rerun with a 240 s session creation limit. Cold startup at the new limit remains unverified. iOS Maestro and Mobilewright passed both cases.
- Android e2e rejected the first output path for both cases because it was outside the project. The next valid-code run collected no tests. With an explicit glob and local output path, the rejection case and then both cases in a fresh pair timed out filling login_user. The test never reached submission. A failure here gives no evidence about support for checking the result.
- A separate Android diagnostic with a 30 s action budget overlapped the first iOS e2e run. Both used the same agent-device session name. Android reported a device binding conflict and iOS lost the session on the first fill. The iOS rejection check passed. After splitting target names by OS, both iOS cases passed. This setup collision is excluded from functional conclusions.
- With distinct target names, Android e2e timed out at login_user for both cases again. While I was adding run metadata, editing the active wrapper caused a shell parsing error after both case statuses had been written. The case logs and traces show both failures independently. The final wrapper passed syntax and mock exit-status checks.
- With the Simulator shut down, a valid-code diagnostic using `--action-timeout 30000` reached a more specific engine error at the same step. The Android snapshot helper output could not be parsed. The diagnostic does not prove that every earlier timeout had the same cause. The standard action budget remains 7000 ms.
- Finally, a new read-only boot of the same Pixel_7 AVD on a different port ran e2e first, with the same APK and standard 7000 ms budget. Both cases passed. The changed device state, serial and execution order prevent attributing the earlier failures to any one cause. Use independent emulator boots for future comparisons.
