---
phase: 124-roster-rework
plan: 02
subsystem: ui
tags: [react, tanstack-table, date-fns, vitest, roster]

requires:
  - phase: 124-roster-rework
    provides: "Plan 01: lastAppeared (YYYY-MM-DD or null) and joinedSeason (string or null) on every player response"
provides:
  - "Player type with lastAppeared and joinedSeason"
  - "/roster desktop table: sortable 'Last appeared' and 'Joined' columns"
  - "Mobile card muted 'Last: date · season' line (data-testid player-activity)"
  - "RosterPage.test.tsx: first page-level test, backend-shaped JSON through the real players query"
affects: [124-03, roster]

actuals:
  tokens: 7057
  tasks: 2
  commits: 2
plan_head_before: f2e18afa02b55931b8109c85d35f13d6eaf3af77
plan_head_after: 24d8fda02d76044d97d1dc1a30f4e3e26fae1dd9

tech-stack:
  added: []
  patterns:
    - "Nullable sortable column: accessorFn maps null to undefined, with explicit sortDescFirst, sortUndefined 'last' and sortingFn 'basic'"

key-files:
  created:
    - frontend/src/features/roster/RosterPage.test.tsx
  modified:
    - frontend/src/types/player.ts
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/PlayerTable.tsx
    - frontend/src/features/roster/PlayerTable.test.tsx
    - frontend/src/features/roster/PlayerForm.test.tsx
    - frontend/src/features/roster/GetLinkDialog.test.tsx
    - frontend/src/features/cards/CardsPage.test.tsx

key-decisions:
  - "Both new columns set sortDescFirst explicitly (true for Last appeared, false for Joined) because TanStack's auto first direction keys off the first data row's value type"
  - "Null values take the dash branch before parseISO runs, in both renderers, so an old API without the keys renders dashes instead of throwing"
  - "RosterPage.tsx and api/players.ts are untouched (D-03): values ride the existing players query"

patterns-established:
  - "Dash-plus-sr-only empty state: aria-hidden em dash followed by an sr-only explanatory span"

requirements-completed: []

coverage:
  - id: D1
    description: "Backend-shaped lastAppeared JSON renders as 'Mar 21, 2026' in the Last appeared column on /roster, null as an aria-hidden dash plus sr-only 'Not played yet'"
    requirement: ROST-22
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/RosterPage.test.tsx#R1"
        status: pass
    human_judgment: false
  - id: D2
    description: "Last appeared and Joined sort (most recent first / earliest first), null last in both directions, deactivated players below active ones, in both renderers"
    requirement: ROST-22
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#S1-S4"
        status: pass
    human_judgment: false
  - id: D3
    description: "Joined column shows the stored season, or a dash plus sr-only 'Not in a squad yet'; cells keep the default nowrap"
    requirement: ROST-23
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#J1"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every mobile card carries the muted 'Last: date · season' line in all four null combinations"
    requirement: ROST-23
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#M1-M4"
        status: pass
    human_judgment: true
    rationale: "jsdom has no layout engine; the visual result of the muted line and column widths is checked in a real browser by Plan 03's WHERE lines"

duration: 3 min
completed: 2026-10-19
status: complete
---

# Phase 124 Plan 02: Roster activity columns Summary

**/roster now shows a sortable "Last appeared" date and "Joined" season (null-last under the pinned active grouping) plus a muted "Last: date · season" line on every mobile card, all fed by the existing players query.**

## Performance

- **Duration:** 3 min
- **Started:** 2026-10-19T02:34:46Z
- **Completed:** 2026-10-19T02:37:25Z
- **Tasks:** 2
- **Files modified:** 8 (1 created)

## Accomplishments

- `Player` mirrors `PlayerResponse` with `lastAppeared` and `joinedSeason`; every Player-typed fixture updated so `tsc -b` stays green.
- Last appeared column (date-fns `MMM d, yyyy`) sorts most recent first, Joined sorts earliest first even when the first row has no season. `undefined` is last in both directions, and the pinned active-first grouping is untouched (`ACTIVE_GROUP_SORT`, `withActiveFirst` and the sorting-change handler have no diff).
- Mobile cards always render the activity line; the four null combinations are covered.
- No new request: `RosterPage.tsx` and `api/players.ts` are byte-identical to `049f240a`.

## Task Commits

1. **Task 1 (tracer): Last appeared column through the real players query** - `f5145803` (feat)
2. **Task 2: Joined column, null-last sorting, mobile activity line** - `24d8fda0` (feat)

## RED evidence

- **Task 1, R1** (`npm run test -- src/features/roster/RosterPage.test.tsx`, before any production change): 1 failed. The table rendered (`findByRole('table')` resolved), then `expect(headers.some(h => h.includes('Last appeared'))).toBe(true)` failed with "expected false to be true" at RosterPage.test.tsx:55, i.e. the planned assertion for the missing column. Green after the change.
- **Task 2** (PlayerTable.test.tsx before the column and card changes): 14 failed, 28 passed. The target tests failed on the planned assertions: S1 `expected 'ascending' to be 'descending'` (auto first direction), S2 `expected 'descending' to be 'ascending'`, S3/S4 and J1 `Unable to find an element by: [data-testid="header-joinedSeason"]` / missing text `2025-26`, M1-M4 `Unable to find an element by: [data-testid="player-activity"]`, plus the three count/colSpan assertions (5 vs 6, 6 vs 7). Green after the change (42 passed).
- **Mutation red-checks after GREEN:** removing `sortUndefined: 'last'` fails S1 and S4; removing `sortDescFirst: false` fails S3 and S4. Both restored.

## Final gate output

- `npm run lint`: clean (eslint, no output).
- `npm run test`: Test Files 50 passed (50), Tests 641 passed (641), default parallelism, no flake.
- `npm run build`: `tsc -b` no errors, `built in 1.93s` (only the pre-existing chunk-size warning).

## Files Created/Modified

- `frontend/src/features/roster/RosterPage.test.tsx` - new tracer test, only fetch stubbed
- `frontend/src/types/player.ts` - two new fields
- `frontend/src/features/roster/columns.tsx` - `lastAppeared` and `joinedSeason` column defs
- `frontend/src/features/roster/PlayerTable.tsx` - card activity line, date-fns import, comment line
- `frontend/src/features/roster/PlayerTable.test.tsx` - helpers hoisted to file scope, new S1-S4/J1/M1-M4 describes, counts updated
- `PlayerForm.test.tsx`, `GetLinkDialog.test.tsx`, `CardsPage.test.tsx` - fixtures gain the two fields

## Decisions Made

See frontmatter `key-decisions`. The J1 whitespace check asserts the `whitespace-nowrap` class from `TableCell` is present on the cell and not overridden.

## Deviations from Plan

None - plan executed exactly as written. (Task 1 and Task 2 were each committed once, as feat commits carrying their RED runs recorded above, since the plan type is `execute` and not `tdd`.)

## Issues Encountered

None.

## Known Stubs

None.

## Next Phase Readiness

Ready for 124-03 (badges, pills, names in the same two renderers). The real-browser check of these columns rides Plan 03's WHERE lines. ROST-22/ROST-23 are left unmarked here because Plan 03 also declares them.

## Self-Check: PASSED

- FOUND: frontend/src/features/roster/RosterPage.test.tsx
- FOUND commits f5145803, 24d8fda0 (ancestors of HEAD)
- Lint, test (641 passed) and build green; D-03 diff check on RosterPage.tsx and api/players.ts exits 0
