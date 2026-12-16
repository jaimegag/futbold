---
phase: "149"
slug: "toggle-tap-area"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-16"
---

# Phase 149 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

Reconstructed after execution (State B) from `149-01-PLAN.md`, `149-01-SUMMARY.md`, `149-BROWSER-CHECK.md`
and `149-VERIFICATION.md`. One requirement (A11Y-02), one plan, two tasks. No gaps found, so no test was
generated: the gsd-nyquist-auditor was not spawned.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.1 (jsdom) + Testing Library |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx src/features/tournament/TournamentDetailPage.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~3 seconds (quick); full gate a few minutes |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** ~3 seconds (quick)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 149-01-01 | 01 | 1 | A11Y-02 | T-149-04 | The toggle's accessible name stays its visible text and its description stays outside the button (G-143-2) | unit | quick run command (the `A11Y-02 / R-143-01` it.each over the `stats` and `section` variants pins the exact class list `col-start-3 justify-self-start py-1 -my-1 text-xs text-muted-foreground hover:text-foreground` collapsed and expanded, plus exact name and description); full suite command for D-08 | ✅ | ✅ green (67/67 on 2026-12-16; red against the unfixed source in commit `07051c94`) |
| 149-01-02 | 01 | 1 | A11Y-02 | T-149-01..03 | Browser check runs only against `futbold_demo`; :8080 restored | manual (checkpoint) | Record and teardown checks: Task 2 `<verify>` blocks (RECORD-OK, RESTORE-FUTBOLD); see Manual-Only for the measurement | ✅ | ✅ done (8/8 rows, Verdict: PASS) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| The toggle measures ≥ 24px tall, hit-tests 1px inside its top and bottom edges, and shifts no layout (card height and text offset Δ < 0.5px), at 390 and 360 on /stats and /tournaments/2, collapsed and expanded | A11Y-02 (SC1, SC2, D-01) | jsdom has no layout engine, so no vitest test can observe a box height or hit test (CLAUDE.md § UI Components); the class-list test above is the automated proxy | 149-01-PLAN Task 2 against a seeded `futbold_demo`; recorded in `149-BROWSER-CHECK.md` (all rows h 24, Verdict: PASS) |
| Real-touch tap just above and below the text expands the rank, nothing else moves | A11Y-02 | A human judgment on synthetic data | `149-UAT.md` test 5 (optional) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags (`vitest run`)
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-16

## Validation Audit

| Field | Value |
|-------|-------|
| Date | 2026-12-16 |
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
