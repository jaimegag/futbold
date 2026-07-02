---
phase: 60-centralize-frontend-query-keys
plan: 04
subsystem: frontend
tags: [refactor, query-keys, tanstack-query, dx]
requires:
  - "queryKeys factory (frontend/src/lib/queryKeys.ts) from plan 60-01"
provides:
  - "Dual manager/token-viewer keys routed through distinct factory functions"
  - "Test-pinned card-stats key produced by queryKeys.players.cardStats"
  - "Compound stats keys (aggregate, position-breakdown, player-stats) via factory"
affects:
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
  - frontend/src/features/player-view/usePlayerView.ts
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx
tech-stack:
  added: []
  patterns:
    - "Hierarchical queryKeys factory (TkDodo-style) as single source of truth (D-01)"
    - "Exact 1:1 key parity — no runtime invalidation-semantics change (D-02)"
key-files:
  created: []
  modified:
    - frontend/src/features/player-detail/PlayerDetailPage.tsx
    - frontend/src/features/player-view/usePlayerView.ts
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/features/stats/StatsPage.tsx
    - frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx
decisions:
  - "Kept detail*/view* as distinct factory functions — manager and token-viewer caches never collide (D-01, T-60-04)"
  - "Card-stats key left byte-identical so PlayerTradingCard.test.tsx stays green (D-02)"
  - "Used token! / playerId! non-null assertions to satisfy the factory's string/number param types where the enclosing enabled/queryFn already guaranteed presence"
metrics:
  tasks_completed: 3
  files_modified: 5
  completed: 2026-07-02
---

# Phase 60 Plan 04: High-Care Query-Key Consumers Summary

Migrated the five highest-care query-key consumer files — the dual manager/token-viewer keys and the compound/filtered stats keys, including the `PlayerTradingCard.test.tsx`-pinned card-stats key — to the `queryKeys` factory with byte-identical array output and no runtime behavior change.

## What Was Built

**Task 1 — Dual manager/token-viewer keys** (`72e00fd`)
- `PlayerDetailPage.tsx`: the `isManager` ternary stats/matches queries now resolve to `queryKeys.players.detailStats/viewStats` and `detailMatches/viewMatches`; the `['player', id]` player query uses `queryKeys.players.detail`.
- `usePlayerView.ts`: the three keys route through `queryKeys.players.viewStats / viewMatches / token`.
- `detail*` and `view*` kept as DISTINCT factory functions — not collapsed (D-01) — so manager and token caches stay partitioned.

**Task 2 — Test-pinned card-stats key** (`74618a6`)
- `PlayerTradingCard.tsx`: card-stats query now calls `queryKeys.players.cardStats(playerId, token, activeTab, effectiveTournamentIds, effectiveSeasons)`. The factory reproduces the exact `token ?? 'manager'` literal and the `activeTab`-gated sort-then-spread, so the array is byte-identical to what `PlayerTradingCard.test.tsx` asserts (`['player-detail','card-stats',1,'manager','all-time']`).
- Seasons/tournaments dropdown queries use the token-branch factory functions: `token ? viewSeasons(token) : stats.seasons()` and `token ? viewTournaments(token) : tournaments.all`.
- The pinned test passes unchanged (8/8).

**Task 3 — Compound stats keys** (`31bac8d`)
- `StatsPage.tsx`: `['tournaments']` → `queryKeys.tournaments.all`; `['stats-seasons']` → `queryKeys.stats.seasons()`; aggregate-stats → `queryKeys.stats.aggregate`; position-breakdown → `queryKeys.stats.positionBreakdown`.
- `PlayerMatchBreakdownDialog.tsx`: player-stats → `queryKeys.stats.playerBreakdown`.
- The three compound functions keep their UNCONDITIONAL both-list sort-then-spread (not tab-gated, unlike cardStats) — preserved exactly per D-02.

## Verification

- No literal `queryKey: [` remains in any of the five files; no residual `TOURNAMENTS_KEY` / raw `player-view` / `player-token` / `player` literal arrays.
- Frontend gate (CLAUDE.md mandatory) all green:
  - `npm run lint` — clean
  - `npm run test` — 121 passed (16 files), including the pinned `PlayerTradingCard.test.tsx`
  - `npm run build` (tsc -b + vite) — type-check + production build succeed

## Deviations from Plan

None — plan executed exactly as written. (Note: `node_modules` was not present in the fresh worktree; ran `npm ci` to enable the type-check/test gate. This is environment setup, not a code deviation.)

## Threat Flags

None. Internal frontend refactor only; manager-vs-token key duality preserved distinct (T-60-04 accept), no new endpoint/input/trust boundary. Attack surface unchanged.

## Self-Check: PASSED

- FOUND: frontend/src/features/player-detail/PlayerDetailPage.tsx (modified)
- FOUND: frontend/src/features/player-view/usePlayerView.ts (modified)
- FOUND: frontend/src/features/player-detail/PlayerTradingCard.tsx (modified)
- FOUND: frontend/src/features/stats/StatsPage.tsx (modified)
- FOUND: frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx (modified)
- FOUND commit: 72e00fd (Task 1)
- FOUND commit: 74618a6 (Task 2)
- FOUND commit: 31bac8d (Task 3)
