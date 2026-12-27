---
phase: "154"
slug: "login-hardening"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-27"
---

# Phase 154 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

`POST /api/auth/login` is the app's one unauthenticated write path. Per CLAUDE.md rule 4 the register is the short list of realistic failure modes the two plans wrote at plan time. Neither SUMMARY reports a new threat flag.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| internet to `POST /api/auth/login` | anyone can submit a username, a password, a session cookie and an `X-Forwarded-For` header | credentials, session ids |
| login page to its visitor | anyone can read what the page says about a failed or refused login | two fixed strings |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-154-01 | Spoofing | `AuthController.login`: password guessing from one address | high | mitigate | `LoginThrottle.tryAcquire` refuses the 6th attempt before `authenticate` (`AuthController.java:36`, `:41`); `AuthControllerLoginTest` sixth-attempt and 15-minute cases | closed |
| T-154-02 | Spoofing | parallel guesses racing the bcrypt check | medium | mitigate | `tryAcquire` is `synchronized` and counts before the check (`LoginThrottle.java:35`); `LoginThrottleTest` | closed |
| T-154-03 | Spoofing | a session id planted or known before login | medium | mitigate | `changeSessionId()` on an existing session (`AuthController.java:52`); the session test shows the old id answering 401 | closed |
| T-154-04 | Spoofing | a forged `X-Forwarded-For` | medium | mitigate | only `getRemoteAddr()` is read (`AuthController.java:35`), no main source mentions the header, and `application-prod.yml` keeps `forward-headers-strategy: native`. The live check behind Cloud Run is Phase 156's | closed |
| T-154-05 | Denial of service | a stranger locking the manager out | medium | mitigate | the key is the address alone, never a username or a global count; the sixth-attempt test logs in from a second address | closed |
| T-154-06 | Spoofing | guesses spread over many addresses | low | accept | AR-154-01 | closed |
| T-154-07 | Information disclosure | `LoginPage` error line helping a guesser | low | mitigate | two fixed strings chosen by status alone; the server's text is never shown; `LoginPage.test.tsx` | closed |
| T-154-SC | Tampering | npm / pip / cargo installs | low | accept | AR-154-02; `pom.xml`, `package.json` and the lockfile are unchanged in this phase | closed |

*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-154-01 | T-154-06 | A global or per-username limit would let a stranger lock the manager out. The long random password covers spread-out guessing (SEC-09, Phase 156), and expired entries are dropped on every attempt | 154-CONTEXT.md D-04 | 2026-12-26 |
| AR-154-02 | T-154-SC | Neither plan installs a package | plans 154-01 and 154-02 threat models | 2026-12-26 |
| AR-154-03 | T-154-05 | People on one wifi share one allowance, so someone there can lock the manager out on that wifi for 15 minutes; mobile data still works | 154-CONTEXT.md D-01 | 2026-12-26 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-27 | 8 | 8 | 0 | /gsd-secure-phase orchestrator (L1 short-circuit: register authored at plan time, ASVS 1, threats_open 0) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-27
