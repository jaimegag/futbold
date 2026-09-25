---
phase: "105"
slug: "top-performers-podium-cleanup"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-24"
---

# Phase 105 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Reconstructed after
> execution (State B) from `105-01-PLAN.md` `<verify>` blocks and `105-01-SUMMARY.md`.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + @testing-library/react |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~3 s quick · ~10 s full suite (plus ~2 s build) |

---

## Sampling Rate

- **After every task commit:** Run the quick command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 105-01-01 | 01 | 1 | STAT-20 | T-105-01 | Each podium toggle's accessible name names its card, rank value and hidden count; visible text and `aria-expanded` unchanged | unit | `npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx` | ✅ | ✅ green |
| 105-01-02 | 01 | 1 | STAT-21 | T-105-02 | `PerformerRank`/`rankPlayers` carry no `place`; 1st/2nd/3rd render unchanged; no production reader (type-check) | unit + build | `npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx && npm --prefix frontend run build` | ✅ | ✅ green |
| 105-01-02 | 01 | 1 | TEST-23 | — | N/A | unit + grep | `! grep -n 'case-insensitive' frontend/src/features/stats/TopPerformersTable.test.tsx` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Evidence (2026-09-24, HEAD after `c66d71c2` review fixes): `TopPerformersTable.test.tsx` 26/26;
full suite 44 files / 524 tests; lint clean; build green. STAT-20 label assertions red-checked twice
(executor pre-implementation, verifier re-run on HEAD): removing only `aria-label={toggleLabel}`
yields 7 failed / 19 passed.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

All phase behaviors have automated verification. (Optional, non-blocking: DevTools Accessibility
pane spot-check at http://localhost:5173/stats → Top Performers → Top Scorers card, desktop
≥1024px — confirmed by the user in `105-UAT.md` test 4.)

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-09-24

## Validation Audit 2026-09-24

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
