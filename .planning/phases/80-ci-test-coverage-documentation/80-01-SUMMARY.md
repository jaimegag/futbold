---
phase: 80-ci-test-coverage-documentation
plan: 01
subsystem: testing
tags: [ci, github-actions, bash, gsd-test-suite]

# Dependency graph
requires: []
provides:
  - "scripts/__tests__/ci-wiring.test.sh — DB-free suite enforcing every *.test.sh on disk is invoked by both workflows, is executable, keeps _helpers.sh at 644/uninvoked, and step names match between workflows"
  - "test-scripts job in both ci-cloudrun.yml and ci-railway.yml now invokes all seven scripts/__tests__/*.test.sh suites, DB-free suites first"
  - "db-migration.integration.test.sh carries only the D-06 anti-circularity backstop, not the static wiring blocks"
affects: [80-02, 80-03]

# Actuals (#2632)
actuals:
  tokens: 6022
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Static CI-wiring assertions live in a DB-free sibling suite, never behind a Docker preflight (D-05)"
    - "On-disk *.test.sh enumeration via `find -maxdepth 1 -type f -name '*.test.sh'` (never a bare glob) drives invocation-set parity, executability, and _helpers.sh non-invocation checks"
    - "Anti-circularity backstop: a suite cannot assert its own CI presence — a sibling suite asserts it instead (D-06, mirrors Phase 77 GAP-1)"

key-files:
  created:
    - scripts/__tests__/ci-wiring.test.sh
  modified:
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - scripts/__tests__/db-migration.integration.test.sh
    - scripts/__tests__/deploy-cloudrun-resolution.test.sh
    - scripts/__tests__/identity-scrub.test.sh

key-decisions:
  - "D-01/D-03/D-04 applied literally: all five previously-orphaned suites plus the new ci-wiring.test.sh are wired as one named step per suite, DB-free suites before db-migration.integration.test.sh"
  - "D-05/D-06: static wiring assertions relocated out from behind the Docker preflight into ci-wiring.test.sh; db-migration.integration.test.sh keeps only a two-line anti-circularity backstop asserting ci-wiring.test.sh is itself invoked by both workflows"
  - "D-07: all four enumeration properties (invocation-set parity, executability, _helpers.sh mode/non-invocation, step-name parity) implemented and each teeth-proven by an apply-then-revert mutation"
  - "D-08: the Phase 78/79 sha256 byte-pin on db-migration.integration.test.sh (504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1) expired here by design and is not re-pinned — the file's new hash is b4405a46fc4d5b5b0cb6174d652206d5a879d701c41c157552734db43187aa56"
  - "D-12: deploy-cloudrun-resolution.test.sh and identity-scrub.test.sh normalized to mode 100755 in the git index via git update-index --chmod=+x; _helpers.sh stays 100644"

patterns-established:
  - "Pattern: a decision-id-prefixed assertion label ([D-06], [D-07], [D-08]) points a CI failure line at its governing decision without a lookup"
  - "Pattern: non-vacuity guards (SUITE_COUNT >= 1, self-referential inclusion) precede any set-equality assertion so an empty directory walk fails loudly instead of passing vacuously"

requirements-completed: [TEST-05, TEST-06]

coverage:
  - id: D1
    description: "Every *.test.sh file on disk is invoked by a named step in the test-scripts job of both ci-cloudrun.yml and ci-railway.yml, DB-free suites before the container suite"
    requirement: "TEST-05"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/ci-wiring.test.sh (24 assertions, 0 failed)"
        status: pass
    human_judgment: false
  - id: D2
    description: "ci-wiring.test.sh runs its full assertion set on every local invocation, Docker or not, and its four D-07 enumeration properties each have proven teeth (apply-then-revert)"
    requirement: "TEST-06"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/ci-wiring.test.sh (0 failed); five teeth proofs run and reverted (delete step, rename suite, chmod -x suite, chmod +x _helpers.sh, rename step)"
        status: pass
    human_judgment: false
  - id: D3
    description: "db-migration.integration.test.sh no longer owns any static wiring block; carries only the D-06 anti-circularity assertion, still passes end-to-end with Docker"
    requirement: "TEST-06"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/db-migration.integration.test.sh (57 passed, 0 failed, observed not predicted)"
        status: pass
    human_judgment: false

duration: 9min
completed: 2026-08-10
status: complete
---

# Phase 80 Plan 01: CI Wiring Enforcement Summary

**Wired all seven `scripts/__tests__/*.test.sh` suites into both CI workflows via a new DB-free `ci-wiring.test.sh` that relocates static enforcement out from behind `db-migration.integration.test.sh`'s Docker preflight.**

## Performance

- **Duration:** ~9 min
- **Tasks:** 2
- **Files modified:** 6 (1 created, 5 modified)

## Accomplishments

- `.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml` `test-scripts` job now invokes all seven suites via one named step each — `ci-wiring`, `confirm-target` (unchanged), `seed-demo`, `csv-cleanup`, `db-import-local`, `deploy-cloudrun-resolution`, `identity-scrub` — with `db-migration.integration.test.sh` last (D-04 ordering). `deploy.needs` untouched in both files.
- New `scripts/__tests__/ci-wiring.test.sh`: relocates the `[D-08]`/GAP-1/GAP-2 static assertions verbatim (12 + 2 + 1 = 15 assertions), and implements all four D-07 enumeration properties — on-disk-invocation-set parity (non-vacuous, set-not-sequence), executability, `_helpers.sh` mode 644 + non-invocation, and step-name parity. 24 assertions, 0 failed, runs without Docker.
- `db-migration.integration.test.sh` slimmed from the static wiring blocks it used to own; now carries a two-line D-06 anti-circularity backstop asserting `ci-wiring.test.sh` is itself invoked by both workflows. Full integration run with Docker: **57 passed, 0 failed** (net −13 from the pre-phase 70: 15 assertions relocated out, 2 D-06 assertions added — reported as observed, not the 59 the pattern map predicted, which undercounted the relocated `assert_grep` calls by 2).
- Exec bits normalized (D-12): `deploy-cloudrun-resolution.test.sh` and `identity-scrub.test.sh` are `100755` in the git index (mode-only diff, no content change); `_helpers.sh` stays `100644`.
- All five teeth proofs run and reverted cleanly, working tree confirmed clean of every mutation before each commit:
  1. Deleting the `Run identity-scrub tests` step from `ci-railway.yml` → 2 FAILs naming the missing invocation; restored → 0 failed.
  2. Renaming `csv-cleanup.test.sh` to `.bak` → 2 FAILs (shrunken on-disk set correctly fails rather than passing vacuously); restored → 0 failed.
  3. `chmod -x scripts/__tests__/seed-demo.test.sh` → 1 FAIL naming the file; restored → 0 failed.
  4. `chmod +x scripts/__tests__/_helpers.sh` → 1 FAIL on the D-07(3) mode assertion; restored → 0 failed.
  5. Renaming a step name in `ci-railway.yml` → 1 FAIL on D-07(4) parity, printing both names; restored → 0 failed.

## Task Commits

1. **Task 1: End-to-end "a suite on disk is proven wired in both workflows"** — `9173267` (feat) — exec-bit normalization, both workflow files rewritten, `ci-wiring.test.sh` created with the relocated `[D-08]`/GAP-1/GAP-2 blocks and the D-07(1) enumeration.
2. **Task 2: Strengthen ci-wiring.test.sh with the remaining enumeration properties** — `6743943` (feat) — added D-07(2)/(3)/(4) to `ci-wiring.test.sh`; deleted the relocated blocks from `db-migration.integration.test.sh` and added the D-06 backstop.

_Note: `.planning/STATE.md` shows as modified in the working tree from the orchestrator's phase-start marker (pre-existing, unrelated to this plan's file scope) and is left for the state_updates step below._

## Files Created/Modified

- `scripts/__tests__/ci-wiring.test.sh` - new DB-free suite: relocated `[D-08]`/GAP-1/GAP-2 static wiring assertions + all four D-07 enumeration properties (24 assertions)
- `.github/workflows/ci-cloudrun.yml` - `test-scripts` job gains six new named steps, DB-free suites before `db-migration.integration.test.sh`
- `.github/workflows/ci-railway.yml` - same six-step addition, byte-identical step set to `ci-cloudrun.yml`
- `scripts/__tests__/db-migration.integration.test.sh` - static wiring blocks (`[D-08]`, GAP-1, GAP-2, `assert_grep_regex`, `CI_RAILWAY`/`CI_CLOUDRUN` constants) deleted; D-06 anti-circularity backstop added; header comment updated to point at `ci-wiring.test.sh`
- `scripts/__tests__/deploy-cloudrun-resolution.test.sh` - mode `100644` → `100755` (D-12), no content change
- `scripts/__tests__/identity-scrub.test.sh` - mode `100644` → `100755` (D-12), no content change

## Decisions Made

- D-08's sha256 byte-pin expiry is **not a violation**: the pinned hash `504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1` from Phase 78/79 was recorded to prove *those* phases didn't touch this file outside scope. Phase 80 legitimately owns CI wiring (D-05, D-06) and edits the file freely; the new hash is `b4405a46fc4d5b5b0cb6174d652206d5a879d701c41c157552734db43187aa56`. A future verifier should treat this hash change as expected, not flagged.
- `db-migration.integration.test.sh`'s observed post-slim assertion count is **57**, not the 59 the pattern map (`80-PATTERNS.md`) predicted. The pattern map undercounted the relocated `assert_grep` instances (10 actual vs. 8 stated) — 15 assertions left (2 `assert_file_exists` + 10 `assert_grep` + 2 `assert_grep_regex` + 1 `assert_eq`), 2 arrived (D-06), net −13 from 70 → 57. Recorded as observed per the plan's explicit instruction not to transcribe a predicted number.
- `assert_grep_regex` kept local to `ci-wiring.test.sh` (not promoted to `_helpers.sh`) per the plan's stated discretion default — it is used only by the two `needs:` array assertions.

## Deviations from Plan

None - plan executed exactly as written. All must_haves, acceptance criteria, and teeth proofs verified as specified; no Rule 1-4 auto-fixes were needed.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required. All changes are to committed workflow YAML and bash test suites; nothing requires GitHub secrets/variables or dashboard configuration.

## Next Phase Readiness

- Every `*.test.sh` file present in `scripts/__tests__/` is now invoked by both workflows and gates `deploy` in both — ROADMAP criterion 3 is literally true, expressed as a run-time directory walk rather than a fixed inventory, so plan 80-03's ninth suite (wave 3) will be picked up automatically by the existing enumeration with no further wiring edit needed.
- `_helpers.sh` retrofit (TEST-06, D-09) for `csv-cleanup.test.sh`/`db-import-local.test.sh` and the `scripts/__tests__/README.md` documentation (DOC-13, D-10/D-11) remain for a later plan in this phase — this plan's scope was CI wiring only (TEST-05, TEST-06's wiring half).
- No blockers.

## Self-Check: PASSED

- FOUND: scripts/__tests__/ci-wiring.test.sh
- FOUND: .github/workflows/ci-cloudrun.yml
- FOUND: .github/workflows/ci-railway.yml
- FOUND: scripts/__tests__/db-migration.integration.test.sh
- FOUND commit: 9173267 (Task 1)
- FOUND commit: 6743943 (Task 2)

---
*Phase: 80-ci-test-coverage-documentation*
*Completed: 2026-08-10*
