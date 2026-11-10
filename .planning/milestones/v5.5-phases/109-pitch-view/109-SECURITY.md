---
phase: "109"
slug: "pitch-view"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-27"
---

# Phase 109 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Frontend-only phase; no new endpoint, no new input shape, no backend change. Register taken
> verbatim from 109-01/02 PLAN `<threat_model>`; L1 (grep-depth) verification, auditor skipped by
> the short-circuit rule (threats_open 0, register authored at plan time, ASVS 1).

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Public token link → the page's API calls | `/players/{id}?token=` is reachable by anyone holding the link. The phase adds page-level calls; which endpoint family they hit decides whether a 401 bounces the viewer to /login | One player's stats (a minor's name and minutes), unchanged in shape |
| Public token link → the Stats view's data | Token view's Stats now reads the filtered token endpoint through the shared hook | Same as above; no new endpoint |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-109-01 | Denial of service (login bounce) | usePlayerStatsFilter token routing | medium | mitigate | `effectiveToken` (`PlayerDetailPage.tsx:89`); every hook query branches on `token` to `playerViewApi.*(token)` (`usePlayerStatsFilter.ts:53-65`). P1/P3 pin the calls, M1 red-check recorded; green 2026-09-27; UAT test 1 confirmed live | closed |
| T-109-02 | Denial of service (forced redirect) | page-level queries for a no-session, no-token visitor | low | mitigate | `enabled: !authLoading && (isManager \|\| !!token)` (`PlayerDetailPage.tsx:97`). P4 + M2 | closed |
| T-109-03 | Information disclosure | Pitch placeholder data after an in-app player switch | low | mitigate | `placeholderData` keeps previous only when `previousData.player.id === playerId` (`usePlayerStatsFilter.ts:112-113`). P7 + M3a; P3 asserts no squad-wide breakdown call | closed |
| T-109-04 | Information disclosure (a minor's name, photo and minutes) | D-15 browser-pass artifacts | medium | mitigate | Findings recorded as text in 109-UAT.md; phase diff (`git diff --name-only 4d8a50aa HEAD`) contains no image or capture files; UAT test 6 passed 2026-09-27 | closed |
| T-109-05 | Denial of service (login bounce) | Stats filter changes on the token view | low | mitigate | `statsView` renders from `filter.filteredState` (`PlayerDetailPage.tsx:177-183`), the same token-routed hook; S1/S2 green; UAT test 1 confirmed no session request and no /login redirect | closed |
| T-109-SC | Tampering | npm / pip / cargo installs | low | accept | No install task, zero new dependencies | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-109-01 | T-109-SC | Phase adds no dependency and runs no install, so there is no supply-chain surface to mitigate | plan-time register (109-01/02) | 2026-09-27 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-27 | 6 | 6 | 0 | /gsd-secure-phase (orchestrator, L1 short-circuit) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-27
