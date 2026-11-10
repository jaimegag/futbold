---
phase: 102-stats-podium
reviewed: 2026-09-22T22:05:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/src/features/stats/TopPerformersTable.tsx
  - frontend/src/features/stats/TopPerformersTable.test.tsx
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
status: issues_found
---

# Phase 102: Code Review Report

**Reviewed:** 2026-09-22T22:05:00Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

I reviewed the rewritten `TopPerformersTable.tsx`, which adds the `rankPlayers` distinct-value ranking helper and the per-rank "+N more" / "Show less" expansion, along with its test file. The diff base was `da3dba98`. I checked the call site, `StatsPage.tsx:72,177`, to see how the `data` prop reference behaves for the D-12 reset.

The component logic holds up:
- `rankPlayers` filters into a copy, so the shared `aggregateStats` array is never mutated.
- Ranks are dense (no skipped places) and capped at three.
- `rankKey` (`stat:value`) is unique per card and does not collide across cards. The D-11 test covers exactly that same-value, other-card case.
- Both hooks run before the early return.
- The truncation shape follows the CLAUDE.md rule: an inner `block` span inside a `min-w-0` flex row, in a `1fr` grid track.
- The reset effect cannot loop. A re-render caused by the child's own state change does not re-render `StatsPage`, so the `[]` default reference stays stable.

I ran the file's tests (25 passed) and eslint on both files (clean).

I found no blockers. There is one test-reliability warning: the D-05 test cannot catch the regression it names. There are three minor info items. Findings are sized to the CLAUDE.md calibration rules.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: D-05 "no unit word" test cannot fail on a realistic regression

**File:** `frontend/src/features/stats/TopPerformersTable.test.tsx:326-333`
**Issue:** `screen.queryByText('goals')` uses Testing Library's default exact, full-node-text match. It only finds a node whose entire normalized text is `goals`. The likely regression is putting the unit back next to the value, as the pre-phase code did with a separate span, or inlining it as `<span>{rank.value} goals</span>`. That produces a node reading `5 goals`, which `queryByText('goals')` does not match. So the test stays green against the exact defect it is named for. This is the "red-check every regression test" failure mode from the project memory.
**Fix:** Match on substrings, scoped to the rendered section, and exclude the card titles (`Top Assisters` does not contain `assists`):
```tsx
const { container } = render(<TopPerformersTable data={data} />);
expect(container.textContent).not.toMatch(/\bgoals?\b/i);
expect(container.textContent).not.toMatch(/\bassists?\b/i);
```
Before trusting it, red-check it once by temporarily rendering `{rank.value} goals` and confirming the test fails.

## Info

### IN-01: Test title claims case-insensitive sorting; `localeCompare` with defaults is not case-insensitive

**File:** `frontend/src/features/stats/TopPerformersTable.test.tsx:77`, `frontend/src/features/stats/TopPerformersTable.tsx:46`
**Issue:** `a.playerName.localeCompare(b.playerName)` without a `sensitivity` option places `adam` before `Mia` (locale-aware ordering). But it returns non-zero for `sam` vs `Sam` (a tertiary case difference), so the `playerId` tiebreak never applies to names that differ only in case. The ordering is still deterministic, so this is not a bug. The test title describes behavior the code does not have, and the fixture only proves the identical-name tiebreak. Sorting also depends on the runtime's default locale.
**Fix:** Change the test title to "locale-aware alphabetical", or, if case-insensitive ties are wanted, use `localeCompare(b.playerName, undefined, { sensitivity: 'base' })` and add a `sam`/`Sam` fixture.

### IN-02: "+N more" button's accessible name has no rank context

**File:** `frontend/src/features/stats/TopPerformersTable.tsx:130-137`
**Issue:** A screen-reader user hears "+2 more, button, collapsed" with nothing saying which card or rank it expands. When both cards have overflowing ranks, several identically named buttons appear in sequence (the D-11 test fixture renders three "+1 more" buttons). There is also no `aria-controls`. The initials avatar at line 120-124 is not `aria-hidden`, so each row reads as "AL Alice". That avatar behavior predates this phase.
**Fix:** Add an `aria-label` that carries the context. For example, `aria-label={isExpanded ? \`Show fewer ${rank.ordinal}-place ${card.title.toLowerCase()}\` : \`Show ${hiddenCount} more ${rank.ordinal}-place ${card.title.toLowerCase()}\`}`. Optionally add `aria-hidden="true"` to the initials span. If you do this, update the tests that query by name `'+1 more'` / `'Show less'`.

### IN-03: `PerformerRank.place` is exported but never read by the component

**File:** `frontend/src/features/stats/TopPerformersTable.tsx:19,41`
**Issue:** Only the unit tests read `place`. It is always `index + 1`, and the rendered output uses `ordinal` instead. It is a redundant field on an exported interface. It is harmless now, but it can drift if ordinals ever change.
**Fix:** Drop `place` and assert on `ordinal` in the tests, or leave it and accept it as test-only API. Either is fine.

---

_Reviewed: 2026-09-22T22:05:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
