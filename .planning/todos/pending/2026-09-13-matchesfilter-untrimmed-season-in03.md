---
created: 2026-09-13T00:00:00.000Z
title: "buildTournamentSeasonMap blank-checks the trimmed season string but stores the untrimmed value (IN-03)"
area: frontend
resolves_phase: null
do_at: >-
  Needs its own test and its own call on whether " 2025" and "2025" should merge into one season
  bucket before landing — not a drive-by fix. Pick up alongside any other matchesFilter.ts season
  work, or in a dedicated small plan if one is ever scoped for season-string normalization.
files:
  - frontend/src/features/match/matchesFilter.ts
origin:
  phase: 94
  finding: IN-03 (94-REVIEW.md)
  recorded_in:
    - .planning/phases/94-matches-view-rework/94-REVIEW.md
---

## Problem

`buildTournamentSeasonMap` (`frontend/src/features/match/matchesFilter.ts:22`):

```ts
const season = t.season != null && t.season.trim() !== '' ? t.season : null;
```

checks whether the *trimmed* string is non-blank, but stores `t.season` itself — untrimmed — when
it passes. A tournament season value of `" 2025"` and another of `"2025"` would be treated as two
distinct season buckets (different `Set` entries, different sort positions, separate filter option
rows in the `/matches` Season dropdown) even though a human would read them as the same season.

Given season values are presumably typed into a form rather than free-text imported, this is
low-probability, but cheap to close once someone decides the merge behavior is wanted.

## Fix

`t.season.trim()` on the assignment, not only in the blank check:

```ts
const season = t.season != null && t.season.trim() !== '' ? t.season.trim() : null;
```

## Why this was not absorbed into the gap-closure commit (94-04/94-05)

This is a behavior change to season bucketing, not a comment fix — it needs its own test (asserting
`" 2025"` and `"2025"` collapse to one bucket) and its own explicit call on whether that merge is
actually wanted, since it also affects sort position and which value wins as the canonical display
string for the merged bucket. Neither 94-04 (accessible-name fix) nor 94-05 (browser proof +
residual filing) touches `matchesFilter.ts`'s season-bucketing logic, and CLAUDE.md's
one-gap-closure-round rule says record a residual here rather than widening either round to cover a
new decision.

## Verification when closed

A new unit test in `matchesFilter.test.ts` (or wherever `buildTournamentSeasonMap` is tested) seeds
two tournaments with season values `" 2025"` and `"2025"` and asserts they resolve to the same
bucket/Set entry.

## Related

- `.planning/phases/94-matches-view-rework/94-REVIEW.md` — IN-03, the finding this todo files
- `.planning/phases/94-matches-view-rework/94-05-PLAN.md` — Task 2, which filed this todo
