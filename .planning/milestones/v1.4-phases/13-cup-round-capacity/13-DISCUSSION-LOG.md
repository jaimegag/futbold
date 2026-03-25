# Phase 13: Cup Round Capacity - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-24
**Phase:** 13-cup-round-capacity
**Areas discussed:** 3rd Place ordering, New-round button

---

## 3rd Place Ordering

| Option | Description | Selected |
|--------|-------------|----------|
| SF → 3P → Final | Chronological bracket order — 3rd place match played alongside Final weekend | ✓ |
| SF → Final → 3P | Final stays last; 3rd Place appended after as a secondary match | |

**User's choice:** SF → 3P → Final (chronological order)
**Notes:** Full sequence: Round of 16 → Quarter-Final → Semi-Final → 3rd Place → Final

---

## New-Round Button

| Option | Description | Selected |
|--------|-------------|----------|
| Leave it alone | Only per-round buttons get hidden; bottom "new round" form stays as-is | ✓ |
| Hide when all 5 rounds full | Hide bottom button once all standard rounds reach capacity | |

**User's choice:** Leave it alone
**Notes:** Capacity enforcement only applies to per-round "+ Add additional match" buttons, not the bottom "new round" form.

---

## Claude's Discretion

- Capacity data source in MatchForm (use bracket API for the selected tournament)
- Capacity map as a frontend constant (hardcoded, not fetched)
- "Hidden" means not rendered (vs disabled)

## Deferred Ideas

None.
