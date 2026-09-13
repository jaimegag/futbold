---
phase: 94-matches-view-rework
plan: 01
subsystem: frontend/match
tags: [react, react-router, tanstack-query, url-state, navigation]
dependency-graph:
  requires: []
  provides:
    - "frontend/src/features/match/matchesFilter.ts (SEASON_PARAM, TOURNAMENT_PARAM, ALL_SEASONS_VALUE, NO_SEASON_VALUE, NO_SEASON_LABEL, buildTournamentSeasonMap, seasonOfMatch, buildSeasonOptions, resolveSeasonSelection, filterMatches)"
    - "Season-scoped, URL-addressable /matches view"
    - "D-11/D-12 query-string-aware origin navigation contract"
  affects:
    - "frontend/src/features/match/MatchesPage.tsx"
    - "frontend/src/features/match/MatchTable.tsx"
    - "frontend/src/features/match/MatchDetailPage.tsx"
tech-stack:
  added: []
  patterns:
    - "Pure sibling helper module (matchesFilter.ts) instead of in-page exported helpers, to avoid react-refresh/only-export-components friction"
    - "URL query param as single source of truth for filter selection — no useState mirror (D-10)"
key-files:
  created:
    - frontend/src/features/match/matchesFilter.ts
    - frontend/src/features/match/MatchesPage.test.tsx
  modified:
    - frontend/src/features/match/MatchesPage.tsx
    - frontend/src/features/match/MatchTable.tsx
    - frontend/src/features/match/MatchTable.test.tsx
    - frontend/src/features/match/MatchDetailPage.tsx
    - frontend/src/features/match/MatchDetailPage.test.tsx
decisions:
  - "Gated the filter row on sortedRealSeasons.length > 0, not the raw seasonOptions.length — a lone '— No season' option (when every tournament carries a null season) is not a meaningful choice, and the plan's own acceptance criteria required no filter row in that case (D-09/E1-empty). Documented as a deviation below."
metrics:
  duration: "~40 minutes"
  completed: 2026-09-13
actuals:
  tokens: 7962
  tasks: 2
  commits: 2
plan_head_before: c74fa92558d44c1c1bd0c2800b01e03b61c2f0e9
status: complete
---

# Phase 94 Plan 01: Season-Scoped Matches Tracer Summary

One-liner: `/matches` now opens on the newest season via a URL-addressable `season` query
param (client-side joined against `Tournament.season`, no backend change), and the
Phase 82 origin-aware Back navigation carries that scoped URL through round-trip.

## What was built

- **`frontend/src/features/match/matchesFilter.ts`** (new, pure module, no React import):
  `SEASON_PARAM`/`TOURNAMENT_PARAM`/`ALL_SEASONS_VALUE`/`NO_SEASON_VALUE`/`NO_SEASON_LABEL`
  constants; `buildTournamentSeasonMap` (D-06 client-side join); `seasonOfMatch`;
  `buildSeasonOptions` (D-08 newest-first sort copied from `StatsPage.tsx:48`, D-07
  "— No season" bucket appended last, derived from seasons actually represented in
  matches so no option ever selects zero rows); `resolveSeasonSelection` (the three
  ordered rules: default-to-newest with the D-09 empty/zero-match fallbacks, the D-13
  explicit `all` sentinel with its EDGE/adjacency carve-out, and the unknown-value-drop
  widening rule); `filterMatches` (D-16 AND semantics, tournament axis wired but always
  empty in this plan — plan 02 supplies real values).
- **`MatchesPage.tsx`** rewritten: added a second `useQuery` on `tournamentsApi.getAll`
  for the D-06 join, `useSearchParams` for the D-10 URL-as-source-of-truth selection (no
  `useState` mirror), a Season `MultiSelectDropdown` filter row per the UI-SPEC markup,
  and `filtersAvailable` gating. The existing loading/error early-returns, `useCanWrite`,
  `useDeleteMatch`, `handleDelete`, `MatchForm` wiring are byte-identical to before.
- **`MatchTable.tsx`**: both `navigate` calls (desktop row, mobile card) now send
  `location.pathname + location.search` as `state.from` (D-11) instead of pathname alone.
- **`MatchDetailPage.tsx`**: `resolveBackTarget`'s label comparison now splits `from` on
  `?` and compares only the pathname portion (D-12); the in-app-path validation and the
  `to` value are unchanged, still operating on the full `from` string.
- **`MatchesPage.test.tsx`** (new): the Task 1 end-to-end round-trip test (render at
  `/matches` → newest season only → row click carries bare origin → change Season
  selection → URL gains `season` params → row click carries the scoped origin →
  `resolveBackTarget` maps it back under the `Matches` label), plus the Task 2 unit
  block covering every `matchesFilter.ts` rule by name.
- **`MatchTable.test.tsx`**: two new tests in the `UX-10 origin state` block asserting a
  query-carrying `/matches?season=2025` origin is carried through both the desktop row
  and mobile card navigate calls. All seven pre-existing `from:` assertions untouched.
- **`MatchDetailPage.test.tsx`**: four new `resolveBackTarget` cases — query-carrying
  matches path → `Matches` label, query-carrying tournament path → `Back` label, bare
  `/matches` no-regression check, and the protocol-relative/backslash rejection forms
  with a query string appended (proving validation still runs against the full string).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 4 resolved via acceptance-criteria — clarified `filtersAvailable` gate condition]**
- **Found during:** Task 1, implementing the filter-row gate.
- **Issue:** The plan's action text says to gate `filtersAvailable` on
  `seasonOptions.length > 0` (the full options array, including the `— No season` entry).
  But `buildSeasonOptions` appends `— No season` whenever *any* match has a null season,
  independent of whether any real season exists — so "every tournament carries a null
  season" produces `options.length === 1` (just the No-season entry), which would make
  `seasonOptions.length > 0` true. This directly contradicts the plan's own acceptance
  criterion: "With every tournament carrying a null season, no filter row renders and
  every match is listed (D-09, E1/empty)" and the UI-SPEC's E1/empty resolution ("the
  page never presents a filter control with nothing to choose").
- **Resolution:** Gated `filtersAvailable` on `sortedRealSeasons.length > 0` instead of
  the raw `seasonOptions.length`. A lone `— No season` entry offers nothing meaningful to
  choose between (selecting it is equivalent to the already-shown unscoped default), so
  it does not count as "something to choose." This satisfies every other must-have
  (E2/zero-one-many, E2/populated, the round-trip test) identically, since in every case
  where real seasons exist, `sortedRealSeasons.length > 0` and `seasonOptions.length > 0`
  agree.
- **Files modified:** `frontend/src/features/match/MatchesPage.tsx`
- **Commit:** 902f83c

No other deviations — Tasks 1 and 2 executed as specified.

## Known Stubs

None. The tracer slice is fully wired end to end (no mock data, no placeholder UI).

## Threat Flags

None beyond what the plan's own `<threat_model>` already registered (T-94-01 through
T-94-04) — no new surface was introduced beyond what those entries anticipated.

## Frontend Gate (CLAUDE.md mandatory)

Run from `/Users/jaime/workspace/futbold/frontend`, in this order, all green:

```
$ npm run lint
> frontend@0.0.0 lint
> eslint .
(no output — clean)

$ npm run test
...
 Test Files  42 passed (42)
      Tests  411 passed (411)

$ npm run build
> frontend@0.0.0 build
> tsc -b && vite build
...
✓ built in 2.05s
```

Ran the ordinary one-shot `vitest run` form (not `--no-file-parallelism`) — the full
suite was green on the first attempt with no cross-file interference observed.

## Plan Verification Checks (all passed)

- `grep -vE '^\s*(//|\*|/\*)' frontend/src/features/match/MatchTable.tsx | grep -c 'location.pathname + location.search'` → `2`
- `sed -n '/export interface MatchTableProps/,/^}/p' ... | grep -cE '^\s+[a-zA-Z]+\??:'` → `6`
- `git status --porcelain -- backend/` → empty (D-06: no backend change)
- `npm run test -- src/features/match/MatchesPage.test.tsx` → 14 passed
- `npm run test -- src/features/match/MatchTable.test.tsx` → 40 passed (38 pre-existing + 2 new)
- `npm run test -- src/features/match/MatchDetailPage.test.tsx` → 30 passed (25 pre-existing + 5 new — 4 planned + 1 no-regression bonus)

## Self-Check: PASSED

- FOUND: frontend/src/features/match/matchesFilter.ts
- FOUND: frontend/src/features/match/MatchesPage.test.tsx
- FOUND commit 902f83c (feat(94-01): season-scoped /matches...)
- FOUND commit 9ee14af (test(94-01): pin matchesFilter rules...)
