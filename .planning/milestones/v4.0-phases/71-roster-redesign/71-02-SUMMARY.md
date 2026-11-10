---
phase: 71-roster-redesign
plan: 02
subsystem: ui
tags: [react, tanstack-table, tailwind, shadcn, roster]

# Dependency graph
requires:
  - phase: 71-roster-redesign (71-01)
    provides: sketch approval gate output consumed as APPROVED-SKETCH.md
provides:
  - Restyled RosterPage.tsx header shell (maroon title underline, light slate page bg)
  - Restyled PlayerTable.tsx container (maroon-inverted header row, roomier neutral data rows, md: breakpoint mobile scaffolding)
affects: [71-03-roster-redesign]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Maroon-header inversion via TableHeader/TableRow className (bg-[#8b1c1c], [&_th]:!text-[#fdecec]) rather than editing shadcn table.tsx primitives or SortableHeader.tsx"
    - "hidden md:block / md:hidden sibling containers for desktop-table vs mobile-card-stack responsive switch, both driven by the same TanStack Table row model"

key-files:
  created: []
  modified:
    - frontend/src/features/roster/RosterPage.tsx
    - frontend/src/features/roster/PlayerTable.tsx

key-decisions:
  - "Followed APPROVED-SKETCH.md's refinement of 71-CONTEXT.md D-01 (binding per plan + orchestrator instructions): maroon is header-only (#8b1c1c bg on thead, #fdecec bold text), NOT an active-row tint. Data rows stay neutral white/opacity-60-dimmed. This deviates from 71-02-PLAN.md's own task-2 action text (which still described an active-row maroon tint at rgba(139,28,28,0.04)) because that plan text predates or wasn't reconciled with the sketch-gate refinement; APPROVED-SKETCH.md and the executor's binding design_contract both explicitly say header-only maroon with no active-row tint wins."
  - "Applied a single uniform white/bold header text treatment across all columns rather than the sketch's two-tone (#fdecec body vs #ffffff for the two Positions column labels) — that level of per-column granularity requires editing columns.tsx, which is explicitly owned by 71-03 in this plan's interfaces contract."
  - "Mobile breakpoint scaffolding (md:hidden card-stack container) reuses the existing TanStack Table row/cell model stacked vertically as a placeholder — the full Compact A layout (avatar+name+jersey+inline action icons in one row, Pref/Actual position label rows) requires editing columns.tsx cell renderers and is deferred to 71-03 per this plan's explicit task-2 scope note."

requirements-completed: [ROST-07, ROST-08]

# Metrics
duration: ~15min
completed: 2026-07-20
---

# Phase 71 Plan 02: Roster Page Shell + Table Container Restyle Summary

**Maroon-inverted table header (#8b1c1c bg, light text) + maroon title underline + roomier neutral data rows + md: breakpoint mobile-card scaffolding, with sorting/dimming/empty-state behavior fully preserved.**

## Performance

- **Duration:** ~15 min
- **Completed:** 2026-07-20T03:41:37Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- RosterPage header now carries the approved maroon brand accent (3px `#8b1c1c` underline under "Roster"), on a light slate (`#f8fafc`) page background, with the "N active players · M inactive" text and all data wiring/handlers untouched.
- PlayerTable's desktop `<thead>` inverts to a maroon (`#8b1c1c`) background with bold light (`#fdecec`) header labels; data rows are tightened to `py-3` (12px vertical) cell padding and stay neutral white, with the pre-existing `opacity-60 bg-muted/30` inactive dimming preserved exactly.
- Added `md:`-breakpoint responsive scaffolding: the desktop table is wrapped `hidden md:block`, and a sibling `md:hidden` card-stack container (reusing the same TanStack Table row/cell model) renders below `md`, setting up the D-10 mobile direction for 71-03 to flesh out with the full Compact A layout.
- Default jerseyNumber-ascending sort, sortable-header keyboard access, and the empty-state message all verified unchanged via the existing PlayerTable.test.tsx suite.

## Task Commits

Each task was committed atomically:

1. **Task 1: Restyle RosterPage header + states with maroon accent** - `e09e01e` (feat)
2. **Task 2: Roomier table container, maroon header inversion, preserved behaviors + mobile treatment** - `9c36670` (feat)

**Plan metadata:** (this commit) `docs(71-02): complete roster page shell + table container plan`

## Files Created/Modified
- `frontend/src/features/roster/RosterPage.tsx` - Maroon title underline, light slate page background, loading/error states restyled; all `useQuery`/handler wiring unchanged
- `frontend/src/features/roster/PlayerTable.tsx` - Maroon-inverted `<thead>`, `py-3` roomier data-row cells, `hidden md:block` / `md:hidden` responsive split for desktop table vs. mobile card-stack scaffolding; default sort, inactive dimming, empty state, `SortableHeader` usage all preserved

## Decisions Made
- Followed `APPROVED-SKETCH.md`'s explicit refinement of `71-CONTEXT.md` D-01 over the plan's own task-2 action text: maroon is header-only, never an active-row tint (see key-decisions above for full rationale).
- Deferred the sketch's two-tone header text (white for the two Positions column labels vs. light-pink for the rest) to a uniform white/bold treatment, since precise per-column control lives in `columns.tsx` (71-03's file).
- Mobile card-stack container in this plan is intentionally minimal scaffolding (stacked existing cells), not the final Compact A visual — full mobile card content is explicitly 71-03 scope per the plan's task-2 action note.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 / binding-contract correction] Active-row maroon tint replaced with header-only maroon per APPROVED-SKETCH.md**
- **Found during:** Task 2 (PlayerTable.tsx restyle)
- **Issue:** `71-02-PLAN.md`'s task-2 `<action>` text still instructs adding "a subtle maroon active-row tint... e.g. `bg-[#8b1c1c]/[0.04]`" on active rows. However `APPROVED-SKETCH.md` (the binding design contract for this plan, approved after the plan's task text was written) explicitly states this active-row tint was rejected by the human reviewer and refines `71-CONTEXT.md` D-01 to header-only maroon inversion with fully neutral data rows. The executor's own `design_contract` instructions (system prompt) independently confirm: "Data rows stay NEUTRAL white — do NOT add a maroon active-row tint."
- **Fix:** Implemented header-only maroon (`#8b1c1c` `<thead>` background, `#fdecec` bold text) and left data rows neutral (white for active, existing `opacity-60 bg-muted/30` for inactive) — no background tint added to active rows.
- **Files modified:** `frontend/src/features/roster/PlayerTable.tsx`
- **Verification:** `PlayerTable.test.tsx` (4/4 pass), full frontend gate green.
- **Committed in:** `9c36670` (Task 2 commit)

---

**Total deviations:** 1 (contract-reconciliation, not a bug/blocker — resolving a stale instruction in the plan's task text against the newer, explicitly-binding APPROVED-SKETCH.md)
**Impact on plan:** No scope creep; this is the correct, contract-mandated visual outcome. Documented here so 71-03 and any future readers of `71-02-PLAN.md`'s literal task text know the sketch document (not the plan's task prose) is authoritative for the active-row tint question.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Frontend Gate (CLAUDE.md Testing & Verification)

Ran the full mandatory gate (not just the plan's scoped `vitest run src/features/roster*`):

```
cd frontend && npm run lint && npm run test && npm run build
```

- **Lint:** PASS (eslint . — no errors)
- **Test:** PASS (21 test files, 156/156 tests — `vitest run`, one-shot)
- **Build:** PASS (`tsc -b && vite build` — type-check + production build succeeded; pre-existing >500kB chunk-size warning is unrelated to this plan)

## Next Phase Readiness
- Page shell and table container are restyled and behaviorally verified; 71-03 can proceed to cell-level content (avatars at 40px/36px with platinum ring, icon-button row actions with `aria-label`, position badges, and the full Compact A mobile card layout) by editing `columns.tsx` on top of this container.
- No blockers. The `md:hidden` card-stack container in `PlayerTable.tsx` is ready for 71-03 to replace its placeholder per-cell stack with the full Compact A row layout.

---
*Phase: 71-roster-redesign*
*Completed: 2026-07-20*

## Self-Check: PASSED

- FOUND: frontend/src/features/roster/RosterPage.tsx
- FOUND: frontend/src/features/roster/PlayerTable.tsx
- FOUND: .planning/phases/71-roster-redesign/71-02-SUMMARY.md
- FOUND commit: e09e01e
- FOUND commit: 9c36670
