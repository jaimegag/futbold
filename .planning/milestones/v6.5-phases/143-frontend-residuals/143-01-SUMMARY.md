---
phase: 143-frontend-residuals
plan: 01
subsystem: ui
tags: [react, tanstack-table, state-lifting, vitest, browser-check]
requires:
  - phase: 141-mobile-stats-sort
    provides: the /stats sort (desktop headers, phone Sort-by select, direction button, 4th tile) and its D-05 column-gone reset
provides:
  - "The /stats sort lives in StatsPage, so it survives clearing every tournament or season and reselecting one (STAT-28)"
  - "A controlled AggregateStatsTable (sorting and onSortingChange props) with render-derived effectiveSorting and a post-commit reset effect"
  - "143-BROWSER-CHECK.md: sixteen layout-only measurements at 1024, 390 and 360 on synthetic futbold_demo data"
affects: [143-frontend-residuals]
status: complete
commits: 3
plan_head_before: 0326d8ec1365701de702bd84abd88c236488612d
plan_head_after: c47af66f8fb0e6c84ab5082105e724a89300e36c
actuals:
  tokens: 8600
  tasks: 3
  commits: 3
tech-stack:
  added: []
  patterns:
    - "State that must outlive a conditionally unmounted child is owned by the always-mounted page and passed down as controlled props"
    - "Derive the safe value at render (no frame shows a missing column), clear the stored value in an effect (a later return cannot restore it)"
key-files:
  created:
    - frontend/src/features/stats/statsSorting.ts
    - .planning/phases/143-frontend-residuals/143-BROWSER-CHECK.md
  modified:
    - frontend/src/features/stats/StatsPage.tsx
    - frontend/src/features/stats/AggregateStatsTable.tsx
    - frontend/src/features/stats/StatsPage.test.tsx
    - frontend/src/features/stats/AggregateStatsTable.test.tsx
key-decisions:
  - "STAT-28 / D-01: StatsPage holds the one SortingState (useState initialised to DEFAULT_SORTING). It stays mounted while 'No filter selected' replaces the table, so an emptied selection alone never resets the sort. It lives for the page only: no URL, sessionStorage or localStorage"
  - "D-02: the sort resets to Goals descending only when the sorted column is absent from the visible column set. effectiveSorting is derived at render, and a useEffect hands DEFAULT_SORTING back to the owner, because calling another component's setter during render makes React warn"
  - "D-03: nothing else about the 141 sort changed (enableSortingRemoval false, enableMultiSort false, getFirstSortDir, direction button flips only the current column, markup untouched)"
requirements-completed: [STAT-28]
duration: interactive checkpoint plus two executor sessions
completed: 2026-11-26
coverage:
  - id: D1
    description: "On By Tournament a sort chosen before clearing every tournament (Assists ascending) comes back on reselect: header aria-sort, phone select, direction button, status line and card order"
    requirement: STAT-28
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/StatsPage.test.tsx#STAT-28: a sort chosen on By Tournament survives clearing every tournament and reselecting one"
        status: pass
      - kind: manual
        ref: ".planning/phases/143-frontend-residuals/143-BROWSER-CHECK.md (1024 t-before, t-cleared, t-reselected)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The same property on By Season (Games ascending)"
    requirement: STAT-28
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/StatsPage.test.tsx#STAT-28: a sort chosen on By Season survives clearing every season and reselecting one"
        status: pass
      - kind: manual
        ref: ".planning/phases/143-frontend-residuals/143-BROWSER-CHECK.md (1024 s-before, s-cleared, s-reselected)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A sort on a column the new tab lacks resets to Goals descending and is not remembered, with no React cross-component warning and no TanStack 'does not exist' error"
    requirement: STAT-28
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/StatsPage.test.tsx#D-02: a sort on a column the new tab lacks resets to Goals descending and is not remembered, even when the tab changed while the selection was empty"
        status: pass
      - kind: manual
        ref: ".planning/phases/143-frontend-residuals/143-BROWSER-CHECK.md (390 d02-season, d02-back)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Phone cards at 390px and 360px keep the chosen sort and order after clear and reselect, the control row fits on one line and the page has no horizontal scroll (SC-2)"
    requirement: STAT-28
    verification:
      - kind: manual
        ref: ".planning/phases/143-frontend-residuals/143-BROWSER-CHECK.md (390 and 360 p-before, p-cleared, p-reselected)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Backstop: the longest Sort-by label ('Min/Game') fits the select trigger at 360px without clipping the direction button; a fresh load starts at Goals descending (D-01)"
    requirement: STAT-28
    verification:
      - kind: manual
        ref: ".planning/phases/143-frontend-residuals/143-BROWSER-CHECK.md (360 p-long, p-fresh)"
        status: pass
    human_judgment: false
---

# Phase 143 Plan 01: /stats sort memory across an emptied selection Summary

The `/stats` SortingState moved from `AggregateStatsTable` up into `StatsPage`, so a manager who clears every tournament or season and reselects one gets back the sort column and direction they had, on the desktop table and on the phone cards, while a column the new tab lacks still resets to Goals descending.

## Accomplishments

- New `statsSorting.ts` exports `DEFAULT_SORTING` (Goals descending), the one definition of the starting sort. `StatsPage` seeds `useState<SortingState>(DEFAULT_SORTING)` from it and passes `sorting` and `onSortingChange` down.
- `AggregateStatsTable` is controlled. `effectiveSorting` is still derived at render, so no frame shows a missing column. The render-time reset became a `useEffect` that calls `onSortingChange(DEFAULT_SORTING)` when the stored column is not shown, because the setter now belongs to the parent and calling it during render would log "Cannot update a component while rendering a different component".
- Three red-checked `StatsPage` tests (tournament, season, D-02 worked case) over a fabricated five-player fixture. The 26 existing table tests run through a test-local `ControlledStatsTable` harness with no assertion edited.
- A real-browser record at 1024, 390 and 360 on the synthetic demo database: 16 rows, all passed on the first measurement.

## Red-checks

- Task 1, run against the unchanged source: `StatsPage.test.tsx` gave 1 failed, 12 passed, with `AssertionError: expected 'none' to be 'ascending'` at the Assists header aria-sort after the reselect. After the change the two stats files passed.
- Task 2, season test: `git checkout e61b1648 -- StatsPage.tsx AggregateStatsTable.tsx` made the tournament and season tests both fail with `expected 'none' to be 'ascending'` (2 failed, 13 passed). Both files were restored afterwards.
- Task 2, D-02 test with the reset effect removed: `AssertionError: expected 'none' to be 'descending'` at `StatsPage.test.tsx:361` (the old `% Min` sort came back). The other 14 passed, and the file was restored. As the plan expects, the D-02 test passes against the old source, because the old table forgot every sort.
- Full gate after Task 2: lint exit 0; 53 files and 726 tests passed; build exit 0 with no `error TS`. The two stats test files give 41 passed.

## Task Commits

1. Task 1 (tracer): `5cb490bf` feat(143-01): StatsPage owns the stats sort so it survives an emptied selection
2. Task 2: `21903491` test(143-01): prove STAT-28 on By Season and the D-02 column-gone reset
3. Task 3 (checkpoint:human-action, blocking-human): `c47af66f` docs(143-01): record the /stats sort memory browser check

## Verification

- Frontend gate (CLAUDE.md): lint, full vitest and build all green after Task 2 (see Red-checks). Task 3 changed no frontend file, so the gate was not re-run.
- Task 3 plan verifies printed `RECORD-OK`, `16` (measurement rows) and `TEARDOWN-OK`.
- Browser record verdict: `Verdict: PASS — the chosen sort survives clearing and reselecting on desktop and at 390 and 360, and a column the new tab lacks resets to Goals descending`. Because every row passed on the first measurement, no rule 2(b) fix and no "Pre-fix measurements" section was needed.
- After the check, `futbold_demo` is dropped, `local/143` is removed, and :8080 and :5173 are free, as they were before the check.

## Deviations from Plan

Two deviations in Task 3 (the interactive checkpoint). Neither changed a repo file.

1. **[Environment] `seed-demo.sh` could not create the database.** The script's own `createdb` step was refused ("permission denied to create database"). The interactive session ran the command the script printed, `createdb -O futbold futbold_demo`, and the seed then proceeded as the plan describes (the first run stopped with "has no schema yet", the second printed the row counts).
2. **[Auth gate] Manager login by hand.** The session's attempt to read the manager password from config was refused by its permission layer, so the plan's one `POST /api/auth/login` was replaced by the operator signing in manually in the Chrome tab. The password was never recorded.

Tasks 1 and 2 executed as written.

## Known Stubs

None.

## Threat Flags

None. No new network, auth or file surface. The browser check ran against `futbold_demo` only (datasource line proven through `ps eww`), the record holds layout facts and an order hash with no player name or image, and the demo database and scratch directory were removed (T-143-01, T-143-03).

## Self-Check: PASSED

- FOUND: frontend/src/features/stats/statsSorting.ts, StatsPage.tsx, AggregateStatsTable.tsx, StatsPage.test.tsx, AggregateStatsTable.test.tsx, and .planning/phases/143-frontend-residuals/143-BROWSER-CHECK.md
- FOUND commits: 5cb490bf, 21903491, c47af66f
