# Evaluation methodology

## Scope and evidence

Keep three evidence types separate: specification/documentation, functional verification, and measured performance. A documentation claim does not mean a local test passed. Prefer official docs, release notes and tagged source, with version and date. Identify an adapter, driver, plugin or external library by name and version.

Classify feature support independently from verification:

| Support | Meaning |
| --- | --- |
| Native | Built into the framework or its required official platform engine |
| Official extension | Optional official plugin or integration |
| External/custom | Community library, custom code or external tooling |
| Unsupported | Evidence confirms it cannot be performed in the stated scope |
| Unknown | Insufficient evidence |

Verification states: not evaluated, documented only, passed, failed, blocked, not applicable. A failed test is not automatically proof that a feature is unsupported. A blocked cloud trial (e.g. unavailable account) is not a failure or unsupported claim.

Cloud providers: separately record official integration, documented custom execution, experimentally verified custom execution, unsupported or unknown; distinguish emulator and physical device, supported OS, required plan and setup. Never claim a provider was tested without an actual run.

## Fair comparison

- Use the same app commit, equivalent build configuration, test data, backend fixture, OS and device profile per cohort.
- Prefer stable accessibility IDs for common baseline workloads. Test alternative locators as separate scenarios.
- Match expected outcomes, not necessarily identical API calls. Use ordinary recommended APIs; report framework-specific setup, waits and any workaround.
- Test deterministic non-AI capabilities first. Compare AI-assisted execution and replay separately; record model and versions, cache state, external calls and charges.
- Compare OS/device cohorts separately. Do not combine simulator/emulator and physical device results into a single average.
- Test both pristine app state and explicit retained-state scenarios. Keep permissions, locale, network, animations, orientation, font scaling and app data predictable.
- Pin framework, driver, runtime, SDK and app versions. Record host OS/CPU/RAM, device model/OS/ABI, build and run commands.
- Keep Docker optional; baseline local environment should be usable without Docker.
- Avoid paid service runs without explicit approval; if blocked, mark as such.

## Performance protocol (initial proposal)

Use a monotonic clock on the host. Define the clock boundaries and collect raw samples before aggregation. Separate dependency installation/build/device boot, test runner startup, session initialization, app startup, individual operations and total wall-clock execution. Include framework teardown consistently in total time, with setup/teardown metrics separately.

Start with a 5-run pilot per scenario/framework/device to validate instrumentation, then perform 5 warm-up runs (reported separately) and at least 30 measured repetitions for latency. Use 100 first-attempt executions for reliability when practical; increase sample size before interpreting P99 or rare failures. Record the actual sample size and any deviations.

Cold runs use a fresh runner/session and a documented reset condition; if booting the device, record boot time independently. Warm runs reuse the specified device/session configuration where supported. Alternate or randomize framework order per cohort to reduce thermal and background-load bias. Avoid concurrent jobs on the same host during single-device measurements.

Report median (P50), P95, min/max, mean, sample standard deviation, sample count and failures. State the percentile method (nearest-rank), measurement units, and uncertainty when sample sizes are small. P99 is optional and should not be presented as robust at small sample sizes. Report retry-disabled first-attempt success rate and retry-enabled performance separately. Preserve timeouts and failures in raw data; latency summaries of successful runs must be explicitly labeled. Record timeout duration separately; never silently drop failed runs. Track false passes with negative controls.

For parallel tests report device count, wall-clock time, throughput and failures; compare identical device pools. For resource usage state sampling interval, process scope and measurement tool; report host and device metrics separately.

## Visual comparisons

Capture baseline and candidate with identical app state and device configuration. Start with deterministic fixture screens and fixed animation/data. Evaluate unchanged screens, known small color changes, shifted elements, and masked dynamic regions. Measure false positives and false negatives when the expected result is known. Record matching algorithm, threshold, baseline dimensions, diff image and any normalization. Compare same-device baselines separately from cross-device layouts; pixel equality across different sizes is not a general requirement.

## Reporting

Keep raw structured data (CSV or JSON/JSONL) and sanitized evidence alongside a human-readable summary. Suggested fields: run_id, timestamp, scenario_id, criterion_id, framework, version, driver, platform, device, app_commit, mode, iteration, duration_ms, status, retry_count, error_category, artifact_path, config_ref. Include environment metadata for each run batch and source URLs with access date for documented claims.

Use framework-native reports and a common aggregation format where available. Record whether JUnit, HTML, JSON, Allure, screenshot, video or trace requires a separate tool. Do not claim a native feature just because a custom converter can provide it.

Publish versioned comparative reports, including unsupported, unknown, blocked and failed cases. Do not calculate an overall winner from unweighted feature counts. Recommendations should be use-case-specific.

The initial protocol is a proposal, not a completed benchmark. Adjust it through documented changes before recording results.

## S04 command-time pilot

For the first PERF-02 pilot, [run five rounds](../scripts/pilot.mjs) on one dedicated booted device per OS. Use fixture seeds 0 through 4 in order, rotating the starting framework by one each round. Keep Appium server and device services running. Start a fresh runner per attempt, stop the app process and retain installed data. No retries or warm-ups. Use Node hrtime from just before spawning the scenario shell through exit, including fixture reads, reset, logging, runner, session, app launch, assertions and teardown. Exclude installation, build, device boot and server startup. This measures command cost only. Record every attempt, abort on missing completion status, and inspect failures before interpreting results. Report successful durations separately. Delay, order and cache state vary together in this pilot.

The Android isolation check uses a new read-only boot per tool after observing driver failures in the shared pilot. Run five consecutive seeds for each framework in the original first-round order. Record position 1 for a single-tool round and store these samples separately. Changes to order and service state prevent a causal attribution.

## S04 isolated command benchmark

Use the pilot clock boundaries and reset rules with a separate boot, installation and local server per tool and OS. Run Android in Mobilewright, Appium, Maestro, e2e order and rotate by two for iOS. Record one first command (seed 0), five warm-ups (0–4), then 30 measured commands (six cycles of 0–4). Keep all exit statuses and separate phases. A warm device retains services and app data between fresh runner processes. Compare the first command with measured seed 0 when discussing startup. This design measures command latency and observed first-attempt outcomes. It does not estimate rare failures or individual action times.

## S01 and S05 paired command benchmark

Use the S04 pilot clock and reset rules. Keep one freshly provisioned device per OS and framework for 40 rounds. Each round runs valid login and list selection in separate shell commands. Start with login and reverse the order each round. Validate each single-case status against the runner record before continuing. Report rounds 1–5 as pilot (including initial driver setup), 6–10 as warm-up and 11–40 as measured. Each measured case goes first 15 times. Keep failed attempts and do not retry. Android order is Appium, e2e, Mobilewright, Maestro. Rotate by two for iOS. Device services and data can persist across scenarios.
