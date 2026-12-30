# Midscene.js 1.21.3 · S10 display profiles · 2026-12-30

[Case records](../results/midscene-display-2026-12-30.csv) · [Runner](../tests/midscene/display.sh) · [Screen contract](baseline-v1.md) · [Display profiles](display-smoke.md)

## First attempts

**16 of 18 cases passed across six profiles.** All twelve login checks passed. Both failures occurred while waiting for the initial list row, before Midscene.js performed any swipe. These two cases provide no evidence about gesture accuracy or the ability to open row 087 on those profiles.

| Profile | SDK viewport | Valid | Rejected | List to detail |
| --- | --- | --- | --- | --- |
| Pixel_7 720 × 1280, 320 dpi | 274 × 488 | Pass | Pass | Pass, 10 swipes |
| Pixel_7 1080 × 2280, 400 dpi | 411 × 869 | Pass | Pass | Pass, 7 swipes |
| Pixel_7 1600 × 2560, 320 dpi | 610 × 975 | Pass | Pass | Pass, 4 swipes |
| iPhone SE (3rd generation) | 375 × 667 | Pass | Pass | Pass, 7 swipes |
| iPhone 16 Pro Max | 440 × 956 | Pass | Pass | Timeout at row_001 |
| iPad (A16) | 820 × 1180 | Pass | Pass | Timeout at row_001 |

The external wait rejects any observation completed after 7,000 ms, even when the returned tree contains the requested row. The first runs did not record the late tree's contents. A timeout alone does not establish that a row was missing. Each profile has only one primary observation per case, so these results do not estimate reliability.

## Diagnostic repeats

We repeated all three cases on fresh iPhone 16 Pro Max and iPad (A16) Simulators with the same deadline. The only runner change was logging elapsed time and presence of row_001 before enforcing the deadline. All four login checks passed again. Both S05 checks timed out again.

| Simulator | First tree read completed | row_001 in tree | Swipes attempted |
| --- | ---: | --- | ---: |
| iPhone 16 Pro Max | 12,068 ms | Yes | 0 |
| iPad (A16) | 9,698 ms | Yes | 0 |

These times include Python startup, WDA source retrieval and XML processing. The reads blocked until completion. The measurements cannot isolate the cost of WDA itself or tell when the row appeared on screen. These six records are attempt 2 in the CSV and excluded from the first-attempt totals.

## Method

Each primary profile ran three separate Node processes in order, with one app launch per case and no test retries. The [S01 runner](../tests/midscene/login.mjs) checks Home after valid login and Invalid code after rejection, including absence of the opposite result. The [S05 runner](../tests/midscene/scenarios.mjs) starts at row 001 and checks detail ID 087 and title Item 087 after at most 20 upward swipes. Only case selection changed. No profile-specific selector, gesture or assertion was added.

This is a hybrid test. The [SDKs and setup](midscene-smoke.md) supplied taps, typing and swipes. The [external helper](../tests/midscene/tree.py) located controls using UI Automator or WDA. Node checked results. Android coordinates were scaled to the SDK viewport as in S01. SDK dimensions are reported separately from configured screen pixels. The runs cover portrait virtual devices only. No AI agent, model calls, cache, physical devices, rotation, font scaling or performance benchmarks were involved.

## Reproduction

Use Node 24.22.1, Python 3, the locked SDKs and the [S01 binaries](s01-smoke.md). Provision one profile at a time. Use the [display study settings](display-smoke.md) in table order. On the same read-only Pixel_7 API 36 emulator with two virtual CPUs, apply each size and density override and wait three seconds. The tablet-sized Android profile remains a resized phone. For iOS use a fresh Simulator per model on iOS 18.4 with WDA 16.12.9 on loopback port 8100.

Export PLATFORM, DEVICE_ID and NO_PROXY as in the S01 setup. From the repository root, run the following once per provisioned profile. The wrapper never changes display settings.

```sh
root="$PWD"
mkdir -p artifacts/midscene
cd "$(mktemp -d "$root/artifacts/midscene/display.XXXXXX")" || exit 1
bash "$root/tests/midscene/display.sh"
```

S10/status.txt records individual exit codes. The wrapper exits nonzero if any case fails. Keep raw logs local because they can contain device identifiers and typed values.
