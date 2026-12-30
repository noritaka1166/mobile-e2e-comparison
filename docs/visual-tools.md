# Airtest and Midscene.js · Mobile specification review · 2026-12-30

[Initial four tools](feature-comparison.md) · [Criteria](comparison-criteria.md) · [Scenarios](benchmark-app.md) · [Selection guide](selection-guide.md)

**Scope.** All sources below were accessed on 2026-12-30. Reference releases are [Airtest v1.4.3](https://github.com/AirtestProject/Airtest/releases/tag/v1.4.3) and [Midscene.js v1.21.3](https://github.com/web-infra-dev/midscene/releases/tag/v1.21.3). Tagged code identifies a release. Rolling guides describe the documented workflow and may change independently. This review uses documentation only. Separate [S01 and S16](airtest-smoke.md), [S02–S05](airtest-scenarios.md) and [S06–S08 and S10](airtest-controls.md) reports cover subsequent Airtest runs on both OSes. The Midscene.js reports for [S01](midscene-smoke.md), [S02–S05](midscene-scenarios.md), [S06–S08](midscene-controls.md) and [S10](midscene-display.md) cover device input and screenshots with external location and assertions. Agent behavior remains untested. Unknown means the reviewed sources did not establish support. Not evaluated means a test is needed.

## Choose by the evidence the test needs

- **Stable visual targets without a model.** Try Airtest when a rendered control is identifiable by appearance but has no useful resource ID. Keep reference images, thresholds and screen configuration with each result. A visual match alone cannot establish enabled state.
- **Natural-language tasks and visual judgments.** Try Midscene.js when a model can inspect a synthetic screen. Measure task planning, locating and assertions separately. Preserve a deterministic check for the business result.
- **Exact IDs or stored values.** Keep the [existing baseline](selection-guide.md) until a candidate checks the same outcome. Adding Poco or a custom app probe changes the stack. Record the adapter and version before comparing results.

## Setup and device coverage

| ID | Airtest | Midscene.js |
| --- | --- | --- |
| BAS-01 · Project | [AirtestProject](https://github.com/AirtestProject/Airtest/tree/v1.4.3), [Apache 2.0](https://pypi.org/project/airtest/) | [web-infra-dev](https://github.com/web-infra-dev/midscene/tree/v1.21.3), [MIT](https://www.midscenejs.com/data-privacy) |
| BAS-02 · Language | Python scripts and .air projects | JavaScript/TypeScript SDK and Midscene Test YAML |
| BAS-03 · App UI | Image recognition for rendered game and app interfaces. Poco is a separate hierarchy library. | Android guide covers native and hybrid interfaces. iOS uses WDA. Per-framework semantic access for Flutter, React Native and WebViews is unknown. |
| ENV-01 · Host | Python package, Android ADB or iOS WebDriverAgent (WDA). AirtestIDE is optional. | Node-based SDK or runner. Connect Android via ADB and iOS via reachable WDA. A working remote WDA endpoint can be supplied. |
| ENV-02 · Devices | Android and iOS device paths documented, including USB iOS. Exact emulator, Simulator and OS-version matrix unverified. | Android USB or wireless ADB. Emulator matrix unverified. iOS physical devices and Simulators documented. |
| DX-01 · Authoring | Connect a device and record image templates or write Python steps. | Configure a target and model for agent steps, then author YAML cases or SDK calls. First-pass effort unmeasured for both tools. |

Sources for this group: [Airtest introduction](https://airtest.doc.io.netease.com/en/IDEdocs/airtest_framework/0_airtest_info/), [tagged setup and Poco distinction](https://github.com/AirtestProject/Airtest/blob/v1.4.3/README.md), [Android driver](https://github.com/AirtestProject/Airtest/blob/v1.4.3/airtest/core/android/android.py), [iOS driver](https://github.com/AirtestProject/Airtest/blob/v1.4.3/airtest/core/ios/ios.py), [Midscene Android setup](https://www.midscenejs.com/platforms/android.md), [iOS setup](https://www.midscenejs.com/platforms/ios.md), [SDK reference](https://www.midscenejs.com/reference) and [test runner](https://www.midscenejs.com/midscene-test/running).

## Finding controls and interacting

| ID | Airtest | Midscene.js |
| --- | --- | --- |
| SEL-01 · Locators | Template images and absolute or relative coordinates. No Poco behavior credited to core. | Natural-language visual location. Web XPath caching is excluded from mobile coverage. |
| SEL-02 · Matching | find_all returns image matches. Repeated identical buttons need a disambiguation rule. | Prompts can describe position and context. Exact duplicate counts, regex and programmatic enabled checks on mobile remain unknown. |
| WAIT-01 · Waiting | wait polls for a template with a configurable interval and timeout. | waitFor polls a model-evaluated condition. The SDK also exposes a post-action readiness hook. |
| WAIT-02 · Dynamic UI | Wait for a specific rendered result. Transient loading detection is untested. | Describe the desired visible state and bound the wait. Count repeated inference calls. |
| WAIT-03 · Timeouts | Missing template can raise TargetNotFoundError. Disabled-button behavior is untested. | waitFor throws on timeout. Disabled-button behavior and false passes are untested. |
| ACT-01 · Actions | touch, swipe and text. Text input defaults to sending Enter, so disable it for explicit S01 submission. | tap, input, scroll and composite act. Android and iOS also expose launch, terminate and home controls. |
| LOC-01 · Unicode | text documents Unicode support. Exact S08 byte preservation is untested. | Device-specific input strategies. S08 text, emoji and stored bytes are untested. |

Sources for this group: [Airtest tagged API](https://github.com/AirtestProject/Airtest/blob/v1.4.3/airtest/core/api.py), [image matching](https://github.com/AirtestProject/Airtest/blob/v1.4.3/airtest/core/cv.py), [Midscene Test nodes](https://www.midscenejs.com/midscene-test/builtin-nodes), [Agent API](https://www.midscenejs.com/reference), [Android SDK](https://www.midscenejs.com/sdk/android.md) and [iOS SDK](https://www.midscenejs.com/sdk/ios.md).

## Evidence, infrastructure and measurements

| ID | Airtest | Midscene.js |
| --- | --- | --- |
| VIS-01 · Capture | snapshot supports file output, quality and size options. | Device screenshots and report images. Verify capture format and scale before S07. |
| VIS-02 · Comparison | Template confidence thresholds support lookup. Baseline management, masks and exact fixture diffs unknown. | A visual assertion can evaluate a prompt. Exact pixel diffs, masks and baseline updates unknown. |
| REP-01 · Reports | HTML generated from run logs. | HTML execution reports with exportable JSON and images. |
| REP-02 · Diagnostics | Logged steps and images. S16 failure contents unverified. | Report steps, timing and screenshots. S16 failure contents unverified. |
| CI-01 · Execution | airtest run plus report generation. The tagged runner includes nonzero failure exits. | midscene-test documents zero on success and one for case or lifecycle errors. Hosted CI untested. |
| CLD-01 · BrowserStack | Direct App Automate route unknown. | Direct App Automate route unknown. A WDA connection alone does not establish provider integration. |
| DISP-01 · Sizes | S10 template reuse across sizes not evaluated. | S10 goal reuse across sizes not evaluated. |
| PERF-01 · Runtime | Not evaluated. Record template preparation separately. | Not evaluated. Separate model latency and cache state. |
| PERF-02 · Reliability | Not evaluated. Check wrong-image matches with negative controls. | Not evaluated. Count false passes, misses and model errors separately. |

Sources for this group: [Airtest CLI](https://airtest.readthedocs.io/en/latest/), [runner code](https://github.com/AirtestProject/Airtest/blob/v1.4.3/airtest/cli/runner.py), [HTML report code](https://github.com/AirtestProject/Airtest/blob/v1.4.3/airtest/report/report.py), [Midscene reports](https://www.midscenejs.com/consume-report-file), [runner exits](https://www.midscenejs.com/midscene-test/running) and [BrowserStack overview](https://www.browserstack.com/docs/app-automate/api-reference/introduction?fw-lang=python).

## AI-01, AI-02 and SEC-01 · Model boundaries

| Operation | Evidence and implication |
| --- | --- |
| Airtest template match and coordinate action | Local image matching and device commands do not require a generative model. Template preparation is authoring work. An official MCP or AI repair workflow was not established here. |
| Midscene device control | Launch and system-key nodes take explicit arguments. These commands alone do not establish a model-free end-to-end path for locating controls and verifying results. |
| Midscene agent and coding assistants | The [MCP retirement notice](https://www.midscenejs.com/mcp.md) directs coding assistants to [Skills and platform CLIs](https://www.midscenejs.com/skills.md). A coding agent may still use a model to interpret screenshots. [AI steps](https://www.midscenejs.com/data-privacy) send screen data and instructions to the configured model provider. Use synthetic, non-sensitive fixtures. |
| Midscene replay | The [cache guide](https://www.midscenejs.com/caching) distinguishes cached task plans from web-only XPath location caching. A failed plan may trigger new planning. The fallback flow is not written back to the original plan entry. A plan hit does not establish offline mobile replay or persistent self-repair. |

## First verification gates

1. **S01 and S16.** Execute valid and rejected login, then deliberately expect Wrong home after verifying Home. Report wrong outcomes and capture failures. Use separate authoring and run budgets.
2. **S02 and S06.** Require exact duplicate counts, correct second-button selection and zero disabled activations. Record a blocked assertion if only pixels are available. Do not silently substitute a coordinate for an enabled-state check.
3. **S07 and S08.** Check lossless native-size captures before using the [shared checker](../tests/compare-s07.mjs). A screenshot of the input cannot establish stored UTF-8 bytes.
4. **S19.** Separate live planning, cached planning and fallback. Count locator and assertion calls even on plan hits. Report provider, model, version, tokens and billed cost under the [methodology](methodology.md). Keep these runs out of the four-tool latency tables.
