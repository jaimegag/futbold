# Phase 42: DB Data Migration - Context

**Gathered:** 2026-06-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Two standalone shell scripts in `scripts/`:
- `db-export.sh` — dumps all table data from Railway Postgres to a timestamped local `.sql` file using `pg_dump --data-only`
- `db-import.sh` — restores the `.sql` file into Cloud SQL via Cloud SQL Proxy (manages proxy lifecycle), with a TRUNCATE-before-insert idempotency strategy and a confirmation prompt before wiping data

Neither script requires manual SQL editing. They cover OPS-01 and OPS-02 only — no schema export, no automated scheduling.

</domain>

<decisions>
## Implementation Decisions

### Connection Parameters
- **D-01:** Export script reads Railway connection from `RAILWAY_DATABASE_URL` env var (developer exports before running).
- **D-02:** Import script reads Cloud SQL connection from `CLOUDSQL_DATABASE_URL` env var — symmetric with the export side, one var each.
- **D-03:** Both scripts validate required env vars at startup and exit immediately with a clear human-readable error if any are missing (e.g., `"Error: RAILWAY_DATABASE_URL is not set. Export it before running."`).
- **D-04:** Export output is written to the current directory with a timestamped filename: `railway-export-YYYYMMDD.sql` (e.g., `railway-export-20260610.sql`). Previous exports are not overwritten.

### Cloud SQL Proxy Lifecycle
- **D-05:** The import script manages the Cloud SQL Proxy lifecycle — it starts the proxy in the background, waits `sleep 3`, runs the import, then kills the proxy. Developer only runs `db-import.sh`.
- **D-06:** Proxy authenticates via Application Default Credentials (`gcloud auth login`). No key file env var needed — consistent with how the developer already uses `gcloud` for deployments.
- **D-07:** Proxy instance connection name: `example-project-000000:us-central1:futbold-db` (same value as `SQL_INSTANCE_CONN` in `deploy-cloudrun.sh`). Hardcode this in the import script.
- **D-08:** Proxy startup timing: fixed `sleep 3` after launching proxy in background. No polling loop.

### Idempotency Mechanism
- **D-09:** Import achieves idempotency by TRUNCATEing all public tables (`RESTART IDENTITY CASCADE`) before feeding the `.sql` file to `psql`. This guarantees a clean slate on re-run.
- **D-10:** Table list for TRUNCATE is queried dynamically from `pg_tables WHERE schemaname='public'`, excluding `flyway_schema_history`. This future-proofs the script against new tables added by future Flyway migrations.
- **D-11:** Confirmation prompt shows the list of tables that will be TRUNCATEd plus the target DB name and host. Default answer is `N` — developer must type `y` to proceed. Example:
  ```
  Will TRUNCATE and reload:
    players, player_positions, tournaments, matches,
    match_squads, player_match_stats, player_match_position_minutes,
    match_events, player_access_tokens
  Target DB: futbold @ 127.0.0.1
  Continue? [y/N]:
  ```

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase Requirements
- `.planning/REQUIREMENTS.md` — OPS-01 and OPS-02 are the two requirements for this phase; see acceptance criteria
- `.planning/ROADMAP.md` §Phase 42 — success criteria (4 items), especially SC-3 (idempotent re-run) and SC-4 (no manual SQL editing)

### Existing Scripts (pattern reference)
- `scripts/deploy-cloudrun.sh` — establishes the shell script style used in this project; contains `SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"` and Cloud SQL instance details
- `scripts/bootstrap-gcp.sh` — secondary reference for script conventions

### Database Schema
- `backend/src/main/resources/db/migration/V1__create_schema.sql` — defines the 9 application tables; all subsequent migrations (V2–V11) are schema changes, not new tables, but the dynamic query approach handles future additions automatically

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/deploy-cloudrun.sh` — contains `PROJECT_ID`, `REGION`, `SQL_INSTANCE_CONN`, `SQL_DATABASE`, `SQL_USER` as local vars. Import script should use the same values for the Cloud SQL Proxy connection string.

### Established Patterns
- Shell scripts use `#!/usr/bin/env bash` + `set -euo pipefail` (both existing scripts do this)
- Scripts are standalone with hardcoded GCP project config as local vars at the top of the file
- No `.env` file reading — env vars must be exported by the developer before running

### Integration Points
- Cloud SQL Proxy (`cloud-sql-proxy` binary) must be in the developer's PATH — consistent with GCP deployment workflow
- `pg_dump` and `psql` must be in PATH (Homebrew postgresql@16 is the local dev DB, so these are available)

</code_context>

<specifics>
## Specific Ideas

- Script names: `db-export.sh` and `db-import.sh` (short, clear, conventional for this scripts/ directory)
- The `CLOUDSQL_DATABASE_URL` for import will typically be `postgresql://futbold:<password>@127.0.0.1:5432/futbold` (proxy exposes localhost)
- The confirmation prompt default is `N` (destructive operation — must be affirmative, not accidental Enter)

</specifics>

<deferred>
## Deferred Ideas

- Schema export support (full cold-start migration with no Flyway history) — listed as a future requirement in REQUIREMENTS.md; not in scope for Phase 42
- Automated/scheduled DB sync — explicitly out of scope per REQUIREMENTS.md

</deferred>

---

*Phase: 42-DB Data Migration*
*Context gathered: 2026-06-10*
