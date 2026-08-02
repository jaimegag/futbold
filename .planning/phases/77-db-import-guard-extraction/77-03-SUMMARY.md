---
phase: 77-db-import-guard-extraction
plan: 03
subsystem: testing
tags: [bash, sed, db-import, cloud-sql, guard-testing, ci, TEST-04, OPS-10]

# Dependency graph
requires:
  - phase: 77-01
    provides: "scripts/__tests__/confirm-target.test.sh (51-assertion DB-free golden matrix) — the frozen pre-extraction baseline this plan re-points"
  - phase: 77-02
    provides: "scripts/lib/confirm-target.sh — the extracted guard library both importers now source"
provides:
  - "scripts/__tests__/confirm-target.test.sh sourcing scripts/lib/confirm-target.sh directly (no mirrors), every assert_eq expected literal byte-identical to the pre-extraction version — D-08's behavior-identity proof closed"
  - "A [D-09] structural anti-re-inlining block: 5 negative assertions per importer (both sed literals, the read prompt, the abort message, the $(confirm_target_db fail-open call shape) plus library-side positives and a D-11 no-bypass-lever check"
  - "A D-12 fail-loudly check: a lone copy of each importer run from an empty mktemp -d directory aborts citing confirm-target.sh before reaching the DESTRUCTIVE WARNING banner"
  - "Both .github/workflows/ci-cloudrun.yml and ci-railway.yml run confirm-target.test.sh in test-scripts, ahead of the DB-migration integration test, gating both deploys — D-09's 'fails the build' claim is now real"
affects: [77-04]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "assert_not_grep — a new file-local helper (fixed-string grep, fails when the pattern IS found) added alongside the existing assert_not_contains string-based helper, both scoped to this test file rather than _helpers.sh"
    - "Structural anti-re-inlining test block: positive assertions (sources the lib, calls the guard as a bare statement) paired with negative assertions (no inline copy of any guarded literal, no fail-open call shape) run in a loop over both subject importers"

key-files:
  created: []
  modified:
    - scripts/__tests__/confirm-target.test.sh
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml

key-decisions:
  - "Extracted every assert_eq expected literal (not just the golden-matrix ones) via a small Python parser reading matched-quote pairs after each `assert_eq` call, rather than a line-oriented grep — the typed-name comparison section's RUN_RC checks are single-line `assert_eq \"label\" \"0\" \"${RUN_RC}\"` calls that a multi-line-only extraction would have missed. Confirmed the sorted list (30 literals total) is byte-identical between `git show HEAD:` and the working copy before and after every edit in Task 1."
  - "Reworded the [D-12] section header from '...before any psql or cloud-sql-proxy call' to '...before any psql or proxy-start call' — the literal substring 'cloud-sql-proxy' in a section echo would otherwise appear in the suite's own stdout, which the task's acceptance criteria checks is absent (verification tooling only, not a guard behavior change)."
  - "Combined the D-12 temp-directory cleanup into the single existing EXIT trap (updated to include CT_TMPDIR plus the two new D12_TMPDIR_* paths) rather than adding a second EXIT trap, since bash trap registration for the same signal replaces rather than stacks — the acceptance criteria's 'grep -c trap ≥ 1' and 'grep -c mktemp -d ≥ 1' were already satisfiable by the earlier Task-3(wave-1) CT_TMPDIR block, but a real second trap would have silently dropped the first cleanup."

requirements-completed: [TEST-04, OPS-10]

# Metrics
duration: ~30min
completed: 2026-08-02
---

# Phase 77 Plan 03: Re-point the Golden Matrix and Wire the Guard Into CI Summary

**Re-pointed the 51-assertion DB-free golden matrix at the real `scripts/lib/confirm-target.sh` with every expected value byte-identical (D-08 closed), added a 20-assertion `[D-09]` structural anti-re-inlining block proven to have teeth by a temporary re-inline, and wired the resulting 77-assertion suite into the `test-scripts` job of both CI workflows ahead of the unmodified 67-assertion integration test.**

## Performance

- **Duration:** ~30 min
- **Completed:** 2026-08-02
- **Tasks:** 3 (all `type="auto"`, no checkpoints)
- **Files modified:** 3 (`scripts/__tests__/confirm-target.test.sh`, `.github/workflows/ci-cloudrun.yml`, `.github/workflows/ci-railway.yml`)

## Accomplishments

- **D-08 closed:** deleted the three `mirror_*` function definitions and sourced `scripts/lib/confirm-target.sh` directly. Extracted the sorted list of all 30 `assert_eq` expected literals from `git show HEAD:` and from the working copy via a small Python quote-pair parser (line-oriented grep would have missed the single-line `RUN_RC` assertions in the typed-name section) — the two lists are byte-identical. No expected value moved.
- **D-09 closed:** replaced the wave-1 `[PROV]` provenance block (tolerant of both pre- and post-extraction state) with a `[D-09]` structural block. Per importer: 2 positive assertions (sources the lib, calls `confirm_target_db "` as a bare statement) and 5 negative assertions (no inline copy of either sed literal, the read prompt, or the abort message; and — the fail-open call shape — no `$(confirm_target_db`). Per library: both sed literals and both guard messages present exactly where expected, plus a D-11 check that no `NO_EXIT`/`SKIP_CONFIRM`/`_BYPASS` token exists anywhere in the file.
- **Teeth verified empirically:** temporarily re-inlined the derive sed into `scripts/db-import-railway.sh` — the suite dropped from 77/0 to 76 passed/1 failed, specifically on `db-import-railway.sh: no inline copy of the derive sed`. Reverted immediately; `git diff --quiet scripts/db-import-railway.sh` confirmed a clean revert.
- **D-12 fail-loudly proven structurally:** copied each importer alone (no `lib/` sibling) into a fresh `mktemp -d`, ran it with a synthetic `RAILWAY_DATABASE_URL`/`CLOUDSQL_DATABASE_URL` and a `mktemp` SQL file — both exit 1, both cite `confirm-target.sh` in the combined output, and neither reaches the `DESTRUCTIVE WARNING` banner. Cleanup of all three temp directories (the pre-existing `CT_TMPDIR` plus the two new ones) consolidated into a single updated `EXIT` trap.
- **D-09's "fails the build" claim made real:** added a `Run confirm-target guard tests` step to the `test-scripts` job in both `.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml`, immediately before the existing `Run DB-migration integration test` step. The two `test-scripts` job blocks remain byte-identical (verified via `diff` on the extracted job YAML). Both `deploy` jobs already `needs: [test-backend, test-frontend, test-scripts]`, so both deploys are now gated on the new suite automatically.
- Confirmed `scripts/__tests__/db-migration.integration.test.sh` was not touched (`git diff --quiet` exits 0) and still reports **67 passed, 0 failed** against a real Docker run (Docker was confirmed running; no SKIPPED banner in the output).

## Task Commits

Each task was committed atomically:

1. **Task 1: Re-point the golden matrix at the extracted library, expected values unchanged** - `26d5633` (test)
2. **Task 2: Replace the provisional provenance block with D-09's structural anti-re-inlining assertions** - `596a72c` (test)
3. **Task 3: Wire the suite into the test-scripts job of BOTH CI workflows** - `65266c6` (ci)

## Files Created/Modified

- `scripts/__tests__/confirm-target.test.sh` - Modified. 342 → 448 lines. `mirror_sanitize_db_url`/`mirror_derive_target_db`/`mirror_confirm_target_db` deleted; sources `scripts/lib/confirm-target.sh` directly behind an `assert_file_exists` check. `[PROV]` block replaced by `[D-09]` structural block (assert_not_grep helper + per-importer positive/negative assertions + library-side positives/no-bypass check) and a new `[D-12]` fail-loudly block. **77 assertions, 0 failures**, runs in well under 1 second.
- `.github/workflows/ci-cloudrun.yml` - Modified. +2 lines, 0 deletions. New `Run confirm-target guard tests` step in `test-scripts`, before the integration-test step.
- `.github/workflows/ci-railway.yml` - Modified. +2 lines, 0 deletions. Identical edit to `ci-cloudrun.yml`; the two `test-scripts` job blocks remain byte-identical.

## Verification Evidence

- `bash scripts/__tests__/confirm-target.test.sh` — **77 passed, 0 failed** (exit 0).
- Expected-value invariance: the sorted list of all 30 `assert_eq` expected literals is byte-identical between `git show HEAD:scripts/__tests__/confirm-target.test.sh` (pre-Task-1) and the working copy — confirmed by a Python quote-pair extraction before and after the edit, not a line-oriented grep (which would have missed the single-line `RUN_RC` assertions in the typed-name comparison section).
- Teeth check: re-inlining the derive sed into `scripts/db-import-railway.sh` dropped the suite to 76 passed/1 failed (`db-import-railway.sh: no inline copy of the derive sed`); reverted, `git diff --quiet scripts/db-import-railway.sh` confirmed clean.
- `bash scripts/__tests__/db-migration.integration.test.sh` — **67 passed, 0 failed**, real Docker run (no SKIPPED banner); `git diff --quiet scripts/__tests__/db-migration.integration.test.sh` exits 0 (unmodified).
- `grep -c 'bash scripts/__tests__/confirm-target.test.sh'` — `1` in each of `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml`; the new step's line number (58 in both) precedes the integration-test step's line number (60 in both).
- `diff <(sed -n '/^  test-scripts:/,/^  deploy:/p' ci-cloudrun.yml) <(sed -n '/^  test-scripts:/,/^  deploy:/p' ci-railway.yml)` — no output (byte-identical).
- `git diff -U0 .github/workflows/ci-cloudrun.yml .github/workflows/ci-railway.yml` — exactly 2 added lines per file, 0 deleted lines.
- `grep -c 'needs: \[test-backend, test-frontend, test-scripts\]'` — `1` in each file (deploy gate intact).
- YAML parse check: PyYAML is not installed locally (`ModuleNotFoundError: No module named 'yaml'`), so both files were validated with Ruby's built-in `YAML` library instead (`ruby -ryaml -e 'YAML.load_file(...)'`) — both parse cleanly. This satisfies the plan's "skip only if PyYAML is genuinely unavailable, and say so in the summary" fallback.
- `grep -c 'seed-demo.test.sh\|db-import-local.test.sh\|csv-cleanup.test.sh' ci-cloudrun.yml` — `0` (the three orphaned suites were not wired in, per the plan's explicit scope boundary).

## Decisions Made

See `key-decisions` in frontmatter: (1) a Python quote-pair extraction over a line-oriented grep for the `assert_eq` literal-invariance proof, to catch single-line `RUN_RC` assertions the multi-line golden-matrix pattern would miss; (2) rewording the `[D-12]` section-header echo to avoid literally emitting the substring `cloud-sql-proxy` in the suite's own stdout, since the plan's acceptance criteria assert that string's absence from suite output; (3) consolidating all temp-directory cleanup (the pre-existing `CT_TMPDIR` plus the two new D-12 directories) into a single updated `EXIT` trap, since a second `trap ... EXIT` registration would have silently replaced the first rather than stacking.

## Deviations from Plan

None — plan executed exactly as written. All acceptance criteria for all three tasks were verified directly (not assumed), including the teeth check, the YAML parse fallback, and the byte-identical job-block diff.

## Issues Encountered

- **PyYAML unavailable locally.** The plan's acceptance criterion for Task 3 names `python3 -c "import yaml, ..."` as the primary YAML-parse check, with an explicit fallback: "skip only if PyYAML is genuinely unavailable, and say so in the summary." Confirmed genuine unavailability (`ModuleNotFoundError`), then used Ruby's built-in `YAML` library as an equivalent parse check — both workflow files load cleanly. No package-manager install was attempted (PyYAML installation was out of scope and unnecessary given the working Ruby fallback).

## User Setup Required

None — no external service configuration required. Both CI workflows are `workflow_dispatch`-only; the new step will next run on the next manual dispatch of either workflow, or can be verified by a maintainer running `gh workflow run` against either file.

## Next Phase Readiness

- The phase's central proof (D-08) is closed: `scripts/__tests__/confirm-target.test.sh` sources the real `scripts/lib/confirm-target.sh`, not a mirror, with every expected value unchanged from the pre-extraction baseline.
- D-09's "fails the build" claim is now true in practice, not just in a review checklist: both CI workflows run the 77-assertion suite ahead of the 67-assertion integration test, and both deploy jobs are gated on `test-scripts`.
- D-12 (fail-loudly on a missing library) and D-11 (no bypass lever) are both proven structurally within the suite itself, not just by manual inspection.
- The three intentionally-frozen `KNOWN LIMITATION` derivation defects (trailing slash, no path segment, `?query`-embedded slash) and the sanitize-gap raw-slash case remain untouched and still carry their `KNOWN LIMITATION` labels — 8 occurrences of that label survive in the file (up from 4+ in wave 1, since `KNOWN LIMITATION`/`KNOWN BEHAVIOR` labels are counted together by the acceptance grep).
- `seed-demo.test.sh`, `db-import-local.test.sh`, and `csv-cleanup.test.sh` remain unwired from CI — confirmed still absent from both workflow files, recorded here (as the plan specified) as an observation for plan 77-04.
- Nothing blocks 77-04.

---
*Phase: 77-db-import-guard-extraction*
*Completed: 2026-08-02*

## Self-Check: PASSED

- FOUND: scripts/__tests__/confirm-target.test.sh
- FOUND: .github/workflows/ci-cloudrun.yml
- FOUND: .github/workflows/ci-railway.yml
- FOUND: .planning/phases/77-db-import-guard-extraction/77-03-SUMMARY.md
- FOUND commit: 26d5633
- FOUND commit: 596a72c
- FOUND commit: 65266c6
- FOUND commit: b396f66
