---
phase: 71
slug: roster-redesign
status: verified
threats_open: 0
asvs_level: 1
created: 2026-07-22
---

# Phase 71 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Phase 71 is a **pure visual restyle** of the already-authenticated `/players`
roster (inside `ProtectedRoute`). It introduces no new endpoints, no new data
flows, no new dependencies, and no new user-controlled sinks. Plan 71-01
produced only throwaway static HTML sketches under `.planning/`. The register
below was authored at plan time across all three PLAN.md files
(`register_authored_at_plan_time: true`); every threat was verified CLOSED and
no auditor scan was required.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| client → API (existing) | `/players` restyle is inside `ProtectedRoute`; a pure restyle of an already-authenticated manager page. No new boundary crossed; actual roles reuse the existing `getPositionBreakdown` read path. | Player names, jersey numbers, positions (already rendered pre-phase) |
| sketch docs (`.planning/`) | Plan 71-01 throwaway HTML mockups — no app code, no runtime, no real data flow. | Fabricated sample data only |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-71-01-01 | Information Disclosure | Sketch sample data | mitigate | Sketch HTML uses fabricated names only (Iker Solano, Marco Delgado, Nico Vega, Rafa Ontiveros, Teo Bravo) — no real player/team PII. Verified. | closed |
| T-71-01-02 | Tampering | npm/pip/cargo installs | accept | No package installs in plan 71-01. | closed |
| T-71-02-01 | Elevation of Privilege | `ProtectedRoute` gating of `/players` | accept | Restyle introduces no route/auth change; `ProtectedRoute` gating untouched. | closed |
| T-71-02-02 | Information Disclosure | Rendered player names/counts | accept | Names/counts already rendered here; React auto-escapes; no new sink. | closed |
| T-71-02-03 | Tampering | npm/pip/cargo installs | accept | No new dependencies installed. | closed |
| T-71-03-01 | Information Disclosure | Player name `Link` + rendered positions | accept | React auto-escapes; no `dangerouslySetInnerHTML` in `features/roster/` (verified). | closed |
| T-71-03-02 | Spoofing / A11y | Icon-only row action buttons | mitigate | `aria-label` (+ `title`) present on all five actions (Edit/Deactivate/Reactivate/Get Link/Delete) in `PlayerRowActions.tsx`. Verified. | closed |
| T-71-03-03 | Tampering | Delete action | accept | Delete routes to `RosterPage.handleDelete`, which retains its `confirm()` irreversible-action guard (`RosterPage.tsx:75`). Verified. | closed |
| T-71-03-04 | Tampering | npm/pip/cargo installs | accept | No new dependencies; `lucide-react` already in `package.json`. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-71-01 | T-71-01-02, T-71-02-03, T-71-03-04 | No new dependencies added in any plan; `lucide-react` was already present. Nothing new to audit. | Jaime Gonzalez Aguilar | 2026-07-22 |
| R-71-02 | T-71-02-01 | Restyle-only phase; `ProtectedRoute` auth gating is unchanged and remains the access control. | Jaime Gonzalez Aguilar | 2026-07-22 |
| R-71-03 | T-71-02-02, T-71-03-01 | Player names/positions were already rendered on `/players` before this phase; React auto-escaping and the absence of raw-HTML sinks keep the disclosure surface unchanged. | Jaime Gonzalez Aguilar | 2026-07-22 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-07-22 | 9 | 9 | 0 | gsd-secure-phase (register verified at plan time, no auditor scan required) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-22
