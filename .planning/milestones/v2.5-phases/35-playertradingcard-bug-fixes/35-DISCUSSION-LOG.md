# Phase 35: PlayerTradingCard Bug Fixes - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-16
**Phase:** 35-PlayerTradingCard Bug Fixes
**Areas discussed:** BUG-05 loading UX, Verification strategy

---

## BUG-05 Loading UX

### Q1: How should the card behave while new stats load on tab switch?

| Option | Description | Selected |
|--------|-------------|----------|
| Blank values (—) | Use isFetching: stat numbers show — during any refetch. Simple one-line change per stat. | |
| Stale + opacity overlay | Keep showing previous stats but dim (opacity-50) the stats section while isFetching && !isLoading. | ✓ |
| You decide | Claude picks simpler approach (blank values). | |

**User's choice:** Stale + opacity overlay

---

### Q2: Where should the opacity overlay apply during refetch?

| Option | Description | Selected |
|--------|-------------|----------|
| Stats section only | Only the wave + stats row dims (opacity-50). Photo, name, position badges stay visible. | ✓ |
| Entire card | The whole card container dims. | |
| You decide | Claude picks stats section only. | |

**User's choice:** Stats section only

---

### Q3: Should the initial card load (isLoading) still show blank values (—)?

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, keep — on initial load | Initial load keeps current behavior; refetches use opacity overlay. Two distinct states. | ✓ |
| Unify both with opacity | Use opacity overlay for both initial load and refetches (just isFetching). | |

**User's choice:** Yes, keep — on initial load

---

### Q4: Should the opacity overlay include a spinner icon?

| Option | Description | Selected |
|--------|-------------|----------|
| Dim only (opacity-50) | Just lower opacity on the stats section. Subtle. | ✓ |
| Dim + small spinner | Opacity + a small spinning SVG centered over the stats row. | |
| You decide | Claude picks dim only — less is more. | |

**User's choice:** Dim only (opacity-50)

---

## Verification Strategy

### Q1: How to verify BUG-03 (token query key collision)?

| Option | Description | Selected |
|--------|-------------|----------|
| Manual browser test | Open manager view + /p/:token in separate tabs, confirm distinct Network requests. | ✓ |
| Automated integration test | React Testing Library test confirming separate query keys. | |
| You decide | Claude picks manual browser test. | |

**User's choice:** Manual browser test

---

### Q2: How to verify BUG-04 (seasons/tournaments queries skip in controlled mode)?

| Option | Description | Selected |
|--------|-------------|----------|
| DevTools Network tab | Navigate to /cards, confirm no per-card requests to /api/stats/seasons or /api/tournaments. | ✓ |
| React Query DevTools | Use TanStack Query devtools to see query counts — confirm once per filter bar, not per card. | |
| You decide | Claude picks DevTools Network tab. | |

**User's choice:** DevTools Network tab

---

## Claude's Discretion

- BUG-03 query key discriminant string: `token ?? 'manager'` — human-readable sentinel for the manager context
- BUG-05 opacity class: `opacity-50` on the `mt-auto` stats wrapper div
- No tests written for these fixes — manual UAT matches the phase scope

## Deferred Ideas

None — discussion stayed within phase scope.
