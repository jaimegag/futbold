---
phase: "152"
slug: "public-facing-docs"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-23"
---

# Phase 152 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Docs-only phase. It takes no untrusted external input except the npm registry during the Try It
> proof's `npm install` from the committed lockfile. Per CLAUDE.md calibration rule 4, the register
> lists realistic failure modes only, carried from the three plans' `<threat_model>` blocks.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| repo docs → public reader | README.md and SECURITY.md become readable by anyone once Phase 153 makes the repository public | team identity, contact details, deployment hosts (must not cross) |
| Try It proof → operator machine | The proof run started containers, volumes and processes on the operator's own machine | the operator's dev database, Docker volumes and running processes (must not be touched) |
| npm registry → proof clone | `npm install` in the throwaway clone | packages pinned by the committed lockfile |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-152-01 | Information disclosure | SECURITY.md | high | mitigate | Counts-only scrub against both v6.2 lists reads 0 (`SCRUB_ZERO_OK`, re-run 2026-12-23 at `ef055b0e`) | closed |
| T-152-02 | Information disclosure | SECURITY.md | medium | mitigate | Email-shape, `mailto:` and `run.app` greps read 0 over SECURITY.md and README.md; `SEC_CORE_OK` and `SEC_FULL_OK` re-run green | closed |
| T-152-03 | Spoofing | reporting route | medium | mitigate | SECURITY.md:11 links this repository's own `security/advisories/new`, gives the click path in words, and SECURITY.md:15 says not to open a public issue. The route goes live with Phase 153 OPS-34 (see AR-152-01) | closed |
| T-152-04 | Repudiation | known non-issues | low | mitigate | 152-01-SUMMARY lists the source file checked for each non-issue (application.yml, application-local.yml, application-prod.yml, docker-compose.yml, ManagerProperties, ViewerProperties, PlayerViewService, PlayerViewInterceptor, both workflows' security-scan job, scripts/security-scan.sh) | closed |
| T-152-05 | Tampering | doc-links scan set | low | mitigate | `RED_CHECK_OK` (a planted dead path in SECURITY.md reds the suite) re-run green; doc-links green in a clean worktree, scan set 16 files | closed |
| T-152-06 | Information disclosure | README.md opening | high | mitigate | Opening names no age group, club, place or person; `README_OUTSIDER_OK` and `OPENING_OK` re-run green (scrub reads 0) | closed |
| T-152-07 | Repudiation | README.md First Login | low | mitigate | README.md:163 now matches application-local.yml (`viewer` / `viewer`) and ViewerProperties (viewer only when both variables are set) | closed |
| T-152-08 | Tampering | operator's dev database and Docker volumes | high | mitigate | Proof ran under `COMPOSE_PROJECT_NAME=futbold-try-it`; `OWN_PROJECT_OK` and `TEARDOWN_OK` passed (152-03-SUMMARY); 2026-12-23: 0 `try-it` containers and 0 `try-it` volumes remain, and the operator's Homebrew Postgres was stopped by the operator, not the executor | closed |
| T-152-09 | Denial of service | operator's running processes | medium | mitigate | Only the four recorded PIDs and their launcher chains were signalled, TERM only (152-03-SUMMARY teardown line); the held port 5432 was reported to the operator, never freed by an agent | closed |
| T-152-10 | Tampering | seed loopback guard | high | mitigate | Option-a keeps the guard unchanged; the seed ran inside the container; `PHASE_BOUNDARY_OK` re-run green (scripts/seed-demo.sh, seed-demo.sql and docker-compose.yml unchanged since `a00a6305`) | closed |
| T-152-11 | Information disclosure | README.md Try It | high | mitigate | Only fabricated Riverbend FC data; `SCRUB_ZERO_OK` over README.md and SECURITY.md re-run green; no hostname or email (greps above) | closed |
| T-152-12 | Repudiation | Try It proof | medium | mitigate | `VERBATIM_OK` passed: the 7 command lines as run equal the committed README's, first attempt, no hand patch (152-03-SUMMARY) | closed |
| T-152-SC | Tampering | npm/pip/cargo installs | high | accept | No package added by any plan; the proof's `npm install` used the committed lockfile, which the `security-scan` job scans on every deploy (AR-152-02) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-152-01 | T-152-03 | The SECURITY.md link points at GitHub private vulnerability reporting, which is a repository setting, not repo content. It is off while the repository is private. Phase 153 (OPS-34) turns it on before the repository goes public, so no outside reader can see the file before the route works. | plan-time disposition (152-01-PLAN, D-15) | 2026-12-23 |
| AR-152-02 | T-152-SC | No package is added; the existing lockfile is already scanned by the `security-scan` deploy gate. | plan-time disposition (152-01/02/03-PLAN) | 2026-12-23 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-23 | 13 | 13 | 0 | /gsd-secure-phase (orchestrator, ASVS L1 short-circuit: register authored at plan time, threats_open 0) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-23
