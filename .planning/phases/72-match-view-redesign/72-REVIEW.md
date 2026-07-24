---
phase: 72-match-view-redesign
reviewed: 2026-07-24T00:00:00Z
depth: standard
files_reviewed: 3
files_reviewed_list:
  - frontend/src/features/match/MatchScoreboard.tsx
  - frontend/src/features/match/MatchScoreboard.test.tsx
  - frontend/src/features/match/MatchDetailPage.tsx
findings:
  critical: 0
  warning: 2
  info: 4
  total: 6
status: issues_found
---

# Phase 72: Code Review Report

**Reviewed:** 2026-07-24T00:00:00Z
**Depth:** standard
**Files Reviewed:** 3
**Status:** issues_found

## Summary

Reviewed the new `MatchScoreboard` presentational component, its unit tests, and the
`MatchDetailPage.tsx` integration (status pill + reduced Select). The core
orientation/score-swap logic was traced by hand for HOME / AWAY / null and cross-checked
against `formatMatchScore()` — it is correct in all three cases, and `npx vitest run` on
`MatchScoreboard.test.tsx` passes (6/6). `match.status` reads in `SquadPicker` (squad-lock)
and `PlayerStatsTable` (query-enabled / edit gating) still compare against the full
`'SCHEDULED' | 'COMPLETED' | 'CANCELLED'` union and were not narrowed or regressed by the
Select UI reduction — the type contract (`Match['status']`, `UpdateStatusDto`) is untouched.
`npx eslint` on all three files is clean.

No blocking defects were found. The findings below are test-coverage gaps around the
exact behavior this phase calls out as risky (legacy-CANCELLED handling) and a dead-code /
duplication issue introduced by the extraction.

## Warnings

### WR-01: No automated test exists for the reduced-Select legacy-CANCELLED preservation logic (D-07/D-08)

**File:** `frontend/src/features/match/MatchDetailPage.tsx:349-357`
**Issue:** The phase's core new behavior in this file is: the manager status `<Select>`
only offers `Scheduled`/`Completed` as addable options, and conditionally injects a
`Cancelled` `SelectItem` *only* when `selectedStatus === 'CANCELLED'` (so a legacy-cancelled
match still displays its true value, but a manager can never re-select `Cancelled` going
forward). There is no `MatchDetailPage.test.tsx` in the repo (confirmed via `git log --all`
— it has never existed), so this conditional-rendering logic has zero test coverage. The
phase-context explicitly flags "legacy-CANCELLED must render gracefully" as a risk area,
yet the only test that touches CANCELLED at all is `MatchScoreboard.test.tsx`, which tests
the scoreboard card, not the Select/pill logic in this file.
**Fix:** Add a lightweight RTL test for `MatchDetailPage` (mocking `matchesApi`) asserting:
(1) for a match with `status: 'CANCELLED'`, the Select trigger shows "Cancelled" and the
dropdown contains a `Cancelled` option; (2) for a `SCHEDULED`/`COMPLETED` match, opening the
dropdown shows only two options (no `Cancelled`); (3) the status pill renders `Cancelled`
for a legacy-cancelled match without crashing.

### WR-02: CANCELLED-badge-suppression test in MatchScoreboard.test.tsx doesn't actually test the status gate

**File:** `frontend/src/features/match/MatchScoreboard.test.tsx:89-102`
**Issue:** `showResultBadge = status === 'COMPLETED' && hasScore` in `MatchScoreboard.tsx:68`
is the logic that's supposed to hide the W/L/D badge for non-completed (including legacy
CANCELLED) matches. The test at line 89 sets `status: 'CANCELLED'` but *also* overrides
`result: null`. Since `resultBadge(result)` already returns `null` for a null `result`
(`MatchScoreboard.tsx:20`), the assertions (`queryByText('Win')` etc. all null) pass
regardless of whether `showResultBadge`'s status check is present or correct — the test
gives false confidence. A regression that changed `showResultBadge` to
`hasScore` only (dropping the `status === 'COMPLETED'` check) would still pass this suite.
**Fix:** Override `result: 'W'` (not `null`) in the CANCELLED test case, so the assertion
actually exercises the `status !== 'COMPLETED'` branch of `showResultBadge`:
```ts
render(<MatchScoreboard {...makeProps({ status: 'CANCELLED', result: 'W' })} />);
expect(screen.queryByText('Win')).toBeNull(); // now genuinely tests the status gate
```

## Info

### IN-01: Dead exports with a misleading "single owner / imports these back" comment

**File:** `frontend/src/features/match/MatchScoreboard.tsx:9-26`
**Issue:** The comment claims "MatchScoreboard is now the single owner — MatchDetailPage
imports these back," but `MatchDetailPage.tsx` does not import `RESULT_CLASS` or
`resultBadge` from `MatchScoreboard.tsx` (verified by grep across the whole frontend `src`
tree — no file outside `MatchScoreboard.tsx` references either symbol). They are exported
(with `// eslint-disable-next-line react-refresh/only-export-components` suppressions on
both) purely for internal use within the same file. This is also the *third* independent
copy of the identical W/D/L → Tailwind-color mapping in the codebase — `MatchTable.tsx:36`
(`resultBadgeClass`) and `TournamentDetailPage.tsx:23` (`resultBadgeClass`) already contain
the same three color strings. Adding a third copy while the comment claims consolidation is
misleading for future maintainers.
**Fix:** Either (a) drop the `export` keyword and the two eslint-disable comments since
nothing outside this file uses them, and correct the comment to reflect that this is a
local-only helper; or (b) actually consolidate the three duplicate implementations into one
shared `resultBadgeClass`/`resultBadge` util (e.g. `frontend/src/lib/matchResult.ts`) used by
`MatchTable.tsx`, `TournamentDetailPage.tsx`, and `MatchScoreboard.tsx`.

### IN-02: Hardcoded hex colors instead of theme tokens

**File:** `frontend/src/features/match/MatchScoreboard.tsx:71,76,88`
**Issue:** `border-t-[#8b1c1c]` and `text-[#450a0a]` (maroon brand accent) are hardcoded as
arbitrary Tailwind values in three places rather than referencing a shared token/CSS
variable. If the brand maroon changes, every occurrence needs a manual find/replace across
files. Low severity since other parts of the codebase (e.g. `PositionBreakdownTable`'s
inline rgba per CLAUDE.md) already accept inline color values as a project convention.
**Fix:** Consider a Tailwind theme extension (e.g. `maroon-900`) or a CSS custom property if
this color is reused across more than this one component in future phases.

### IN-03: Null-orientation test only asserts one side

**File:** `frontend/src/features/match/MatchScoreboard.test.tsx:47-52`
**Issue:** The "defaults to us-left / opponent-right when homeAway is null" test only
asserts `rightName.textContent === 'Rivals FC'`; it never asserts on `leftName` or on
`scoreText`, so the null-orientation code path (`usLeft = homeAway !== 'AWAY'` evaluating
`true` for `null`) is only partially verified.
**Fix:** Add `expect(leftName.textContent).not.toBe('Rivals FC')` and a `scoreText`
assertion, mirroring the HOME test's coverage.

### IN-04: No test covers the AWAY-orientation penalty swap

**File:** `frontend/src/features/match/MatchScoreboard.test.tsx`
**Issue:** The penalty-notation test (lines 72-87) only exercises the HOME (`usLeft`)
branch of the score-swap logic (`MatchScoreboard.tsx:58-65`). The AWAY branch swaps
`penaltyFor`/`penaltyAgainst` in addition to `goalsFor`/`goalsAgainst`
(`MatchScoreboard.tsx:60-65`), but no test combines `homeAway: 'AWAY'` with non-null penalty
fields, so that swap path is unverified.
**Fix:** Add a test asserting, e.g., for `homeAway: 'AWAY', goalsFor: 1, goalsAgainst: 1,
penaltyFor: 3, penaltyAgainst: 2`, that `scoreText` reads `'1 (2) : 1 (3)'` (opponent-first).

---

_Reviewed: 2026-07-24T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
