---
created: 2026-10-19T00:00:00.000Z
title: Roster Actual Positions scored on each player's own last season played, not all time
area: roster
resolves_phase: null  # not yet scoped; raised during Phase 124 UAT
---

## Ask (operator, Phase 124 UAT, 2026-10-19)

The top-3 Actual Positions badges on `/roster` are computed over **all time** today. They should be
the top 3 of **each player's own last season played**. This was confirmed explicitly against the
other reading, "the team's latest season for everyone". A player who sat out the team's newest
season keeps the badges from the last season they actually played.

## Where it lives today

- `frontend/src/features/roster/RosterPage.tsx:31-33` — a single all-time query,
  `queryKeys.stats.positionBreakdown('all-time', [], [])` → `statsApi.getPositionBreakdown()`.
- `frontend/src/features/roster/actualRole.ts` — `deriveActualRoles` (10% share floor, top 3).
  Its rules don't change; only its input does.
- `StatsService.getPositionBreakdown(tournamentIds, seasons)` — its `seasons` filter applies to
  the whole team. One call cannot give each player a different season, so a per-player "last
  season" needs either a new aggregate or N calls.

## Likely shape (decide in discussion/planning)

- **Backend:** add a roster aggregate of position minutes grouped by player and season. Either
  pick each player's max season with minutes server-side, or return the per-season rows and let
  the frontend pick. Compare `PlayerRepository.findJoinedSeasons` (MIN season, from Phase 124),
  which is the mirror image of this query.
- **Open question:** a player whose only minutes are in tournaments with a null `season`
  (tournament 8 in dev data) has no last season. Should those fall back to all time, or show
  nothing?
- **Open question:** how is "last" ordered? `season` is a string such as `2025-26`. Lexical MAX
  works for that format. `findJoinedSeasons` already relies on lexical MIN.
- **Open question:** does the player Stats tab or `/cards` also use all time, and should they
  stay that way? They are out of scope unless the operator says otherwise.
- Must keep the Phase 124 group colours (ROST-19) and the player-view API boundary (T-124-01).
