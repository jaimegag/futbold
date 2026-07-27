# Phase 74: DB-Migration Ephemeral-Postgres Test - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-25
**Phase:** 74-DB-Migration Ephemeral-Postgres Test
**Areas discussed:** Script coverage scope, Schema + fixture setup, CI wiring target, Guard refactor + container lifecycle

---

## Todo Cross-Reference

| Option | Description | Selected |
|--------|-------------|----------|
| Fold it in | Treat the todo's sketch as in-scope guidance; close the todo when Phase 74 completes | ✓ |
| Review only, don't fold | Keep it pending; stick strictly to ROADMAP success criteria | |

**User's choice:** Fold it in
**Notes:** `2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md` carries
`resolves_phase: 74` in its front matter and is the origin of TEST-02/03. Its guard-extraction
suggestion was the one part not folded (see Guard refactor below).

---

## Script Coverage Scope

### Which scripts get driven end-to-end?

| Option | Description | Selected |
|--------|-------------|----------|
| Railway pair + local importer | Real export via `db-export-railway.sh`, then both importers; covers export, both prompt styles, and the source-agnostic claim with zero script modification | ✓ |
| Local importer only | Smallest surface; never exercises a real exporter or the type-to-confirm guard | |
| All five, stubbing cloud-sql-proxy | Max coverage, but tests our stub rather than GCP | |

**User's choice:** Railway pair + local importer
**Notes:** Enabled by the scouting finding that `RAILWAY_DATABASE_URL` is a plain libpq URL, so the
prod importer can be pointed at the ephemeral container unmodified.

### How to handle the Cloud SQL pair?

| Option | Description | Selected |
|--------|-------------|----------|
| Out of scope, documented | State the gap in the test header and DB-MIGRATION.md; covered indirectly via the identical railway body | ✓ |
| Syntax/static checks only | `bash -n` + greps as a cheap regression net | |
| Stub the proxy and run them | Fake `cloud-sql-proxy` on PATH pointing at the ephemeral container | |

**User's choice:** Out of scope, documented
**Notes:** Honest gap preferred over a fake test.

### Which invariants to assert? (multi-select)

| Option | Description | Selected |
|--------|-------------|----------|
| Row counts + specific field values | Counts match fixture, plus exact field reads | ✓ |
| Idempotency — second run, same state | No duplicate rows, sequences restarted | ✓ |
| Guard aborts before TRUNCATE | Wrong typed name → non-zero exit AND rows still present | ✓ |
| Cross-database portability | Dump loads into a second, differently-named DB | ✓ |

**User's choice:** All four
**Notes:** Selecting cross-DB portability drove the "two databases" decision in the next area.

---

## Schema + Fixture Setup

### How does the ephemeral DB get the schema?

| Option | Description | Selected |
|--------|-------------|----------|
| flyway/flyway Docker image | Real Flyway semantics: version ordering, checksums, and a real `flyway_schema_history` table | ✓ |
| psql -f each V*.sql in version order | Dependency-free, but needs version-aware sort and creates no `flyway_schema_history` | |
| Boot the backend against it | Highest fidelity; drags the JVM into a bash scripts test | |

**User's choice:** flyway/flyway Docker image
**Notes:** Confirmed during scouting that `backend/pom.xml` has no `flyway-maven-plugin` (only
`flyway-core`), so `mvn flyway:migrate` was not available without a pom change. The Docker image
avoids that entirely.

### Where does fixture data come from?

| Option | Description | Selected |
|--------|-------------|----------|
| Purpose-built fixture in scripts/__tests__/ | Test owns its expected values; decoupled from the screenshot workflow | ✓ |
| Reuse scripts/seed-demo.sql | No new fixture, already synthetic; but couples this test to Phase 73's demo data | |
| Generate inline in the test | Fixture adjacent to assertions; bloats the test file | |

**User's choice:** Purpose-built fixture in `scripts/__tests__/`

### How to provision the second (portability target) database?

| Option | Description | Selected |
|--------|-------------|----------|
| Second DB in the same container | One lifecycle; the differing DB name also strengthens the type-to-confirm test | ✓ |
| Two separate containers | Closer to real Railway→Cloud SQL topology; doubles startup and teardown | |

**User's choice:** Second DB in the same container

---

## CI Wiring Target

### Where should the test run?

| Option | Description | Selected |
|--------|-------------|----------|
| New `test-scripts` job, both workflows | Added to ci-railway.yml alongside test-backend, and to ci-cloudrun.yml as a `needs:` deploy gate | ✓ |
| Add a step to existing `test-backend` | Literal SC-3 reading; runs only on manual Railway dispatch, leaves ci-cloudrun untested | |
| New push-triggered workflow | Only option that runs automatically; introduces the repo's first automatic CI trigger | |

**User's choice:** New `test-scripts` job, both workflows
**Notes:** Surfaced during scouting — SC-3's "the CI backend job" does not match the repo. `test-backend`
lives only in the `workflow_dispatch:`-only ci-railway.yml, and ci-cloudrun.yml (primary deploy target
since v3.6) has no test jobs at all. The push-trigger option was noted as a deferred idea rather than
taken, since it is a larger separate decision.

### Behavior when Docker is unavailable?

| Option | Description | Selected |
|--------|-------------|----------|
| Skip locally, hard-fail in CI | SKIPPED banner when `docker info` fails, unless `CI=true` | ✓ |
| Always skip when Docker is absent | Uniform, but the CI job could silently go green testing nothing | |
| Always hard-fail | Docker is a stated project prerequisite | |

**User's choice:** Skip locally, hard-fail in CI

### How to satisfy the psql/pg_dump PATH check?

| Option | Description | Selected |
|--------|-------------|----------|
| Assert presence, fail with install hint | `command -v psql pg_dump` preflight; ubuntu-latest already ships postgresql-client | ✓ |
| Assert, and install in CI if missing | Adds `apt-get install postgresql-client`; robust to runner drift, slower | |
| Run psql inside the container via docker exec | Would not test the scripts as written — they call the host binaries | |

**User's choice:** Assert presence, fail with install hint

---

## Guard Refactor + Container Lifecycle

### Extract the type-to-confirm guard into scripts/lib/confirm-target.sh?

| Option | Description | Selected |
|--------|-------------|----------|
| No refactor — test as-is | Scripts stay byte-for-byte unmodified; note the extraction as a deferred idea | ✓ |
| Refactor first, then test the result | Removes duplication permanently; changes destructive code with no pre-existing regression net | |
| Test as-is now, refactor in a later plan of this phase | Gets both, but grows the phase | |

**User's choice:** No refactor — test as-is
**Notes:** SC-1's "real, unmodified" wording was treated as the controlling constraint — testing the
version that actually shipped is the point of the phase.

### Container start/teardown?

| Option | Description | Selected |
|--------|-------------|----------|
| Raw `docker run` + trap cleanup, fixed port | `-p 55432:5432`, pg_isready poll, EXIT trap; isolation visible on inspection | ✓ |
| Random free port | Immune to port collisions; safety property becomes runtime-derived | |
| A dedicated docker-compose test file | Reuses the existing healthcheck; second compose file to keep in sync | |

**User's choice:** Raw `docker run` + trap cleanup, fixed port 55432

### Test file structure?

| Option | Description | Selected |
|--------|-------------|----------|
| One integration file + shared helper | `db-migration.integration.test.sh` + extracted `_helpers.sh`; `.integration.` infix marks the Docker-requiring test | ✓ |
| One integration file, helpers copy-pasted | Matches existing convention exactly; third copy of the helpers | |
| Split per script under test | Cleaner failure attribution; needs a shared fixture layer to avoid three container starts | |

**User's choice:** One integration file + shared helper

---

## Claude's Discretion

- Exact fixture table selection and row values (must include at least one FK-linked pair).
- Container name, readiness-poll timeout/retries, dump file naming and temp-area cleanup.
- Wording of the SKIPPED banner and preflight failure hints.
- Whether to retrofit the two existing bash tests onto the new shared `_helpers.sh`.
- How to handle `db-export-railway.sh`'s date-stamped output filename and overwrite guard (must run
  from a temp dir — repo root must stay clean per CLAUDE.md).

## Deferred Ideas

- Extract the type-to-confirm guard into `scripts/lib/confirm-target.sh` — after this test exists as
  the regression net.
- A push-triggered CI workflow — neither existing workflow runs automatically today; introducing the
  repo's first automatic trigger is a separate decision.
- Cloud SQL proxy leg coverage — needs a stub or a real GCP integration environment.
