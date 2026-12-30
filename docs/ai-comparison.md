# AI-assisted mobile testing · 2026-12-30

[Separate review of Airtest and Midscene.js](visual-tools.md) · Documentation only.

[Criteria](comparison-criteria.md) · [Methodology](methodology.md) · [S19 scenario](benchmark-app.md) · [Deterministic benchmark](paired-benchmark.md)

## Scope and evidence

All external guides below were accessed on 2026-12-30. The [local reference stack](s01-smoke.md) at commit `081be84143be34caaf71d1503c0412dcf7688253` uses Appium 3.9.1, Maestro CLI 2.14.0, Mobilewright 1.5.0 and e2e 0.26.1 with @e2e-dev/mobile 0.13.1. Online guides change independently of releases. Optional MCP packages were not installed or version-tested for this review. Unknown means the reviewed sources did not establish the capability.

MCP lets a coding assistant use tools to inspect or operate the app. A generated script can later run without that assistant. Replay here means reusing a model's recorded actions. Self-healing means recovering from a stale recorded action during execution and persisting a validated replacement. A retry, an explicit wait or a suggested source edit alone does not meet that definition.

## AI-01 and AI-02 · Where a model participates

| Tool | Authoring with MCP and Codex | Model use during a test | Recorded action replay and repair |
| --- | --- | --- | --- |
| Appium | Optional [Appium MCP server](https://github.com/appium/appium-mcp), [Codex setup](https://github.com/appium/appium-mcp/blob/main/docs/setup.md) and [standalone test generation](https://github.com/appium/appium-mcp/blob/main/docs/generate-tests.md). A coding agent can verify steps against a live app. | The [existing client](../tests/appium/s01.mjs) sends explicit WebDriver commands. The assistant can drive a separate MCP session. | Unknown for this stack. Generating a client test does not establish automatic recovery during its next run. |
| Maestro | [Maestro MCP](https://docs.maestro.dev/get-started/maestro-mcp) exposes a Codex setup and lets an assistant write, run and debug YAML flows. | Experimental [assertWithAI](https://docs.maestro.dev/reference/commands-available/assertwithai.md), [visual defect checks](https://docs.maestro.dev/reference/commands-available/assertnodefectswithai.md) and [text extraction](https://docs.maestro.dev/reference/commands-available/extracttextwithai.md) are explicit AI commands. | Unknown. [AI test analysis](https://docs.maestro.dev/maestro-flows/workspace-management/ai-test-analysis.md) can assist diagnosis. No validated action rewrite was established. |
| Mobilewright | Optional [@mobilewright/mcp](https://mobilewright.dev/docs/guides/mcp-to-ci) supports exploration and conversion into a test. See the [Codex workflow](https://mobilewright.dev/guides/mobile-ui-testing-with-claude-code/). The local codegen command also records taps. | The [existing TypeScript test](../tests/mobilewright/s01.test.ts) uses explicit locators and checks. The assistant can be left out of CI. | Unknown. Recording taps into source is separate from recording and repairing an agent goal. |
| e2e | [Coding agent guide](https://e2e.com/docs/coding-agents) covers Codex, skills and an MCP server that exposes live tools and test lines. | [Agent steps](https://e2e.com/docs/agent-steps) include act, assert, waitFor and extract. The [baseline test](../tests/e2e/s01.e2e.ts) uses explicit actions instead. | [Cache](https://e2e.com/docs/cache) and [self-healing](https://e2e.com/docs/self-healing) document a live handoff for an agent.act recording and a conditional update. This does not automatically repair explicit selectors in source. |

**Local inspection.** Mobilewright codegen help describes tap recording. The installed e2e CLI exposes mcp, --no-cache and --strict-cache. Its packaged docs/cache.mdx, docs/self-healing.mdx and docs/reference/mobile.mdx were reviewed alongside the online guides. These checks confirm the option surface only. No MCP session, app interaction, model invocation or repair was executed for S19.

## CI and data handling

- **Maestro.** [assertWithAI](https://docs.maestro.dev/reference/commands-available/assertwithai.md) uploads the screenshot and assertion to a model. Its default optional setting lets execution continue after a failed AI check. Set `optional: false` when the check must block the build. Retain a deterministic assertion for the expected business result.
- **e2e.** A complete [replay](https://e2e.com/docs/cache) of agent.act can avoid model calls. Agent assertions, waits and extraction still run live. A changed instruction, test name or target can cause a miss. Switching models alone does not invalidate the recording. The [mobile location](https://e2e.com/docs/reference/mobile) combines bundle ID and screen title. Inspect the actual location before relying on it to distinguish fixture screens.
- **Stale and missing are different.** In read-write mode a stale action can hand off to a live agent. A later passing assertion permits a replacement recording. With [strict cache](https://e2e.com/docs/cache), stale recordings can fail with REPLAY_STALE and exit 2. Never-recorded steps, read errors and incomplete recordings can still invoke a model. Strict cache alone cannot enforce offline operation.
- **All tools.** Use disposable devices and synthetic data. Review what a coding assistant receives before granting device access. Exclude raw screenshots, traces, credentials, prompts containing sensitive values and cache files from published artifacts. Separate authoring cost from per-run cost.

## S19 · Proposed controls for AI-03 and SEC-01

**Status for all four tools: not evaluated.** The following protocol separates generated-source quality from execution-time recovery. The previous [S01 timings](paired-benchmark.md) cover explicit scripts only. Model cost, token counts, success rates and latency for S19 are unmeasured.

1. **Authoring track.** Give each assistant the same S01 valid and rejected login requirements and fixture access. Record assistant, model revision, MCP package version, elapsed authoring time and human edits. Review the generated code and run it without the assistant. Require Home after valid login and Invalid code with Home absent after rejection.
2. **Live and replay track.** For a documented agent-action engine, use one valid S01 goal followed by an explicit Home check. Keep the app build, device, test identity and instruction fixed. Use a separate uncached live run, an empty read-write cache to create a recording, then a fresh runner with that recording. For e2e, --no-cache measures live execution and cannot populate the replay cache. Count hits, misses and handoffs separately.
3. **Offline control.** With an isolated local device and model egress blocked, try a complete recording and a missing entry separately. Verify provider traffic and step outcomes before reporting zero model calls. Mark an unobservable call count unknown.
4. **Repair control.** On a separate fixture build change only the submit label, keeping the intended result and starting screen stable. Confirm the recording actually goes stale. If it still matches, classify it as a replay hit. Use independent cache copies for strict and read-write trials. Require a handoff, a passing Home check, an updated recording and a successful next replay to count a persisted repair. Use a deliberately wrong expected title as a negative control and flag any false pass.
5. **Report.** Apply the [sampling rules](methodology.md) per OS and mode. Record model and adapter versions, cache state, attempt status, elapsed time, provider requests, tokens and actual billed amount with currency. Keep failed and blocked attempts visible. Leave unverified capabilities unknown and avoid combining generated-script timings with live-agent timings.
