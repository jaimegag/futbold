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

Calibration rule 4 applies: the phase takes no new untrusted external input. All configuration comes from the operator's own yml files and Cloud Run secrets, so the register lists realistic failure modes, not a full STRIDE enumeration (both PLANs say so).

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Cloud Run secrets → Spring environment | The five R2_* secrets, MANAGER_*, VIEWER_* and ALLOWED_ORIGIN reach the app as env vars and bind into R2Properties, ManagerProperties, ViewerProperties and CorsProperties | Credentials (secret) |
| browser → API (CORS) | The allowed-origin list decides which frontend origin may send credentialed requests | Session cookie (secret) |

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
| T-147-SC | Tampering | npm/pip/cargo installs | high | mitigate | `git diff d8733e9e~1 HEAD -- backend/pom.xml frontend/package.json frontend/package-lock.json` is empty: no new dependency | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

No accepted risks.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-13 | 8 | 8 | 0 | /gsd-secure-phase orchestrator (L1 grep-depth short-circuit: register authored at plan time, ASVS 1, threats_open 0) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-13
