---
phase: 74-db-migration-ephemeral-postgres-test
verified: 2026-07-26T00:00:00Z
status: passed
score: 3/3 must-haves verified
overrides_applied: 0
---

# Phase 74: DB-Migration Ephemeral-Postgres Test Verification Report

**Phase Goal:** The DB-migration bash scripts are integration-tested end-to-end against a safe, ephemeral database, closing the carried-forward v3.6 debt item.
**Verified:** 2026-07-26
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Bash tests in `scripts/__tests__/` exercise the real, unmodified `db-export-*.sh`/`db-import-*.sh` scripts end-to-end against an ephemeral `postgres:16` container on a distinct, non-default port | ✓ VERIFIED | `scripts/__tests__/db-migration.integration.test.sh` runs `docker run ... postgres:16 ... -p 55432:5432`; invokes `scripts/db-export-railway.sh`, `scripts/db-import-railway.sh`, `scripts/db-import-local.sh` directly (`env RAILWAY_DATABASE_URL=... bash "${SUBJECT_EXPORT}"` etc.). `git diff --name-only` across the entire phase commit range for all five `scripts/db-*.sh` files returns empty — byte-for-byte unmodified. `scripts/lib/confirm-target.sh` was not created (D-13 honored). |
| 2 | The test drives every confirmation prompt non-interactively via stdin (no hang in non-TTY CI) and asserts on actual restored row/field data, not merely exit codes | ✓ VERIFIED | Every prompt driven via `printf 'y\n...' | env ... bash script`, including `db-import-railway.sh`'s two prompts (y/N + typed DB name, `derive_target_db()` computes the expected value dynamically rather than hardcoding). Explicit `</dev/null` non-interactive-proof assertion confirms no hang. Assertions cover exact row counts (`assert_row_count`) and exact field values (`assert_field_equals`) on 7 tables, plus a `state_signature()` composite (counts + max(id) + sequence last_value + a named field) used to prove the guard-abort case survived with real data intact — not exit code alone. |
| 3 | The test is wired into the CI backend job, with an explicit check that `psql`/`pg_dump` are present on the runner PATH | ✓ VERIFIED | `test-scripts` job exists in both `.github/workflows/ci-railway.yml` (gates `deploy` via `needs: [test-backend, test-frontend, test-scripts]`) and `.github/workflows/ci-cloudrun.yml` (first-ever `needs:` gate on that workflow's `deploy` job: `needs: [test-scripts]`). Both jobs run `psql --version` / `pg_dump --version` before invoking the test. Neither workflow's `workflow_dispatch:`-only trigger was changed. `ci-cloudrun.yml`'s `environment: production`, `id-token: write` OIDC permission, and `--port=80` frontend deploy flag are all intact. |

**Score:** 3/3 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/__tests__/db-migration.integration.test.sh` | Full export→import integration harness | ✓ VERIFIED | 492 lines, executable end-to-end, ran successfully (see Behavioral Spot-Checks) |
| `scripts/__tests__/_helpers.sh` | Shared assert-helper library | ✓ VERIFIED | 122 lines; `assert_row_count`, `assert_field_equals`, `assert_eq`, `assert_grep`, `assert_file_exists`, `print_results` all present and used |
| `scripts/__tests__/db-migration-fixture.sql` | Purpose-built FK-linked fixture, separate from `seed-demo.sql` | ✓ VERIFIED | 58 lines; 1 tournament, 3 players, 4 player_positions, 2 matches, 4 match_squads, 3 player_match_stats, 3 player_match_position_minutes; ids omitted so BIGSERIAL sequences advance naturally |
| `docs/DB-MIGRATION.md` "Test Coverage" section | Honest coverage statement, Cloud SQL gap documented, no proxy stub | ✓ VERIFIED | States plainly that Cloud SQL pair is "not directly exercised," covered "indirectly," proxy lifecycle "verified manually only"; no `cloud-sql-proxy` stub found anywhere in test files |
| `.github/workflows/ci-railway.yml` | `test-scripts` job, gates deploy | ✓ VERIFIED | Job present, `needs:` includes `test-scripts` |
| `.github/workflows/ci-cloudrun.yml` | `test-scripts` job, gates deploy (first test gate ever) | ✓ VERIFIED | Job present, `needs: [test-scripts]` added to `deploy`; `environment: production` / `id-token: write` / `--port=80` unchanged |
| `CLAUDE.md` Testing & Verification section | Documents the new test command | ✓ VERIFIED | Line 19: full command, Docker/psql/pg_dump prereqs, SKIPPED-vs-hard-fail semantics, both CI jobs named |
| `scripts/db-export-railway.sh`, `db-export-cloudsql.sh`, `db-import-railway.sh`, `db-import-cloudsql.sh`, `db-import-local.sh` | Byte-for-byte unmodified (D-13/SC-1) | ✓ VERIFIED | `git diff --name-only` over the full phase commit range for all five paths returns empty |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `db-migration.integration.test.sh` | `scripts/db-export-railway.sh` | direct `bash` invocation with `RAILWAY_DATABASE_URL` env override | ✓ WIRED | Ran successfully in live test execution, produced a real dump file |
| `db-migration.integration.test.sh` | `scripts/db-import-railway.sh` | piped stdin (`y` + typed DB name) | ✓ WIRED | Exercised for success, idempotent re-run, wrong-name abort, and declined-prompt abort — all four paths passed |
| `db-migration.integration.test.sh` | `scripts/db-import-local.sh` | piped stdin (`y`/`n`) + `LOCAL_DATABASE_URL` override | ✓ WIRED | Round-trip against source DB passed; declined case and `/dev/null`-stdin non-hang case both passed |
| `db-migration.integration.test.sh` | `_helpers.sh` | `source` | ✓ WIRED | Sourced at top of file; `assert_row_count`/`assert_field_equals` used throughout |
| `ci-cloudrun.yml` deploy job | `test-scripts` job | `needs:` | ✓ WIRED | First test gate ever added to this workflow |
| `ci-railway.yml` deploy job | `test-scripts` job | `needs:` | ✓ WIRED | Added alongside pre-existing `test-backend`/`test-frontend` gates |

### Safety-Property Deep Dive (SC-1 crux)

`assert_ephemeral_target()` queries the **live connection** (never the URL string) and requires ALL of:
1. `shobj_description(oid, 'pg_database')` on `current_database()` equals a marker string (`futbold-ephemeral-test-db`) stamped by `COMMENT ON DATABASE` earlier in the same run.
2. `current_database()` is one of the two known test DB names.
3. `inet_server_addr()` is NULL (unix socket), within `127.0.0.0/8`/`::1`, **or** within `NETWORK_SUBNET` — the Docker network's own randomly-assigned subnet, queried dynamically via `docker network inspect` for this specific run.

Assessment: this genuinely prevents a destructive call against a real DB. The marker requires a `COMMENT ON DATABASE` statement — not carried by `pg_dump --data-only`, and not something any legitimate dev/prod database would ever carry unless someone deliberately and self-defeatingly set it by hand. The subnet clause is a documented, reasoned amendment (commit `92a4d0e`) made because Docker NATs the forwarded port, so the containerized Postgres server observes the connecting socket's address on its own bridge subnet, never on loopback — the plan's original loopback-only check would always fail for this container topology. The subnet accepted is randomly assigned per-run (not a static, broad Docker-default range), and it is ANDed with the marker + name checks, not used alone. This amendment preserves rather than weakens the safety property; the marker is the load-bearing control, and the subnet clause only makes the loopback-check-that-would-otherwise-always-fail actually usable. Live-run evidence: `assert_ephemeral_target` was invoked and passed 8 times across the actual test execution below, correctly reaching both the source and target throwaway databases.

### Behavioral Spot-Checks / Probe Execution

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full integration test runs end-to-end | `bash scripts/__tests__/db-migration.integration.test.sh` | `Results: 53 passed, 0 failed`, exit 0 | ✓ PASS |
| Pre-existing DB-free regression test | `bash scripts/__tests__/db-import-local.test.sh` | `Results: 4 passed, 0 failed`, exit 0 | ✓ PASS |
| Pre-existing CSV cleanup regression test | `bash scripts/__tests__/csv-cleanup.test.sh` | `Results: 13 passed, 0 failed`, exit 0 | ✓ PASS |
| No Docker residue after run | `docker ps -a --filter name=futbold-dbmigr`, `docker network ls --filter name=futbold-dbmigr` | Both empty | ✓ PASS |
| No repo pollution after run | `git status --porcelain` | Empty | ✓ PASS |

All three suites were executed directly by the verifier (not taken from SUMMARY.md claims), using the machine's real Docker/psql/pg_dump toolchain. 53 individual assertions in the integration test covered: harness self-check (12), export (6), overwrite guard (2), import into differently-named target (1), data-fidelity exact-value assertions (17), idempotency (2), guard-abort with surviving-row evidence (4 + 2), local-importer round trip (2 + 2), declined-prompt abort (2), and the non-interactive `/dev/null` stdin proof (1).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|--------------|------------|-------------|--------|----------|
| TEST-02 | 74-01, 74-02, 74-03, 74-04, 74-05 | Integration-tested against ephemeral postgres:16, distinct port | ✓ SATISFIED | Port 55432 hardcoded and legible; test runs live and passes |
| TEST-03 | 74-04, 74-05 | Non-interactive stdin-driven prompts, asserts on restored row data, wired into CI with psql/pg_dump PATH check | ✓ SATISFIED | Confirmed via code read + live run + CI workflow inspection |

No orphaned requirements — REQUIREMENTS.md maps only TEST-02/TEST-03 to Phase 74, both claimed and satisfied.

### Anti-Patterns Found

No `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` markers found in any Phase 74 deliverable (`db-migration.integration.test.sh`, `_helpers.sh`, `db-migration-fixture.sql`, both CI workflow files, `docs/DB-MIGRATION.md`). No stub patterns, no hardcoded-empty return values in the new bash/YAML/SQL/docs artifacts (not applicable to this artifact type in the same sense as React/API code, but manually reviewed for equivalent smells — none found).

### Decision Coverage (D-01..D-13)

All 13 locked decisions from `74-CONTEXT.md` were verified as actually implemented in the codebase, not merely cited in plan frontmatter:

| Decision | Verified Implementation |
|----------|--------------------------|
| D-01 (script coverage: railway export/import + local) | Live-run confirmed all three subject scripts invoked and passed |
| D-02 (Cloud SQL gap documented, not stubbed) | `docs/DB-MIGRATION.md` §Test Coverage states gap plainly; no proxy stub found |
| D-03 (four assertion classes) | Field/row assertions, idempotency (`state_signature`), guard-abort (surviving rows), cross-DB portability all present and passing |
| D-04 (flyway/flyway image for schema) | `docker run ... flyway/flyway ... migrate` present, `backend/pom.xml` untouched |
| D-05 (purpose-built fixture, not seed-demo.sql) | `db-migration-fixture.sql` exists, comment explicitly disclaims coupling to seed-demo.sql |
| D-06 (one container, two DBs) | `SOURCE_DB`/`TARGET_DB` both created and migrated in the single container |
| D-07 (raw docker run, fixed port, EXIT trap) | `docker run --rm -d -p 55432:5432`, `trap cleanup EXIT INT TERM` present; verified no residue post-run |
| D-08 (dedicated test-scripts CI job, both workflows) | Confirmed in both workflow files |
| D-09 (skip locally, hard-fail in CI) | Preflight 2 logic present: `[[ "${CI:-}" == "true" ]]` branch |
| D-10 (psql/pg_dump PATH preflight, no install) | Preflight 1 present in test; CI jobs run `psql --version`/`pg_dump --version` |
| D-11 (one integration file + shared _helpers.sh) | Confirmed; `.integration.` infix present in filename |
| D-12 (existing DB-free test stays, untouched) | `db-import-local.test.sh` unchanged and still passes (4/4) |
| D-13 (no confirm-target.sh extraction, scripts unmodified) | `scripts/lib/` does not exist; `git diff` over all five scripts is empty |

### Human Verification Required

None. All must-haves were verified programmatically via direct code inspection, git history diffing, and live execution of the test suite (Docker, psql, pg_dump all available in this environment).

### Gaps Summary

No gaps found. All three roadmap success criteria are verified against the codebase (not SUMMARY.md claims), the safety-critical `assert_ephemeral_target` guard was independently scrutinized and found sound, the "unmodified scripts" property was proven via git diff rather than assumed, and the full test suite (53 assertions) plus both pre-existing regression suites were executed live by the verifier with clean results and no residue.

The Phase 74 top-level ROADMAP checkbox remains `[ ]` — this is correct per project convention (gated on UAT + security review, not a defect of this verification). Pre-existing repo-root `scratchpad/` directory and two stale `railway-export-*.sql` files predate this phase, are gitignored, and were correctly left untouched (logged in `deferred-items.md`) — not Phase 74 defects.

---

_Verified: 2026-07-26_
_Verifier: Claude (gsd-verifier)_
