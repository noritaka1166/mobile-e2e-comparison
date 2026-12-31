# Mobile E2E Comparison

[日本語](README.ja.md)

A reproducible, independent comparison of end-to-end testing frameworks for Android and iOS applications.

The goal is to help developers choose a framework based on its capabilities, reliability, performance, portability, and maintenance cost, rather than a single overall ranking.

## Choosing a framework

The [six-tool P0 results](docs/p0-results.md) compare all ten scenarios on Android and iOS, including reruns and external checks.

[S11 WebView checks](docs/hybrid.md) follow a native button into a bundled HTML form and verify the submitted value back on the native screen.

[S12 permission checks](docs/permissions.md) compare granting and denying location access and relaunching after an external grant.

[S18 layout change](docs/layout-change.md) compares the test maintenance needed after widening the login form margins.

The [selection guide and comparison tables](docs/selection-guide.md) cover command timings, test size, diagnostics and the evidence for CI and AI integrations.

| Workflow | Lowest Android P50 | Lowest iOS P50 |
| --- | --- | --- |
| Valid login and mock response | Mobilewright | Appium |
| List selection | e2e | Mobilewright |

All 720 measured commands passed on dedicated virtual devices, with 30 attempts per condition. Separate checks found failures when changing display profiles or sharing an emulator.

## Frameworks

| Framework | Official docs | GitHub | Priority | Evaluation |
| --- | --- | --- | --- | --- |
| [Appium](https://appium.io/) | [Guide](https://appium.io/docs/en/latest/) | [appium/appium](https://github.com/appium/appium) | Initial | [P0 documentation review](docs/feature-comparison.md) |
| [Maestro](https://maestro.dev/) | [Guide](https://docs.maestro.dev/) | [mobile-dev-inc/maestro](https://github.com/mobile-dev-inc/maestro) | Initial | [P0 documentation review](docs/feature-comparison.md) |
| [Mobilewright](https://mobilewright.dev/) | [Guide](https://mobilewright.dev/docs/) | [mobile-next/mobilewright](https://github.com/mobile-next/mobilewright) | Initial | [P0 documentation review](docs/feature-comparison.md) |
| [e2e](https://e2e.com/) | [Guide](https://e2e.com/docs) | [e2e-inc/e2e](https://github.com/e2e-inc/e2e) | Initial | [P0 documentation review](docs/feature-comparison.md) |
| [Airtest](https://airtest.netease.com/) | [Guide](https://airtest.readthedocs.io/en/latest/) | [AirtestProject/Airtest](https://github.com/AirtestProject/Airtest) | Later | [S01, S16](docs/airtest-smoke.md) · [S02–S05](docs/airtest-scenarios.md) · [S06–S08, S10](docs/airtest-controls.md) |
| [Midscene.js](https://www.midscenejs.com/) | [Android](https://www.midscenejs.com/platforms/android) / [iOS](https://www.midscenejs.com/platforms/ios) | [web-infra-dev/midscene](https://github.com/web-infra-dev/midscene) | Later | [P0 review](docs/visual-tools.md) · [S01 device input](docs/midscene-smoke.md) · [S02–S05](docs/midscene-scenarios.md) · [S06–S08](docs/midscene-controls.md) · [S10](docs/midscene-display.md) |

Inclusion does not imply that a framework supports every platform or feature. The feature matrix covers documentation only. See [S01](docs/s01-smoke.md), [S02–S05](docs/scenario-smoke.md), [S06–S08 and S16](docs/controls-smoke.md) and [S10](docs/display-smoke.md) for emulator and Simulator checks. The [S04 pilot](docs/s04-pilot.md) reports command times and first-attempt outcomes. The [S04 isolated benchmark](docs/s04-benchmark.md) separates first commands, warm-ups and 30 measured trials per framework and OS.

The [S01 and S05 benchmark](docs/paired-benchmark.md) compares valid login and list selection across 480 measured commands.

## Comparison

- [Comparison criteria](docs/comparison-criteria.md)
- [Feature comparison (P0, documentation review)](docs/feature-comparison.md)
- [Test size, readability and maintenance (DX-01 and DX-02)](docs/authoring.md)
- [CI, parallel execution and cloud device comparison](docs/ci-cloud.md)
- [AI authoring, MCP, replay and self-healing](docs/ai-comparison.md)
- [Airtest and Midscene.js specification review](docs/visual-tools.md)
- [Evaluation methodology](docs/methodology.md)
- [Benchmark app and scenarios](docs/benchmark-app.md)
- [Native app design and P0 acceptance checks](docs/baseline-v1.md)
- [Build and run the native apps](apps/README.md)
- [Native test instructions](tests/README.md)
- [Contributing](CONTRIBUTING.md)

## Roadmap

- [x] Define the initial scope and evaluation methodology.
- [x] Review P0 specifications for the initial four frameworks.
- [x] Build a deterministic benchmark app for Android and iOS.
- [x] Implement the P0 scenarios for all four initial frameworks.
- [x] Run P0 virtual-device checks and time S01, S04 and S05.
- [ ] Evaluate physical devices, parallel execution and AI runs.
- [ ] Publish reproducible results, including limitations and failures.
- [x] Review Airtest and Midscene.js against the P0 criteria.
- [x] Exercise all ten Airtest P0 scenarios on virtual devices and record failures.
- [ ] Evaluate Midscene.js agent actions and assertions separately from device input.
- [ ] Evaluate additional frameworks and periodically repeat measurements.

## License

[MIT](LICENSE)
