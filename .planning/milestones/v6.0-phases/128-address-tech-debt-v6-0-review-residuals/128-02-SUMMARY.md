---
phase: 128-address-tech-debt-v6-0-review-residuals
plan: 02
subsystem: frontend-roster
tags: [tanstack-table, sorting, comparator, vitest, roster]

requires:
  - phase: 124-roster-rework
    provides: "124 IN-01, IN-04, IN-05 review findings (inconsistent null comparator, divider stranding, confirm tests on one surface)"
provides:
  - "nullsLastSortingFn: consistent nulls-last comparator for Last appeared and Joined"
  - "hidden jerseyTiebreak column pinned as a trailing sort key while an activity column is sorted"
  - "divider and Delete pill in one non-wrapping inline-flex group"
  - "RosterPage destructive tests click every rendered Deactivate/Delete button"
affects: [128-04 disposition files (greps commit subjects for 124 IN-01, 124 IN-04, 124 IN-05), 128 UAT]

actuals:
  tokens: 5585
  tasks: 2
  commits: 2
plan_head_before: b7db8ba4ec369757a8f1fbb95735d3a0e5da28b3
plan_head_after: fe10460e7e629f22b9a077d6be8f35d64ccd5cb4
commits: 2

tech-stack:
  added: []
  patterns:
    - "Direction-aware comparator built per render from the stored sort state (buildColumns 4th param), pre-flipping the missing row's sign because TanStack negates a non-zero result for desc"
    - "Pinned trailing sort key (jerseyTiebreak) hidden via columnVisibility and hidden from the toggle updater so the third header click still clears the sort"

key-files:
  created: []
  modified:
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/PlayerTable.tsx
    - frontend/src/features/roster/PlayerTable.test.tsx
    - frontend/src/features/roster/PlayerRowActions.tsx
    - frontend/src/features/roster/RosterPage.test.tsx

key-decisions:
  - "Activity-column accessors map a missing value to null, not undefined: TanStack 8.21.3's default sortUndefined (1) runs before the sortingFn and negates for desc, so an undefined value never reached the comparator and missing rows sorted first when descending (found by S1/S4 going red after the comparator landed)"
  - "withPinnedKeys replaces withActiveFirst; the jersey tiebreak exists only while lastAppeared or joinedSeason is in the user sort, so ROST-11 input order with no sort is untouched"
  - "handleSortingChange hands TanStack's updater the stored sort minus the trailing tiebreak, so the clicked column is still the last entry and the third click removes the sort"

requirements-completed: []

coverage:
  - id: D1
    description: "Last appeared and Joined sort through one consistent comparator: missing values last in both directions, jersey-ascending among themselves, third click still clears the sort (124 IN-01, D-128-04)"
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#S3, S4, S5, S6"
        status: pass
    human_judgment: false
  - id: D2
    description: "Divider and Delete form one non-wrapping group inside the flex-wrap container (124 IN-04, D-128-07)"
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#P3"
        status: pass
    human_judgment: true
    rationale: "Where a pill row actually wraps cannot be observed in jsdom; the 360px and 768px browser check is queued for 128-UAT.md"
  - id: D3
    description: "The confirm guard is proven on every rendered Deactivate and Delete button, desktop cell and mobile card (124 IN-05, D-128-08)"
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/RosterPage.test.tsx#destructive actions stay confirm()-guarded"
        status: pass
    human_judgment: false
  - id: D4
    description: "Frontend gate green: lint, build (tsc -b) and the full unit suite with --no-file-parallelism"
    verification:
      - kind: other
        ref: "npm run lint && npm run build && npm run test -- --no-file-parallelism (FRONTEND_GATE_OK, 53 files, 670 tests)"
        status: pass
    human_judgment: false

duration: 9min
completed: 2026-10-23
status: complete
---

# Phase 128 Plan 02: Consistent nulls-last roster sort, grouped divider, confirm tests on both surfaces

**Last appeared and Joined sort with a direction-aware `nullsLastSortingFn` plus a pinned hidden jersey tiebreak (missing rows last in both directions, jersey order among themselves), the divider and Delete pill wrap as one group, and the destructive-action tests now click every rendered button.**

## Performance

- **Duration:** about 9 min
- **Completed:** 2026-10-23T13:23Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- `nullsLastSortingFn(columnId, desc)` in `columns.tsx` returns 0 for two missing rows (sort contract holds, next key decides) and pre-flips the missing row's sign by direction, since TanStack negates a non-zero result for a descending entry (124 IN-01).
- A hidden `jerseyTiebreak` column is appended by `PlayerTable`'s `withPinnedKeys` only while Last appeared or Joined is sorted. The toggle updater sees the stored sort without it, so the header click cycle (desc, asc, cleared) is unchanged and ROST-11 tests pass unedited.
- `PlayerRowActions` wraps the divider and Delete in `inline-flex items-center gap-1`, so a wrapped pill row never ends on a lone divider (124 IN-04).
- `RosterPage.test.tsx` destructive tests click all (two) matching buttons per action and assert one `confirm` per button with the exact message (124 IN-05).

## Task Commits

1. **Task 1 (tracer): comparator and jersey tiebreak** - `75e781db` (`fix(128-02): consistent nulls-last comparator with jersey tiebreak (124 IN-01)`)
2. **Task 2: grouped divider and per-button confirm tests** - `fe10460e` (`fix(128-02): keep the divider with Delete when pills wrap; confirm tests cover both surfaces (124 IN-04, 124 IN-05)`)

Commit subjects carrying the finding ids: `124 IN-01` is `75e781db`; `124 IN-04` and `124 IN-05` are `fe10460e`.

## RED evidence (tests written first, seen failing against unfixed code)

| Test | Result against unchanged code |
|---|---|
| S3 (Joined asc, null pair) | `AssertionError: expected [ 'Ivy Chen', 'Dana Kim' ] to deeply equal [ 'Dana Kim', 'Ivy Chen' ]` |
| S4 (Joined desc, null pair) | same assertion failure |
| S5 (Last appeared, null pair in reverse jersey order, 3 clicks) | `AssertionError: expected [ Array(3) ] to deeply equal [ Array(3) ]` |
| S6 (comparator unit) | written after GREEN; red-checked by making the missing-pair branch return 1: `AssertionError: expected 1 to be +0`, then restored and green |
| P3 (group assertion) | `AssertionError: expected [ 'flex', 'flex-wrap', ... ] to deeply equal ArrayContaining` (Delete's parent was the flex-wrap container) |
| RosterPage decline-Deactivate / decline-Delete / accept | with no-op `onDeactivate`/`onDelete` on the card-stack `PlayerRowActions` (transient edit, restored with `git checkout`, `git diff --quiet HEAD -- PlayerTable.tsx` clean): `expected "bound " to be called 2 times, but got 1 times` (x2) and `expected 1 to be 2` in the accept test |

## Green gate

`npm run lint && npm run build && npm run test -- --no-file-parallelism && echo FRONTEND_GATE_OK` exited 0: `FRONTEND_GATE_OK`, no `error TS`, `Test Files 53 passed (53)`, `Tests 670 passed (670)`. The Task 1 verify (`tsc -p tsconfig.app.json --noEmit` and `npm run lint`) was green before commit.

## Acceptance criteria (re-run)

- Non-comment `sortUndefined` lines in `columns.tsx`: 0. `nullsLastSortingFn` occurrences: 4. `id: 'jerseyTiebreak'`, `JERSEY_TIEBREAK_SORT`, `jerseyTiebreak: false` all present.
- `toEqual(['Dana Kim', 'Ivy Chen'])` count in `PlayerTable.test.tsx`: 2. `S5:` and `S6:` present.
- `inline-flex items-center` in `PlayerRowActions.tsx`; `'inline-flex'` asserted in P3; no `[0]` destructive-button picks left in `RosterPage.test.tsx`; `toHaveBeenCalledTimes` count 4; `PlayerTable.tsx` clean against HEAD after the red-check.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Activity accessors must return null, not undefined**
- **Found during:** Task 1 GREEN (S1 and S4 went red after the comparator landed)
- **Issue:** Removing the explicit `sortUndefined` option does not remove the behavior. TanStack table-core 8.21.3's default column def sets `sortUndefined: 1`, which runs before the `sortingFn`, returns a non-zero result for a missing row and negates it for desc. The comparator was never called with a missing value (debug log showed only present-value pairs), so missing rows sorted first when descending.
- **Fix:** `accessorFn` on both columns now returns `?? null` (was `?? undefined`), so the undefined-placement branch is skipped and `nullsLastSortingFn` sees every missing value. Cell `getValue` types updated to `string | null`; the JSDoc on `nullsLastSortingFn` records why. The plan said to keep the accessors byte-identical; this change was required for the comparator to take effect and keeps the acceptance criterion (no `sortUndefined` code line).
- **Files modified:** `frontend/src/features/roster/columns.tsx`
- **Commit:** `75e781db`

**Total deviations:** 1 auto-fixed (1 bug). **Impact:** none on scope; the plan's mechanism (comparator plus pinned tiebreak) is unchanged.

## Issues Encountered

None beyond the deviation above.

## Human check queued (not run by the executor)

D-128-07, for 128-UAT.md at `/gsd-verify-work`. WHERE: `http://localhost:5173/roster`, logged in as the manager, Chrome DevTools device toolbar at 360x740, then responsive mode at exactly 768px. (1) At 360px look at each card's pill row (Edit, Deactivate or Reactivate, Get Link, divider, Delete) for an active and a deactivated player. (2) At 768px look at each row's Actions cell where the pills wrap. (3) At 360px scroll sideways. Expected: wherever a row wraps, the divider and Delete sit on the same line, divider first; no line ends on a lone divider; spacing between divider and Delete looks as before; no horizontal scroll at 360px (ROST-20).

## Known Stubs

None.

## Threat Flags

None. T-128-03 (sort order for players with no activity) is mitigated by S3-S6; T-128-04 (destructive action without confirm on the card stack) is mitigated by the per-button RosterPage tests, red-checked against no-op card-stack handlers; T-128-SC accepted (no packages installed).

## User Setup Required

None.

## Next Phase Readiness

Ready for plan 128-03 / 128-04. Plan 128-04 can find the fixing commits by grepping `124 IN-01` (`75e781db`), `124 IN-04` and `124 IN-05` (`fe10460e`).

## Self-Check: PASSED

Modified files exist; commits `75e781db` and `fe10460e` are ancestors of HEAD; the frontend gate was green.

---
*Phase: 128-address-tech-debt-v6-0-review-residuals*
*Completed: 2026-10-23*
