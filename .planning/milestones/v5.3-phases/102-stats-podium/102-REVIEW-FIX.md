---
phase: 102-stats-podium
fixed_at: 2026-09-22T22:09:00Z
review_path: .planning/phases/102-stats-podium/102-REVIEW.md
iteration: 1
findings_in_scope: 1
fixed: 1
skipped: 0
status: all_fixed
---

# Phase 102: Code Review Fix Report

**Fixed at:** 2026-09-22T22:09:00Z
**Source review:** .planning/phases/102-stats-podium/102-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 1 (fix_scope: critical_warning)
- Fixed: 1
- Skipped: 0
- Out of scope (Info, not attempted): 3 (IN-01, IN-02, IN-03)

## Fixed Issues

### WR-01: D-05 "no unit word" test cannot fail on a realistic regression

**Files modified:** `frontend/src/features/stats/TopPerformersTable.test.tsx`
**Commit:** bc9c98b0
**Applied fix:** The D-05 test used to call `screen.queryByText('goals')`, an exact full-node match. It now checks the rank rows of both populated cards, found with the existing `rankGroupsIn(cardFor(title))` helpers. The card titles and the "Top Performers" heading are therefore never part of the checked text. The test asserts that each card has at least one rank row, so the check can't pass on an empty set. It then matches `/\bgoals?\b/i` and `/\bassists?\b/i` against the rows' text.

**I changed the reviewer's suggested fix.** It used `container.textContent`, and the red-check showed that form still misses the defect. `textContent` joins adjacent nodes with no separator, so a regressed row reads `"1st5 goalsAAlice"`. Because `goalsA` is one run of word characters, the trailing `\b` never matches, and the test stayed green against the injected `{rank.value} {card.stat}`. The test now walks the text nodes with a `TreeWalker` and joins them with a space (`"1st 5   goals A Alice"`), so the word boundary works.

**Red-check (component temporarily changed, then reverted):**
| Injected into `TopPerformersTable.tsx` value span | Result | Failing assertion |
|---|---|---|
| `{rank.value} {card.stat}` | FAIL | `TopPerformersTable.test.tsx:345:27`: `expected '1st 5   goals A Alice' not to match /\bgoals?\b/i` |
| `{rank.value} goals` (literal) | FAIL | `TopPerformersTable.test.tsx:345:27`: `expected '1st 5  goals A Alice' not to match /\bgoals?\b/i` |
| `{rank.value}{card.stat === 'assists' ? ' assists' : ''}` | FAIL | `TopPerformersTable.test.tsx:346:27`: `expected '1st 3  assists A Alice' not to match /\bassists?\b/i` |
| none (HEAD component) | PASS | none |

After the red-check I reverted the component with `git checkout --`. `git diff --quiet HEAD -- frontend/src/features/stats/TopPerformersTable.tsx` confirmed it is byte-identical to HEAD. Only the test file was committed.

**False-positive exclusions:** The card titles ("Top Scorers"/"Top Assisters") and the section heading are outside the rank-row grid divs, so they are never checked. The fixture player name is "Alice". The empty-state copy is not rendered by this test, since the fixture has non-zero goals and assists.

**Verification (run in the main checkout, `/Users/jaime/workspace/futbold`; `workflow.use_worktrees: false`, so no worktree was used):**
- `npm run lint`: clean (exit 0)
- `npm run test -- src/features/stats/TopPerformersTable.test.tsx`: 25/25 passed
- `npm run build`: built successfully. The only output was the existing chunk-size advisory.

## Skipped Issues

These were out of scope for `fix_scope: critical_warning` and were not attempted:

### IN-01: Test title claims case-insensitive sorting; `localeCompare` with defaults is not case-insensitive

**File:** `frontend/src/features/stats/TopPerformersTable.test.tsx:77`, `frontend/src/features/stats/TopPerformersTable.tsx:46`
**Reason:** out of scope (Info; fix_scope is critical_warning)
**Original issue:** `localeCompare` without `sensitivity` is not case-insensitive, so the test title describes behavior the code does not have. Ordering is still deterministic.

### IN-02: "+N more" button's accessible name has no rank context

**File:** `frontend/src/features/stats/TopPerformersTable.tsx:130-137`
**Reason:** out of scope (Info; fix_scope is critical_warning)
**Original issue:** Several identically named "+N more" buttons have no card or rank context and no `aria-controls`. The initials avatar is not `aria-hidden`, but that predates this phase.

### IN-03: `PerformerRank.place` is exported but never read by the component

**File:** `frontend/src/features/stats/TopPerformersTable.tsx:19,41`
**Reason:** out of scope (Info; fix_scope is critical_warning)
**Original issue:** The `place` field is only read by the tests. It is redundant with `ordinal` and could drift from it.

---

_Fixed: 2026-09-22T22:09:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
