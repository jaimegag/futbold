# Phase 103: Trading Card Filter Consolidation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-22
**Phase:** 103-trading-card-filter-consolidation
**Areas discussed:** Consolidation shape, StatsPage's part, WR-02 fix mechanism, Skip the UI-SPEC step?

---

## Consolidation shape

| Option | Description | Selected |
|--------|-------------|----------|
| One hook | `useStatsFilterDefaults` owns the tab and selection state, the one-time seeding and the fallback; all three copies of the seeding code are deleted | ✓ |
| Pure functions only | Move the default-selection helpers to `lib/`, and each file keeps its own `useRef`/`useEffect` code | |

**User's choice:** One hook

---

## StatsPage's part

| Option | Description | Selected |
|--------|-------------|----------|
| Full adoption | StatsPage uses the hook and `STATS_FILTER_OPTIONS` and gains the empty-tournament → All Time fallback (behaviour changes only with zero tournaments) | ✓ |
| Hook with fallback off | StatsPage uses the hook with `fallback: false`, so behaviour matches today exactly | |
| Leave StatsPage alone | Consolidate only `/cards` and the card | |

**User's choice:** Full adoption

---

## WR-02 fix mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| Seed per resetKey | A ref records which `resetKey` the seeding was done for. No reset effect, so effect order doesn't matter. SC-4 reworded | ✓ |
| Reset effect first | Keep the true/false flags and declare the reset effect first. SC-4 unchanged, but the fix still depends on effect order | |

**User's choice:** Seed per resetKey
**Notes:** Claude added D-07: a key change also resets `tab`, which fixes the stranded-on-All-Time risk the todo names.

---

## Skip the UI-SPEC step?

| Option | Description | Selected |
|--------|-------------|----------|
| Skip it | Nothing users see changes, so go straight to `/gsd-plan-phase 103` | ✓ |
| Run it anyway | Standard discuss → ui → plan order | |

**User's choice:** Skip it

## Claude's Discretion

Hook name and file layout, how `resetKey` is built, test placement (must include a red-checked
test for the cached player-switch path).

## Deferred Ideas

None.
