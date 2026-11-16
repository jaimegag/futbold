---
phase: 137-top-5-performers
plan: 01
subsystem: ui
tags: [react, vitest, stats, top-performers]

requires:
  - phase: 102-stats-podium
    provides: equal-weight place rows, stacked tie rows, muted ordinal marker
  - phase: 105-top-performers-podium-cleanup
    provides: STAT-20 accessible-name form for the "+N more" toggle
provides:
  - Top Scorers and Top Assisters cards list up to five places (1st-5th) under unchanged tie rules
  - Five-place test coverage including a tie below 3rd (STAT-23 regression)
affects: [137-02 real-browser layout check (STAT-24)]

status: complete
commits: 2
plan_head_before: f8d5dfecd62447ee7bd2a9a6385e2119f6752ae3
plan_head_after: fa7ea2893475343c7d5c4d0599354c12eda76536

actuals:
  tokens: 3500
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Place cap is one constant: RANK_ORDINALS.length drives rankPlayers' slice"

key-files:
  created: []
  modified:
    - frontend/src/features/stats/TopPerformersTable.tsx
    - frontend/src/features/stats/TopPerformersTable.test.tsx

key-decisions:
  - "Extended RANK_ORDINALS in place and kept its name (Claude's Discretion); no other production change, so D-02 equal weight, D-03 layout and D-05 inner-span truncation are untouched"
  - "Added exactly one new regression test (STAT-23, four-way tie at 4th), not a guard round"

patterns-established:
  - "Red-first restatement: cap tests restated for five places were run red (2 failed / 24 passed) before the constant changed"

requirements-completed: [STAT-22, STAT-23]

coverage:
  - id: D1
    description: "Top Scorers card lists 1st-5th from the five highest distinct non-zero goal totals; a sixth total is cut"
    requirement: STAT-22
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/TopPerformersTable.test.tsx#STAT-18/STAT-22: renders 1st/2nd/3rd/4th/5th (no 6th)"
        status: pass
  - id: D2
    description: "Top Assisters card ranks five places independently; a four-way tie at 4th shows +1 more and expands in place"
    requirement: STAT-23
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/TopPerformersTable.test.tsx#STAT-23: Top Assisters ranks five places independently"
        status: pass
---

# Phase 137 Plan 01: Top 5 Performers Summary

**Top Scorers and Top Assisters cards now list up to five places by extending `RANK_ORDINALS` to `['1st'..'5th']`, with the two 3-place cap tests restated and a tie-at-4th regression test added.**

## Accomplishments
- One production change: `RANK_ORDINALS` is five entries long (plus one comment line). `rankPlayers` already slices to its length, so both cards, the `${stat}:${value}` toggle keys, the STAT-20 accessible names and the "+N more" expansion work at 4th and 5th with no further edit.
- Restated the two tests that pinned the cap (`caps at the top five distinct values...`, `STAT-18/STAT-22: renders 1st/2nd/3rd/4th/5th (no 6th)...`); extended the avatar test and the Phase 102 shared-class test to five places.
- New test `STAT-23: Top Assisters ranks five places independently, and a four-way tie at 4th shows +1 more and expands in place`; the scorer card in the same render shows two places and no toggle.
- Test file: 26 -> 27 tests, 16 -> 18 `name: 'Show ` queries, no skipped or focused test.

## Task Commits
1. Task 1 (tracer): `9a411253` - feat(137-01): list top five places on Top Scorers and Top Assisters cards
2. Task 2: `fa7ea289` - test(137-01): cover all five places and add STAT-23 four-way tie at 4th regression

## Red evidence
- Task 1 pre-implementation run: `Tests 2 failed | 24 passed (26)`. Lines: `AssertionError: expected [ 9, 7, 5 ] to deeply equal [ 9, 7, 5, 3, 2 ]` (cap test) and `Unable to find an element with the text: 4th` (render test).
- Task 2 red-check with `RANK_ORDINALS` temporarily back to three entries: `Tests 5 failed | 22 passed (27)`. The five were the two Task 1 restated tests, the avatar test, the D-01 shared-class test and the new STAT-23 test (`AssertionError: expected [ <div …(1)>…(3)</div>, …(2) ] to have a length of 5 but got 3`). The constant was restored via `git checkout` and `git diff --quiet HEAD` confirmed a clean file.

## Verification
- `npm --prefix frontend run lint`: exit 0.
- `npm --prefix frontend run test`: default parallel run, `Test Files 53 passed (53)`, `Tests 676 passed (676)`. No `--no-file-parallelism` re-run was needed.
- `npm --prefix frontend run build`: green (only the pre-existing chunk-size warning).
- Component diff vs `83412aec` touches only the `RANK_ORDINALS` declaration and an added comment line; the guard greps for `VISIBLE_NAMES_PER_RANK = 3`, the row grid class, the card grid class and the inner truncate span all return 1.
- Scope: `git diff --name-only 83412aec -- frontend backend` lists only the two TopPerformersTable files.
- STAT-24 (real-browser layout at desktop, 390px and 360px) is not claimed here; it is Plan 02.

## Deviations from Plan
None - plan executed exactly as written.

## Known Stubs
None.

## Threat Flags
None. No new endpoint, input, or dependency.

## Self-Check: PASSED
- FOUND: frontend/src/features/stats/TopPerformersTable.tsx
- FOUND: frontend/src/features/stats/TopPerformersTable.test.tsx
- FOUND commits: 9a411253, fa7ea289
