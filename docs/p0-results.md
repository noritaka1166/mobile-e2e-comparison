# Six mobile E2E tools · P0 functional results · 2026-12-30

[日本語](p0-results.ja.md) · [CSV](../results/p0-summary-2026-12-30.csv) · [Scenario contract](baseline-v1.md) · [Selection guide](selection-guide.md)

**Only Mobilewright timed out on the disabled button on both platforms.** All six implementations eventually completed login and list selection on the baseline phones. Changing display profiles exposed failures in every implementation. These observations apply to the tested scripts, versions and virtual devices. One smoke run cannot establish reliability.

The S16 column names the assertion source for both platforms. Other cells in the first two tables show **Android / iOS**. ✓ (CSV P) means the primary check passed. R means the successful result came from a later run, possibly after setup or code changes. B means an infrastructure block preceded a successful run. A later run can include a case skipped earlier. The tables preserve separate outcomes for mixed or alternative configurations.

## Login, matching and waits

| Tool | S01 valid | S01 invalid | S02 labels | S03 delay | S04 load | S05 list |
| --- | --- | --- | --- | --- | --- | --- |
| Appium 3.9.1 | ✓ / R | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ |
| Maestro 2.14.0 | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ |
| Mobilewright 1.5.0 | R / ✓ | R / ✓ | B / R | B / ✓ | B / ✓ | B / ✓ |
| e2e 0.26.1 | R / R | R / ✓ | B / ✓ | B / ✓ | B / ✓ | B / ✓ |
| Airtest 1.4.3 | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ |
| Midscene.js 1.21.3 | R / ✓ | R / ✓ | R / ✓ | R / ✓ | R / ✓ | R / ✓ |

- [Login](s01-smoke.md) requires Home for valid input and Invalid code for rejection. [S02–S05](scenario-smoke.md) cover the second Open button, a delayed button, seed 3 loading and row 087. Maestro Android passed the S04 UI checks but the loading onset log was unavailable. Android Mobilewright hit a stale serial and e2e encountered a system dialog. Mobilewright iOS needed a button-role filter.
- [Airtest](airtest-scenarios.md) used image matching plus tree checks. A separate test opened the wrong row four times at 0.95. The primary row check used 0.99.
- [Midscene.js login](midscene-smoke.md) required Android coordinate conversion. [S02–S05](midscene-scenarios.md) passed on an isolated Android rerun after initial tree failures. Midscene.js supplied device input. External UI trees and Node supplied location, polling and checks. AI agents were not evaluated.

## Negative controls, visual differences and input

| Tool | S06 missing | S06 disabled | S07 pixels | S08 Unicode | S16 mismatch |
| --- | --- | --- | --- | --- | --- |
| Appium 3.9.1 | Not found / Not found | Returned / Returned | ✓ / ✓ | ✓ / ✓ | Node |
| Maestro 2.14.0 | Not found / Not found | Returned / Returned | ✓ / ✓ | ✓ / ✓ | Maestro |
| Mobilewright 1.5.0 | Not found / Not found | Timeout / Timeout | ✓ / ✓ | ✓ / ✓ | Mobilewright |
| e2e 0.26.1 | Not found / Not found | Returned / Returned | ✓ / ✓ | ✓ / ✓ | e2e |
| Airtest 1.4.3 | Image / Image | Returned / Returned | ✓ / R | Mixed / R | Airtest |
| Midscene.js 1.21.3 | External / External | Returned / Returned | ✓ / R | ✓ / Sequential | Node |

- **S06** reports behavior. Missing targets produced lookup errors for the first four tools, image lookup timeouts for Airtest and external tree timeouts for Midscene.js. Disabled taps that returned did not meet the timeout expectation. Every final counter stayed at zero. Maestro used default CLI waits. The [four-tool controls](controls-smoke.md) explain the timing differences.
- **S07** uses one [external comparator](../tests/compare-s07.mjs) for repeat, color and shift. The iOS baseline was initially rejected for Airtest and Midscene.js. Later captures passed after launch settling for Airtest and in a separate WDA quality 0 run for Midscene.js. These checks do not measure native baseline management.
- **S08** requires both exact text and UTF-8 bytes. [Airtest Android](airtest-controls.md) failed with ADBIME. Yosemite passed once and failed on a fresh emulator. Airtest iOS passed after launch settling. [Midscene.js iOS](midscene-controls.md) failed both default checks on two runs and passed with sequential input.
- **S16** reached the deliberate wrong-title assertion and exited 1 on both platforms for all six scripts. Appium and Midscene.js used Node assertions. Maestro retained a screenshot and hierarchy, Mobilewright an error context, e2e a trace and [Airtest](airtest-smoke.md) an assertion log. See the [diagnostic inventory](controls-smoke.md) and [Midscene.js harness](midscene-smoke.md).

## S10 · Display changes

Each profile counts valid login, rejected login and row 087, out of three. S / L / T means small, large and tablet. The Android tablet profile is a resized Pixel_7. iOS uses iPhone SE (3rd generation), iPhone 16 Pro Max and iPad (A16). Only primary attempts count.

| Tool | Android S / L / T | Android / 9 | iOS S / L / T | iOS / 9 |
| --- | --- | --- | --- | --- |
| Appium | 3 / 3 / 1 | 7 | 3 / 3 / 3 | 9 |
| Maestro | 3 / 2 / 1 | 6 | 3 / 3 / 3 | 9 |
| Mobilewright | 3 / 3 / 1 | 7 | 3 / 3 / 3 | 9 |
| e2e | 3 / 3 / 1 | 7 | 3 / 3 / 3 | 9 |
| Airtest | 0 / 0 / 0 | 0 | 0 / 3 / 0 | 3 |
| Midscene.js | 3 / 3 / 3 | 9 | 3 / 2 / 2 | 7 |

The [first four tools](display-smoke.md) each passed one of three checks on the resized Android tablet profile. [Airtest](airtest-controls.md) reused fixed-size templates. [Midscene.js](midscene-display.md) used tree coordinates. Both of its iOS list failures recurred before any swipe. Diagnostic reads contained row 001 but took 12.068 and 9.698 seconds against a seven-second budget.

See the [methodology](methodology.md) for evidence boundaries. Command timing comparisons cover only Appium, Maestro, Mobilewright and e2e.
