# Native benchmark app v1

[Scenario inventory](benchmark-app.md) · [Shared fixture](../apps/fixtures/baseline-v1.json) · [Measurement protocol](methodology.md)

[Native implementations](../apps/README.md) for the ten P0 scenarios. See the [S01 report](s01-smoke.md) for login and [S02–S05](scenario-smoke.md) for matching, waits and scrolling. See [S06–S08 and S16](controls-smoke.md) for timeout behavior, visual comparisons, input and failure diagnostics. [S10](display-smoke.md) repeats login and scrolling across display profiles. No external accounts, network services, AI models or test framework SDKs are required by the app.

## Build and reset

- Use application ID and bundle ID `org.mobilee2e.benchmark`. Package the same UTF-8 JSON file in both builds. Log the fixture version and record its SHA-256 alongside the app revision in the run manifest. Reject unknown versions.
- Use Android resource IDs and iOS accessibility identifiers with the short names below. Android clients may qualify IDs with the package name. Preserve spoken labels independently. Prefer platform text fields, buttons and scrollable lists with reusable rows.
- Start each isolated run with a fresh process. Read Android intent extras or iOS launch arguments (`-key value`) once at startup. Keys are `scenario`, `variant` and `seed`. Defaults are S01, base and 0. Reject invalid combinations with a visible `config_error`. Never start a different scenario silently.
- Keep v1 state in memory. Backgrounding preserves state. Restarting clears it, including input, scroll position, pending work and counters. Warm runner sessions still restart the app. If a runner cannot pass arguments, use the same preconfigured launch mechanism for every tool in that cohort and document it.
- Use English, light mode, portrait and default text scale. Keep every action reachable on small phones with the keyboard open. Record the keyboard and disable autocorrection. Use the fixture deadline per wait, with test retries disabled. Record any driver floor or unavoidable override.

## Observable acceptance checks

Each scenario opens directly on its starting screen. S10 and S16 reuse existing routes. Run negative controls separately from successful latency samples.

| ID | Start and action | Required observation |
| --- | --- | --- |
| S01 | Enter the fixture user and code into login_user and login_code, tap login_submit. | home_title reads “Home”. In a fresh run with invalidCode, login_error reads “Invalid code” and home_title is absent. |
| S02 | Show the three duplicateLabels in order on choice_a, choice_b and choice_c. Select the second exact “Open” inside group_b. | Two exact matches and three prefix matches. choice_b is enabled. choice_result reads “B” after tapping. Other buttons return “A” or “C”. |
| S03 | Start the timer when delay_ready first appears. Immediately request a tap on delayed_button without sleeping. | Button absent until buttonDelayMs elapses, then enabled. delay_result changes from “Pending” to “Done” only on tap. |
| S04 | Tap fetch_button once. A local mock resolves after the seeded delay below. | loading disappears and fetch_result reads “Loaded” with fetch_count equal to “1”. Verify loading onset in app instrumentation so a slow polling client cannot miss a short transient. |
| S05 | Start at the top of the list. Scroll until row_087 is visible and tap it. | detail_id reads “087” and detail_title reads “Item 087”. Opening the adjacent row must yield its own number. |
| S06 | Run variants missing and disabled separately. Request a tap on blocked_button under the common deadline. | Missing has no matching node. Disabled has a visible disabled node. Expect a timeout and blocked_count remaining “0”. Record immediate rejection, false success and timeout separately. |
| S07 | Capture visual_panel twice in base, then once each in color and shift with the same device settings. | The unchanged pair matches. Each changed pair differs inside the panel. Preserve the original captures and report any missed change or false alarm. |
| S08 | Enter the fixture input in unicode_input and tap unicode_save. | unicode_value displays the saved text. unicode_bytes displays its lowercase UTF-8 hex without separators. Compare both to the original fixture to detect normalization or dropped joiners. |
| S10 | Launch S01 and S05 separately on small and large phones and a tablet for each OS. | Both original assertions pass without selector or action changes. Record profile, OS, density and any adaptation separately. |
| S16 | Launch S01 with valid input. Confirm home_title reads “Home”, then deliberately expect “Wrong home”. | Runner reports the wrong-title assertion as failed. Preserve its exit status and available diagnostics. A setup failure does not satisfy this control. |

## Reproducibility details

- S04 uses a cyclic schedule. For nonnegative integer seed `s`, use zero-based index `s % responseDelaysMs.length`. Use the same seed sequence starting at 0 for each tool and each phase. The five-run pilot covers all delays. Use a monotonic timer and record actual elapsed time separately from requested delay.
- S05 generates consecutive numbers from `first` for `count` entries, padded to three digits. Update IDs when rows are recycled. On Android declare each resource ID at build time. Never use the current viewport index as identity.
- S07 renders a white 200 × 200 dp/pt panel with a solid 64 × 64 dp/pt square at (68, 68) relative to its top left. Use sRGB baseColor, substitute changedColor only for color, and add shiftX dp/pt only for shift. Exclude system chrome by cropping to the same panel bounds. Label external cropping separately from native element capture.
- Only S06 accepts missing or disabled and requires one of them. Only S07 accepts color or shift in addition to base. All other routes accept base only. Only S04 accepts a nonzero seed.
- Before timing, verify the expected IDs, initial states, transitions and negative controls independently on each OS. Record app defects separately from tool failures. Follow the measurement protocol for repetitions and raw evidence.
