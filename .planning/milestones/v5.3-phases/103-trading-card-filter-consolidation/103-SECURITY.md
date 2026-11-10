---
phase: "103"
slug: "trading-card-filter-consolidation"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-23"
---

# Phase 103 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Calibrated per CLAUDE.md rule 4:** this phase takes no untrusted external input. It moves React
state and effects between frontend modules. It adds no endpoint, parameter, parser, stored value or
dependency. The register below is the plan-time register of realistic failure modes, not a full
STRIDE enumeration.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| token viewer → `/api/player/{token}/*` | Public token-scoped endpoints for a parent or player link. The card's routing to them was already in place, and this phase did not change it. | One player's stats (minor's data, token-scoped) |
| manager session → `/api/stats/*`, `/api/tournaments`, `/api/players/{id}/view/*` | Session-authenticated (JSESSIONID). Already in place and unchanged. | Team-wide stats, tournament list |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-103-01 | Tampering | `PlayerTradingCard` on `/players/:id`, cached player switch | low | mitigate | D-05 keyed one-shots plus the D-07 render-phase reset. Evidence: `PlayerTradingCard cached player switch (WR-02, CARD-24)` describe block in `frontend/src/features/player-detail/PlayerTradingCard.test.tsx:779`, green 2026-09-23 at HEAD (includes the post-review IN-01 change) | closed |
| T-103-02 | Information Disclosure | card's filter-option queries (token vs manager routing) | low | mitigate | The hook fetches nothing (`statsFilterOptions.ts:60`, "Calls no useQuery"). `AUTH-06: filter-option query routing` tests (`PlayerTradingCard.test.tsx:128`) pass unmodified: commit `028db26d` deletes 0 lines from that test file | closed |
| T-103-03 | Tampering | `/stats` tab state after D-04 | low | mitigate | The fallback fires only from By Tournament and consumes the one-shot either way (D-03). Evidence: the By Season case in `frontend/src/lib/statsFilterOptions.test.ts:94`, plus `StatsPage.test.tsx`, both green 2026-09-23 | closed |
| T-103-SC | Tampering | npm / pip / cargo installs | n/a | accept | No install task and zero new dependencies | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-103-01 | T-103-SC | Supply-chain gate does not fire: the phase adds no dependency | plan-time register (103-01-PLAN.md) | 2026-09-23 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-23 | 4 | 4 | 0 | /gsd-secure-phase (orchestrator, L1 short-circuit; register authored at plan time, ASVS 1) |

Evidence run: `npx vitest run --no-file-parallelism` over `PlayerTradingCard.test.tsx`,
`statsFilterOptions.test.ts` and `StatsPage.test.tsx`: 3 files, 45 tests passed.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-23
