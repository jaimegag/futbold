---
phase: 71-roster-redesign
plan: 01
subsystem: ui
tags: [sketch, design-contract, roster, tailwind, shadcn]

# Dependency graph
requires:
  - phase: 70-position-model
    provides: centralized position vocabulary (14 codes), preferred-vs-actual position derivation via statsApi.getPositionBreakdown, PositionBadge/ActualRoleBadge conventions
provides:
  - Human-approved throwaway HTML sketches of the redesigned /players roster (desktop + mobile)
  - APPROVED-SKETCH.md — binding design contract with concrete values (colors, sizes, breakpoints) for 71-02/71-03
  - Row-action pick (icon buttons) and mobile-treatment pick (card-stack, Compact A layout)
  - Refinement of 71-CONTEXT.md D-01 (maroon accent inverted onto table header, not active-row tint)
affects: [71-02, 71-03, roster-redesign React implementation]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Sketch-first design gate (SC-1) — throwaway static HTML approved by a human before any React code is written"
    - "APPROVED-SKETCH.md as the design-contract-of-record, superseding CONTEXT.md decisions it explicitly refines"

key-files:
  created:
    - .planning/phases/71-roster-redesign/sketch/roster-desktop.html
    - .planning/phases/71-roster-redesign/sketch/roster-mobile.html
    - .planning/phases/71-roster-redesign/sketch/APPROVED-SKETCH.md
  modified: []

key-decisions:
  - "Row actions: icon buttons (pencil/power/link/trash), not text buttons — chosen after side-by-side comparison (D-07)"
  - "Mobile: card-stack, Compact A layout (actions in the card's top row beside the name) — chosen over horizontal-scroll and over the vertical-action-rail variant (D-10)"
  - "D-01 refined: maroon accent moved from an active-row tint onto the table header row (#8b1c1c background); data rows stay neutral white"
  - "Avatars sized down from the first sketch pass (48px→40px desktop, 3px→2.5px ring) after human feedback"

patterns-established:
  - "Design contract precedence: APPROVED-SKETCH.md overrides 71-CONTEXT.md decisions where explicitly noted as refined"

requirements-completed: [ROST-07]

# Metrics
duration: ~15min (across two sessions, separated by the blocking human-verify checkpoint)
completed: 2026-07-20
---

# Phase 71 Plan 01: Roster Sketch & Approval Summary

**Human-approved throwaway HTML sketch of the redesigned roster — icon-button row actions and card-stack mobile (Compact A) chosen, with the header-maroon/neutral-rows visual direction recorded as the binding design contract for the React implementation plans.**

## Performance

- **Duration:** ~15 min of active execution time, spanning a blocking human-verify checkpoint (human iterated on the sketch across several revision rounds between Task 1 and Task 3)
- **Started:** 2026-07-20 (Task 1)
- **Completed:** 2026-07-21T02:54:41Z
- **Tasks:** 3/3
- **Files modified:** 3 created (all under `.planning/phases/71-roster-redesign/sketch/`)

## Accomplishments
- Built two throwaway HTML sketches (`roster-desktop.html`, `roster-mobile.html`) rendering the redesigned roster with fabricated data only, presenting both row-action treatments and both mobile treatments for comparison
- Human reviewed and iterated on the sketches through several revision rounds (committed at `4f3eefb`), converging on a header-maroon/neutral-rows visual direction that refines `71-CONTEXT.md` D-01
- Recorded the approved direction, both picks (icon buttons; card-stack Compact A), and all no-regress conventions in `APPROVED-SKETCH.md` — the SC-1 gate is satisfied and 71-02/71-03 can now proceed

## Task Commits

1. **Task 1: Build the throwaway desktop + mobile roster sketch** - `fdcc57a` (feat)
2. **(Human revision round, coordinator-committed)** - `4f3eefb` (feat) — applied approved sketch tweaks: maroon inverted onto table header, neutral data rows, tightened avatars/rows, icon-button actions confirmed, Compact A/B mobile card variants added
3. **Task 3: Record the approved design contract** - `deb0afa` (docs)

_Task 2 (checkpoint:human-verify) required no code commit — it was the blocking approval gate between Tasks 1 and 3._

## Files Created/Modified
- `.planning/phases/71-roster-redesign/sketch/roster-desktop.html` - Throwaway desktop mockup: maroon-header table, neutral rows, 40px platinum-ringed avatars, Preferred/Actual Positions columns styled per `PositionBadge`/`ActualRoleBadge` conventions, icon-button row actions
- `.planning/phases/71-roster-redesign/sketch/roster-mobile.html` - Throwaway mobile mockup: two compact card-stack layouts (Compact A chosen) at a 375px phone frame
- `.planning/phases/71-roster-redesign/sketch/APPROVED-SKETCH.md` - The design contract: approved visual direction, both picks, concrete build values, and explicit no-regress conventions for 71-02/71-03

## Decisions Made
- **Icon buttons over text buttons for row actions (D-07):** compared side-by-side in the sketch; icons chosen. Real build must add `aria-label` per icon button (the sketch only carries `title` attributes, which is insufficient for screen readers).
- **Card-stack over horizontal-scroll for mobile (D-10), Compact A layout:** actions ride in the card's top row beside the name (not a separate bottom action row, which felt too tall in the first pass) or a vertical rail (the alternate compact variant, not chosen).
- **D-01 refined — maroon moved to the table header, not an active-row tint:** the human explicitly rejected the active-row tint and the darker `#450a0a` header option, settling on `#8b1c1c` (maroon-light) as the header background with neutral white data rows. This decision is now the binding direction; `71-CONTEXT.md` D-01's original "active-row tint" description is superseded by `APPROVED-SKETCH.md`.
- **Avatars and rows tightened from the first sketch pass:** 48px→40px desktop avatars (3px→2.5px ring), row padding 18px→12px, based on human feedback that the first pass felt too tall/large.

## Deviations from Plan

None — plan executed exactly as written. The blocking checkpoint (Task 2) worked as designed: the executor stopped after Task 1, the human iterated on the sketch directly (producing commit `4f3eefb`, outside the executor's control but within the same throwaway-sketch scope defined by Task 1), and the executor resumed at Task 3 once explicit approval and both picks were relayed.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `APPROVED-SKETCH.md` is the design contract 71-02 and 71-03 must read first and implement against, including where it refines `71-CONTEXT.md` D-01.
- No React/component files were modified in this plan — `RosterPage.tsx`, `PlayerTable.tsx`, `columns.tsx`, `PlayerAvatar.tsx`, `PositionBadge.tsx`, and `ActualRoleBadge.tsx` remain untouched, exactly as scoped.
- Downstream plans must implement `aria-label`s on the icon-button row actions (not present in the throwaway sketch) and must key avatar ring/fill color off `player.id % PALETTE.length`, never `row.index`, per ROST-08.

---
*Phase: 71-roster-redesign*
*Completed: 2026-07-20*

## Self-Check: PASSED

- FOUND: `.planning/phases/71-roster-redesign/sketch/roster-desktop.html`
- FOUND: `.planning/phases/71-roster-redesign/sketch/roster-mobile.html`
- FOUND: `.planning/phases/71-roster-redesign/sketch/APPROVED-SKETCH.md`
- FOUND: `.planning/phases/71-roster-redesign/71-01-SUMMARY.md`
- FOUND commit: `fdcc57a` (Task 1)
- FOUND commit: `4f3eefb` (human revision round)
- FOUND commit: `deb0afa` (Task 3)
