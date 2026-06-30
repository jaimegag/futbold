# Phase 58: Table A11Y & Null-Date Sort - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-30
**Phase:** 58-table-a11y-null-date-sort
**Areas discussed:** A11y implementation shape, Keyboard pattern, Table scope, Null-last mechanism

---

## A11y implementation shape

| Option | Description | Selected |
|--------|-------------|----------|
| Shared SortableHeader component | One reusable component encapsulating focus + Enter/Space + aria-sort, used by all tables | ✓ |
| Inline per-table | Add tabIndex/onKeyDown/aria-sort directly in each table's header map | |
| You decide | Lock identical behavior; let planner choose shared vs inline | |

**User's choice:** Shared SortableHeader component.

---

## Keyboard pattern

| Option | Description | Selected |
|--------|-------------|----------|
| Button inside the <th> | <button> wrapping label inside <th aria-sort>; browser handles Enter/Space + focus, reuses shadcn ring (WAI-ARIA recommended) | ✓ |
| Focusable <th> | tabIndex + onKeyDown + role on the <th> itself | |
| You decide | Lock behavior; planner picks technique | |

**User's choice:** Button inside the <th>.

**Note:** User asked for clarification ("What's the difference vs how it works now? This is a fix, isn't it?"). Explained: sorting currently works by mouse-only via th onClick; headers aren't Tab-focusable, Enter/Space do nothing, no aria-sort for screen readers. Both options reach the same result; button-in-th lets the browser provide keyboard/focus for free (recommended), focusable-th hand-rolls it. User then chose button-in-th.

---

## Table scope

| Option | Description | Selected |
|--------|-------------|----------|
| All sortable tables | Apply to every table with interactive sort headers | ✓ |
| Only matches + tournaments | Limit to the two null-date-named tables | |
| Matches + tournaments + stats | The three groups in A11Y-01 text | |

**User's choice:** All sortable tables. Post-selection scout clarified the interactive-sortable set is MatchTable, TournamentTable, PlayerTable (ImportPreviewTable has static headers — excluded).

---

## Null-last mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| Custom sortingFn on date columns | Reusable comparator pushing null/undefined dates last in both directions | ✓ |
| TanStack sortUndefined:'last' | Built-in option + null→undefined normalization | |
| You decide | Lock behavior; planner picks comparator vs sortUndefined | |

**User's choice:** Custom sortingFn / comparator on the date columns.

**Landmine flagged (captured as D-07):** TanStack v8 inverts a custom sortingFn's return value for descending sort, so a naive comparator flips nulls to the top on desc. Implementation must make null-handling direction-immune (likely sortUndefined:'last' + null→undefined normalization, or a verified-direction-immune approach) and test null-last under BOTH directions.

---

## Claude's Discretion

- Shared component name/location and comparator helper location.
- Exact button styling to match current header text (must keep visible focus ring + unchanged labels).

## Deferred Ideas

None — discussion stayed within phase scope.
