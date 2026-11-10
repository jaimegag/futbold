---
phase: 60-centralize-frontend-query-keys
plan: 03
subsystem: frontend
tags: [refactor, query-keys, tanstack-query, tournament, roster]
requires:
  - "queryKeys factory (frontend/src/lib/queryKeys.ts) from plan 60-01"
provides:
  - "Tournament + roster consumer components deriving all cache keys from the queryKeys factory"
affects:
  - frontend/src/features/tournament
  - frontend/src/features/roster
tech-stack:
  added: []
  patterns:
    - "Cache keys resolved through the central queryKeys factory (no raw string-array literals)"
key-files:
  created: []
  modified:
    - frontend/src/features/tournament/TournamentPage.tsx
    - frontend/src/features/tournament/TournamentDetailPage.tsx
    - frontend/src/features/tournament/CupBracketSection.tsx
    - frontend/src/features/tournament/LeagueStandingsTable.tsx
    - frontend/src/features/roster/RosterPage.tsx
    - frontend/src/features/roster/GetLinkDialog.tsx
decisions:
  - "GetLinkDialog passes `player?.id as number` to queryKeys.players.token(): preserves byte-identical `['player-token', undefined]` key when no player is selected (D-02), while satisfying the factory's `number` signature. The query stays `enabled`-gated on `player?.id != null` so the undefined-id key never fetches."
metrics:
  duration: "~1 session (resumed after session-limit interruption)"
  completed: 2026-07-02
  tasks: 3
  files: 6
---

# Phase 60 Plan 03: Migrate Tournament + Roster Consumers to queryKeys Factory Summary

Migrated all six tournament- and roster-feature consumer components to derive their TanStack Query cache keys from the central `queryKeys` factory, eliminating every raw string-array literal, the local `STANDINGS_KEY`, and the imported `TOURNAMENTS_KEY`/`MATCHES_KEY` constants — a purely mechanical, byte-identical-key centralization (D-02).

## What Was Built

**Task 1 — tournament pages, bracket, standings** (commit 9e57414):
- `TournamentPage`: `TOURNAMENTS_KEY` import dropped → `queryKeys.tournaments.all`.
- `TournamentDetailPage`: `['tournament', id]` → `queryKeys.tournaments.detail(id)`; `MATCHES_KEY` import dropped → `queryKeys.matches.all`.
- `CupBracketSection`: all 5 occurrences of `['bracket', tournamentId]` (1 query + 4 invalidations across `MatchCard`, `AddExternalMatchForm`, and the two `CupBracketSection` mutations) → `queryKeys.tournaments.bracket(tournamentId)`.
- `LeagueStandingsTable`: local `const STANDINGS_KEY = ['standings', tournamentId]` deleted; the query and all three invalidations → `queryKeys.tournaments.standings(tournamentId)`.

**Task 2 — roster consumers** (commit 28d7646):
- `RosterPage`: `['players']` → `queryKeys.players.all`.
- `GetLinkDialog`: both `['player-token', id]` sites (query + invalidate) → `queryKeys.players.token(player?.id as number)`.

**Task 3 — frontend gate**: verification only, no code changes.

## Verification

- Per-task automated checks: no residual `queryKey: [` literal and no `STANDINGS_KEY`/`TOURNAMENTS_KEY`/`MATCHES_KEY` identifier in the six files; `queryKeys.players.token` present in `GetLinkDialog` for both sites; `npx tsc -b --noEmit` clean after each task.
- Full CLAUDE.md frontend gate (Task 3):
  - `npm run lint` → exit 0 (eslint clean)
  - `npm run test` → 16 files, 121 tests passed
  - `npm run build` → `tsc -b` + `vite build` succeeded (2352 modules; pre-existing 500 kB chunk-size advisory only, not introduced by this plan)

## Deviations from Plan

None — plan executed as written. `npm ci` was run first because this fresh worktree had no `node_modules`; that is environment setup, not a plan deviation.

## Known Stubs

None.

## Threat Flags

None. Internal frontend refactor; cache keys are client-only compile-time constants. No new endpoint, auth path, input, or data flow (matches the plan threat register: T-60-03 accept, T-60-SC N/A).

## Self-Check: PASSED

- Files modified all present on disk (6/6 confirmed via edits).
- Commits present: 9e57414 (Task 1), 28d7646 (Task 2).
