# S10 · Display profiles, 2026-12-29

[Reproduction steps](../tests/README.md) · [Per-case records](../results/display-2026-12-29.csv) · [Screen contract](baseline-v1.md)

## Results

Each case column counts frameworks that passed out of four. A complete profile requires all three cases to pass for that framework.

| Profile | Valid login | Rejected login | List to detail | Complete profiles |
| --- | ---: | ---: | ---: | ---: |
| Android small | 4 | 4 | 4 | 4 |
| Android large | 4 | 4 | 3 | 3 |
| Android tablet-sized | 0 | 3 | 1 | 0 |
| iPhone SE (3rd generation) | 4 | 4 | 4 | 4 |
| iPhone 16 Pro Max | 4 | 4 | 4 | 4 |
| iPad (A16) | 4 | 4 | 4 | 4 |

Android passed 27 of 36 cases and iOS passed 36 of 36. Eight of the nine failures occurred on the resized Android phone. Before attributing those failures to a framework, repeat the same checks on a native tablet AVD and compare the visible text, accessibility tree and focus state at each failed step.

## Method

The [S10 wrapper](../tests/run-s10.sh) calls the unmodified S01 valid login, S01 rejection and S05 list-to-detail tests. Each cell covers three independent app launches, in that order, with no automatic test retries. The same assertions and scroll bounds apply across all profiles. S10 covers DISP-01. It does not measure performance, orientation changes, dynamic type or physical device compatibility.

The app revision and tool versions match the [control checks](controls-smoke.md). Android ran one read-only Pixel_7 API 36 emulator boot per tool with two virtual CPUs. Each boot applied the overrides in table order and let the display settle for three seconds before starting the test runner. The system image and device identity remained those of a phone. This isolates a viewport change only approximately. Driver state, coordinate scaling, keyboard behavior and OS layout may all change. Do not infer tablet hardware support from this experiment.

| Android profile | wm size | wm density | Nominal display before insets |
| --- | --- | ---: | --- |
| Small | 720x1280 | 320 | 360 × 640 dp |
| Large | 1080x2280 | 400 | 432 × 912 dp |
| Tablet-sized | 1600x2560 | 320 | 800 × 1280 dp |

The initial Android display was 1080 × 2400 at 420 dpi. Use the above `adb shell wm` overrides only on a disposable emulator. The wrapper itself reads the current settings without changing them. Each temporary instance was discarded after use.

For iOS, the small, large and tablet profiles use separate iOS 18.4 Simulators (iPhone SE 3rd generation, iPhone 16 Pro Max and iPad A16, respectively). Each runs e2e, Mobilewright, Appium and Maestro in that order. This is a model change rather than a display override. Order effects and single attempts limit conclusions.

## Android observations

- e2e completed both input steps and tapped Sign in on the tablet-sized profile. Its snapshot helper then reported insufficient foreground app content during the Home check. In S05 the failure tree contained detail_title with Item 087 but no detail_id after the tap. The failure screenshot showed both 087 and Item 087. The ID check failed despite the visible text. The cause is unresolved.
- Appium timed out waiting for home_title in valid login and detail_id in S05 on the tablet-sized profile. The shared failure points do not establish a shared cause.
- Mobilewright reported no focused text field during the first fill on both tablet-sized login attempts. It reached the intended list detail and verified both fields in S05.
- During S01 collection e2e logged an issue loading the unselected scenario file when SCENARIO was absent. The selected login tests ran. A fallback title for the unselected file removes that collection issue without changing the interactions or assertions.
- Maestro exceeded its 30 s scroll budget looking for row_087 on the large profile. On the tablet-sized profile it reached the detail assertion and failed the detail_id check. Its valid login also failed the home_title check there.
