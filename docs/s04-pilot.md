# S04 · First-attempt and command timing pilot, 2026-12-29

[Protocol](methodology.md) · [Scenario](benchmark-app.md) · [Runner](../scripts/pilot.mjs)

## Interpretation

PERF-02 covers the first attempt with no retries. Each tool requests the same five mock delays (250, 1750, 500, 3250 and 1000 ms) and checks Loaded, no loading indicator and one request. The delays are fixture inputs. Their actual elapsed time and transient loading visibility were not independently instrumented. No AI or cloud calls are required.

PERF-01 coverage is partial. Successful command times in seconds include the mock delay, device interaction, session creation and teardown. Installation, boot and Appium server launch are outside the clock. The first command can include driver provisioning. No independent cold/warm, action or setup breakdown is available. There are no warm-ups. P50 and P95 use nearest rank. With five or fewer observations P95 equals the maximum. SD is sample standard deviation. A dash indicates insufficient data. The raw CSVs retain failed durations in milliseconds. These samples are too small for a speed ranking or a reliability estimate.

## Environment and reproduction

Host Apple M4, 16 GiB, macOS 27.2.1. The [S01 environment](s01-smoke.md) lists versions and build hashes. Both app binary hashes matched. Source revision a2a952233a713424f9d6bef99c34357fa742b5f5 with the pilot scripts added locally. Pixel_7 API 36 used two virtual CPUs, port 5580, read-only storage and no snapshots. An initial sandbox restriction blocked ADB before any samples began. All measured commands ran with device access.

Follow the [test setup](../tests/README.md) with a dedicated device and a local Appium server. For the shared pilot keep one boot per OS, install once, and run from the repository root. Run one cohort at a time.

```bash
node scripts/pilot.mjs
```

The first output line identifies the directory containing samples.csv and per-attempt log pointers. For the isolated Android check run the following commands individually, starting a fresh emulator and server and installing the app before each line.

```bash
node scripts/pilot.mjs e2e
node scripts/pilot.mjs mobilewright
node scripts/pilot.mjs appium
node scripts/pilot.mjs maestro
```

Combine batches within each condition using one header. Regenerate the tables with the following commands.

```bash
node scripts/summarize-pilot.mjs results/s04-shared-2026-12-29.csv
node scripts/summarize-pilot.mjs results/s04-isolated-2026-12-29.csv --isolated
```

## Android isolation check

[Isolated samples](../results/s04-isolated-2026-12-29.csv). All 20 attempts passed with one fresh boot per framework, compared with six of 20 on the shared emulator. Boot state, execution order, driver lifetime and host conditions all changed. Use separate boots for subsequent Android timing runs and rotate the order of the framework batches. The shared run cannot establish a tool-specific defect.

| OS | Tool | Passed | Failed | P50 | P95 | Min | Max | Mean | SD |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| android | e2e | 5 | 0 | 16.19 | 18.89 | 12.72 | 18.89 | 15.73 | 2.53 |
| android | mobilewright | 5 | 0 | 7.65 | 8.79 | 5.69 | 8.79 | 7.34 | 1.18 |
| android | appium | 5 | 0 | 11.83 | 25.23 | 10.26 | 25.23 | 16.57 | 7.35 |
| android | maestro | 5 | 0 | 13.95 | 28.37 | 9.84 | 28.37 | 16.04 | 7.13 |

## Shared device per OS

[Shared samples](../results/s04-shared-2026-12-29.csv). The iOS cohort used one iPhone 16 Simulator running iOS 18.4. Android and iOS ran sequentially.

- Android Appium failed session creation on all five seeds with UiAutomation disconnected. No S04 assertion ran.
- Android Maestro timed out starting its driver on seeds 0, 2, 3 and 4. The debug log for seed 1 reports an unavailable gRPC connection and a closed socket.
- Android e2e passed seed 0 and timed out locating fetch_button on seeds 1–4. The single successful duration describes one command only.
- Android Mobilewright completed all five commands.

| OS | Tool | Passed | Failed | P50 | P95 | Min | Max | Mean | SD |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| android | e2e | 1 | 4 | 15.72 | 15.72 | 15.72 | 15.72 | 15.72 | — |
| android | mobilewright | 5 | 0 | 6.06 | 6.63 | 4.95 | 6.63 | 6.04 | 0.66 |
| android | appium | 0 | 5 | — | — | — | — | — | — |
| android | maestro | 0 | 5 | — | — | — | — | — | — |
| ios | e2e | 5 | 0 | 8.67 | 30.49 | 5.93 | 30.49 | 12.48 | 10.29 |
| ios | mobilewright | 5 | 0 | 7.22 | 15.41 | 5.53 | 15.41 | 8.64 | 3.89 |
| ios | appium | 5 | 0 | 5.62 | 14.85 | 4.55 | 14.85 | 7.50 | 4.27 |
| ios | maestro | 5 | 0 | 15.64 | 21.29 | 12.44 | 21.29 | 15.90 | 3.72 |

All 20 iOS attempts passed. For each tool the first command was the slowest despite using the shortest mock delay. Separate first launch from later trials in the full benchmark.
