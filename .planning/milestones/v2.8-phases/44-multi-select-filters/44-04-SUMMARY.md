---
phase: 44-multi-select-filters
plan: 04
subsystem: ui
tags: [react, tanstack-query, spring-boot, jpa, multi-select, player-view, trading-card]

# Dependency graph
requires:
  - phase: 44-01
    provides: Backend list-param IN-clause queries for /api/stats and /api/players/{id}/stats endpoints
  - phase: 44-02
    provides: MultiSelectDropdown component and array API client types
  - phase: 44-03
    provides: StatsPage and CardsPage multi-select wiring; array controlled props pattern on CardsPage

provides:
  - PlayerTradingCard accepts controlledTournamentIds/controlledSeasons arrays (undefined = self-managed)
  - Self-managed card row uses MultiSelectDropdown for tournament/season selection
  - card-stats query key is array-aware (sorted spread) with token discriminant preserved
  - Empty selection dashes out goals/assists/appearances without layout break
  - /api/players/{id}/view/stats and /api/player/{token}/stats accept repeated tournamentIds/seasons params
  - PlayerMatchBreakdownDialog is selection-aware (passes current tab filter arrays to getPlayerStatBreakdown)
  - Seed-once default pattern (useRef guard) replaces render-time fallback; Clear empties selection correctly
affects:
  - CardsPage (consumes controlled array props from PlayerTradingCard)
  - StatsPage (PlayerMatchBreakdownDialog now reflects active filter selection)
  - PlayerView public page (token-based stats endpoint now list-param aware)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Seed-once default via useRef + useEffect: initialised ref prevents re-seed on re-render; Clear empties state instead of reverting to first option"
    - "Sorted array spread in TanStack queryKey: [...arr].sort() prevents cache misses on selection reorder"
    - "URLSearchParams.append loop for repeated params: avoids comma-encoding of array values"
    - "IS NULL OR ... IN :param JPQL guard: service converts empty List to null before repository call"

key-files:
  created: []
  modified:
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/api/playerView.ts
    - frontend/src/api/stats.ts
    - frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx
    - frontend/src/features/stats/StatsPage.tsx
    - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
    - backend/src/main/java/com/futbold/stats/AggregateStatsController.java
    - backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java
    - backend/src/main/java/com/futbold/stats/StatsService.java

key-decisions:
  - "UAT-driven scope expansion: original plan covered PlayerTradingCard only; UAT revealed three gaps requiring player-view backend list params, card array consumption fix, and breakdown dialog selection-awareness"
  - "Seed-once useRef pattern chosen over render-time fallback default: render-time fallback caused Clear to immediately re-seed to the first option instead of showing empty state"
  - "Sorted array spread in card-stats queryKey: [...effectiveTournamentIds].sort() prevents cache miss when user reorders selection order; token discriminant preserved per Phase 35 rule"
  - "PlayerMatchBreakdownDialog receives tournamentIds/seasons props from StatsPage active tab state: dialog results now contextually reflect whatever the page is currently filtered to"

patterns-established:
  - "seed-once-default: useRef initialised flag + useEffect fires only once on mount to set initial selection; subsequent clears leave state empty"
  - "array-aware queryKey: append [...arr].sort() to key for multi-value dimensions to keep cache deterministic"
  - "IS NULL OR IN guard: backend converts empty List param to null so JPQL IS NULL branch short-circuits instead of IN() failing on empty collection"

requirements-completed: [FILT-04, FILT-05]

# Metrics
duration: ~180min (including UAT iteration)
completed: 2026-06-14
---

# Phase 44 Plan 04: PlayerTradingCard Multi-Select Summary

**PlayerTradingCard + player-view backend converted to multi-select arrays with seed-once defaults, selection-aware breakdown dialog, and array-aware card-stats query key — closing all four Phase 44 multi-select surfaces**

## Performance

- **Duration:** ~3h (including UAT-driven scope expansion iteration)
- **Started:** 2026-06-14T17:00:00Z
- **Completed:** 2026-06-14T22:30:00Z
- **Tasks:** 1 planned + 3 UAT-driven expansion tasks
- **Files modified:** 10

## Accomplishments

- Backend `/api/players/{id}/view/stats` and `/api/player/{token}/stats` now accept repeated `tournamentIds`/`seasons` list params, wired through `PlayerViewService` and `PlayerMatchStatRepository` via a new `findByPlayerIdWithMatchFilteredMulti` JPQL query
- `PlayerTradingCard` passes the full `effectiveTournamentIds`/`effectiveSeasons` arrays to the card-stats query (not just the first element), fixing combined aggregate display; self-managed mode uses `MultiSelectDropdown` with seed-once default pattern
- `PlayerMatchBreakdownDialog` is now selection-aware: receives `tournamentIds`/`seasons` props from `StatsPage` and includes them in the query key and API call so the dialog reflects the active filter tab

## Task Commits

Each task was committed atomically:

1. **Task 1 (UAT-expanded): player-view stats list params (backend)** - `85896e3` (feat)
2. **Task 2 (UAT-expanded): player-view + card array consumption (frontend)** - `6952a05` (feat)
3. **Task 3 (UAT-expanded): selection-aware player breakdown dialog** - `8eacdb6` (feat)

**Plan metadata:** (this docs commit)

## Files Created/Modified

- `backend/.../PlayerMatchStatRepository.java` - Added `findByPlayerIdWithMatchFilteredMulti` (multi-tournament IN-clause with IS NULL guard)
- `backend/.../PlayerViewService.java` - `getPlayerStats` now accepts `List<Long> tournamentIds` + `List<String> seasons`
- `backend/.../PlayerViewController.java` - Both view-stats endpoints bind repeated list params; passes through to service
- `backend/.../StatsService.java` - `getPlayerStatBreakdown` accepts list params; delegates to multi query when filters present
- `backend/.../AggregateStatsController.java` - `getPlayerStatBreakdown` exposes `@RequestParam` list params
- `frontend/src/api/playerView.ts` - `getStats` and `getManagerStats` accept `{ tournamentIds?, seasons? }` and use `URLSearchParams.append` loop
- `frontend/src/api/stats.ts` - `getPlayerStatBreakdown` accepts optional `{ tournamentIds?, seasons? }` filter params
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` - Full array consumption of effective selection arrays; seed-once useRef pattern; `MultiSelectDropdown` in self-managed row; sorted array spread in queryKey
- `frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx` - Accepts `tournamentIds?`/`seasons?` props; includes in queryKey (sorted) and API call
- `frontend/src/features/stats/StatsPage.tsx` - Passes active tab selection to `PlayerMatchBreakdownDialog`

## Decisions Made

- **Seed-once useRef pattern** chosen to fix the "Clear re-seeds to first option" bug (UAT issue #3). Render-time fallback default ran on every render cycle — replacing it with a `useRef` flag that fires only on mount matches the pattern established in StatsPage/CardsPage (Plan 03).
- **Sorted array spread in queryKey**: `[...effectiveTournamentIds].sort()` keeps TanStack Query cache deterministic regardless of selection order. Token discriminant (`token ?? 'manager'`) preserved per Phase 35 rule.
- **Dialog selection-awareness via props**: `PlayerMatchBreakdownDialog` receives filter arrays as props from `StatsPage` rather than re-reading page state directly, keeping the dialog independently testable.

## Deviations from Plan

### UAT-Driven Scope Expansion

The original plan covered only `PlayerTradingCard` array controlled props. UAT revealed three gaps that required expanding the scope:

**1. [Rule 1 - Bug] Player-view stats endpoint not list-param aware**
- **Found during:** UAT verification — player-view page card stats ignored multi-selection
- **Issue:** `/api/players/{id}/view/stats` and `/api/player/{token}/stats` only accepted a single `tournamentId`/`season` param; passing arrays sent only the first value
- **Fix:** Added `findByPlayerIdWithMatchFilteredMulti` repository method; updated `PlayerViewService` and `PlayerViewController` to accept `List<Long>`/`List<String>`; added same IS NULL guard pattern as Plan 01
- **Files modified:** `PlayerMatchStatRepository.java`, `PlayerViewService.java`, `PlayerViewController.java`, `StatsService.java`, `AggregateStatsController.java`, `playerView.ts`, `stats.ts`
- **Committed in:** `85896e3`, `6952a05`

**2. [Rule 1 - Bug] PlayerTradingCard passing only first element of array to API call**
- **Found during:** UAT verification — card stats showed single-tournament totals even when multiple were selected
- **Issue:** `filterParams` in `PlayerTradingCard` was constructing params from only `effectiveTournamentIds[0]` (the original singular prop pattern) rather than the full arrays
- **Fix:** Updated `filterParams` construction to iterate full `effectiveTournamentIds`/`effectiveSeasons` arrays via `URLSearchParams.append` loop
- **Files modified:** `PlayerTradingCard.tsx`, `playerView.ts`
- **Committed in:** `6952a05`

**3. [Rule 1 - Bug] Self-managed Clear emptied selection then immediately re-seeded**
- **Found during:** UAT verification — clicking Clear showed dashes for ~1 frame then jumped back to single-tournament stats
- **Issue:** Render-time fallback (`effectiveTournamentIds = selectedTournamentIds.length > 0 ? ... : [String(tournaments[0].id)]`) ran on every render, so the empty state immediately re-materialized the default
- **Fix:** Replaced render-time fallback with seed-once pattern using `useRef` initialised flag — mirrors the pattern established in StatsPage/CardsPage. Clear now correctly empties selection and shows dashes.
- **Files modified:** `PlayerTradingCard.tsx`
- **Committed in:** `6952a05`

**4. [Rule 2 - Missing Critical] PlayerMatchBreakdownDialog not selection-aware**
- **Found during:** UAT verification (#1) — breakdown dialog on StatsPage always showed all-time data regardless of active filter
- **Issue:** `PlayerMatchBreakdownDialog` did not receive the current filter selection; `getPlayerStatBreakdown` was called without `tournamentIds`/`seasons` even when StatsPage was filtered
- **Fix:** Added `tournamentIds?`/`seasons?` props to the dialog; updated queryKey to include sorted arrays; passed current tab selection from `StatsPage`
- **Files modified:** `PlayerMatchBreakdownDialog.tsx`, `StatsPage.tsx`
- **Committed in:** `8eacdb6`

---

**Total deviations:** 4 auto-fixed (3 Rule 1 bugs, 1 Rule 2 missing critical)
**Impact on plan:** All fixes required for the plan's stated success criteria (FILT-04, FILT-05) to be met end-to-end. Scope expansion was UAT-driven and correct — the plan's original single-file scope did not account for the player-view backend path or the breakdown dialog.

## Issues Encountered

- `AggregateStatsControllerIT`: 4/4 existing tests continued to pass after adding list-param overloads — IS NULL guard ensured backward compatibility with null/empty list inputs.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All 6 Phase 44 success criteria are met: multi-select filtering works on Stats By Tournament, Stats By Season, Cards filter bar, Player detail card (self-managed and controlled), and breakdown dialog
- Phase 44 complete; Phase 45 (Cloud Run Cost & Config) and Phase 46 (GCP Docs) ready to start

---

*Phase: 44-multi-select-filters*
*Completed: 2026-06-14*
