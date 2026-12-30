# Airtest 1.4.3 · Controls and display profiles · 2026-12-30

[Control records](../results/airtest-controls-2026-12-30.csv) · [Display records](../results/airtest-display-2026-12-30.csv) · [Contract](baseline-v1.md) · [Method](methodology.md)

## S10 · Fixed templates across profiles

Only **3 of 18 checks passed**, all on the iPhone 16 Pro Max. Ten login attempts could not locate the user field and five list attempts could not find row 087 within 20 swipes. No wrong selection was observed. This result applies to fixed-size tpl matching with these crops and thresholds. Multi-scale matching and per-profile recalibration remain untested.

| Profile | Valid login | Invalid code | List selection |
| --- | --- | --- | --- |
| Pixel_7, 720 × 1280, 320 dpi | Field missed | Field missed | Row missed |
| Pixel_7, 1080 × 2280, 400 dpi | Field missed | Field missed | Row missed |
| Pixel_7, 1600 × 2560, 320 dpi | Field missed | Field missed | Row missed |
| iPhone SE (3rd generation) | Field missed | Field missed | Row missed |
| iPhone 16 Pro Max | Passed | Passed | Passed, 7 swipes |
| iPad (A16) | Field missed | Field missed | Row missed |

The [display runner](../tests/airtest/display.py) used the unmodified [login checks](airtest-smoke.md) at 0.95 and [list checks](airtest-scenarios.md) at 0.99. Templates came from the original Pixel_7 and iPhone 16 runs. Android user field and row crops measured 996 × 118 and 360 × 110 pixels. The iOS equivalents measured 1083 × 102 and 392 × 119. A 996-pixel template is wider than the entire 720-pixel screen. Other misses cannot be explained by width alone. The Android tablet-sized profile is a resized phone.

Use a stable semantic selector where available. For a visual-only target, evaluate smaller distinctive crops or separate scale handling in a new cohort, with adjacent-row checks for false matches. The [four-tool display study](display-smoke.md) has different selectors and remains separate.

## S06 · Missing and disabled buttons

The [control runner](../tests/airtest/controls.py) prepared a disabled-button template. UI Automator XML or WDA source verified the initial count, absence or disabled state, and final count. The timer includes image lookup and any tap, excluding launch and the two tree checks. The lookup budget was 7 s with a 0.5 s poll interval. A poll and screenshot may finish after the budget.

| Final batch | Missing | Disabled | Activations in each case |
| --- | --- | --- | ---: |
| Android | Lookup timed out, 7,709 ms | Returned, 2,096 ms | 0 |
| iOS | Lookup timed out, 7,568 ms | Returned, 508 ms | 0 |

Both disabled cases failed the expected timeout check. The image was visible, the tap command returned normally and the app ignored it. For the missing case the harness treats an expected lookup timeout with zero activations as a passing control. Times are single observations, unsuitable for ranking.

## S07 · External pixel comparison

Airtest captured frames, OpenCV wrote PNGs and the [shared checker](../tests/compare-s07.mjs) compared exact RGB values within one fixed panel crop. iOS requested WDA screenshotQuality 0. The final batches had zero unexpected pixels in every comparison.

| Platform | Repeat, changed pixels | Color, changed pixels | Shift, changed pixels | Horizontal shift |
| --- | ---: | ---: | ---: | ---: |
| Android | 0 | 28,224 | 1,680 | 5 px |
| iOS | 0 | 36,864 | 2,304 | 6 px |

## S08 · Unicode input

The fixture includes Japanese text, a decomposed accent and a joined emoji. The app exposes the saved value and its UTF-8 hex string. Both must match. A failure during entry leaves the saved value unverified.

| Input path | Observations |
| --- | --- |
| Android ADBIME | Both attempts failed in adb shell input text. |
| Android Yosemite IME, bundled version code 449 | Initial run matched text and bytes. On a fresh emulator IME initialization timed out and Airtest's ADB fallback failed. The result was inconsistent. |
| iOS WDA | Initial input template lookup failed. Both runs with a one-second launch delay matched text and bytes. |

## Attempts and limitations

The [control CSV](../results/airtest-controls-2026-12-30.csv) preserves every case status, including capture and comparison separately. Every controls process exited 1 because at least one case failed or was blocked. No automatic case retries were used.

- **initial** used no added launch delay on either OS. On iOS, S06 disabled hit a stale WDA reference before the tap, S07 failed to find a solid baseline square and S08 missed the input. Consecutive captures differed during startup.
- **settle-bug** added a one-second delay after launch on iOS. A local timer variable shadowed the launch helper, blocking both S06 cases. S07 and S08 ran successfully.
- **settled** corrected that naming error and applied the same one-second delay on both OSes. The extra delay is outside the S06 clock. The observed improvements do not establish a single cause.

These runs used the [Airtest environment](airtest-smoke.md), matching [app binary hashes](s01-smoke.md) and repository revision 2b32ee55ea7768b0dbcc1742030622a44378b48c plus working-tree test changes. No physical devices, cloud sessions, AI models or performance benchmarks were involved.

## Reproduction

Use the [Python and device setup](airtest-smoke.md), install the [Node dependencies](../tests/README.md) for the S07 checker and run from the repository root. Use a fresh dedicated emulator or Simulator for each controls batch. On a disposable Android emulator only, setting AIRTEST_YOSEMITE=1 installs and switches to the bundled keyboard for a second input attempt. Omit the flag to skip it.

```bash
out=$(mktemp -d "artifacts/airtest/$PLATFORM-controls.XXXXXX")
status=0
AIRTEST_YOSEMITE=1 "$PY" -B -u tests/airtest/controls.py "$out" > "$out/run.log" 2>&1 || status=$?
cat "$out/status.txt"
echo "$status"
```

For S10 retain the [original S01 directory](airtest-smoke.md) as LOGIN_REF and the [S05 directory](airtest-scenarios.md) as AIRTEST_ROWS for the same OS. Reuse the [display profiles and provisioning sequence](display-smoke.md). On Android allow three seconds after changing the overrides on the disposable device. On iOS start a new Simulator and WDA for each model. The command runs once per already provisioned profile and never changes display settings.

```bash
export AIRTEST_ROWS
out=$(mktemp -d "artifacts/airtest/$PLATFORM-display.XXXXXX")
status=0
"$PY" -B -u tests/airtest/display.py "$out" "$LOGIN_REF" > "$out/run.log" 2>&1 || status=$?
cat "$out/status.txt"
echo "$status"
```

Inspect the per-case logs even when the process fails. Keep screenshots, template images, raw device logs and WDA output local.
