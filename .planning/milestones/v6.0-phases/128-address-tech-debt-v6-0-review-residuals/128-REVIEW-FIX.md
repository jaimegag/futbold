---
phase: 128-address-tech-debt-v6-0-review-residuals
fixed_at: 2026-10-23T21:20:00Z
review_path: .planning/phases/128-address-tech-debt-v6-0-review-residuals/128-REVIEW.md
iteration: 1
findings_in_scope: 6
fixed: 6
skipped: 0
status: all_fixed
---

# Phase 128: Code Review Fix Report

**Fixed at:** 2026-10-23T21:20:00Z
**Source review:** .planning/phases/128-address-tech-debt-v6-0-review-residuals/128-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 6
- Fixed: 6
- Skipped: 0

`workflow.use_worktrees` is `false` in `.planning/config.json`, so every fix was edited and committed
directly on `main` (no worktree, no recovery sentinel). Nothing was pushed.

## Fixed Issues

### WR-01: Squad save leaves the match stats table stale, and the next stats save re-creates a removed player's stat row

**Files modified:** `frontend/src/features/match/useMatchMutations.ts`, `frontend/src/features/match/useMatchMutations.test.ts`
**Commit:** 68f0520b
**Applied fix:** `useUpdateSquad.onSuccess` and `useBulkReplaceEvents.onSuccess` now also invalidate
`queryKeys.stats.match(matchId)`. Two spy cases were added to the "list refresh after match changes"
block (`useBulkReplaceEvents` was added to the test's `matchesApi` mock). Red-checked: both new cases
failed against the unfixed hooks (the `match-stats` key was never invalidated), then passed after
the fix (8/8 in the file).

### IN-01: `nullsLastSortingFn` doc claims an undefined value "would never reach this comparator"

**Files modified:** `frontend/src/features/roster/columns.tsx`
**Commit:** b3ea027a
**Applied fix:** Comment-only. It now says a single undefined value is placed by TanStack's default
undefined handling before the comparator runs (first in a descending sort), which is why the accessors
map a missing value to null.

### IN-02: Tiebreak comments say it orders only "two missing values"

**Files modified:** `frontend/src/features/roster/columns.tsx`, `frontend/src/features/roster/PlayerTable.tsx`
**Commit:** ad967817
**Applied fix:** Comment-only, in both places. The tiebreak is described as ordering rows that tie on
Last appeared or Joined (equal dates or seasons, or two missing values) by jersey number ascending.

### IN-03: `buildColumns`'s `sorting = []` default silently puts missing rows first when a sort is descending

**Files modified:** `frontend/src/features/roster/columns.tsx`
**Commit:** d5c9e122
**Applied fix:** Dropped the `= []` default, so `sorting: SortingState` is required. The only caller
(`PlayerTable.tsx`) already passes it, and no test calls `buildColumns` directly. `tsc -b` is clean.

### IN-04: `useUpdateSquad` comment names only Joined

**Files modified:** `frontend/src/features/match/useMatchMutations.ts`
**Commit:** 9b10cec0
**Applied fix:** Comment-only. It now says squad rows feed Joined, and the server-side stat-row sync
on a squad save changes Last appeared and Actual Positions.

### IN-05: Sibling of 124 IN-01 left in `TournamentTable`

**Files modified:** `frontend/src/features/tournament/TournamentTable.tsx`, `frontend/src/features/tournament/TournamentTable.test.tsx`
**Commit:** 6903e25c
**Applied fix:** Replaced `sortUndefined: 'last'` and the `?? undefined` accessor with a local
`startDateSortingFn(desc)` and a `?? null` accessor. A missing date sorts last in both directions, and
ties (equal dates or both missing) fall back to name ascending in both directions. Each sign is
pre-flipped by `desc` to cancel TanStack's negation, which mirrors D-128-04. The comparator is local
to `TournamentTable.tsx` rather than shared with the roster's, because the roster's is typed
`SortingFn<Player>` and reads Player columns, so sharing it would have meant a larger refactor.
A new test pins both directions with five fixtures (an equal-date pair and a missing-date pair listed
in reverse name order, plus an earlier-dated row). Red-checked: it failed against the unfixed
comparator, which put "Same Day Zulu" before "Same Day Alpha" and "Zulu Undated" before "Alpha
Undated". It passes after the fix, and the existing null-last test still passes.

## Verification

Run in the main checkout (no worktree was used), from `/Users/jaime/workspace/futbold/frontend`:
`npm run lint && npm run build && npm run test -- --no-file-parallelism` exited 0. Build (`tsc -b &&
vite build`) was clean, and vitest reported 53 files and 673 tests passed. No backend file was changed
by these fixes, so `mvn -B test` was not run. The working tree was clean after the gate.

---

_Fixed: 2026-10-23T21:20:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
