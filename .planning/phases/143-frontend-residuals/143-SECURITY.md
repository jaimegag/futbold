---
phase: "143"
slug: "frontend-residuals"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-26"
---

# Phase 143 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail. The register was calibrated per CLAUDE.md
> rule 4. The phase takes no untrusted external input: one client-side sort state, one accessible name and a local
> browser check. It lists the realistic failure modes only.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser check ↔ local databases | The check's backend could bind to the real `futbold` database or the throwaway `futbold_demo` | The real roster (minors) when misbound |
| none (143-02) | One client-rendered accessible name built from counts and fixed nouns already on screen | None |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-143-01 | Information disclosure | :8080 backend datasource during the browser check | medium | mitigate | `ps eww` on the :8080 pid showed `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo` before /stats opened, and the line is in 143-BROWSER-CHECK.md Setup. M returns no player names, only an FNV-1a `orderHash` (16 rows). The record's only `name`/`label` values are control and header texts. 0 image references. RECORD-OK passed | closed |
| T-143-02 | Tampering | `scripts/seed-demo.sh` TRUNCATE target | low | mitigate | Run with no `DEMO_DATABASE_URL` override, so the script's `guard_url` resolved its local `futbold_demo` default. The data proof ran with `default_transaction_read_only=on`. `scripts/seed-demo.sh` and `seed-demo.sql` are unchanged from the phase base (`git diff --quiet e61b1648`) | closed |
| T-143-03 | Information disclosure (stale demo DB mistaken for real data) | `futbold_demo` after the check | low | mitigate | `dropdb futbold_demo` ran with 0 sessions connected, and `local/143` was removed. TEARDOWN-OK passed, and a re-check during this audit finds no `futbold_demo` in `psql -l` and no `local/143` | closed |
| T-143-04 | Information disclosure | Test fixtures in TopPerformersTable.test.tsx, TournamentDetailPage.test.tsx and StatsPage.test.tsx | low | mitigate | The player names added in the phase diff are fabricated only (Abe, Bea, Cleo, Dov, Eve). 143-02 edited existing fixtures, which use Ada to Gia | closed |
| T-143-SC | Tampering | npm / pip / cargo installs | low | accept | No install task and zero new dependencies (no `package.json` or lockfile change in the phase) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-143-01 | T-143-SC | No dependency was added, so the package-legitimacy gate has nothing to check | plan-time register (143-01, 143-02) | 2026-11-26 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-26 | 5 | 5 | 0 | /gsd-secure-phase (orchestrator, ASVS L1 short-circuit: plan-time register, grep-depth evidence) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-26
