---
phase: "156"
slug: "settings-first-public-deploy-live-checks"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-29"
---

# Phase 156 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

The phase deploys code that Phases 154 and 155 already secured, checks it live and edits records. It adds no application input, so per CLAUDE.md rule 4 the register is the short list the plans wrote at plan time. No SUMMARY reports a new threat flag.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| this machine to the public repository | the push publishes every waiting commit | commits, records |
| CI runner to the public run log | whatever a step prints can be read by anyone at once | hosts, ids, names |
| operator to Secret Manager | a live password is handled by hand | two passwords |
| internet to the live app | the login form, the player links and CORS are what a stranger can reach | logins, tokens |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-156-01 | Information disclosure | the log audit passes a log because a live value is on none of its lists | high | mitigate | hosts read from gcloud on every use; 41 of 41 planted values counted in both run audits | closed |
| T-156-02 | Information disclosure | a live password in the shell history, on screen, in the chat or in the record | high | mitigate | hidden prompt in `docs/CLOUD-RUN-SETUP.md` A-4 and C-2; both passwords rotated by the operator; the record is one word each | closed |
| T-156-03 | Denial of service | the deploy ships code that is red in CI, or gates that ran on another commit | medium | mitigate | 19 of 19 gates on `f00c80c6`; only `.planning/` differs from the deployed `f5abb712` | closed |
| T-156-04 | Information disclosure | a step of the deploy prints a host, a name or an id that masking misses | high | mitigate | both run logs audited as soon as the run ended, 0 private values; retention 7 days | closed |
| T-156-05 | Information disclosure | a waiting commit carries a private value, or push protection is bypassed | high | mitigate | the 45 commits were audited before the question, 0 private values; push protection did not block | closed |
| T-156-06 | Elevation of privilege | a second run starts without the operator's yes | medium | mitigate | two runs, each with its own yes; run 1 audited before run 2 | closed |
| T-156-07 | Tampering | the run builds another commit than the approved one | medium | mitigate | `headSha` equal to the approved commit in both runs | closed |
| T-156-08 | Information disclosure | a working token, a link or a player's name ends up in the output or in a public record | high | mitigate | clipboard read without printing, token file deleted, phase records audited with 0 private values | closed |
| T-156-09 | Denial of service | the live lock counts everyone as one address | high | mitigate | the manager logged in from a phone on another network while the Mac was refused | closed |
| T-156-10 | Spoofing | a forged X-Forwarded-For header gives an attacker fresh attempts | high | mitigate | the sixth attempt carried an unused forged address and answered 429 | closed |
| T-156-11 | Denial of service | the check itself keeps people on the wifi from logging in for 15 minutes | low | accept | AR-156-01 | closed |
| T-156-12 | Information disclosure | the unused new link of the test player stays valid for a year | low | accept | AR-156-02 | closed |
| T-156-SC | Tampering | npm / pip / cargo installs | low | accept | AR-156-03 | closed |

*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-156-01 | T-156-11 | Announced first and started only on the operator's yes; open sessions are not touched | 156-CONTEXT.md D-18 and the operator's yes | 2026-12-29 |
| AR-156-02 | T-156-12 | Nobody has the link, and the app has no way to remove one | 156-CONTEXT.md D-13 | 2026-12-29 |
| AR-156-03 | T-156-SC | No plan adds a package | the three plans' threat models | 2026-12-29 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-29 | 13 | 13 | 0 | /gsd-secure-phase steps run by the phase orchestrator (L1 short-circuit: register authored at plan time, ASVS 1, threats_open 0) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-29
