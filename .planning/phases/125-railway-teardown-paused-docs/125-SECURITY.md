---
phase: "125"
slug: "railway-teardown-paused-docs"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-20"
---

# Phase 125 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

The phase takes no untrusted external input and adds no endpoint, code path or dependency. Plan
125-01 is docs plus a comment header on `ci-railway.yml`. Plan 125-02 is an operator-run teardown
of the live Railway account, checked afterwards with read-only probes. Per CLAUDE.md calibration rule 4, the
register lists only the realistic failure modes, as authored in the two plans. ASVS L1, block on
high; no entry is high.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Repo docs → reader | The runbook and paused notes are read by the operator | Instructions only; must carry no real hostname or project name |
| Workflow file → CI guards | `ci-railway.yml` is parsed by failsafe-binding and grepped by ci-wiring; both gate `deploy` via `test-scripts` | Workflow YAML structure |
| Live docs → CI | `docs/*.md`, README.md and CLAUDE.md are in the doc-links scan set (gates `test-scripts`) | Cited repo paths |
| Operator → live accounts | Railway dashboard, DNS registrar, GitHub settings; the one-way steps | Project, DNS records, the `RAILWAY_TOKEN` secret, GitHub App access |
| Claude → GitHub API / live app | Read-only `gh` GETs and `curl` status probes | Secret names and HTTP status codes only; no secret value |
| Evidence → repo | SUMMARY, VERIFICATION and this file are committed | Counts and yes/no answers; no hostname, URL or project name |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-125-01 | Denial of service | `ci-railway.yml` header comment stealing a failsafe-binding corpus anchor | medium | mitigate | Header is comment-only; everything from `name: Railway CI/CD` down is byte-identical to `0b5a7ac6`. failsafe-binding 31/0 and ci-wiring 41/0 after the review fixes (125-REVIEW-FIX.md, 125-VERIFICATION.md) | closed |
| T-125-02 | Denial of service | doc-links gate (a citation that does not resolve in a clean checkout) | medium | mitigate | `doc-links.test.sh` re-run in a throwaway clean worktree at HEAD (after `1a6f7a82`, the last doc edit): 6 passed, 0 failed. Runbook cites no `.planning/` path and no `#anchor` path | closed |
| T-125-03 | Information disclosure | `docs/RAILWAY-TEARDOWN.md` and edited docs (a real hostname or project identifier) | low | mitigate | The live root domain, derived at run time from `gh variable get VITE_API_URL` and never printed, appears in 0 added lines of `git diff 0b5a7ac6 HEAD`. Docs use angle-bracket placeholders | closed |
| T-125-04 | Tampering | scope (teardown script, test, guard or workflow-behavior change against D-01/D-02/D-05) | low | mitigate | Non-planning diff is 8 modified docs/workflow-comment files plus the new runbook; no script, test, guard or CI step; `ci-cloudrun.yml` untouched (125-VERIFICATION.md) | closed |
| T-125-SC | Tampering | npm / pip / cargo installs (Plan 125-01) | low | accept | No install, no new dependency | closed |
| T-125-05 | Spoofing | Railway custom-domain CNAME left pointing at a deleted Railway host (subdomain takeover) | medium | mitigate | Runbook step 0 recorded the domains before the delete; step 4 deleted them. Operator confirmed 2 domains recorded, 4 records (CNAME + TXT) deleted (125-02-SUMMARY.md) | closed |
| T-125-06 | Denial of service | DNS step deleting a live Cloud Run record | medium | mitigate | Operator confirmed no deleted record ended `.googlehosted.com`; `TEARDOWN_HEALTH` shows backend `401`, frontend `200`, same as `PREFLIGHT` | closed |
| T-125-07 | Denial of service | Deleting a `GCP_*` secret or the shared `production` environment | medium | mitigate | `TEARDOWN_HEALTH` and a re-check on 2026-10-20 list exactly the five `GCP_*` secrets; `production` is the only environment and still exists | closed |
| T-125-08 | Information disclosure | Railway GitHub App keeping read access to the private repo | low | mitigate | Operator confirmed the app no longer lists the repository (125-02-SUMMARY.md, confirmation d) | closed |
| T-125-09 | Tampering | Railway Postgres deleted without an export | low | accept | Operator decision 2026-10-17: Cloud SQL holds the real data; a restart refills Railway via `docs/DB-MIGRATION.md` | closed |
| T-125-10 | Information disclosure | 125-02-SUMMARY.md carrying a hostname, URL or project name | low | mitigate | `SUMMARY_CLEAN_OK` passed before the SUMMARY commit; the root-domain scan above covers it too | closed |
| T-125-SC2 | Tampering | npm / pip / cargo installs (Plan 125-02) | low | accept | No install and no Railway CLI (D-01); probes use existing `gh`, `curl`, `git`. Recorded as `T-125-SC` in 125-02-PLAN.md; renamed here so the two IDs are unique | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-125-01 | T-125-09 | Railway Postgres deleted with no export: Cloud SQL is the system of record, and a restart refills from it | operator | 2026-10-17 |
| AR-125-02 | T-125-SC, T-125-SC2 | No package installs in either plan | operator (plan-time) | 2026-10-19 |
| AR-125-03 | — (review WR-06) | The live R2 bucket's CORS AllowedOrigins still lists the Railway app origin. Its Railway host no longer exists, so a cross-origin read needs someone to claim that exact `*.up.railway.app` name. The review rated it small, and the R2 runbook §11 now says to omit the origin unless Railway is restarted | recorded by Claude, pending operator confirmation (low severity, non-blocking) | 2026-10-20 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-20 | 12 | 12 | 0 | /gsd-secure-phase (orchestrator, L1 short-circuit; register authored at plan time) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-20
