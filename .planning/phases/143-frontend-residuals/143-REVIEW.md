---
phase: 143-frontend-residuals
reviewed: 2026-11-26T09:05:00Z
depth: standard
files_reviewed: 8
files_reviewed_list:
  - frontend/src/features/stats/statsSorting.ts
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/features/stats/AggregateStatsTable.tsx
  - frontend/src/features/stats/TopPerformersTable.tsx
  - frontend/src/features/stats/StatsPage.test.tsx
  - frontend/src/features/stats/AggregateStatsTable.test.tsx
  - frontend/src/features/stats/TopPerformersTable.test.tsx
  - frontend/src/features/tournament/TournamentDetailPage.test.tsx
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
  necessity: 0
status: issues_found
---

# Phase 143: Code Review Report

**Reviewed:** 2026-11-26T09:05:00Z
**Depth:** standard
**Files Reviewed:** 8
**Status:** issues_found

## Summary

Scope: the phase diff `9498ae01..HEAD` over the eight listed files. Two changes are under review: STAT-28 moves the `/stats` sort out of `AggregateStatsTable` into `StatsPage`, and STAT-29 changes the collapsed "+N more" toggle's `aria-label` so it starts with the visible text.

**STAT-28.** I traced the lifted state against D-01..D-03 and found no behavior defect.
- `StatsPage` now owns `sorting`. "No filter selected", the error line and the loading line can each unmount the table, and the sort survives all three.
- Every consumer reads the derived `effectiveSorting`: the table, the phone select, the direction button and the 4th tile. So no render shows a missing column, even though the stored state is now reset in a passive effect rather than during render.
- The D-02 worked case resets correctly. Sort by % Min, clear, switch to By Season while empty, then reselect: the table remounts with `showPctMinutes=false`, `sortValid` is false, and the effect writes `DEFAULT_SORTING` back to `StatsPage`. A later return to By Tournament therefore gets Goals descending.
- Moving the reset into an effect leaves one commit in which TanStack functional updaters receive the stored (invalid) sort while the table reads the effective one. I traced `toggleSorting` through that window: it takes the `replace` branch and still produces the expected sort. Renders that make the sort invalid come from discrete clicks (tab or filter), whose passive effects React flushes synchronously, so I am not reporting it as a finding.

**STAT-29.** This is a one-line string change. Both the `stats` and `section` variants are covered by `startsWith` assertions, and `/tournaments/:id` has its own test (D-07).

**Checks run:**
- `npx eslint src/features/stats src/features/tournament/TournamentDetailPage.test.tsx`: clean.
- `npx vitest run --no-file-parallelism` on the seven affected test files: 130/130 passed.

**Regression tests:** I checked the new tests against the unfixed code by reasoning, not by running them.
- The STAT-28 tests would fail on the old uncontrolled table, which reset to Goals when it remounted.
- The D-02 test would fail if the effect reset were removed, because % Min would come back on By Tournament.
- The STAT-29 test would fail on the old `Show N more …` label.

**Findings:** one stale comment left wrong by the lift (Warning, a cheap prose fix under CLAUDE.md rule 2(b)), and two Info items. No necessity findings: I read `necessity-review.md`, and the only guard I looked at, `sorting.length > 0` on a controlled prop, sits on a component contract rather than an impossible state.

## Warnings

### WR-01: Comment and test framing still say the table must stay mounted to keep the sort; since STAT-28 that is false

**File:** `frontend/src/features/stats/StatsPage.tsx:53-54` (also `frontend/src/features/stats/StatsPage.test.tsx:165-170`)
**Issue:** The `keepPreviousData` rationale reads:

```ts
// WR-01 (Phase 141): keep the previous rows on screen while a new tab or filter loads. The
// loading line would otherwise unmount AggregateStatsTable and drop the manager's chosen sort.
```

This phase moves `sorting` into `StatsPage` (line 22). Unmounting `AggregateStatsTable` no longer drops anything: the whole point of STAT-28 is that the sort survives the unmount. The second sentence now names the wrong reason. A reader deciding whether `keepPreviousData` is still load-bearing would conclude it guards the sort, when what it actually provides today is the dimmed "previous rows stay on screen" refresh cue (lines 154-159).

The WR-01 block in `StatsPage.test.tsx` repeats the same claim: "AggregateStatsTable therefore stays mounted, and the manager's chosen sort survives instead of falling back to Goals", under the describe title "keeps the chosen sort across an uncached tab change". The test is still a valid guard, because its `aria-busy`/`opacity-50` assertions fail without `keepPreviousData`. But its sort assertions no longer distinguish the mechanism, since the sort would survive the loading line anyway. CLAUDE.md rule 2(b) ("A known-wrong sentence is never left in place") applies.
**Fix:** Reword both to the property `keepPreviousData` still provides:

```ts
// WR-01 (Phase 141): keep the previous rows on screen, dimmed, while a new tab or filter loads,
// instead of a "Loading stats..." line. (The sort itself lives in this component since STAT-28,
// so it survives an unmount either way.)
```

In the test file, reword the block comment and describe title the same way, e.g. "keeps the previous rows, dimmed, across an uncached tab change (141 WR-01)". The sort assertions can stay as a cross-check.

## Info

### IN-01: The STAT-29 "label starts with visible text" rule depends on two independent string literals

**File:** `frontend/src/features/stats/TopPerformersTable.tsx:120,166`
**Issue:** The collapsed label prefix `` `+${hiddenCount} more` `` (line 120) and the visible text `` `+${hiddenCount} more` `` (line 166) are built separately. The same applies to `Show less` (lines 119 and 166). A comment (lines 154-158) and the new `startsWith` tests keep them in sync. Deriving one from the other would make the property hold by construction instead.
**Fix:** Compute the visible text once and build the label from it:

```ts
const toggleText = isExpanded ? 'Show less' : `+${hiddenCount} more`;
const toggleLabel = hiddenCount <= 0
  ? undefined
  : isExpanded
    ? `${toggleText}, ${plural(card.noun, rank.players.length)} ${tiedAt}`
    : `${toggleText} ${plural(card.noun, hiddenCount)} ${tiedAt}`;
// ...
{toggleText}
```

### IN-02: STAT-28 fixture rows are untyped (`unknown[]`), so an `AggregateStat` field rename would not fail type-checking

**File:** `frontend/src/features/stats/StatsPage.test.tsx:107,237-243`
**Issue:** `renderStatsPage`'s new `aggregateRows: unknown[]` parameter and the untyped `STAT28_ROWS` literal mean `tsc` never checks the fixture against `AggregateStat`. If `pctMinutes` or `minPerGame` were renamed, the rows would silently carry `undefined` for the renamed column. The D-02 test, which sorts by `% Min`, would then exercise an all-null column rather than the case it describes. `TournamentDetailPage.test.tsx`'s `makeAggregateRow` returns `AggregateStat` for exactly this reason.
**Fix:** `import type { AggregateStat } from '@/types/stats';`, type the parameter as `aggregateRows: AggregateStat[] = []` and declare `const STAT28_ROWS: AggregateStat[] = [...]`.

---

_Reviewed: 2026-11-26T09:05:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
