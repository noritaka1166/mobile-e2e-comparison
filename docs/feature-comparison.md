# Mobile E2E feature comparison

[Separate review of Airtest and Midscene.js](visual-tools.md) · Documentation only.

[Criteria](comparison-criteria.md) · [Methodology](methodology.md) · [Scenarios](benchmark-app.md)

First documentation review of all 22 P0 criteria, accessed **2026-12-29**. Scope is deterministic Android and iOS testing. No device, CI or cloud runs were performed. AI goals and replay are covered in a [separate documentation review](ai-comparison.md).

**How to read the tables.** Each column uses the version references below. Source links accompany each group. Unqualified capabilities are documented only, using the framework or its required engine. Optional integrations and external tools are named separately. **Unknown** means insufficient evidence. **Not evaluated** means a run is needed. Examples are selective. Omissions do not establish lack of support.

## Version references

| Tool | Reference release or package | Evidence boundary |
| --- | --- | --- |
| Appium | [Server 4.1.0](https://github.com/appium/appium/releases/tag/appium%404.1.0), [UiAutomator2 10.13.0](https://github.com/appium/appium-uiautomator2-driver/releases/tag/v10.13.0), [XCUITest 13.16.1](https://github.com/appium/appium-xcuitest-driver/releases/tag/v13.16.1) | Android and iOS use separate drivers. Client and test runner versions remain open. |
| Maestro | [CLI 2.14.0](https://github.com/mobile-dev-inc/maestro/releases/tag/cli-2.14.0) | Local CLI unless a cloud service is named. |
| Mobilewright | [1.5.0](https://github.com/mobile-next/mobilewright/releases/tag/v1.5.0) | Mobilewright Test and its bundled device tooling. |
| e2e | [Runner 0.26.1](https://raw.githubusercontent.com/e2e-inc/e2e/main/packages/e2e/package.json), [mobile 0.13.1 and agent-device 0.22.9](https://raw.githubusercontent.com/e2e-inc/e2e/main/packages/mobile/package.json) | Package manifests on main, read on the access date. Use explicit locators and assertions without a model. |

These are review references, not a tested dependency set. The vendor guides are rolling publications unless a tag is linked. They describe behavior as documented on the access date and may differ from the listed release. Pin clients, optional packages and device images before reproducing results.

## Setup and scope

| ID | Appium | Maestro | Mobilewright | e2e |
| --- | --- | --- | --- | --- |
| BAS-01 · Project | [Apache-2.0](https://github.com/appium/appium) | [Apache-2.0](https://github.com/mobile-dev-inc/maestro) | [Apache-2.0](https://github.com/mobile-next/mobilewright) | [Apache-2.0](https://github.com/e2e-inc/e2e) |
| BAS-02 · Authoring | Client bindings including Python and Java | YAML flows, JavaScript helpers | TypeScript or JavaScript | TypeScript tests with explicit screen locators |
| BAS-03 · App UI | Native and hybrid via platform drivers. Separate Flutter drivers listed | Native, React Native and Flutter semantics | Native, Flutter guide and embedded WebViews | Native IDs, React Native testID and Flutter semantics. Mobile DOM access unknown |
| ENV-01 · Host | macOS, Linux or Windows server, Node.js and npm. Android SDK/JDK or Mac with Xcode for iOS | Java 17+, macOS, Linux or Windows CLI. Xcode for iOS | Node 22.12+. Android SDK/JDK 11+ on Mac or Windows 11, Linux guide uses Docker. iOS requires macOS 13+ and Xcode | Node 24.8+ or 22.22.3+ on Node 22. Android SDK or Xcode for iOS |
| ENV-02 · Local devices | Android emulator and hardware, iOS Simulator and provisioned hardware | Android emulator and hardware, iOS Simulator. Local physical iOS unknown | Android emulator, iOS Simulator and USB devices | Android emulator, iOS Simulator and connected phones |
| DX-01 · First test | Install server, driver and client, start session | Install CLI, write a YAML flow, run maestro test | npm init mobilewright@latest scaffolds a project and checks devices | Select Mobile in setup, run e2e doctor and open the app in a test |

**Setup sources** · Appium [requirements](https://appium.io/docs/en/latest/quickstart/requirements/), [clients](https://appium.io/docs/en/latest/ecosystem/clients/), [drivers](https://appium.io/docs/en/latest/ecosystem/drivers/), [Android](https://appium.io/docs/en/latest/quickstart/uiauto2-driver/), [iOS](https://appium.github.io/appium-xcuitest-driver/latest/) · Maestro [installation](https://docs.maestro.dev/maestro-cli/how-to-install-maestro-cli.md), [platform and command index](https://docs.maestro.dev/llms.txt), [Android](https://docs.maestro.dev/get-started/supported-platform/android), [iOS](https://docs.maestro.dev/get-started/supported-platform/ios) · Mobilewright [installation](https://mobilewright.dev/docs/), [WebViews](https://mobilewright.dev/docs/guides/webviews) · e2e [quickstart](https://e2e.com/docs/quickstart), [mobile](https://e2e.com/docs/mobile), [CI runtimes](https://e2e.com/docs/ci).

OS version ranges, signing details, release cadence, commercial support terms, IDE completion, setup time and test size remain open. The scaffold command is for discovery. Freeze the generated dependencies before timing.

## Finding and interacting with elements

| ID | Appium | Maestro | Mobilewright | e2e |
| --- | --- | --- | --- | --- |
| SEL-01 · Locators | Android resource ID, iOS accessibility ID, XPath and driver-specific strategies | Text, ID, relative position, point | Test ID, role, text, placeholder | Test ID, role, text, native device locator |
| SEL-02 · Matching | Driver queries, multiple results and enabled state | Text and ID use regex. Index and enabled filters | Role with name, first match, visibility and enabled checks | Exact text by default, substring option, regex, first/nth and visible filters |
| WAIT-01 · Waiting | WebDriver implicit lookup timeout. Explicit polling via client libraries | assertVisible retries for up to 7 s | Actions check visibility, stability and enabled state. Assertions retry | expect retries until success or timeout |
| WAIT-02 · Dynamic UI | Poll for the expected UI condition in the client | extendedWaitUntil for visibility, waitForAnimationToEnd for movement | Locator waitFor or retrying assertion | Retry a locator assertion on the resulting UI |
| WAIT-03 · Timeouts | Lookup and client wait limits differ. Check enabled state separately | extendedWaitUntil accepts milliseconds. Use an enabled selector for disabled controls | Default action limit 5 s. Separate assertion and test limits | Test timeout configurable. Disabled-action cutoff unknown |
| ACT-01 · Actions | WebDriver click, send keys, clear and pointer actions | tapOn, doubleTapOn, longPressOn, swipe, scroll, inputText, eraseText | tap, doubleTap, longPress, fill | tap, doubleTap, swipe, fill. Mobile guide excludes scrollIntoView |
| LOC-01 · Unicode | Japanese and emoji round trip unknown | Android inputText documents Japanese and emoji since 2.7.0 via an input method. iOS parity unknown | Japanese and emoji round trip unknown | Japanese and emoji round trip unknown |

**Interaction sources** · Appium [WebDriver](https://appium.io/docs/en/latest/reference/api/webdriver/), [Android driver](https://raw.githubusercontent.com/appium/appium-uiautomator2-driver/v10.13.0/README.md), [iOS locators](https://raw.githubusercontent.com/appium/appium-xcuitest-driver/v13.16.1/docs/reference/locator-strategies.md), [Python example](https://appium.io/docs/en/latest/quickstart/test-py/), [Selenium client waits](https://www.selenium.dev/documentation/webdriver/waits/) · Maestro [selectors](https://docs.maestro.dev/reference/selectors/core-selectors.md), [state](https://docs.maestro.dev/reference/selectors/state-selectors.md), [assertVisible](https://docs.maestro.dev/reference/commands-available/assertvisible.md), [waits](https://docs.maestro.dev/maestro-flows/flow-control-and-logic/wait-commands.md), [input](https://docs.maestro.dev/reference/commands-available/inputtext.md) · Mobilewright [locators](https://mobilewright.dev/docs/guides/locators), [actions](https://mobilewright.dev/docs/guides/actions), [auto-waiting](https://mobilewright.dev/docs/guides/auto-waiting), [timeouts](https://mobilewright.dev/docs/test/timeouts) · e2e [screen](https://e2e.com/docs/reference/screen), [assertions](https://e2e.com/docs/core-concepts), [mobile restrictions](https://e2e.com/docs/mobile).

The 7 s assertion limit and 5 s action limit apply to different operations. For S06, record missing and disabled cases separately with matched deadlines. S08 must read back the stored value on both platforms.

## Visual checks, reports and infrastructure

| ID | Appium | Maestro | Mobilewright | e2e |
| --- | --- | --- | --- | --- |
| VIS-01 · Capture | Screen and element screenshot endpoints | takeScreenshot and failed-step images | Screen buffer or file, PNG or JPEG | Failure screenshot and semantic tree |
| VIS-02 · Image comparison | Official Images plugin exposes compareImages. Baseline management unknown | assertScreenshot compares a reference image with a configurable match threshold, default 95% | Built-in baseline comparison unknown | Built-in mobile baseline comparison unknown |
| REP-01 · Reports | Select a client test runner for suite reports | JUnit XML, HTML and detailed HTML | Interactive HTML report | JSON and optional JUnit XML |
| REP-02 · Diagnostics | Server logs and driver errors. Failure capture depends on runner | Logs and failed-step screenshots | HTML error details and screenshots | Trace page, failure screenshot and app logs |
| CI-01 · Execution | Run server and client suite on a provisioned host | Local maestro test CLI. Separate Maestro Cloud GitHub Action | npx mobilewright test and CI setup guide | npx e2e run and GitHub Actions guide. Set --retries 0 for first attempts |
| CLD-01 · BrowserStack | [Provider integration](https://www.browserstack.com/docs/app-automate/appium) for real Android and iOS devices | [Provider integration](https://www.browserstack.com/docs/app-automate/maestro) for real Android and iOS devices | [Provider driver](https://mobilewright.dev/docs/cloud-providers/browserstack) @browserstack/mobilewright for real devices, requires Mobilewright ≥0.0.53 | [Framework adapter](https://e2e.com/docs/integrations/browserstack) @e2e-dev/browserstack for real Android and iOS devices. [Follow-up review, 2026-12-30](ci-cloud.md) |

**Visual and reporting sources** · Appium [WebDriver](https://appium.io/docs/en/latest/reference/api/webdriver/), [plugin endpoints](https://appium.io/docs/en/latest/reference/api/plugins/) · Maestro [image comparison](https://docs.maestro.dev/reference/commands-available/assertscreenshot.md), [reports](https://docs.maestro.dev/maestro-flows/workspace-management/test-reports-and-artifacts.md), [command and CI index](https://docs.maestro.dev/llms.txt) · Mobilewright [screenshots](https://mobilewright.dev/docs/guides/screenshots), [HTML reports](https://mobilewright.dev/docs/), [CI](https://mobilewright.dev/docs/getting-started/ci) · e2e [debugging](https://e2e.com/docs/debugging), [CI and retries](https://e2e.com/docs/ci).

S07 still needs same-device controls for image changes, masking and diff artifacts. No CI exit codes, provider plans, cloud OS ranges or device availability were verified.

## Outcomes requiring runs

| ID | Verification for all four tools | Planned evidence |
| --- | --- | --- |
| DISP-01 · Screen sizes | Not evaluated | S10 repeats S01 and S05 unchanged on small and large phones and a tablet, separately per OS. |
| PERF-01 · Runtime | Not evaluated | S01 cold and warm samples, separating session setup, launch, actions and teardown. |
| PERF-02 · Reliability | Not evaluated | S04 with identical delay seeds, first-attempt counts, timeouts and failure categories. Record retries separately. |
