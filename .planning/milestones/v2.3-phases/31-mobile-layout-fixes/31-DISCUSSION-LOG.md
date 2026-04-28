# Phase 31: Mobile Layout Fixes - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-25
**Phase:** 31-mobile-layout-fixes
**Areas discussed:** Wide table columns, Roster player list, Match event entry table, SquadPicker Starters/Subs

---

## Wide Table Columns

| Option | Description | Selected |
|--------|-------------|----------|
| Hide secondary cols | Min/Game + % Min hidden on stats; GF/GA/GD hidden on standings with `hidden sm:table-cell`. No user toggle — always hidden on phones. | |
| Keep scroll only | overflow-x-auto already in place; user swipes to see all columns. No column hiding. | ✓ |
| You decide per table | Claude picks columns to hide per table. | |

**User's choice:** Keep scroll only
**Notes:** User asked whether hidden columns could be toggled by users — clarified that `hidden sm:table-cell` is always-hidden on phones with no user toggle. User preferred keeping all data accessible via scroll.

---

## Roster Player List

| Option | Description | Selected |
|--------|-------------|----------|
| Horizontal scroll | Wrap table in overflow-x-auto — consistent with every other table in the app. | ✓ |
| Hide less-used columns on mobile | Hide jersey number and/or positions on small screens. | |
| Responsive card per player | Replace table with stacked card layout on mobile. | |

**User's choice:** Horizontal scroll
**Notes:** Consistent pattern across the whole app.

---

## Match Event Entry Table

| Option | Description | Selected |
|--------|-------------|----------|
| Keep scroll only | Leave overflow-x-auto as-is. No redesign. | ✓ |
| Stacked card per event | Each event row becomes a compact card on mobile with better tap targets. | |
| You decide | Claude picks the right trade-off. | |

**User's choice:** Keep scroll only
**Notes:** User preferred consistency over a redesign, even though the 5-column interactive table is the most complex editing surface.

---

## SquadPicker Starters/Subs

| Option | Description | Selected |
|--------|-------------|----------|
| Stack on mobile | Change to `grid-cols-1 sm:grid-cols-2` | |
| Keep 2-column always | Leave `grid-cols-2` as-is | ✓ |
| You decide | Claude judges whether stacking is warranted | |

**User's choice:** Keep 2-column always
**Notes:** User OK with side-by-side layout on phones.

---

## Claude's Discretion

- Padding adjustments (`p-6` → responsive on pages that feel tight on phones)
- Stats page filter dropdown widths
- Any other minor spacing issues on narrow screens

## Deferred Ideas

None.
