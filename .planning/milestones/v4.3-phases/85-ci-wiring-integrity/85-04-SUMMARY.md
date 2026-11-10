---
phase: 85-ci-wiring-integrity
plan: 04
subsystem: testing
tags: [bash, ci, self-verification, test-infrastructure, docker]

# Dependency graph
requires:
  - phase: 85-ci-wiring-integrity
    provides: "verify_own_assertion_count()/readme_assertion_count_for()/SELF_CHECK_FAILED in _helpers.sh (85-01), proven call-site pattern across all three tail shapes (85-01/85-02/85-03)"
provides:
  - "All 12 of 12 scripts/__tests__/*.test.sh suites now call the shared self-check — db-migration.integration.test.sh was the twelfth and last"
  - "Observed, not merely reasoned, proof that a Docker-absent run of db-migration.integration.test.sh reports zero self-count verdict of any kind"
  - "The second named residual in 80-VALIDATION.md (db-migration's README figure never checked against a live run) closed with an observed match: 57 == 57, no README edit needed"
affects: [85-05, 85-06]

actuals:
  tokens: 850
  tasks: 3
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Fail-closed-by-placement: a call site placed strictly after a suite's own print_results, on the normal completion path, is fail-closed for any suite with unconditional early exits before print_results — no additional conditional guard is needed when the early exits are true process exits"

key-files:
  created: []
  modified:
    - scripts/__tests__/db-migration.integration.test.sh

key-decisions:
  - "Docker was actually UP at the start of Task 2 (contrary to the plan's 2026-08-28 assumption it was down) — confirmed directly via `docker info`, not inferred from a banner, per the plan's own instruction. No running containers were present, so Docker Desktop was quit via `osascript -e 'quit app \"Docker\"'` to exercise the real Docker-down state for Task 2's proof, then restarted via `open -a Docker` for Task 3 — using the actual daemon lifecycle rather than faking a failure, editing the preflight, or setting CI=true (all three explicitly prohibited by the plan)."
  - "Task 3's first Docker-up attempt failed on `Error response from daemon: network with name futbold-dbmigr-test-net already exists` — an infrastructure-level Docker error (stale network state immediately after the daemon restart), not an assertion failure. Per the plan's own flakiness note, this was treated as the daemon not yet having fully come up; the network was gone on inspection (the suite's own EXIT trap had cleaned it up), and a single retry succeeded cleanly at 57/57."
  - "Docker-up leg observed count (57) matched the existing README figure (57) exactly — no drift found, no README edit made, consistent with D-03's prediction that today's figures are all current."

patterns-established: []

requirements-completed: []  # TEST-12 shared across 85-01/85-02/85-03/85-04/85-06 (shared-ID gate) — 85-06 has not yet produced a SUMMARY, so TEST-12 is not yet ready to mark complete. See update_requirements step output below.

coverage:
  - id: D1
    description: "The twelfth and final call site: db-migration.integration.test.sh calls verify_own_assertion_count immediately after print_results (line 539/540), folded into the existing FAIL_COUNT exit branch, with no new conditional/sentinel/byte-pin added"
    requirement: "TEST-12"
    verification:
      - kind: unit
        ref: "bash -n + grep line-number/count acceptance-criteria checks (Task 1) — see verification block below"
        status: pass
    human_judgment: false
  - id: D2
    description: "Fail-closed proven by observation, not by reading: a real Docker-down run of db-migration.integration.test.sh exits 0, prints SKIPPED:, and prints neither self-count OK nor SELF-COUNT DRIFT — with a negative control proving the absence is real and not a broken grep"
    requirement: "TEST-12"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/db-migration.integration.test.sh under a real Docker-down daemon state (Task 2), plus negative control against identity-scrub.test.sh"
        status: pass
    human_judgment: false
  - id: D3
    description: "Docker-up leg exercised and recorded green: Results: 57 passed, 0 failed and self-count OK: db-migration.integration.test.sh — 57 == README, matching the existing README figure with no edit needed"
    requirement: "TEST-12"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/db-migration.integration.test.sh under a real Docker-up daemon state (Task 3, second attempt after an infrastructure-flake retry)"
        status: pass
    human_judgment: false

duration: ~20min
completed: 2026-08-29
status: complete
---

# Phase 85 Plan 04: Wire db-migration.integration.test.sh to the Shared Self-Check (Fail-Closed Proof) Summary

**The twelfth and last CI-wiring suite now calls the shared self-check on its normal completion path, with both the Docker-down skip-path silence and the Docker-up green-path (57 == README) proven by real, observed runs — not reasoned from the source.**

## Performance

- **Duration:** ~20 min (includes two full Docker container lifecycles for the ephemeral postgres:16 integration run, plus a Docker Desktop quit/restart cycle)
- **Started:** 2026-08-29T02:16:00Z (approx)
- **Completed:** 2026-08-29T02:36:00Z (approx)
- **Tasks:** 3
- **Files modified:** 1 (`scripts/__tests__/db-migration.integration.test.sh`)

## Accomplishments
- `verify_own_assertion_count "db-migration.integration.test.sh"` added immediately after `print_results` (line 539), before the exit branch — the same uniform placement every other suite uses. Confirmed both preflight branches (psql/pg_dump at lines 57-63, Docker at lines 65-74) are unconditional `exit` statements that terminate the process before any `assert_*` call runs, so no code path reaches line 539 without having actually executed the suite's assertions.
- Exit branch folded to `if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then` — identical shape to all 11 previously-wired suites.
- Docker-down skip path proven silent by a real, observed run (not by reading the code): exit 0, `SKIPPED:` present, zero occurrences of `self-count` in any form, with a negative control (`identity-scrub.test.sh`) proving the same grep finds `self-count OK` when a suite actually runs.
- Docker-up leg exercised to completion: `Results: 57 passed, 0 failed` and `self-count OK: db-migration.integration.test.sh — 57 == README` — the second named residual from `80-VALIDATION.md` (this suite's README figure never checked against a live run) is now closed with an exact, observed match. No README edit was needed.
- All 12 of 12 `scripts/__tests__/*.test.sh` suites now carry the shared self-check — D-03's reshape is complete.

## Legs Exercised (required by plan `<output>`)

| Leg | Exercised? | Result |
|---|---|---|
| Docker-down skip-path proof (Task 2, always run) | Yes — real Docker Desktop quit, `docker info` confirmed failing (rc=1) | exit 0, `SKIPPED:` present, zero `self-count` occurrences of either kind. Negative control (`identity-scrub.test.sh`) confirmed the grep pattern is meaningful: it returns ≥1 `self-count OK` when a suite actually runs. |
| Docker-up green-path proof (Task 3, conditional) | Yes — Docker Desktop restarted (`open -a Docker`), daemon confirmed up well within the 90s window | `Results: 57 passed, 0 failed`, `self-count OK: db-migration.integration.test.sh — 57 == README`. README figure (`**57 assertions.**`) left unedited — it was already correct. |

Both legs were exercised locally in this run; nothing is deferred as an un-exercised residual for this plan.

## Task Commits

Each task with a file diff was committed atomically:

1. **Task 1: Wire db-migration.integration.test.sh on the normal completion path only** - `413ba7b` (feat)
2. **Task 2: Prove the SKIPPED path stays silent (Docker-down leg)** - no commit (produced no file diff by design — evidentiary proof only, `git diff --exit-code` confirmed clean against Task 1's change)
3. **Task 3: Attempt the Docker-up leg, then record it green or name it un-exercised** - no commit (Docker-up leg came up green with the README figure already matching the observed count; no edit was needed to `scripts/__tests__/README.md`)

**Plan metadata:** committed alongside this SUMMARY.

## Files Created/Modified
- `scripts/__tests__/db-migration.integration.test.sh` - one new call site (`verify_own_assertion_count "db-migration.integration.test.sh"`) + exit-branch condition folded with `SELF_CHECK_FAILED`; 57/0 unchanged

## Decisions Made
- Docker's actual state at session start contradicted the plan's 2026-08-28 assumption (it was UP, not down). Confirmed directly via `docker info` per the plan's own instruction not to trust a prior banner. With zero running containers, quit Docker Desktop (`osascript -e 'quit app "Docker"'`) to exercise the real Docker-down state, then restarted it (`open -a Docker`) for Task 3 — using the real daemon lifecycle, never faking a failure, editing the preflight, or setting `CI=true` (all three explicitly prohibited by the plan's Task 2 action).
- Task 3's first Docker-up attempt hit `Error response from daemon: network with name futbold-dbmigr-test-net already exists` — a transient Docker daemon state issue immediately after restart, not an assertion failure (the network was confirmed absent on inspection afterward, cleaned by the suite's own `trap cleanup EXIT`). Treated per the plan's own flakiness guidance as the daemon not yet having fully settled; retried once and succeeded cleanly.
- Left Docker Desktop running at the end (its state before this plan began), with no stale `futbold-dbmigr-test-*` containers or networks remaining (`docker ps -a` / `docker network ls` confirmed clean).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Docker's real state differed from the plan's stated assumption**
- **Found during:** Task 2
- **Issue:** The plan's Task 2 action assumed Docker was down (stated as fact from 2026-08-28), but `docker info` on this run showed it was up, blocking the Docker-down proof the task requires.
- **Fix:** Confirmed via `docker info` directly (per the plan's own instruction), verified no containers were running, then quit Docker Desktop for real to exercise the actual Docker-down state, and restarted it afterward for Task 3. No preflight code was edited, no failure was faked, `CI=true` was never set — all three explicitly prohibited alternatives in the plan were avoided.
- **Files modified:** None (environment-only action, no code change)
- **Verification:** `docker info` exit code observed as 1 before the Task 2 run; exit code 0 (with full server block) before the Task 3 run
- **Committed in:** N/A — no file change

---

**Total deviations:** 1 auto-fixed (1 blocking — environment state correction, no code change)
**Impact on plan:** No scope creep. The plan's own instructions anticipated needing to confirm real Docker state rather than trust assumptions; this deviation is the executor following that instruction to its logical conclusion when the assumption proved stale.

## Issues Encountered
- Task 3's first Docker-up run failed on a stale Docker network name collision immediately after the Docker Desktop restart (`Error response from daemon: network with name futbold-dbmigr-test-net already exists`). This is the container-startup flakiness the plan's Task 3 action and CLAUDE.md's backend classifier note both describe as a known, not-a-defect failure mode. The network was confirmed gone by inspection afterward (cleaned by the suite's own EXIT trap); a single retry succeeded cleanly at 57 passed / 0 failed.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- All 12 of 12 `scripts/__tests__/*.test.sh` suites now carry the shared self-check (`verify_own_assertion_count`), across all three tail shapes and including the one fail-closed hazard case. D-03's reshape (85-01 through 85-04) is complete.
- `db-migration.integration.test.sh`'s README figure (57) is now proven true against a real, observed run — the second named residual in `80-VALIDATION.md` is closed.
- **TEST-12 requirement not yet marked complete** — it is also declared by `85-06-PLAN.md`, which has not yet produced a SUMMARY. Per the shared-ID gate (`requirements.ready-ids`), TEST-12 stays Pending in `REQUIREMENTS.md` until 85-06 finishes; this is expected, not a gap.
- No blockers for 85-05/85-06.

---
*Phase: 85-ci-wiring-integrity*
*Completed: 2026-08-29*

## Self-Check: PASSED

- FOUND: scripts/__tests__/db-migration.integration.test.sh
- FOUND: 413ba7b (Task 1 commit)
