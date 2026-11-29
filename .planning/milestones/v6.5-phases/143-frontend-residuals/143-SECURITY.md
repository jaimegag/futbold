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
> rule 4. The phase takes no untrusted external input: one client-side sort state, one accessible name (whose card and rank context
> moved to an accessible description in 143-03) and two local browser checks. It lists the realistic failure modes only.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser check ↔ local databases | The check's backend could bind to the real `futbold` database or the throwaway `futbold_demo` | The real roster (minors) when misbound |
| Voice Control check ↔ local databases (143-03) | The re-check's backend could bind to the real `futbold` database or `futbold_demo`, and the teardown drops a database by name | The real roster (minors) when misbound or wrongly dropped |
| none (143-02) | One client-rendered accessible name built from counts and fixed nouns already on screen | None |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-143-01 | Information disclosure | :8080 backend datasource during the browser check | medium | mitigate | `ps eww` on the :8080 pid showed `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo` before /stats opened, and the line is in 143-BROWSER-CHECK.md Setup. M returns no player names, only an FNV-1a `orderHash` (16 rows). The record's only `name`/`label` values are control and header texts. 0 image references. RECORD-OK passed | closed |
| T-143-02 | Tampering | `scripts/seed-demo.sh` TRUNCATE target | low | mitigate | Run with no `DEMO_DATABASE_URL` override, so the script's `guard_url` resolved its local `futbold_demo` default. The data proof ran with `default_transaction_read_only=on`. `scripts/seed-demo.sh` and `seed-demo.sql` are unchanged from the phase base (`git diff --quiet e61b1648`) | closed |
| T-143-03 | Information disclosure (stale demo DB mistaken for real data) | `futbold_demo` after the check | low | mitigate | `dropdb futbold_demo` ran with 0 sessions connected, and `local/143` was removed. TEARDOWN-OK passed, and a re-check during this audit finds no `futbold_demo` in `psql -l` and no `local/143` | closed |
| T-143-04 | Information disclosure | Test fixtures in TopPerformersTable.test.tsx, TournamentDetailPage.test.tsx and StatsPage.test.tsx | low | mitigate | The player names added in the phase diff are fabricated only (Abe, Bea, Cleo, Dov, Eve). 143-02 edited existing fixtures, which use Ada to Gia | closed |
| T-143-05 | Information disclosure | :8080 backend datasource during the 143-03 Voice Control check | medium | mitigate | Binding proved by the B1 sessions route without reading the process environment: the :8080 listener (pid 82545) held :5432 connections whose client ports mapped in `pg_stat_activity` to `futbold_demo` only (DEMO-STACK-OK), re-proved before teardown (ports 52093, 52094, 52210). B2/B3 were not needed. Recorded in 143-03-SUMMARY.md § Voice Control result and § Teardown | closed |
| T-143-06 | Tampering | the 143-03 teardown's `dropdb` | medium | mitigate | `dropdb futbold_demo` with the literal name, run after a read-only count of 0 sessions, exit 0, no force, no retry; TEARDOWN-OK required `futbold` to still exist. Re-checked in this audit: `psql -l` lists `futbold` and no `futbold_demo` | closed |
| T-143-07 | Information disclosure (stale demo DB mistaken for real data) | `futbold_demo` and `local/143` after the 143-03 check | low | mitigate | Both demo servers stopped by SIGTERM (pids 82545, 82539), `futbold_demo` dropped, `local/143` removed, item by item in the 143-03 Teardown table; TEARDOWN-OK printed. Re-checked in this audit: no listener on :8080 or :5173, no `futbold_demo`, no `local/143` | closed |
| T-143-08 | Information disclosure | 143-03 test fixtures, SUMMARY and commit messages | low | mitigate | The 143-03 frontend diff (`b49778f1..HEAD`) adds no player-name fixture: its only added `name:` values are the button texts '+1 more' to '+4 more' and 'Show less'. The SUMMARY records phrases, outcomes, pids, ports and database names only; the eight commit subjects carry no person names | closed |
| T-143-SC | Tampering | npm / pip / cargo installs | low | accept | No install task and zero new dependencies (no `package.json` or lockfile change in the phase, 143-03 included: `git diff --quiet b49778f1 HEAD` over both package files and the lockfile) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-143-01 | T-143-SC | No dependency was added, so the package-legitimacy gate has nothing to check | plan-time register (143-01, 143-02, 143-03) | 2026-11-26 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-26 | 5 | 5 | 0 | /gsd-secure-phase (orchestrator, ASVS L1 short-circuit: plan-time register, grep-depth evidence) |
| 2026-11-27 | 9 | 9 | 0 | /gsd-secure-phase (orchestrator, ASVS L1 short-circuit after gap-closure plan 143-03: T-143-05..08 closed on 143-03-SUMMARY evidence plus a live re-check of databases, ports and `local/143`) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-26; re-verified 2026-11-27 after gap-closure plan 143-03 (T-143-05..08 added, all closed)

## Security Audit 2026-11-27

| Metric | Count |
|---|---|
| Threats found | 9 |
| Closed | 9 |
| Open | 0 |
