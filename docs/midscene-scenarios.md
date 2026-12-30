# Midscene.js 1.21.3 · Matching, waits and scrolling · 2026-12-30

[Case records](../results/midscene-s02-s05-2026-12-30.csv) · [Screen contract](baseline-v1.md) · [Runner](../tests/midscene/scenarios.mjs) · [XML helper](../tests/midscene/tree.py)

## Results

The first Android and iOS suites overlapped on one host. Android exited 1 before any SDK gestures were reached. Four initial tree waits timed out and the S03 dump lacked a closing hierarchy tag. iOS exited 0. We then ran the unchanged suite on a fresh Android emulator alone. All five cases passed and the process exited 0. The observations do not isolate the cause of the initial failures.

| Case | Pixel_7 API 36 first run | Pixel_7 API 36 isolated run | iPhone 16 Simulator iOS 18.4 |
| --- | --- | --- | --- |
| S02 second Open | Timeout | B | B |
| S03 delayed button | Incomplete XML | Done, 2,260 ms lookup | Done, 3,378 ms lookup |
| S04 seed 3 | Timeout | Loaded once, 3,251 ms logged | Loaded once, 3,408.15 ms logged |
| S05 row 087 | Timeout | Matched, 7 swipes | Matched, 5 swipes |
| S05 row 088 | Timeout | Matched, 7 swipes | Matched, 6 swipes |

## What the checks measure

Midscene.js provided pointer.tap and touch.swipe through device.inputPrimitives. The [locked SDKs](../tests/midscene/package-lock.json) were inspected on 2026-12-30. See the [Android and iOS SDK references and coordinate mapping](midscene-smoke.md). ADB or simctl restarted the app. Python extracted visible control data from UI Automator or WebDriverAgent. Node performed polling and assertions. No agent, model calls or AI cache were used. These runs do not measure AI accuracy, native selector support, automatic waiting or benchmark speed.

- S02 checks the three fixture IDs in vertical order, two exact Open labels and three Open prefixes. It taps enabled choice_b and requires B. The app places choice_b inside group_b. The runner selects by ID and does not query the ancestor.
- S03 requires Ready, Pending and an initially absent button. The next query starts immediately. A tap requires an enabled button and the final result must be Done. Lookup time includes XML capture and polling. It cannot establish the exact render time.
- S04 uses seed 3 to match the [Airtest check](airtest-scenarios.md). A single tap must yield Loaded, count 1 and no loading node. Process-specific logs must show the requested 3,250 ms delay followed by completion. No other seed was tested.
- S05 starts at row 001 on each launch. Up to 20 upward swipes run from 76% to 26% of screen height with a requested duration of 600 ms and a 400 ms settling interval. Both detail ID and title must match.

Each wait uses the fixture's 7,000 ms deadline and a 200 ms interval between misses. A blocking tree read can overrun the deadline. Late observations are rejected. The runner continues to the next case after failure and exits nonzero if any check failed.

## Reproduction

Use the [S01 setup](midscene-smoke.md) with the same app binaries, Node 24.22.1, Python 3 and dedicated portrait virtual devices. Export PLATFORM and DEVICE_ID, keep loopback outside proxies and start WDA 16.12.9 on port 8100 for iOS. From the repository root after installing the locked dependencies, run once per device.

```sh
root="$PWD"
mkdir -p artifacts/midscene
cd "$(mktemp -d "$root/artifacts/midscene/run.XXXXXX")" || exit 1
node "$root/tests/midscene/scenarios.mjs" >run.log 2>&1
```
