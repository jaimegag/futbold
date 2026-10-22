# Phase 127: Roster Actual Positions by Last Season - Context

**Gathered:** 2026-10-21
**Status:** Ready for planning

<domain>
## Phase Boundary

The Actual Positions badges on `/roster` (desktop table and mobile card stack) are scored on each
player's own last season played instead of on all time (ROST-25). Only the badges' input data
changes. The badge markup, the GK/DEF/MID/FWD group colours (ROST-19) and the selection rules
(`deriveActualRoles`: 10% share floor, top 3, most minutes first) are unchanged. No other surface
changes, and the token-reachable player-view API gains no field (T-124-01).

</domain>

<decisions>
## Implementation Decisions

### Which minutes count
- **D-127-01:** A player's **last season** is the **lexical MAX of the non-null
  `tournaments.season`** among the tournaments where they have position minutes. Lexical MAX is
  the mirror of Joined's lexical MIN (124 D-09, `PlayerRepository.findJoinedSeasons`) and carries
  the same caveat: string order is chronological for the `YYYY` and `YYYY-YY` shapes the
  tournament form accepts, and a mixed `2025` vs `2025-26` pair sorts by string, not by meaning.
  Accepted, not guarded.
- **D-127-02:** The badges are computed from the player's **position minutes in that season only**
  (every tournament with that season string, summed per position), then fed to
  `deriveActualRoles` unchanged.
- **D-127-03:** **Null-season minutes are ignored whenever the player has any minutes in a real
  season.** They cannot be placed in a season, so they never join the last season's totals. This
  is the same rule as Joined (null seasons ignored).
- **D-127-04:** **All-time fallback.** A player whose position minutes are *all* in null-season
  tournaments is scored on all their minutes (in practice, those null-season minutes), so a player
  who has played never shows an empty cell just because a tournament is missing its season. An
  empty cell (`—` / no badges) stays reserved for a player with no position minutes at all, as
  today (success criterion 2).
- **D-127-05:** Last season is determined from the **same data the badges are computed from**
  (`player_match_position_minutes`, the source of today's `findPositionBreakdown`), not from
  `player_match_stats.minutes_played`, so the chosen season is never one with no position rows,
  which would leave the cell empty. Match-status filtering stays whatever `findPositionBreakdown`
  does today (none). This phase does not change what counts as a minute.

### Where the pick happens
- **D-127-06:** **Server-side, on `PlayerResponse`.** The backend picks each player's season
  (D-127-01 to D-127-04) and returns that season's per-position minutes as a new field on
  `GET /api/players`, the same way `lastAppeared`/`joinedSeason` arrived in 124 D-03/D-12
  (`PlayerService.PlayerActivity`, one aggregate query rather than per-player calls). The frontend
  runs `deriveActualRoles` on that field. Field name and shape are the planner's call (e.g. a list
  of `{position, minutes}` matching `StatsDto.PositionMinuteResponse`), but it must be an existing
  type's shape, not a new one, where one fits.
- **D-127-07:** `RosterPage` **drops its all-time `statsApi.getPositionBreakdown()` query**, along
  with the `positionBreakdownError` console logging that existed only for it. The roster's Actual
  Positions come from the players query alone. The `/api/stats/position-breakdown` endpoint itself
  stays: the Stats page and player detail still use it.
- **D-127-08:** **T-124-01 boundary holds.** The new field lives on `PlayerResponse` only.
  `PlayerViewDto` and `PlayerViewService` are untouched, and the existing
  `PlayerViewControllerIT` "no extra key" assertion is extended to cover the new field name.

### Display
- **D-127-09:** **Bare badges, as today.** No season label, tooltip, note or new column says which
  season the badges come from. The rule is fixed ("own last season"), so nothing is ambiguous, and
  the roster already shows a Joined season column. "UI hint: no" stands.

### Other surfaces
- **D-127-10:** **Everything else stays all-time:** the Stats page breakdown (which has its own
  season filter), the player-view Stats tab position bars, the player-detail pitch view, and the
  trading card on `/cards` and in the player view. Only `/roster` changes.

### Tests (success criterion 4)
- **D-127-11:** A backend integration test (`PlayerControllerIT`, alongside the 124 `getAll_*`
  activity tests) proves two players with **different last seasons** are each scored on their own
  season, plus one player whose minutes are all null-season (D-127-04 fallback) and one whose
  null-season minutes are ignored next to a real season (D-127-03). Frontend tests move from
  mocking the breakdown query to the new player field. Gates: `npm run lint && npm run test &&
  npm run build`, and `mvn -B verify`, since the backend changes.

### Claude's Discretion
- Field name and exact JSON shape on `PlayerResponse` (D-127-06), and whether the pick happens in
  SQL (a window/subquery for MAX season per player) or in `PlayerService` over per-season rows.
  Calibration rule: no new guard beyond the IT in D-127-11.

### Folded Todos
- **`2026-10-19-roster-actual-positions-from-each-players-last-season.md`** (`resolves_phase: 127`,
  ROST-25): the source of this phase. Its three open questions are answered by D-127-03/04
  (null season), D-127-01 (lexical MAX) and D-127-10 (other surfaces stay all-time). Phase 127
  closes it. Note that it goes through `/gsd-verify-work`, so close it by hand per CLAUDE.md's
  "A phase that needs UAT never closes its own todos".

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirement and source
- `.planning/REQUIREMENTS.md` — ROST-25
- `.planning/ROADMAP.md` § "Phase 127" — goal, success criteria 1–4, scope notes
- `.planning/todos/pending/2026-10-19-roster-actual-positions-from-each-players-last-season.md` — operator ask from Phase 124 UAT

### Prior phase decisions this builds on
- `.planning/phases/124-roster-rework/124-CONTEXT.md` — D-01 (recorded minutes), D-03/D-12 (activity fields on `PlayerResponse`), D-09 (lexical MIN season, nulls ignored), D-17/D-18 (badge colours), D-19 (`deriveActualRoles` unchanged)
- `.planning/phases/124-roster-rework/124-SECURITY.md` — T-124-01 (player-view API boundary) and its evidence

### Project rules
- `CLAUDE.md` § "Testing & Verification" — frontend gate, `mvn -B verify` for ITs, calibration rules

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `backend/src/main/java/com/futbold/player/PlayerRepository.java` — `findJoinedSeasons` (MIN season per player) and `findLastAppearedDates`: the aggregate-query shape to mirror
- `backend/src/main/java/com/futbold/player/PlayerService.java` — `PlayerActivity` record and map assembly (~line 126): where the new per-player field joins `lastAppeared`/`joinedSeason`
- `backend/src/main/java/com/futbold/player/PlayerDto.java` — `PlayerResponse` record
- `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` — `findPositionBreakdown` (~line 69): the position-minutes join (`PlayerMatchPositionMinute` → stat → match → tournament) to reuse
- `backend/src/main/java/com/futbold/stats/StatsDto.java` — `PositionMinuteResponse` (position, minutes): a candidate shape for the new field
- `frontend/src/features/roster/actualRole.ts` — `deriveActualRoles`, unchanged

### Established Patterns
- Roster activity data rides the single `queryKeys.players.all` query (124 D-03), not a second query
- `frontend/src/types/player.ts` `Player` type: add the field there, and update every test fixture that builds a `Player` literal (e.g. `GetLinkDialog.test.tsx`), or `tsc -b` fails

### Integration Points
- `frontend/src/features/roster/RosterPage.tsx:27-54` — the all-time breakdown query, its error effect and `actualRoleByPlayerId` memo. The memo now reads from `players`
- `frontend/src/features/roster/columns.tsx:68` — the `actualRole` column consumes `actualRoleByPlayerId`, unchanged
- `backend/src/test/.../PlayerViewControllerIT` — `getStats_validToken_returns200WithAggregates` no-key assertion (T-124-01)

</code_context>

<specifics>
## Specific Ideas

- Dev data today: every recorded minute is in season `2025-26` (tournaments 4 and 7). Null-season
  tournaments 8 and 11 and `2026-27` tournament 10 have no minutes. So the visible roster will not
  change on dev data, and the IT must build its own multi-season fixture to prove the behavior.

</specifics>

<deferred>
## Deferred Ideas

None. Discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — gsd-core tooling monitor, keyword match only
- `2026-10-28-confirm-railway-billing-shows-no-plan.md` — ops follow-up, keyword match only

</deferred>

---

*Phase: 127-roster-actual-positions-by-last-season*
*Context gathered: 2026-10-21*
