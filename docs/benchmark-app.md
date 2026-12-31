# Benchmark app and scenarios

## Native baseline

Use Kotlin with Android Views and Swift with UIKit for the first pair of apps. Standard controls let us inspect each platform's accessibility tree directly. Two implementations can drift, so both must pass the same [screen contract](baseline-v1.md) with the same [fixture](../apps/fixtures/baseline-v1.json) before framework measurements begin.

A shared Flutter or React Native implementation would reduce duplicated UI code but introduce another layer between controls and platform selectors. Evaluate those variants as separate cohorts. See [build and launch instructions](../apps/README.md) for the Android APK and iOS Simulator app. See the [functional results](p0-results.md) and [S11 hybrid check](hybrid.md).

## Scenario inventory

| Scenario | Priority | Workload and expected outcome | Criteria |
| --- | --- | --- | --- |
| S01 | P0 | Launch, enter valid fixture credentials, submit, verify home screen | ACT-01, PERF-01 |
| S02 | P0 | Select exact IDs/text, disambiguate duplicated labels, inspect element state | SEL-01, SEL-02 |
| S03 | P0 | Tap a button rendered after 3 seconds; verify result | WAIT-01, WAIT-02 |
| S04 | P0 | Wait for seeded variable mock response and loading state to resolve | WAIT-02, PERF-02 |
| S05 | P0 | Search 100-item scrollable list for a specified ID and validate details | ACT-02, SEL-04 |
| S06 | P0 | Interact with missing or disabled element; verify correct timeout | WAIT-03, REP-02 |
| S07 | P0 | Capture unchanged fixture and color/position variants; check diff detection | VIS-01, VIS-02, VIS-03 |
| S08 | P0 | Enter Japanese, Latin text and emoji and assert exact stored value | LOC-01 |
| S09 | P1 | Switch app/device locale; verify equivalent actions using stable IDs | LOC-02, LOC-03 |
| S10 | P0 | Repeat S01/S05 on small/large phone and tablet without changing test logic | DISP-01, DISP-02 |
| S11 | P1 | [Open hybrid WebView, submit form, return to native screen](hybrid.md) | ACT-03 |
| S12 | P1 | [Grant or deny location access and verify recovery](permissions.md) | DEV-02 |
| S13 | P1 | Open deep link, background and resume app; verify persistence | DEV-01, DEV-03 |
| S14 | P1 | Rotate, switch dark mode, adjust text size; verify screen state | DEV-03, DISP-02 |
| S15 | P1 | Change mock location and simulate supported special device capabilities | DEV-03, DEV-04 |
| S16 | P0 | Intentionally fail a known assertion; inspect reports and artifacts | REP-01, REP-02 |
| S17 | P1 | Repeat common scenarios concurrently across independent devices | PERF-04, CI-01 |
| S18 | P1 | Apply a [login layout change](layout-change.md), rerun same checks and document required edits | DX-02, SEL-04 |
| S19 | P1 | Execute an equivalent goal using live AI and cached replay, if supported | AI-01, AI-02, AI-03 |
| S20 | P1 | Run a common scenario in a supported cloud device environment | CLD-01–CLD-05 |

## Device matrix (proposal)

- Android emulator and iOS simulator first; report physical phones separately.
- Choose one small and one large phone profile per platform, then a tablet profile.
- Baseline locale: English; additional locale: Japanese; RTL where feasible.
- Define OS versions and exact device profiles when the runner environment is chosen.

## Acceptance

Each scenario must assert an observable expected state and have an independently reproducible setup. Negative controls should demonstrate that the test detects incorrect behavior. Unsupported or blocked variants are retained with reasons. Platform-specific setup may differ, but common behavior and expected outcomes should remain equivalent.
