# Phase 70: Position Model - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-18
**Phase:** 70-position-model
**Areas discussed:** Actual-role summary + noise filter, squad_size form UX + default, Preferred-vs-actual layout, Empty state

---

## Roster actual-role indicator

| Option | Description | Selected |
|--------|-------------|----------|
| Single top position chip | One position with most minutes | |
| Top 2–3 positions | 2–3 most-played as small chips | ✓ |
| Mini distribution bar | Tiny inline PositionBars | |

**User's choice:** Top 2–3 positions
**Notes:** Detail page keeps the fuller bar breakdown regardless. Chips must be visually distinct from preferred badges.

---

## Noise filter (cameo minutes)

| Option | Description | Selected |
|--------|-------------|----------|
| Min % threshold (~≥10%) | Ignore positions below a small share of total minutes | ✓ |
| No filter — show all played | Every position with any minutes counts | |
| Top-N only (implicit filter) | Cap at top position(s) by minutes | |

**User's choice:** Min % threshold (~≥10%)
**Notes:** Keep threshold a single tunable constant. Combines with the top-2–3 cap.

---

## squad_size default for new tournaments

| Option | Description | Selected |
|--------|-------------|----------|
| Default to 9 | Mid-transition; new tournaments most likely 9v9 | ✓ |
| Default to 7 | Keep 7 default | |
| No default — require a pick | Force explicit 7/9/11 each time | |

**User's choice:** Default to 9
**Notes:** Existing tournaments backfill to 7 regardless; field editable on create/edit.

---

## Preferred-vs-actual layout (player detail / card)

| Option | Description | Selected |
|--------|-------------|----------|
| Two stacked sections | Preferred badges above, actual bars below | |
| Side-by-side columns | Direct comparison, tighter on mobile | |
| Integrated | Preferred badges annotated with actual % | |

**User's choice:** Free-text — do NOT change the existing stats or card components (badges + position %). Add preferred positions to the player detail *page*, but NOT inside the cards.
**Notes:** Reframes POS-05 as additive: existing actual-% components and the trading card are frozen; preferred positions are a new element on the page only.

---

## Empty state (no qualifying minutes yet)

| Option | Description | Selected |
|--------|-------------|----------|
| 'No match data yet' + preferred only | Subtle note, fall back to preferred | |
| Show preferred only, no note | Silent fallback, no actual-role element | ✓ |
| Empty/zeroed bars | Always-visible 0% slot | |

**User's choice:** Show preferred only, no note
**Notes:** Applies to both new signings and the whole squad when 9v9 first starts with no 9v9 games.

## Claude's Discretion

- LWB/RWB ordering in the position list/selector
- Exact placement of the preferred-positions element on the detail page
- Whether/where to show `squad_size` read-only on tournament header/list
- Actual-role chip styling (must be distinct from preferred badges)
- Drift-guard mechanism (test vs. codegen)

## Deferred Ideas

- 11v11 support (POS-F1)
- Formation / pitch-layout diagram (POS-F2)
- DB-migration integration test — already assigned to Phase 74 (not folded)
