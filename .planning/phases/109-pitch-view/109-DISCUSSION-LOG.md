# Phase 109: Pitch View - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-26
**Phase:** 109-pitch-view
**Areas discussed:** Card ↔ Pitch filter, Pitch size & chrome, Empty & edge states, Default view & UI-SPEC

---

## Card ↔ Pitch filter

| Option | Description | Selected |
|--------|-------------|----------|
| Shared selection | One filter; switching views keeps the pick; state lifted to page | ✓ |
| Independent filters | Each view its own filter, both open on the default | |
| You decide | Planner picks | |

| Option | Description | Selected |
|--------|-------------|----------|
| Same as Card's row | Select + multi-select, 357px centered | ✓ |
| Segmented tabs like /stats | Different look from Card on the same page | |

| Option | Description | Selected |
|--------|-------------|----------|
| Stats stays unfiltered | Filter row only on Card/Pitch | |
| Filter drives Stats too | One filter for all three views | ✓ (free text) |

**User's choice (Stats):** "I know it's scope creep but I realize that stats unfiltered make sense no more since everything else in the view has the filters."
Follow-up: Fold into Phase 109 (✓) vs defer to a new phase → folded as VIEW-15.

| Option | Description | Selected |
|--------|-------------|----------|
| Above the view, once | Page-level row under the toggle | ✓ |
| Inside each view | Each view renders the same row | |

---

## Pitch size & chrome

| Option | Description | Selected |
|--------|-------------|----------|
| Card width, 357px max | Same footprint as the trading card | ✓ |
| Full content width | ~672×896 on desktop | |
| You decide | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Top-position line only | Drop name (duplicates heading), keep `CM · 62%` | ✓ |
| Keep both, identical to /stats | | |
| Neither, pitch only | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, include % / % + min | Existing segmented control | ✓ |
| No, % only | | |

---

## Empty & edge states

| Option | Description | Selected |
|--------|-------------|----------|
| Message in place of pitch | Muted block, no empty outline | ✓ |
| Empty pitch + overlay message | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Distinct prompt for no selection | "Select a tournament…" vs no-data copy | ✓ |
| Same as no-data message | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Keep previous, then swap | No flicker | ✓ |
| Spinner in place | | |
| You decide | | |

---

## Default view & UI-SPEC

| Option | Description | Selected |
|--------|-------------|----------|
| Card default, not persisted | Unchanged behavior | ✓ |
| Card default, ?view= in URL | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Waive UI-SPEC | discuss → plan --skip-ui, as Phase 108 D-12 | ✓ |
| Run /gsd-ui-phase 109 | | |

---

## Claude's Discretion

- PitchView extraction shape and `PositionMinute[]` → `PlayerPositionBreakdown` adapter
- Query/cache sharing between Stats, Card and Pitch
- `%` / `% + min` switch placement and exact empty-state copy
- Stats zero-data rendering

## Deferred Ideas

None (Stats filtering was folded in, not deferred).
