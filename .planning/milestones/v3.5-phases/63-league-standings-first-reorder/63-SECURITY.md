---
phase: 63
slug: league-standings-first-reorder
status: verified
threats_open: 0
asvs_level: 1
created: 2026-07-08
---

# Phase 63 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| (none introduced) | Client-side reorder of two already-rendered JSX sections in a single React component, a static copy-string edit, and one new test file. No new input, endpoint, auth path, or data flow. | None new — the reordered League Standings block already rendered on this page for LEAGUE tournaments. |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-63-01 | Information Disclosure | League Standings block now rendered above Matches (`TournamentDetailPage.tsx`) | accept | No new data exposed — the standings block already rendered on this page for LEAGUE tournaments; reordering changes document order only, not what data is visible or to whom. Gating condition (`tournament.format === 'LEAGUE'`) unchanged. | closed |
| T-63-02 | Tampering | npm / vitest / RTL (existing dev-only deps) | accept | No new package installs in this phase — the new test uses already-present `@testing-library/react` + `vitest`. Zero new dependencies, so no package-legitimacy exposure. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-63-01 | T-63-01 | Reordering a section that already rendered on this page does not change data visibility or authorization; no information disclosure introduced. | Jaime Gonzalez Aguilar | 2026-07-08 |
| AR-63-02 | T-63-02 | No new dependencies added; the test relies on the existing dev toolchain. No supply-chain surface introduced. | Jaime Gonzalez Aguilar | 2026-07-08 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-07-08 | 2 | 2 | 0 | /gsd-secure-phase (plan-time register, short-circuit — no new attack surface) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter
