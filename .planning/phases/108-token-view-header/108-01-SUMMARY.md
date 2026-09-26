---
phase: 108-token-view-header
plan: 01
subsystem: ui
tags: [react, tailwind, testing-library, vitest, jsdom]

# Dependency graph
requires: []
provides:
  - "PlayerViewHeader's asPageHeading prop (108 D-02): selects h1 vs. p for the player
    name, same class string either way"
  - "The nav control (Tournaments button / ← My Card link) always rendered on the player
    row, last child, across all three token pages"
  - "The team-name row with truncation removed, wrapping instead"
affects: [109-player-detail-pitch-view]

# Actuals (#2632)
actuals:
  tokens: 3503
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Component-level asPageHeading boolean prop selects the rendered tag (h1 vs p)
      while sharing one class string, so a shared header keeps exactly one h1 per page"
    - "Red-check discipline for jsdom-only assertions: base-restore against the phase-base
      component, then a targeted forced-mutation to isolate a negative assertion that a
      base-restore alone can't isolate"

key-files:
  created:
    - frontend/src/features/player-view/PlayerViewHeader.test.tsx
  modified:
    - frontend/src/features/player-view/PlayerViewHeader.tsx
    - frontend/src/features/player-detail/PlayerDetailPage.tsx
    - frontend/src/features/player-detail/PlayerDetailPage.test.tsx

key-decisions:
  - "Followed 108-CONTEXT.md D-01 through D-12 as scoped; no architectural deviations"
  - "PATTERNS.md's two corrections applied as written: the truncation assertion (D-11a)
    is red pre-change (not already-passing), and the nav-placement assertion (D-11c) uses
    the header's two element children rather than closest('div')"

patterns-established:
  - "asPageHeading?: boolean prop, default false, selecting h1 vs p with an identical
    class string — reusable wherever a shared component must render exactly one h1 per
    host page"

requirements-completed: [VIEW-10, VIEW-11]

coverage:
  - id: D1
    description: "On /players/{id}?token=, the player name renders as the page's only h1 (text-lg font-semibold), with a muted #N beneath it — the old dash-joined line is gone"
    requirement: VIEW-10
    verification:
      - kind: unit
        ref: "frontend/src/features/player-view/PlayerViewHeader.test.tsx#VIEW-10: with asPageHeading the player name is the only h1, at the manager heading weight, with #N beneath (D-02, D-04, D-06)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/player-detail/PlayerDetailPage.test.tsx#token layout: the player name is the page's only h1 (VIEW-10, D-02)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The nav control (Tournaments button on the token view, ← My Card link on both tournament pages) always renders as the last child of the player row, never the team row; the tournament pages keep their own h1 and get a non-heading name element with the identical class string"
    requirement: VIEW-11
    verification:
      - kind: unit
        ref: "frontend/src/features/player-view/PlayerViewHeader.test.tsx#VIEW-11: the Tournaments button sits last on the player row, after the photo and the name block, never on the team row (D-03, D-05, D-07)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/player-view/PlayerViewHeader.test.tsx#VIEW-11: the team row holds the full team name and no nav control, with no truncation class on the row or inside it (D-08, D-09, D-11)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/player-view/PlayerViewHeader.test.tsx#D-02: without asPageHeading (the two tournament token pages) the name is a p with the identical class string and the header holds no heading"
        status: pass
      - kind: unit
        ref: "frontend/src/features/player-view/PlayerViewHeader.test.tsx#D-03: the ← My Card link also sits last on the player row, never the team row"
        status: pass
    human_judgment: false
  - id: D3
    description: "Empty edges (no photo, no navLink) and boundary/precision/encoding edges (jersey #1/#99, a 2-char and a validated 100-char NFC non-ASCII name) render correctly with no truncation and no rendering-imposed length rule"
    requirement: VIEW-10
    verification:
      - kind: unit
        ref: "frontend/src/features/player-view/PlayerViewHeader.test.tsx#VIEW-10 empty edge: no photo leaves the name block and nav only; no navLink leaves the name block alone"
        status: pass
      - kind: unit
        ref: "frontend/src/features/player-view/PlayerViewHeader.test.tsx#VIEW-10 boundary, precision and encoding edges: #1 and #99 render verbatim, and 2- and 100-character names render in full with the wrap class and nothing truncated"
        status: pass
    human_judgment: false
  - id: D4
    description: "At 360px/390px in a real browser, the configured team name and a 50-character stress name display in full and wrap rather than clip, a long player name wraps in its row, and the manager/session-viewer layouts are visually unchanged (D-10, SC-3, SC-4)"
    requirement: VIEW-11
    verification: []
    human_judgment: true
    rationale: "jsdom has no layout engine and cannot observe wrapping, clipping, or horizontal overflow. This is queued as the Task 2 human-check for end-of-phase UAT (workflow.human_verify_mode: end-of-phase), not claimed as passed here."

duration: ~20min
completed: 2026-09-26
status: complete
---

# Phase 108 Plan 01: Token View Header Summary

**Token-mode header now shows the player's name as an h1-weight heading with a muted `#N` beneath it, and the Tournaments/My Card nav control moved onto the player row so the team name gets the full header width and wraps instead of truncating.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-09-26
- **Completed:** 2026-09-26
- **Tasks:** 2 completed
- **Files modified:** 4 (1 created, 3 modified)

## Accomplishments
- Added `asPageHeading?: boolean` to `PlayerViewHeader` (108 D-02): `true` on `/players/{id}?token=` renders the player name as `<h1>`; the default `false` on both tournament token pages renders a `<p>` with the identical class string, since those pages already own a page-level `<h1>`.
- Moved the `navLink` render branch from the team row to the player row, last child, `shrink-0`, for both emphases (button and link) — the team-name row never carries a nav control on any token page (D-03).
- Team-name row lost its `truncate block min-w-0` classes so it wraps instead of clipping (D-08); the player name/jersey block gained `min-w-0 flex-1` and the name element gained `break-words` so a long name wraps rather than overflows (D-05); the jersey line is now a standalone muted `#N`, identical to the manager layout's `PlayerDetailPage.tsx:181` (D-06).
- 9 new/added jsdom tests (T1–T8 in the new `PlayerViewHeader.test.tsx`, plus one page-level h1 assertion in `PlayerDetailPage.test.tsx`) pin the full contract: the h1/non-heading split, nav placement on both emphases, no truncation class anywhere in the team row, the empty edges (no photo, no navLink), and the boundary/precision/encoding edges (`#1`/`#99`, a 2-char name, and a validated 100-character NFC non-ASCII fixture).
- Every new assertion was proven red before being trusted: Task 1's red-first run (4 failed, 5 passed) against the pre-change header and page; Task 2's base-restore run (7 failed, 0 passed) against the phase-base component; and a forced-h1 mutation (1 failed, 6 passed) isolating T5's no-heading negative, which a plain base-restore can't isolate on its own.
- Full CLAUDE.md frontend gate green: `npm run lint`, `npm run test` (45 files, 536 tests — green on the first parallel run, no `--no-file-parallelism` rerun needed), `npm run build` (2,378 modules, no `error TS`).
- Scope confirmed exactly: only the four `files_modified` files differ from the phase base commit (`05475b697d5bcc2583a8a36abf385dc89a4ebb64`) across `frontend/` and `backend/`. No UI-SPEC produced (D-12, waived at context time).

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end token header rework (call site, component, red-first tests)** - `11be9092` (feat)
2. **Task 2: Tournament-page variant, edge tests, red-checks, full gate** - `4d579f58` (test)

_Note: no separate plan-metadata commit was made prior to this SUMMARY; STATE.md/ROADMAP.md updates and this SUMMARY are committed together below per the final_commit step._

## Files Created/Modified
- `frontend/src/features/player-view/PlayerViewHeader.tsx` - Reworked: `asPageHeading` prop, team row flattened and de-truncated, player row now holds photo → name/jersey block → nav control
- `frontend/src/features/player-view/PlayerViewHeader.test.tsx` - New: 7 tests (T1–T3, T5–T8) covering the h1/non-heading split, nav placement, truncation-negative, and empty/boundary/precision/encoding edges
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` - One line added: `asPageHeading` on the token-branch `PlayerViewHeader` call
- `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` - One test added (T4): the token layout's only h1 is the player name

## Decisions Made
- Followed 108-CONTEXT.md D-01 through D-12 exactly as scoped; no architectural deviations or Rule 4 escalations were needed.
- Adopted both corrections from 108-PATTERNS.md's interfaces block: the truncation assertion (D-11a) was proven red pre-change rather than assumed already-passing, and the nav-placement assertion (D-11c) identifies the header's two element children directly instead of `closest('div')`.
- Used `unmount()` (returned from `render()`) rather than manual DOM removal between multiple `renderHeader()` calls within a single test (T5, T7, T8), since `screen`-level queries operate on the whole `document.body` and the project's `vitest.config.ts` has `setupFiles: []` (no automatic RTL cleanup between calls within one test).

## Deviations from Plan

None - plan executed exactly as written. No Rule 1/2/3 auto-fixes were needed; no Rule 4 architectural escalation.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- VIEW-10 and VIEW-11 are fully covered by automated jsdom tests. **Success criteria 3 and 4 (the real-browser 360px/390px pass — D-10) are explicitly NOT proven here** — jsdom cannot observe wrapping, clipping, or horizontal scroll. This is queued as a human-check for `/gsd-verify-work`, per `workflow.human_verify_mode: end-of-phase`.
- Per CLAUDE.md's "Phase completion is NOT automatic" rule and this plan's own `<output>` block: the phase is not complete until the D-10 human-check passes in `/gsd-verify-work`, after which the ROADMAP checkbox must be confirmed by hand. No pending todo carries `resolves_phase: 108`.
- Phase 109 (VIEW-12/13/14) touches different files (`PlayerDetailPage.tsx`'s `activeView` state, `PositionBreakdownTable.tsx`) and has no dependency on this plan's changes.

## Self-Check: PASSED

All 4 files_modified paths and this SUMMARY.md exist on disk; both task commits (`11be9092`, `4d579f58`) verified present in `git log --oneline --all`.

---
*Phase: 108-token-view-header*
*Completed: 2026-09-26*
