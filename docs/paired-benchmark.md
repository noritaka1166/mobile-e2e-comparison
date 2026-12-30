# S01 and S05 · Login and list selection, 2026-12-30

[All attempts](../results/paired-2026-12-30.csv) · [Protocol](methodology.md) · [Screen contract](baseline-v1.md)

## Findings

All 480 measured attempts and 80 pilot attempts passed. Of 80 warm-ups, 79 passed. Android Mobilewright S05 round 7 exceeded its 30 s test timeout and logged a WebSocket closure. Its 30 measured attempts passed. This sample cannot establish long-term reliability.

The lowest measured P50 changed with the operation on both platforms. On Android Mobilewright recorded 6.06 s for login and e2e recorded 12.61 s for list selection. On iOS Appium recorded 6.44 s for login and Mobilewright recorded 13.69 s for list selection. The same tools also had the lowest P95 for those respective operations.

## What was timed

S01 uses the valid fixture login and checks Home. Invalid login remains a separate functional check. S05 scrolls to row 087 of 100, selects it and verifies both the ID and Item 087. The [test guide](../tests/README.md) describes the scroll strategies and limits. A command includes fixture reads, stopping the app, runner startup, session setup, app launch, interactions, assertions, logs and teardown. Its duration can exceed an individual scroll timeout. The monotonic host clock excludes provisioning, boot, installation and local server startup.

A dedicated device was reused for 40 rounds per framework and OS. Login ran first in odd rounds, list selection first in even rounds. Each command used a fresh runner and app process with retained data and device services. Pilot rounds 1–5 include the initial command. Rounds 6–10 warmed up the device. Rounds 11–40 form the measured sample. No test retries, cloud runs or AI were enabled.

Tables show seconds for successful commands only. Failed durations remain in the CSV. P50 and P95 use nearest rank, giving the 15th and 29th sorted observations for 30 successes. SD uses the sample formula. Results apply to these two workflows and versions. Tools ran in contiguous batches on a shared host. Background load varied considerably during the run, including elevated load during iOS measurements. The initial wait for lower host load expired before the first iOS boot. We extended the wait without changing the start threshold or repeating Android. No attempt was removed based on duration. Tool order, host load, service caching and gesture implementations can affect the comparisons.

## Reproduction

Use the [S04 host and device setup](s04-benchmark.md) with the [S01 versions and binaries](s01-smoke.md). Source revision 89f4efade903ae11340df436f454b0cd803e3a06 plus the paired runner and S01-valid selector in the working tree. Use a fresh read-only Pixel_7 API 36 boot per Android tool and a new iPhone 16 Simulator on iOS 18.4 per iOS tool. Start one local Appium server per batch. Run one device at a time following the [setup instructions](../tests/README.md). Use Android order Appium, e2e, Mobilewright, Maestro and iOS order Mobilewright, Maestro, Appium, e2e.

Run the [paired runner](../scripts/paired.mjs) once per batch, substituting each framework identifier. It prints a unique output directory. Each command must produce exactly one matching status record. A failed test is recorded and the batch continues. Incomplete records stop the batch. Inspect the status column for test failures even if the batch completes.

```bash
node scripts/paired.mjs appium
```

Combine the eight samples.csv files in batch order with one header, or pass each path separately to the [summary script](../scripts/summarize-paired.mjs). To reproduce the published tables locally, run

```bash
node scripts/summarize-paired.mjs results/paired-2026-12-30.csv
```

## Measured commands

| OS | Case | Tool | Passed | Failed | P50 | P95 | Min | Max | Mean | SD |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| android | S01 | appium | 30 | 0 | 6.76 | 11.23 | 5.67 | 17.54 | 7.64 | 2.35 |
| android | S01 | e2e | 30 | 0 | 7.20 | 10.03 | 6.09 | 12.95 | 7.45 | 1.39 |
| android | S01 | mobilewright | 30 | 0 | 6.06 | 7.94 | 5.58 | 8.25 | 6.30 | 0.61 |
| android | S01 | maestro | 30 | 0 | 16.36 | 17.02 | 15.37 | 17.04 | 16.37 | 0.43 |
| android | S05 | appium | 30 | 0 | 15.58 | 18.40 | 14.39 | 21.27 | 16.03 | 1.37 |
| android | S05 | e2e | 30 | 0 | 12.61 | 15.72 | 11.66 | 16.36 | 13.10 | 1.17 |
| android | S05 | mobilewright | 30 | 0 | 18.10 | 18.62 | 17.41 | 18.85 | 18.10 | 0.35 |
| android | S05 | maestro | 30 | 0 | 25.02 | 25.70 | 23.98 | 25.77 | 25.00 | 0.43 |
| ios | S01 | appium | 30 | 0 | 6.44 | 7.06 | 6.29 | 8.09 | 6.55 | 0.34 |
| ios | S01 | e2e | 30 | 0 | 8.21 | 8.38 | 8.06 | 8.39 | 8.21 | 0.08 |
| ios | S01 | mobilewright | 30 | 0 | 9.01 | 9.22 | 8.79 | 9.37 | 9.01 | 0.12 |
| ios | S01 | maestro | 30 | 0 | 15.04 | 18.13 | 13.84 | 21.21 | 15.37 | 1.45 |
| ios | S05 | appium | 30 | 0 | 20.14 | 20.63 | 19.95 | 20.73 | 20.18 | 0.21 |
| ios | S05 | e2e | 30 | 0 | 16.14 | 17.49 | 13.41 | 17.78 | 16.10 | 0.82 |
| ios | S05 | mobilewright | 30 | 0 | 13.69 | 14.45 | 13.14 | 14.60 | 13.70 | 0.30 |
| ios | S05 | maestro | 30 | 0 | 33.56 | 35.63 | 31.56 | 38.14 | 33.59 | 1.32 |

## Pilot

| OS | Case | Tool | Passed | Failed | P50 | P95 | Min | Max | Mean | SD |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| android | S01 | appium | 5 | 0 | 7.90 | 35.17 | 6.44 | 35.17 | 13.32 | 12.29 |
| android | S01 | e2e | 5 | 0 | 20.36 | 25.64 | 7.84 | 25.64 | 17.29 | 8.67 |
| android | S01 | mobilewright | 5 | 0 | 7.96 | 13.82 | 6.10 | 13.82 | 8.50 | 3.12 |
| android | S01 | maestro | 5 | 0 | 21.47 | 37.51 | 18.03 | 37.51 | 24.75 | 8.13 |
| android | S05 | appium | 5 | 0 | 16.40 | 44.78 | 15.62 | 44.78 | 23.42 | 12.45 |
| android | S05 | e2e | 5 | 0 | 19.40 | 21.48 | 15.01 | 21.48 | 18.61 | 2.62 |
| android | S05 | mobilewright | 5 | 0 | 19.06 | 22.08 | 18.57 | 22.08 | 19.94 | 1.58 |
| android | S05 | maestro | 5 | 0 | 33.34 | 36.85 | 25.85 | 36.85 | 32.07 | 4.19 |
| ios | S01 | appium | 5 | 0 | 6.38 | 21.95 | 6.18 | 21.95 | 9.52 | 6.95 |
| ios | S01 | e2e | 5 | 0 | 8.54 | 20.23 | 8.05 | 20.23 | 10.71 | 5.32 |
| ios | S01 | mobilewright | 5 | 0 | 9.13 | 21.72 | 9.00 | 21.72 | 11.67 | 5.62 |
| ios | S01 | maestro | 5 | 0 | 17.01 | 29.08 | 15.52 | 29.08 | 19.27 | 5.64 |
| ios | S05 | appium | 5 | 0 | 20.84 | 21.45 | 20.16 | 21.45 | 20.75 | 0.52 |
| ios | S05 | e2e | 5 | 0 | 16.33 | 16.81 | 14.91 | 16.81 | 16.15 | 0.74 |
| ios | S05 | mobilewright | 5 | 0 | 14.01 | 19.03 | 13.67 | 19.03 | 14.90 | 2.31 |
| ios | S05 | maestro | 5 | 0 | 34.28 | 36.68 | 33.10 | 36.68 | 34.74 | 1.56 |

## Warm-up

| OS | Case | Tool | Passed | Failed | P50 | P95 | Min | Max | Mean | SD |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| android | S01 | appium | 5 | 0 | 6.72 | 9.27 | 6.18 | 9.27 | 7.25 | 1.23 |
| android | S01 | e2e | 5 | 0 | 8.86 | 11.83 | 7.46 | 11.83 | 9.40 | 1.72 |
| android | S01 | mobilewright | 5 | 0 | 5.84 | 9.07 | 5.79 | 9.07 | 6.84 | 1.48 |
| android | S01 | maestro | 5 | 0 | 15.97 | 18.46 | 15.46 | 18.46 | 16.52 | 1.26 |
| android | S05 | appium | 5 | 0 | 15.96 | 17.76 | 14.60 | 17.76 | 16.26 | 1.27 |
| android | S05 | e2e | 5 | 0 | 16.49 | 25.27 | 13.37 | 25.27 | 17.74 | 4.75 |
| android | S05 | mobilewright | 4 | 1 | 17.74 | 18.62 | 17.67 | 18.62 | 18.04 | 0.44 |
| android | S05 | maestro | 5 | 0 | 25.22 | 30.53 | 24.07 | 30.53 | 26.05 | 2.57 |
| ios | S01 | appium | 5 | 0 | 6.42 | 6.43 | 6.29 | 6.43 | 6.39 | 0.06 |
| ios | S01 | e2e | 5 | 0 | 8.27 | 8.43 | 8.19 | 8.43 | 8.28 | 0.10 |
| ios | S01 | mobilewright | 5 | 0 | 9.04 | 9.18 | 8.84 | 9.18 | 9.00 | 0.14 |
| ios | S01 | maestro | 5 | 0 | 14.91 | 16.55 | 13.63 | 16.55 | 14.95 | 1.06 |
| ios | S05 | appium | 5 | 0 | 20.23 | 20.30 | 19.99 | 20.30 | 20.20 | 0.12 |
| ios | S05 | e2e | 5 | 0 | 16.18 | 16.36 | 14.87 | 16.36 | 15.70 | 0.75 |
| ios | S05 | mobilewright | 5 | 0 | 13.85 | 14.03 | 13.66 | 14.03 | 13.84 | 0.13 |
| ios | S05 | maestro | 5 | 0 | 33.80 | 36.50 | 31.82 | 36.50 | 33.98 | 1.76 |
