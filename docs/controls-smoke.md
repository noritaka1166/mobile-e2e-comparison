# S06, S07, S08 and S16 · Native smoke checks, 2026-12-29

[Reproduction steps](../tests/README.md) · [Screen contract](baseline-v1.md) · [Protocol](methodology.md)

## Scope

The checks use the [S01 versions and builds](s01-smoke.md), with the same app source at 13066d9e9b7bd798608f98307c450492ffd4a307. Test code ran from the working tree. Each case starts a fresh app process. No AI, paid service, physical device or performance benchmark is involved.

- Android uses the Pixel_7 API 36 AVD, two virtual CPUs and a fresh read-only boot per framework. The ADB port stays at 5580 for the Mobilewright device mapping.
- iOS uses one dedicated iPhone 16 Simulator on iOS 18.4. Tools run serially in the order e2e, Mobilewright, Appium, Maestro. Reusing that simulator can leave state in the automation services. The two OS cohorts never run simultaneously.
- Seven runner invocations per tool and OS cover two S06 variants, three S07 variants with a second base capture, one Unicode input and one intentional failure. One observation per case cannot establish reliability or speed.

## Tap outcomes

Every missing target produced a lookup error. Every post-action check found zero activations. Only Mobilewright reported a disabled-element timeout. The other three tap commands returned normally for the disabled button on both operating systems. Verify an observable state change after tapping when the app must respond.

| Framework | Android missing | Android disabled | iOS missing | iOS disabled |
| --- | --- | --- | --- | --- |
| Appium | Not found, 7079 ms | Returned, 77 ms | Not found, 7172 ms | Returned, 370 ms |
| Maestro | Not found, 13415 ms | Returned, 1468 ms | Not found, 14891 ms | Returned, 810 ms |
| Mobilewright | Not found, 7066 ms | Timed out, 7078 ms | Not found, 7083 ms | Timed out, 7126 ms |
| e2e | Not found, 7026 ms | Returned, 99 ms | Not found, 7028 ms | Returned, 642 ms |

The [case log](../results/controls-2026-12-29.csv) preserves each runner exit status. Appium measures the Node client's explicit lookup and click. Mobilewright and e2e measure locator.tap. These three use host performance.now and the 7000 ms fixture budget. Maestro records its own tapOn duration in commands.json with default CLI waits. Its durations cannot isolate lookup from settling or establish a timeout setting. No timing samples were pooled.

## Reading the evidence

**S06 · WAIT-03 and REP-02.** The expected behavior is a timeout with no app action. A returned tap is a distinct outcome even when the counter remains zero. A tool may legitimately dispatch a gesture without requiring that the application handles it. The code-driven probes raise a separate error on this path. Maestro preserves its native flow status. Check the post-action counter separately. Durations are single observations, not a ranking.

**S07 · VIS-01 and VIS-02.** The test runners capture screenshots. The same [external Node comparator](../tests/compare-s07.mjs) reads them via pngjs 7.0.0. This does not evaluate native baseline management, update commands or masking. Within each device run it holds the first crop fixed, excludes system chrome and checks the exact RGB change and displacement. The repeat, color and shift captures must all match their expected images. No cross-device pixel comparison is performed.

**S08 · LOC-01.** The string includes Japanese, Latin text, a combining accent and a joined emoji. One save must preserve the [fixture](../apps/fixtures/baseline-v1.json) bytes and visible text. A failed combined case cannot establish which individual scripts the tool supports.

**S16 · REP-01 and REP-02.** An intentional failure is confirmed only when the runner verifies Home first, reports the assertion against Wrong home and exits nonzero. The command-line Appium client uses Node assertions. Its diagnostics describe this client configuration. Other reporters and optional integrations remain unevaluated.

## Observed visual changes

All 24 comparisons matched their expected images, with zero unexpected pixels. Each repeat was identical within its crop. The same iPhone model yielded different screenshot sizes depending on the tool. A smaller raw diff count alone does not indicate a less sensitive comparison. See the [per-capture CSV](../results/visual-2026-12-29.csv).

| Platform and capture tool | PNG dimensions | Color change, pixels | Shift, pixels horizontally | Changed pixels after shift |
| --- | --- | ---: | ---: | ---: |
| Android, all four | 1080 × 2400 | 28224 | 5 | 1680 |
| iOS, Appium, Maestro and Mobilewright | 1178 × 2556 | 36864 | 6 | 2304 |
| iOS, e2e | 393 × 852 | 4096 | 2 | 256 |

## Input and failure checks

All four tools preserved the S08 bytes and displayed text on both devices. Each of the eight S16 runs reached the deliberately wrong assertion and exited with code 1. The following artifacts were observed locally on both platforms. This inventory describes the chosen configuration only.

| Tool | S16 diagnostic evidence |
| --- | --- |
| Appium | Node assertion diff with actual and expected strings, call site, and local server log |
| Maestro | Failed command, screenshot, UI hierarchy and commands.json |
| Mobilewright | Expected and observed text, call site and error-context.md |
| e2e | Trace with step sequence, failure screenshot, screen tree and report.json |

Raw files and images are excluded from source control. The CSVs contain only the case outcomes and derived measurements.
