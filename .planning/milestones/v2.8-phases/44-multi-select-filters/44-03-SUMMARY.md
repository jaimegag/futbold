---
phase: 44-multi-select-filters
plan: 03
subsystem: ui
tags: [react, tanstack-query, multi-select, filters, stats, cards]

# Dependency graph
requires:
  - phase: 44-multi-select-filters/44-01
    provides: backend list-param endpoints for /api/stats accepting arrays of tournamentIds/seasons
  - phase: 44-multi-select-filters/44-02
    provides: MultiSelectDropdown component with options/selected/onChange/triggerClassName/maxHeight props

provides:
  - StatsPage By Tournament tab uses MultiSelectDropdown with array state, seed-once default, empty-state guard
  - StatsPage By Season tab uses MultiSelectDropdown with array state, seed-once default, empty-state guard
  - CardsPage sticky filter bar uses MultiSelectDropdown for both tournament and season tabs
  - CardsPage forwards selectedTournamentIds/selectedSeasons arrays as controlledTournamentIds/controlledSeasons to every PlayerTradingCard
  - Clear button correctly empties selection and surfaces "No filter selected" prompt with no backend query fired

affects: [44-04, player-detail, stats-api]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Seed-once default selection: useRef flag + useEffect guards prevent re-seeding after Clear"
    - "Raw state as source of truth: no render-time fallback; effectiveX pattern removed"
    - "Query enabled guard: backend call skipped entirely when selection is empty"

key-files:
  created: []
  modified:
    - frontend/src/features/stats/StatsPage.tsx
    - frontend/src/features/cards/CardsPage.tsx

key-decisions:
  - "Replaced render-time effectiveTournamentIds/effectiveSeasons fallback with useRef seed-once guards — seed fires once on options load, then raw state drives everything"
  - "isEmptySelection computed from raw selectedX state (not effective), so Clear correctly surfaces the empty-state prompt and disables the query"

patterns-established:
  - "Seed-once pattern: seededX = useRef(false); useEffect fires setSelectedX once when options.length > 0, then never again"

requirements-completed: [FILT-01, FILT-02, FILT-03, FILT-05]

# Metrics
duration: 25min
completed: 2026-06-14
---

# Phase 44 Plan 03: StatsPage + CardsPage Multi-Select Wiring Summary

**StatsPage and CardsPage wired to MultiSelectDropdown with seed-once defaults so Clear empties selection, disables backend query, and shows the empty-state prompt**

## Performance

- **Duration:** 25 min
- **Started:** 2026-06-14T17:30:00Z
- **Completed:** 2026-06-14T17:55:00Z
- **Tasks:** 3 (2 implementation + 1 human-verify with UAT fix)
- **Files modified:** 2

## Accomplishments
- StatsPage By Tournament and By Season both use MultiSelectDropdown with array state and sorted query keys
- CardsPage sticky filter bar uses MultiSelectDropdown for both tabs; selected arrays forwarded to every PlayerTradingCard
- "No filter selected" empty-state prompt displays correctly in both pages when selection is cleared
- Backend query `enabled` guard prevents any /api/stats request from firing on empty selection
- UAT-driven fix: replaced render-time fallback with seed-once useRef pattern to make Clear work correctly

## Task Commits

Each task was committed atomically:

1. **Task 1: StatsPage multi-select wiring** - `efcda16` (feat)
2. **Task 2: CardsPage filter bar multi-select + array prop forwarding** - `0e9933a` (feat)
3. **Bug fix (UAT): seed-once default so Clear empties selection** - `9ee27e8` (fix)

## Files Created/Modified
- `frontend/src/features/stats/StatsPage.tsx` - Array state, seed-once useRef guards, raw state to queries/dropdown/isEmptySelection
- `frontend/src/features/cards/CardsPage.tsx` - Same seed-once pattern; controlledTournamentIds/controlledSeasons forwarded from raw state

## Decisions Made
- Seed-once with `useRef` flag chosen over `useState` initializer or lazy init — initializers cannot depend on async query data; the ref approach is explicit and survives StrictMode double-invocation without double-seeding
- No `effective*` intermediaries retained — all consumers (query params, enabled guard, dropdown selected, isEmptySelection, card prop forwarding) read raw `selectedX` state directly

## Deviations from Plan

### UAT-Driven Bug Fix

**1. [Rule 1 - Bug] Clear never cleared the default-selected item; empty-state prompt never showed**
- **Found during:** Task 3 human-verify checkpoint (UAT feedback from user)
- **Issue:** `effectiveTournamentIds` and `effectiveSeasons` were render-time fallbacks that recomputed back to `[first]` immediately after `setSelectedX([])` ran. Clear was a visual no-op; `isEmptySelection` could never become true.
- **Fix:** Removed render-time fallback. Added `useRef` seed guards with `useEffect` that fires once when options first load. All downstream consumers now read raw `selectedX` state.
- **Files modified:** `frontend/src/features/stats/StatsPage.tsx`, `frontend/src/features/cards/CardsPage.tsx`
- **Verification:** `npx tsc --noEmit` clean. Logic verified: seed fires once, Clear produces empty array, `isEmptySelection` becomes true, `enabled:false` skips backend request.
- **Committed in:** `9ee27e8` (fix(44-03))

---

**Total deviations:** 1 UAT-driven bug fix (Rule 1)
**Impact on plan:** Fix was essential for correct behavior of the Clear action. No scope creep.

## Issues Encountered
- Initial implementation used render-time fallback for default selection which prevented Clear from working. UAT surfaced this; fixed in continuation agent run.

## Known Stubs
None — both pages wire to live backend data via authenticated API calls.

## Threat Flags
None — no new network endpoints or auth paths introduced. Both pages remain inside ProtectedRoute.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Plan 44-04 (PlayerTradingCard self-managed multi-select default/clear) can now proceed — CardsPage correctly forwards `controlledTournamentIds` and `controlledSeasons` as arrays
- The `controlledX` prop interface is established and stable for Plan 44-04 to build on

---
*Phase: 44-multi-select-filters*
*Completed: 2026-06-14*
