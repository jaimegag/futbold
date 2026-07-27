---
phase: 70-position-model
plan: 05
subsystem: api
tags: [spring-boot, react, playerview, position-badge]

# Dependency graph
requires:
  - phase: 70-position-model (plan 02)
    provides: "14-code PositionBadge covering LWB/RWB/LCB/RCB, exported from @/features/roster/PositionBadge"
provides:
  - "PlayerInfo.positions on both the backend DTO and the frontend type, sourced from Player.getPositions()"
  - "Preferred Positions element on the player detail page's Stats tab, rendered above Position Breakdown"
affects: [71-roster-redesign]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Additive composition on a shared, non-frozen wrapper (StatsTab) instead of touching the frozen sibling components it renders (PositionBars) — the D-10 pattern for extending a page without altering its frozen constituents"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/playerview/PlayerViewDto.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
    - frontend/src/api/playerView.ts
    - frontend/src/features/player-view/StatsTab.tsx
    - frontend/src/features/player-detail/PlayerDetailPage.test.tsx

key-decisions:
  - "Both PlayerViewService construction sites (getPlayerStats and getMatchHistory) were updated identically, per the plan — MatchHistoryResponse carries positions harmlessly even though only StatsResponse.player is consumed by the new UI"
  - "Preferred Positions heading uses the exact class string from PositionBars (`text-sm font-medium mb-3`) for typographic parity, per UI-SPEC §2"
  - "PositionBadge is rendered without a `selected` prop, matching how the roster's Main Positions cell renders preferred positions"

patterns-established:
  - "When a positional record gains a required trailing component, grep every direct `new Record(...)` call site before running the build — the compiler catches ones inside the same module, but codebase-wide search confirms no other construction sites exist elsewhere (e.g. tests)"

requirements-completed: [POS-05]

# Metrics
duration: 12min
completed: 2026-07-18
---

# Phase 70 Plan 05: Preferred Positions on the Player Detail Page Summary

**Player-view stats response now exposes `player.positions` (sourced from `Player.getPositions()`), and the detail page's Stats tab renders a "Preferred Positions" heading + colored `PositionBadge` row directly above the existing Position Breakdown — additive to the shared `StatsTab` wrapper, with the trading card and PositionBars/PositionBreakdownTable left untouched (D-10).**

## Performance

- **Duration:** 12 min
- **Completed:** 2026-07-18
- **Tasks:** 2
- **Files modified:** 5 (0 created, 5 modified)

## Accomplishments
- `PlayerViewDto.PlayerInfo` gained a trailing `List<String> positions` component; both `PlayerViewService` construction sites (`getPlayerStats`, `getMatchHistory`) now populate it from `player.getPositions().stream().map(Enum::name).collect(Collectors.toList())`
- Frontend `PlayerInfo` interface (`playerView.ts`) mirrors the backend change with `positions: string[]`
- `StatsTab.tsx` renders a new "Preferred Positions" block (heading + `flex gap-1 flex-wrap` `PositionBadge` row) between the stat-cards grid and `<PositionBars />`, reusing the existing `PositionBadge` component with no `selected` prop — visible on both the manager and token-authenticated player-view call sites since `StatsTab` is shared
- `PositionBars.tsx`, `PositionBreakdownTable.tsx`, and `PlayerTradingCard` are unchanged — confirmed via `git diff --name-only` across both commits
- Backend gate green: `mvn -B test` (53/53 unit tests) plus a targeted run of the two `PlayerViewController`/`PlayerViewDeactivatedResolution` Testcontainers ITs most relevant to this DTO change (13/13, Docker-backed)
- Frontend gate green: `npm run lint && npm run test && npm run build` — 156/156 tests, 0 lint errors, clean production build

## Task Commits

1. **Task 1: Add positions to PlayerInfo and source it from the player entity** - `03de42f` (feat)
2. **Task 2: Render the Preferred Positions element on the Stats tab** - `51b27a1` (feat)

## Files Created/Modified
- `backend/src/main/java/com/futbold/playerview/PlayerViewDto.java` - `PlayerInfo` record gains trailing `List<String> positions`
- `backend/src/main/java/com/futbold/playerview/PlayerViewService.java` - both `PlayerInfo` construction sites (`getPlayerStats`, `getMatchHistory`) populate `positions` from the player entity
- `frontend/src/api/playerView.ts` - `PlayerInfo` interface gains `positions: string[]`
- `frontend/src/features/player-view/StatsTab.tsx` - new "Preferred Positions" heading + `PositionBadge` row inserted between the stat-cards grid and `<PositionBars />`
- `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` - `PLAYER` test fixture updated with a `positions` array (see Deviations)

## Decisions Made
- Followed the plan's explicit instruction to update both `PlayerViewService` construction sites identically (not just `getPlayerStats`), since `PlayerInfo` is a single shared record and the `MatchHistoryResponse` caller carries the field harmlessly.
- Heading class string copied verbatim from `PositionBars.tsx` for visual parity between the two adjacent sections, per `70-UI-SPEC.md` §2.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed a test fixture crash exposed by the new `positions` field**
- **Found during:** Task 2 verification (`npm run test`)
- **Issue:** `PlayerDetailPage.test.tsx`'s `PLAYER` fixture (`{ id, name, jerseyNumber, photoUrl }`) is passed through `makeStats()`/`makeHistory()` as `StatsResponse.player`/`MatchHistoryResponse.player`. Once `StatsTab` started reading `data.player.positions.map(...)`, the "clicking the Stats toggle switches the active view to Stats" test crashed with `TypeError: Cannot read properties of undefined (reading 'map')` because the fixture had no `positions` field.
- **Fix:** Added `positions: ['ST']` to the `PLAYER` fixture in `PlayerDetailPage.test.tsx`.
- **Files modified:** `frontend/src/features/player-detail/PlayerDetailPage.test.tsx`
- **Verification:** `npm run test` — 156/156 tests pass (previously 1 failed).
- **Committed in:** `51b27a1` (part of Task 2 commit)

Note: three other test files (`MatchHistoryTab.test.tsx`, `GetLinkDialog.test.tsx`, `PlayerTradingCard.test.tsx`) have similarly-shaped `PLAYER`/mock fixtures missing `positions`, but none of their code paths render `StatsTab` or otherwise read `.player.positions`, so they were left as-is (out of scope — no crash, no type error since `*.test.tsx` files are excluded from `tsconfig.app.json`'s `include` and vitest does not type-check).

---

**Total deviations:** 1 auto-fixed (1 bug)
**Impact on plan:** Necessary to keep the frontend test gate green after the new required field; no scope creep — only the one fixture that actually exercises the new render path was touched.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- POS-05 is fully closed: preferred positions are exposed end-to-end (backend DTO → frontend type → Stats tab render) for both manager and token-authenticated player views.
- Phase 70 (Position Model) is now fully implemented across all 5 plans (POS-01 through POS-06). No blockers for Phase 71 (Roster Redesign), which is expected to surface this same position information in its redesigned roster table.
- Backend `mvn -B test` and frontend `npm run lint && npm run test && npm run build` both green; frozen files (`PositionBars.tsx`, `PositionBreakdownTable.tsx`, `PlayerTradingCard`) confirmed untouched via `git diff --name-only`.

---
*Phase: 70-position-model*
*Completed: 2026-07-18*

## Self-Check: PASSED

All 6 claimed files verified present on disk (`PlayerViewDto.java`, `PlayerViewService.java`, `playerView.ts`, `StatsTab.tsx`, `PlayerDetailPage.test.tsx`, this SUMMARY.md); both task commit hashes (`03de42f`, `51b27a1`) verified present in git log.
