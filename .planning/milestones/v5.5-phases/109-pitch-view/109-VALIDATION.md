---
phase: "109"
slug: "pitch-view"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-27"
---

# Phase 109 — Validation Strategy

> Per-phase validation contract, reconstructed after execution (State B) from 109-01/02 PLAN + SUMMARY
> and 109-VERIFICATION.md. No gaps found, so no new tests were generated.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + React Testing Library |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npx vitest run src/features/player-detail src/features/player-view/StatsTab.test.tsx src/features/stats src/features/cards src/lib/statsFilterOptions.test.ts` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~5 seconds (quick), ~60 seconds (full) |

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
| 109-01-01 | 01 | 1 | VIEW-12, VIEW-13 | T-109-01 | Token viewer's filter uses only `/api/player/{token}/…` endpoints (P1, P3; M1 red-check) | unit (page) | `npm --prefix frontend run test -- src/features/player-detail/PlayerDetailPage.test.tsx` | ✅ | ✅ green |
| 109-01-02 | 01 | 1 | VIEW-12, VIEW-14 | — | N/A (%/% + min switch, no-minutes message, nothing-selected prompt, dimming: C1–C9) | unit (component) | `npm --prefix frontend run test -- src/features/player-detail/PlayerPitchView.test.tsx` | ✅ | ✅ green |
| 109-01-03 | 01 | 1 | VIEW-13 | T-109-02, T-109-03 | No request without session or token (P4, M2); no cross-player placeholder (P7, M3a) | unit (page) | `npm --prefix frontend run test -- src/features/player-detail/PlayerDetailPage.test.tsx` | ✅ | ✅ green |
| 109-02-01 | 02 | 2 | VIEW-15 | T-109-05 | Stats reads the same token-routed filtered state (S1, S2; ST1, ST2) | unit (page + component) | `npm --prefix frontend run test -- src/features/player-view/StatsTab.test.tsx src/features/player-detail/PlayerDetailPage.test.tsx` | ✅ | ✅ green |
| 109-02-02 | 02 | 2 | VIEW-15 | — | N/A (one selection survives Stats → Pitch → Card: S3, S4) | unit (page) | `npm --prefix frontend run test -- src/features/player-detail/PlayerDetailPage.test.tsx` | ✅ | ✅ green |

Unchanged-surface regression: `src/features/stats/PositionBreakdownTable.test.tsx` (unedited),
`StatsPage.test.tsx`, `CardsPage.test.tsx`, `PlayerTradingCard.test.tsx`; SC-2 empty-list fallback:
`src/lib/statsFilterOptions.test.ts`. Quick run at validation time: 12 files, 145 tests passed.

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Layout at 360px / 390px / desktop in token, manager and viewer layouts (no horizontal scroll, 357px column, legible dots) | VIEW-12, VIEW-13 | jsdom has no layout engine | 109-UAT.md tests 1–3 — passed 2026-09-27 |
| Pitch card visually matches the `/stats` per-player card | VIEW-12 | Visual judgement | 109-UAT.md test 4 — passed 2026-09-27 (absolute size differs by design: D-06 357px column) |
| `/stats` and `/cards` look and behave as before | VIEW-12 | Visual judgement | 109-UAT.md test 5 — passed 2026-09-27 |
| No real-player capture committed (T-109-04) | — | Judgment-tier prohibition | 109-UAT.md test 6 — passed 2026-09-27 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-09-27
