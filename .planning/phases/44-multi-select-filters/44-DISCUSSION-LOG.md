# Phase 44: Multi-Select Filters - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-13
**Phase:** 44-multi-select-filters
**Areas discussed:** Control style, %Min mixed durations, Default & empty state, Select-all & clear affordances

---

## Control style

| Option | Description | Selected |
|--------|-------------|----------|
| Checkbox dropdown | Popover + checkbox list; trigger shows "2 selected". Closest to existing Select footprint, one reusable component, fits 357px card. | ✓ |
| Inline toggle chips | Togglable pills inline; visible but eats horizontal space, awkward in card. | |
| Searchable command multi-select | Popover + search + checkboxes; scales to many tournaments but more to build. | |

**User's choice:** Checkbox dropdown
**Notes:** Reused across all four selectors (Stats By Tournament/By Season, Cards filter bar, Player detail card).

---

## %Min with mixed game durations (FILT-06)

| Option | Description | Selected |
|--------|-------------|----------|
| Weighted per-tournament | %Min = totalMins / Σ(apps × that tournament's duration). Correct across mixed durations; backend rolls up per-tournament denominators. | ✓ |
| Hide when durations differ | Show %Min only if all selected tournaments share one duration; else hide column. | |
| Only for single selection | Show %Min / Min-per-Game only when exactly one tournament selected. | |

**User's choice:** Weighted per-tournament
**Notes:** Min/Game (mins ÷ apps) always combines fine and is duration-independent; only %Min needed a decision.

---

## Default & empty state

| Option | Description | Selected |
|--------|-------------|----------|
| Default first item; empty→prompt | Keep current pre-select-first behavior; deselect-all shows empty table + "Select one or more…" hint. | ✓ |
| Default none; empty→prompt | Start with nothing selected; changes initial render from today. | |
| Empty = show all | No selection = show all (like All Time); redundant with All Time tab. | |

**User's choice:** Default first item; empty → prompt
**Notes:** All Time tab stays as-is (no filter, not multi-select).

---

## Selection affordances

| Option | Description | Selected |
|--------|-------------|----------|
| Count in trigger | Trigger reads "N selected" (or single name); required by FILT-05. | ✓ |
| Select all | One-click select every option. | ✓ |
| Clear | One-click deselect everything. | ✓ |
| Just checkboxes | Minimal — only checkbox list + count. | ✓ (conflicting) |

**User's choice:** All four selected — "Just checkboxes" is mutually exclusive with Select all + Clear.
**Notes:** Resolved as: ship the full affordance set (count in trigger always present + Select all + Clear). First pass of this question was rephrased after the user flagged it as unclear.

---

## Claude's Discretion

- API param shape (list params `tournamentIds`/`seasons`; repeated-param vs CSV encoding)
- JPQL IN-clause rewrite + empty/null-list handling
- Per-tournament denominator rollup for weighted %Min (computed in `StatsService`)
- Array-aware TanStack query keys (preserving `card-stats` + token discriminant)
- Same list-filter treatment for position breakdown query

## Deferred Ideas

- Multi-select on the public read-only player token view — Future Requirements
- Saved/persisted filter sets — Future Requirements
- Per-tournament side-by-side comparison view — out of scope (combined totals only this milestone)
