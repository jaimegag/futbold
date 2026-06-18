---
phase: 48-railway-local-postgres-migration
reviewed: 2026-06-18T00:00:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - scripts/db-import-local.sh
  - scripts/db-import-cloudsql.sh
  - scripts/__tests__/db-import-local.test.sh
  - docs/DB-MIGRATION.md
findings:
  critical: 1
  warning: 4
  info: 3
  total: 8
status: issues_found
---

# Phase 48: Code Review Report

**Reviewed:** 2026-06-18
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found

## Summary

Reviewed the Railway → local-Postgres DB import scripts (`db-import-local.sh`,
adapted from `db-import-cloudsql.sh`), the DB-free test harness, and the
migration runbook. The quoting, `set -euo pipefail` discipline, and
`quote_ident()`-based TRUNCATE safety carried over cleanly from the Cloud SQL
script, and the connection-failure path aborts correctly (a standalone
`VAR=$(psql …)` assignment propagates a non-zero psql exit under `set -e`, so a
connection error stops the script with psql's own stderr rather than masquerading
as "no tables found").

The most serious problem is in the destructive-operation confirmation prompt:
`db-import-local.sh` hardcodes the displayed target as `futbold @ localhost:5432`
even though `LOCAL_DATABASE_URL` is overridable. A user who points the override at
a different host/DB is shown a confirmation that lies about what is about to be
TRUNCATEd — defeating the entire purpose of the guard before an irreversible wipe.
Secondary issues: passwords embedded in the connection URL leak into `ps` output,
the table-list query lacks `ON_ERROR_STOP`, and the documented idempotency claim
glosses over identity-sequence desync after a `--data-only` reload.

## Critical Issues

### CR-01: Confirmation prompt hardcodes target host/DB, contradicting the overridable URL

**File:** `scripts/db-import-local.sh:24`
**Issue:** The script accepts an overridable `LOCAL_DATABASE_URL` (line 6) and
performs a destructive `TRUNCATE … RESTART IDENTITY CASCADE` (line 33). The safety
prompt that precedes the wipe hardcodes the target:

```bash
echo "Target DB: futbold @ localhost:5432"
```

If an operator exports `LOCAL_DATABASE_URL` pointing at a different DB/host (the
documented override path — `docs/DB-MIGRATION.md:116-121`), the confirmation
prompt still prints `futbold @ localhost:5432`. The human reads a reassuring,
incorrect target, types `y`, and TRUNCATEs the wrong database. For an irreversible
destructive operation, a confirmation that does not reflect the actual target is a
data-loss hazard, not just a cosmetic bug. The Cloud SQL variant
(`db-import-cloudsql.sh:43`) is safe-by-construction because the host is fixed at
`127.0.0.1` by the proxy, but that invariant does not hold for the local script.
**Fix:** Derive the displayed target from the actual URL so the prompt cannot
diverge from reality. For example:

```bash
# Mask any password, then show the real host/db being targeted.
SAFE_URL="$(printf '%s' "${LOCAL_DATABASE_URL}" | sed -E 's#(://[^:/@]+):[^@]*@#\1:****@#')"
echo "Target DB: ${SAFE_URL}"
```

Or, at minimum, echo the raw `${LOCAL_DATABASE_URL}` (accepting the password-in-URL
caveat from WR-01) so the prompt always reflects the genuine destination.

## Warnings

### WR-01: Password embedded in connection URL leaks into process listing

**File:** `scripts/db-import-local.sh:14,33,35` (and `scripts/db-import-cloudsql.sh:33,52,54`)
**Issue:** Each `psql "${LOCAL_DATABASE_URL}" …` passes the full URL — including the
password — as an argv element. On a shared or multi-user host, the password is
visible to any user via `ps aux` / `/proc/<pid>/cmdline` for the lifetime of each
psql invocation. The default local credentials are low-value, but the override path
and the Cloud SQL script carry real instance passwords.
**Fix:** Prefer libpq environment variables or a `.pgpass` file so the secret never
appears in argv. e.g. split the URL into `PGHOST`/`PGPORT`/`PGDATABASE`/`PGUSER`
and supply the password via `PGPASSWORD` (still env, not argv) or `~/.pgpass`:

```bash
export PGPASSWORD="…"   # inherited by psql, not in its argv
psql "host=$H port=$P dbname=$D user=$U" -t -A -c "…"
```

At minimum, document the exposure for the Cloud SQL script.

### WR-02: Table-list query omits `ON_ERROR_STOP`, so a partial/odd result can flow into the empty check

**File:** `scripts/db-import-local.sh:14-15` (and `scripts/db-import-cloudsql.sh:33-34`)
**Issue:** The TRUNCATE (line 33) and import (line 35) both set
`-v ON_ERROR_STOP=1`, but the table-discovery query does not. A genuine connection
failure exits non-zero and is caught by `set -e`, but a query that errors *after*
emitting partial output (or psql warnings on stdout under some configs) could leave
`TABLES` populated with garbage that is then interpolated directly into
`TRUNCATE ${TABLES}`. The interpolation is the high-blast-radius statement; the
query feeding it should fail hard on any error.
**Fix:** Add the same guard for consistency and defense-in-depth:

```bash
TABLES=$(psql "${LOCAL_DATABASE_URL}" -v ON_ERROR_STOP=1 -t -A -c \
  "SELECT string_agg(quote_ident(tablename), ', ') FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';")
```

### WR-03: Documented "idempotent" claim ignores identity-sequence desync after `--data-only` reload

**File:** `docs/DB-MIGRATION.md:108,134`
**Issue:** Both import sections assert the operation is idempotent because
"TRUNCATE + reload guarantees a clean slate." The *row data* is indeed identical
across runs, but `db-export.sh` produces a `--data-only` dump and the import does
`TRUNCATE … RESTART IDENTITY`. A data-only dump does not reset the owning sequences
to `MAX(id)+1` after inserting explicit id values, and `RESTART IDENTITY` resets
them to the start. The end state therefore includes identity sequences that are
behind the highest imported id, so the *first application INSERT after an import can
collide on the primary key* until the sequence catches up. This is a latent
correctness bug masked by a too-strong idempotency claim.
**Fix:** Either run `SELECT setval(...)` / `pg_dump`'s sequence sync after import, or
tighten the doc to scope idempotency to row data and add a troubleshooting note that
sequences may need realignment (e.g. via `setval` on each identity column) before
the app resumes writes.

### WR-04: Empty-`TABLES` error message misattributes a connection failure to a missing migration

**File:** `scripts/db-import-local.sh:17-20`
**Issue:** When `psql` connects but the schema is genuinely empty, `TABLES` is the
empty string and the script prints "no tables found in target database — has Flyway
migration run?" That is correct for the empty-schema case. However, `string_agg`
over zero rows returns SQL `NULL`, which `-t -A` renders as empty — the same empty
string a user would expect only from a missing schema. There is no functional bug
here (the connection-failure case aborts earlier via psql's exit code), but the
message is the only feedback for the empty case and assumes Flyway as the sole cause,
omitting the equally common "wrong database in `LOCAL_DATABASE_URL`" cause.
**Fix:** Broaden the hint to include the override:

```bash
echo "Error: no tables found in public schema of the target DB."
echo "Either Flyway migrations have not run, or LOCAL_DATABASE_URL points at the wrong database."
```

## Info

### IN-01: No validation that the supplied file is actually a SQL dump

**File:** `scripts/db-import-local.sh:8-10`
**Issue:** The script verifies the argument exists as a file but not that it is a
plausible `.sql` dump. Passing an arbitrary file path passes the guard and is then
fed to `psql -f`, failing only mid-replay (after the destructive TRUNCATE has
already run, leaving the DB wiped-and-empty).
**Fix:** Optionally check the extension or a header sniff before TRUNCATE, so a
typo'd path aborts before the destructive step:
`[[ "${SQL_FILE}" == *.sql ]] || { echo "Error: expected a .sql file"; exit 1; }`.

### IN-02: Stale carry-over comment references CR-02 from the source script

**File:** `scripts/db-import-local.sh:13` (and `scripts/db-import-cloudsql.sh:32`)
**Issue:** The `# CR-02: use quote_ident()…` comment is a review-tracking artifact
carried over verbatim from the Cloud SQL script's own review. Inline `CR-02` / `WR-03`
review IDs (also at `db-import-cloudsql.sh:25`) are meaningless to a future reader of
the shipped script and couple the source to a past review cycle.
**Fix:** Replace with intent-only comments, e.g. `# quote_ident() keeps table names
safe inside the interpolated TRUNCATE`.

### IN-03: Test suite is DB-free by design but cannot exercise the destructive path

**File:** `scripts/__tests__/db-import-local.test.sh:43-99`
**Issue:** The four tests (syntax, missing-arg, missing-file, default-URL-literal)
are sound and correctly avoid a live DB. None can cover CR-01/WR-02 because those
require a reachable Postgres. This is an acceptable limitation for a DB-free harness,
noted so the gap is explicit: the confirmation-prompt and TRUNCATE-quoting behavior
have no automated coverage.
**Fix:** Consider an opt-in integration test (gated on `docker-compose up -d postgres`)
that pipes `n` to the prompt and asserts no TRUNCATE ran, plus a case asserting the
prompt text matches an overridden `LOCAL_DATABASE_URL`.

---

_Reviewed: 2026-06-18_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
