---
phase: 70-position-model
plan: 04
subsystem: ui
tags: [react, tanstack-query, vitest, shadcn-badge, roster]

requires:
  - phase: 70-position-model plan 01
    provides: LWB/RWB/LCB/RCB backend vocabulary (Position.java)
  - phase: 70-position-model plan 02
    provides: centralized frontend position vocabulary + drift guard
provides:
  - deriveActualRoles pure helper (top-3, >=10% share, raw-minutes, div-by-zero guard)
  - ActualRoleBadge neutral chip component
  - roster "Actual Role" column wired via a second RosterPage useQuery
affects: [71-roster-redesign]

tech-stack:
  added: []
  patterns:
    - "Derive read-time aggregates client-side from an existing unfiltered API call (statsApi.getPositionBreakdown()) instead of adding a new backend endpoint"
    - "Div-by-zero guard idiom reused verbatim from PositionBars.tsx/PositionBreakdownTable.tsx: total === 0 -> short-circuit before dividing"
    - "Two visually-opposed Badge variants (outline+color vs secondary neutral) as the sole signal distinguishing preferred vs derived data in a table cell"

key-files:
  created:
    - frontend/src/features/roster/actualRole.ts
    - frontend/src/features/roster/actualRole.test.ts
    - frontend/src/features/roster/ActualRoleBadge.tsx
  modified:
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/PlayerTable.tsx
    - frontend/src/features/roster/RosterPage.tsx

key-decisions:
  - "ACTUAL_ROLE_MIN_SHARE = 0.10 as the single named/tunable noise-filter constant (D-07)"
  - "actualRoleByPlayerId defaults to an empty Map in buildColumns so PlayerTable/columns work standalone in tests without a breakdown query"
  - "RosterPage's second useQuery is not gated behind the players query's isLoading/error branches, so the roster still renders while the breakdown is in flight (silent empty cells)"

patterns-established:
  - "Actual-role derivation test suite includes a raw-vs-rounded-percentage regression case (9/91=9.89% correctly excluded, would wrongly round to 10% and pass a naive rounded-percentage check) to lock in the D-06 no-summing-of-rounded-percentages rule"

requirements-completed: [POS-03, POS-04]

duration: 20min
completed: 2026-07-19
---

# Phase 70 Plan 04: Actual On-Pitch Role Derivation & Roster Indicator Summary

**Roster gains a derived "Actual Role" column (top-3 positions at >=10% of raw minutes, neutral gray chips) computed client-side from the existing all-time position-breakdown endpoint — no new backend route.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-07-19T02:47:00Z
- **Completed:** 2026-07-19T02:50:09Z
- **Tasks:** 3/3 completed
- **Files modified:** 6 (3 created, 3 modified)

## Accomplishments
- Pure `deriveActualRoles` helper: sums raw minutes, guards div-by-zero, filters sub-10% "cameo" positions, sorts descending, caps at 3 — never sums pre-rounded percentages (D-06/D-07)
- `ActualRoleBadge` renders a solid neutral `variant="secondary"` chip, structurally independent of `PositionBadge`/`GROUP_CLASSES`, satisfying the outline+color vs solid+neutral visual-distinction requirement (D-08)
- Roster table's new "Actual Role" column sits between "Main Positions" and the actions column, rendering `null` (no dash/placeholder) when a player has no qualifying minutes (D-09)
- `RosterPage` fetches `statsApi.getPositionBreakdown()` with no params (all-time, all players) via a second `useQuery` mirroring `StatsPage.tsx`'s pattern, memoizes a `Map<number, string[]>` via `useMemo`, and threads it through `PlayerTable` → `buildColumns`

## Task Commits

Each task was committed atomically:

1. **Task 1: deriveActualRoles helper + unit test** - `d8948b1` (feat)
2. **Task 2: ActualRoleBadge + Actual Role roster column** - `e4ccb77` (feat)
3. **Task 3: Fetch position breakdown in RosterPage and thread the role map through the table** - `645d4db` (feat)

**Plan metadata:** (this commit)

## Files Created/Modified
- `frontend/src/features/roster/actualRole.ts` - `ACTUAL_ROLE_MIN_SHARE` constant + pure `deriveActualRoles(positionMinutes)` function
- `frontend/src/features/roster/actualRole.test.ts` - 7 vitest cases: constant value, empty-array guard, zero-total guard, sub-10% filtering, descending-sort cap-at-3, raw-vs-rounded-percentage regression, normal multi-position case
- `frontend/src/features/roster/ActualRoleBadge.tsx` - neutral `<Badge variant="secondary">` chip component
- `frontend/src/features/roster/columns.tsx` - `buildColumns` now takes an `actualRoleByPlayerId` map (default empty Map) and renders the new "Actual Role" column
- `frontend/src/features/roster/PlayerTable.tsx` - forwards an optional `actualRoleByPlayerId` prop into `buildColumns`
- `frontend/src/features/roster/RosterPage.tsx` - second `useQuery` for `statsApi.getPositionBreakdown()`, `useMemo`-derived role map, passed to `PlayerTable`

## Decisions Made
- `ACTUAL_ROLE_MIN_SHARE` kept as a single exported constant (0.10) per D-07's "tunable" requirement, rather than inlining the literal in the filter predicate.
- `buildColumns`'s new third parameter defaults to `new Map()` so existing/future tests of `PlayerTable`/`columns.tsx` that don't pass a role map continue to compile and render correctly (no test changes required — `PlayerTable.test.tsx`'s 4 pre-existing tests passed unmodified).
- The breakdown `useQuery` in `RosterPage` has no `enabled` gate and no loading/error branch of its own — the plan explicitly calls for the roster to keep rendering (with silent empty cells) while it's in flight, which the default `data: [] ` fallback + `useMemo` over an empty array satisfies for free.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- POS-03 and POS-04 are functionally complete and covered by the mandatory frontend gate (lint + 156 vitest tests + build, all green).
- Phase 70 Plan 05 (per `70-CONTEXT.md` D-10 / UI-SPEC §2) can proceed independently — it adds the "Preferred Positions" element to the player detail page's `StatsTab.tsx`, which is unaffected by this plan's roster-only changes.
- Phase 71 (Roster Redesign) inherits the "Actual Role" column and must preserve it per ROST-09 — noted in `affects`.

---
*Phase: 70-position-model*
*Completed: 2026-07-19*

## Self-Check: PASSED

All created files confirmed present on disk; all 3 task commit hashes (`d8948b1`, `e4ccb77`, `645d4db`) confirmed in git log.
