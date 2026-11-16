# Phase 137: Top 5 Performers - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-15
**Phase:** 137-top-5-performers
**Areas discussed:** UI-SPEC waive or run, Look of 4th and 5th, Card height on desktop, Browser-check data

---

## UI-SPEC waive or run

| Option | Description | Selected |
|--------|-------------|----------|
| Waive it | No design change; this CONTEXT carries what a UI-SPEC would say | ✓ |
| Run /gsd-ui-phase | Write a UI-SPEC.md first; only useful if 4th/5th or the card heights get a new treatment | |

**User's choice:** Waive it

---

## Look of 4th and 5th

| Option | Description | Selected |
|--------|-------------|----------|
| Identical to 1st–3rd | Keeps Phase 102 D-01's shared classes; matches STAT-24's "as legible" | ✓ |
| Slightly lighter | Muted or smaller 4th/5th to keep a podium feel; reverses D-01 | |
| Divider after 3rd | Same styles, with a thin rule between 3rd and 4th | |

**User's choice:** Identical to 1st–3rd

---

## Card height on desktop

| Option | Description | Selected |
|--------|-------------|----------|
| Let each card grow | As today; the shorter card leaves white space below it | ✓ |
| Stretch to equal height | Both cards the same height, bottom edges aligned | |

**User's choice:** Let each card grow

---

## Browser-check data

| Option | Description | Selected |
|--------|-------------|----------|
| Synthetic futbold_demo | seed-demo.sh, extended with an uncommitted scratch SQL file if needed, then dropped | ✓ |
| Real local DB, names withheld | Real dev data, with only layout facts recorded | |
| Change seed-demo.sql | Commit the 5-place and tie shape into the demo seed (also changes the README dataset) | |

**User's choice:** Synthetic futbold_demo

---

## Claude's Discretion

- How the ordinal constant is extended
- Whether one extra regression test for a tie at 4th or 5th is needed
- Test fixtures and titles

## Deferred Ideas

None.
