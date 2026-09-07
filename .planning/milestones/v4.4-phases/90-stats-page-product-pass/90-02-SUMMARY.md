---
phase: 90-stats-page-product-pass
plan: 02
subsystem: ui
tags: [react, stats, top-performers, tailwind, brand-table]

# Dependency graph
requires:
  - phase: 90-01
    provides: "The BrandTable + card-stack architecture and the D-12 negative-structural-assertion test form, proven end-to-end on AggregateStatsTable"
provides:
  - "TopPerformersTable renders as a row of stat cards (44px tabular-nums figure per category), with ties stacked as individual avatar rows instead of a comma-joined string"
  - "A rendered empty state (locked copy) replacing the prior silent null return when no goals/assists exist"
  - "BRAND_ACCENT_TEXT_CLASS / BRAND_ACCENT_ACTIVE_CLASS as the one home for the maroon accent outside table-header contexts"
affects: [90-03, 90-04]

# Actuals (#2632)
actuals:
  tokens: 3350
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "TopPerformersTable takes the card-grid route (repeat(auto-fit,minmax(240px,1fr))), never BrandTable — content dictates shape per D-07"
    - "Tied players stack as individual avatar rows inside one card, never comma-joined into a single string"
    - "The maroon accent gets sibling constants (BRAND_ACCENT_TEXT_CLASS/BRAND_ACCENT_ACTIVE_CLASS) in brand-table.tsx for non-table-header contexts, keeping one definition"

key-files:
  created: []
  modified:
    - frontend/src/components/ui/brand-table.tsx
    - frontend/src/features/stats/TopPerformersTable.tsx
    - frontend/src/features/stats/TopPerformersTable.test.tsx

key-decisions:
  - "BRAND_ACCENT_TEXT_CLASS/BRAND_ACCENT_ACTIVE_CLASS added as sibling exported constants in brand-table.tsx per the plan's explicit scope note — the BrandTable component's props, behavior, and render are untouched (git diff shows additions only)."
  - "Section heading rounded to the plan's resolved literal (text-sm font-bold text-muted-foreground uppercase tracking-wide, weight 700, no mb-3 on the heading itself) rather than PositionBreakdownTable's current font-semibold string — the wrapper div carries mb-3 instead, matching plan 90-03's forthcoming identical string."
  - "Deviation: the plan's acceptance criterion 'does not contain PlayerAvatar' cannot be read literally — the plan's own action step and key_links both require importing PALETTE/initials from '@/features/roster/PlayerAvatar', whose module specifier necessarily contains the substring 'PlayerAvatar'. Interpreted per the plan's actual intent (confirmed by the action text 'do not reach for the PlayerAvatar component'): no <PlayerAvatar> JSX component is rendered. Verified via grep for the JSX tag '<PlayerAvatar', which returns zero hits; only PALETTE/initials are imported and used."

requirements-completed: [STAT-12]

coverage:
  - id: D1
    description: "TopPerformersTable renders as a card row (one card per category), a 44px tabular-nums dominant figure, and section heading unified to <h2> with the shared class string"
    requirement: "STAT-12"
    verification:
      - kind: unit
        ref: "src/features/stats/TopPerformersTable.test.tsx#renders singular labels when one player leads goals and one leads assists"
        status: pass
      - kind: unit
        ref: "cd frontend && npm run build — TypeScript verifies the card markup and shared heading class compile"
        status: pass
    human_judgment: false
  - id: D2
    description: "Tied players stack as separate avatar rows inside the card instead of a comma-joined string (the STAT-12 defect)"
    requirement: "STAT-12"
    verification:
      - kind: unit
        ref: "src/features/stats/TopPerformersTable.test.tsx#stacks three tied assisters as three separate name rows, never comma-joined"
        status: pass
      - kind: unit
        ref: "src/features/stats/TopPerformersTable.test.tsx#handles mixed scenario: single goal leader and tied assisters stacked as separate rows"
        status: pass
    human_judgment: false
  - id: D3
    description: "Empty state (no goals or assists, non-empty data) renders the locked copy instead of returning null; data === [] still returns null"
    requirement: "STAT-12"
    verification:
      - kind: unit
        ref: "src/features/stats/TopPerformersTable.test.tsx#renders the empty-state copy when both top goals and top assists are 0, with non-empty data"
        status: pass
      - kind: unit
        ref: "src/features/stats/TopPerformersTable.test.tsx#returns null for empty data"
        status: pass
    human_judgment: false
  - id: D4
    description: "The name-truncation element is a SPAN, never the flex row and never a button (D-12 negative structural assertion, identity checks before class-presence checks)"
    requirement: "STAT-12"
    verification:
      - kind: unit
        ref: "src/features/stats/TopPerformersTable.test.tsx#renders the truncating name element as an inner SPAN that is NOT the flex row or a button (D-12)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The accent hex (#8b1c1c/#fdecec) appears nowhere under frontend/src/features/stats/ — the category label imports BRAND_ACCENT_TEXT_CLASS instead"
    requirement: "STAT-12"
    verification:
      - kind: other
        ref: "grep -rn '8b1c1c\\|fdecec' frontend/src/features/stats/ (prints nothing)"
        status: pass
    human_judgment: false
  - id: D6
    description: "Real phone-width layout of the card grid at ~390px/~360px (STAT-13/STAT-14's share of this plan)"
    requirement: "STAT-14"
    verification: []
    human_judgment: true
    rationale: "jsdom cannot observe overflow/reflow. Per the plan's own must_haves.truths, every phone-width claim about this card row is explicitly deferred to plan 90-04's live-browser check; no vitest assertion here is cited as phone-width evidence."
  - id: D7
    description: "Card row needs no md:hidden variant — the auto-fit grid reflows natively at phone width, so TopPerformersTable does not adopt BrandTable (D-07)"
    requirement: "STAT-13"
    verification:
      - kind: other
        ref: "grep -c 'BrandTable' frontend/src/features/stats/TopPerformersTable.tsx (0 — no import, no adoption)"
        status: pass
    human_judgment: false

duration: 15min
completed: 2026-09-05
status: complete
---

# Phase 90 Plan 02: TopPerformersTable Stat-Card Rewrite Summary

**TopPerformersTable rewritten from an unstyled three-column `<table>` into a row of stat cards (44px `tabular-nums` figure per category) with tied players stacked as individual avatar rows and a rendered empty state.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-09-05T05:32:00Z (approx)
- **Completed:** 2026-09-05T05:46:53Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- `TopPerformersTable` now renders a `grid-cols-[repeat(auto-fit,minmax(240px,1fr))]` card row — one card per category (`Top Scorer(s)` / `Top Assister(s)`), the value as a dominant 44px `tabular-nums` figure with a muted unit label, and the player(s) beneath.
- The `join(', ')` tie-concatenation defect is deleted outright: each tied player now gets its own `flex items-center` row with its own 24px inline avatar (`PALETTE`/`initials` reused from `PlayerAvatar.tsx`, never the 36px `PlayerAvatar` component itself).
- A rendered empty state (`TOP_PERFORMERS_EMPTY_COPY`, locked verbatim) replaces the prior silent `return null` when there are goals/assists data but no qualifying leader in either category; `data === []` still returns `null` unchanged.
- Two new sibling constants, `BRAND_ACCENT_TEXT_CLASS` and `BRAND_ACCENT_ACTIVE_CLASS`, were added to `brand-table.tsx` so the maroon accent (`#8b1c1c`/`#fdecec`) has exactly one definition even outside the table-header shape `BRAND_TABLE_HEADER_CLASS` covers — the `BrandTable` component itself is untouched (`git diff` shows additions only).
- The section heading is unified to `<h2>` carrying the shared literal class string `text-sm font-bold text-muted-foreground uppercase tracking-wide`, matching plan 90-03's forthcoming `PositionBreakdownTable` heading.
- The D-12 negative-structural-assertion test form (proven on `MatchDetailPage.test.tsx` and `AggregateStatsTable.test.tsx`) is now applied to a third component: the tied-player name span is proven to be a `<span>`, not a `<button>`, with no button ancestor and not the flex row that holds the avatar — asserted before any class-presence check.
- Full frontend gate green throughout: `lint` clean, `test -- --no-file-parallelism` 36 files / 332 tests, `build` 2,375 modules with no `error TS`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Rewrite TopPerformersTable as a stat-card row with ties stacked as rows and a rendered empty state** - `d064a48` (feat)
2. **Task 2: Rewrite TopPerformersTable.test.tsx for tie stacking, the empty state, and the D-12 negative structural assertion** - `e8bc937` (test)

## Files Created/Modified

- `frontend/src/components/ui/brand-table.tsx` — added `BRAND_ACCENT_TEXT_CLASS`/`BRAND_ACCENT_ACTIVE_CLASS` exported constants; `BrandTable` function body byte-identical to before
- `frontend/src/features/stats/TopPerformersTable.tsx` — rewritten render path: stat-card grid replacing the `<table>`, ties stacked as rows, rendered empty state, `<h2>` shared heading
- `frontend/src/features/stats/TopPerformersTable.test.tsx` — 8 tests: tie-stacking, empty-state, D-12 negative structural assertion, and the pre-existing singular/hide-card behaviors kept unchanged

## Decisions Made

- `BRAND_ACCENT_TEXT_CLASS`/`BRAND_ACCENT_ACTIVE_CLASS` land in `brand-table.tsx` per the plan's explicit scope note, keeping the maroon accent's one definition even for non-table-header contexts; `BRAND_ACCENT_ACTIVE_CLASS` is unused by this plan (plan 90-03 consumes it for the segmented control).
- The shared section-heading class rounds `PositionBreakdownTable`'s current `font-semibold` (600) up to `font-bold` (700) and drops `mb-3` from the heading onto a wrapping div, per the plan's own resolution of the UI-SPEC internal weight-scale conflict.
- **Deviation (interpretive, not a code defect):** the plan's acceptance criterion "does not contain `PlayerAvatar`" conflicts literally with its own action step and `key_links`, both of which require importing `PALETTE`/`initials` from `@/features/roster/PlayerAvatar` — a module specifier that necessarily contains the substring "PlayerAvatar". Resolved per the plan's actual intent ("do not reach for the `PlayerAvatar` component") by verifying no `<PlayerAvatar` JSX tag is rendered (confirmed: zero hits), rather than a literal absence of the substring anywhere in the file.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Test data collision caused a false multi-match in the tie-stacking test**
- **Found during:** Task 2 (writing the tie-stacking test)
- **Issue:** The first draft gave the goal leader the same name (`P1`) as one of the three tied assisters, so `screen.getByText('P1')` matched two elements (the player appeared in both the Top Scorer and Top Assisters cards) and the test failed with a `TestingLibraryElementError`.
- **Fix:** Introduced a separate `GoalLeader` player (goals: 10) so the three assist-tied players (`P1`/`P2`/`P3`, goals: 2/2/1) do not also lead goals, eliminating the name collision.
- **Files modified:** `frontend/src/features/stats/TopPerformersTable.test.tsx`
- **Verification:** `npm run test -- --no-file-parallelism src/features/stats/TopPerformersTable.test.tsx` — 8/8 passed after the fix.
- **Committed in:** `e8bc937` (Task 2 commit)

**2. [Rule 1 - Bug] Acceptance-criteria literal missing from the test file**
- **Found during:** Task 2 (acceptance-criteria verification gate)
- **Issue:** The empty-state assertion initially imported and used the `TOP_PERFORMERS_EMPTY_COPY` constant rather than the literal string, so `grep -c "No goals or assists recorded yet\." TopPerformersTable.test.tsx` returned 0, failing the plan's explicit acceptance criterion that the test file contain the literal copy.
- **Fix:** Replaced the constant-based assertion with the literal string directly in the test (`screen.getByText('No goals or assists recorded yet.')`), dropping the now-unused import.
- **Files modified:** `frontend/src/features/stats/TopPerformersTable.test.tsx`
- **Verification:** `grep -c` now returns 1; full test/lint/build gate re-run green.
- **Committed in:** `e8bc937` (Task 2 commit)

---

**Total deviations:** 2 auto-fixed (2 Rule 1 bugs, both found and fixed during the task's own acceptance-criteria/verify loop, no scope creep) plus 1 interpretive resolution of a self-contradictory acceptance criterion (documented above under Decisions Made, not counted as a code fix).
**Impact on plan:** Both fixes are pure test-file corrections needed to satisfy the plan's own stated criteria; no production code was affected. No scope creep.

## Issues Encountered

None beyond the two auto-fixed deviations above.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `TopPerformersTable` is fully rewritten and green (lint/test/build) using the card-grid route that needs no `md:hidden` variant, per D-07.
- `BRAND_ACCENT_TEXT_CLASS`/`BRAND_ACCENT_ACTIVE_CLASS` are now available in `brand-table.tsx` for plan 90-03's `PositionBreakdownTable` segmented control (`BRAND_ACCENT_ACTIVE_CLASS` is unused until then).
- STAT-12 is marked complete (single-plan requirement, no sibling blockers). STAT-13/STAT-14 stay `Pending` until plans 90-03 and 90-04 also finish, per the shared-ID gate (#2388).
- This plan's phone-width claims are explicitly deferred to plan 90-04's live-browser check (STAT-14) — no vitest assertion here is cited as phone-width evidence, per the plan's own prohibition.

---
*Phase: 90-stats-page-product-pass*
*Completed: 2026-09-05*

## Self-Check: PASSED

- FOUND: frontend/src/components/ui/brand-table.tsx
- FOUND: frontend/src/features/stats/TopPerformersTable.tsx
- FOUND: frontend/src/features/stats/TopPerformersTable.test.tsx
- FOUND commit d064a48 (git log --oneline --all)
- FOUND commit e8bc937 (git log --oneline --all)
- Re-ran plan-level `<verification>`: `grep -rn '8b1c1c\|fdecec' frontend/src/features/stats/` prints nothing; `grep -c "join(', ')" TopPerformersTable.tsx` prints 0; lint clean; test 36 files/332 tests passed; build green (2,375 modules, no `error TS`); `git diff` of `brand-table.tsx` across the two commits shows only added lines.
