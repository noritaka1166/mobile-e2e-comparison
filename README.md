# Mobile E2E Comparison

[日本語](README.ja.md)

A reproducible, independent comparison of end-to-end testing frameworks for Android and iOS applications.

The goal is to help developers choose a framework based on its capabilities, reliability, performance, portability, and maintenance cost, rather than a single overall ranking.

## Frameworks

| Framework | Official docs | GitHub | Priority | Evaluation |
| --- | --- | --- | --- | --- |
| [Appium](https://appium.io/) | [Guide](https://appium.io/docs/en/latest/) | [appium/appium](https://github.com/appium/appium) | Initial | [P0 documentation review](docs/feature-comparison.md)
- [Test size, readability and maintenance (DX-01 and DX-02)](docs/authoring.md) |
| [Maestro](https://maestro.dev/) | [Guide](https://docs.maestro.dev/) | [mobile-dev-inc/maestro](https://github.com/mobile-dev-inc/maestro) | Initial | [P0 documentation review](docs/feature-comparison.md)
- [Test size, readability and maintenance (DX-01 and DX-02)](docs/authoring.md) |
| [Mobilewright](https://mobilewright.dev/) | [Guide](https://mobilewright.dev/docs/) | [mobile-next/mobilewright](https://github.com/mobile-next/mobilewright) | Initial | [P0 documentation review](docs/feature-comparison.md)
- [Test size, readability and maintenance (DX-01 and DX-02)](docs/authoring.md) |
| [e2e](https://e2e.com/) | [Guide](https://e2e.com/docs) | [e2e-inc/e2e](https://github.com/e2e-inc/e2e) | Initial | [P0 documentation review](docs/feature-comparison.md)
- [Test size, readability and maintenance (DX-01 and DX-02)](docs/authoring.md) |
| [Airtest](https://airtest.netease.com/) | [Guide](https://airtest.readthedocs.io/en/latest/) | [AirtestProject/Airtest](https://github.com/AirtestProject/Airtest) | Later | Not started |
| [Midscene.js](https://www.midscenejs.com/) | [Android](https://www.midscenejs.com/platforms/android) / [iOS](https://www.midscenejs.com/platforms/ios) | [web-infra-dev/midscene](https://github.com/web-infra-dev/midscene) | Later | Not started |

Inclusion does not imply that a framework supports every platform or feature. The feature matrix covers documentation only. See [S01](docs/s01-smoke.md), [S02–S05](docs/scenario-smoke.md), [S06–S08 and S16](docs/controls-smoke.md) and [S10](docs/display-smoke.md) for emulator and Simulator checks. The [S04 pilot](docs/s04-pilot.md) reports command times and first-attempt outcomes. The [S04 isolated benchmark](docs/s04-benchmark.md) separates first commands, warm-ups and 30 measured trials per framework and OS.

The [S01 and S05 benchmark](docs/paired-benchmark.md) compares valid login and list selection across 480 measured commands.

## Comparison

- [Comparison criteria](docs/comparison-criteria.md)
- [Feature comparison (P0, documentation review)](docs/feature-comparison.md)
- [Test size, readability and maintenance (DX-01 and DX-02)](docs/authoring.md)
- [Evaluation methodology](docs/methodology.md)
- [Benchmark app and scenarios](docs/benchmark-app.md)
- [Native app design and P0 acceptance checks](docs/baseline-v1.md)
- [Build and run the native apps](apps/README.md)
- [Native test instructions](tests/README.md)
- [Contributing](CONTRIBUTING.md)

## Roadmap

- [x] Define the initial scope and evaluation methodology.
- [ ] Verify framework specifications using versioned primary sources.
- [x] Build a deterministic benchmark app for Android and iOS.
- [ ] Implement equivalent scenarios using the initial frameworks.
- [ ] Run functional and performance evaluations.
- [ ] Publish reproducible results, including limitations and failures.
- [ ] Evaluate additional frameworks and periodically repeat measurements.

## License

[MIT](LICENSE)
