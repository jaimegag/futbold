---
phase: "133"
slug: "carried-forward-residuals-sweep"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-30"
---

# Phase 133 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4 for the one frontend test file touched, plus the bash suites already in `scripts/__tests__/` (no new suite, calibration rule 5) |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npx vitest run src/features/roster/GetLinkDialog.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build`, plus clean-worktree `bash scripts/__tests__/doc-links.test.sh` and the `scripts/__tests__/*.test.sh` loop |
| **Estimated runtime** | ~5 seconds (quick); a few minutes (full) |

---

## Sampling Rate

- **After every task commit:** Run the quick run command after any `frontend/` edit; run `bash scripts/__tests__/doc-links.test.sh` after any CLAUDE.md or STATE.md edit
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Frontend gate green, `doc-links.test.sh` green in a throwaway worktree of the committed HEAD, the `scripts/__tests__/*.test.sh` loop green
- **Max feedback latency:** ~5 seconds (quick)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 133-01-01 | 01 | 1 | DEBT-01 | T-133-03 | N/A (test-only fix, red-checked in a throwaway worktree) | unit + red-check | `T1-FILE-OK` verify, 133-01 Task 1 | ✅ | ✅ green (2026-10-30) |
| 133-01-02 | 01 | 1 | DEBT-01 | — | N/A | frontend gate | `GATE-OK` verify, 133-01 Task 2 (lint, 53 files / 675 tests, build) | ✅ | ✅ green (2026-10-30) |
| 133-01-03 | 01 | 1 | DEBT-01 | T-133-01, T-133-02 | Fetch stub rejects every token POST; record carries no token or player name | manual-with-evidence | `BROWSER-360-OK` verify, 133-01 Task 3 | ✅ (`133-BROWSER-CHECK.md`) | ✅ green (2026-10-30) |
| 133-02-01 | 02 | 1 | DEBT-01 | T-133-04, T-133-06 | Probe worktree removed in the same command | probe + grep | `T1-PROBE-OK` verify, 133-02 Task 1 | ✅ | ✅ green (2026-10-30) |
| 133-02-02 | 02 | 1 | DEBT-01 | T-133-05 | No dead citation in CLAUDE.md | grep + clean-worktree doc-links | `T2-NOTE-OK` and `DOCS-AND-SUITES-OK` verify, 133-02 Task 2 | ✅ | ✅ green (2026-10-30) |
| 133-03-01 | 03 | 2 | DEBT-01 | T-133-07, T-133-08 | SEED-001 closed against the written NO-GO, seed file unchanged | grep + diff | `T1-SEED-OK` verify, 133-03 Task 1 | ✅ | ✅ green (2026-10-30) |
| 133-03-02 | 03 | 2 | DEBT-01 | T-133-07 | Every strike carries a re-checked reason | grep + file checks | `T2-SWEEP-OK` verify, 133-03 Task 2 | ✅ | ✅ green (2026-10-30) |
| 133-03-03 | 03 | 2 | DEBT-01 | T-133-08, T-133-09 | List empty, history byte-identical, no dead citation | diff + clean-worktree doc-links | `T3-EMPTY-OK` and `DOCS-AND-SUITES-OK` verify, 133-03 Task 3 | ✅ | ✅ green (2026-10-30) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Get Link dialog ends inside its content box at 360px, in both the confirm-regenerate and the no-token Generate views | DEBT-01 | jsdom has no layout engine, so no vitest test can observe overflow | 133-01 Task 3; the measurements are recorded in `133-BROWSER-CHECK.md` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s (quick)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-10-30 (/gsd-validate-phase 133). 133-03-03 was green at execution (`T3-EMPTY-OK`, `DOCS-AND-SUITES-OK` in 133-03-SUMMARY) and its row was never updated. Re-checked 2026-10-30: `GetLinkDialog.test.tsx` 32/32 passed, and clean-worktree doc-links `=== DOC-LINKS PASSED ===`.

## Validation Audit 2026-10-31

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
