# Choosing a mobile E2E framework · 2026-12-30

[日本語](selection-guide.ja.md) · [Specifications](feature-comparison.md) · [Method](methodology.md) · [Six-tool P0 results](p0-results.md)

## Where to start

| Priority | Try first | Evidence and trade-off |
| --- | --- | --- |
| Android login and data loading in TypeScript | Mobilewright | Lowest Android S01 and S04 P50 and P95. For Android lists, e2e finished sooner. |
| iOS login and data loading, or direct control over platform gestures | Appium | Lowest iOS S01 and S04 P50 and P95. This implementation maintains driver setup, polling and OS-specific gestures. |
| Long scrolling lists | e2e on Android, Mobilewright on iOS | Both had the lowest S05 P50 and P95 on their respective OS. Recheck with your list length and scroll limits. |
| Review steps in a single YAML file | Maestro | Launch, steps and checks sit together. It had the longest P50 in all six cells and repeats the app ID in nine files. |
| Experiment with repair of recorded AI actions | e2e | The [AI review](ai-comparison.md) documents a live handoff. Recovery, accuracy and cost remain untested. |

## Image matching and AI-driven tasks

The [specification review](visual-tools.md) covers both tools. [Airtest S01 and S16](airtest-smoke.md) were checked on both OSes with image matching and UI-tree checks. Midscene.js [S01](midscene-smoke.md), [S02–S05](midscene-scenarios.md), [S06–S08](midscene-controls.md) and [S10](midscene-display.md) use SDK input and screenshots with external UI-tree location and Node assertions. AI execution remains unevaluated. Neither is included in the timing tables.

- **Airtest** is a candidate for stable visual targets in games or apps without usable IDs. In the [list check](airtest-scenarios.md), a 0.95 threshold opened the wrong row four times. Only 3/18 [display checks](airtest-controls.md) passed with fixed-size templates. Verify the detail ID after tapping. The core image workflow requires no generative model. Poco is a separate hierarchy library.
- **Midscene.js** is a candidate for natural-language actions and visual checks. A cached plan can still require model calls for mobile location and assertions. Review screenshot handling and cost before a trial.

## Command timings

Seconds per successful command, **P50 / P95**. Bold pairs have the lowest P50 in that row. Each tool ran 30 measured commands per row with no retries. P50 and P95 are the 15th and 29th observations in ascending order. All **720 measured attempts passed**. This sample cannot establish equivalent long-term reliability.

| OS | Workflow | Appium | Maestro | Mobilewright | e2e |
| --- | --- | ---: | ---: | ---: | ---: |
| Android | S01 Login | 6.76 / 11.23 | 16.36 / 17.02 | **6.06 / 7.94** | 7.20 / 10.03 |
| Android | S04 Mock response | 5.87 / 7.93 | 10.67 / 27.35 | **4.78 / 6.92** | 7.33 / 11.19 |
| Android | S05 List selection | 15.58 / 18.40 | 25.02 / 25.70 | 18.10 / 18.62 | **12.61 / 15.72** |
| iOS | S01 Login | **6.44 / 7.06** | 15.04 / 18.13 | 9.01 / 9.22 | 8.21 / 8.38 |
| iOS | S04 Mock response | **4.91 / 7.43** | 13.19 / 20.17 | 5.56 / 7.82 | 5.75 / 8.34 |
| iOS | S05 List selection | 20.14 / 20.63 | 33.56 / 35.63 | **13.69 / 14.45** | 16.14 / 17.49 |

The [login and list study](paired-benchmark.md) timed valid login and selection of row 087 from 100 rows. The [separate S04 study](s04-benchmark.md) used five requested mock delays from 250 to 3,250 ms. Timings include process startup, app reset, session setup, actions, checks and teardown. Installation and device boot are excluded. Host load varied and the tools used different scroll strategies. Compare within a row.

[Local versions](s01-smoke.md) on Pixel_7 API 36 and iPhone 16 Simulator iOS 18.4 were Appium 3.9.1, Maestro 2.14.0, Mobilewright 1.5.0 and e2e 0.26.1. Each tool had its own virtual device per OS. The [specification review](feature-comparison.md) uses different versions for some components.

## Implementation and diagnostics

| Observed in this repository | Appium | Maestro | Mobilewright | e2e |
| --- | --- | --- | --- | --- |
| Nonblank lines / non-whitespace characters | 161 / 5,701 | 177 / 2,521 | 107 / 3,426 | 111 / 3,297 |
| S06 disabled tap | Returned | Returned | Timed out | Returned |
| S16 diagnostic examples | Assertion diff, server log | Screenshot, UI tree | Expected and actual values, error context | Step trace, screenshot, screen tree |

The [source review](authoring.md) excludes the shared harness. YAML uses more lines but fewer characters. Neither measures engineering time. In the [controls](controls-smoke.md) the disabled action never activated, even when the command returned normally. Assert a visible result after critical taps. All four preserved S08 Unicode input and detected the deliberate S16 failure. S07 used a common external image checker.

## Conditions that changed the result

- **Warm-up.** Two of 120 warm-ups failed across the two studies. Android Mobilewright S05 exceeded its test timeout and iOS e2e S04 still displayed Pending. These failures remain in the [paired CSV](../results/paired-2026-12-30.csv) and [S04 CSV](../results/s04-benchmark-2026-12-29.csv).
- **Device isolation.** In the [S04 pilot](s04-pilot.md), Android passed 6/20 attempts on a shared emulator and 20/20 with separate boots. The change also affected order and service state. Isolate devices before investigating tool defects.
- **Screen size.** The [S10 checks](display-smoke.md) passed 27/36 on Android and 36/36 on iOS. Eight failures were on a resized Android phone. Validate on an actual tablet profile before using these results for tablet selection.
- **Hosted devices and AI.** [BrowserStack paths](ci-cloud.md) are documented for all four. The current iOS build targets Simulator. Physical devices, hosted CI, parallel scaling and [AI execution](ai-comparison.md) were not tested. MCP authoring support alone gives no evidence of runtime repair.
