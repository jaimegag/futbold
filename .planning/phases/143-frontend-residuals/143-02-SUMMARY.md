---
phase: 143-frontend-residuals
plan: 02
subsystem: ui
tags: [react, accessibility, wcag-2.5.3, aria-label, vitest]
requires:
  - phase: 105-top-performers-podium-cleanup
    provides: the TopPerformersTable "+N more" toggle and its STAT-20 aria-label forms
provides:
  - "Collapsed +N more toggle whose accessible name starts with its visible text, on /stats and /tournaments/:id (STAT-29)"
affects: [143-frontend-residuals]
status: complete
actuals:
  tokens: 1980
  tasks: 2
  commits: 2
plan_head_before: 9498ae01340c71ebc68e76ead96ceae016de6aaa
plan_head_after: 05f25b972f8908e9e4b9d4fe70cff98114ee2996
tech-stack:
  added: []
  patterns:
    - "Accessible name starts with the visible text (WCAG 2.5.3 label-in-name), keeping the card and rank context after the prefix"
key-files:
  created: []
  modified:
    - frontend/src/features/stats/TopPerformersTable.tsx
    - frontend/src/features/stats/TopPerformersTable.test.tsx
    - frontend/src/features/tournament/TournamentDetailPage.test.tsx
key-decisions:
  - "STAT-29 / D-04: collapsed aria-label is '+{N} more {noun} tied at {value} {unit}', reversing 105 D-04; the expanded 'Show less, ...' form, visible text, no-ordinal and no-aria-controls rules are unchanged (D-05)"
  - "D-07: no source change on /tournaments/:id; it renders the same component, so a test proves SC-4"
requirements-completed: [STAT-29]
duration: 6 min
completed: 2026-11-25
coverage:
  - id: D1
    description: "On /stats the collapsed toggle is named '+4 more top scorers tied at 5 goals' (starts with its visible '+4 more'), expands to 'Show less, ...' and collapses back"
    requirement: STAT-29
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/TopPerformersTable.test.tsx#STAT-29: the collapsed toggle's accessible name starts with its visible text (stats variant)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The same property on the section variant and on /tournaments/:id for both Top Scorers and Top Assisters"
    requirement: STAT-29
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/TopPerformersTable.test.tsx#STAT-29 (section variant)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentDetailPage.test.tsx#STAT-29: on /tournaments/:id both +N more toggles are named from their visible text"
        status: pass
    human_judgment: false
---

# Phase 143 Plan 02: Label-in-name for the "+N more" toggle Summary

The Top Scorers and Top Assisters collapsed toggle now has an accessible name that starts with its visible text ("+4 more top scorers tied at 5 goals"), so voice control's "click plus 4 more" matches it on both `/stats` and `/tournaments/:id`.

## Accomplishments

- One template change in `TopPerformersTable.tsx`: the collapsed branch of `toggleLabel` is now `+${hiddenCount} more ${plural(card.noun, hiddenCount)} ${tiedAt}`. The hiddenCount guard, `tiedAt`, the expanded branch and the visible text are byte-identical.
- The comment above the toggle states the STAT-29 rule (label starts with the visible text, reverses 105 D-04, keep the prefix if reworded) and no longer says the WCAG 2.5.3 gap is accepted.
- 14 existing collapsed expectations in `TopPerformersTable.test.tsx` moved to the plus form in place; the three locked examples are asserted verbatim ('+4 more top scorers tied at 5 goals', '+1 more top scorer tied at 1 goal', '+2 more top assisters tied at 3 assists').
- New STAT-29 test, one per variant ('stats' and 'section') via `it.each`: exact names, `/^\+\d+ more$/` visible text, case-sensitive starts-with check on every toggle, and a click-twice expand/collapse cycle.
- New STAT-29 test in `TournamentDetailPage.test.tsx` covering both cards, the label-in-name property and the expand/collapse cycle (SC-4).

## Red-checks

- Task 1: with the new tests written and the source unchanged, `TopPerformersTable.test.tsx` reported 10 failed, 24 passed. Quoted: `Unable to find an accessible element with the role "button" and name "+4 more top scorers tied at 5 goals"`, failing both STAT-29 variants and the 8 moved expectations. After the change: 34 passed.
- Task 2: `git checkout e61b1648 -- TopPerformersTable.tsx` then the tournament test file gave 1 failed, 29 passed. Quoted: `Unable to find an accessible element with the role "button" and name "+1 more top scorer tied at 2 goals"`. The source was restored with `git checkout HEAD --`, and `git status --porcelain` for it printed nothing. After: 30 passed.

## Task Commits

1. Task 1 (tracer): `bc104f2e` feat(143-02): name the collapsed +N more toggle from its visible text
2. Task 2: `05f25b97` test(143-02): prove STAT-29 label-in-name on /tournaments/:id

`COVERAGE.md` was already committed with the plan, so no task committed it.

## Verification

- Frontend gate (CLAUDE.md): `npm --prefix frontend run lint` exit 0; full `npm run test` 53 files, 723 tests passed on the default parallel run (no `--no-file-parallelism` re-run needed); `npm run build` exit 0, no `error TS`.
- Plan grep gates all print their EXPECT values: old collapsed form 0, new form 1, expanded form 1, "knowingly accepts" 0, STAT-29 in source 1, "Show N more" in tests 0, locked examples 3/2/2, skip/focus 0, `HISTORY_AND_PAGE_UNCHANGED`, COVERAGE.md one matching line.
- `git diff e61b1648 -- frontend/src/features/stats frontend/src/features/tournament` lists exactly `TopPerformersTable.tsx`, `TopPerformersTable.test.tsx` and `TournamentDetailPage.test.tsx`.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None.

## Threat Flags

None. No new network, auth or file surface; fixtures use fabricated names only (T-143-04).

## Self-Check: PASSED

- FOUND: frontend/src/features/stats/TopPerformersTable.tsx, frontend/src/features/stats/TopPerformersTable.test.tsx, frontend/src/features/tournament/TournamentDetailPage.test.tsx
- FOUND commits: bc104f2e, 05f25b97
