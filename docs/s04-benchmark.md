# S04 · Isolated command timings, 2026-12-29

[Raw samples](../results/s04-benchmark-2026-12-29.csv) · [Protocol](methodology.md) · [Pilot and environment](s04-pilot.md)

All 240 measured commands passed without retries. The shortest observed P50 was 4.78 s for Mobilewright on Android and 4.91 s for Appium on iOS. All eight first commands passed. Of 40 warm-ups, 39 passed. See [measured commands](#measured-commands) for the full distributions.

## Scope

This run follows the [shared-device failures in the pilot](s04-pilot.md) with a dedicated virtual device per framework and OS. Each S04 command launches the app, taps Fetch, expects Loaded, checks that loading is absent and verifies one request. These checks cover the final UI state. The mock delays are requested inputs. Actual rendering and the transient loading state were not independently timed.

The unit is seconds per successful shell command. Node hrtime covers process startup, fixture reads, app reset, session creation, UI actions, assertions, logs and teardown. App installation, device boot and local Appium server launch are excluded. The first command may include driver setup. Subsequent commands use the same device and retain app data, with a fresh runner and app process each time. No automatic test retries, AI or external device services were used.

Each cohort has a first command at 250 ms, five warm-ups and 30 measured commands. Warm-ups cover the five fixture delays once. Measurements repeat the same sequence six times (250, 1750, 500, 3250 and 1000 ms). Compare latency within each OS. P50 and P95 use nearest rank, so P95 is the second slowest of 30 successful commands. SD is the sample standard deviation. One first command cannot characterize startup variability. First-attempt counts cover this workload only. Thirty trials cannot establish rare failure rates.

## Reproduction

Use the [S01 stack and app binaries](s01-smoke.md) on the pilot host (Apple M4, 16 GiB, macOS 27.2.1). Repository revision 7764147e4973283c328662f0a277770d2fb35ba5 plus the benchmark changes in the working tree. Follow [test setup](../tests/README.md). Start a fresh device and server for each batch. Android uses Pixel_7 API 36 with two virtual CPUs, port 5580, read-only mode and snapshots disabled. iOS uses disposable iPhone 16 Simulators on iOS 18.4.

Run the following commands individually on Android in the order shown, then on iOS starting with Maestro, e2e, Mobilewright and Appium. Keep the device idle between provisioning and the batch. The [runner](../scripts/pilot.mjs) prints a unique local directory containing samples.csv and log pointers. Retain the eight directories. Combine the CSVs in execution order with one header.

```bash
node scripts/pilot.mjs mobilewright --benchmark
node scripts/pilot.mjs appium --benchmark
node scripts/pilot.mjs maestro --benchmark
node scripts/pilot.mjs e2e --benchmark
```

Regenerate the phase tables with the [summary script](../scripts/summarize-benchmark.mjs).

```bash
node scripts/summarize-benchmark.mjs results/s04-benchmark-2026-12-29.csv
```

Each framework ran in one contiguous batch on a shared host. Background load, retained driver state and batch order can influence the results. No host-load normalization or outlier removal was applied. These figures measure the configured local workflow. They do not isolate individual API or driver speeds.

## Observations

- In the fourth iOS e2e warm-up (iteration 5, seed 3), the trace recorded a successful Fetch tap. The text assertion failed after seven seconds. The final snapshot showed Pending and a request count of zero. The cause is unknown. This command took 13.031 s. All six measured commands at this seed passed.
- Android Maestro iteration 28 took 41.135 s and passed all UI checks. It remains in the measured distribution.
- In all eight batches the first command took longer than the median of the six measured commands with the same 250 ms fixture delay. This comparison includes host and driver state changes. It cannot isolate app launch time.

## Measured commands

| OS | Tool | Passed | Failed | P50 | P95 | Min | Max | Mean | SD |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| android | mobilewright | 30 | 0 | 4.78 | 6.92 | 3.68 | 8.04 | 5.07 | 1.18 |
| android | appium | 30 | 0 | 5.87 | 7.93 | 4.50 | 8.21 | 6.03 | 1.07 |
| android | maestro | 30 | 0 | 10.67 | 27.35 | 7.59 | 41.14 | 12.86 | 7.18 |
| android | e2e | 30 | 0 | 7.33 | 11.19 | 5.52 | 11.25 | 7.73 | 1.66 |
| ios | mobilewright | 30 | 0 | 5.56 | 7.82 | 4.55 | 7.93 | 5.87 | 1.15 |
| ios | appium | 30 | 0 | 4.91 | 7.43 | 3.96 | 7.74 | 5.35 | 1.22 |
| ios | maestro | 30 | 0 | 13.19 | 20.17 | 9.77 | 28.67 | 14.35 | 3.80 |
| ios | e2e | 30 | 0 | 5.75 | 8.34 | 4.80 | 8.37 | 6.19 | 1.17 |

## First command

| OS | Tool | Passed | Failed | P50 | P95 | Min | Max | Mean | SD |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| android | mobilewright | 1 | 0 | 9.60 | 9.60 | 9.60 | 9.60 | 9.60 | — |
| android | appium | 1 | 0 | 17.70 | 17.70 | 17.70 | 17.70 | 17.70 | — |
| android | maestro | 1 | 0 | 22.26 | 22.26 | 22.26 | 22.26 | 22.26 | — |
| android | e2e | 1 | 0 | 20.07 | 20.07 | 20.07 | 20.07 | 20.07 | — |
| ios | mobilewright | 1 | 0 | 19.74 | 19.74 | 19.74 | 19.74 | 19.74 | — |
| ios | appium | 1 | 0 | 29.73 | 29.73 | 29.73 | 29.73 | 29.73 | — |
| ios | maestro | 1 | 0 | 34.46 | 34.46 | 34.46 | 34.46 | 34.46 | — |
| ios | e2e | 1 | 0 | 24.46 | 24.46 | 24.46 | 24.46 | 24.46 | — |

## Warm-up commands

| OS | Tool | Passed | Failed | P50 | P95 | Min | Max | Mean | SD |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| android | mobilewright | 5 | 0 | 6.51 | 8.48 | 5.24 | 8.48 | 6.74 | 1.52 |
| android | appium | 5 | 0 | 7.83 | 9.53 | 5.93 | 9.53 | 7.81 | 1.32 |
| android | maestro | 5 | 0 | 11.84 | 12.59 | 9.78 | 12.59 | 11.32 | 1.27 |
| android | e2e | 5 | 0 | 14.64 | 16.14 | 12.57 | 16.14 | 14.22 | 1.53 |
| ios | mobilewright | 5 | 0 | 6.68 | 8.44 | 5.73 | 8.44 | 6.90 | 1.05 |
| ios | appium | 5 | 0 | 6.84 | 7.38 | 4.92 | 7.38 | 6.23 | 1.15 |
| ios | maestro | 5 | 0 | 14.11 | 31.85 | 11.19 | 31.85 | 17.25 | 8.39 |
| ios | e2e | 4 | 1 | 5.84 | 8.13 | 5.81 | 8.13 | 6.93 | 1.28 |
