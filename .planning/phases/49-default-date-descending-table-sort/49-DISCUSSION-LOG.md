# Phase 49: Default Date-Descending Table Sort - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-18
**Phase:** 49-default-date-descending-table-sort
**Areas discussed:** Sort affordance scope, MatchTable scope, Tests

---

## Sort affordance scope

| Option | Description | Selected |
|--------|-------------|----------|
| Wire clickable headers + default | Mirror AggregateStatsTable: clickable accessor-column headers (cursor/onClick/↑↓) on both tables + default desc sort | ✓ |
| Default sort only | Just set initial desc sort; leave headers non-interactive | |

**User's choice:** Wire clickable headers + default. Makes success criterion 3 user-observable and verifiable; consistent with the existing stats-table UX.

---

## MatchTable scope

| Option | Description | Selected |
|--------|-------------|----------|
| Touch only if adding clickable headers | MatchTable changes only because clickable headers are in scope; its matchDate-desc default already correct | ✓ |
| Always normalize both tables | Touch MatchTable regardless for code consistency | |

**User's choice:** Touch only if adding clickable headers. Since headers ARE being added, both tables change — MatchTable gets the header rendering, keeps its existing default.

---

## Tests

| Option | Description | Selected |
|--------|-------------|----------|
| Add a focused default-sort test each | MatchTable.test.tsx + TournamentTable.test.tsx asserting top row is most-recent date, mirroring TopPerformersTable.test.tsx | ✓ |
| No new tests | Rely on existing suite + manual check | |

**User's choice:** Add a focused default-sort test per table.

---

## Claude's Discretion

- Exact `↑`/`↓` glyph placement/spacing (match AggregateStatsTable).
- Test assertion style (rendered text vs row query) — follow TopPerformersTable.test.tsx.
- Whether to factor shared header rendering into a helper (inlining per-table is fine).

## Deferred Ideas

None — discussion stayed within phase scope.
