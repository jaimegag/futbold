---
phase: 35-playertradingcard-bug-fixes
plan: 01
subsystem: ui
tags: [react, tanstack-query, vitest, testing-library, cache, query-key]

# Dependency graph
requires:
  - phase: 32-cards-grid
    provides: PlayerTradingCard controlled mode (controlledTab prop, isControlled pattern)
  - phase: 34-trading-card-ux
    provides: Phase 34 code review that identified BUG-03/04/05

provides:
  - TanStack Query cache isolation between manager and public token sessions (BUG-03)
  - Suppressed redundant secondary queries in controlled (grid) mode (BUG-04)
  - Visual dim feedback during background refetch on tab switch (BUG-05)
  - PlayerTradingCard.test.tsx with 6 behavior tests covering all three bugs

affects:
  - CardsPage (BUG-04 removes per-card stats-seasons/tournaments network calls)
  - PlayerViewPage (BUG-03 ensures token view never reuses manager cache)
  - PlayerDetailPage (BUG-05 dims stats section on tab switch)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "token ?? 'manager' discriminant in TanStack Query key array for session isolation"
    - "enabled: !isControlled pattern on secondary queries gated by controlled-mode flag"
    - "isFetching && !isLoading guard for background-refetch opacity dim (D-04 through D-06)"
    - "TDD: pre-seed cache with fixed key including discriminant for background-refetch tests"

key-files:
  created:
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  modified:
    - frontend/src/features/player-detail/PlayerTradingCard.tsx

key-decisions:
  - "D-01: token ?? 'manager' added to card-stats queryKey so manager and public token sessions have distinct cache entries"
  - "D-02: enabled: !isControlled added to both stats-seasons and tournaments queries — zero network calls per card in grid mode"
  - "D-04/D-05/D-06: isFetching destructured; opacity-50 applied to mt-auto wrapper only when isFetching && !isLoading — no spinner, no transition, photo/name stay full opacity"

patterns-established:
  - "Token discriminant in query key: always include session-differentiating props (token, userId) in TanStack Query keys when multiple session types share the same component"
  - "Controlled-mode query gating: pair enabled: !isControlled with the existing isControlled = controlledTab !== undefined flag to suppress queries unused in grid mode"
  - "Background-refetch dim: isFetching && !isLoading is the correct compound guard to dim stale-but-loaded data without affecting the initial blank-state"

requirements-completed: [BUG-03, BUG-04, BUG-05]

# Metrics
duration: 6min
completed: 2026-05-17
---

# Phase 35 Plan 01: PlayerTradingCard Bug Fixes Summary

**Token query-key discriminant, controlled-mode query gating, and background-refetch opacity dim applied to PlayerTradingCard via TDD (RED/GREEN) with 6 behavior tests**

## Performance

- **Duration:** 6 min
- **Started:** 2026-05-17T01:28:49Z
- **Completed:** 2026-05-17T01:34:43Z
- **Tasks:** 2 (TDD RED + GREEN)
- **Files modified:** 2

## Accomplishments

- BUG-03 (critical): `token ?? 'manager'` added as 4th element in card-stats queryKey — manager and public token sessions now resolve to distinct TanStack Query cache entries, preventing silent data bleed between sessions
- BUG-04: `enabled: !isControlled` added to both `stats-seasons` and `tournaments` useQuery calls — zero redundant network calls per card in `/cards` grid mode
- BUG-05: `isFetching` destructured from card-stats useQuery; `mt-auto` wrapper receives `opacity-50` class only when `isFetching && !isLoading` — stats section dims during tab-switch refetch while photo/name stay crisp

## Task Commits

Each task was committed atomically:

1. **Task 1: Scaffold PlayerTradingCard.test.tsx with failing behavior tests (TDD RED)** - `2bbae77` (test)
2. **Task 2: Apply BUG-03, BUG-04, BUG-05 fixes to PlayerTradingCard.tsx (TDD GREEN)** - `4f27502` (fix)

**Plan metadata:** (docs commit follows)

_Note: TDD tasks produced test → fix commit sequence_

## Files Created/Modified

- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — Three surgical edits: queryKey discriminant (line 78), enabled guard ×2 (lines 53, 59), isFetching destructure + opacity-50 className (lines 77, 241)
- `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` — New: 6 behavior tests across 3 describe blocks covering BUG-03 cache isolation, BUG-04 controlled-mode suppression (+ negative control), BUG-05 initial load and background-refetch dim

## Decisions Made

- Followed locked decisions D-01 through D-06 from CONTEXT.md exactly — no alternatives considered
- Test for BUG-05 background-refetch state uses `staleTime: 0` + pre-seeded cache data with the new key format (including `'manager'` discriminant) so TanStack Query serves cached data (isLoading=false) while immediately firing a background refetch (isFetching=true)
- Updated test cache key from `['player-detail', 'card-stats', 1, 'all-time', null, null]` to `['player-detail', 'card-stats', 1, 'manager', 'all-time', null, null]` in Task 2 to match the BUG-03 fix — this keeps the BUG-05 test correctly reflecting the fixed implementation without weakening coverage

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Corrected BUG-05 test cache key to include manager discriminant from BUG-03 fix**
- **Found during:** Task 2 (applying BUG-03 fix to PlayerTradingCard.tsx)
- **Issue:** The BUG-05 background-refetch test pre-seeded data at `['player-detail', 'card-stats', 1, 'all-time', null, null]` — the old key format without the `token ?? 'manager'` discriminant. After BUG-03 fix, the component uses `['player-detail', 'card-stats', 1, 'manager', 'all-time', null, null]`, so the pre-seeded data caused a cache miss → `isLoading=true` → no `opacity-50` → test would fail GREEN for the wrong reason.
- **Fix:** Updated both BUG-05 test setups to use the corrected key `['player-detail', 'card-stats', 1, 'manager', 'all-time', null, null]`. The tests were still RED in Task 1 (pre-seeded key with new format doesn't match old implementation key → cache miss → `isLoading=true` → no opacity-50 → correct RED). After fix: cache hit → `isLoading=false`, `isFetching=true` → `opacity-50` applied → GREEN.
- **Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.test.tsx`
- **Verification:** `npx vitest run` — all 6 new tests GREEN, all 31 suite tests pass
- **Committed in:** `4f27502` (Task 2 fix commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 — bug in test setup caught by applying BUG-03 fix)
**Impact on plan:** Necessary correction — test accurately reflects the fixed implementation's cache key format. No scope creep; no tests weakened or deleted.

## Issues Encountered

None — all three fixes applied as prescribed in PATTERNS.md and CONTEXT.md. The test cache key adjustment was the only issue and was resolved within Task 2.

## User Setup Required

None — no external service configuration required. The three fixes are purely frontend code changes.

## Next Phase Readiness

- All three PlayerTradingCard bugs resolved and test-verified (BUG-03, BUG-04, BUG-05)
- `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` provides a behavioral test baseline for future card changes
- Phase 36 (GCP Cloud Run deployment) can proceed without any PlayerTradingCard concerns

---
*Phase: 35-playertradingcard-bug-fixes*
*Completed: 2026-05-17*
