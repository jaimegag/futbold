---
phase: "115"
slug: "frontend-test-type-checking-ci-proof"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-04"
---

# Phase 115 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Calibrated per CLAUDE.md rule 4:** this phase takes no untrusted external input. It changes
compiler configuration and test fixtures only, plus one owner-run push and dispatch. The register
lists only realistic accident modes, as authored at plan time in 115-01-PLAN.md and 115-02-PLAN.md.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| local commit to CI | Changed tsconfig and test files are read by `tsc -b`, lint and vitest in `test-frontend`, which gates `deploy` in both workflows | Owner's source tree (non-sensitive) |
| local main to GitHub | The push publishes main; the dispatched run builds, tests and, when green, deploys to production | Owner's source tree; production deploy |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-115-01 | Tampering | red-check edit to src/lib/queryClient.test.ts | medium | mitigate | Self-restoring red-check (115-01 Task 3); 0 `RED_CHECK_SENTINEL_115` hits in added frontend lines since base `33d191b2`; `tsc -b` green at HEAD | closed |
| T-115-02 | Tampering | test fixtures under frontend/src | medium | mitigate | 0 `as any` / `@ts-(expect-error\|ignore\|nocheck)` in added frontend lines; 0 files changed under `frontend/src/types` or `frontend/src/api` | closed |
| T-115-03 | Tampering | frontend/tsconfig.test.json file selection | medium | mitigate | `"exclude": []` present; `tsc -p tsconfig.test.json --listFilesOnly` lists 46 test files = 46 git-tracked. The one same-basename pair was removed by rename in quick-261004-5ta (115 WR-01), so no `files` entry remains; a future new pair is a named residual, no guard (calibration rule 5) | closed |
| T-115-04 | Denial of service | both deploy workflows (`test-frontend`) | medium | mitigate | Full local gate (GATE_OK) before push; run 37254892608 concluded `success` | closed |
| T-115-05 | Spoofing | TEST-26 evidence | medium | mitigate | Run 37254892608 headSha `a5c3d33a` = pushed main; 115-02 Task 2 CI_PROOF_OK checked tree equality and tsconfig.test.json at that sha | closed |
| T-115-06 | Elevation of privilege | `deploy` job, production | low | accept | See Accepted Risks AR-115-01 | closed |
| T-115-07 | Tampering | workflow selection | low | mitigate | Run workflowName `Cloud Run CI/CD`, event `workflow_dispatch`; 0 `.github/` files changed since base | closed |
| T-115-SC | Tampering | npm installs | low | accept | See Accepted Risks AR-115-02 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-115-01 | T-115-06 | A green run deploys to production (D-12). A red test job cannot deploy (`needs: [test-backend, test-frontend, test-scripts]`, ci-cloudrun.yml:121); product code equals the running revision; Cloud Run keeps the prior revision for rollback | Operator (D-12, 115-CONTEXT.md) | 2026-10-04 |
| AR-115-02 | T-115-SC | No install task and no new dependency; `frontend/package.json` and `package-lock.json` unchanged since base | Plan-time disposition | 2026-10-04 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-04 | 8 | 8 | 0 | /gsd-secure-phase orchestrator (ASVS L1, register authored at plan time — auditor short-circuit) |
| 2026-10-04 | 8 | 8 | 0 | T-115-03 evidence amended after quick-261004-5ta (WR-01 fix) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-04
