# Airtest 1.4.3 · Matching, waits and scrolling · 2026-12-30

[Scenario records](../results/airtest-s02-s05-2026-12-30.csv) · [Threshold records](../results/airtest-threshold-2026-12-30.csv) · [Screen contract](baseline-v1.md) · [Test code](../tests/airtest/scenarios.py)

## Results

Both platforms passed all five checks in the primary run, including the adjacent-row control. **The choice of image threshold changed which row was opened.** A separate experiment with the same templates produced four wrong selections at 0.95. All four selections at 0.99 opened the intended row. Always verify the resulting item independently of the match score.

| Case | Pixel_7 API 36 | iPhone 16 Simulator, iOS 18.4 | What determined success |
| --- | --- | --- | --- |
| S02 · Duplicate buttons | Two visual candidates | Two visual candidates | Two exact and three prefix matches in the button tree, second button enabled, second image hit inside choice_b, final result B |
| S03 · Delayed button | 3 missed scans, 2.968 s lookup | 5 missed scans, 3.620 s lookup | Detected Ready, requested the button immediately and observed Done after tapping |
| S04 · Mock response | 3,251 ms logged | 3,422.23 ms logged | One tap, one request, Loaded, no remaining loading element. Both app logs showed the requested 3,250 ms delay and completion |
| S05 · Row 087 | 7 swipes | 8 swipes | Detail ID 087 and title Item 087 |
| S05 · Adjacent row 088 | 7 swipes | 8 swipes | Detail ID 088 and title Item 088 after a separate launch |

These are single observations on virtual devices. S03 times cover host-side image lookup from detection of Ready. They include capture and polling. They cannot certify the precise render instant or the button's full enabled-state timeline. S04 times come from app instrumentation for seed 3. No other seeds were evaluated. Swipe counts depend on the platform gesture implementation. These checks are excluded from the four-tool command benchmarks.

## S05 · Threshold sensitivity

The [diagnostic](../tests/airtest/threshold.py) reused the original platform-specific templates on a fresh virtual device of the same profile. For each target it restarted the app, tried 0.95 and then 0.99, and recorded the actual detail fields. Both batches exited 1 because each contained two failed selections. No failed case was retried within a batch.

| OS | Target | Opened at 0.95 | Opened at 0.99 |
| --- | --- | --- | --- |
| Android | 087 | 007 | 087 |
| Android | 088 | 008 | 088 |
| iOS | 087 | 037 | 087 |
| iOS | 088 | 038 | 088 |

In the primary 0.99 run, the highest rejected frame score was 0.979970. The diagnostic tested the lower threshold used in [S01](airtest-smoke.md). Similarity is not a probability of correct selection. Changing the crop, font, display or rendering can change both false positives and misses. No universal threshold follows from these eight checks.

The first Android diagnostic stopped before recording a case because the imported scroll helper referenced a device variable local to the main script. We fixed the shared device reference and started the diagnostic on a fresh emulator. The aborted run had a traceback and a header-only CSV. It is excluded from selection counts. The primary runs completed before that refactor.

## Evidence boundary

- Calibration used Android UI Automator XML or iOS WDA source to crop the controls from fixture screenshots. The scored interactions used Airtest tpl matching. The same tree interfaces supplied independent element and text checks. No generative model or Poco was used.
- S02 sorts image matches by vertical position and checks their centers against the bounds of choice_a and choice_b. The tree establishes text and enabled state. The parent group is not asserted separately.
- S03 has a fixed delay during template preparation only. The scored launch uses explicit Airtest waits with a 7 s budget and 0.5 s polling. S04 polls the UI tree for the final state and checks app events filtered by process ID.
- S05 uses the left third of the screen within each target row, trimming eight pixels above and below. It checks each new frame for a match and allows up to 20 upward swipes. The strongest rejected scores and the counts of earlier scores at least 0.95 come from the primary log. Actual incorrect IDs come from the separate diagnostic.
- Repository revision 0cf4a4c224d9aac7e14ca53c29825391a0e84c63 plus working-tree test changes. [S01 binary hashes](s01-smoke.md) matched. Environment and dependencies follow the [Airtest setup](airtest-smoke.md).

## Reproduction

From the repository root, use the Python environment, PLATFORM, DEVICE_ID, loopback proxy exclusions and dedicated device described in the [setup](airtest-smoke.md). Install the benchmark app. Ensure adb is on PATH for Android or WDA is running on the selected iOS Simulator. Run once per OS.

```bash
unset SCENARIO
ref=$(mktemp -d "artifacts/airtest/$PLATFORM-scenarios.XXXXXX")
"$PY" -B -u tests/airtest/scenarios.py "$ref" > "$ref/run.log" 2>&1
cat "$ref/cases.txt"
```

Set SCENARIO to S02, S03, S04 or S05 to limit a new run. For the diagnostic, preserve the S05 reference directory, provision a fresh device with the same profile, update DEVICE_ID and restart WDA if applicable. The command returns a nonzero exit when a selection fails. Inspect the actual CSV and exit status together.

```bash
out=$(mktemp -d "artifacts/airtest/$PLATFORM-threshold.XXXXXX")
status=0
"$PY" -B -u tests/airtest/threshold.py "$out" "$ref" > "$out/run.log" 2>&1 || status=$?
cat "$out/threshold.csv"
echo "$status"
```

Keep local logs and template images private. Publish only reviewed fixture outcomes.
