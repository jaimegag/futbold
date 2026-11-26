---
phase: "143"
slug: "frontend-residuals"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-26"
---

# Phase 143 — Validation Strategy

> Per-phase validation contract, reconstructed by `/gsd-validate-phase 143` from the PLAN and SUMMARY
> artifacts after execution (State B).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + React Testing Library |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npx vitest run src/features/stats src/features/tournament/TournamentDetailPage.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~3 seconds quick, ~60 seconds full |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 143-01-01 | 01 | 1 | STAT-28 | — | N/A | unit (RTL) | `cd frontend && npx vitest run src/features/stats/StatsPage.test.tsx src/features/stats/AggregateStatsTable.test.tsx` | ✅ | ✅ green |
| 143-01-02 | 01 | 1 | STAT-28 | — | N/A | unit (RTL) | `cd frontend && npx vitest run src/features/stats/StatsPage.test.tsx` | ✅ | ✅ green |
| 143-01-03 | 01 | 1 | STAT-28 | — | N/A | browser record + mechanical verify | `grep -cE '^\| (1024\|390\|360) \| [a-z0-9-]+ \| ' .planning/phases/143-frontend-residuals/143-BROWSER-CHECK.md` (16) and the plan's RECORD-OK / TEARDOWN-OK commands | ✅ | ✅ green |
| 143-02-01 | 02 | 1 | STAT-29 | — | N/A | unit (RTL) | `cd frontend && npx vitest run src/features/stats/TopPerformersTable.test.tsx` | ✅ | ✅ green |
| 143-02-02 | 02 | 1 | STAT-29 | — | N/A | unit (RTL) | `cd frontend && npx vitest run src/features/tournament/TournamentDetailPage.test.tsx` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Requirement → test cross-reference:

- **STAT-28:** `StatsPage.test.tsx` describe "StatsPage remembers the chosen sort across an emptied
  selection (STAT-28)". It holds the By Tournament and By Season clear-and-reselect tests and the D-02
  column-gone reset test. Each was red-checked against the pre-fix source (see 143-01-SUMMARY.md).
  `AggregateStatsTable.test.tsx` exercises the now-controlled table through `ControlledStatsTable`.
- **STAT-29:** `TopPerformersTable.test.tsx`, "STAT-29: the collapsed toggle's accessible name starts
  with its visible text", once for each variant, plus the 14 collapsed-name expectations moved to the
  plus form. `TournamentDetailPage.test.tsx` holds "STAT-29: on /tournaments/:id both '+N more'
  toggles are named from their visible text and still expand and collapse (D-07)". Both were
  red-checked (see 143-02-SUMMARY.md).

Run at validation (2026-11-26): the quick command passed 7 files and 130 tests. The full gate passed
lint 0, 53 files and 726 tests, and build 0.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Layout after clear-and-reselect: the control row fits on one line at 390 and 360, there is no horizontal page scroll, and card order matches table order | STAT-28 | jsdom has no layout engine (CLAUDE.md "UI Components") | 143-01-PLAN.md Task 3. Done 2026-11-26, recorded in 143-BROWSER-CHECK.md: 16 of 16 rows pass |

The behavior STAT-28 names, sort memory, is automated. Only its layout facts need a real browser.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags (`vitest run` is one-shot)
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-26
