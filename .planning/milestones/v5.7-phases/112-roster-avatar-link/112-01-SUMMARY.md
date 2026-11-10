---
phase: 112-roster-avatar-link
plan: 01
subsystem: ui
tags: [react, react-router, tailwind, vitest, roster, accessibility]

requires:
  - phase: 100-roster-active-first
    provides: roster table plus phone card stack with active-first grouping and pointer-disabled deactivated name links
provides:
  - PlayerAvatarLink, a pointer-only aria-hidden Link wrapper around the unchanged PlayerAvatar
  - active-player avatars on /roster (desktop table and phone cards) open /players/{id}
  - tests A1 to A6 pinning link, one-link-per-player, deactivated and empty edges
affects: [112 UAT, roster]

actuals:
  tokens: 3034
  tasks: 2
  commits: 4
plan_head_before: 3b2cd279f860d400567b82ba8a745a555a968a39
plan_head_after: 9290b21ee1de4229a76597d4c5dae7fdd0f3de77

tech-stack:
  added: []
  patterns:
    - "Pointer-only duplicate link: aria-hidden + tabIndex -1 Link wrapping a presentational component; role queries skip it, structural queries (closest('a')) find it"
    - "Active/deactivated branch lives at each call site beside the name link's own branch, not inside the wrapper"

key-files:
  created:
    - frontend/src/features/roster/PlayerAvatarLink.tsx
  modified:
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/PlayerTable.tsx
    - frontend/src/features/roster/PlayerTable.test.tsx

key-decisions:
  - "PlayerAvatarLink takes exactly PlayerAvatar's props and renders only the link form; the active ternary sits at the two call sites"
  - "Wrapper carries align-middle (planner refinement) so a photo avatar's baseline does not grow a table cell"

requirements-completed: [ROST-13, ROST-14, ROST-15, ROST-16]

coverage:
  - id: D1
    description: "Active player's avatar on the desktop table links to /players/{id}, same href as the name link, and clicking navigates"
    requirement: ROST-13
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#A1 and #A2"
        status: pass
    human_judgment: false
  - id: D2
    description: "Active player's avatar on the phone card stack links to /players/{id} and navigates on click"
    requirement: ROST-13
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#A3"
        status: pass
    human_judgment: false
  - id: D3
    description: "Avatar link is aria-hidden with tabIndex -1; each renderer exposes exactly one role=link per player (the name)"
    requirement: ROST-14
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#A1, #A3, #A4"
        status: pass
    human_judgment: false
  - id: D4
    description: "Deactivated player's avatar has no anchor in either renderer; clicking it leaves the location at /roster"
    requirement: ROST-15
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#A5 (given teeth by mutation run M1)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Hover shifts the 2px ring to maroon with a pointer cursor and no movement; row layout unchanged at 1280, 390 and 360px"
    requirement: ROST-16
    verification:
      - kind: other
        ref: "grep -c -F ':hover [data-slot=avatar]{--tw-ring-color:#8b1c1c}' frontend/dist/assets/index-*.css returns 1"
        status: pass
    human_judgment: true
    rationale: "jsdom has no layout engine and cannot see hover or overflow; the hover cue and row heights are verified in a real browser at the end-of-phase UAT. The built-CSS rule emission is the only automated proof."

duration: 4min
completed: 2026-10-01
status: complete
---

# Phase 112 Plan 01: Roster Avatar Link Summary

**PlayerAvatarLink: an aria-hidden, tab-skipped react-router Link around the unchanged PlayerAvatar, wired for active players in the desktop roster table and phone card stack, with a maroon hover ring and six red-checked tests**

## Performance

- **Duration:** ~4 min
- **Started:** 2026-10-01T02:11:22Z
- **Completed:** 2026-10-01T02:15Z
- **Tasks:** 2
- **Files modified:** 4 (1 created, 3 modified)

## Accomplishments
- On `/roster`, an active player's avatar (photo or initials) opens `/players/{id}`, the same page as the name, in both renderers (ROST-13).
- The avatar link is `aria-hidden="true"` with `tabIndex={-1}`, so Tab and screen readers still see exactly one link per player, the name (ROST-14).
- A deactivated player's avatar renders no anchor at all in either renderer (ROST-15).
- Hover rule `:hover [data-slot=avatar]{--tw-ring-color:#8b1c1c}` is emitted in the production CSS (grep returns 1). `PlayerAvatar.tsx`, `App.tsx`, `package.json`, `package-lock.json` and the name links' class strings are unchanged.

## Task Commits

TDD cycle for both tasks, committed RED then GREEN:

1. **Task 1 (tracer, desktop):** `03bfab2e` (test) then `fa052276` (feat)
2. **Task 2 (phone cards and negatives):** `1a2df84d` (test) then `9290b21e` (feat)

**Plan metadata:** committed separately (docs: complete plan)

## Files Created/Modified
- `frontend/src/features/roster/PlayerAvatarLink.tsx` - new pointer-only Link wrapper with hover ring, transition and motion-reduce classes
- `frontend/src/features/roster/columns.tsx` - photo cell branches on `row.original.active`
- `frontend/src/features/roster/PlayerTable.tsx` - phone card avatar branches on `player.active` (size sm)
- `frontend/src/features/roster/PlayerTable.test.tsx` - describe `avatar link (ROST-13..16)` with tests A1 to A6, narrowed Radix-dialog selector, corrected `namesInOrder` comment

## Red-check evidence (quoted)

**Task 1 red-first** (`PlayerTable.test.tsx`, before the component existed): `Tests 2 failed | 25 passed (27)`.
- `FAIL ... A1: ROST-13/14 — an active player's desktop avatar links to /players/{id}, hidden from AT and Tab (D-01, D-02)` at `AssertionError: expected [] to have a length of 1 but got +0` (avatarLinks length, line 624)
- `FAIL ... A2: ROST-13 — clicking the desktop avatar opens the player page` at `AssertionError: expected [] to have a length of 1 but got +0` (line 639)

**Task 2 red-first** (desktop linked, cards not): `Tests 2 failed | 29 passed (31)`, both on the cards renderer.
- `FAIL ... A3: ... phone-card avatar links to /players/{id} and navigates on click (D-02)`: `expected [] to have a length of 1 but got +0`
- `FAIL ... A4: ... one link per player, the name, ...`: `expected [] to deeply equal [ '/players/3', '/players/4', …(1) ]`
- A5 and A6 passed by design (negatives).

**Green:** `Tests 31 passed (31)`.

**M1 (D-03 teeth)**, active condition removed at both call sites: `Tests 2 failed | 29 passed (31)`, failing A4 and A5. Restored with `git checkout --`, `git diff --quiet` clean.

**Base red-check**, `columns.tsx` and `PlayerTable.tsx` overwritten from `f6dc2a7e`: `Tests 4 failed | 27 passed (31)`, failing A1, A2, A3, A4. Restored, back to `31 passed`.

## Verification (full gate)
- `npm run lint`: clean (exit 0)
- `npm run test` (default parallelism, final result, no flake): `Test Files 46 passed (46)`, `Tests 590 passed (590)`. The `--no-file-parallelism` rerun was not needed.
- `npm run build`: green, no `error TS`
- Built-CSS grep for the hover ring rule: 1
- `git diff --name-only f6dc2a7e -- frontend backend` lists exactly the four planned files
- Name-link class strings: 1 match each, unchanged. No `group-hover` in the three roster files.

## Decisions Made
- Followed the plan: `PlayerAvatarLink` is typed as `ComponentProps<typeof PlayerAvatar>` and renders only the link form; branching stays at the call sites.
- The wrapper's `align-middle` (planner refinement of the UI-SPEC class string) is kept, per the plan's headless-Chrome probe.

## Deviations from Plan

None - plan executed exactly as written. One process choice: Task 1 and Task 2 were each committed as a separate RED (test) commit and GREEN (feat) commit, instead of one commit per task, to satisfy the committed-failing-test-first TDD instruction. Four commits rather than two.

## Issues Encountered
None.

## Known Stubs
None.

## Named residuals (not changed here)
- The 36px phone avatar tap target stays below the 44px touch guideline (REQUIREMENTS Out of Scope).
- A deactivated player's name link stays keyboard-focusable although pointer-disabled (research SUMMARY); unchanged by this phase.

## Pending: browser half of ROST-16
The hover cue (maroon ring, pointer cursor, no movement) and the layout checks (row heights at 1280px via one-liner D, or S when no active player has a photo; phone card at 390 and 360 via one-liner P) are NOT verified here. jsdom cannot see them. They are queued as the end-of-phase human check in `112-UAT.md`. No browser was opened and no server was started in this plan.

## Threat Flags
None. No new endpoint, parser, stored value or dependency. The avatar link goes to a route the name link already reaches.

## Next Phase Readiness
Plan complete. Phase 112 still needs verification and the end-of-phase browser UAT before it closes; the phase checkbox is deliberately left unticked.

---
*Phase: 112-roster-avatar-link*
*Completed: 2026-10-01*

## Self-Check: PASSED
- FOUND: frontend/src/features/roster/PlayerAvatarLink.tsx
- FOUND commits: 03bfab2e, fa052276, 1a2df84d, 9290b21e
