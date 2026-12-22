---
phase: "151"
slug: "skip-flag-ci-check"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-21"
---

# Phase 151 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Rebuilt after execution from the two plans' `<automated>` verify blocks (State B). Every command was re-run against HEAD `9ffc0ed8` on 2026-12-21.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash test suites under `scripts/__tests__/` (shared `_helpers.sh`, README self-count), mikefarah `yq` for workflow reads, `gh` for CI-run evidence |
| **Config file** | none: suites are listed in the `test-scripts` job of both workflows |
| **Quick run command** | `bash scripts/__tests__/ci-check-maven-config.test.sh` |
| **Full suite command** | every `run: bash scripts/__tests__/*.test.sh` line in `.github/workflows/ci-cloudrun.yml`, 14 suites (plan 151-02 Task 1's command) |
| **Estimated runtime** | ~1 s quick; ~215 s full (db-migration.integration dominates, Docker required) |

---

## Sampling Rate

- **After every task commit:** Run `bash scripts/__tests__/ci-check-maven-config.test.sh`
- **After every plan wave:** Run the 14-suite full command in a clean worktree
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 1 second (quick), ~215 seconds (full)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 151-01-01 | 01 | 1 | TEST-31 | T-151-01 | a `-DskipTests` maven.config exits 1, naming the file and flag; the committed tree prints PASSED | integration (mktemp fixture) | `bash scripts/__tests__/ci-check-maven-config.test.sh` + plan TRACER_OK command | ✅ | ✅ green (24/0; TRACER_OK) |
| 151-01-01 | 01 | 1 | TEST-31 | T-151-01 | check is test-backend step 1 in both workflows, after checkout, before JDK, with no `if:`/`continue-on-error` | structural (yq) | plan STEP_ORDER_OK command | ✅ | ✅ green |
| 151-01-01 | 01 | 1 | TEST-31 | — | existing guards still hold over the edited workflows | regression | `bash scripts/__tests__/failsafe-binding.test.sh && bash scripts/__tests__/ci-wiring.test.sh` | ✅ | ✅ green |
| 151-01-02 | 01 | 1 | TEST-31 | T-151-02, T-151-03 | every D-04/D-05/D-07 case, plus fail-closed exit 2 paths, NUL byte (case 8) and `/` argument (case 9) | integration | `bash scripts/__tests__/ci-check-maven-config.test.sh` | ✅ | ✅ green (24/0) |
| 151-01-02 | 01 | 1 | TEST-31 | T-151-02 | the suite bites: against an always-exit-0 stub subject it goes red | red-check | plan RED_CHECK_BITES command | ✅ | ✅ green (stub run fails, as required) |
| 151-01-03 | 01 | 1 | TEST-31 | — | CLAUDE.md cannot-cover item 4 retired; IN-03 reads closed; historical records untouched | docs | plan DOCS_OK command | ✅ | ✅ green (see note 1) |
| 151-01-03 | 01 | 1 | — | — | every live doc citation resolves in a clean checkout | docs | `doc-links.test.sh` in a throwaway worktree | ✅ | ✅ green |
| 151-01-03 | 01 | 1 | — | — | archive-policy table intact | docs | `bash scripts/__tests__/archive-policy.test.sh` | ✅ | ✅ green |
| 151-02-01 | 02 | 2 | TEST-31 | — | the local mirror of CI (14 suites + red/green fixture) passes on a clean checkout | integration | plan 151-02 Task 1 command | ✅ | ✅ green (see note 2) |
| 151-02-02 | 02 | 2 | TEST-31 | T-151-05, T-151-06 | pushed sha is a fast-forward on origin/main and the dispatched run is on that sha | CI evidence | plan 151-02 Task 2 command | ✅ | ✅ green at push time (see note 3) |
| 151-02-03 | 02 | 2 | TEST-31 | T-151-06 | run 50675918368 green; test-backend prints PASSED then BUILD SUCCESS; test-scripts runs the new suite; no Railway run | CI evidence | plan RUN_OK / TEST_BACKEND_OK / TEST_SCRIPTS_OK commands | ✅ | ✅ green |
| 151-02-03 | 02 | 2 | TEST-31 | — | PROJECT.md Active line removed, Validated line added | docs | plan PROJECT_OK command | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Notes on the 2026-12-21 re-run:**

1. DOCS_OK's `grep -c 'ci-check-maven-config' CLAUDE.md -ge 2` prints 1. That is a known defect in the plan's own check, recorded as deviation 2 in 151-01-SUMMARY: `grep -c` counts lines, and both names sit on CLAUDE.md's one TEST-31 line. `grep -o … | wc -l` prints 2, and every other DOCS_OK term passes.
2. In the first full run, `db-migration.integration.test.sh` failed on a Docker daemon `500 Internal Server Error` from `networks/create`, which is an infrastructure fault. Run alone straight after, it passed 72/0 and matched its README count. This phase does not touch that suite or the scripts it tests. The other 13 suites passed.
3. Task 2's `git diff --name-only <pushed_sha> HEAD -- scripts …` must be empty only at push time. It now lists the review-fix commit `bab25d2a` (the script, its suite, the README and three helper one-liners), which is expected. The re-run's other half still holds: the pushed sha is on origin/main, and the pushed workflow carries the check step.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements: `_helpers.sh`, the README self-count and the `test-scripts` wiring were all in place before this phase.

---

## Manual-Only Verifications

All phase behaviors have automated verification. The two open items in 151-UAT.md (accepting the missing `shell: bash` on the new step, and confirming the seven judgment-tier prohibitions) are sign-off decisions, not behavior checks.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 215s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-21

## Validation Audit 2026-12-21

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
