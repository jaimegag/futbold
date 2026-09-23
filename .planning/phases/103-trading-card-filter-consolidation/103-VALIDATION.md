---
phase: "103"
slug: "trading-card-filter-consolidation"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-23"
---

# Phase 103 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Reconstructed after execution
> from `103-01-PLAN.md` / `103-01-SUMMARY.md` (State B). No gaps were found, so no tests were generated.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + React Testing Library |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npx vitest run --no-file-parallelism src/lib/statsFilterOptions.test.ts src/features/cards/CardsPage.test.tsx src/features/stats/StatsPage.test.tsx src/features/player-detail/PlayerTradingCard.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npx vitest run --no-file-parallelism && npm run build` |
| **Estimated runtime** | ~5 s quick · ~40 s full suite |

`--no-file-parallelism` is used because the default-parallel `vitest run` is flaky on this machine.
CI runs `npm run test`.

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 40 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 103-01-01 | 01 | 1 | CARD-24 | T-103-01, T-103-02 | Switching to a cached player shows that player's own filter defaults, never the previous player's. Token and manager query routing is unchanged | unit (RTL, red-checked) | `npx vitest run src/features/player-detail/PlayerTradingCard.test.tsx` — `PlayerTradingCard cached player switch (WR-02, CARD-24)` + D-07 case at `:892` + `AUTH-06` routing | ✅ | ✅ green |
| 103-01-01 | 01 | 1 | CARD-23 | — | N/A | unit + structural | Card option order/default tests (`PlayerTradingCard.test.tsx:596,608,629`). `useRef(false)` absence check (plan Task 1 `<verify>`) | ✅ | ✅ green |
| 103-01-02 | 01 | 1 | CARD-23 | T-103-03 | A By Season choice on `/stats` is not replaced by the empty-list fallback | unit + structural | `npx vitest run src/features/stats/StatsPage.test.tsx src/features/cards/CardsPage.test.tsx` (tab order, default, preselection, All-Time fallback, D-04 empty-list case). The no-`useRef`/`useEffect`/`defaultTournamentSelection` check on CardsPage+StatsPage (plan Task 2 `<verify>`) | ✅ | ✅ green |
| 103-01-03 | 01 | 1 | CARD-23, CARD-24 | T-103-03 | See T-103-03 | unit (renderHook) | `npx vitest run src/lib/statsFilterOptions.test.ts` — cases (1)–(10): seeding, Clear persistence, fallback timing, CR-01, `enabled:false`, resetKey reset (D-07), IN-01 enabled-gated reset, unchanged-resetKey stability | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Evidence, 2026-09-23 at HEAD `c930111`: the quick run command gave 4 files / 55 tests passed. Both
structural greps are clean. `STATS_FILTER_OPTIONS` is consumed by `CardsPage.tsx`, `StatsPage.tsx`
and `PlayerTradingCard.tsx`. The only remaining `stats/StatsPage` import is the route in `App.tsx`.
The same day's re-verification ran the full suite (`103-VERIFICATION.md`): 44 files / 510 tests,
lint and build clean.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Filter order, default selection and `/stats` active-tab styling unchanged from shipped v5.2 (SC-2) | CARD-23 | jsdom has no layout or style engine, so rendered visual equivalence can't be observed in vitest. Order and default *are* automated (above). Only the styling and visual no-regression check is manual | `103-UAT.md` test 1, **passed 2026-09-23** (commit `29a20946`) on `/cards`, `/stats`, `/players/ID` at 1280px |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 40s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-09-23

---

## Validation Audit 2026-09-23

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
