---
phase: "139"
slug: "license-asset-rights"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-19"
---

# Phase 139 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibrated per CLAUDE.md rule 4: this phase takes no untrusted external input and adds no
endpoint, input or dependency. The register lists the realistic accidents of declaring a license
and writing a check about minors' data, carried from `139-01-PLAN.md` and `139-02-PLAN.md`.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| repo files ↔ a later public audience | Nothing crosses in this phase: the repo stays private (`gh repo view` reads `PRIVATE` on 2026-11-19). The files must be correct and free of private data before a later flip. | none in this phase |
| committed media ↔ a later public audience | No crossing in this phase. The asset-rights record decides whether anything committed would be unfit to publish when the repo is flipped. | none in this phase |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-139-01 | Tampering | `backend/pom.xml` licenses insert | medium | mitigate | `git diff --numstat c9c80673` reads `7 0 backend/pom.xml`. `failsafe-binding.test.sh` passed at HEAD, and `mvn -B verify` (11 ITs, 0 failures) passed in 139-01 Task 2. | closed |
| T-139-02 | Tampering | `frontend/package.json`, `frontend/package-lock.json` | low | mitigate | numstat `1 0` for each file. `node -p` parses both and reads `license` `MIT` (LIC_DECLARED_OK at HEAD). Frontend lint, test (686) and build passed. | closed |
| T-139-03 | Information disclosure | `LICENSE`, `README.md` | medium | mitigate | LICENSE sha256 is `8270b055…d790` as pinned. `local/134-measure.py --where` reads CLEAN for both files at HEAD. | closed |
| T-139-04 | Information disclosure | `139-ASSET-RIGHTS.md`, the folded todo | medium | mitigate | The record holds labels, counts and paths only. `local/134-measure.py --where` reads CLEAN for both files at HEAD. | closed |
| T-139-05 | Information disclosure | committed screenshots recorded as `covered` | medium | mitigate | The operator's verbatim `approved` (2026-11-19) is recorded in `139-ASSET-RIGHTS.md` § Operator confirmation and covers all 14 images, including the 3 flagged ones. No Operator cell reads `pending` (CONFIRMATION_RECORDED). | closed |
| T-139-06 | Information disclosure | repo visibility, todo steps 3-5 | low | mitigate | The todo is still in `pending/`. Front-matter lines 1-9 are byte-identical to c9c80673 (`resolves_phase: null`). There are exactly 2 `Done in Phase 139` markers (steps 1-2). The repo reads `PRIVATE`. No task called `gh` to change visibility. | closed |
| T-139-SC | Tampering | npm / pip / cargo installs | low | accept | There is no install task and no dependency change. The lockfile carries one hand-inserted metadata line. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-139-01 | T-139-SC | No install and no dependency change, so the package-legitimacy gate has nothing to check. Accepted at plan time in both plans. | plan (139-01, 139-02) | 2026-11-19 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-19 | 7 | 7 | 0 | orchestrator (secure-phase, L1 short-circuit: register authored at plan time, asvs_level 1) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-19
