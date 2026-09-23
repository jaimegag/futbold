---
phase: "102"
slug: "stats-podium"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-22"
---

# Phase 102 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Calibrated per CLAUDE.md rule 4:** this phase takes no untrusted external input. It only
re-sorts and re-renders data the manager page had already fetched, inside one component
(`TopPerformersTable`). It adds no endpoint, parameter, parser, stored value or dependency, so the
register below is limited to the failure modes that could realistically happen.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| manager session → `/api/stats/aggregate` | Session-authenticated (JSESSIONID), pre-existing and unchanged; this phase only re-shapes the already-fetched response | player names + goal/assist counts (minors' records; manager-only page) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-102-01 | Information Disclosure | `TopPerformersTable` lower ranks | low | accept | Every name/goal/assist shown already renders in `AggregateStatsTable` on the same manager-only page — see AR-102-01 | closed |
| T-102-02 | Tampering (integrity of what the manager sees) | `rankPlayers` and the "+N more" count | low | mitigate | Zero exclusion `TopPerformersTable.tsx:36`; tests `TopPerformersTable.test.tsx:35,52,62,70` (distinct-value places, zero exclusion, no placeholder, top-3 cap) and `:354,373,391` (exact `+N more` count, no tied player dropped); 25/25 pass (re-run 2026-09-22) | closed |
| T-102-03 | Denial of Service (UI usability) | ranked row grid at 360px | low | mitigate | Inner truncating span `TopPerformersTable.tsx:125` (`truncate block min-w-0`) inside `min-w-0` flex row `:119`; real-browser 360px check passed in `102-UAT.md` test 1 | closed |
| T-102-SC | Tampering | npm / pip / cargo installs | n/a | accept | Zero new dependencies (no `package.json`/lockfile change in the phase) — see AR-102-02 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-102-01 | T-102-01 | No new data reaches any viewer: lower-rank names and counts are already on the same manager-only page | plan 102-01 threat model | 2026-09-22 |
| AR-102-02 | T-102-SC | No install task and no new dependency, so there is no supply-chain surface | plan 102-01 threat model | 2026-09-22 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-22 | 4 | 4 | 0 | /gsd-secure-phase orchestrator (ASVS L1 short-circuit — register authored at plan time, auditor not spawned) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-22
