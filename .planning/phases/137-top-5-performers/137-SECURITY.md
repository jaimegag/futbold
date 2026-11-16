---
phase: "137"
slug: "top-5-performers"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-15"
---

# Phase 137 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Calibrated per CLAUDE.md rule 4:** this phase takes no untrusted external input. It adds no
endpoint, stored value, request parameter or dependency. The register lists realistic failure
modes (integrity of the displayed standings, and local browser-check hygiene around minors'
data), not a STRIDE enumeration.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| none new (plan 01) | The existing session-authenticated `GET` behind `StatsPage` is unchanged; the plan changes how many already-fetched totals `TopPerformersTable` draws. | Aggregate stats already served to the authenticated manager |
| browser check ↔ local databases (plan 02) | The browser-check backend could bind to the real local `futbold` database or the throwaway `futbold_demo`. | Minors' names and stats (real DB) vs. synthetic data (demo DB) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-137-01 | Tampering | `RANK_ORDINALS` / `rankPlayers` cap in `TopPerformersTable.tsx` | low | mitigate | `RANK_ORDINALS` holds exactly 1st–5th and `rankPlayers` slices to its length (`TopPerformersTable.tsx:30,38`); cap test asserts the five ordinals (`TopPerformersTable.test.tsx:76`); STAT-18/STAT-22 render test asserts 1st–5th present, no 6th (`:265–281`). Suite run 2026-11-15: 27/27 pass. | closed |
| T-137-02 | Tampering | "+N more" at places 4 and 5 | low | mitigate | STAT-23 test asserts five independent assister places, no 6th, and a four-way tie at 4th showing "+1 more" that expands in place (`TopPerformersTable.test.tsx:554–577`). Existing tie/expand/reset tests remain (`:367–543`). | closed |
| T-137-03 | Information disclosure | :8080 backend datasource during the browser check | medium | mitigate | `137-BROWSER-CHECK.md:7` records `SPRING_DATASOURCE_URL=…/futbold_demo`; 137-02-SUMMARY confirms /stats opened only after that line read `futbold_demo`. The record holds layout facts and counts only — no names, no saved screenshots (`137-BROWSER-CHECK.md:9–10`). | closed |
| T-137-04 | Tampering | `local/137/137-topup.sql` run against the wrong database | medium | mitigate | Plan's FILES_OK gate required the `current_database()` guard (`137-02-PLAN.md:161,224`) and the apply command uses `ON_ERROR_STOP=1` with the explicit `futbold_demo` URL (`:177`). File removed (`137-BROWSER-CHECK.md:47`; `local/137` absent 2026-11-15). Outcome check 2026-11-15: real `futbold.player_match_stats` still has non-zero goal and assist sums (68 rows). | closed |
| T-137-05 | Tampering | `scripts/seed-demo.sh` TRUNCATE target | low | mitigate | Script defaults to local `futbold_demo` (`seed-demo.sh:8,22`) and runs a live `current_database()` + loopback/socket `inet_server_addr()` check before writing (`:121–126`). The only deviation was the script's own printed `createdb` fallback (137-02-SUMMARY, Rule 3). | closed |
| T-137-06 | Information disclosure | `futbold_demo` left behind after the check | low | mitigate | `TEARDOWN-OK` recorded (137-02-SUMMARY:70; `137-BROWSER-CHECK.md:43–47`). Re-checked 2026-11-15: no `futbold_demo` database, no `local/137`, no :8080 listener. | closed |
| T-137-SC | Tampering | npm / pip / cargo installs | low | accept | No install task, zero new dependencies (both plans). | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-137-01 | T-137-SC | No install task and no new dependency in either plan, so the package-legitimacy gate does not fire. | plan-time disposition (137-01, 137-02) | 2026-11-15 |

*Accepted risks do not resurface in future audit runs.*

---

## Threat Flags (from SUMMARYs)

- 137-01: None. No new endpoint, input, or dependency.
- 137-02: None. Only layout facts recorded; /stats opened only after the datasource read `futbold_demo`.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-15 | 7 | 7 | 0 | /gsd-secure-phase (orchestrator, L1 short-circuit — no auditor spawn) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-15
