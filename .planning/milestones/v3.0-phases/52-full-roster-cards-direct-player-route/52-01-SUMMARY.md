---
phase: 52-full-roster-cards-direct-player-route
plan: "01"
subsystem: frontend
tags: [player-trading-card, empty-state, deactivated-badge, ux]
dependency_graph:
  requires: []
  provides: [hasNoStats-empty-state-cue, showDeactivated-prop]
  affects: [PlayerTradingCard.tsx]
tech_stack:
  added: []
  patterns: [conditional-opacity-dimming, inline-rgba-badge-on-dark-surface]
key_files:
  created: []
  modified:
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
decisions:
  - hasNoStats keys on appearances === 0 (not goals/assists alone) — appearances is the canonical signal for "player had no match data for this filter"
  - Inner stat-cell wrapper carries opacity-30; outer frosted panel keeps existing isFetching opacity-50 — they stack independently
  - Outer frosted panel refactored to flexDirection column + alignItems center so the empty-state line can sit below the cells
  - showDeactivated badge uses inline rgba styles (not shadcn Badge) — CSS vars resolve to light-mode values on the dark maroon rgba(69,10,10,0.65) surface
  - showDeactivated prop defaults to false/undefined; no consumer passes it yet (wiring is plan 02)
metrics:
  duration_minutes: 2
  completed_date: "2026-06-23"
  tasks_completed: 2
  tasks_total: 2
  files_changed: 1
---

# Phase 52 Plan 01: Empty-State Cue + Deactivated Badge Summary

**One-liner:** Added hasNoStats empty-state dimming + "No stats for this selection" muted line, and a card-surface showDeactivated prop with inline-rgba "Deactivated" badge to PlayerTradingCard, without altering locked card geometry or palette.

---

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add empty-state cue (hasNoStats) inside frosted stats panel | 01ba921 | PlayerTradingCard.tsx |
| 2 | Add showDeactivated prop and card-surface Deactivated badge | a637686 | PlayerTradingCard.tsx |

---

## What Was Built

**Task 1 — Empty-state cue (CARD-02 / D-01):**
- `hasNoStats` derived after the `cardStats` query: `!isLoading && !isEmptySelection && cardStats !== undefined && cardStats.appearances === 0 && cardStats.goals === 0 && cardStats.assists === 0`
- Refactored outer frosted stats panel from `display: flex; justifyContent: space-around` to `flexDirection: column; alignItems: center` — all other panel styles (borderRadius, padding, backdropFilter, background, borderTop) unchanged
- Existing stat cells wrapped in an inner `<div style={{ display: 'flex', justifyContent: 'space-around', width: '100%' }}>` carrying `className={hasNoStats ? 'opacity-30' : ''}`
- "No stats for this selection" `<p>` rendered after the inner wrapper, inside the panel, with `aria-label="No statistics for this filter selection"`, `fontSize: 11px`, `fontWeight: 500`, `color: rgba(255,255,255,0.38)`, `letterSpacing: 0.04em`, `marginTop: 8px`
- Existing `isFetching && !isLoading ? 'opacity-50'` remains on the outer panel — stacks independently

**Task 2 — Deactivated badge (CARD-04 / D-02/D-03):**
- `showDeactivated?: boolean` added to `PlayerTradingCardProps` and to destructured params
- Badge rendered between player-name `<h2>` and position-badge row, gated on `{showDeactivated && ...}`
- Inline style: `color: rgba(255,255,255,0.7); border: 1px solid rgba(255,255,255,0.35); background: rgba(255,255,255,0.08); borderRadius: 9999px; padding: 2px 8px; fontSize: 10px; fontWeight: 600; letterSpacing: 0.08em; textTransform: uppercase; marginBottom: 7px`
- `aria-label="Player status: deactivated"` on the badge span
- No shadcn `<Badge>` import added — CSS vars are illegible on the dark card surface
- No consumer passes the prop yet; plan 02 wires it from PlayerDetailPage

---

## Verification

Frontend gate: `cd frontend && npm run lint && npm run test && npm run build`
- lint: PASS (0 warnings/errors)
- test: PASS (41 tests, 9 test files — including PlayerTradingCard.test.tsx 6 tests)
- build: PASS (tsc -b + vite build, 0 errors)

---

## Deviations from Plan

None — plan executed exactly as written.

The PATTERNS.md noted the outer frosted panel flex-direction change as required, and both task actions were applied precisely as specified. Badge inner div wrapper added for `justify-center` alignment (cosmetic only — badge is `inline-block` centered by the flex container).

---

## Known Stubs

None. No hardcoded empty values or placeholder text introduced. The `showDeactivated` prop is intentionally unwired from consumers — this is by design per the plan scope (plan 02 wires it). The prop defaults to `false`/`undefined`, so the default card behavior is unchanged.

---

## Threat Surface Scan

No new network endpoints, auth paths, file access patterns, or schema changes introduced. The `showDeactivated` prop renders deactivated status only when the caller explicitly passes `true` (T-52-01 mitigation confirmed — prop defaults to `false`/`undefined`, so token/public renders never show the badge).

---

## Self-Check: PASSED

- [x] `frontend/src/features/player-detail/PlayerTradingCard.tsx` exists and is modified
- [x] Commit 01ba921 exists (Task 1)
- [x] Commit a637686 exists (Task 2)
- [x] "No stats for this selection" present in PlayerTradingCard.tsx
- [x] "hasNoStats" present in PlayerTradingCard.tsx
- [x] "showDeactivated" present in PlayerTradingCard.tsx
- [x] "Player status: deactivated" aria-label present
- [x] Frontend gate green (lint + 41 tests + build)
