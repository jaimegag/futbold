# Phase 48: Railway → Local Postgres Migration - Context

**Gathered:** 2026-06-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Add a **local Postgres import path** for Railway data exports, parallel to the existing Cloud SQL path, and document it in `docs/DB-MIGRATION.md`.

- `scripts/db-export.sh` is **reused as-is** — the same `railway-export-YYYYMMDD.sql` feeds both Cloud SQL and local imports.
- A new standalone import script targets a **local** Postgres DB directly — **no Cloud SQL Proxy, no ADC, no instance connection name** (all the Cloud-SQL-specific machinery in the current `db-import.sh`).
- Same safe **TRUNCATE-and-reload** semantics and idempotency as the Cloud SQL path.

Covers OPS-07 (local import script) and OPS-08 (docs section). No backend/frontend source changes, no Flyway changes, no new tables.

</domain>

<decisions>
## Implementation Decisions

### Script delivery (OPS-07)
- **D-01:** **New standalone script `scripts/db-import-local.sh`** — does NOT extend `db-import.sh` with a `--local` flag. It omits the proxy/ADC/instance-conn logic entirely; it just runs `psql` against a local URL with the same confirm + TRUNCATE + replay steps.
- **D-02:** **Rename the existing `scripts/db-import.sh` → `scripts/db-import-cloudsql.sh`** for symmetry (explicit user request via note on the script-choice question). Net result: `db-export.sh` (shared), `db-import-cloudsql.sh` (proxy path), `db-import-local.sh` (local path).
- **D-03:** Rename blast radius is **clean** — the only reference to `db-import.sh` in the repo (outside the script itself) is line 83 of `docs/DB-MIGRATION.md`, which this phase rewrites anyway. Grep confirmed no `.yml`/workflow/other-doc references. Planner should still grep at execution time to be safe.

### Local DB target (OPS-07)
- **D-04:** Read **`LOCAL_DATABASE_URL`** env var, but **default it** to `postgresql://futbold:futbold@localhost:5432/futbold` when unset — zero-config for the standard local setup (matches `docker-compose.yml` creds and `application-local.yml`'s `localhost:5432/futbold`). Override only if the local DB differs. (Contrast with `CLOUDSQL_DATABASE_URL`/`RAILWAY_DATABASE_URL`, which are required-no-default — the local default is justified because the standard local creds are fixed and well-known.)

### Safety / confirmation (OPS-07)
- **D-05:** **Keep the `[y/N]` TRUNCATE confirmation prompt** from `db-import.sh` — list the tables to be wiped + target DB/host, abort on anything but `y`/`Y`. TRUNCATE is destructive even locally; keep UX consistent with the Cloud SQL script. (No remote-URL guard requested — local default + visible target line in the prompt is sufficient.)
- **D-06:** Preserve the existing safety mechanisms verbatim from the Cloud SQL script: `quote_ident()` in the dynamic TRUNCATE table list (CR-02), `TRUNCATE ... RESTART IDENTITY CASCADE`, `-v ON_ERROR_STOP=1` on both the TRUNCATE and the `-f` replay, the empty-table-list guard ("no tables found — has Flyway run?"), and exclusion of `flyway_schema_history`. Idempotency (running twice = same end state) follows from TRUNCATE-then-reload.

### Docs structure (OPS-08)
- **D-07:** **Retitle `docs/DB-MIGRATION.md`** to cover both targets (e.g. `Railway → Cloud SQL / Local Postgres`) and **add a parallel section** for the local path. Target shape:
  - Shared **Prerequisites** for `pg_dump`/`psql` + Cloud-SQL-only prereqs (proxy, ADC, stop-local-Postgres) scoped to the Cloud SQL path.
  - **Step 1 — Export** stays shared (one `db-export.sh`).
  - **Step 2a — Import into Cloud SQL** (existing, now pointing at `db-import-cloudsql.sh`).
  - **Step 2b — Import into local Postgres** (NEW): lighter prereqs (no proxy/ADC, no port-conflict stop step since we target localhost directly), the `db-import-local.sh` command, `LOCAL_DATABASE_URL` default note, and idempotency note.
  - **Troubleshooting** covering both paths.
- **D-08:** The local path's prerequisites are explicitly **lighter** — it does NOT need the Cloud SQL Proxy, ADC (`gcloud auth application-default login`), or the "stop local Postgres to free port 5432" step (that step exists only because the proxy binds 5432; the local import talks to the local DB directly). The local section must read as needing a Flyway-migrated local `futbold` DB running on 5432 and nothing GCP-related.

### Claude's Discretion
- Exact retitled heading text and section numbering within `docs/DB-MIGRATION.md`, consistent with the doc's existing voice.
- Whether to factor the shared confirm/TRUNCATE/replay logic — planner/executor decides; a self-contained `db-import-local.sh` (no shared sourcing) is acceptable and arguably clearer given there are only two scripts.
- Whether to add a bash test for `db-import-local.sh` under `scripts/__tests__/` mirroring `csv-cleanup.test.sh` (nice-to-have; not required by success criteria — the script needs a live DB to exercise meaningfully).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scripts (the pattern to mirror / files to change)
- `scripts/db-export.sh` — shared export; reused unchanged. Produces `railway-export-YYYYMMDD.sql` (`--data-only --no-owner --no-privileges --exclude-table=flyway_schema_history`).
- `scripts/db-import.sh` — the Cloud SQL import to **rename to `db-import-cloudsql.sh`** and to copy (minus proxy/ADC/instance-conn) into the new `db-import-local.sh`. Source of the confirm/TRUNCATE/`quote_ident`/`ON_ERROR_STOP` patterns (D-06).
- `scripts/__tests__/csv-cleanup.test.sh` — the repo's only existing bash-script test pattern, if a test is added.

### Docs (the file to change)
- `docs/DB-MIGRATION.md` — the runbook to retitle + extend (D-07). Currently "Railway → Cloud SQL" only; line 83 holds the only repo reference to `db-import.sh`.

### Config (local DB credentials — source of the default URL)
- `docker-compose.yml` — `POSTGRES_DB/USER/PASSWORD=futbold`, port `5432:5432`.
- `backend/src/main/resources/application-local.yml` — `jdbc:postgresql://localhost:5432/futbold`.

### Requirements
- `.planning/REQUIREMENTS.md` — OPS-07, OPS-08 (full text).
- `.planning/ROADMAP.md` §"Phase 48" — goal + 4 success criteria.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/db-import.sh`: near-complete template for `db-import-local.sh` — strip §2 (proxy start/trap/sleep/liveness), the `SQL_INSTANCE_CONN`/`SQL_DATABASE` vars, and the ADC-related comments; swap `CLOUDSQL_DATABASE_URL` → `LOCAL_DATABASE_URL` (with default); keep §3 (confirm) and §4 (TRUNCATE + import) verbatim.
- `scripts/db-export.sh`: zero changes — output is target-agnostic.

### Established Patterns
- Scripts: `#!/usr/bin/env bash` + `set -euo pipefail`; `: "${VAR:?error msg}"` for required env; numbered `── N. Section ──` comment banners; atomic temp-file writes (export); `-v ON_ERROR_STOP=1` on psql.
- Local DB creds are fixed and well-known (`futbold:futbold@localhost:5432/futbold`) — justifies the env-var-with-default (D-04).

### Integration Points
- None in app code. Purely `scripts/` + `docs/`. No CI/workflow references to the renamed script (D-03).

</code_context>

<specifics>
## Specific Ideas

- User explicitly asked to rename `db-import.sh` → `db-import-cloudsql.sh` (not just add the local script) so the two import paths are named symmetrically.
- Local import should be near-zero-config: `./scripts/db-import-local.sh railway-export-YYYYMMDD.sql` works out of the box against a standard local `futbold` DB.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 48-railway-local-postgres-migration*
*Context gathered: 2026-06-18*
