---
phase: "127"
slug: "roster-actual-positions-by-last-season"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-22"
---

# Phase 127 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

The phase adds no endpoint, auth path, untrusted input, schema change or dependency. It adds one
read-only field to the existing manager-authenticated `GET /api/players` and drops a request from
`/roster`. Per CLAUDE.md calibration rule 4 the register is the plans' short list of realistic
failure modes, verified at ASVS L1 (grep depth) against the implementation.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser to `/api/players` | Existing session-authenticated manager API, access rules unchanged | Per-position minutes for the player's last season (low; manager already sees all-time minutes on /stats) |
| shared player link to `/api/player/{token}/**` | Token-reachable player view; must not gain the new field (T-124-01) | None new |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-127-01 | Information disclosure | player-view API (token links) | medium | mitigate | Field only on `PlayerDto.PlayerResponse`; `PlayerViewControllerIT.java:214` asserts `doesNotContainKey("lastSeasonPositionMinutes")` on the raw player map (red-checked by mutation, 127-01-SUMMARY); `git diff --quiet e482b3ec HEAD` over `playerview/` exits 0 | closed |
| T-127-02 | Tampering (data integrity) | last-season pick | low | mitigate | Four `getAll_lastSeasonPositionMinutes_*` ITs in `PlayerControllerIT.java:336-378` (own last season, null next to real season, all-null fallback, recorded minutes only), RED runs and a mutation red-check recorded in 127-01-SUMMARY | closed |
| T-127-03 | Denial of service | `GET /api/players` query count | low | mitigate | One `findSeasonPositionMinutes()` call in `PlayerService.java:147`, reduced in memory by `pickLastSeasonPositionMinutes`; one `PlayerResponse` constructor site (`PlayerService.java:186`) | closed |
| T-127-04 | Denial of service | RosterPage memo meeting a response without the field | low | mitigate | `deriveActualRoles(p.lastSeasonPositionMinutes ?? [])` at `RosterPage.tsx:33`; `ci-cloudrun.yml` deploys the backend (line 216) before the frontend (line 233) in the same job | closed |
| T-127-05 | Tampering (data integrity) | roster still reading all-time minutes | low | mitigate | `RosterPage.test.tsx` stubs a disagreeing all-time breakdown (GK 500, line 25) and asserts no GK badge (lines 103, 113) and no `/stats/position-breakdown` request (line 118); red-checked against the unchanged RosterPage (127-02-SUMMARY) | closed |
| T-127-SC | Tampering | package installs | low | accept | No package added: `frontend/package.json`, `package-lock.json` and `backend/pom.xml` unchanged since the phase base `6bbb23d3` | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-127-01 | T-127-SC | No dependency was installed or changed, so there is no supply-chain surface to mitigate | plan-time register (127-01, 127-02) | 2026-10-22 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-22 | 6 | 6 | 0 | /gsd-secure-phase (orchestrator, L1 grep; auditor skipped per short-circuit rule) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-22
