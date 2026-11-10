---
phase: 94-matches-view-rework
plan: 02
subsystem: frontend/match
tags: [react, multi-select-dropdown, url-state, filtering]

# Dependency graph
requires:
  - phase: 94-01
    provides: "matchesFilter.ts (SEASON_PARAM, buildTournamentSeasonMap, seasonOfMatch, buildSeasonOptions, resolveSeasonSelection, filterMatches) and the season-scoped, URL-addressable /matches page this plan extends"
provides:
  - "Tournament MultiSelectDropdown beside Season on /matches, ANDed together and addressable via the `tournament` URL param (D-15/D-16)"
  - "tournamentOptionsForSeasons and pruneTournamentSelection in matchesFilter.ts"
  - "min-w-0 fix on the shared multi-select-dropdown.tsx trigger span (also reaches StatsPage's two selectors)"
affects:
  - "frontend/src/features/stats/StatsPage.tsx (shares the fixed trigger component, no logic change)"
  - "94-03 (the live-browser truncation/visual proof this plan defers to)"

# Actuals (#2632)
actuals:
  tokens: 4604
  tasks: 2
  commits: 2
plan_head_before: 86261a42fc1124a9bab5bc2ce894ece1f0d13fad

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Tournament options derived from the season-scoped match slice (not the raw tournament list), making zero-row options structurally impossible (E3/empty)"
    - "URL-write-time pruning: an axis change recomputes the other axis's allowed set and prunes it in the SAME setSearchParams call, no reconciliation useEffect"

key-files:
  created: []
  modified:
    - frontend/src/components/ui/multi-select-dropdown.tsx
    - frontend/src/features/match/matchesFilter.ts
    - frontend/src/features/match/MatchesPage.tsx
    - frontend/src/features/match/MatchesPage.test.tsx

key-decisions:
  - "No deviations — plan executed exactly as written, including the shared-component blast radius onto StatsPage's two selectors (T-94-06, accepted by the plan's own threat model)."

patterns-established: []

requirements-completed: [UX-15]  # shared across 94-01/94-02/94-03 — the ready-ids gate in state_updates holds this back until 94-03 also has a SUMMARY

coverage:
  - id: D1
    description: "Tournament MultiSelectDropdown renders beside Season, AND'd together, addressable via the `tournament` URL param (D-15/D-16)."
    requirement: "UX-15"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#renders both controls with Season and Tournament captions when season data exists (D-15, E1/zero-one-many)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#picking a tournament narrows the rows and the subtitle count (D-16 AND)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Tournament options are constrained to the currently selected season(s), so no offered option can ever select zero rows (E3/empty, by construction)."
    requirement: "UX-15"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#tournamentOptionsForSeasons (Task 1 behaviors, Phase 94 plan 02)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A Season change prunes an already-selected tournament id that becomes impossible, from both the rendered selection and the URL (E3/partial)."
    requirement: "UX-15"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#a bookmarked URL carrying an impossible tournament id renders the season slice unfiltered by tournament (E3/partial)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#changing the Season selection drops the now-impossible tournament id out of the URL (E3/partial)"
        status: pass
    human_judgment: false
  - id: D4
    description: "multi-select-dropdown.tsx trigger span gains min-w-0 so a long selected value can actually clip inside its flex-1 flex-item container (the CLAUDE.md truncation trap, reached by computed display rather than tag name)."
    requirement: "UX-15"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#the MultiSelectDropdown trigger span can truncate — asserts the negative"
        status: pass
    human_judgment: true
    rationale: "jsdom has no layout engine — the test proves the class list (flex-1, min-w-0, truncate) sits on the span and not the button (asserts the negative), but real visual clipping of a long selected value can only be confirmed in a live browser. Deferred to plan 03's futbold_demo pass per D-03."

duration: "~15 min"
completed: 2026-09-13
status: complete
---

# Phase 94 Plan 02: Tournament Filter Axis Summary

**Second `MultiSelectDropdown` (Tournament) added beside Season on `/matches`, options constrained to the season slice so a zero-row combination can never be built, impossible selections pruned from the URL on season change, and the shared dropdown trigger fixed to actually truncate.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-09-13T00:50Z (immediately after 94-01's completion commit)
- **Completed:** 2026-09-13T00:58Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments
- `multi-select-dropdown.tsx` trigger span gained `min-w-0`, fixing the flex-item truncation
  trap (`flex-1` alone leaves `min-width: auto`) — the same latent bug also now fixed on
  StatsPage's two existing selectors.
- `matchesFilter.ts` gained `tournamentOptionsForSeasons` (options derived from the matches
  inside the season slice, so E3/empty is true by construction, not by a runtime guard) and
  `pruneTournamentSelection` (drops ids the current option set no longer offers, preserving
  order, empty stays empty).
- `MatchesPage.tsx` renders both filters in one row (Season `w-full md:w-48`, Tournament
  `w-full md:w-64`), ANDs the two axes through the existing `filterMatches` call (D-16), and
  writes the `tournament` URL param independently while pruning it inside the Season
  `onChange` handler in the same `setSearchParams` write (E3/partial) — no reconciliation
  `useEffect`.
- `MatchesPage.test.tsx` pins every `<behavior>` row from Task 1 plus the trigger truncation
  guard, asserting the negative (the truncating span is not the flex `<button>`) since jsdom
  cannot observe real overflow.

## Task Commits

Each task was committed atomically:

1. **Task 1: Tournament axis — constrained options, pruning, and the shared trigger truncation fix** - `08c9083` (feat)
2. **Task 2: Pin the two-axis contract and the trigger class in tests** - `19f9590` (test)

**Plan metadata:** commit follows below (docs).

## Files Created/Modified
- `frontend/src/components/ui/multi-select-dropdown.tsx` - trigger span class gains `min-w-0` (one-line change, nothing else touched)
- `frontend/src/features/match/matchesFilter.ts` - added `tournamentOptionsForSeasons` and `pruneTournamentSelection`
- `frontend/src/features/match/MatchesPage.tsx` - second filter control, `handleTournamentChange`, and season-change pruning logic
- `frontend/src/features/match/MatchesPage.test.tsx` - unit tests for both new helpers, four render-level tests, and the truncation regression guard

## Decisions Made
None — plan executed exactly as written, including the accepted shared-component blast radius
onto StatsPage's two selectors (T-94-06 in the plan's own threat model).

## Deviations from Plan

None - plan executed exactly as written.

Two test-authoring adjustments were made while writing Task 2 (both within the task's own
discretion — assertion technique, not scope or behavior):
- `screen.getByText('Tournament')` collided with `MatchTable`'s sortable "Tournament" column
  header; scoped to `{ selector: 'label' }` to target the filter caption specifically.
- `MultiSelectDropdown` toggles rather than replaces a selection, so narrowing the Season
  selection from `['2025']` to `['2024']` alone (to make tournament id 3 impossible) takes two
  clicks in the test — deselect 2025 first, then select 2024 — rather than one. This is a test
  interaction detail, not a change to any production behavior described in the plan.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Frontend Gate (CLAUDE.md mandatory)

Run from `/Users/jaime/workspace/futbold/frontend`, ordinary one-shot `vitest run` form (not
`--no-file-parallelism` — the full suite was green on the first attempt with no cross-file
interference observed):

```
$ npm run lint
> frontend@0.0.0 lint
> eslint .
(no output — clean)

$ npm run test
...
 Test Files  42 passed (42)
      Tests  422 passed (422)

$ npm run build
> frontend@0.0.0 build
> tsc -b && vite build
...
✓ built in 2.05s
```

## Plan Verification Checks (all passed)

- `grep -c 'flex-1 min-w-0 truncate text-left' frontend/src/components/ui/multi-select-dropdown.tsx` → `1`
- `grep -vE '^\s*(//|\*|/\*)' frontend/src/features/match/MatchesPage.tsx | grep -c 'MultiSelectDropdown'` → `3` (one import, two rendered controls)
- `sed -n '/export interface MatchTableProps/,/^}/p' frontend/src/features/match/MatchTable.tsx | grep -cE '^\s+[a-zA-Z]+\??:'` → `6` (unchanged, D-04)
- `npm run test -- src/features/match/MatchesPage.test.tsx` → 25 passed

## Known Stubs

None. The tournament axis is fully wired end to end — no mock data, no placeholder UI.

## Threat Flags

None beyond what this plan's own `<threat_model>` already registered (T-94-05, T-94-06) — no
new surface was introduced beyond what those entries anticipated.

## Next Phase Readiness

Both filter axes are live, URL-addressable, and mutually consistent by construction. Ready for
plan 03: the live-`futbold_demo`-browser pass (D-03) that proves the truncation fix actually
clips a long value, and whatever remaining UX-15 visual/empty-state work plan 03 scopes.
`UX-15` stays `Pending`/`In Progress` in REQUIREMENTS.md until 94-03 also has a SUMMARY (shared
requirement ID across all three plans in this phase).

## Self-Check: PASSED

- FOUND: frontend/src/components/ui/multi-select-dropdown.tsx
- FOUND: frontend/src/features/match/matchesFilter.ts
- FOUND: frontend/src/features/match/MatchesPage.tsx
- FOUND: frontend/src/features/match/MatchesPage.test.tsx
- FOUND commit 08c9083 (feat(94-02): tournament filter axis + trigger truncation fix)
- FOUND commit 19f9590 (test(94-02): pin the tournament axis contract and trigger truncation guard)

---
*Phase: 94-matches-view-rework*
*Completed: 2026-09-13*
