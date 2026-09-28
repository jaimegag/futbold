---
phase: "110"
slug: "player-page-responsive-layout"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-28"
---

# Phase 110 — Validation Strategy

> Per-phase validation contract, reconstructed after execution (State B) from 110-01/02/03 PLAN + SUMMARY
> and 110-VERIFICATION.md. No gaps found, so no new tests were generated.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + React Testing Library |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npx vitest run src/features/player-detail/PlayerDetailPage.test.tsx src/features/player-detail/PlayerPitchView.test.tsx src/features/stats/PositionBreakdownTable.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~3 seconds (quick), ~60 seconds (full) |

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
| 110-01-01 | 01 | 1 | VIEW-16 | T-110-01 | N/A (filter row stacks below md for Tournament, Season and All Time: F1) | unit (page) | `npm --prefix frontend run test -- src/features/player-detail/PlayerDetailPage.test.tsx` | ✅ | ✅ green |
| 110-01-02 | 01 | 1 | VIEW-16 | T-110-02 | Shared `MultiSelectDropdown` untouched (Branch A; `git diff --quiet 6e676b90 -- frontend/src/components/ui/multi-select-dropdown.tsx`) | other (diff) + full gate | `cd frontend && npm run lint && npm run test && npm run build` | ✅ | ✅ green |
| 110-02-01 | 02 | 2 | VIEW-17 | — | N/A (player-page pitch takes the cqw sizing at a desktop viewport: C10) | unit (component) | `npm --prefix frontend run test -- src/features/player-detail/PlayerPitchView.test.tsx` | ✅ | ✅ green |
| 110-02-02 | 02 | 2 | VIEW-17 | T-110-03 | N/A (identical output on both sides of the 640px query: C11; red-checked) | unit (component) | `npm --prefix frontend run test -- src/features/player-detail/PlayerPitchView.test.tsx` | ✅ | ✅ green |
| 110-03-01 | 03 | 1 | VIEW-18 | — | N/A (/stats takes cqw sizing at desktop: B-VIEW18; rewritten STAT-17 cqw test; 98-03 floor tests unchanged) | unit (component) | `npm --prefix frontend run test -- src/features/stats/PositionBreakdownTable.test.tsx` | ✅ | ✅ green |
| 110-03-02 | 03 | 1 | VIEW-17, VIEW-18 | — | N/A (player-page C1–C11 unchanged; full gate) | unit + full gate | `cd frontend && npm run lint && npm run test && npm run build` | ✅ | ✅ green |

110-02's B-SC4 ("/stats keeps the desktop px formula") was deliberately deleted by 110-03: VIEW-18 removed
that formula, and B-VIEW18 plus the rewritten STAT-17 test pin the replacement contract. Quick run at
validation time (2026-09-28): 3 files, 50 tests passed.

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Tournament/Season menus open fully inside the viewport at 360/390px in manager, session-viewer and token layouts | VIEW-16 | jsdom has no layout engine | 110-01 Task 1 blocking checkpoint — passed 2026-09-27 |
| `/cards`, `/stats`, `/matches` filter rows unchanged at 360px and desktop | VIEW-16 | Visual judgement | First UAT session test 1 (commit `29eb2c96`) — passed |
| Player-page pitch dot/pitch ratios identical at 390 and 640/1024/1440px | VIEW-17 | jsdom cannot resolve cqw | First UAT session test 2 (`29eb2c96`); re-checked after 110-03 in 110-UAT.md test 2 — passed 2026-09-28 |
| `/stats` pitch per-dot capture identical at 639/640/1024/1440px, labels legible, no overlaps | VIEW-18 | jsdom cannot resolve cqw | 110-UAT.md test 1 — passed 2026-09-28 |
| All Time tab lone Select alignment from md up (IN-03) | VIEW-16 | Visual judgement | 110-UAT.md test 3 — left-aligned accepted 2026-09-28 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-09-28

## Validation Audit 2026-09-28
| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
