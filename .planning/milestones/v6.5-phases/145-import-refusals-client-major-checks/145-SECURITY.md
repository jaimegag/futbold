---
phase: "145"
slug: "import-refusals-client-major-checks"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-29"
---

# Phase 145 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibrated per CLAUDE.md rule 4. The phase takes no untrusted external input: the dump is an
operator-supplied file, normally written by this repo's own export scripts, and the client-major
checks read the version strings of the runner's and the operator's own binaries. The register is the
short set of realistic failure modes from the two plans, not a STRIDE enumeration.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| operator dump file to importer | A file passed on the command line; may be too new, pre-V18, truncated or hand-built. Read before any database contact | Plain-SQL dump (roster data of minors; operator-held) |
| importer to live database | Cloud SQL (prod), Railway, or local Postgres: the TRUNCATE plus reload the refusal guards | Full table contents |
| CI runner image to test-scripts job | The runner's apt-installed client can change under the repo (run 43300928451) | Client version strings only |
| operator host to the integration test | The local client may be any major Homebrew or PATH order provides | Client version strings only |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-145-01 | Tampering (data loss) | the three importers, too-new dump | high | mitigate | `pg_refuse_unloadable_dump` called before any DB contact: `db-import-local.sh:20` (before `psql` :24), `db-import-railway.sh:22` (before `derive_target_db` :27), `db-import-cloudsql.sh:38` (before `cloud-sql-proxy` :42); too-new refusal message at `scripts/lib/pg-major.sh:72` | closed |
| T-145-02 | Tampering (partial reload) | the three importers, pre-V18 dump | high | mitigate | Anchored `COPY public.player_positions` search, refusal at `pg-major.sh:83` (search-failure refusal :87); same call sites as T-145-01 | closed |
| T-145-03 | Tampering (false accept) | a truncated or header-less dump | medium | mitigate | No `-- Dumped by pg_dump version` header in the first 20 lines refuses (`pg-major.sh:54`, :65); zero-byte cloudsql case in `confirm-target.test.sh` (`run_cloudsql_refusal`) | closed |
| T-145-04 | Elevation (bypass) | an ambient environment variable | low | mitigate | Unconditional `PG_EXPECTED_MAJOR=16` at `pg-major.sh:33`; no `${VAR:-}` default read in the library; ambient `PG_EXPECTED_MAJOR=18` probe sourced to 16 (145-VERIFICATION.md) | closed |
| T-145-05 | Tampering (terminal) | header bytes echoed in a refusal | low | mitigate | Messages interpolate only the regex-captured version (`BASH_REMATCH`, `pg-major.sh:103`), never the raw header line | closed |
| T-145-06 | Denial of service (false reject) | a data row starting with the marker | low | accept | See AR-145-01 | closed |
| T-145-07 | Tampering (ordering regression) | refusal moved after the prompt or the proxy | medium | mitigate | Integration test asserts no `Will TRUNCATE and reload` line for refused dumps; `confirm-target.test.sh` ordering assertion that the cloudsql call precedes the proxy line | closed |
| T-145-08 | Tampering (silent drift) | runner client in test-scripts | medium | mitigate | Both workflows' step `Verify psql and pg_dump are the expected major, and yq is on PATH` sources the lib and runs `pg_require_client_majors` with no `\|\| true` / `continue-on-error`; red paths shim-proven; green path observed live in run 46276714197 (psql/pg_dump 16.16) | closed |
| T-145-09 | Repudiation (misleading evidence) | a local client that is not 16 | low | mitigate | `db-migration.integration.test.sh:70` `if ! pg_require_client_majors; then … exit 1` in Preflight 1, before the Docker check; named-mismatch message at `pg-major.sh:128` | closed |
| T-145-10 | Tampering (drift at the revisit) | Install PostgreSQL 16 client step and PG_IMAGE literals | low | accept | See AR-145-02 | closed |
| T-145-11 | Repudiation (wrong runbook) | docs/DB-MIGRATION.md, CLAUDE.md | low | mitigate | DOC-35 rewrite of the two Shared troubleshooting entries; clean-worktree doc-links run green (7/0 also in CI run 46276714197) | closed |
| T-145-12 | Denial of service (deploy blocked) | doc-links.test.sh in test-scripts | medium | mitigate | `cited_path_is_gitignored` (`doc-links.test.sh:78`, used :199) also tries the directory form; red-checked regression assertion; doc-links 7/0 and deploy success in run 46276714197 | closed |
| T-145-SC | Tampering | npm/pip/cargo installs | low | accept | See AR-145-03 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-145-01 | T-145-06 | A text value at the start of a COPY row reading `COPY public.player_positions ` is implausible, and on operator input a false reject beats a false accept; the operator strips or edits the file | Plan-time disposition (145-01-PLAN), reconfirmed at audit | 2026-11-29 |
| AR-145-02 | T-145-10 | D-02 keeps the CI install step and PG_IMAGE literal; if they drift from PG_EXPECTED_MAJOR the client-major step goes red on its own, and the Postgres 18 todo's item 7 lists the library | Plan-time disposition (145-02-PLAN), reconfirmed at audit | 2026-11-29 |
| AR-145-03 | T-145-SC | No install task and no new dependency in either plan; the CI apt step is unchanged | Plan-time disposition (145-01/02-PLAN) | 2026-11-29 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-29 | 13 | 13 | 0 | /gsd-secure-phase orchestrator (L1 grep-depth short-circuit: register authored at plan time, ASVS 1, no auditor spawned) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-29
