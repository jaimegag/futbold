# Phase 74: DB-Migration Ephemeral-Postgres Test - Pattern Map

**Mapped:** 2026-07-25
**Files analyzed:** 7 (3 new, 4 modified)
**Analogs found:** 7 / 7

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|----------------|
| `scripts/__tests__/db-migration.integration.test.sh` | test | request-response (shell exec + DB assertions) | `scripts/__tests__/db-import-local.test.sh` (structure) + `scripts/seed-demo.sh` (safety-guard/psql style) | role-match (exact structural analog, richer scenario) |
| `scripts/__tests__/_helpers.sh` | utility (test helper library) | transform (assert functions) | `scripts/__tests__/db-import-local.test.sh` lines 9-41 + `csv-cleanup.test.sh` lines 10-78 (superset) | exact (helpers are literally duplicated between these two — this file is their extraction target) |
| `scripts/__tests__/db-migration-fixture.sql` | config (SQL fixture data) | batch (INSERT seed) | `scripts/seed-demo.sql` (structure/style only — do NOT reuse its content, see D-05) | role-match |
| `.github/workflows/ci-railway.yml` (MODIFIED — add `test-scripts` job) | config (CI workflow) | event-driven (CI job) | existing `test-backend` job in same file (lines 7-23) | exact |
| `.github/workflows/ci-cloudrun.yml` (MODIFIED — add `test-scripts` job + `needs:` gate) | config (CI workflow) | event-driven (CI job) | `test-backend`/`test-frontend` job shape in `ci-railway.yml` (cross-file analog — this file currently has no test jobs) | role-match (no in-file analog; must import pattern from sibling workflow) |
| `docs/DB-MIGRATION.md` (MODIFIED — add Cloud SQL coverage-gap note) | config (docs) | transform (prose edit) | existing "Prod-Import Safety Guard" section (lines 96-113) — same doc, same callout-box style | exact |
| `CLAUDE.md` (MODIFIED — add test command under "Testing & Verification") | config (docs) | transform (prose edit) | existing "Testing & Verification" section (lines 14-18) | exact |

## Pattern Assignments

### `scripts/__tests__/db-migration.integration.test.sh` (test, request-response)

**Analogs:** `scripts/__tests__/db-import-local.test.sh` (test scaffold/reporting) + `scripts/seed-demo.sh` (psql/safety-guard style) + `scripts/db-import-railway.sh` / `scripts/db-import-local.sh` (the unmodified subjects under test)

**Scaffold pattern — shebang, strict mode, REPO_ROOT derivation** (`db-import-local.test.sh` lines 1-7):
```bash
#!/usr/bin/env bash
set -euo pipefail

# Derive the repo root from this script's location (scripts/__tests__/ → ../../)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT="${REPO_ROOT}/scripts/db-import-local.sh"
```
Reuse this verbatim (three `SUBJECT`-like vars are needed here: paths to `db-export-railway.sh`,
`db-import-railway.sh`, `db-import-local.sh`).

**Result-reporting footer pattern** (`db-import-local.test.sh` lines 80-110):
```bash
echo ""
echo "=== db-import-local.sh DB-free validation tests ==="
echo ""
echo "[OPS-07] Syntax: bash -n exits 0"
test_syntax_valid
...
echo "==================================================="
echo "Results: ${PASS_COUNT} passed, ${FAIL_COUNT} failed"
echo ""
if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
```
Reuse this exit-code convention: `FAIL_COUNT > 0` → exit 1. Tag each test's echo line with the
originating requirement (`[SC-1]`, `[D-03.x]`) the way existing tests tag with `[OPS-07]`.

**Container lifecycle — model off `seed-demo.sh`'s trap-based cleanup** (`seed-demo.sh` line 71):
```bash
ADMIN_ERR="$(mktemp)"; trap 'rm -f "${ADMIN_ERR}"' EXIT
```
For D-07 (raw `docker run --rm -d -p 55432:5432 ...` + `EXIT` trap that removes the container),
follow this same "declare resource, `trap ... EXIT` immediately after" idiom — e.g.:
```bash
CONTAINER_NAME="futbold-db-migration-test-$$"
docker run --rm -d --name "${CONTAINER_NAME}" -p 55432:5432 \
  -e POSTGRES_DB=futbold -e POSTGRES_USER=futbold -e POSTGRES_PASSWORD=futbold \
  postgres:16 >/dev/null
trap 'docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true' EXIT
```
(Image, env var names, and credentials are mirrored from `docker-compose.yml` lines 2-16 below.)

**docker-compose.yml postgres service to mirror for image/credentials/healthcheck** (lines 1-16):
```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: futbold
      POSTGRES_USER: futbold
      POSTGRES_PASSWORD: futbold
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U futbold -d futbold"]
      interval: 5s
      timeout: 5s
      retries: 5
```
Translate the healthcheck into a bash readiness poll, e.g.:
```bash
for i in $(seq 1 30); do
  pg_isready -h 127.0.0.1 -p 55432 -U futbold -d futbold >/dev/null 2>&1 && break
  sleep 1
done
```

**Authoritative safety-check idiom to reuse for the guard-abort test (D-03.3)** —
`seed-demo.sh` §4b (lines 117-136) is the model for "ask the server what it actually is
connected to" rather than trusting a URL string; the test's guard-abort assertion should use the
same idea in reverse — after `db-import-railway.sh` aborts on a wrong typed name, assert via
`psql` that the pre-existing row(s) are still present:
```bash
psql "${SOURCE_URL}" -t -A -c "SELECT count(*) FROM players;"
# compare to the known pre-abort count — must be unchanged, not zero
```

**Non-interactive prompt driving (SC-2)** — both subjects use `read -r -p` (`db-import-railway.sh`
lines 31, 45; `db-import-local.sh` line 29). Drive them with piped answers, e.g.:
```bash
printf 'y\n%s\n' "${TARGET_DB}" | bash "${REPO_ROOT}/scripts/db-import-railway.sh" "${DUMP_FILE}"
```
For the guard-abort case, pipe a deliberately wrong second line:
```bash
printf 'y\nWRONG_NAME\n' | bash "${REPO_ROOT}/scripts/db-import-railway.sh" "${DUMP_FILE}"
```

**TARGET_DB derivation the test must match (do not hardcode)** — `db-import-railway.sh` lines 41:
```bash
TARGET_DB=$(printf '%s' "${RAILWAY_DATABASE_URL}" | sed -E 's#.*/([^/?]+)(\?.*)?$#\1#')
```
The test's `RAILWAY_DATABASE_URL` must point its path segment at the differently-named target DB
(D-06's `futbold_migr_target`) so this derivation naturally produces the value the test types.

**Export invocation + scratch-dir discipline (D-05/discretion item on CWD)** —
`db-export-railway.sh` writes `railway-export-$(date +%Y%m%d).sql` into the **current working
directory** (lines 8, 24) with an overwrite guard (lines 11-15). Per CLAUDE.md's scratch-file
rule and the phase's own discretion note, `cd` into a `mktemp -d` directory before invoking it:
```bash
WORKDIR="$(mktemp -d)"
trap '... ; rm -rf "${WORKDIR}"' EXIT   # combine with the container-cleanup trap
( cd "${WORKDIR}" && RAILWAY_DATABASE_URL="${SOURCE_URL}" bash "${REPO_ROOT}/scripts/db-export-railway.sh" )
DUMP_FILE="${WORKDIR}/railway-export-$(date +%Y%m%d).sql"
```

**Docker/tool preflight pattern (D-09, D-10)** — no direct analog exists in this repo (no prior
test shells out to `docker`), so this is synthesized from the phase's own decisions, following the
existing "guard clause + actionable message, then exit" idiom seen throughout `seed-demo.sh` (e.g.
lines 67, 111-115):
```bash
if ! command -v psql >/dev/null 2>&1 || ! command -v pg_dump >/dev/null 2>&1; then
  echo "Error: psql and pg_dump must be installed and on PATH." >&2
  echo "  brew install postgresql@16   # macOS" >&2
  echo "  apt-get install -y postgresql-client   # Debian/Ubuntu (preinstalled on ubuntu-latest)" >&2
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  if [[ "${CI:-}" == "true" ]]; then
    echo "Error: Docker is required in CI but 'docker info' failed." >&2
    exit 1
  fi
  echo "SKIPPED: Docker is not available locally — db-migration integration test skipped." >&2
  exit 0
fi
```

**Idempotency check (D-03.2)** — run the same import invocation twice back-to-back and assert
row counts are identical both times, and (per D-01/D-06) that sequences restarted via
`RESTART IDENTITY` — i.e. assert an inserted row's PK equals the fixture's expected value both
runs, not just that counts match.

**Cross-database portability (D-03.4)** — reuses D-06's second database
(`futbold_migr_target`, same container, Flyway-migrated) as the "differently-named" target the
same dump is loaded into, proving `docs/DB-MIGRATION.md`'s source-agnostic claim.

---

### `scripts/__tests__/_helpers.sh` (utility, transform)

**Analog:** the two near-identical helper blocks already in the repo — this file is their
extraction target (D-11).

**`assert_exit_code` (identical in both existing tests)** — `db-import-local.test.sh` lines 14-29
and `csv-cleanup.test.sh` lines 63-78 (byte-for-byte duplicate):
```bash
assert_exit_code() {
  local label="$1" expected="$2"
  shift 2
  local actual
  actual=0
  "$@" >/dev/null 2>&1 || actual=$?
  if [[ "${actual}" -eq "${expected}" ]]; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        expected exit code: ${expected}"
    echo "        actual exit code:   ${actual}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}
```

**`assert_grep`** — `db-import-local.test.sh` lines 31-41:
```bash
assert_grep() {
  local label="$1" pattern="$2" file="$3"
  if grep -qF "${pattern}" "${file}"; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        pattern not found: ${pattern}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}
```

**`assert_eq`, `assert_contains`, `assert_file_exists`, `assert_file_absent`** — only present in
`csv-cleanup.test.sh` lines 15-61 (not yet in `db-import-local.test.sh`); fold into `_helpers.sh`
as-is:
```bash
assert_eq() {
  local label="$1" expected="$2" actual="$3"
  if [[ "${expected}" == "${actual}" ]]; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        expected: $(printf '%q' "${expected}")"
    echo "        actual:   $(printf '%q' "${actual}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}
```

**`PASS_COUNT`/`FAIL_COUNT` declaration** — both tests declare these at the top before any
helper function (`db-import-local.test.sh` lines 11-12):
```bash
PASS_COUNT=0
FAIL_COUNT=0
```
Since `_helpers.sh` is `source`d, these must live in `_helpers.sh` too so callers don't
redeclare them — the new integration test and (optionally, per discretion) the two existing
tests all `source "${SCRIPT_DIR}/_helpers.sh"` and inherit both the counters and every
`assert_*` function.

**A new `assert_row_count` / `assert_field_equals` (no direct analog — synthesize)** — D-03.1
needs per-table row-count and exact-field assertions against a live Postgres connection, which
no existing helper does (all current `assert_*` operate on files/exit-codes/strings). Model the
new helper on the existing `assert_eq` shape (same PASS/FAIL bookkeeping and message format), but
source its "actual" value from `psql -t -A -c "..."`:
```bash
assert_row_count() {
  local label="$1" table="$2" expected="$3" db_url="$4"
  local actual
  actual="$(psql "${db_url}" -t -A -c "SELECT count(*) FROM ${table};")"
  assert_eq "${label}" "${expected}" "${actual}"
}
```

---

### `scripts/__tests__/db-migration-fixture.sql` (config, batch)

**Analog (style only, not content — D-05 explicitly forbids reusing `seed-demo.sql`):**
`scripts/seed-demo.sql` and the table/column list in `backend/src/main/resources/db/migration/V1__create_schema.sql` (lines 1-69).

**Tables and FK shape to model the fixture on** (`V1__create_schema.sql` lines 1-61):
```sql
CREATE TABLE players (
    id BIGSERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL,
    jersey_number INT NOT NULL UNIQUE, photo_url VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE tournaments (
    id BIGSERIAL PRIMARY KEY, name VARCHAR(200) NOT NULL,
    format VARCHAR(10) NOT NULL CHECK (format IN ('LEAGUE','CUP')), ...
);
CREATE TABLE matches (
    id BIGSERIAL PRIMARY KEY, tournament_id BIGINT NOT NULL REFERENCES tournaments(id),
    match_date DATE NOT NULL, opponent VARCHAR(200) NOT NULL, ...
    goals_for INT, goals_against INT, ...
);
CREATE TABLE player_match_stats (
    id BIGSERIAL PRIMARY KEY, match_id BIGINT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id BIGINT NOT NULL REFERENCES players(id),
    goals INT NOT NULL DEFAULT 0, assists INT NOT NULL DEFAULT 0, minutes_played INT NOT NULL DEFAULT 0, ...
);
```
A minimal fixture satisfying D-03.1's "FK-linked pair + exact-value assertions" needs at least:
`players` (2+ rows, distinct `name`/`jersey_number`) → `tournaments` (1 row) → `matches`
(1 row, referencing the tournament, with a specific `goals_for`/`goals_against` score) →
`player_match_stats` (rows linking players to the match with specific `goals`/`assists` values).
This gives the test concrete fields to assert exactly (a player's name + jersey_number, a match's
score) per D-03.1.

**Statement style — plain `INSERT INTO ... VALUES` with `ON_ERROR_STOP` compatibility**, matching
how `seed-demo.sh` applies its fixture (line 139):
```bash
psql "${DEMO_DATABASE_URL}" -v ON_ERROR_STOP=1 -f "${SEED_FILE}"
```
The new fixture must be plain `INSERT` statements (no `TRUNCATE`/`DELETE` — the container starts
empty after Flyway migrate) applied the same way inside the new test.

---

### `.github/workflows/ci-railway.yml` (config, event-driven) — add `test-scripts` job

**Analog:** the existing `test-backend` job in the same file (lines 7-23).

**Job shape to mirror (checkout → setup → run), adapted for a Docker-based bash test rather than Maven:**
```yaml
  test-backend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend
    steps:
      - uses: actions/checkout@v5
      - name: Set up JDK 21
        uses: actions/setup-java@v5
        with:
          java-version: '21'
          distribution: 'temurin'
          cache: maven
      - name: Run backend unit + Testcontainers ITs
        run: mvn --batch-mode verify
        env:
          SPRING_PROFILES_ACTIVE: it
```
New `test-scripts` job needs no `setup-java`/`setup-node` (only `actions/checkout` + the script
itself, since `ubuntu-latest` ships `psql`/`pg_dump`/Docker per D-10):
```yaml
  test-scripts:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - name: Run db-migration integration test
        run: bash scripts/__tests__/db-migration.integration.test.sh
```

**`deploy` job's existing `needs:` array to extend** (lines 47-50):
```yaml
  deploy:
    runs-on: ubuntu-latest
    needs: [test-backend, test-frontend]
```
Per D-08, `test-scripts` is added **alongside** `test-backend`/`test-frontend` in this file (not
gating `deploy` here is acceptable/unspecified by D-08 for this file — but adding it to `needs:`
is the safer literal reading of "new dedicated job... added to both workflows"; confirm against
D-08's exact wording during planning — it only explicitly requires the `needs:` gate for
`ci-cloudrun.yml`).

---

### `.github/workflows/ci-cloudrun.yml` (config, event-driven) — add `test-scripts` job + `needs:` gate

**No in-file analog** — this file is currently deploy-only (single `deploy` job, lines 6-91,
`environment: production`, GCP auth via `google-github-actions/auth@v3`). Import the `test-scripts`
job pattern from `ci-railway.yml` (identical job body as above) and add a `needs:` gate that does
not exist in this file today:

**Current `deploy` job header (no `needs:`) — lines 7-13:**
```yaml
  deploy:
    runs-on: ubuntu-latest
    environment: production
    permissions:
      contents: read
      id-token: write
```
Add `needs: [test-scripts]` here (D-08). This is the first test gate this file has ever had.

---

### `docs/DB-MIGRATION.md` (config, transform) — Cloud SQL coverage-gap note

**Analog:** the existing "Prod-Import Safety Guard" callout section in the same file (lines 96-113) — same doc, same "state the safety property plainly in its own section" convention.

**Section style to mirror:**
```markdown
## Prod-Import Safety Guard (type-to-confirm)

Both **prod** import targets (`db-import-cloudsql.sh` and `db-import-railway.sh`) perform a
destructive `TRUNCATE … RESTART IDENTITY CASCADE` against a **live production database**. In
addition to the existing `[y/N]` confirmation, each script now:
...
```
Add a new section (e.g. `## Test Coverage`) in the same declarative, numbered-claim style,
covering D-02's point: the Cloud SQL export/import pair is **not directly exercised** by the
Phase 74 integration test (its `TRUNCATE`/type-to-confirm/import body is identical to the Railway
pair and is covered indirectly); only its `cloud-sql-proxy` invocation is unverified by automation
and remains manually verified.

---

### `CLAUDE.md` (config, transform) — document new test command

**Analog:** existing "Testing & Verification" bullets (lines 14-18):
```markdown
## Testing & Verification

- **Frontend test gate — run it, don't assume it ran.** Any plan/phase that touches `frontend/` MUST run `cd frontend && npm run lint && npm run test` ...
- **Backend tests:** `cd backend && mvn -B test` (unit + Testcontainers ITs; Docker required). Covered by CI's `test-backend` job; run locally when backend code changes.
```
Add a third bullet in the same "what to run + why + what covers it in CI" shape, e.g.:
```markdown
- **DB-migration scripts test:** `bash scripts/__tests__/db-migration.integration.test.sh`
  (ephemeral `postgres:16` container on port 55432; Docker required — skips locally without
  Docker, hard-fails in CI). Covered by the `test-scripts` job in both `ci-railway.yml` and
  `ci-cloudrun.yml`; run locally when any `scripts/db-*.sh` file changes.
```

---

## Shared Patterns

### Bash test scaffold (shebang, strict mode, REPO_ROOT, PASS/FAIL reporting)
**Source:** `scripts/__tests__/db-import-local.test.sh` lines 1-12, 80-110
**Apply to:** `db-migration.integration.test.sh`, `_helpers.sh` (counters only)
```bash
#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
```

### Guard-clause-then-exit error style
**Source:** `scripts/seed-demo.sh` (throughout, e.g. lines 61-65, 111-115)
**Apply to:** the new preflight checks (Docker, psql/pg_dump) in the integration test
```bash
echo "Error: <specific reason>." >&2
echo "<actionable fix>" >&2
exit 1
```

### Password-safe URL display / DB-name derivation
**Source:** `scripts/db-import-railway.sh` lines 23, 41
**Apply to:** any test log output that echoes a connection string
```bash
DISPLAY_TARGET=$(printf '%s' "${URL}" | sed -E 's#^([a-zA-Z][a-zA-Z0-9+.-]*://)[^@/]*@#\1#')
TARGET_DB=$(printf '%s' "${URL}" | sed -E 's#.*/([^/?]+)(\?.*)?$#\1#')
```

### `psql -v ON_ERROR_STOP=1` for every DML/DDL invocation
**Source:** `scripts/seed-demo.sh` line 139; `scripts/db-import-railway.sh` lines 53, 55
**Apply to:** every `psql -f`/`psql -c` call the test makes directly (fixture load, TRUNCATE checks, count queries should use `-t -A` for parseable output as in `seed-demo.sh` line 72, 93, 122, 130, 144)

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| Docker container lifecycle (raw `docker run`/readiness-poll/`trap` cleanup for a throwaway Postgres, D-07) | (embedded in test file) | event-driven | No existing script in this repo starts/stops a Docker container directly — `docker-compose.yml` only defines services for `docker compose up`, never invoked from a bash test. Synthesized from `seed-demo.sh`'s trap-based single-resource cleanup idiom (extended to a container instead of a temp file) and `docker-compose.yml`'s image/credential/healthcheck values. |
| Flyway-via-Docker schema application (`flyway/flyway` image mounting migrations, D-04) | (embedded in test file) | file-I/O | No existing script invokes Flyway outside the Spring Boot app (`flyway-core` is a runtime dep only, no `flyway-maven-plugin`, no CLI usage anywhere in the repo). This is a new integration point with no in-repo precedent — plan around the Flyway CLI Docker image's documented `migrate` command and volume-mount syntax (`-v <host-path>:/flyway/sql`), not a repo analog. |

## Metadata

**Analog search scope:** `scripts/`, `scripts/__tests__/`, `.github/workflows/`, `docs/`, `backend/src/main/resources/db/migration/`, `docker-compose.yml`, `CLAUDE.md`
**Files scanned:** 15 (7 scripts, 2 existing test files, 2 workflow files, 1 docs file, 13 migration files listed/1 read, docker-compose.yml, CLAUDE.md)
**Pattern extraction date:** 2026-07-25
