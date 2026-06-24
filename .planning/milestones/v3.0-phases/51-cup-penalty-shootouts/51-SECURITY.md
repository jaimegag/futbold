---
phase: 51
slug: cup-penalty-shootouts
status: verified
threats_open: 0
asvs_level: 1
created: 2026-06-23
---

# Phase 51 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Cup Penalty Shootouts — penalty score entry on tied cup knockout matches, winner derivation, bracket/match display.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| client → PATCH /api/matches/{id}/score | Untrusted regulation + penalty payload crosses into persistence | Match score + penalty integers (non-PII) |
| client → POST/PUT /api/tournaments/{id}/bracket/external | Untrusted external-match score + penalty payload | Bracket display data, other-team (non-PII, never feeds standings) |
| manager UI → write controls | Penalty inputs entered in the browser; server is the authority | UX-only; server re-validates |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-51-01 | Tampering | UpdateScoreRequest penalty fields | mitigate | `MatchService.updateScore` rejects (400) penalties when both are not present, when regulation is not tied, and when the two values are equal; clears stale penalty columns when regulation is non-tied (`MatchService.java` ~88–111). Verified by `MatchControllerIT` penalty tests. | closed |
| T-51-02 | Elevation of Privilege | PATCH /api/matches/{id}/score | mitigate | No new endpoint; covered by Phase 50 `PATCH /api/** → hasRole("MANAGER")` matcher (`SecurityConfig` lines 67–70). Viewer→403 asserted in `ViewerAuthorizationTest`. | closed |
| T-51-03 | Information Disclosure | penalty score display | accept | Penalty scores are non-sensitive match data, intentionally visible to viewers (read-only). No PII. | closed |
| T-51-04 | Elevation of Privilege | external-match create/update | mitigate | Covered by Phase 50 `POST/PUT /api/** → hasRole("MANAGER")`; explicit viewer-403 MockMvc assertions for the external-match write route added in 51-02 (`ViewerAuthorizationTest`, 12/12 green). | closed |
| T-51-05 | Tampering | external-match penalty fields | mitigate (was accept) | **Hardened during gap closure:** `TournamentService.validateExternalMatchPenalties` now enforces server-side (both-required, tied-only, must-differ) on create + update, and clears stale penalties when non-tied (`TournamentService.java` ~278–285). Originally accepted as client-side-only; now mitigated server-side. Verified by `TournamentControllerIT` penalty tests. | closed |
| T-51-06 | Tampering | client penalty inputs (match form) | mitigate | Client-side Zod (both-or-neither + must-differ + min(0), empty→undefined NaN-strip) is UX-only; the authoritative guard is server-side T-51-01. | closed |
| T-51-07 | Elevation of Privilege | penalty input rendering (match detail) | mitigate | Penalty inputs render only inside the `useCanWrite` (Phase 50) guard (`MatchDetailPage.tsx`); viewers see read-only notation; server rejects writes 403. | closed |
| T-51-08 | Tampering | bracket penalty inputs | mitigate | Half-filled + equal-penalty guards disable Save/Add client-side; external-match write authz is server-enforced (T-51-04) and penalties server-validated (T-51-05). | closed |
| T-51-09 | Elevation of Privilege | bracket penalty input rendering | mitigate | All bracket penalty inputs render inside the `canWrite` guard (`CupBracketSection.tsx`); viewers see read-only penalty notation only. | closed |
| T-51-SC | Tampering (supply chain) | npm/maven dependencies | accept | No new dependencies added in any Phase 51 plan (initial or gap-closure) — only existing shadcn primitives and project deps used. No `## Package Legitimacy Audit` required. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-51-01 | T-51-03 | Penalty scores are non-sensitive match results, intentionally visible to read-only viewers. No PII, no integrity impact. | Jaime (owner) | 2026-06-23 |
| AR-51-02 | T-51-SC | No new third-party dependencies introduced by this phase. | Jaime (owner) | 2026-06-23 |

*Accepted risks do not resurface in future audit runs.*

**Out-of-scope note (pre-existing, not a Phase 51 threat):** `SecurityConfig` keeps `/api/player/**` `permitAll` so the public player-view token POST works. Flagged by the Phase 51 code review as pre-existing (Phase 18/50 surface), outside this phase's diff — tracked separately, not a Phase 51 register item.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-06-23 | 10 | 10 | 0 | /gsd-secure-phase (orchestrator, plan-time register verified against implementation) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-06-23
