# Agent instructions

## Purpose
Maintain an independent, reproducible comparison of mobile E2E frameworks. Do not optimize results to favor a framework.

## Workflow
- Read README.md, docs/comparison-criteria.md, docs/methodology.md, and docs/benchmark-app.md before implementing evaluation work.
- Keep changes scoped to the assigned criterion or scenario. Use stable criterion and scenario IDs.
- Keep English as the canonical documentation language and update README.ja.md when the overview changes.
- Check existing work before adding files or dependencies. Do not overwrite user changes.
- Prefer official documentation, tagged source code, and release notes; record the URL, framework version, and access date for each claim.
- Distinguish documented support from verified behavior. Never fabricate a result or infer support from an unrelated platform.
- Mark untested cases as not evaluated, and distinguish unavailable infrastructure from unsupported features.
- Keep test scenarios and assertions equivalent across frameworks; document necessary adaptations. Do not silently omit failed runs.
- Separate deterministic and AI-assisted execution, including cache state and model costs. Never include tokens, credentials, personal data, or private screenshots in artifacts.
- Respect the local environment: Docker is not required for the baseline. Do not install system software or use paid services without authorization.
- Record software and device versions; retain raw logs and measurements. Keep generated artifacts out of source control unless deliberately included as sanitized evidence.
- Before marking a task complete, run relevant checks, verify links and paths, and document limitations. Do not commit, push, publish, or change repository settings unless requested.

## Planned layout
- docs/: scope, methodology, scenarios, and versioned reports.
- apps/: benchmark app source.
- tests/<framework>/: tool-specific implementations.
- scripts/: environment capture and measurement utilities.
- results/: sanitized results and provenance.
