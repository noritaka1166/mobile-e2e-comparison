# S02–S05 · Native smoke checks, 2026-12-29

[Run instructions](../tests/README.md) · [Screen contract](baseline-v1.md) · [Methodology](methodology.md)

Each cell summarizes a functional check. Setup failures and reruns are recorded separately below. This is not a latency, reliability or device-coverage study. No AI goals, paid services or physical devices were used.

## Latest observed results

All 32 combinations passed by the final attempt. On the first attempt, 23 passed, eight were blocked by the environment, and one returned an unexpected match count. These counts describe setup and troubleshooting, not comparative pass rates.

[Per-attempt CSV](../results/s02-s05-2026-12-29.csv) includes setup blocks and failed checks. Attempt numbers are local to a framework, OS and scenario. Manual reruns followed changes to setup or selectors.

| Platform | Tool | S02 matching | S03 delay | S04 response | S05 list |
| --- | --- | --- | --- | --- | --- |
| Android | Appium | Passed | Passed | Passed | Passed |
| Android | Maestro | Passed | Passed | Passed | Passed |
| Android | Mobilewright | Passed on rerun | Passed on rerun | Passed on rerun | Passed on rerun |
| Android | e2e | Passed on rerun | Passed on rerun | Passed on rerun | Passed on rerun |
| iOS | Appium | Passed | Passed | Passed | Passed |
| iOS | Maestro | Passed | Passed | Passed | Passed |
| iOS | Mobilewright | Passed on rerun | Passed | Passed | Passed |
| iOS | e2e | Passed | Passed | Passed | Passed |

## Conditions

- Host, framework versions and build hashes match the [S01 environment](s01-smoke.md). The app source at 61d474ce031022a65b49e78e6ae1358c3fd21e1c was unchanged from S01. The tests were run from the working tree.
- Pixel_7 Android API 36 AVD and iPhone 16 iOS 18.4 Simulator. Fresh virtual devices per framework. A single worker, no test retries, app restart for each scenario. The first e2e Android and iOS attempts overlapped. Subsequent checks use one virtual device at a time with two virtual CPUs on Android.
- S02 tests label count, enabled state and second-match selection. S03 tests delayed interaction without a sleep. S04 uses seed 3 (3250 ms), checks a single request and the final state. S05 targets row_087 and checks both detail labels. See [implementation differences](../tests/README.md) for wait and scroll bounds.
- Passing S03 does not certify the precise render delay. Passing S04 does not establish that a client observed the transient loading state. The other four seeds, S05 adjacent-row control and different screen sizes remain outside this smoke run.

## Attempt notes

- Android e2e initially ran behind a system dialog reporting an unresponsive System UI. S02 counted zero matches, S03 could not see Ready, S04 could not locate Fetch and S05 reported a blocking Android dialog. The saved UI trees and trace identify an infrastructure block. The emulator was stopped and a fresh AVD boot was used for the rerun.
- Android e2e passed all four checks after the fresh boot. Android logs for e2e, Appium and Mobilewright each include a 3250 ms request and a completion event. Android Maestro passed all four UI checks, but the log collected at the end only retained S05. No S04 onset claim is made for Maestro.
- Android Mobilewright initially selected the correct AVD name but attempted to contact the previous serial emulator-5580 when the AVD was running on port 5588. All four invocations stopped before the app launched. All four checks passed on a dedicated boot on port 5580. Check both the AVD name and active serial before reproducing this run.
- iOS Mobilewright initially returned four matches for the unrestricted exact text query in S02. The expected count is two buttons. The revised query restricts both exact and prefix matches to the button role. The revised S02 passed on both platforms. S03 through S05 passed without changing their queries.
