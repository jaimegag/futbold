---
phase: 75-table-design-rollout
plan: 03
subsystem: ui
tags: [react, tailwind, tanstack-table, design-system, table-design, matches]

# Dependency graph
requires:
  - phase: 75-table-design-rollout (plan 02)
    provides: "BrandTable and PageShell — the shared maroon-header table shell and manager-page shell this plan's MatchTable/MatchesPage consume"
provides:
  - "MatchTable restyled onto BrandTable with the approved D-12 Retuned Pass A row tints (rgba green/red/amber at 0.05 opacity), the W/L/D badge column unchanged"
  - "MatchTable's hideTournamentColumn / hideActions column-visibility props (D-07) — the contract 75-05 (tournament detail) consumes"
  - "MatchTable mobile card-stack (D-13/D-14/D-18) — opponent + score + W/L/D badge lead, date/H-A/conditional Tournament as muted metadata, no Status field"
  - "MatchRowActions — the single Delete icon button (sm/xs size variants), the D-18 pattern for both /matches and (via 75-05) tournament detail"
  - "resultClass / resultBadgeClass exported as the single definition from MatchTable.tsx, ready for 75-05 to delete the byte-identical duplicate in TournamentDetailPage.tsx"
  - "MatchesPage on PageShell across all three render branches at max-w-6xl (D-03/D-05)"
affects: [75-05-plan]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "MatchRowActions mirrors PlayerRowActions' SIZE_CONFIG shape but renders exactly one button (no divider) since a match has only Delete today"
    - "resultClass/resultBadgeClass exported with eslint-disable-next-line react-refresh/only-export-components, following the MatchScoreboard.tsx precedent for helper functions co-located with a component"
    - "Row tint composed as a fallback expression (resultClass(...) || 'bg-white') rather than concatenation, so BrandTable's plain-join rowClassName never emits two competing background classes"

key-files:
  created:
    - frontend/src/features/match/MatchRowActions.tsx
  modified:
    - frontend/src/features/match/MatchTable.tsx
    - frontend/src/features/match/MatchTable.test.tsx
    - frontend/src/features/match/MatchesPage.tsx

key-decisions:
  - "D-12 matches-row pick (Retuned Pass A) implemented verbatim from APPROVED-SKETCH.md as arbitrary-value Tailwind classes (bg-[rgba(...)]) rather than inline style, keeping the composition consistent with the rest of resultClass's Tailwind-class return values"
  - "D-07: hideTournamentColumn/hideActions added via the same conditional-array-spread shape already used for canWrite — no auto-detection of a shared tournamentName"
  - "hideActions implemented as canWrite && !hideActions everywhere (table column, table actions cell, card action cluster) so it can only ever remove capability, never grant it — verified by a dedicated test with canWrite=true and hideActions=true"
  - "Extracted a shared formatMatchDate(matchDate) helper so the desktop Date column and the mobile card's date metadata have exactly one date-formatting implementation"

patterns-established:
  - "Icon-only row-action components for tables with a single action (only Delete, no Edit) render without a divider — MatchRowActions is the reference for any future single-action row"

requirements-completed: [TBL-02, TBL-05]

# Metrics
duration: ~20min
completed: 2026-07-28
---

# Phase 75 Plan 03: Table Design Rollout — Matches Restyle Summary

**Restyled /matches onto BrandTable/PageShell with the approved Retuned Pass A W/L/D row tints, added a mobile card-stack with icon-button Delete, and established the hideTournamentColumn/hideActions contract 75-05 consumes for tournament detail.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-07-28T22:00:00-04:00 (approx.)
- **Completed:** 2026-07-28T22:20:00-04:00 (approx.)
- **Tasks:** 3 (all auto)
- **Files modified:** 4 (1 created, 3 modified)

## Accomplishments
- `MatchRowActions.tsx` created — a single destructive-red Delete icon button with `aria-label="Delete match vs {opponent}"`, `sm`/`xs` size variants mirroring `PlayerRowActions`.
- `MatchTable.tsx` desktop table now renders through `BrandTable` (maroon header, radius-clipped shell) with `hideTournamentColumn`/`hideActions` column-visibility props (D-07), row-click navigation preserved, and the D-12 Retuned Pass A tint (`rgba(34,197,94,0.05)` / `rgba(239,68,68,0.05)` / `rgba(245,158,11,0.05)`) applied to `resultClass` — the W/L/D badge colors are untouched.
- `resultClass`/`resultBadgeClass` are now `export`ed from `MatchTable.tsx` — the single definition 75-05 will point `TournamentDetailPage.tsx` at once its byte-identical duplicate is deleted.
- Added a `md:hidden` mobile card-stack (`data-testid="match-cards"`): opponent + score + W/L/D badge lead the top row (D-13), date/H-A/conditional-Tournament tuck underneath as muted metadata, Status never renders (D-14), and the Delete action is reachable via `MatchRowActions size="xs"` (D-18, TBL-05).
- `MatchTable.test.tsx` extended to 17 tests: the previously-unscoped `getByRole('button', { name: /delete/i })` is now scoped `within(screen.getByRole('table'))`; five new card-stack tests cover rendering, no-Status, `hideTournamentColumn` (table + card), `hideActions` suppressing every Delete button even with `canWrite=true` (T-75-03-01), and the card Delete button invoking `onDelete`.
- `MatchesPage.tsx` renders through `PageShell` at `max-w-6xl` on all three branches (loading/error/success) — the `#f8fafc` background no longer flashes unstyled on load; the `canWrite &&` guard on "Add match" moved into the `actions` slot intact.
- Full frontend gate green: `npm run lint` (0 errors), `npm run test` (26 files / 196 tests passed, all 17 `MatchTable.test.tsx` cases including the 5 new ones), `npm run build` (tsc + vite clean).

## Task Commits

Each task was committed atomically:

1. **Task 1: MatchRowActions icon buttons + MatchTable desktop on BrandTable with column-visibility props** - `dec0d1f` (feat)
2. **Task 2: MatchTable mobile card-stack + update MatchTable.test.tsx** - `d5275dd` (feat)
3. **Task 3: Apply PageShell to MatchesPage across all three render branches** - `fa42054` (feat)

**Plan metadata:** (this commit, docs: complete plan)

## Files Created/Modified
- `frontend/src/features/match/MatchRowActions.tsx` - Single Delete icon button, `aria-label`led, `sm`/`xs` size variants (D-18)
- `frontend/src/features/match/MatchTable.tsx` - Desktop table on `BrandTable`; `hideTournamentColumn`/`hideActions` props (D-07); D-12 Retuned Pass A row tints via `resultClass`; mobile card-stack (D-13/D-14/D-18); `resultClass`/`resultBadgeClass` exported as the single definition
- `frontend/src/features/match/MatchTable.test.tsx` - Scoped the ambiguous Delete-button query to `within(screen.getByRole('table'))`; added 5 new card-stack/prop-gating tests
- `frontend/src/features/match/MatchesPage.tsx` - All three render branches on `PageShell` at `max-w-6xl` (D-03/D-05)

## Decisions Made
- Followed the plan's interface contracts exactly for `MatchTableProps`, `MatchRowActionsProps`, and the `resultClass`/`resultBadgeClass` export shape — no additional props were needed.
- Rendered the D-12 tint values as Tailwind arbitrary-value classes (`bg-[rgba(34,197,94,0.05)]`) rather than an inline `style` attribute, keeping `resultClass`'s return type a single class string consistent with its pre-plan shape and with `BrandTable`'s plain-string `rowClassName` contract.
- Extracted `formatMatchDate` as a small module-scope helper so the desktop Date column cell and the new card's date metadata share one implementation instead of duplicating the `format(parseISO(...))` try/catch.
- Wrapped the card's conditional Tournament name in its own `<span>` (rather than a bare text node) so it's independently queryable by RTL's `getByText` — text nodes sharing a parent with sibling text (the middot separators) aren't individually matchable otherwise.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Added `eslint-disable-next-line react-refresh/only-export-components` above the two exported helper functions**
- **Found during:** Task 1 verification (`npm run lint`)
- **Issue:** `react-refresh/only-export-components` flagged `export function resultClass` and `export function resultBadgeClass` in `MatchTable.tsx` — a component file exporting non-component functions breaks React Fast Refresh's assumption.
- **Fix:** Added the same `eslint-disable-next-line` comment already used for this exact pattern in `MatchScoreboard.tsx` (which exports `RESULT_CLASS`/`resultBadge` alongside a component) and `PlayerAvatar.tsx`/`PositionBadge.tsx`/`button.tsx`/`badge.tsx`.
- **Files modified:** `frontend/src/features/match/MatchTable.tsx`
- **Verification:** `npm run lint` returns 0 errors.
- **Committed in:** `dec0d1f` (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking lint rule, resolved via an established project precedent)
**Impact on plan:** No scope creep — the plan explicitly required exporting these two functions; the disable comment is the same mechanism already used elsewhere in the codebase for the identical situation.

## Issues Encountered
- The card's Tournament metadata initially used a bare `{' · '}{match.tournamentName}` text-node pair (mirroring the H/A middot pattern), which caused `within(cards).getByText('Spring Cup')` to fail because RTL's `getByText` requires the queried text to be an element's full normalized content, and the tournament name shared its parent `<div>` with three other text nodes. Wrapped the tournament name in its own `<span>`; all other metadata segments (date, H/A) remain bare text since no test queries them individually.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `MatchTable`'s `hideTournamentColumn`/`hideActions` props and its exported `resultClass`/`resultBadgeClass` are ready for 75-05 (tournament detail) to consume exactly per the `<interfaces>` contract this plan established.
- 75-05 will delete `TournamentDetailPage.tsx`'s byte-identical `resultClass`/`resultBadgeClass` duplicate (currently still present, confirmed via `grep -c` returning 2) and mount `<MatchTable hideTournamentColumn hideActions>` in its place.
- No blockers. `git status --porcelain frontend/` is clean after the final commit.

---
*Phase: 75-table-design-rollout*
*Completed: 2026-07-28*

## Self-Check: PASSED

All 4 claimed files verified present on disk; all 3 task commit hashes
(`dec0d1f`, `d5275dd`, `fa42054`) verified present in git log.
