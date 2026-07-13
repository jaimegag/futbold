# Phase 67: Reverse Data Migration (Cloud SQL → Railway) - Context

**Gathered:** 2026-07-12
**Status:** Ready for planning

<domain>
## Phase Boundary

Add the **Cloud SQL → Railway** data-copy direction (the reverse of the existing Railway → Cloud SQL / local paths), mirroring the existing scripts' safety guards. One requirement:

- **OPS-09** — Export data-only from Cloud SQL (via the Cloud SQL Proxy, excluding `flyway_schema_history`) and import it into the Railway Postgres DB with the same TRUNCATE-and-reload safety (confirmation, `ON_ERROR_STOP`, overwrite/atomic-write guards) as the existing scripts; `docs/DB-MIGRATION.md` documents the new direction.

**Not in scope:** schema changes/migrations (data-only, like all existing scripts); any new tables; changing Railway or Cloud SQL runtime config; the architecture diagrams (Phase 68) or UAT debt (Phase 69).
</domain>

<decisions>
## Implementation Decisions

### Script Set & Naming (symmetry)
- **D-01:** Add two new scripts and rename the existing exporter so both exporters are source-named siblings (mirrors the Phase 66 `ci.yml` → `ci-railway.yml` symmetry rename):
  - `git mv scripts/db-export.sh scripts/db-export-railway.sh` (preserve history) — unchanged behavior, just renamed.
  - NEW `scripts/db-export-cloudsql.sh` — exports data-only from Cloud SQL.
  - NEW `scripts/db-import-railway.sh` — imports a dump into Railway Postgres.
  - Update every reference to the old `db-export.sh` name (only `docs/DB-MIGRATION.md` — 3 spots at lines ~5, 78, 162 — references it; that doc is being restructured anyway per D-04).

### Cloud SQL Export Mechanism
- **D-02:** `db-export-cloudsql.sh` uses the **Cloud SQL Proxy + local `pg_dump`** (mirror `db-import-cloudsql.sh`'s proxy lifecycle), NOT `gcloud sql export` to GCS:
  - Read `CLOUDSQL_DATABASE_URL` (fail-fast if unset, same `:?` pattern).
  - Start `cloud-sql-proxy example-project-000000:us-central1:futbold-db &` in the background; `trap` to reap the PID on EXIT; `sleep 3` then verify the proxy is alive (mirror `db-import-cloudsql.sh` WR-03 check).
  - `pg_dump "$CLOUDSQL_DATABASE_URL" --data-only --no-owner --no-privileges --exclude-table=flyway_schema_history` (identical flag set to `db-export.sh`).
  - Atomic write: dump to a `.tmp` file, `mv` to the final name on success (mirror `db-export.sh` WR-01).
  - Overwrite guard: refuse to clobber an existing output for today (mirror `db-export.sh` CR-01).
  - Output filename: `cloudsql-export-YYYYMMDD.sql` (parallel to `railway-export-YYYYMMDD.sql`).
  - Carries the same "stop local Postgres first — the proxy binds 127.0.0.1:5432" caveat as the Cloud SQL import path.

### Prod-Import Safety Guard (symmetric across BOTH prod targets)
- **D-03:** Both **prod** import scripts get an **extra type-to-confirm guard** — symmetric protection:
  - NEW `db-import-railway.sh`: beyond the existing `y/N`, require the operator to **type the target DB name** to proceed, plus a louder destructive warning banner (this wipes the live Railway DB). Otherwise mirror `db-import-local.sh` exactly (direct `psql`, NO proxy — Railway is a public connection URL via `RAILWAY_DATABASE_URL`; `quote_ident` table list; `TRUNCATE … RESTART IDENTITY CASCADE`; `ON_ERROR_STOP=1`; password-masked `DISPLAY_TARGET`).
  - RETROFIT the SAME type-to-confirm guard into the existing `scripts/db-import-cloudsql.sh` so the two prod-target imports stay symmetric (both wipe prod, both require type-to-confirm).
  - `scripts/db-import-local.sh` is a **local** target — it stays plain `y/N`, unchanged. The extra guard applies only to the two prod targets (Cloud SQL, Railway).
  - The typed confirmation should match the actual target DB name derived from the connection URL (e.g. `futbold` for Cloud SQL, `railway` for Railway — verify against the real URL rather than hardcoding).

### DB-MIGRATION.md Structure
- **D-04:** **Bidirectional restructure** of `docs/DB-MIGRATION.md` (not just an appended section):
  - Retitle away from the one-directional "Railway → Cloud SQL / Local Postgres" to a bidirectional framing that presents both directions co-equally with a clear direction chooser.
  - Document the new Cloud SQL → Railway path (export via proxy, import into Railway with the type-to-confirm guard) alongside the existing Railway → Cloud SQL / local paths.
  - Reflect the script renames (`db-export.sh` → `db-export-railway.sh`) and the new type-to-confirm guard on the prod imports throughout (Steps + Troubleshooting).

### Claude's Discretion
- Exact wording of the destructive-warning banner and the type-to-confirm prompt copy.
- The precise section/heading layout of the restructured DB-MIGRATION.md, within the bidirectional intent.
- The helper used to derive the DB name from the connection URL for the type-to-confirm check (as long as it doesn't echo the password).
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — v3.6 section, OPS-09 (exact requirement text; Out of Scope table)
- `.planning/ROADMAP.md` — Phase 67 detail + success criteria

### Existing scripts to MIRROR / MODIFY / RENAME
- `scripts/db-export.sh` — the exporter to `git mv` → `db-export-railway.sh`; its `pg_dump --data-only --no-owner --no-privileges --exclude-table=flyway_schema_history`, atomic temp-then-rename (WR-01), and overwrite guard (CR-01) are the template for `db-export-cloudsql.sh`
- `scripts/db-import-cloudsql.sh` — the proxy-lifecycle template for `db-export-cloudsql.sh` (start/trap/sleep/alive-check for `example-project-000000:us-central1:futbold-db`); ALSO the file to RETROFIT the type-to-confirm guard into (D-03)
- `scripts/db-import-local.sh` — the direct-`psql` import template for `db-import-railway.sh` (quote_ident table list, TRUNCATE RESTART IDENTITY CASCADE, ON_ERROR_STOP, password-masked DISPLAY_TARGET) — but target `RAILWAY_DATABASE_URL` and add the D-03 guard
- `docs/DB-MIGRATION.md` — the runbook to bidirectionally restructure (D-04); currently references `db-export.sh` at lines ~5, 78, 162

### Test pattern
- `scripts/__tests__/db-import-local.test.sh` — the one runnable script test (local is testable without cloud creds). The cloud/Railway scripts require live credentials/proxy, so they are NOT unit-testable the same way — verify by `bash -n` syntax check + shellcheck-style static review + manual read, consistent with how `db-import-cloudsql.sh` (which has no test) is handled.
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Proxy lifecycle block (start `cloud-sql-proxy` bg, `trap` reap, `sleep 3`, `kill -0` alive-check) — copy verbatim from `db-import-cloudsql.sh` into `db-export-cloudsql.sh`.
- `pg_dump` flag set — copy verbatim from `db-export.sh`.
- Confirm-prompt + `quote_ident` table-list + `TRUNCATE … RESTART IDENTITY CASCADE` + `ON_ERROR_STOP=1` + password-masking `DISPLAY_TARGET` (sed strip userinfo) — copy from `db-import-local.sh` into `db-import-railway.sh`, then extend with the D-03 guard.

### Established Patterns
- Env-var connection strings with fail-fast `:?` (Railway → `RAILWAY_DATABASE_URL`; Cloud SQL → `CLOUDSQL_DATABASE_URL`).
- Data-only + `flyway_schema_history` excluded everywhere (target manages its own Flyway history).
- Idempotent TRUNCATE-and-reload (running twice with the same dump yields the same end state).

### Integration Points
- No application/backend/`frontend/` code touched — this phase is bash scripts + one markdown doc only. The CLAUDE.md frontend `lint + test + build` gate does NOT apply.
- Railway connects directly (public Postgres URL) — no proxy, unlike Cloud SQL. Cloud SQL always goes through the proxy on `127.0.0.1:5432` (stop local Postgres first).
</code_context>

<specifics>
## Specific Ideas

- Symmetry is again the guiding aesthetic: after this phase the `scripts/` dir reads as matched pairs — `db-export-railway.sh` / `db-export-cloudsql.sh` (exporters) and `db-import-cloudsql.sh` / `db-import-railway.sh` / `db-import-local.sh` (importers), with the two PROD importers sharing an identical type-to-confirm guard.
- Verification will be static (syntax check + read), not live — running these scripts performs a real prod DB wipe/reload and requires live Cloud SQL + Railway credentials, so no live run in verification (parallels Phase 66's static-only stance).
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (Architecture diagrams → Phase 68; UAT debt → Phase 69.)
</deferred>

---

*Phase: 67-reverse-data-migration-cloud-sql-railway*
*Context gathered: 2026-07-12*
