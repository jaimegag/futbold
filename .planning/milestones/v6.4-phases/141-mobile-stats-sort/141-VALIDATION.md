---
phase: "141"
slug: "mobile-stats-sort"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-24"
---

# Phase 141 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Reconstructed after
> execution (State B) from 141-01/141-02 PLAN and SUMMARY files.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + Testing Library |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `npm --prefix frontend run test -- src/features/stats/AggregateStatsTable.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~2 seconds (quick); full gate a few minutes |

---

## Sampling Rate

- **After every task commit:** Run the quick command
- **After every plan wave:** Run the full suite command (the CLAUDE.md frontend gate)
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** ~2 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 141-01-01 | 01 | 1 | STAT-25, STAT-27 | T-141-01, T-141-02 | Select lists exactly the visible desktop columns; one shared SortingState; no empty sort (D-01); single column; options set only on this table | unit | quick command (tests at lines 189–262) + `git grep` gate for `enableSortingRemoval`/`enableMultiSort` | ✅ | ✅ green |
| 141-01-02 | 01 | 1 | STAT-26 | T-141-01, T-141-02 | Direction button flips order, icon, label, sr-only status and desktop `aria-sort`; ties keep input order; roster table unchanged | unit | quick command (lines 285, 315, 328) + `npm --prefix frontend run test -- src/features/roster/PlayerTable.test.tsx` | ✅ | ✅ green |
| 141-01-03 | 01 | 1 | STAT-25, STAT-27 | T-141-01, T-141-03 | D-04 tile swap, D-05 same-render reset on tab change, D-06 nulls-last with numeric compare; fabricated fixture names only | unit | quick command (lines 354–447) | ✅ | ✅ green |
| 141-02-01 | 02 | 2 | STAT-25, STAT-26, STAT-27 | T-141-04, T-141-05 | Backend bound to `futbold_demo`, seed script unchanged | browser-check setup | `DATA_OK` / `FILES_OK` / `SEED_UNCHANGED` / `DATASOURCE_OK` (141-02-PLAN Task 1) | n/a (ephemeral) | ✅ green (run 2026-11) |
| 141-02-02 | 02 | 2 | STAT-25, STAT-26, STAT-27 | T-141-04, T-141-06 | Layout at 390/360px and crossing `md` both ways; teardown drops `futbold_demo` | manual (browser) | `RECORD-OK` / `TEARDOWN-OK` (141-02-PLAN Task 2) | ✅ `141-BROWSER-CHECK.md` | ✅ green (Verdict: PASS) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Re-run 2026-11-24: `AggregateStatsTable.test.tsx` 26 passed / 0 failed.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| The control fits at 390px and 360px and one sort survives crossing `md` (resize) | STAT-25, STAT-27 | jsdom has no layout engine, so fit and breakpoint crossing cannot be observed in vitest | Done in 141-02 Task 2; record in `141-BROWSER-CHECK.md` (Verdict: PASS) |
| Touch input and a real device orientation change keep one sort | STAT-26, STAT-27 | Needs a real phone; pending as UAT test 3 in `141-UAT.md` | Run under `/gsd-verify-work 141` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags (`vitest run`)
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-24

## Validation Audit

| Gaps found | Resolved | Escalated |
|------------|----------|-----------|
| 0 | 0 | 0 |
