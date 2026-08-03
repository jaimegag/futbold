---
phase: 75-table-design-rollout
plan: 04
subsystem: ui
tags: [react, tailwind, tanstack-table, design-system, table-design, tournaments]

# Dependency graph
requires:
  - phase: 75-table-design-rollout (plan 02)
    provides: "BrandTable and PageShell — the shared maroon-header table shell and manager-page shell this plan's TournamentTable/TournamentPage consume"
provides:
  - "TournamentTable restyled onto BrandTable, no semantic row tint (D-12 doesn't apply to tournaments)"
  - "TournamentRowActions — Edit/Delete icon buttons (sm/xs size variants), the D-18 pattern for both /tournaments and (via 75-05) tournament detail's own heading conventions"
  - "TournamentTable mobile card-stack in the approved D-15 Candidate A shape — name + action icons on top, format badge/season/start date underneath"
  - "TournamentPage on PageShell across all three render branches at max-w-5xl (D-03/D-05)"
affects: [75-05-plan]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "TournamentRowActions mirrors PlayerRowActions' SIZE_CONFIG shape exactly (sm/xs, divider before the destructive action) since a tournament has the same Edit+Delete action pair as a player"
    - "Card name is the identical navigating <button> used by the desktop Name column (not a duplicate implementation), so keyboard focus and navigation behavior are guaranteed identical across breakpoints"

key-files:
  created:
    - frontend/src/features/tournament/TournamentRowActions.tsx
  modified:
    - frontend/src/features/tournament/TournamentTable.tsx
    - frontend/src/features/tournament/TournamentTable.test.tsx
    - frontend/src/features/tournament/TournamentPage.tsx

key-decisions:
  - "D-15 implemented verbatim as Candidate A (not re-decided): top row = name + Edit/Delete icons right-aligned; metadata row underneath = format badge + season + start date, middot-separated"
  - "D-12 confirmed not applicable to tournaments — BrandTable's default neutral-white BRAND_TABLE_ROW_CLASS is used with no rowClassName override, since tournament rows carry no semantic tint per 75-04-PLAN.md's objective note"
  - "TournamentPage's PageShell calls pass maxWidth=\"max-w-5xl\" explicitly on all three branches (rather than relying on PageShell's own max-w-5xl default) so the literal value stays visible to grep-based verification and to Tailwind's source scanner"

patterns-established: []

requirements-completed: [TBL-03, TBL-05]

# Metrics
duration: ~25min
completed: 2026-07-29
---

# Phase 75 Plan 04: Table Design Rollout — Tournaments Restyle Summary

**Restyled /tournaments onto BrandTable/PageShell with icon-button Edit/Delete actions and a mobile card-stack in the approved D-15 Candidate A shape (name + actions on top, format badge/season/date underneath).**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-07-29T01:58:00Z (approx.)
- **Completed:** 2026-07-29T02:25:56Z
- **Tasks:** 3 (all auto)
- **Files modified:** 4 (1 created, 3 modified)

## Accomplishments
- `TournamentRowActions.tsx` created — pencil=Edit, divider, trash=Delete (destructive-red), both `aria-label`led with the tournament name, `sm`/`xs` size variants mirroring `PlayerRowActions`.
- `TournamentTable.tsx` desktop table now renders through `BrandTable` (maroon header, radius-clipped shell); the text Edit/Delete buttons were replaced with `TournamentRowActions size="sm"`. Row-click navigation was never added (`onRowClick` omitted) — name-link navigation via the Name cell's `<button>` is unchanged. No `rowClassName` override — tournament rows stay neutral white per the plan's explicit note that D-12 tinting applies only to `MatchTable`/`LeagueStandingsTable`.
- Added a `md:hidden` mobile card-stack (`data-testid="tournament-cards"`) in the sketch-approved D-15 Candidate A shape: name (as the same navigating `<button>` used by the desktop Name column) + Edit/Delete icons ride the top row; the LEAGUE/CUP badge, season, and formatted start date tuck underneath as a single muted metadata line.
- `TournamentTable.test.tsx` extended to 7 tests: 3 pre-existing tests are semantically unchanged; 4 new tests cover card field rendering, card Edit/Delete invoking `onEdit`/`onDelete`, `canWrite=false` hiding both card actions, and the desktop icon buttons resolvable by accessible name via `within(screen.getByRole('table'))`.
- `TournamentPage.tsx` renders through `PageShell` at `max-w-5xl` on all three branches (loading/error/success) — the `#f8fafc` background no longer flashes unstyled on load. The page-level duplicate empty-state paragraph was removed; `TournamentTable` already renders the identical copy in both its table and card-stack empty states. The `canWrite &&` guard on "Add tournament" moved into the `actions` slot intact; the delete `confirm()` guard and its `onError` alert are unchanged.
- Full frontend gate green: `npm run lint` (0 errors), `npm run test` (26 files / 200 tests passed, up from 75-03's 196 by the 4 new `TournamentTable.test.tsx` cases), `npm run build` (tsc + vite clean).
- Scope fence verified: `git diff --quiet` confirms `SortableHeader.tsx`, `brand-table.tsx`, `PageShell.tsx`, `TournamentDetailPage.tsx`, `LeagueStandingsTable.tsx`, and `TournamentDetailPage.test.tsx` are all untouched by this plan.

## Task Commits

Each task was committed atomically:

1. **Task 1: TournamentRowActions icon buttons + TournamentTable desktop on BrandTable** - `ce4c1f6` (feat)
2. **Task 2: TournamentTable mobile card-stack + extend TournamentTable.test.tsx** - `3f84a49` (feat)
3. **Task 3: Apply PageShell to TournamentPage across all three render branches** - `63902c9` (feat)

**Plan metadata:** (this commit, docs: complete plan)

## Files Created/Modified
- `frontend/src/features/tournament/TournamentRowActions.tsx` - Edit/Delete icon buttons, `aria-label`led, `sm`/`xs` size variants (D-18)
- `frontend/src/features/tournament/TournamentTable.tsx` - Desktop table on `BrandTable`, no row tint; mobile card-stack in D-15 Candidate A shape
- `frontend/src/features/tournament/TournamentTable.test.tsx` - Added `within` import and 4 new card/table accessible-name tests; 3 pre-existing tests unchanged
- `frontend/src/features/tournament/TournamentPage.tsx` - All three render branches on `PageShell` at `max-w-5xl` (D-03/D-05); duplicate empty-state paragraph removed

## Decisions Made
- Followed the plan's interface contracts exactly for `TournamentRowActionsProps` and the unchanged `TournamentTableProps` shape — no additional props were needed.
- Implemented the D-15 Candidate A field order and styling exactly as recorded in `APPROVED-SKETCH.md` (`<Badge>LEAGUE</Badge> 2025 Spring · Mar 1, 2025`), not re-deciding between the two candidates.
- Explicitly passed `maxWidth="max-w-5xl"` on every `PageShell` call in `TournamentPage.tsx` (rather than relying on the component's own `max-w-5xl` default) so the literal class value stays visible for both grep-based verification and Tailwind's source scanner, matching the pattern `PageShell.tsx`'s own docstring recommends.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] New tests used `toBeInTheDocument()`, a jest-dom matcher not configured in this project**
- **Found during:** Task 2 test run (`npm run test`)
- **Issue:** The plan's task description implied RTL-idiomatic assertions, but this codebase has no `@testing-library/jest-dom` setup wired into vitest — every existing test file (e.g. `PlayerTable.test.tsx`) asserts presence/absence with plain Chai `toBeTruthy()`/`toBeNull()` instead. The three new tests using `.toBeInTheDocument()` failed with `Invalid Chai property: toBeInTheDocument`.
- **Fix:** Rewrote the three assertions to `toBeTruthy()` (presence) and `toBeNull()` (absence), matching the exact convention already used throughout `PlayerTable.test.tsx` and the rest of the test suite.
- **Files modified:** `frontend/src/features/tournament/TournamentTable.test.tsx`
- **Verification:** `npm run test -- src/features/tournament/TournamentTable.test.tsx` — all 7 tests pass.
- **Committed in:** `3f84a49` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 test-convention bug, resolved by matching an established project pattern)
**Impact on plan:** No scope creep — same test coverage and assertions the plan specified, just using the assertion style already standard in this codebase.

## Issues Encountered
None beyond the auto-fixed deviation above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `TournamentRowActions` establishes the same icon-button Edit/Delete pattern 75-05 can reference for `TournamentDetailPage`'s own action affordances, if any are needed there.
- `PAGE_TITLE_CLASS` (exported by `PageShell.tsx` in 75-02) remains available for 75-05's `TournamentDetailPage`, whose title sits beside a format badge and therefore renders its own heading rather than using `PageShell`'s `title` slot.
- `TournamentDetailPage.tsx` and `LeagueStandingsTable.tsx` are confirmed untouched (`git diff --quiet`), ready for 75-05 to pick up.
- No blockers. `git status --porcelain frontend/` is clean after the final commit.

---
*Phase: 75-table-design-rollout*
*Completed: 2026-07-29*

## Self-Check: PASSED

All 5 claimed files verified present on disk; all 4 commit hashes
(`ce4c1f6`, `3f84a49`, `63902c9`, `7545e51`) verified present in git log.
