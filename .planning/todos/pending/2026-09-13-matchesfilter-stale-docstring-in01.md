---
created: 2026-09-13T00:00:00.000Z
title: "matchesFilter.ts's filterMatches docstring still claims selectedTournamentIds is always empty (IN-01)"
area: frontend
resolves_phase: null
do_at: >-
  Whenever `frontend/src/features/match/matchesFilter.ts` is next touched for any other reason —
  it is a one-line comment fix with no test impact, not worth a standalone plan.
files:
  - frontend/src/features/match/matchesFilter.ts
origin:
  phase: 94
  finding: IN-01 (94-REVIEW.md)
  recorded_in:
    - .planning/phases/94-matches-view-rework/94-REVIEW.md
---

## Problem

`filterMatches`'s JSDoc (`frontend/src/features/match/matchesFilter.ts:156`, currently
`* owns the date-descending order (D-14). \`selectedTournamentIds\` is always empty in plan 01.`)
says `selectedTournamentIds` is always empty. That was true when plan 94-01 shipped `filterMatches`
with the tournament axis wired but unused. Plan 94-02 (same phase) then wired `MatchesPage` to pass
real, pruned tournament ids through this exact parameter (D-16, the AND-and-prune tournament axis)
— so the comment has been false since 94-02 landed and will mislead the next person reading this
file in isolation.

## Fix

Delete the trailing sentence, or replace it with a note that both axes (season and tournament) are
now live, referencing D-16.

## Why this was not absorbed into the gap-closure commit (94-04/94-05)

It is a comment-only edit in a file neither 94-04 nor 94-05 otherwise touches (both plans' scope is
`multi-select-dropdown.tsx` and its four call sites, plus this phase's UAT/todo bookkeeping — not
`matchesFilter.ts`). Folding an unrelated comment fix into either commit would muddy the
`git log --grep` linkage the UAT record depends on for those plans. Filed as its own residual
instead, per this project's calibration rule that a review finding gets a named residual rather than
silently widening an unrelated commit's scope.

## Verification when closed

`sed -n '154,157p' frontend/src/features/match/matchesFilter.ts` (or the current line range, if the
file has shifted) no longer contains the phrase "is always empty in plan 01".

## Related

- `.planning/phases/94-matches-view-rework/94-REVIEW.md` — IN-01, the finding this todo files
- `.planning/phases/94-matches-view-rework/94-05-PLAN.md` — Task 2, which filed this todo
