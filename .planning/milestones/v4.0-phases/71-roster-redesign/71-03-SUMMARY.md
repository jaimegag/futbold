---
phase: 71-roster-redesign
plan: 03
subsystem: ui
tags: [react, tanstack-table, tailwind, shadcn, roster, lucide-react]

# Dependency graph
requires:
  - phase: 71-roster-redesign (71-02)
    provides: RosterPage.tsx header shell + PlayerTable.tsx maroon-inverted table container + md: breakpoint mobile scaffolding
provides:
  - Card-style, id-seeded platinum-ringed avatars (PlayerAvatar.tsx, columns.tsx)
  - Icon-button row actions with aria-labels and a separated destructive Delete (columns.tsx)
  - Restyled two-column position badges (columns.tsx)
  - Completed mobile Compact A card-stack layout (PlayerTable.tsx)
affects: []

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Card-style avatar color seed: (id >>> 0) % PALETTE.length — never row.index — applied identically on desktop table cells and mobile cards"
    - "Icon-only action buttons: shadcn Button size='icon-sm' (desktop) / 'icon-xs' (mobile) + lucide-react icons + explicit aria-label per action, title kept as a secondary hint"
    - "Row-action divider: 1px w-px h-4 bg-border span, aria-hidden, separating Delete from the other actions"

key-files:
  created: []
  modified:
    - frontend/src/features/roster/PlayerAvatar.tsx
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/PlayerTable.tsx

key-decisions:
  - "PlayerAvatar's index prop was renamed to id (not colorSeed) since the value passed is always the player's numeric id and the PALETTE/unsigned-modulo math lives entirely inside the component — a same-named id prop is the most direct interface aligned with 'card-style' seeding described in CLAUDE.md/ROST-08."
  - "Icon size chosen: Button's built-in icon-sm (size-8) variant for the desktop row and icon-xs (size-6) for the tighter mobile card, both already defined in the shared shadcn button.tsx cva config — no new size variant needed."
  - "Completed the full mobile Compact A card-stack layout in PlayerTable.tsx per the executor's mobile_seam_authority instruction, even though it falls outside 71-03-PLAN.md's stated files_modified list. 71-02-SUMMARY.md explicitly deferred this work to 71-03 ('the full Compact A layout... is 71-03's job'), and the phase's overall ROST-07 success criterion (approved redesign fully shipped) would not be met by cell-level desktop changes alone. The mobile card reuses the exact same icon set, handlers, aria-labels, and inactive-dimming convention as the desktop actions column to avoid drift between the two surfaces."
  - "Position badge gap bumped from gap-1 (4px) to gap-1.5 (6px) on both Preferred/Actual cells (desktop) to match APPROVED-SKETCH.md's .badges { gap: 6px } convention for the roomier D-06 rows; ActualRoleBadge.tsx itself needed no changes — it already satisfies the 'distinct secondary chip' requirement."
  - "Mobile card's Actual Positions row is omitted entirely (not shown with an em-dash placeholder) when a player has no derived roles, mirroring the desktop cell's D-09 silent-empty-state branch exactly rather than the sketch's illustrative em-dash — consistency with columns.tsx was prioritized over matching sketch example data verbatim."

requirements-completed: [ROST-07, ROST-08, ROST-09]

# Metrics
duration: ~20min
completed: 2026-07-22
---

# Phase 71 Plan 03: Roster Cell-Level Redesign + Mobile Compact A Summary

**Bigger platinum-ringed avatars seeded by player.id, icon-button row actions with a separated destructive Delete, restyled two-column position badges, and the completed mobile Compact A card-stack layout — closing out the full approved roster redesign (ROST-07/08/09).**

## Performance

- **Duration:** ~20 min
- **Completed:** 2026-07-22T02:12:08Z
- **Tasks:** 3 (plan) + 1 mobile-seam completion (authorized deviation)
- **Files modified:** 3

## Accomplishments
- `PlayerAvatar.tsx`: enlarged `size-8` → `size-10`, added a `ring-2 ring-[#b8b8c8]` platinum ring, and switched the fallback color seed from the `index` (row position) prop to a `player.id`-based `(id >>> 0) % PALETTE.length` computation — fixing ROST-08's card-style-vs-row.index requirement. `PALETTE`/`initials` exports unchanged.
- `columns.tsx` photo cell now passes `row.original.id` instead of `row.index`; confirmed via `grep -n "row.index" columns.tsx` returning no avatar-cell match.
- `columns.tsx` row actions replaced with lucide-react icon buttons (`Pencil`/`Power`/`Link2`/`Trash2`), each with an `aria-label` naming the action + player, `size="icon-sm"`. Delete is separated by a `w-px h-4 bg-border` divider, positioned last, and styled `text-destructive`. Handler wiring (`onEdit`/`onDeactivate`/`onReactivate`/`onGetLink`/`onDelete`) and the active/inactive Deactivate-vs-Reactivate branch are unchanged; no confirm() added/removed in columns.tsx; no `⋯` overflow menu.
- Both position columns ("Preferred Positions" / "Actual Positions") kept separate with their exact headers; cell gap bumped `gap-1` → `gap-1.5` to match the sketch's roomier-row badge spacing. `PositionBadge.tsx`'s `POSITION_GROUP`/`GROUP_CLASSES` (default/selected) and `ActualRoleBadge.tsx`'s distinct secondary-chip styling are untouched — no regression, no mismatch/diff logic added, the Actual cell's silent null-empty branch is preserved.
- `PlayerTable.tsx` mobile section: replaced 71-02's placeholder stacked-cell scaffolding with the full approved Compact A card layout — avatar + name + jersey + the four action icons in the top row, `Pref`/`Actual` labeled position rows underneath, `icon-xs`-sized icon buttons reusing the identical handler/aria-label set as desktop, and the exact same `opacity-60 bg-muted/30` + `opacity-50 line-through pointer-events-none` inactive-dimming convention as the desktop table.
- `PlayerTable.test.tsx` required no changes — its original assertions (Name header button, "#" default `aria-sort="ascending"`, photo header no button) all still pass, since none of the desktop column headers or structural identifiers changed.

## Task Commits

Each task was committed atomically:

1. **Task 1: Bigger platinum-ringed avatar seeded by player id** - `d0e1b70` (feat)
2. **Task 2: Approved row-action presentation with destructive Delete + confirm() guards** - `61aed08` (feat)
3. **Task 3: Restyle the two position columns without regressing badge conventions** - `4f04284` (feat)
4. **Mobile seam completion: full Compact A card-stack layout** - `dec62b6` (feat, authorized deviation — see Deviations)

**Plan metadata:** (this commit) `docs(71-03): complete roster cell-level redesign plan`

## Files Created/Modified
- `frontend/src/features/roster/PlayerAvatar.tsx` - `size-10` + platinum ring, `id`-seeded color (`(id >>> 0) % PALETTE.length`), `PALETTE`/`initials` exports unchanged
- `frontend/src/features/roster/columns.tsx` - avatar cell passes `row.original.id`; row actions are icon buttons with aria-labels + separated destructive Delete; position-cell badge gap tightened for roomier rows
- `frontend/src/features/roster/PlayerTable.tsx` - mobile `md:hidden` section rebuilt as the full Compact A card-stack (avatar/name/jersey/actions top row + Pref/Actual position rows), matching desktop's inactive-dimming and action-handler conventions exactly

## Decisions Made
See `key-decisions` in frontmatter for the `id` prop naming, icon size-variant choice, mobile-seam authorization rationale, badge-gap sizing, and Actual-row empty-state handling.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 / explicitly authorized] Completed the mobile Compact A card-stack layout in PlayerTable.tsx**
- **Found during:** After Task 3, before writing this SUMMARY
- **Issue:** `71-03-PLAN.md`'s `files_modified` list only includes `PlayerAvatar.tsx`, `columns.tsx`, `ActualRoleBadge.tsx`, and `PlayerTable.test.tsx` — it does not list `PlayerTable.tsx`. However, `71-02-SUMMARY.md` explicitly deferred the full Compact A mobile card layout to this plan ("the full Compact A layout... requires editing columns.tsx cell renderers and is deferred to 71-03"), and this plan's own success criteria include ROST-07 ("cell-level redesign completes the approved roster redesign") which is a mobile+desktop requirement per `APPROVED-SKETCH.md`.
- **Fix:** Per the executor's explicit `mobile_seam_authority` instruction, replaced the `md:hidden` placeholder (stacked existing table cells) in `PlayerTable.tsx` with the full approved Compact A layout: avatar+name+jersey+inline action icons in the top row, `Pref`/`Actual` labeled position rows underneath, ~identical icon set/handlers/aria-labels/dimming convention to the desktop actions column.
- **Files modified:** `frontend/src/features/roster/PlayerTable.tsx`
- **Verification:** `npm run lint`, `npx vitest run src/features/roster`, `npm run build` all green after the change; full gate re-run confirmed 156/156 tests passing.
- **Committed in:** `dec62b6`

**2. [Rule 2] ActualRoleBadge.tsx left unchanged (no restyle needed)**
- **Found during:** Task 3
- **Issue:** The plan's task 3 action text allowed a "light restyle" of `ActualRoleBadge.tsx` if needed to fit the roomier rows.
- **Fix:** No changes were made — the existing `<Badge variant="secondary">` already satisfies the roomier-row spacing (spacing comes from the parent flex container's `gap-1.5`, not the badge itself) and remains visually distinct from `PositionBadge`. Documented here since the plan file listed it under `files_modified` but the file has no diff.
- **Files modified:** none (file unchanged)
- **Verification:** Visual/structural review against `APPROVED-SKETCH.md`'s `.badge.actual` styling — no gap introduced by leaving it untouched.
- **Committed in:** n/a (no change)

---

**Total deviations:** 2 (1 authorized scope-completion, 1 no-op decision)
**Impact on plan:** No unauthorized scope creep. The mobile-seam completion closes an explicitly-flagged gap between 71-02 and 71-03 rather than introducing new, undiscussed work; the ActualRoleBadge no-op simply documents that the plan's optional restyle allowance wasn't needed.

## Issues Encountered
None. The full `npm run test` (vitest run, all 21 files) passed cleanly on the first run — the CLAUDE.md-documented file-parallelism flakiness was not observed in this session, so no `--no-file-parallelism` re-run was needed.

## User Setup Required
None - no external service configuration required.

## Frontend Gate (CLAUDE.md Testing & Verification)

Ran the full mandatory gate:

```
cd frontend && npm run lint && npm run test && npm run build
```

- **Lint:** PASS (`eslint .` — no errors)
- **Test:** PASS (21 test files, 156/156 tests — `vitest run`, one-shot, single default run; no flakiness hit, so the `--no-file-parallelism` workaround was not needed)
- **Build:** PASS (`tsc -b && vite build` — type-check + production build succeeded; pre-existing >500kB chunk-size warning is unrelated to this plan)

Authoritative green: the default `npm run test` run itself (all files, all green, no isolation re-run required).

## Next Phase Readiness
- Phase 71 (roster redesign) is now feature-complete across all three plans: page shell (71-01 sketch gate → 71-02 container) and this plan's cell-level content + mobile Compact A layout.
- No blockers for phase verification/UAT. `PositionBadge`/`ActualRoleBadge` conventions, default sort, inactive dimming, and empty states all verified unchanged.

---
*Phase: 71-roster-redesign*
*Completed: 2026-07-22*

## Self-Check: PASSED

- FOUND: frontend/src/features/roster/PlayerAvatar.tsx
- FOUND: frontend/src/features/roster/columns.tsx
- FOUND: frontend/src/features/roster/PlayerTable.tsx
- FOUND: .planning/phases/71-roster-redesign/71-03-SUMMARY.md
- FOUND commit: d0e1b70
- FOUND commit: 61aed08
- FOUND commit: 4f04284
- FOUND commit: dec62b6
