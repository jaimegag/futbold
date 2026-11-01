---
phase: "132"
slug: "pre-deploy-scan-gate-close-step"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-29"
---

# Phase 132 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash guard suites already in `scripts/__tests__/` + the real CI job (no new suite, calibration rule 5) |
| **Config file** | none |
| **Quick run command** | `bash scripts/__tests__/failsafe-binding.test.sh && bash scripts/__tests__/ci-wiring.test.sh` |
| **Full suite command** | `(rc=0; for t in scripts/__tests__/*.test.sh; do bash "$t" \|\| rc=1; done; exit $rc)` |
| **Estimated runtime** | ~120 seconds (suites); the scan script itself ~3–5 min cold |

---

## Sampling Rate

- **After every task commit:** Run the quick run command after any workflow or corpus edit
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite green, `doc-links.test.sh` green in a throwaway worktree, red-check evidence and green dispatch recorded
- **Max feedback latency:** 120 seconds (suites)

---

## Per-Task Verification Map

Filled in by the planner/executor per task. Baseline on the current tree (from RESEARCH): failsafe-binding 31/0, ci-wiring 41/0, archive-policy 11/0, doc-links 6/0.

| Req / criterion | Behavior | Test Type | Automated Command | File Exists | Status |
|-----------------|----------|-----------|-------------------|-------------|--------|
| SEC-02 / SC1 | Scan job in both workflows; `deploy.needs` closed over all jobs | static | `yq '.jobs.deploy.needs' .github/workflows/ci-cloudrun.yml .github/workflows/ci-railway.yml` + quick run command | ✅ | ✅ green (both workflows `[test-backend, test-frontend, test-scripts, security-scan]`; 31/0, 41/0 on 2026-10-29) |
| SEC-02 / SC2 | Threshold bites once: FOUND/exit 1 on stripped ignore file, PASSED/exit 0 on real tree, COULD NOT RUN/exit 2 on bogus DB repo | one-time manual | red-check commands in 132-RESEARCH.md; evidence into SUMMARY | ✅ (`scripts/security-scan.sh`) | ✅ green, manual one-time (`local/132/132-01-redcheck-{found,green,cnr}.log`: FOUND exit=1, PASSED exit=0, COULD NOT RUN exit=2) |
| SEC-02 / SC3 | Real runner: `security-scan` and `deploy` success, headSha = pushed commit | manual-with-evidence | `gh run view <id> --json headSha,jobs` | n/a | ✅ green, manual-with-evidence (runs 40947481551 and 40950956351, headSha = pushed sha, all five jobs success; 132-03-SUMMARY) |
| SEC-02 / SC3 | Guards still pass | automated | failsafe-binding 31/0, ci-wiring 41/0 | ✅ | ✅ green (re-run 2026-10-29: 31/0, 41/0) |
| SEC-03 / SC4 | Close step + posture rule exist; archive-policy and doc-links green | automated + grep | `grep -n 'security-scan.sh' CLAUDE.md`; `grep -n 'Security posture' .planning/MILESTONES.md`; `bash scripts/__tests__/archive-policy.test.sh`; clean-worktree doc-links | ✅ | ✅ green (re-run 2026-10-29: CLAUDE.md 2 hits, MILESTONES.md 1 hit, archive-policy 11/0, doc-links 6/0 in a clean worktree of HEAD) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. Do NOT add `scripts/__tests__/security-scan.test.sh` (ci-wiring's on-disk enumeration would require wiring it everywhere for a script the CI job already exercises).

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Threshold red-check | SEC-02 | One-time proof by roadmap design, not a committed guard | Scratch worktree, delete webmvc entries from `.trivyignore.yaml`, run `bash scripts/security-scan.sh`, expect FOUND + exit 1; real tree PASSED + exit 0 |
| Real-runner dispatch | SEC-02 | Needs push + GitHub runner | `git push origin main`, `gh workflow run "Cloud Run CI/CD" --ref main`, `gh run watch` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 120s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-10-29. The two manual-only rows are one-time proofs by roadmap design, with evidence recorded; no committed guard was added (calibration rule 5).

## Validation Audit 2026-10-30

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
