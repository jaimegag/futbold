# Phase 74: DB-Migration Ephemeral-Postgres Test - Context

**Gathered:** 2026-07-25
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers **an automated bash integration test** that runs the real, unmodified
DB-migration scripts end-to-end against a throwaway `postgres:16` Docker container, plus the
CI wiring that makes it run. It closes the carried-forward v3.6 debt item (TEST-02, TEST-03).

**In scope:** a new integration test under `scripts/__tests__/`, a purpose-built fixture SQL
file, ephemeral-container lifecycle management, a new `test-scripts` CI job in both workflows,
and a documentation note about the untestable Cloud SQL leg.

**Out of scope:** any change to the behavior of the `db-export-*.sh` / `db-import-*.sh` scripts
themselves (SC-1 requires testing them *unmodified*); product code; the `scripts/lib/confirm-target.sh`
guard extraction (deferred — see `<deferred>`).

</domain>

<decisions>
## Implementation Decisions

### Script Coverage

- **D-01:** The test drives the **railway export→import pair plus the local importer**, all
  unmodified: `db-export-railway.sh` produces a real data-only dump from the ephemeral DB, and
  that dump is fed to both `db-import-railway.sh` (exercises the type-to-confirm guard) and
  `db-import-local.sh` (plain y/N prompt). This works with zero script changes because both take
  a plain libpq URL from `RAILWAY_DATABASE_URL` / `LOCAL_DATABASE_URL`.
- **D-02:** The **Cloud SQL pair is explicitly out of scope** — `db-export-cloudsql.sh` /
  `db-import-cloudsql.sh` hard-code `SQL_INSTANCE_CONN` and shell out to `cloud-sql-proxy`, which
  cannot run in CI. Do **not** stub the proxy. Instead, state plainly in the test file header
  **and** in `docs/DB-MIGRATION.md` that the cloudsql pair is covered only indirectly (identical
  TRUNCATE + type-to-confirm + import body, exercised via the railway pair) and that its proxy leg
  is manually verified. Honest gap over a fake test.
- **D-03:** All four assertion classes are required:
  1. **Row counts + specific field values** — per-table counts match the fixture, plus exact field
     reads (e.g. a player's name and jersey_number, a match score) so a silently-empty or
     column-shifted import fails.
  2. **Idempotency** — run the importer twice; end state identical (no duplicate rows, sequences
     restarted by `RESTART IDENTITY`).
  3. **Guard aborts before TRUNCATE** — feed a wrong/empty typed DB name to `db-import-railway.sh`;
     assert it exits non-zero **and** that the pre-existing rows are still present. Exit code alone
     is not sufficient evidence the abort preceded the destructive statement.
  4. **Cross-database portability** — the same dump loads into a second, differently-named database,
     proving the source-agnostic claim `docs/DB-MIGRATION.md` makes.

### Schema & Fixture Setup

- **D-04:** Schema is applied with the **`flyway/flyway` Docker image**, mounting
  `backend/src/main/resources/db/migration` at `/flyway/sql` and running `migrate`. Chosen over
  `psql -f` because it gives real Flyway semantics (correct version ordering — a plain glob sorts
  V1, V10…V13, V2; checksums; and an actual `flyway_schema_history` table, without which the
  exporters' `--exclude-table=flyway_schema_history` flag would go untested). Docker is already a
  hard requirement here, so this adds no new dependency and **no `backend/pom.xml` change** (there
  is currently no `flyway-maven-plugin` — only `flyway-core` as a runtime dep).
- **D-05:** Fixture data is a **purpose-built SQL file in `scripts/__tests__/`** (e.g.
  `db-migration-fixture.sql`) — a handful of rows across several tables, including FK-linked ones.
  Deliberately **not** `scripts/seed-demo.sql`: that file is owned by the Phase 73 README-screenshot
  workflow, and coupling this test's exact-field assertions to it means every screenshot retune
  silently breaks the test.
- **D-06:** **One container, two databases.** A single `postgres:16` container on the distinct port
  hosts both the source DB and a second, differently-named target DB (e.g. `futbold_migr_target`),
  each migrated by Flyway. One lifecycle to manage, and the differing DB name is exactly what the
  type-to-confirm guard keys off — so it strengthens D-03.3 as well.

### Container Lifecycle

- **D-07:** **Raw `docker run --rm -d -p 55432:5432`** with a distinctive container name, a
  `pg_isready` readiness poll, and an `EXIT` trap that always removes the container. A **fixed
  non-default host port (55432)** is deliberate: it makes the "can never touch a real dev/prod DB"
  property of SC-1 visible on inspection rather than derived at runtime. No compose file, no new tooling.

### CI Wiring

- **D-08:** A **new dedicated `test-scripts` job**, not a step inside `test-backend`. It is added to
  **both** workflows: alongside `test-backend` in `.github/workflows/ci-railway.yml`, and to
  `.github/workflows/ci-cloudrun.yml` as a `needs:` gate on the deploy job.
  **Rationale / finding:** SC-3's phrase "the CI backend job" does not match the repo. `test-backend`
  exists only in `ci-railway.yml`, which is `workflow_dispatch:`-only; `ci-cloudrun.yml` — the primary
  deploy target since v3.6 — has **no test jobs at all** and currently ships straight to production
  untested. Wiring only into `test-backend` would satisfy SC-3's letter while leaving the primary
  deploy path ungated. This decision satisfies SC-3's intent and closes that gap.
- **D-09:** **Skip locally without Docker, hard-fail in CI.** Exit 0 with a clear `SKIPPED` banner
  when `docker info` fails — *unless* `CI=true` (GitHub Actions sets this automatically), in which
  case fail loudly. Mirrors the Testcontainers `disabledWithoutDocker` spirit the source todo cites,
  without letting the CI leg silently no-op, which is how this class of gate rots.
- **D-10:** **Assert `psql`/`pg_dump` presence; do not install.** A preflight `command -v psql pg_dump`
  that exits non-zero with an actionable install hint. `ubuntu-latest` ships `postgresql-client`
  preinstalled, so no install step is needed — the check exists precisely as a guard against that
  silently changing, which is what SC-3 asks for. Note the scripts under test call the **host's**
  `psql`/`pg_dump`, so running them via `docker exec` would not test the scripts as written.

### Test File Layout

- **D-11:** **One integration file plus a shared helper.** `db-migration.integration.test.sh` holds
  the whole export→import scenario; the `assert_*` helpers move into a small sourced `_helpers.sh`
  (they are currently copy-pasted between `csv-cleanup.test.sh` and `db-import-local.test.sh`). The
  `.integration.` infix distinguishes the Docker-requiring test from the DB-free ones at a glance.
  Refactoring the two existing tests onto the shared helper is acceptable but not required.
- **D-12:** The existing DB-free `scripts/__tests__/db-import-local.test.sh` **stays** — it is a
  cheap, fast plumbing/regression layer (syntax, arg/file guards) that complements rather than
  duplicates this integration test.

### Guard Refactor — Explicitly Declined for This Phase

- **D-13:** **Do not extract** the duplicated type-to-confirm guard into `scripts/lib/confirm-target.sh`
  during Phase 74. `db-import-railway.sh` and `db-import-cloudsql.sh` stay byte-for-byte unmodified.
  SC-1's "real, unmodified" wording is the point of the phase: the test must prove the scripts an
  operator actually runs are safe. Refactoring destructive guard code in the same phase that first
  tests it means the test never validates the version that shipped. Deferred to a later phase, once
  this test exists as the regression net.

### Claude's Discretion

- Exact fixture table selection and row values (must include at least one FK-linked pair and enough
  fields for meaningful exact-value assertions).
- Container name, readiness-poll timeout and retry count, and dump file naming/cleanup within the
  test's temp area.
- Precise wording of the `SKIPPED` banner and the preflight failure hints.
- Whether to retrofit `csv-cleanup.test.sh` / `db-import-local.test.sh` onto the new `_helpers.sh`.
- How the export step handles `db-export-railway.sh`'s date-stamped output filename and its
  overwrite guard (the script writes `railway-export-$(date +%Y%m%d).sql` into the CWD — the test
  must run it from a temp dir so it never litters the repo root, per the CLAUDE.md scratch rule).

### Folded Todos

- **`.planning/todos/pending/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md`**
  — "Integration test for DB migration scripts (export→import against ephemeral Postgres)" (area:
  testing, `resolves_phase: 74`). This is the original source of TEST-02/03, surfaced during Phase 67
  UAT. Its extra detail is folded in as scope: the idempotency check (D-03.2), the guard-abort check
  (D-03.3), the source-agnostic/portability claim (D-03.4), and keeping the DB-free test (D-12). Its
  `scripts/lib/confirm-target.sh` suggestion is the one part **not** folded — see D-13 and `<deferred>`.
  **Close this todo when Phase 74 completes.**

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase source & requirements
- `.planning/ROADMAP.md` §"Phase 74: DB-Migration Ephemeral-Postgres Test" — goal + 3 success criteria
- `.planning/REQUIREMENTS.md` — TEST-02, TEST-03 (lines 39–40)
- `.planning/todos/pending/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md`
  — folded todo; the Problem/Solution sketch that TEST-02/03 were derived from

### Scripts under test (must remain unmodified)
- `scripts/db-export-railway.sh` — data-only `pg_dump`, date-stamped output, overwrite guard, atomic temp-file rename
- `scripts/db-import-railway.sh` — y/N confirm + **type-to-confirm guard** + `TRUNCATE … RESTART IDENTITY CASCADE` + `psql -f`
- `scripts/db-import-local.sh` — y/N confirm only; same TRUNCATE + import body
- `scripts/db-export-cloudsql.sh`, `scripts/db-import-cloudsql.sh` — out of scope (D-02), read for the doc note only

### Test conventions to follow
- `scripts/__tests__/db-import-local.test.sh` — existing DB-free test; assert helper style, PASS/FAIL counters, repo-root derivation
- `scripts/__tests__/csv-cleanup.test.sh` — the larger bash-test exemplar in this repo

### Schema & data
- `backend/src/main/resources/db/migration/` — V1–V13, plain SQL, no Flyway placeholders (mount point for the flyway image)
- `docker-compose.yml` — the `postgres:16` image, credentials, and `pg_isready` healthcheck to mirror
- `scripts/seed-demo.sh` §4/§4b — the authoritative post-connection safety-guard pattern (`current_database()` + `inet_server_addr()`); a good model for how this repo proves it is talking to a throwaway DB

### CI & docs to modify
- `.github/workflows/ci-railway.yml` — `test-backend` / `test-frontend` job shape; new `test-scripts` job goes here
- `.github/workflows/ci-cloudrun.yml` — currently deploy-only, no test jobs; `test-scripts` becomes a `needs:` gate
- `docs/DB-MIGRATION.md` — source-agnostic claim being tested (D-03.4); receives the Cloud SQL coverage-gap note (D-02)
- `CLAUDE.md` §"Testing & Verification" — where the new test command should be documented

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`scripts/__tests__/db-import-local.test.sh`** — `assert_exit_code` / `assert_grep` helpers and the
  `PASS_COUNT`/`FAIL_COUNT` reporting block; these become the seed for the shared `_helpers.sh` (D-11).
- **`docker-compose.yml` postgres service** — exact image (`postgres:16`), credentials
  (`futbold`/`futbold`/`futbold`) and `pg_isready -U futbold -d futbold` healthcheck to mirror in the
  raw `docker run` + readiness poll.
- **`scripts/seed-demo.sh`** — a worked example of an authoritative pre-TRUNCATE safety check that asks
  the *server* what it is connected to rather than trusting URL parsing.
- **`backend/src/main/resources/db/migration/`** — 13 plain-SQL migrations, no placeholders, mountable
  directly into the `flyway/flyway` image.

### Established Patterns
- Bash tests live in `scripts/__tests__/*.test.sh`, are executable, `set -euo pipefail`, derive
  `REPO_ROOT` from `${BASH_SOURCE[0]}`, and exit 1 when `FAIL_COUNT > 0`.
- Every importer derives its table list at runtime from `pg_tables` (excluding `flyway_schema_history`)
  and quotes via `quote_ident()` — so the ephemeral DB **must** have the schema before any importer runs.
- Both prod importers strip userinfo before displaying the target; the railway importer derives
  `TARGET_DB` from the URL path segment — that derived name is what the test must type to pass, and
  must deliberately mistype to trigger the abort.
- Scratch files must never land in the repo root (CLAUDE.md) — the test's dumps and temp dirs go to a
  `mktemp -d` area, and the exporter must be invoked from inside it.

### Integration Points
- `RAILWAY_DATABASE_URL` / `LOCAL_DATABASE_URL` env vars are the seams that let unmodified prod scripts
  be pointed at `127.0.0.1:55432`.
- Confirmation prompts use `read -r -p` on stdin — drivable non-interactively by piping/heredoc'ing the
  answers (SC-2's "no hang in non-TTY CI").
- The new `test-scripts` CI job is the first test gate on `ci-cloudrun.yml`, which today deploys with no
  tests at all.

</code_context>

<specifics>
## Specific Ideas

- Port **55432** specifically, so the isolation property is legible at a glance in the source.
- The guard-abort assertion must check **surviving row data**, not just the exit code — an exit code
  alone cannot distinguish "aborted before TRUNCATE" from "truncated then failed".
- The Cloud SQL coverage gap should be **written down in `docs/DB-MIGRATION.md`**, not just in a code
  comment, so an operator reading the runbook knows which leg is machine-verified and which is not.

</specifics>

<deferred>
## Deferred Ideas

- **Extract the type-to-confirm guard into `scripts/lib/confirm-target.sh`** — the guard is duplicated
  verbatim between `db-import-railway.sh` and `db-import-cloudsql.sh`. Declined for Phase 74 (D-13)
  because the test must first validate the shipped, unmodified scripts. Worth a small future phase now
  that a regression net will exist.
- **A test-triggered-on-push CI workflow** — neither existing workflow runs automatically
  (`workflow_dispatch:` only), so no test in this repo runs without a human dispatching a deploy. The
  `test-scripts` job (D-08) does not change that; introducing the repo's first automatic CI trigger is
  a separate, larger decision.
- **Cloud SQL proxy leg coverage** — would need a stub or a real GCP integration environment. Out of
  scope by D-02; revisit only if the proxy invocation itself ever regresses.

</deferred>

---

*Phase: 74-DB-Migration Ephemeral-Postgres Test*
*Context gathered: 2026-07-25*
