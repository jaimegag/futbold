---
phase: "105"
slug: "top-performers-podium-cleanup"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-24"
---

# Phase 105 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

This phase takes no untrusted external input (CLAUDE.md calibration rule 4). The register below is
the short realistic-failure-mode register authored at plan time in `105-01-PLAN.md`, not a STRIDE
enumeration.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| none new | The existing session-authenticated `GET` behind `StatsPage` is unchanged. The phase only adds a client-side `aria-label` built from values the component already renders. | Fixed ASCII nouns/units plus two integers — no player name, no request parameter |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-105-01 | Tampering | Toggle `aria-label` in `TopPerformersTable.tsx` | low | mitigate | Exact-string accessible-name queries in `TopPerformersTable.test.tsx` (e.g. lines 368, 407, 435-439, 453-457) cover both cards, collapsed and expanded, singular and plural; podium-wide distinctness pinned at lines 447-448 | closed |
| T-105-02 | Tampering | `rankPlayers` / `PerformerRank` | low | mitigate | `rankPlayers` suite (test lines 34-98) keeps ordinal/value/player-order assertions; STAT-18 render test unedited; `npm run build` green proves no production reader of the removed `place` field | closed |
| T-105-SC | Tampering | npm / pip / cargo installs | low | accept | No install task and zero new dependencies — see Accepted Risks Log | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-105-01 | T-105-SC | No install task and zero new dependencies; the package-legitimacy gate does not fire | plan-time register (105-01-PLAN.md) | 2026-09-24 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-24 | 3 | 3 | 0 | /gsd-secure-phase orchestrator (L1 short-circuit: register authored at plan time, ASVS 1, threats_open 0 — auditor not spawned) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-24
