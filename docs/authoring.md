# Test size and maintenance · 2026-12-30

[Per-file measurements](../results/authoring-2026-12-30.csv) · [Criteria](comparison-criteria.md) · [Tool versions](s01-smoke.md) · [Run instructions](../tests/README.md)

This source review covers the clarity and code size portions of DX-01 and change examples for DX-02. It describes the four implementations at commit `a19d13efeb1559cc5a3a3a87126e392fc940ec5e`. No developer study, setup timing or change-effort measurement was performed.

## Size of the ten P0 scenarios

| Implementation | Files | S01 lines | Other flows | Separate setup | Total lines | Characters |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Appium | 3 | 17 | 101 | 43 | 161 | 5,701 |
| Maestro | 9 | 27 | 150 | 0 | 177 | 2,521 |
| Mobilewright | 3 | 11 | 80 | 16 | 107 | 3,426 |
| e2e | 3 | 13 | 81 | 17 | 111 | 3,297 |

Mobilewright has the fewest nonblank lines. Maestro has the fewest non-whitespace characters. For example, the Maestro login flow takes 27 lines and 390 characters while Mobilewright takes 11 lines and 531 characters. YAML puts actions, selectors and parameters on separate lines. The two measures give different answers to how much text a reviewer encounters.

- S01 includes valid and invalid login. Other flows cover S02–S08 and S16, including local helpers. S10 reuses S01 and S05. There are nine distinct flows.
- Separate setup counts the full Appium session module or TypeScript configuration. Maestro embeds app IDs and launch instructions in its flows. Zero separate lines still entails setup.
- Four files outside the tool directories add 238 nonblank lines. The three shell runners account for 152 and the external S07 image checker for 86. The runners contain tool-specific branches. Charging the entire harness to each tool would obscure those differences. App sources, data, manifests, installed packages, checker unit tests and measurement scripts are outside the totals.
- Each nonblank physical line counts once, including imports, comments, delimiters and YAML headers. Characters count Unicode code points after removing whitespace, including spaces inside strings. Neither measure estimates implementation time.

## Reading the same workflow

| Implementation | Where to follow login and rejection | Where to adjust list scrolling |
| --- | --- | --- |
| Appium | [S01](../tests/appium/s01.mjs) loops over two fields and sends WebDriver requests. [Session helpers](../tests/appium/session.mjs) implement polling and text checks. The test explicitly deletes the session. | [list()](../tests/appium/scenarios.mjs) tests visibility and allows 20 gestures. Android uses a rectangle and scroll percentage, iOS uses swipe velocity. Both paths need review when tuning gestures. |
| Maestro | [S01](../tests/maestro/s01.yaml) lists taps and inputs in execution order. Two conditional flows separate success and rejection. A reviewer can follow each branch in one file. | [S05](../tests/maestro/S05.yaml) sets a 30 s search timeout next to the target. Search and tap each spell out the row selector. |
| Mobilewright | [S01](../tests/mobilewright/s01.test.ts) uses one locator and expected text selected by the case. The negative branch also checks that Home is absent. Launch options live in [configuration](../tests/mobilewright/mobilewright.config.ts). | [S05](../tests/mobilewright/scenarios.test.ts) reuses a row locator for scroll and tap. The 20-swipe limit appears at the call site. |
| e2e | [S01](../tests/e2e/s01.e2e.ts) explicitly opens the app before the same fill, tap and assertion sequence. Device configuration lives in [the target definition](../tests/e2e/e2e.config.ts). | [S05](../tests/e2e/scenarios.e2e.ts) passes the row and direction to screen.scrollUntilVisible. No numeric swipe cap appears at the call site. |

For a reviewer tracing a single flow, Maestro keeps the launch and steps together. For a reviewer comparing assertions across flows, the TypeScript suites share a check helper. Appium exposes protocol and platform details directly. These choices also affect the [timing comparison](paired-benchmark.md), particularly the different scroll bounds. A different Appium client or a different helper layout could change the counts.

## What a change touches

See [S18](layout-change.md) for a six-tool check of one form width change with stable identifiers and labels.

These are static references in the test sources. Counts omit edits to the app itself. They describe the current layout and do not imply framework restrictions.

| Change | Affected locations | Review implication |
| --- | --- | --- |
| Rename login_submit | Two lines in two files per tool, S01 and S16 | Update both the login test and the deliberate failure scenario. S10 inherits S01. |
| Rename home_title | Four lines across those same two files per tool | Check valid login, absence on rejection, the S16 success precondition and the intentionally wrong assertion. |
| Change the application ID | [Runner](../tests/run-scenarios.sh) once for all tools, plus all nine Maestro YAML headers | Appium and the two TypeScript suites consume APP_ID. A check for inconsistent YAML headers would catch partial changes. |
| Select another valid list row | One list.target value in the [fixture](../apps/fixtures/baseline-v1.json), zero tool source edits | The runner pads the target and all four flows derive both expected detail labels from it. Changing it also changes S10 and the benchmark workload. |

The repeated login actions are a candidate for reuse. Keep the final assertions in the two scenarios separate so that S16 still verifies Home before deliberately failing.

## Reproduction

Run the [source counter](../scripts/authoring.mjs) from a checkout containing the recorded revision. The default is HEAD. It reads committed blobs and ignores working-tree edits. Compare its CSV to the published evidence with the following command.

```bash
node scripts/authoring.mjs a19d13efeb1559cc5a3a3a87126e392fc940ec5e | diff - results/authoring-2026-12-30.csv
```
