---
phase: "147"
slug: "config-binding"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-13"
---

# Phase 147 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibration rule 4 applies: the phase takes no new untrusted external input. All configuration comes from the operator's own yml files and Cloud Run secrets, and gap plans 147-03..05 change client-side cache invalidation only, so the register lists realistic failure modes, not a full STRIDE enumeration (every PLAN says so).

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Cloud Run secrets → Spring environment | The five R2_* secrets, MANAGER_*, VIEWER_* and ALLOWED_ORIGIN reach the app as env vars and bind into R2Properties, ManagerProperties, ViewerProperties and CorsProperties | Credentials (secret) |
| browser → API (CORS) | The allowed-origin list decides which frontend origin may send credentialed requests | Session cookie (secret) |
| browser cache → manager's screen | TanStack Query serves cached reads; a missed invalidation shows the manager stale data (plans 147-03..05) | Roster, match and stats data (not secret) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-147-01 | Denial of service | application-prod.yml app.r2 block | medium | mitigate | `yq '.app.r2' application-prod.yml` reads absent. The R2 keys exist only in application.yml with empty defaults (`${R2_ACCOUNT_ID:}` …), so unset vars select local storage | closed |
| T-147-02 | Information disclosure | R2Properties partial-configuration message | low | mitigate | `R2Properties.java:24-25` message names the R2_* env vars only. StorageConfigTest:27 asserts the exact text, and :44 asserts no key or secret value leaks | closed |
| T-147-03 | Denial of service | Partial R2 configuration | low | mitigate | The compact constructor in `R2Properties.java` throws IllegalStateException with the unchanged message. StorageConfigTest's partial case asserts startup fails | closed |
| T-147-04 | Spoofing | ManagerProperties (unset prod secret) | high | mitigate | `RequiredProperty.java:21` rejects null, blank and an unresolved `${...}`. Covered by `SecurityPropertiesTest.unresolvedPlaceholderIsRejected` | closed |
| T-147-05 | Information disclosure | Startup failure messages | medium | mitigate | `RequiredProperty.java:23,32` builds the message from the key only. Tests assert `hasMessageNotContaining` the rejected literal, and `toStringMasksPasswords` covers both records | closed |
| T-147-06 | Elevation of privilege | ViewerProperties and the user store | medium | mitigate | `ViewerProperties.isEnabled()` requires both values non-blank. Covered by `userStoreRegistersViewerOnlyWhenBothSet`. The SecurityConfig diff since the phase base has no matcher, role or permit line | closed |
| T-147-07 | Tampering | CorsProperties (unset prod secret) | medium | mitigate | The `CorsProperties` compact constructor calls `RequiredProperty.ofList("app.allowed-origin", …)`. Covered by `unresolvedAllowedOriginIsRejected` and `emptyAllowedOriginIsRejected` | closed |
| T-147-08 | Tampering (integrity of what is displayed) | usePlayerMutations.ts per-player hooks | low | mitigate | `invalidatePlayerQueries` (`usePlayerMutations.ts:11-15`) refreshes players.all, detail(id) and detailStats(id); used by update, deactivate, upload and reactivate (lines 39, 48, 56, 64). Pinned by `PlayerDetailPage.test.tsx:770` (G-147-1) | closed |
| T-147-09 | Denial of service | useDeletePlayer | low | accept | See Accepted Risks AR-147-01. `usePlayerMutations.ts:72` invalidates players.all only | closed |
| T-147-10 | Tampering (integrity of what is displayed) | useStatsMutations.ts, useMatchMutations.ts, useImportMutations.ts | low | mitigate | `queryKeys.players.detailAll` (`queryKeys.ts:33`) is invalidated 2× in useStatsMutations, 6× in useMatchMutations, 1× in useImportMutations. Pinned by `useStatsMutations.test.ts:58` (G-147-4) | closed |
| T-147-11 | Denial of service | queryKeys.players.detailAll | low | accept | See Accepted Risks AR-147-02 | closed |
| T-147-12 | Tampering (integrity of what is displayed) | 15 hooks across the five mutation files | low | mitigate | Write-to-reader pairs per `147-05-CACHE-MATRIX.md` are invalidated, and the nine prefix roots are documented in `queryKeys.ts`. Pinned by `useMatchMutations.test.ts:227` (147-05, six readers including the import log after round-4 S-10) | closed |
| T-147-13 | Denial of service | the nine new prefix roots | low | accept | See Accepted Risks AR-147-03 | closed |
| T-147-SC | Tampering | npm/pip/cargo installs | high | mitigate | `git diff d8733e9e~1 HEAD -- backend/pom.xml frontend/package.json frontend/package-lock.json` is empty: no new dependency (re-checked 2026-12-14 after plans 147-03..05) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat | Reason | Accepted |
|---------|--------|--------|----------|
| AR-147-01 | T-147-09 | Deleting a player invalidates only players.all, so no refetch is queued for a player that no longer exists (it would 404); that player's per-player cache entries age out | 147-03 plan, 2026-12-13 |
| AR-147-02 | T-147-11 | The players.detailAll root marks every cached player's page stale, but only the mounted page refetches (at most one at a time). One manager and one team's roster: no measurable load | 147-04 plan, 2026-12-13 |
| AR-147-03 | T-147-13 | Same as AR-147-02 for the nine prefix roots added in 147-05: only mounted readers refetch | 147-05 plan, 2026-12-13 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-13 | 8 | 8 | 0 | /gsd-secure-phase orchestrator (L1 grep-depth short-circuit: register authored at plan time, ASVS 1, threats_open 0) |
| 2026-12-14 | 14 | 14 | 0 | /gsd-secure-phase orchestrator (L1 grep-depth short-circuit; added T-147-08..13 from gap plans 147-03..05, three accepts logged as AR-147-01..03) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-13; re-verified 2026-12-14 after gap plans 147-03..05

## Security Audit 2026-12-14

| Metric | Count |
|---|---|
| Threats found | 14 |
| Closed | 14 |
| Open | 0 |
