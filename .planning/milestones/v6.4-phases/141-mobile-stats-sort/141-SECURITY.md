---
phase: "141"
slug: "mobile-stats-sort"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-24"
---

# Phase 141 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibrated per CLAUDE.md rule 4: this phase takes no untrusted external input (no new endpoint,
stored value, request parameter or dependency). The register is the realistic failure modes the two
plans recorded at plan time, not a STRIDE enumeration. The SUMMARY Threat Flags of both plans read
"None".

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| none new (141-01) | The session-authenticated `GET` behind StatsPage is unchanged; the plan reorders, client-side, data already fetched for the signed-in manager. | aggregate stats the manager already sees |
| browser check ↔ local databases (141-02) | The browser-check backend could bind to the real local `futbold` database or the throwaway `futbold_demo`. | minors' names if the wrong database is bound |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-141-01 | Tampering (integrity of the displayed order) | sort state and column defs in `AggregateStatsTable.tsx` | low | mitigate | `AggregateStatsTable.test.tsx` carries the sort tests, including the D-06 nulls-last and numeric-compare cases (lines 380, 400) and the D-05 tab-change reset (lines 415, 447). | closed |
| T-141-02 | Tampering (unrequested behaviour change in other tables) | `enableSortingRemoval` / `enableMultiSort` | low | mitigate | `git grep` over `frontend/src` (tests excluded) finds both only at `AggregateStatsTable.tsx:173` and `:175`; `PlayerTable.test.tsx` was last changed in Phase 140 (`dfc04c64`), not in this phase. | closed |
| T-141-03 | Information disclosure | test fixtures, titles and comments | low | mitigate | The fixtures use fabricated names only (Abe, Bea, Cleo, Dov, Eve, plus the pre-existing Alice, Bob, Carol). | closed |
| T-141-04 | Information disclosure | :8080 backend datasource during the browser check | medium | mitigate | `141-BROWSER-CHECK.md` line 7 records `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo`; the M harness emits only an FNV-1a order hash (line 35), and the record holds no image references. | closed |
| T-141-05 | Tampering | `scripts/seed-demo.sh` TRUNCATE target | low | mitigate | The script is unchanged since Phase 73 (`49b0afd4`), so its two-layer guard stands as shipped. | closed |
| T-141-06 | Information disclosure (stale demo database mistaken for real data) | `futbold_demo` after the check | low | mitigate | `141-BROWSER-CHECK.md` § Teardown records `dropdb futbold_demo`, `local/141` removed, and nothing on :8080/:5173. Re-checked 2026-11-24: `local/141` absent, no :8080 listener. | closed |
| T-141-SC | Tampering | npm / pip / cargo installs | low | accept | No install task and zero new dependencies. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-141-01 | T-141-SC | No install task and zero new dependencies, so the package-legitimacy gate does not fire. | plan-time disposition (141-01, 141-02) | 2026-11-24 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-24 | 7 | 7 | 0 | /gsd-secure-phase (orchestrator, L1 grep-depth; auditor skipped per short-circuit: threats_open 0, register authored at plan time, ASVS 1) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-24
