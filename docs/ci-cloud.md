# CI, parallel execution and hosted devices · 2026-12-30

[Separate review of Airtest and Midscene.js](visual-tools.md) · Documentation only.

[Criteria](comparison-criteria.md) · [Test setup](../tests/README.md) · [Device scenarios](benchmark-app.md)

**Evidence boundary.** All linked service and framework guides were reviewed on 2026-12-30. The [local stack](s01-smoke.md) is Appium 3.9.1 with UiAutomator2 8.7.3 and XCUITest 12.13.1, Maestro CLI 2.14.0, Mobilewright 1.5.0 and e2e 0.26.1 with mobile 0.13.1. Service documentation is rolling. Compatibility of these exact versions with hosted runners and optional packages remains unverified. No CI job, concurrent device run, remote connection or upload was performed. No provider credentials or paid sessions were used.

## CI-01 and CI-02 · Running in CI

| Tool | Documented route | What this repository needs |
| --- | --- | --- |
| Appium | [Server and driver setup](https://appium.io/docs/en/latest/quickstart/requirements/) plus a client process | Provision a device and start the server on the worker. The [local client](../tests/appium/session.mjs) reads APPIUM_URL. The Node scripts use assertions and process exits. GitHub Actions, GitLab and Jenkins job definitions are custom work here. |
| Maestro | [GitHub Action](https://docs.maestro.dev/maestro-cloud/ci-cd-integration/github-actions) and [generic CI including GitLab and Jenkins](https://docs.maestro.dev/maestro-cloud/ci-cd-integration/generic-ci-platform) use Maestro Cloud and require the Cloud plan | For local CLI execution provision the device on the worker. The installed CLI exposes JUNIT via --format. The wrapper currently collects logs and exit statuses. |
| Mobilewright | [GitHub Actions setup and report artifacts](https://mobilewright.dev/docs/getting-started/ci) | Install the locked packages and provision the target. Preserve per-case output before the next job. Other CI templates were not verified. |
| e2e | [GitHub Actions, GitLab, Bitrise and other CI routes](https://e2e.com/docs/ci) | Configure a mobile target and device. The local runner exposes a junit reporter. The wrapper requests zero retries and keeps traces in the e2e project. |

**Locally checked.** Run `node --test tests/runner-ci.test.mjs` from this Git checkout with Node 24 and Bash. The [offline test](../tests/runner-ci.test.mjs) uses the actual shell runner with stubbed Android device and framework commands. All four branches passed both cases. Two successful commands returned zero. When S02 returned 5, S03 still ran, status.txt retained 5 and 0, separate logs survived, and the wrapper returned 1. This checks exit propagation only. The [real S16 controls](controls-smoke.md) separately exercised a deliberate failure on both OSes.

For a blocking CI smoke job, provision the device as in the [test guide](../tests/README.md) and invoke the scenario wrapper directly, for example `bash tests/run-scenarios.sh appium S02 S03 S04 S05`. Keep intentional failure controls separate. The [paired benchmark](../scripts/paired.mjs) continues after failures and needs a CSV status check. Publish only reviewed, sanitized summaries. Trace files, screenshots, raw logs and credentials must stay out of public artifacts.

## PERF-04, DX-04 and S17 · Parallel execution

| Tool | Documented or locally inspected mechanism | Isolation requirement |
| --- | --- | --- |
| Appium | Schedule independent client sessions. [Android driver](https://raw.githubusercontent.com/appium/appium-uiautomator2-driver/v8.7.3/README.md) and [iOS driver](https://appium.github.io/appium-xcuitest-driver/latest/guides/parallel-tests/) describe port allocation. | Bind each session to its own UDID. On a shared host allocate distinct systemPort on Android and wdaLocalPort on iOS. The current client does not explicitly set those ports. |
| Maestro | [Device selection](https://docs.maestro.dev/maestro-flows/flow-control-and-logic/specify-and-start-devices) and installed CLI help expose --shard-split and --shard-all. | Split a suite across connected devices or repeat it on each. Repeating one flow and splitting different flows measure different workloads. |
| Mobilewright | Installed test help exposes --workers and --shard. [Cloud drivers](https://mobilewright.dev/docs/cloud-providers) can allocate a device per worker. | The [local config](../tests/mobilewright/mobilewright.config.ts) supplies one device ID. Provision separate targets before increasing concurrency. |
| e2e | Installed run help exposes --workers, --shard and --device. [CI guide](https://e2e.com/docs/ci) describes splitting suites. | The [local config](../tests/e2e/e2e.config.ts) names the target by platform. Isolate jobs and device sessions to avoid name collisions. |

CLI checks used maestro test --help, mobilewright test --help and e2e run --help. The [wrapper](../tests/run-scenarios.sh) dispatches one case per process and sets one worker for both TypeScript runners. Splitting that single selected case cannot distribute the suite. For S17, partition the same case list across two dedicated workers, one device each. Compare against one worker running the entire list. Keep separate output directories, disable retries, count failed attempts and report completed cases per elapsed minute and total wall time. No scaling result is available. [Pilot failures](s04-pilot.md) occurred during sequential reuse of one emulator and provide no parallel speed estimate.

## CLD-01–05 and S20 · Cloud coverage

All entries below are documentation only. **Real** means physical Android and iOS devices. **Virtual** means Android emulators and iOS simulators. **Unknown** means no direct route was confirmed in the reviewed sources. It does not rule out custom adapters. No exact OS inventory, entitlement, price, session limit or provider package version was verified.

| Provider | Appium | Maestro | Mobilewright | e2e |
| --- | --- | --- | --- | --- |
| CLD-01 BrowserStack App Automate | [Provider integration](https://www.browserstack.com/docs/app-automate/appium), real | [Provider integration](https://www.browserstack.com/docs/app-automate/maestro/overview), real | [Provider driver](https://mobilewright.dev/docs/cloud-providers/browserstack) @browserstack/mobilewright, real, Mobilewright ≥0.0.53 | [Framework adapter](https://e2e.com/docs/integrations/browserstack) @e2e-dev/browserstack, real |
| CLD-02 Sauce Labs | Provider support for [real](https://docs.saucelabs.com/mobile-apps/automated-testing/appium/real-devices/index.html) and [virtual](https://docs.saucelabs.com/mobile-apps/automated-testing/appium/virtual-devices/) | [Community maestro-runner](https://docs.saucelabs.com/basics/community-frameworks/maestro/), real and virtual. Separate execution engine | [Provider driver](https://mobilewright.dev/docs/cloud-providers/saucelabs) @saucelabs/mobilewright-driver, real | Unknown |
| CLD-03 AWS Device Farm | [Managed Appium](https://docs.aws.amazon.com/devicefarm/latest/developerguide/test-types.html) on Android and iOS. [Physical and virtual inventory](https://docs.aws.amazon.com/devicefarm/latest/developerguide/welcome.html). Custom environments list Appium 1–3 depending on host | Unknown | Unknown | Unknown |
| CLD-04 Firebase Test Lab | [FAQ](https://firebase.google.com/docs/test-lab/troubleshooting?hl=en) makes no commitment to Appium support | Unknown | Unknown | Unknown |
| CLD-05 Other examples | Not reviewed | [Maestro Cloud](https://docs.maestro.dev/maestro-cloud), hosted parallel flows. Physical coverage unverified | [Mobile Next Cloud and TestingBot](https://mobilewright.dev/docs/cloud-providers). TestingBot lists real and virtual | [Other mobile providers](https://e2e.com/docs/mobile) include TestMu and E2B for Android |

**S20 candidate.** BrowserStack has a documented real-device path for each tool. Start with the same Android APK and S01 valid login, record provider versions and device model, and verify launch arguments and selectors before comparing results. The current shell runner resets a local device via adb or simctl, so a remote adapter must also replace that step. The [iOS build](../apps/README.md) targets Simulator only. A signed device IPA is required for the [e2e BrowserStack route](https://e2e.com/docs/integrations/browserstack), where every worker slot leases a device per target and billing can start before a test runs. Confirm plan capacity and authorization before provisioning any sessions.
