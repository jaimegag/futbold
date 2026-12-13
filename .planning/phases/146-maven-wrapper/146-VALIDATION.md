---
phase: "146"
slug: "maven-wrapper"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-13"
---

# Phase 146 — Validation Strategy

> Reconstructed after execution (validate-phase State B) from 146-01/02/03 PLAN and SUMMARY files.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 via Maven Surefire/Failsafe (`backend/mvnw`), bash suites under `scripts/__tests__/`, GitHub Actions `Cloud Run CI/CD` |
| **Config file** | `backend/pom.xml`, `backend/.mvn/wrapper/maven-wrapper.properties`, `.github/workflows/ci-cloudrun.yml` |
| **Quick run command** | `(cd backend && ./mvnw -B test)` and `bash scripts/__tests__/failsafe-binding.test.sh` |
| **Full suite command** | `Cloud Run CI/CD` dispatch (test-backend `./mvnw --batch-mode verify`, test-scripts, security-scan image build) |
| **Estimated runtime** | ~60 s local quick; ~10 min CI |

---

## Sampling Rate

- **After every task commit:** quick run command
- **After every plan wave:** the 13 `scripts/__tests__` suites in a throwaway worktree (146-03 Task 1)
- **Before `/gsd-verify-work`:** CI green on the pushed sha (run of record on `ecd1c794`)
- **Max feedback latency:** ~10 min (CI)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 146-01-01 | 01 | 1 | BLD-01 | D-03 | Wrong distribution sha256 stops the wrapper (`Failed to validate Maven distribution SHA-256`) | smoke | `(cd backend && ./mvnw -v)`; wrong-digest copy; `./mvnw -B test`; fresh-worktree `./mvnw -v` | ✅ | ✅ green |
| 146-01-02 | 01 | 1 | BLD-02 | — | N/A | script | `bash scripts/__tests__/failsafe-binding.test.sh` (pins `./mvnw --batch-mode verify` in both workflows; runs in test-scripts on every deploy) | ✅ | ✅ green |
| 146-01-03 | 01 | 1 | BLD-03 | — | N/A | integration | `docker build backend` + `/app/app.jar` non-empty; re-run on every deploy by security-scan and deploy image builds | ✅ | ✅ green |
| 146-02-01 | 02 | 2 | DOC-36 | — | N/A | smoke | `(cd backend && ./mvnw -B test)`; `bash -n scripts/seed-demo.sh` | ✅ | ✅ green |
| 146-02-02 | 02 | 2 | DOC-36 | D-06 | Scan warm-up failure still reports COULD NOT RUN | smoke | `backend/mvnw -B -q -f backend/pom.xml dependency:resolve`; `bash -n scripts/security-scan.sh` | ✅ | ✅ green |
| 146-02-03 | 02 | 2 | DOC-36 | — | N/A | script | live-path `mvn` sweep (see note); `doc-links.test.sh` in a clean worktree (also in test-scripts) | ✅ | ✅ green |
| 146-03-01 | 03 | 3 | BLD-02, BLD-03 | — | N/A | script | 13 `scripts/__tests__` suites in a throwaway worktree, Docker up | ✅ | ✅ green |
| 146-03-02 | 03 | 3 | BLD-02 | — | N/A | ci | `pushed_sha` check + remote workflow reads `./mvnw --batch-mode verify` | ✅ | ✅ green |
| 146-03-03 | 03 | 3 | BLD-02, BLD-03 | — | N/A | ci | `gh run view` conclusions all success; security-scan log shows `Apache Maven 3.9.16` and `SECURITY SCAN: PASSED`; test-backend log shows Failsafe + BUILD SUCCESS | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Sweep-command note (146-02-03).** The plan's one-shot command `git grep -w mvn ...` now matches three
`backend/.mvn` directory mentions added after the plan by the code-review fixes (CLAUDE.md, README.md,
backend/Dockerfile, scripts/security-scan.sh): `-w` treats `.` as a word boundary. None is a `mvn`
command. Re-run on 2026-12-13 with the directory form excluded
(`git grep -I -E '(^|[^./[:alnum:]_-])mvn([^[:alnum:]_w]|$)'` over the same paths and exclusions):
no match. This is a plan verify command, not a shipped test, so nothing in the repo changes.

Re-checked on HEAD 2026-12-13: `./mvnw -v` prints `Apache Maven 3.9.16`; `failsafe-binding.test.sh`
31 passed, 0 failed. The only code-path changes since the CI run of record (`ecd1c794`) are the
146 code-review fixes (CLAUDE.md, README.md, backend/Dockerfile +1 line, failsafe-binding.test.sh -3 lines).

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

All phase behaviors have automated verification. The nine judgment-tier prohibitions were resolved
by human review in 146-UAT.md (test 1, pass).

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 600s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-13
