---
phase: 76-match-events-timeline
plan: 04
subsystem: ui
tags: [react, match-events, mobile, responsive, tailwind]

# Dependency graph
requires:
  - phase: 76-match-events-timeline
    plan: 03
    provides: "MatchEventsSection (mode toggle) and MatchEventTable manager-edit-only with onDirtyChange + canWrite null-guard"
provides:
  - "MatchEventTable with a single set of per-field control definitions (EventTypeSelect, EventPlayerField, EventMinuteInput, EventConditionalField, RemoveEventButton) shared by the desktop table and a new below-md card stack"
  - "A below-md sticky bottom action bar (Add event / Save events) so the commit action stays reachable while scrolling a long event list on mobile"
  - "MatchEventTable's first test file (11 tests) covering the viewer guard, card-stack structure, per-type conditional fields, action row and unchanged substitution validation"
affects: []

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Single-definition per-field controls with a fullWidth prop, rendered by both a hidden md:block table and an md:hidden card stack — extends the Phase 75 responsive-branch convention to a component whose cells are live form controls, not static text"
    - "First bottom-anchored sticky bar in the codebase (sticky bottom-0 z-10, reset to static via md: variants) — CardsPage's precedent was top-anchored (sticky top-16)"

key-files:
  created:
    - frontend/src/features/match/MatchEventTable.test.tsx
  modified:
    - frontend/src/features/match/MatchEventTable.tsx

key-decisions:
  - "D-13/D-14/D-15/MATCH-10 implemented exactly as specified in APPROVED-SKETCH.md and 76-CONTEXT.md — none re-opened or re-derived"
  - "The remove control renders full width inside a card (per the plan's explicit 'every one of them full width' instruction for Task 2), differing from the sketch mockup's right-aligned small button — a Claude's-discretion visual choice within the locked structural/behavioral contract"
  - "No min-width added anywhere in the file; the card stack is the sole resolution to the pre-existing overflow-x-auto-with-no-min-width squeeze defect"

requirements-completed: [MATCH-10]

# Metrics
duration: ~55min active work
completed: 2026-08-01
---

# Phase 76 Plan 04: Mobile Edit-Grid Card Stack and Sticky Action Bar Summary

**MatchEventTable's edit grid now renders a below-md stacked card per event (full-width Type/Player/Minute/conditional/Remove controls sharing one definition with the desktop table) plus a sticky bottom Add/Save action bar, closing MATCH-10 and Phase 76's last requirement.**

## Performance

- **Duration:** ~55 min active work
- **Tasks:** 3 (Task 1 control extraction + desktop-only wrapper, Task 2 card stack + sticky bar, Task 3 first test file)
- **Files modified:** 1 (`MatchEventTable.tsx`)
- **Files created:** 1 (`MatchEventTable.test.tsx`)

## Accomplishments

- Extracted five single-definition field components — `EventTypeSelect`, `EventPlayerField`
  (including the substitution "On:" prefix and `GuestLabel` fallback), `EventMinuteInput`,
  `EventConditionalField` (own-goal checkbox + assist select for GOAL, "Off:" select for
  SUBSTITUTION, `null` for cards), and `RemoveEventButton` — each accepting a `fullWidth` flag.
  `PlayerSelect` gained the same `fullWidth` prop. The desktop table and the new mobile card
  stack call the identical component functions with only `fullWidth` differing, so the two
  renderings cannot drift apart (the exact failure D-14 exists to prevent).
- Wrapped the existing `<table>` in `hidden md:block overflow-x-auto` — it now renders only at
  `md` and above. No `min-width` was added; `grep -c 'min-w-\['` on the file is 0. The squeeze
  defect (`overflow-x-auto` with no `min-width`) is resolved by the card path replacing the
  table entirely below `md`, not by widening it.
- Added a `md:hidden space-y-2` card stack (`data-testid="event-cards"`) rendering one
  `bg-white rounded-md border p-3` card per event: labeled Type/Player/Minute fields, the
  conditional field for that event type, the per-row validation message, and a full-width
  Remove control — every control full width, matching MATCH-10's "no fixed-width control
  overflowing the viewport." Same "No events recorded yet." empty-state copy as the desktop
  branch (mirrors the Phase 75 `MatchTable`/`TournamentTable` precedent of duplicating the
  empty message across both branches).
- Made the single action row (Add event / Save events / mutation error) a `sticky bottom-0
  z-10` bar below `md` (solid background, top border, negative margins spanning the page's
  `px-4` gutter), resetting to today's static inline row at `md` and above via `md:` variants.
  No duplicated buttons — `grep -c 'Save events'` is 1. This is the first bottom-anchored
  sticky bar in the codebase; the only precedent (`CardsPage.tsx:92`) is top-anchored, and
  `.planning/milestones/v2.4-phases/33-cards-page-sticky-fix/33-CONTEXT.md` was read first for
  the z-index ladder (`AppNav` 20, control bars 10, Radix overlays 50) and the `top-16`
  hardcoding rationale before writing this.
- Created `MatchEventTable.test.tsx` (this component had no test file before this plan) — 11
  tests covering: the `canWrite=false` → renders-nothing guard (76-03 defence in depth); the
  card stack holding exactly one card per event; every card exposing Type/Player/Minute/Remove
  controls; a GOAL card exposing the own-goal checkbox + assist field while YELLOW_CARD exposes
  neither; a SUBSTITUTION card exposing the Off field; the desktop table and card branch
  agreeing on event count (both mounted in jsdom regardless of viewport, per the house
  responsive-branch convention); the action row's Add/Save rendering and disabled-before-edit
  state; the unchanged substitution validation message (`mutateSpy` never called when
  validation fails); and `onDirtyChange` firing `true` after a field edit.
- `useBulkReplaceEvents` mocked as a controllable stub (`mutate` spy, `isPending`/`isError`
  false) per the plan's interface guidance, so the save path is observable without a network
  layer or real mutation timing.
- Frontend gate green: `npm run lint` (0 errors), `npm run build` (tsc + vite clean),
  `npx vitest run --no-file-parallelism` — **32 files / 270 tests**, 0 failures (baseline
  entering this plan: 31 files / 259 tests; this plan added 1 file / 11 tests).
- `git diff --stat frontend/package.json frontend/package-lock.json` is empty — no package
  installs in this plan.

## Task Commits

Each task was committed atomically:

1. **Task 1: Extract the per-field controls and make the table branch desktop-only** — `c07ca4f` (feat)
2. **Task 2: Add the below-md card stack and the sticky action bar** — `8c64c14` (feat)
3. **Task 3: Cover both layouts and the unchanged validation with tests** — `e4c4a4a` (test)

**Plan metadata:** (this commit, following SUMMARY.md)

## Files Created/Modified

- `frontend/src/features/match/MatchEventTable.tsx` — five single-definition control
  components extracted, desktop table wrapped `hidden md:block`, below-md card stack added,
  action row made a responsive sticky-bottom bar. Net across Tasks 1-2: +332/-156 lines.
- `frontend/src/features/match/MatchEventTable.test.tsx` — new, 269 lines, 11 tests.

## Decisions Made

- Implemented D-13, D-14, D-15 and MATCH-10 exactly as locked in `APPROVED-SKETCH.md` and
  `76-CONTEXT.md` — none re-opened or re-derived.
- The mobile card's Remove control renders full width (a block-level destructive button)
  rather than the sketch mockup's small right-aligned button — the 76-04-PLAN.md task text
  explicitly said "every one of them full width" including the remove control, and this is
  called out as Claude's discretion on exact visual treatment within the locked structural
  contract (aria-label, single definition, and behavior are unchanged).
- Kept the literal `w-36`/`w-40`/`w-20` table-width classes in the shared components' ternaries
  (gated behind `fullWidth`) rather than trying to eliminate the strings from the file entirely
  — they only ever apply when `fullWidth` is falsy (i.e., only from the desktop table's call
  sites), so no card control is ever fixed-width at runtime.
- Two doc comments were reworded during Task 1/2 verification because they accidentally
  contained the literal grep-targeted strings (`aria-label="Remove event"` and `top-16`) as
  prose, which would have failed the plan's exact-count automated checks despite the actual
  JSX being correct — reworded without changing any code behavior.

## Deviations from Plan

None — plan executed exactly as written. No Rule 1/2/3 auto-fixes were needed. Two minor
in-flight doc-comment wording adjustments (see Decisions above) were made purely to keep the
plan's own grep-based verification scripts accurate; they did not change any rendered output,
control definition, or behavior.

## Issues Encountered

- Ran the full `npx vitest run --no-file-parallelism` gate in the background while waiting on
  other work, then returned control without a way to be notified of its completion. Corrected
  per the coordinator's guidance: committed Task 1 (already gate-verified externally), then ran
  all subsequent verification runs in the foreground for the remainder of the plan.
- Two new tests initially failed transiently because `screen.findByTestId('event-cards')`
  resolves as soon as the (always-present) container div exists, before the `useQuery` async
  fetch populates rows — not because of a real behavior bug. Fixed by using
  `findAllByPlaceholderText`/`findByRole` (which retry) instead of the synchronous `getAllBy*`
  variants at the points where the test depends on the async row population.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- MATCH-10 is closed: the events section is usable on a phone in both modes — the timeline
  (76-02) and the edit grid (here). No horizontal scroll and no fixed-width control overflowing
  the viewport in either mode.
- This was Phase 76's last requirement (MATCH-07 through MATCH-11 all closed across the four
  plans). Per the established project convention, the ROADMAP.md Phase 76 checkbox stays `[ ]`
  pending `/gsd-verify-work` (UAT) and a `/gsd-secure-phase` pass (`threats_open: 0`) — do not
  flip it to complete before both succeed.
- A manual phone check at 375px (no horizontal scrollbar, no overflowing control, "Save events"
  reachable while scrolling) is called out in the plan's `<verification>` section as a UAT-time
  check, not an automated one — carry it into Phase 76's UAT pass.

---
*Phase: 76-match-events-timeline*
*Completed: 2026-08-01*

## Self-Check: PASSED

- FOUND: `frontend/src/features/match/MatchEventTable.test.tsx`
- FOUND commit `c07ca4f` (Task 1)
- FOUND commit `8c64c14` (Task 2)
- FOUND commit `e4c4a4a` (Task 3)
- `grep -c 'min-w-\[' frontend/src/features/match/MatchEventTable.tsx` = 0 (confirmed)
- `grep -c 'aria-label="Remove event"' frontend/src/features/match/MatchEventTable.tsx` = 1 (confirmed)
- `grep -c 'Save events' frontend/src/features/match/MatchEventTable.tsx` = 1 (confirmed)
- `git diff --stat frontend/package.json frontend/package-lock.json` confirmed empty
- `git status --porcelain` confirmed clean at time of writing
