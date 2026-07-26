---
phase: 74
slug: db-migration-ephemeral-postgres-test
status: verified
threats_open: 0
asvs_level: 2
created: 2026-07-26
---

# Phase 74 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Register origin:** authored at plan time (`register_authored_at_plan_time: true`) — all 5 plans
carried `<threat_model>` blocks. Audit ran in verify-mitigations mode, not retroactive-STRIDE.

**ASVS level 2** — justified by the trust boundaries below: this phase's deliverable drives
scripts that operators point at live production databases, and it adds a job to the workflows that
hold production deploy credentials.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| ambient shell environment → scripts under test | An operator's exported `RAILWAY_DATABASE_URL` / `LOCAL_DATABASE_URL` / `PG*` could redirect a destructive script at a real database | Connection URLs with credentials |
| connection URL string → actual database reached | Multi-host URLs, `?host=` overrides, or a hijacked port mean the URL is not authoritative about what gets truncated | Destructive DDL/DML (`TRUNCATE … RESTART IDENTITY CASCADE`) |
| piped stdin → confirmation prompts | The test supplies the exact strings that unlock a destructive operation | Type-to-confirm database name, `[y/N]` |
| exporter CWD → filesystem | `db-export-railway.sh` writes a dated dump into the current working directory | Full data-only DB dump (potential PII) |
| host port 55432 → whatever process is bound to it | The test publishes and connects to a fixed TCP port | Database wire protocol |
| repo working tree → Docker daemon | Containers, networks, and temp dirs are created and must be reclaimed | Container lifecycle |
| CI job → repository secrets and production environment | A job in these workflows can be granted `environment: production`, OIDC `id-token: write`, and Railway/GCP credentials | `RAILWAY_TOKEN`, GCP OIDC identity, prod connection strings |
| runbook prose → operator running a destructive prod import | An operator's belief about what is tested changes how much they trust `db-import-cloudsql.sh` against live production | Operator trust |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-74-01 | Tampering | `db-import-local.sh` default `LOCAL_DATABASE_URL` reaching a real dev DB | mitigate | `db-migration.integration.test.sh:45` unsets `RAILWAY_DATABASE_URL`/`LOCAL_DATABASE_URL`/`DATABASE_URL`/all `PG*`; every subject-script invocation passes `env VAR=<127.0.0.1:55432 URL>` explicitly (lines 299, 338, 409, 424, 442, 457, 472, 483); `assert_ephemeral_target` (def. line 191) hard-aborts `exit 1` on any non-match. Confirmed `db-import-local.sh:6` genuinely defaults to `localhost:5432` — a real threat, genuinely mitigated | closed |
| T-74-02 | Tampering | Foreign Postgres bound to host port 55432 receiving the TRUNCATE | mitigate | Preflight 3 (lines 69-81) removes only our own named container, then hard-aborts via a `/dev/tcp/127.0.0.1/55432` probe if anything still answers — before any container starts; `assert_ephemeral_target` independently requires the `COMMENT ON DATABASE` marker (line 194) only this run sets | closed |
| T-74-03 | Tampering | Stale `futbold-dbmigr-test-pg` container from a crashed run | mitigate | `docker rm -f` by exact name before start (line 73); `docker run --rm` (line 106); `trap cleanup EXIT INT TERM` (line 91) installed before `docker network create` (line 98) | closed |
| T-74-04 | Information Disclosure | Connection URLs with userinfo in local or CI logs | mitigate | `grep -n "set -x"` → no match; `mask_url()` (line 143) is the only URL echo path (lines 208, 242, 245); throwaway `futbold`/`futbold` credentials (lines 29-30); the subject scripts themselves only echo the sed-masked `DISPLAY_TARGET` | closed |
| T-74-05 | Denial of Service | Leaked container holding port 55432 / hung importer stalling CI | mitigate | Trap precedes resource creation (line 91); `cleanup()` (lines 86-90) uses `\|\| true` per step; `--rm` on container; explicit `</dev/null` non-hang assertion (line 483); suite run twice back-to-back with no leak | closed |
| T-74-06 | Elevation of Privilege | New `test-scripts` CI job obtaining production credentials | mitigate | Independently grepped both workflows: the job declares only `permissions: contents: read`, has no `environment:` key, and contains zero `secrets.*` / `${{ secrets. }}` references. Flyway uses container-name DNS on the private `futbold-dbmigr-test-net` (line 164); `CREATE`/`COMMENT ON DATABASE` target only known ephemeral DBs (lines 150, 174) | closed |
| T-74-07 | Repudiation | Scripts under test silently edited, voiding SC-1's "real, unmodified" guarantee | mitigate | `git log --oneline v3.6..HEAD` over all five `scripts/db-*.sh` paths → empty (independently re-run by the auditor, not taken from SUMMARY); `scripts/lib/confirm-target.sh` confirmed absent; `git status --porcelain` clean | closed |
| T-74-08 | Repudiation | `docs/DB-MIGRATION.md` overstating Cloud SQL coverage, misleading an operator mid-prod-import | mitigate | `## Test Coverage` section (lines 116-140) distinguishes directly-exercised / covered-indirectly / manually-verified-only, and names `cloud-sql-proxy` (line 131) as the specific unverified leg (D-02) | closed |
| T-74-09 | Tampering | Exporter writing `railway-export-YYYYMMDD.sql` into the repo working tree | mitigate | Line 299 runs the exporter inside `( cd "${WORKDIR}" && … )` where `WORKDIR="$(mktemp -d)"` (line 84), removed by the trap (line 89). Confirmed `db-export-railway.sh:8` writes to CWD — a real threat, genuinely isolated by the `cd` | closed |
| T-74-10 | Denial of Service | New `needs:` gate blocking an emergency prod deploy when Docker/psql unavailable on the runner | **accept** | Both workflows confirmed `workflow_dispatch`-only (no `push:`/`pull_request:` added), so a blocked deploy is always human-initiated and human-diagnosable; failing closed on an unverified migration path is the intended trade | closed |
| T-74-SC | Tampering (supply chain) | `postgres:16` and `flyway/flyway` images pulled at runtime | **accept** | `postgres:16` matches the existing `docker-compose.yml` image; `flyway/flyway` is the vendor image for the Flyway release already a backend runtime dependency; no `package.json`/`requirements.txt`/`Cargo.toml` changes in the phase diff — Package Legitimacy Gate correctly not triggered | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-74-01 | T-74-10 | The `test-scripts` deploy gate could block an emergency production deploy if Docker or the Postgres client is unavailable on the runner. Accepted because both workflows are `workflow_dispatch`-only — a blocked deploy is always a human-initiated run a human can diagnose — and failing closed on an unverified migration path is the intended trade. D-09's CI hard-fail exists precisely so this cannot degrade into a silent pass. | Phase 74 plan (D-08/D-09), confirmed at audit | 2026-07-26 |
| R-74-02 | T-74-SC | Runtime pull of the `postgres:16` and `flyway/flyway` Docker images. Accepted because both are vendor/official images already implied by this repo's stack (`postgres:16` is what `docker-compose.yml` runs; Flyway is already a backend runtime dependency), and the phase adds zero npm/pip/cargo installs. | Phase 74 plans (74-01, 74-03, 74-05), confirmed at audit | 2026-07-26 |

*Accepted risks do not resurface in future audit runs.*

---

## Notable Finding — Amended Safety Guard (assessed, not a defect)

`assert_ephemeral_target()` is the load-bearing control for T-74-01 and T-74-02. Its network-address
clause was **amended during execution** (commit `92a4d0e`) to accept the harness's own dynamically
queried Docker bridge subnet (`NETWORK_SUBNET`, line 104) in addition to loopback / `::1`.

**Independent auditor assessment: the amendment PRESERVES the safety property rather than weakening it.**

- The subnet is queried fresh per run via `docker network inspect` — not a static or broad Docker-default range.
- It is **ANDed** with, not substituted for, the marker-comment check (`shobj_description(...) = EPHEMERAL_MARKER`, line 194) and the known-database-name check (line 195).
- The marker remains the load-bearing control: it is not carried by `pg_dump --data-only`, cannot be forged by a dump file, and no real dev or prod database would carry it unless someone deliberately and self-defeatingly set it by hand.
- The amendment only fixes a topology mismatch — Docker NATs the forwarded port, so the containerized Postgres observes the connecting socket on its own bridge subnet and **never** on loopback, making the original loopback-only check permanently false even against the harness's own legitimate database.

Confirmed the guard queries the **live connection only** (`shobj_description` / `current_database()` /
`inet_server_addr()` — all live SQL functions, lines 194-199) and **never parses the URL string**.
Confirmed **9 call sites** (lines 241, 244, 296, 333, 404, 419, 437, 452, 467) — invoked before every
destructive invocation, not once at setup.

---

## Unregistered Flags

None. No `## Threat Flags` section appears in any of the five SUMMARY.md files, so there is no
executor-flagged new attack surface to reconcile. Independent review of the implementation (fixture
SQL, both CI workflow diffs, `_helpers.sh`) found no additional attack surface beyond the register.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-07-26 | 11 | 11 | 0 | gsd-security-auditor (sonnet), verify-mitigations mode |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-26
