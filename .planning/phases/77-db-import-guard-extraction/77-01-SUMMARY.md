---
phase: 77-db-import-guard-extraction
plan: 01
subsystem: testing
tags: [bash, sed, db-import, cloud-sql, guard-testing, TEST-04]

# Dependency graph
requires:
  - phase: 74-db-migration-integration-test
    provides: "scripts/__tests__/_helpers.sh (assert_* library) and the DB-free guard-testing shape (assert_ephemeral_target subshell-capture pattern)"
provides:
  - "scripts/__tests__/confirm-target.test.sh — a 51-assertion, DB-free golden matrix for both import guards' seds and their typed-name comparison, plus db-import-cloudsql.sh's pre-proxy validation path"
  - "A frozen baseline of today's inline sed behavior (sanitize + derive), including three degenerate-URL KNOWN LIMITATION shapes, that plan 77-03 re-points at scripts/lib/confirm-target.sh unchanged"
affects: [77-02, 77-03, 77-04]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "DB-free guard testing via mirror functions + run_* subshell-capture wrappers (seed-demo.test.sh shape, extended with sentinel-value wrappers for unset-vs-empty and omitted-vs-empty positional args)"

key-files:
  created:
    - scripts/__tests__/confirm-target.test.sh
  modified: []

key-decisions:
  - "EOF stdin case in the typed-name comparison does NOT behave as the plan assumed: under bash, when a command substitution's result is the operand of a following && / ||, errexit is not honored for commands inside that substitution, so the failing `read` does not abort early — it falls through to the ordinary mismatch/abort path, identical output to the empty-line case. Verified empirically against the exact harness shape before writing the assertion; documented inline with the POSIX/bash rule that causes it."

patterns-established:
  - "run_cloudsql sentinel wrapper (__UNSET__ / __OMIT__) distinguishes a genuinely unset env var from an empty string, and an omitted positional arg from an empty one, without relying on bash-3.2-unsafe empty-array expansion under set -u."

requirements-completed: [TEST-04]

# Metrics
duration: ~25min
completed: 2026-08-02
---

# Phase 77 Plan 01: DB-Free Confirm-Target Guard Test Suite Summary

**51-assertion DB-free golden matrix freezing today's inline sanitize/derive/typed-name guard behavior in both importers, plus db-import-cloudsql.sh's four pre-proxy rejection branches — written before `scripts/lib/confirm-target.sh` exists, per the phase's D-08 wave boundary.**

## Performance

- **Duration:** ~25 min
- **Completed:** 2026-08-02
- **Tasks:** 3 (all `type="auto"`, no checkpoints)
- **Files created:** 1 (`scripts/__tests__/confirm-target.test.sh`, 374 lines)

## Accomplishments

- Closed the TEST-04 coverage asymmetry: `db-import-cloudsql.sh` — previously untested because its destructive `TRUNCATE` runs behind a `cloud-sql-proxy` that can't start in CI — now has DB-free coverage of every rejection branch reachable before the proxy starts (missing `CLOUDSQL_DATABASE_URL`, empty-string `CLOUDSQL_DATABASE_URL`, missing positional arg, nonexistent SQL file), invoked against the real, unmodified script with no stubbed `cloud-sql-proxy` or `psql` on `PATH`.
- Froze the golden derivation matrix (9 `sanitize_db_url` cases, 10 `derive_target_db` cases) and the typed-name comparison (7 cases) against local mirrors of the exact inline seds shipped today — while `scripts/lib/confirm-target.sh` does not exist. This is the phase's central proof mechanism (D-08): plan 77-03 re-points these same assertions at the extracted library with every expected value unchanged.
- Recorded three degenerate-URL "KNOWN LIMITATION" shapes verbatim, as the phase brief specified: a trailing slash and a missing path segment both leak connection userinfo into the derived name; a slash inside a `?query` value hijacks the derived name entirely. None were fixed — hardening them is an explicit behavior change, out of scope here.
- Discovered and correctly handled a genuine deviation from the plan's assumed EOF/errexit behavior in the typed-name comparison harness (see Decisions Made below).

## Task Commits

Each task was committed atomically:

1. **Task 1: Scaffold the suite, pin the seds, assert the sanitize matrix** - `cfe4603` (test)
2. **Task 2: Assert the derive-target matrix and typed-name comparison cases** - `a287332` (test)
3. **Task 3: Cover db-import-cloudsql.sh's pre-proxy validation path, close the suite** - `ce2dce6` (test)

## Files Created/Modified

- `scripts/__tests__/confirm-target.test.sh` - New DB-free test suite (374 lines, 51 assertions, 0 failures). Sources `_helpers.sh`; mirrors both importers' seds and the typed-name block; asserts a `[PROV]` provenance block tolerant of both the pre- and post-extraction state; invokes the real, unmodified `db-import-cloudsql.sh` for its pre-proxy validation path.

## Decisions Made

- **EOF stdin behavior in the typed-name mirror does not match the plan's assumption.** The plan's Task 2 spec expected that piping `/dev/null` into `mirror_confirm_target_db` under `set -euo pipefail` would cause the failing `read` to abort the function immediately, so `RUN_OUT` would show the prompt but NOT the "Aborted:" message. Empirical testing (both in isolation and against the actual harness shape `RUN_OUT="$(...)" && RUN_RC=0 || RUN_RC=$?`) showed this is incorrect: bash does not honor `errexit` for commands executed inside a command substitution whose result is itself checked by a following `&&`/`||` — a documented POSIX/bash rule ("the `-e` setting is ignored ... for any command that is part of a command list immediately followed by `&&` or `||`"). Under this exact harness shape, the failing `read` silently leaves `typed_db` empty instead of aborting, the ordinary comparison runs, and the ordinary abort message prints — output identical to the empty-line case. I wrote the assertion to match this verified, actual behavior (RC=1, `RUN_OUT` **does** contain the "Aborted:" message) rather than the plan's incorrect assumption, with an inline comment explaining the mechanism. This is a deviation from the plan's literal spec text but not from its intent — the suite still freezes genuine, verified behavior of the guard as written, which is the whole point of the golden matrix.
- All expected sed-derivation values (sanitize: 9 cases; derive: 10 cases, including the 3 KNOWN LIMITATION shapes) were independently verified against the real, unmodified seds via direct `sed` invocation before being written into the test file — they match the plan's stated expected values exactly.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug in plan's stated expected behavior] Corrected the stdin-EOF typed-name assertion**
- **Found during:** Task 2 (typed-name comparison cases)
- **Issue:** The plan specified that the EOF case's `RUN_OUT` should NOT contain "Aborted:" (only the prompt line), based on an assumption that `set -euo pipefail` would abort the mirror function immediately when `read` fails at EOF.
- **Fix:** Verified empirically (isolated repro + the actual harness shape) that bash does not honor `errexit` inside a command substitution whose exit status is checked by a following `&&`/`||` — a documented bash/POSIX behavior, not specific to this machine's bash 3.2. Wrote the assertion to match the genuine, verified output: `RUN_RC` is `1`, and `RUN_OUT` **does** contain both the prompt line and the "Aborted: typed database name did not match target (futbold)." message (identical to the empty-line case). Documented the mechanism inline.
- **Files modified:** `scripts/__tests__/confirm-target.test.sh`
- **Verification:** Ran the exact harness shape standalone before writing the assertion; confirmed the same result within the full suite run (51 passed, 0 failed).
- **Committed in:** `a287332` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 — the plan's stated expected value for one case was empirically wrong; corrected to match genuine, verified behavior of the harness).
**Impact on plan:** No scope creep. The correction preserves the phase's central invariant (D-08: the suite freezes *actual* current behavior) more faithfully than the plan's literal text would have — writing the plan's originally-stated assertion would have made the suite red on first run, which is not "freezing behavior," it's asserting something false.

## Issues Encountered

- The interactive shell's `grep` alias (Claude Code's `ugrep -G` wrapper) does not match some of the plan's literal `grep -c '...${SCRIPT_DIR}...'` acceptance-criteria patterns due to `{...}` interval-expression handling differences from BSD grep. This only affects my own verification commands run interactively — the test suite itself runs via `bash scripts/__tests__/confirm-target.test.sh` as a fresh non-interactive `bash` subprocess, which resolves `grep` to the real `/usr/bin/grep` (BSD grep, GNU-compatible) from `PATH`, unaffected by the alias. All acceptance-criteria greps were re-run with `/usr/bin/grep` explicitly and passed. No suite behavior was affected; this was purely a verification-tooling artifact.
- **Docker was actually running on this machine** (contrary to the phase brief's stated assumption that it would not be). `bash scripts/__tests__/db-migration.integration.test.sh` genuinely ran end-to-end and reported `67 passed, 0 failed` — not the SKIPPED banner the phase brief anticipated. This is a stronger regression baseline than expected: it directly confirms the 67-assertion Phase 74 suite is untouched and green against the current, unmodified `db-import-railway.sh` before any extraction work begins.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `scripts/__tests__/confirm-target.test.sh` exists, passes (51/0), sources `_helpers.sh`, and is wired to nothing else yet — it is a standalone DB-free suite ready for plan 77-03 to re-point at `scripts/lib/confirm-target.sh`.
- `scripts/lib/` does not exist — confirmed via `[[ ! -e scripts/lib/confirm-target.sh ]]` — the D-08 wave boundary holds.
- `scripts/db-import-railway.sh`, `scripts/db-import-cloudsql.sh`, and `scripts/__tests__/db-migration.integration.test.sh` are byte-identical to their pre-plan state (`git diff --quiet` on all three).
- The 67-assertion `db-migration.integration.test.sh` baseline was **genuinely exercised** (Docker was available), not just SKIPPED — 67 passed, 0 failed, confirming the regression net is green before plan 77-02/77-03 touch either importer.
- Nothing blocks 77-02 (extraction) or 77-03 (re-pointing) from proceeding.

---
*Phase: 77-db-import-guard-extraction*
*Completed: 2026-08-02*

## Self-Check: PASSED

- FOUND: scripts/__tests__/confirm-target.test.sh
- FOUND: .planning/phases/77-db-import-guard-extraction/77-01-SUMMARY.md
- FOUND commit: cfe4603
- FOUND commit: a287332
- FOUND commit: ce2dce6
- FOUND commit: abef7a7
