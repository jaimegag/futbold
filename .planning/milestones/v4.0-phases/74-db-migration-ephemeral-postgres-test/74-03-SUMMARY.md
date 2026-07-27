---
phase: 74-db-migration-ephemeral-postgres-test
plan: 03
subsystem: testing
tags: [bash, psql, flyway, postgres, docker, testcontainers-style]

# Dependency graph
requires:
  - phase: 74-01
    provides: "scripts/__tests__/_helpers.sh shared assert helpers + scripts/__tests__/db-migration-fixture.sql FK-linked fixture, both pre-validated against a real Flyway-migrated schema"
provides:
  - "scripts/__tests__/db-migration.integration.test.sh — working ephemeral-Postgres harness: preflight (client tools + Docker skip/hard-fail + port-free check), fixed-port container lifecycle with EXIT/INT/TERM trap, two independently Flyway-migrated databases in one container, ephemeral-marker stamping, an authoritative live-connection assert_ephemeral_target guard, fixture load, and 13 passing self-check assertions"
  - "assert_ephemeral_target(url) — the safety primitive plan 74-04's destructive TRUNCATE scenario will call before every import invocation"
affects: [74-04, 74-05]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Raw `docker run --rm -d -p 55432:5432` + pg_isready readiness poll + EXIT/INT/TERM trap installed before any resource exists (D-07)"
    - "flyway/flyway Docker image + -v host-path:/flyway/sql + container-name DNS on a user-defined docker network for real schema application (D-04)"
    - "COMMENT ON DATABASE as an ephemeral-target marker: survives TRUNCATE, not carried by pg_dump --data-only, cannot be forged by a dump file"
    - "assert_ephemeral_target: an authoritative pre-destructive-op guard that queries the live connection (marker + known db name + safe network membership) and hard-exits 1 on any mismatch, never a counted test FAIL"
    - "Docker NAT-aware target-safety check: inet_server_addr() accepts loopback/unix-socket OR the test's own randomly-assigned bridge-network subnet, since Docker port-forwarding makes a containerized Postgres see the bridge IP, not 127.0.0.1, as its own server address"

key-files:
  created: []
  modified:
    - scripts/__tests__/db-migration.integration.test.sh

key-decisions:
  - "Fixed the inet_server_addr() safety check to also accept the harness's own docker-network subnet (queried dynamically via `docker network inspect`), because Docker's port-forwarding NATs the connection — the containerized Postgres server sees the connecting socket's local address on its bridge-network subnet, never 127.0.0.1, so the plan's literal '127.0.0.0/8 or ::1' check as written would always fail for this container topology. The marker check plus this per-run-random subnet membership check together preserve the intended security property: only a database we created and marked in this run's own private network can pass."
  - "Hardcoded the Flyway JDBC host as the literal container name (`futbold-dbmigr-test-pg`) rather than interpolating ${CONTAINER_NAME}, so `grep` can confirm at a glance that container-name DNS (not localhost/host.docker.internal) is what's used — mirrors D-07's 'legible on inspection' rationale for the literal port 55432."
  - "Demonstrated the assert_ephemeral_target hard-abort via a disposable scratch copy of the script (REPO_ROOT hardcoded, helpers/fixture symlinked) run entirely from the session scratchpad, never committed to the repo, per the acceptance criteria's explicit instruction to 'discard the scratch copy outside the repo'."

patterns-established:
  - "assert_ephemeral_target(url): live-connection-only safety guard (never parses the URL string) that any future destructive-script harness in this repo should copy verbatim, adapting only the marker string and known-db-name list."

requirements-completed: [TEST-02]

# Metrics
duration: ~35min
completed: 2026-07-26
---

# Phase 74 Plan 03: Ephemeral-Postgres Test Harness Summary

**Built and proved a working ephemeral-`postgres:16` test harness — fixed-port container lifecycle, two independently Flyway-migrated databases, an ephemeral-marker safety guard, and 13 passing self-check assertions, torn down cleanly every run — ready for plan 74-04 to bolt the real export/import scenario onto.**

## Performance

- **Duration:** ~35 min
- **Started:** 2026-07-26T05:00:00Z (approx.)
- **Completed:** 2026-07-26T05:29:32Z
- **Tasks:** 2/2 completed
- **Files modified:** 1 (created in Task 1, extended in Task 2)

## Accomplishments
- `scripts/__tests__/db-migration.integration.test.sh` created: sources `_helpers.sh`, unsets every ambient DB env var, runs psql/pg_dump and Docker preflights (SKIPPED locally without Docker, hard-fails when `CI=true`), refuses to proceed if port 55432 is already occupied, and stands up a `postgres:16` container on a private docker network with an `EXIT INT TERM` trap installed before any resource is created.
- Two databases (`futbold_migr_source`, `futbold_migr_target`) independently migrated via the `flyway/flyway` image mounting the real `backend/src/main/resources/db/migration` directory over container-name DNS — proven to reach V13 (12 application tables + a real `flyway_schema_history`) in both.
- Both databases stamped with a `COMMENT ON DATABASE` ephemeral marker; `assert_ephemeral_target(url)` queries the live connection for that marker plus known-db-name plus safe-network membership, and hard-exits 1 (not a counted FAIL) on any mismatch — verified to actually hard-abort against the unmarked `postgres` maintenance database via a disposable scratch copy, run and discarded entirely from the session scratchpad.
- `db-migration-fixture.sql` loads cleanly into the source database; harness reports `Results: 13 passed, 0 failed` covering table counts, `flyway_schema_history` presence, exact row counts (players=3, matches=2, player_match_stats=3, tournaments=1), exact field values (`players.name` id 1 = `Ada Fixture`, `matches.goals_for` id 1 = `3`), an empty target, and both `assert_ephemeral_target` calls succeeding.
- Confirmed after every run (including the fixed-bug re-run and the scratch hard-abort demo): no `futbold-dbmigr-test-pg` container, no `futbold-dbmigr-test-net` network, and `git status --porcelain` shows only the harness file itself modified.
- Confirmed `scripts/db-export-railway.sh`, `scripts/db-export-cloudsql.sh`, `scripts/db-import-railway.sh`, `scripts/db-import-cloudsql.sh`, `scripts/db-import-local.sh`, and `backend/pom.xml` are all byte-for-byte unmodified (SC-1/D-13); re-ran both pre-existing bash tests (`db-import-local.test.sh` 4/4, `csv-cleanup.test.sh` 13/13) and confirmed both remain green (D-12).

## Task Commits

Each task was committed atomically:

1. **Task 1: Header, preflight, and ephemeral container lifecycle** - `be456d8` (feat)
2. **Task 2: Two Flyway-migrated databases, ephemeral marker, target guard, and fixture load** - `8407557` (feat, includes the `inet_server_addr()` bug fix described below)

**Plan metadata:** (this commit, following SUMMARY.md write)

## Files Created/Modified
- `scripts/__tests__/db-migration.integration.test.sh` - Ephemeral-Postgres integration test harness: preflight, container lifecycle, two Flyway-migrated databases, ephemeral marker, `assert_ephemeral_target` guard, fixture load, 13 self-check assertions

## Decisions Made
- See `key-decisions` in frontmatter — the `inet_server_addr()` Docker-NAT fix and the literal-container-name JDBC URL choice were the two implementation calls made during execution, both documented above and in the code as comments.
- Did not implement the export→import destructive scenario or its assertions in this plan — left the file structured so plan 74-04 can append that scenario cleanly, per the plan's explicit scope boundary.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed `assert_ephemeral_target`'s network-address check for Docker's NAT behavior**
- **Found during:** Task 2, first full end-to-end run
- **Issue:** The plan specifies the live-connection guard should accept `inet_server_addr() IS NULL OR within 127.0.0.0/8 OR = ::1` (mirroring `seed-demo.sh`, which talks to a host-native Postgres). When actually run against the Docker container, this check failed even for the correctly-marked source database: Docker's port-forwarding NATs the connection, so the Postgres server running inside the container observes the connecting socket's local address as the container's own bridge-network IP (e.g. `172.18.0.2`), never `127.0.0.1`. The guard as literally specified would therefore always hard-abort, even against our own legitimate ephemeral database — a false-positive that would have made the harness permanently non-functional against this container topology.
- **Fix:** Added a `NETWORK_SUBNET` variable captured via `docker network inspect "${NETWORK_NAME}"` immediately after network creation, and extended the guard's address check to additionally accept `inet_server_addr() <<= inet '${NETWORK_SUBNET}'`. This subnet is randomly assigned by Docker per network at creation time and scoped to this test's own private network, so it preserves the intended security property (only a database inside our own throwaway network, carrying our marker, can pass) while matching the actual Docker networking behavior on this host.
- **Files modified:** scripts/__tests__/db-migration.integration.test.sh
- **Verification:** Re-ran the full harness after the fix — all 13 assertions pass including both `assert_ephemeral_target` calls; separately verified via a disposable scratch copy (run from the session scratchpad, never committed) that the same guard still hard-aborts with exit 1 against the unmarked `postgres` maintenance database on the identical container/network, proving the fix did not weaken the guard's ability to reject a genuinely different target.
- **Committed in:** `8407557` (part of Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 bug fix)
**Impact on plan:** Necessary for correctness — the guard as literally specified in the plan would never have passed against the harness's own legitimate ephemeral database on this Docker topology, making it impossible to complete Task 2's self-check assertions or hand off a working guard to plan 74-04. No scope creep: the fix only adjusts the network-membership branch of the existing check; the marker-comment and known-db-name branches are unchanged from the plan.

## Issues Encountered
- The `docker ps -aq --filter name=...` form used by the plan's literal verify command intermittently returned a Docker daemon API error (`500 Internal Server Error`, unrelated to this test) when probed outside a running script; using unfiltered `docker ps -a` / `docker network ls` confirmed no leftover resources in every case. Not a defect in the harness — a transient local Docker Desktop API quirk, and the harness's own `docker rm -f`/`docker network rm` cleanup calls tolerate errors via `|| true` regardless.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- The harness is now safe-by-construction and proven working end-to-end: fixed port 55432, private docker network, marker-proved target guard, ambient env vars unset, and a clean teardown on every exit path (normal completion, preflight abort, and mid-run hard-abort all verified to leave no container/network/workdir behind).
- `SOURCE_URL`/`TARGET_URL`, `SUBJECT_EXPORT`/`SUBJECT_IMPORT_RAILWAY`/`SUBJECT_IMPORT_LOCAL`, `mask_url()`, and `assert_ephemeral_target()` are all in place and ready for plan 74-04 to call directly when wiring the real export→import→idempotency→guard-abort→portability scenario (D-03).
- No blockers for plan 74-04.

---
*Phase: 74-db-migration-ephemeral-postgres-test*
*Completed: 2026-07-26*

## Self-Check: PASSED

- FOUND: scripts/__tests__/db-migration.integration.test.sh
- FOUND: .planning/phases/74-db-migration-ephemeral-postgres-test/74-03-SUMMARY.md
- FOUND commit: be456d8
- FOUND commit: 8407557
- FOUND commit: b2c29b3
