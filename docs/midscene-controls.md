# Midscene.js 1.21.3 · Timeouts, screenshots and Unicode · 2026-12-30

[Case records](../results/midscene-controls-2026-12-30.csv) · [Runner](../tests/midscene/controls.mjs) · [Screen contract](baseline-v1.md)

## Observations

| Check | Pixel_7 API 36 | iPhone 16 Simulator, iOS 18.4 |
| --- | --- | --- |
| S06 missing | External timeout, 8,141 ms | External timeout, 7,000 ms |
| S06 disabled | Returned, 2,970 ms | Returned, 771 ms |
| S07 default capture | Passed all three comparisons | Baseline rejected before comparison |
| S08 default entry | Both matched via yadb | Neither matched in the first run |

Both initial commands exited 1. Neither disabled button activated. The SDK returned after the coordinate tap on each OS. A test that only checks for an exception would miss the lack of an application response. Check the button state and the expected state change separately.

Android recorded zero changed pixels on repeat, 28,224 for the color change and 1,680 for a five-pixel shift, with zero unexpected pixels. On iOS the first two captures contained 36,864 pixels each of different dominant nonwhite colors (#407cd3 and #276acd). Neither matched the fixture square (#2468cc). The three comparisons were therefore unevaluated in this run. These counts are diagnostic only.

### Separate iOS run

On a fresh Simulator we set WDA screenshotQuality to 0 and verified the setting before capture. Repeat, color and shift passed with 0, 36,864 and 2,304 changed pixels respectively, a six-pixel shift and no unexpected pixels. The second run also changed launch timing by performing setup before S07 and skipping S06. The cause of the initial color difference remains unresolved.

Both default input checks failed again. The saved hex was missing or empty, so the checks cannot identify a changed character or establish whether Save took effect. On a separate app launch with inputStrategy set to sequential, both checks passed. The probe exited 1 because the default failure is retained.

## How to interpret the results

The [locked SDKs](../tests/midscene/package-lock.json) supplied pointer.tap, screenshotBase64 and keyboard.typeText. See the [Android and iOS SDK references](midscene-smoke.md) accessed 2026-12-30. The [tree helper](../tests/midscene/tree.py) used UI Automator or WebDriverAgent (WDA) to locate controls and read results. Node performed assertions. No agent or model was invoked. AI-assisted waiting, visual assertions, cache behavior and model costs remain unevaluated.

- **S06** checks the initial state and count before timing. The harness polls for the button ID every 200 ms between reads, with a 7,000 ms budget. A blocking XML read can finish late. Missing targets exercise only this external lookup. For a visible disabled button the runner sends the center coordinates to the SDK without an enabled-state filter. A returned tap fails the timeout contract even if the count stays zero. The final count check runs outside the timer.
- **S07** takes two captures on the same base launch and one each after relaunching with color and shift. The [shared comparator](../tests/compare-s07.mjs) checks exact RGB values within a crop anchored on the first base image. Captures are decoded from base64 without resampling or re-encoding.
- **S08** enters the fixture once with automatic keyboard dismissal disabled and taps Save. Both the visible string and the app's UTF-8 hex must match, including the decomposed accent and emoji joiner. No normalization is applied.

## Reproduction

Use the [S01 environment and locked SDK setup](midscene-smoke.md) and the [same binaries](s01-smoke.md). Run each OS separately on a dedicated portrait virtual device. Set PLATFORM, DEVICE_ID and NO_PROXY as in S01. Start WDA 16.12.9 on loopback port 8100 for iOS. Run from the project root using Node 24.22.1 and Python 3. Keep captures and logs local.

```sh
npm ci --prefix tests --ignore-scripts --no-audit --no-fund
root="$PWD"
mkdir -p artifacts/midscene
cd "$(mktemp -d "$root/artifacts/midscene/run.XXXXXX")" || exit 1
node "$root/tests/midscene/controls.mjs" >run.log 2>&1
```

For the additional iOS run, start a fresh Simulator and WDA, use a new working directory and append `--ios-probe` to the runner command before redirection. This skips S06, sets WDA image quality and runs S08 twice with distinct strategies.

The runner continues after failed checks and exits nonzero if any failed. Inspect captures/status.txt and captures/diff.json alongside run.log.
