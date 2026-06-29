---
phase: 56-token-card-view-auth-fix
plan: "02"
subsystem: frontend
tags: [auth, player-view, token, trading-card, 401-redirect]
dependency_graph:
  requires: [token-scoped-seasons-endpoint, token-scoped-tournaments-endpoint]
  provides: [token-aware-card-filters, generalized-token-redirect-exemption]
  affects:
    - frontend/src/api/playerView.ts
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/lib/queryClient.ts
tech_stack:
  added: []
  patterns: [token-branched useQuery (mirrors cardStats), token-path 401 exemption]
key_files:
  created: []
  modified:
    - frontend/src/api/playerView.ts
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/lib/queryClient.ts
    - frontend/src/lib/queryClient.test.ts
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
requirements_completed: [AUTH-06]
decisions:
  - "D-04: generalized shouldRedirectOn401 exemption to the whole /api/player/{token}/* boundary via match(/\\/api\\/player\\/([^/]+)\\//) + non-all-digits check — exempts any UUID-token GET (stats/matches/seasons/tournaments) while numeric /api/player/{id}/token and plural /api/players/{id}/view/* still redirect. Uses the same \\d+ rule as the backend interceptor, so digit-leading UUIDs are correctly treated as tokens"
  - "D-03: PlayerTradingCard branches the seasons/tournaments queries on the token prop — playerViewApi.getSeasons/getTournaments(token) for viewers, statsApi.getSeasons()/tournamentsApi.getAll() for managers (unchanged)"
metrics:
  duration: "~inline orchestrator execution (executor sandbox blocked all tools)"
  completed: "2026-06-29"
  tasks_completed: 3
  files_changed: 5
---

# Phase 56 Plan 02: Token-Aware Card Filters + Generalized Redirect Exemption

Close the AUTH-06 regression: token viewers can open the trading card and change the season/tournament filters without being bounced to `/login`.

## What Was Built

1. **`playerViewApi.getSeasons(token)` / `getTournaments(token)`** (`playerView.ts`) — mirror `getMatchHistory(token)`: `GET /api/player/{token}/seasons` → `string[]`, `GET /api/player/{token}/tournaments` → `Tournament[]`, both `credentials: 'include'` via `handleResponse`. These call the global-list backend endpoints added in 56-01.
2. **Token-branched card filter queries** (`PlayerTradingCard.tsx`) — the season/tournament `useQuery`s now use token-scoped queryKeys + queryFns when a `token` prop is present, falling back to the manager `statsApi.getSeasons()` / `tournamentsApi.getAll()` otherwise. Mirrors the existing `cardStats` token-branch. Seeding effects and the manager branch are untouched.
3. **Generalized 401-redirect exemption** (`queryClient.ts`) — replaced the verb-specific `(stats|matches)` regex with a public-token-boundary match: exempt `/api/player/{seg}/…` when `seg` is non-numeric. Manager numeric share-link (`/api/player/42/token`) and plural manager view (`/api/players/42/view/*`) still redirect.

## Verification

- `queryClient.test.ts`: **15 tests** (added `/seasons`, `/tournaments`, and digit-leading-UUID exempt cases; existing manager-path guards still return true).
- `PlayerTradingCard.test.tsx`: 6 tests green (mock gains `getSeasons`/`getTournaments`).
- Full frontend gate: `npm run lint` clean, `npm run test` **64/64 passing**, `npm run build` clean.

## Notes / Deviations

- The executor agent for this plan had Bash + Edit/Write fully denied by the sandbox and made no changes. The orchestrator executed the plan inline on `main` (workflow sequential-fallback): three atomic commits (`a7e90b5` exemption, `a27c69b` card filters + api, plus this SUMMARY), each verified green. No deviation from the plan's intent — same files, same approach.

## Self-Check: PASSED
