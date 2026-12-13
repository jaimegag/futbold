---
phase: "146"
slug: "maven-wrapper"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-13"
---

# Phase 146 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibration rule 4 applies: the only untrusted external input is the Maven distribution download
(plus the base images and one npm package already in use), so the register is the plans' short list
of realistic failure modes. Built from the `<threat_model>` blocks of 146-01/02/03-PLAN.md; no
SUMMARY raised a threat flag. ASVS L1, block_on `high`, so the L1 grep-depth check below decides.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Maven Central → wrapper | The distribution zip is fetched over HTTPS at first run on every machine, runner and image build | Build tool binary (integrity-critical) |
| local main → origin/main → GitHub runner | The dispatch runs the remote tree, not the local one | Source tree; CI evidence |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-146-01 | Tampering | backend/.mvn/wrapper/maven-wrapper.properties (Maven download) | high | mitigate | `distributionSha256Sum=5af3b743…89ce` beside `distributionType=only-script` and the 3.9.16 URL; mvnw aborts on mismatch (red-checked on a wrong-digest copy, 146-01 Task 1) | closed |
| T-146-02 | Denial of service | backend/mvnw git mode and line endings | medium | mitigate | `git ls-files --format` reads `100755 backend/mvnw`; committed blob has 0 CR bytes; CI test-backend runs it on every deploy | closed |
| T-146-03 | Denial of service | backend/Dockerfile build stage on busybox | low | mitigate | Build stage `FROM eclipse-temurin:21-jdk-alpine` runs `./mvnw --version` first, with the unzip comment; pin kept; image built locally and on the runner (security-scan log shows `Apache Maven 3.9.16`) | closed |
| T-146-04 | Repudiation | scripts/security-scan.sh section 5 | medium | mitigate | Lines 147–151: missing/non-executable `backend/mvnw` and a failed `dependency:resolve` both call `could_not_run` (exit 2); CI security-scan read `SECURITY SCAN: PASSED` on the run of record | closed |
| T-146-05 | Tampering | live docs and CLAUDE.md citations | low | mitigate | Live-path `mvn` sweep empty (re-run 2026-12-13, see 146-VALIDATION.md note); doc-links.test.sh green in a clean worktree and in CI test-scripts | closed |
| T-146-06 | Repudiation | the dispatch evidence | medium | mitigate | 146-03-SUMMARY.md records `pushed_sha: ecd1c794…`; the run was selected by headSha match, and the remote ci-cloudrun.yml at that sha carries `./mvnw --batch-mode verify` | closed |
| T-146-07 | Information disclosure | job logs, SUMMARY | medium | mitigate | Logs live only under `local/146/`, which `git check-ignore` confirms is ignored; no tracked file under `local/`; the SUMMARY quotes only Maven, banner and conclusion lines | closed |
| T-146-08 | Tampering | production deploy triggered by the dispatch | low | accept | See AR-146-01 | closed |
| T-146-SC | Tampering | npm/pip/cargo installs | high | mitigate | Plans 01 and 02 held "no package-manager install". Plan 03 departed from its own statement: fix commit `4e881598` bumped `cross-spawn` 7.0.6 → 7.1.2 in `frontend/package-lock.json` (a 3-line, hand-edited entry) to clear CVE-2026-137199/137197, which the scan gate surfaced. The threat itself is still mitigated: the entry carries the registry `resolved` URL and an sha512 `integrity` that `npm ci` checks against the downloaded tarball, so a wrong hash fails CI loudly. CI test-frontend (`npm ci`) and security-scan were green on the run of record | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-146-01 | T-146-08 | Deploy needs all four gate jobs green and re-ships the same app built by the pinned wrapper; a bad revision is undone by a revert commit plus a fresh push and dispatch (146-03-PLAN.md threat model) | plan-time disposition, 146-03 | 2026-12-13 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-13 | 9 | 9 | 0 | /gsd-secure-phase (orchestrator, L1 short-circuit) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-13
