---
phase: 149-toggle-tap-area
plan: 01
subsystem: ui
tags: [react, tailwind, a11y, tap-target, top-performers]
requires:
  - phase: 143-frontend-residuals
    provides: the toggle's accessible name and description (G-143-2), named residual R-143-01
provides:
  - "+N more / Show less toggle with a 24px tap box (py-1 -my-1), layout unchanged"
  - A11Y-02 regression test over the stats and section variants
affects: [149-toggle-tap-area]
actuals:
  tokens: 1000
  tasks: 1
  commits: 2
plan_head_before: c822abae42da4066558892a8994683a98f2fbedb
plan_head_after: 3978fc3b94de4ef9af4a0b25d069b24b2298ff2c
status: checkpoint
---

# Phase 149 Plan 01: Toggle Tap Area Summary

**The "+N more" / "Show less" toggle in `TopPerformersTable` now has a 24px tap box from `py-1 -my-1`, with no new element, name or description change; Task 2 (the Chrome measurement at 390px and 360px) is pending at its blocking-human checkpoint.**

## Status

Task 1 (tracer) complete. Task 2 (`checkpoint:human-action`, `gate="blocking-human"`) NOT run: it needs Claude-in-Chrome, which the headless executor does not have. This plan is therefore not complete: A11Y-02's 24px is pinned by class list in jsdom only, not yet measured in a browser. ROADMAP and STATE plan progress were deliberately not advanced.

## Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 (RED) | A11Y-02 regression test, red against the unchanged source | 07051c94 | `frontend/src/features/stats/TopPerformersTable.test.tsx` |
| 1 (GREEN) | `py-1 -my-1` on the toggle button, plus an explanatory comment | 3978fc3b | `frontend/src/features/stats/TopPerformersTable.tsx` |
| 2 | Browser check at 390 and 360 on /stats and /tournaments/2 | pending | `.planning/phases/149-toggle-tap-area/149-BROWSER-CHECK.md` (not created) |

## Red check

Before the fix, both runs of the new `it.each` failed on the class-list assertion:

`AssertionError: expected 'col-start-3 justify-self-start text-x…' to be 'col-start-3 justify-self-start py-1 -…'` (received `col-start-3 justify-self-start text-xs text-muted-foreground hover:text-foreground`), 2 failed / 65 passed of 67.

## Gate results

- Two files (`TopPerformersTable.test.tsx`, `TournamentDetailPage.test.tsx`): 67 passed (65 at HEAD plus the two new cases).
- `cd frontend && npm run lint && npm run test && npm run build`: exit 0. Lint clean, 53 test files and 732 tests passed (730 at HEAD plus 2), build succeeded. No parallelism flake seen, so no `--no-file-parallelism` re-run was needed.

## Deviations from Plan

**1. Task 1 committed as RED then GREEN, not one combined commit.** The plan's step 5 says to commit test and component together; the dispatch for this run asked for a RED commit first and then GREEN (tdd.md). Net effect on the plan's acceptance check is the same: the test file has insertions only (34 insertions, 0 deletions, no existing assertion edited), the component commit touches only `TopPerformersTable.tsx`, and `StatsPage.tsx`, `TournamentDetailPage.tsx` and `TournamentDetailPage.test.tsx` are untouched. The RED commit leaves `main` red between the two commits; nothing was pushed.

Otherwise none: the class list is exactly `col-start-3 justify-self-start py-1 -my-1 text-xs text-muted-foreground hover:text-foreground`, as planned.

## Pending: Task 2 (what the browser check must measure)

Per 149-01-PLAN.md Task 2, in the interactive session with Claude-in-Chrome, on the synthetic `futbold_demo` database only (never the real `futbold`; DEMO-STACK-OK must print before any page opens):

- Eight rows: `/stats` (By Tournament, tournament 2) and `/tournaments/2`, each at 390x844 and 360x800 (same-origin iframes, `innerWidth` confirmed), each collapsed and expanded.
- Per toggle, Top Scorers and Top Assisters: `getBoundingClientRect().height` >= 24; `document.elementFromPoint` 1px inside the box's top and bottom edges returns the toggle; height with the HEAD class list swapped back in place is below 24; card height, text Y offset and box width each differ from the HEAD class list by less than 0.5px (D-01, D-02).
- Collapsed text is `+2 more` with 3 names; expanded text is `Show less` with 5 names.
- Demo tie tweak (on `futbold_demo` only): `UPDATE player_match_stats SET goals = 1, assists = 1 WHERE match_id = 5 AND player_id IN (1, 2, 4, 5, 6)` must print `UPDATE 5`.
- Write `149-BROWSER-CHECK.md` (numbers and layout facts only, no player names, no images), then tear down: restore the :8080 backend to the real `futbold` database, drop `futbold_demo`, remove `local/149`, and commit as `docs(149-01): record the toggle tap-area browser check`. Fix any failing row under CLAUDE.md rule 2(b) (vertical-only change, e.g. `min-h-6` with `-my-1`) and move the regression test's class string with it.

## Known Stubs

None.

## Threat Flags

None. No new network, auth or file surface; T-149-01..03 apply to Task 2 only.

## Self-Check: PASSED

- `frontend/src/features/stats/TopPerformersTable.tsx` and `.test.tsx` contain `py-1 -my-1` (FOUND).
- Commits 07051c94 and 3978fc3b are on `main` (FOUND).
