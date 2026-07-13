---
phase: 67
slug: reverse-data-migration-cloud-sql-railway
status: verified
threats_open: 0
asvs_level: 1
created: 2026-07-13
---

# Phase 67 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|----------------|
| operator terminal → live PROD DB (Cloud SQL / Railway) | Destructive `TRUNCATE … RESTART IDENTITY CASCADE` crosses here; a wrong target = prod data loss | psql/pg_dump connection, SQL statements |
| connection URL (contains DB password) → script env / terminal / dump file | Secrets must not leak to stdout or into the dumped `.sql` | `RAILWAY_DATABASE_URL`, `CLOUDSQL_DATABASE_URL` |
| local host → Cloud SQL Proxy process (127.0.0.1:5432) | Background process must not linger after the script exits | proxy process lifecycle |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-67-01 | Information Disclosure | `db-export-cloudsql.sh`, `db-import-railway.sh`, `db-import-cloudsql.sh` | mitigate | Verified: no `echo` statement in any of the three scripts prints `${RAILWAY_DATABASE_URL}` or `${CLOUDSQL_DATABASE_URL}` (grep for `echo.*DATABASE_URL` matches only one line referencing the *variable name* in an error message string, `db-import-railway.sh:17`, not its value). `db-import-railway.sh` computes `DISPLAY_TARGET` via userinfo-stripping sed (`db-import-railway.sh:23`) before printing (`:30`). `db-import-cloudsql.sh` prints a hardcoded `${SQL_DATABASE}` (`futbold`, unchanged from pre-phase code) rather than any URL-derived value (`db-import-cloudsql.sh:46`). Both prod importers' `TARGET_DB` (`db-import-railway.sh:41`, `db-import-cloudsql.sh:57`) is derived from the URL *path segment only* (after the last `/`), which cannot contain the userinfo/password, and is safely echoed at `:44`/`:60`. `pg_dump`/`cloud-sql-proxy`/`psql` invocations pass the URL as a subprocess argument (pre-existing pattern, unchanged from `db-export-railway.sh`/`db-import-cloudsql.sh`'s prior behavior) — not a new exposure introduced by this phase. Dumps are `--data-only` (`db-export-cloudsql.sh:42`, `db-export-railway.sh:19`) — no schema/auth-secret rows. | closed |
| T-67-02 | Tampering / Denial | `db-import-railway.sh`, `db-import-cloudsql.sh` (`TRUNCATE CASCADE` on live prod) | mitigate | Verified: both scripts contain the full guard stack — (1) live-derived `TABLES` list via `quote_ident` (`db-import-railway.sh:13-14`, `db-import-cloudsql.sh:33-34`) with an empty-result abort; (2) a `!!! DESTRUCTIVE WARNING !!!` banner naming the live-prod target (`db-import-railway.sh:25-26`, `db-import-cloudsql.sh:41-42`); (3) plain `y/N` confirm (`db-import-railway.sh:31-36`, `db-import-cloudsql.sh:47-52`); (4) type-to-confirm guard — `TARGET_DB` derived from the connection URL (never hardcoded) via `sed -E 's#.*/([^/?]+)(\?.*)?$#\1#'` (`db-import-railway.sh:41`, `db-import-cloudsql.sh:57`), second `read -r` prompt, and abort on `"${TYPED_DB}" != "${TARGET_DB}"` (`db-import-railway.sh:47-50`, `db-import-cloudsql.sh:63-66`). Both scripts confirmed 2× `read -r` (y/N + typed-confirm); `db-import-local.sh` correctly stayed at 1× `read -r` and byte-unchanged. | closed |
| T-67-03 | Denial of Service | `db-export-cloudsql.sh` (Cloud SQL Proxy lifecycle) | mitigate | Verified: `trap 'kill "${PROXY_PID}" 2>/dev/null \|\| true' EXIT` at line 30 reaps the proxy on any exit path; `sleep 3` (line 32) + `kill -0 "${PROXY_PID}"` alive-check (line 35) fails fast with an ADC-credentials hint (line 36) if the proxy never bound. Identical to the pre-existing `db-import-cloudsql.sh` proxy-lifecycle pattern it was modeled on. | closed |
| T-67-04 | Tampering | `db-export-cloudsql.sh` output file | mitigate | Verified: overwrite guard `if [[ -f "${OUTPUT_FILE}" ]]; then … exit 1; fi` (lines 18-22) refuses to clobber an existing same-day export. Atomic write: `pg_dump … > "${TEMP_FILE}"` (`TEMP_FILE="${OUTPUT_FILE}.tmp"`, lines 41-46) followed by `mv "${TEMP_FILE}" "${OUTPUT_FILE}"` (line 47) — a partial/interrupted dump (e.g. `set -euo pipefail` abort mid-`pg_dump`) never lands as the final `cloudsql-export-YYYYMMDD.sql`. | closed |
| T-67-SC | Tampering (supply chain) | package installs | accept | Verified: grepped all four touched/new scripts (`db-export-cloudsql.sh`, `db-export-railway.sh`, `db-import-railway.sh`, `db-import-cloudsql.sh`) for `npm install\|pip install\|cargo install\|brew install` — zero matches. Only pre-existing `pg_dump`, `psql`, and `cloud-sql-proxy` binaries are invoked (all assumed pre-installed on the operator's machine per `docs/DB-MIGRATION.md` prereqs); no package manifest was touched this phase. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-67-01 | T-67-SC | No new npm/pip/cargo installs introduced this phase; scripts invoke only pre-existing `pg_dump`, `psql`, `cloud-sql-proxy` binaries assumed present on the operator's machine. No package-manifest supply-chain surface added. | Jaime (user) | 2026-07-13 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-07-13 | 5 | 5 | 0 | gsd-security-auditor (static grep/read inspection only — no live export/import executed; scripts require live Cloud SQL + Railway credentials and would perform a real destructive `TRUNCATE … CASCADE` against production databases) |

---

## Unregistered Flags

`67-01-SUMMARY.md` contains no `## Threat Flags` section (confirmed via grep — zero matches for "Threat Flags" / "## Threat"). No new attack surface beyond the register was identified during this audit: the only additional observation — `pg_dump`/`cloud-sql-proxy`/`psql` receive the connection URL as a subprocess argument, which could theoretically appear in local `ps` output — is a pre-existing pattern inherited unchanged from the prior `db-export.sh`/`db-import-cloudsql.sh` (Phase 42/48), not new surface introduced by this phase, and is not covered by a declared mitigation plan. Logged here informationally; not a blocker.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-13
