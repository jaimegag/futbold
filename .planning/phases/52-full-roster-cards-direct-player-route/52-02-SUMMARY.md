---
phase: 52-full-roster-cards-direct-player-route
plan: "02"
subsystem: frontend
tags: [player-detail, deactivated-badge, cards-page, manager-context, information-disclosure]
dependency_graph:
  requires: [showDeactivated-prop]
  provides: [manager-deactivated-badge-wired, CARD-01-verified, CARD-03-verified, CARD-04-complete]
  affects: [PlayerDetailPage.tsx]
tech_stack:
  added: []
  patterns: [shadcn-Badge-outline-on-light-surface, playerQuery-data-active-gate, isManager-defense-in-depth]
key_files:
  created: []
  modified:
    - frontend/src/features/player-detail/PlayerDetailPage.tsx
  verified_unchanged:
    - frontend/src/features/cards/CardsPage.tsx
decisions:
  - Badge gate uses playerQuery.data.active (full Player DTO from playersApi.getById), NOT statsQuery.data.player.active — PlayerViewDto.PlayerInfo has no active field
  - shadcn Badge variant="outline" used for page-surface (bg-background light context) — CSS vars resolve correctly; card-surface badge (plan 01) uses inline rgba instead
  - isManager && prefix on showDeactivated provides defense-in-depth: non-manager sessions fall through to token-style render and never see the badge regardless
  - Token/external branch (branch 6) left completely untouched per D-04
  - CardsPage verified as-is — no edits needed; filter(p => p.active) already present
metrics:
  duration_minutes: 8
  completed_date: "2026-06-23"
  tasks_completed: 2
  tasks_total: 2
  files_changed: 1
---

# Phase 52 Plan 02: Manager Deactivated Badge Wiring + CardsPage Verification Summary

**One-liner:** Wired the showDeactivated prop from PlayerDetailPage manager branch to PlayerTradingCard (using playerQuery.data.active, not the stats DTO), and verified CardsPage already satisfies CARD-01/CARD-03 with no edits needed.

---

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Manager-only Deactivated badge in PlayerDetailPage + wire showDeactivated | 39ddb36 | PlayerDetailPage.tsx |
| 2 | Verify CardsPage satisfies CARD-01 / CARD-03 (full active roster, deactivated excluded) | — (no edit) | CardsPage.tsx verified |

---

## What Was Built

**Task 1 — Manager-only Deactivated badge + showDeactivated wiring (CARD-04 / D-02 / D-03):**
- Added `import { Badge } from '@/components/ui/badge'` to `PlayerDetailPage.tsx`
- In the manager branch (`if (isManager)`, branch 5), inside `<div className="flex-1">` after `<p>#{player.jerseyNumber}</p>`, added:
  ```tsx
  {playerQuery.data && !playerQuery.data.active && (
    <Badge variant="outline" className="mt-1">Deactivated</Badge>
  )}
  ```
  Gate reads `playerQuery.data.active` (the full `Player` from `playersApi.getById`, which includes `active: boolean`). Does NOT use `statsQuery.data.player.active` — `PlayerViewDto.PlayerInfo` has no `active` field.
- In the manager `cardView` branch, `<PlayerTradingCard>` now receives:
  ```tsx
  showDeactivated={isManager && playerQuery.data != null && !playerQuery.data.active}
  ```
  The `isManager &&` prefix is defense-in-depth (T-52-03/T-52-04 mitigations).
- Token/external branch (branch 6, lines 198-229) is completely unchanged — `<PlayerTradingCard>` in that branch receives no `showDeactivated` prop (D-04 satisfied).

**Task 2 — CardsPage verified (CARD-01 / CARD-03):**
- `playersApi.getAll` with queryKey `['players']`: CONFIRMED at lines 22-25
- `.filter(p => p.active)` before sort/render: CONFIRMED at lines 65-67
- No `showDeactivated` prop passed in `players.map(...)`: CONFIRMED at lines 165-175
- No edits made. All three assertions held. CARD-01 and CARD-03 already satisfied by existing code.

---

## Verification

Frontend gate: `cd frontend && npm run lint && npm run test && npm run build`
- lint: PASS (0 warnings/errors)
- test: PASS (41 tests, 9 test files — including PlayerTradingCard.test.tsx 6 tests, CardsPage.test.tsx 4 tests)
- build: PASS (tsc -b + vite build, 0 errors; pre-existing chunk size warning is not new)

---

## Deviations from Plan

None — plan executed exactly as written. Task 1 changes applied precisely per PATTERNS.md and UI-SPEC. Task 2 confirm that no edits were needed (as predicted by PATTERNS.md "CardsPage.tsx — Verify only" section).

---

## Known Stubs

None. The `showDeactivated` prop is now fully wired from `PlayerDetailPage` manager branch to `PlayerTradingCard`. No hardcoded empty values, placeholder text, or unwired data paths introduced.

---

## Threat Surface Scan

No new network endpoints, auth paths, file access patterns, or schema changes introduced.

**T-52-03 (Information Disclosure — badge leaking to public/token):** Mitigated. Badge and `showDeactivated` are inside the `if (isManager)` branch only. Token branch (branch 6) `<PlayerTradingCard>` call has no `showDeactivated` prop. Confirmed via grep.

**T-52-04 (Information Disclosure — viewer seeing manager-only status):** Mitigated. A logged-in viewer has `isManager === false` (no `user`), falls through to token-style render. The `isManager &&` prefix on the gate is defense-in-depth.

**T-52-05 (Information Disclosure — /cards grid exposing deactivated players):** Mitigated. `.filter(p => p.active)` confirmed present in CardsPage. Grid never receives `showDeactivated`.

---

## Self-Check: PASSED

- [x] `frontend/src/features/player-detail/PlayerDetailPage.tsx` modified (Badge import + badge render + showDeactivated prop)
- [x] Commit 39ddb36 exists (Task 1)
- [x] `showDeactivated={isManager` present in PlayerDetailPage.tsx
- [x] `playerQuery.data` (not `statsQuery.data.player.active`) used as badge gate
- [x] Token branch untouched — no `showDeactivated` in branch 6 `<PlayerTradingCard>` call
- [x] CardsPage.tsx: `playersApi.getAll` present, `.filter(p => p.active)` present, `showDeactivated` absent
- [x] Frontend gate green (lint + 41 tests + build)
