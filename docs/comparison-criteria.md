# Comparison criteria

This is the initial evaluation backlog, not a feature matrix or a statement of support. Each criterion has a stable ID. P0 is the initial scope; P1 is the next phase; P2 is optional or infrastructure-dependent. See [methodology](methodology.md) for evidence and reporting rules.

| ID | Priority | Criterion | What to record |
| --- | --- | --- | --- |
| BAS-01 | P0 | Project and licensing | Repository, license, release history, support model |
| BAS-02 | P0 | Test languages | Supported programming languages, YAML/DSL, typing and IDE completion |
| BAS-03 | P0 | App technology | Native Android/iOS, Flutter, React Native, hybrid/WebView |
| ENV-01 | P0 | Host OS and prerequisites | macOS, Linux, Windows/WSL, SDKs, runtime, drivers, signing, Docker |
| ENV-02 | P0 | Device support | OS versions, emulator/simulator and physical devices separately |
| ENV-03 | P1 | Installation and reset | Local/remote setup, app install/uninstall, state reset, test build requirements |
| SEL-01 | P0 | Locator strategies | Accessibility ID, resource ID, text, role, XPath, class, coordinates, images |
| SEL-02 | P0 | Matching | Exact/partial, regex, duplicate matches, visible/enabled state |
| SEL-03 | P1 | Hierarchy and scoping | Parent/child/sibling, list indexing, element properties, dump export |
| SEL-04 | P1 | Locator robustness | Missing/stale/offscreen elements, hierarchy changes, retrieval latency |
| WAIT-01 | P0 | Wait semantics | Auto, explicit, implicit, polling, actionability, assertion retry |
| WAIT-02 | P0 | Dynamic UI | Delayed/variable rendering, animations, asynchronous API response |
| WAIT-03 | P0 | Timeouts | Missing element, hidden/disabled element, failure timing and diagnostics |
| WAIT-04 | P1 | Retry policy | Step retry vs entire test retry, configuration, side effects |
| ACT-01 | P0 | Common gestures | Tap, double tap, long press, swipe, scroll, text input, clearing input |
| ACT-02 | P1 | Advanced gestures | Scroll-to-element, drag-and-drop, pinch, multi-touch |
| ACT-03 | P1 | Hybrid interaction | WebView DOM, context switching, native-to-web-to-native |
| VIS-01 | P0 | Screenshot capture | Full screen/element, failure capture, format and artifact ownership |
| VIS-02 | P0 | Screenshot comparison | Baseline/update workflow, diff artifact, thresholds, regions and masking |
| VIS-03 | P1 | Visual robustness | Small color/position changes, font/DPI/size changes, image recognition |
| DEV-01 | P1 | Lifecycle | Launch, terminate, background/foreground, state persistence |
| DEV-02 | P1 | OS interaction | Permission dialogs, notifications, system settings, external apps |
| DEV-03 | P1 | Device configuration | Orientation, keyboard, dark mode, location, deep links |
| DEV-04 | P2 | Special capabilities | Biometric simulation, camera, network conditions, offline mode |
| LOC-01 | P0 | Unicode and input | Japanese, Latin text, emoji and non-ASCII element lookup |
| LOC-02 | P1 | App/device language | Locale changes, translations and stable selectors across languages |
| LOC-03 | P2 | Internationalization | RTL, text expansion, locale-specific formatting |
| DISP-01 | P0 | Screen dimensions | Small/large phone and tablet; unmodified test reuse |
| DISP-02 | P1 | Display configuration | Resolution, DPI, orientation, text scaling, safe areas |
| DISP-03 | P1 | Visual matrix | Per-device baseline or explicitly supported normalization |
| PERF-01 | P0 | Runtime | Cold and warm execution, startup and individual operation durations |
| PERF-02 | P0 | Reliability | First-attempt pass rate, failure categories, retry recovery |
| PERF-03 | P1 | Resources | Host and device CPU/memory where measurable |
| PERF-04 | P1 | Parallel scaling | Throughput, isolation, contention and device provisioning |
| REP-01 | P0 | Reports | Console, HTML, JUnit XML, JSON, Allure integration and extensions |
| REP-02 | P0 | Failure diagnostics | Error message, step duration, screenshot, video, trace, device logs |
| REP-03 | P1 | Aggregation | Multi-device reports, retries, CI artifacts, historical trends |
| DX-01 | P0 | Authoring and setup | Install steps, time to first passing test, clarity and test code size |
| DX-02 | P1 | Maintenance | Helpers, reusable steps, variables, branching, test data, configuration |
| DX-03 | P1 | Inspection | UI tree, inspector, record/playback, generator, interactive debugging |
| DX-04 | P1 | Isolation | Hooks, fixtures, state cleanup, parameterization, sharding |
| CI-01 | P0 | Local and CI execution | Headless where applicable, CLI, exit codes, GitHub Actions |
| CI-02 | P1 | Other CI services | GitLab CI, Jenkins, documented setup and artifacts |
| CLD-01 | P0 | BrowserStack | Official integration vs custom bridge, supported devices and limitations |
| CLD-02 | P1 | Sauce Labs | Same criteria as CLD-01 |
| CLD-03 | P1 | AWS Device Farm | Same criteria as CLD-01 |
| CLD-04 | P1 | Firebase Test Lab | Same criteria as CLD-01 |
| CLD-05 | P2 | Other clouds | Vendor-hosted services, remote device connection, cost and plan constraints |
| AI-01 | P1 | AI functionality | Optional AI authoring, natural-language execution and assertions, MCP/Codex |
| AI-02 | P1 | AI replay | Cache, offline execution, model requirements, fallback and invalidation |
| AI-03 | P2 | AI performance | Live vs replay latency, success, token usage and actual model cost |
| SEC-01 | P1 | Data handling | Secrets, logs, screenshots, external model/cloud transmission and redaction |

## Result record

Each tool/criterion/platform combination should eventually have a record with: criterion ID, framework and version, platform/device, support classification, verification state, date, source URL, reproduction path, observed result, and caveats. An unsupported claim must have evidence; an untested combination remains unknown.

The Appium, Maestro, Mobilewright and e2e baseline takes priority over later candidates. See the [P0 documentation review](feature-comparison.md) for the initial comparison. Device results remain pending.
