---
phase: "119"
slug: "residuals-paydown"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-08"
---

# Phase 119 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail. Sized per CLAUDE.md calibration rule 4: the phase takes no new untrusted input.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| manager browser to API | existing session-authenticated `POST /api/player/{id}/token`, unchanged | player share tokens (sensitive) |
| README prose read by the operator | documentation only | none |
| interactive session to GCP | mutating gcloud calls under the operator's login, against a throwaway project | project, billing and account identifiers (sensitive in committed files) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-119-01 | Information disclosure | GetLinkDialog onSuccess (token under another player's name) | high | mitigate | `gen !== dialogGenRef.current` guard and `queryKey: queryKeys.players.token(playerId)` pinned-id invalidation kept in `GetLinkDialog.tsx` (each present once); C8 and C14 green in the 28/28 file run | closed |
| T-119-02 | Denial of service | per-player in-flight flag blocking other players | low | mitigate | R2 green; M1 (any-player guard) turns R2 red (119-01-SUMMARY) | closed |
| T-119-03 | Information disclosure | browser measurement output (minors' names) | medium | mitigate | M returns indices and numbers only; a fixed-string grep of the phase directory for all 12 player names in the local DB matched 0 lines; no screenshot committed | closed |
| T-119-04 | Tampering | README clause true of only one workflow | low | mitigate | 119-02-SUMMARY quotes both test-frontend jobs (diff empty), the Dockerfile and both deploy paths before the edit | closed |
| T-119-05 | Tampering | README citation of `frontend/Dockerfile` | low | mitigate | Clean-worktree doc-links: `Results: 6 passed, 0 failed` | closed |
| T-119-06 | Tampering | bootstrap/delete mis-targeting the live project | critical | mitigate | Literal id from `local/ops20/project-id`, shape and not-default re-checked before create and delete; bootstrap ran with `CLOUDSDK_CORE_PROJECT` unset; both operator gates showed the exact id (119-03-SUMMARY) | closed |
| T-119-07 | Denial of service | throwaway project left billed | medium | mitigate | Project deleted after the failed bootstrap; `lifecycleState: DELETE_REQUESTED` quoted | closed |
| T-119-08 | Tampering | gcloud default left on a deleted project | medium | mitigate | `gcloud default project restored: MATCH` (project and active configuration) | closed |
| T-119-09 | Information disclosure | real ids in the committed SUMMARY | medium | mitigate | Fixed-string redaction; `leak scan: clean`; Task 3 shape-pattern negative grep passed | closed |
| T-119-10 | Elevation of privilege | throwaway WIF provider trusting a foreign repo | low | mitigate | `gh repo view` confirmed the repo does not exist; the provider was never created (bootstrap stopped at the pool create), and the project is deleted | closed |
| T-119-SC | Tampering | npm/pip/cargo installs | low | accept | No package installed; `frontend/package.json` and `package-lock.json` unchanged from the phase base | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-119-01 | T-119-SC | No package is installed or upgraded in this phase; the scope diff proves it | plan (119-01/02/03 threat models) | 2026-10-08 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-08 | 11 | 11 | 0 | secure-phase (L1 short-circuit, orchestrator grep evidence) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-08
