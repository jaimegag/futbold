---
phase: 03-stats-standings
verified: 2026-03-07T17:00:00Z
status: passed
score: 6/6 success criteria verified
re_verification: false
human_verification:
  - test: "Manual override round-trip (pencil → asterisk → reset)"
    expected: "Click pencil on a Goals cell in a COMPLETED match; enter a value; Save; asterisk appears. Click Reset; value reverts to event-derived count; asterisk disappears."
    why_human: "State transition depends on live backend event recomputation; cannot verify UI state transitions programmatically."
  - test: "Position minutes persist across page reload"
    expected: "Add a position chip (e.g. GK, 45 min); Save; reload the page; chip appears with correct minutes."
    why_human: "Requires a running backend with DB writes and a browser page reload."
  - test: "League standings — our team row highlight and sort"
    expected: "Navigate to a LEAGUE tournament detail; the standings table shows Our Team row with bg-muted/50 highlight, computed P/W/D/L/GF/GA, and correct sort position."
    why_human: "Visual styling and computed values depend on live match data."
  - test: "Cup bracket — round grouping for OUR_MATCH entries"
    expected: "Set Round = 'Semi-Final' on a cup match via the match form. Navigate to the cup tournament bracket; the match appears under 'Semi-Final'."
    why_human: "End-to-end flow: form edit → API persist → bracket query — requires a running stack."
---

# Phase 3: Stats & Standings Verification Report

**Phase Goal:** Manager can see what players did across matches and how the team is performing in tournaments.
**Verified:** 2026-03-07T17:00:00Z
**Status:** passed
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths (from ROADMAP.md Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|---------|
| 1 | Manager can view per-match player stats (goals, assists, minutes played) | VERIFIED | `PlayerStatsTable.tsx` renders per-squad-member rows via `useQuery(MATCH_STATS_KEY)`; `StatsService.getStats()` returns stats for COMPLETED matches; `GET /api/matches/{id}/stats` endpoint wired in `StatsController` |
| 2 | Manager can view minutes a player played at each position in a match | VERIFIED | `PlayerStatsTable.tsx` renders inline position-minute chips with editable minute inputs; `StatsService.saveStats()` replaces position minutes on save; `PlayerMatchPositionMinute` entity and repository present |
| 3 | Manager can view season aggregate stats per player across all matches | VERIFIED | `StatsPage.tsx` with three-tab filter wired to `statsApi.getAggregateStats()`; `AggregateStatsTable.tsx` uses TanStack Table v8; `GET /api/stats` endpoint in `AggregateStatsController`; clicking a row opens `PlayerMatchBreakdownDialog` |
| 4 | Manager can manually edit any player stat after a match | VERIFIED | Goals/assists cells show pencil icon unlocking inline input; asterisk indicator on manual rows; reset button calls `useResetStatToEvents`; `StatsService` correctly skips MANUAL rows during recompute |
| 5 | App displays a live league standings table (points, W/D/L, GF, GA, GD) that updates when results change | VERIFIED | `LeagueStandingsTable.tsx` queries `GET /api/tournaments/{id}/standings`; `TournamentService.getStandings()` computes our-team row from `findByTournamentIdAndStatus(COMPLETED)` + reads manual opponent rows; sorted by pts/gd/gf; returns 400 for non-LEAGUE |
| 6 | App displays a cup knockout bracket with winner advancement shown after each round | VERIFIED | `CupBracketSection.tsx` queries `GET /api/tournaments/{id}/bracket`; `TournamentService.getBracket()` groups OUR_MATCH and EXTERNAL entries by round; `MatchDto.round` wired end-to-end in Plan 08; returns 400 for non-CUP |

**Score: 6/6 truths verified**

---

## Required Artifacts

### Plan 01 — V3 Migration

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `backend/src/main/resources/db/migration/V3__stats_standings_bracket.sql` | V3 schema: source constraint, round column, team_standings, external_matches | VERIFIED | All four changes present: `DROP CONSTRAINT player_match_stats_source_check` + `ADD CONSTRAINT` with EVENT_DERIVED; `ALTER TABLE matches ADD COLUMN round VARCHAR(100)`; `CREATE TABLE team_standings` with UNIQUE(tournament_id, team_name); `CREATE TABLE external_matches` |

### Plan 02 — Per-match Stats Backend

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `backend/.../stats/PlayerMatchStat.java` | JPA entity, @Id Long id | VERIFIED | `@Entity`, `@Id @GeneratedValue(IDENTITY) Long id`, source defaults to "EVENT_DERIVED" |
| `backend/.../stats/StatsService.java` | getStats, saveStats, recompute, sync, reset | VERIFIED | All 5 methods present and substantive; MANUAL-source guard in recompute confirmed |
| `backend/.../stats/StatsController.java` | GET/PUT /api/matches/{id}/stats, POST /{statId}/reset | VERIFIED | All 3 endpoints mapped; delegates to StatsService |
| `backend/.../match/MatchService.java` | calls statsService.recompute + sync | VERIFIED | Line 147: `statsService.syncStatRowsToSquad(matchId)` in `updateSquad()`; Line 224: `statsService.recomputeGoalsAssistsFromEvents(matchId)` in `bulkReplaceEvents()` |

### Plan 03 — Standings + Bracket Backend

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `backend/.../tournament/TeamStanding.java` | JPA entity, @Builder.Default on createdAt | VERIFIED | `@Entity`, `@Builder.Default private LocalDateTime createdAt = LocalDateTime.now()` present (gap fix from Plan 07) |
| `backend/.../tournament/ExternalMatch.java` | JPA entity, @Builder.Default on createdAt | VERIFIED | `@Entity`, `@Builder.Default private LocalDateTime createdAt = LocalDateTime.now()` present (gap fix from Plan 07) |
| `backend/.../tournament/TournamentService.java` | getStandings, addStanding, updateStanding, deleteStanding, getBracket, createExternalMatch, updateExternalMatch, deleteExternalMatch | VERIFIED | All 8 methods present; our-team row computed from completed matches; 400 on wrong format confirmed |
| `backend/.../tournament/TournamentController.java` | /standings and /bracket endpoints | VERIFIED | 8 new endpoints added (GET/POST/PUT/DELETE for standings; GET/POST/PUT/DELETE for bracket/external) |

### Plan 04 — Per-match Stats Frontend

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `frontend/src/types/stats.ts` | PlayerMatchStat, PositionMinute, SaveStatRow, SaveStatsRequest | VERIFIED | All 4 interfaces exported; also includes AggregateStat and MatchBreakdownRow |
| `frontend/src/api/stats.ts` | statsApi: getMatchStats, saveMatchStats, resetStatToEvents, getAggregateStats, getSeasons, getPlayerStatBreakdown | VERIFIED | All 6 methods present; handleResponse helper; proper fetch calls |
| `frontend/src/features/match/PlayerStatsTable.tsx` | Inline editable stats table | VERIFIED | Goals/assists pencil unlock, asterisk indicator, reset button, position minute chips, Save button disabled when !isDirty, empty state for non-COMPLETED |
| `frontend/src/features/match/useStatsMutations.ts` | useSaveMatchStats, useResetStatToEvents, MATCH_STATS_KEY | VERIFIED | All 3 exports present; invalidateQueries on success |

### Plan 05 — Aggregate Stats

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `frontend/src/features/stats/StatsPage.tsx` | Three-tab filter, aggregate table, breakdown dialog | VERIFIED | `useState<Tab>` tabs; season/tournament selectors via shadcn Select; AggregateStatsTable + PlayerMatchBreakdownDialog wired |
| `frontend/src/features/stats/AggregateStatsTable.tsx` | TanStack Table v8 | VERIFIED | `useReactTable` with getCoreRowModel + getSortedRowModel; sortable headers; row click fires onRowClick |
| `frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx` | Read-only per-match dialog | VERIFIED | shadcn Dialog; `useQuery(['player-stats', playerId])` with `enabled: open && playerId != null`; aggregates position minutes; read-only table |
| `backend/.../stats/AggregateStatsController.java` | GET /api/stats, GET /api/stats/seasons, GET /api/players/{id}/stats | VERIFIED | All 3 endpoints; separate controller avoiding @RequestMapping conflict |

### Plan 06 — Standings + Bracket Frontend

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `frontend/src/types/tournament.ts` | StandingsRow, StandingsResponse, BracketMatch, BracketRound, BracketResponse | VERIFIED | All types present with correct field shapes |
| `frontend/src/api/tournaments.ts` | standings and bracket API methods | VERIFIED | getStandings, addStanding, updateStanding, deleteStanding, getBracket, createExternalMatch, deleteExternalMatch all present |
| `frontend/src/features/tournament/LeagueStandingsTable.tsx` | Inline-editable standings, our team highlighted | VERIFIED | Per-row editingId state; bg-muted/50 on isOurTeam rows; position numbers (#) from array index; window.confirm on delete |
| `frontend/src/features/tournament/CupBracketSection.tsx` | Round-by-round bracket with external match entry | VERIFIED | AddExternalMatchForm per round + new-round form; MatchCard with OUR_MATCH/EXTERNAL styling; "+ Add additional match" label (Plan 07 rename confirmed) |

### Plans 07 + 08 — Gap Closures

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `backend/.../match/MatchDto.java` | String round in all 3 records | VERIFIED | MatchResponse, CreateMatchRequest, UpdateMatchRequest all contain `String round` |
| `backend/.../match/MatchService.java` | round wired in create, update, toMatchResponse | VERIFIED | `.round(req.round())` in builder; `match.setRound(req.round())` in update; `m.getRound()` in toMatchResponse constructor |
| `frontend/src/types/match.ts` | round: string | null on Match, CreateMatchDto, UpdateMatchDto | VERIFIED | All three interfaces have round field with correct nullable type |
| `frontend/src/features/match/MatchForm.tsx` | Optional round input, schema, defaultValues, reset | VERIFIED | Schema includes `round: z.string().max(100).optional().or(z.literal(''))`, defaultValues, reset branches, onSubmit normalization, FormField UI |
| `frontend/src/features/match/MatchDetailPage.tsx` | round displayed when non-null; PlayerStatsTable integrated | VERIFIED | `{match.round && <><dt>Round</dt><dd>{match.round}</dd></>}`; `<PlayerStatsTable matchId={matchId} matchStatus={match.status} />` rendered below events |

---

## Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `MatchService.bulkReplaceEvents()` | `StatsService.recomputeGoalsAssistsFromEvents()` | direct call in @Transactional | WIRED | Line 224: `statsService.recomputeGoalsAssistsFromEvents(matchId)` after `matchEventRepository.saveAll(events)` |
| `MatchService.updateSquad()` | `StatsService.syncStatRowsToSquad()` | direct call in @Transactional | WIRED | Line 147: `statsService.syncStatRowsToSquad(matchId)` after `matchSquadRepository.saveAll(squadEntries)` |
| `MatchDetailPage.tsx` | `PlayerStatsTable.tsx` | import and render | WIRED | Import on line 13; rendered at line 312 with `matchId` and `matchStatus` |
| `PlayerStatsTable.tsx` | `/api/matches/{matchId}/stats` | `useQuery(MATCH_STATS_KEY)` + mutation | WIRED | `useQuery({ queryKey: MATCH_STATS_KEY(matchId), queryFn: () => statsApi.getMatchStats(matchId) })` |
| `App.tsx` | `StatsPage` | Route path='/stats' | WIRED | `import { StatsPage }` + `<Route path="/stats" element={<StatsPage />} />` |
| `AppNav.tsx` | `/stats` | NavLink in NAV_ITEMS | WIRED | `{ to: '/stats', label: 'Stats' }` in NAV_ITEMS array |
| `StatsPage.tsx` | `/api/stats` | `useQuery(['aggregate-stats', ...])` + `statsApi.getAggregateStats()` | WIRED | queryFn calls `statsApi.getAggregateStats(...)` with filter params |
| `AggregateStatsTable.tsx` | `PlayerMatchBreakdownDialog.tsx` | row click handler | WIRED | `onClick={() => onRowClick(row.original.playerId, row.original.playerName)}` feeds `setBreakdownPlayer` in StatsPage |
| `TournamentDetailPage.tsx` | `LeagueStandingsTable.tsx` | conditional on format === 'LEAGUE' | WIRED | `{tournament.format === 'LEAGUE' && <LeagueStandingsTable tournamentId={tournamentId} />}` |
| `TournamentDetailPage.tsx` | `CupBracketSection.tsx` | conditional on format === 'CUP' | WIRED | `{tournament.format === 'CUP' && <CupBracketSection tournamentId={tournamentId} />}` |
| `TournamentController.getStandings()` | `TournamentService.getStandings()` | @GetMapping | WIRED | `tournamentService.getStandings(id)` — 400 guard on non-LEAGUE verified |
| `TournamentService.getStandings()` | `matchRepository.findByTournamentIdAndStatus()` | compute our team row | WIRED | `matchRepository.findByTournamentIdAndStatus(tournamentId, MatchStatus.COMPLETED)` feeds W/D/L/GF/GA computation |
| `MatchForm.tsx` onSubmit | POST/PUT /api/matches | round field in body | WIRED | `round: values.round === '' ? null : (values.round ?? null)` included in submitted DTO |
| Match.round DB column | CupBracketSection rounds grouping | bracket API reads round from matches | WIRED | `TournamentService.getBracket()` calls `matchRepository.findByTournamentIdAndRoundIsNotNull(tournamentId)` to group OUR_MATCH entries |
| `LeagueStandingsTable.tsx` | `/api/tournaments/{id}/standings` | `useQuery(['standings', tournamentId])` | WIRED | `tournamentsApi.getStandings(tournamentId)` |
| `CupBracketSection.tsx` | `/api/tournaments/{id}/bracket` | `useQuery(['bracket', tournamentId])` | WIRED | `tournamentsApi.getBracket(tournamentId)` |

---

## Requirements Coverage

| Requirement | Source Plan(s) | Description | Status | Evidence |
|-------------|---------------|-------------|--------|---------|
| STAT-01 | 02, 04 | App tracks per-match player stats (goals, assists, minutes played) | SATISFIED | `PlayerMatchStat` entity + `StatsService.getStats/saveStats` + `PlayerStatsTable` renders all three fields editable |
| STAT-02 | 02, 04 | App tracks minutes played per position per match | SATISFIED | `PlayerMatchPositionMinute` entity + position-minute chip UI in `PlayerStatsTable` with add/remove/edit |
| STAT-03 | 05 | App displays season aggregate stats per player | SATISFIED | `StatsPage` + `AggregateStatsTable` (TanStack Table) + three-tab filter + `PlayerMatchBreakdownDialog`; backed by `AggregateStatsController` |
| STAT-04 | 02, 04 | Manager can manually edit any player stat after a match | SATISFIED | Pencil icon unlocks inline input; source flips to MANUAL; asterisk indicator; reset reverts to EVENT_DERIVED; MANUAL rows protected in `recomputeGoalsAssistsFromEvents` |
| TOUR-02 | 01, 03, 06, 07 | App displays a league standings table auto-computed from match results | SATISFIED | `LeagueStandingsTable` + `TournamentService.getStandings()` computes our-team row from COMPLETED matches; opponent rows inline-editable; sorted by pts/gd/gf; @Builder.Default gap fixed in Plan 07 |
| TOUR-03 | 01, 03, 06, 07, 08 | App displays a cup knockout bracket with winner advancement after each round | SATISFIED | `CupBracketSection` + `TournamentService.getBracket()` groups OUR_MATCH + EXTERNAL by round; round field wired end-to-end in Plan 08; @Builder.Default gap fixed in Plan 07 |

**All 6 Phase 3 requirements satisfied.**

No orphaned requirements found — REQUIREMENTS.md (archived in milestones) maps STAT-01 through STAT-04 and TOUR-02 through TOUR-03 to Phase 3, and all are claimed and satisfied by plans in this phase.

---

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `CupBracketSection.tsx` | 120 | `onAdded={() => {}}` passed to `AddExternalMatchForm` | INFO | No-op callback; form invalidates the bracket query internally via `useQueryClient` — the parent `onAdded` prop exists for potential future extensibility; does not break functionality |

No blockers, no stubs, no TODO/FIXME patterns detected in any of the phase 3 files.

---

## Human Verification Required

### 1. Manual Override Round-Trip

**Test:** Navigate to a COMPLETED match. In the Player Stats section, click the pencil icon on a player's Goals cell. Enter a value different from the auto-computed count. Click "Save stats". Verify an asterisk (*) appears next to the goals value. Then click the Reset (↺) button. Verify the goals value reverts to the event-derived count and the asterisk disappears.
**Expected:** Pencil unlocks the cell; save persists MANUAL source; asterisk present; reset reverts to EVENT_DERIVED and asterisk gone.
**Why human:** UI state transitions (goalsEditing, goalsManual) and backend recomputation require a running stack with real event data.

### 2. Position Minutes Persist Across Reload

**Test:** In a COMPLETED match's Player Stats section, click "+ Add position" for any player, select a position (e.g. GK), set minutes to 45, click "Save stats". Reload the page. Verify the GK chip appears with 45 minutes.
**Expected:** Position minute chip persists after page reload.
**Why human:** Requires DB write and page reload in a running environment.

### 3. League Standings — Our Team Row and Sorting

**Test:** Navigate to a LEAGUE tournament detail page. Scroll to League Standings. Verify the "Our Team" row is highlighted (slightly grey background) and shows computed P/W/D/L/GF/GA/GD/Pts. Add an opponent team with more points than our team; verify it sorts above "Our Team". Add a second opponent with fewer points; verify sort order.
**Expected:** Our team highlighted; rows sorted correctly by pts desc, gd desc, gf desc.
**Why human:** Visual highlight and sort accuracy require live match data and browser rendering.

### 4. Cup Bracket — Round Grouping for Our Matches

**Test:** Navigate to a CUP tournament. Edit one of the tournament's matches via the Add/Edit Match dialog; set Round = "Semi-Final"; save. Navigate back to the tournament detail page. Scroll to Cup Bracket. Verify the match appears under a "Semi-Final" round heading.
**Expected:** Match appears grouped under the correct round label in the bracket.
**Why human:** End-to-end flow (form → API → bracket query → render) requires a running stack.

---

## Summary

Phase 3 goal is achieved. All 6 success criteria map to verified implementations:

- **STAT-01/02/04 (per-match stats):** `PlayerStatsTable` is substantive (350 lines), fully wired into `MatchDetailPage`, backed by a real `StatsService` with MANUAL/EVENT_DERIVED source logic, position-minute cascade, and squad-sync hooks in `MatchService`.

- **STAT-03 (aggregate stats):** `StatsPage` renders a three-tab filter-driven `AggregateStatsTable` (TanStack Table v8); clicking any row opens a `PlayerMatchBreakdownDialog` with per-match rows including position-minute breakdown. Backend aggregate JPQL query in `PlayerMatchStatRepository` is substantive.

- **TOUR-02 (league standings):** `LeagueStandingsTable` with inline opponent-row editing, add-team form, and delete with `window.confirm` guard. `TournamentService.getStandings()` computes our-team row in real time from completed matches. The `@Builder.Default` gap on `TeamStanding.createdAt` was fixed in Plan 07.

- **TOUR-03 (cup bracket):** `CupBracketSection` displays OUR_MATCH and EXTERNAL entries grouped by round. The `round` field is wired end-to-end (DB column → Entity → DTO → Service → API response → TypeScript types → MatchForm optional input → MatchDetailPage display). The `@Builder.Default` gap on `ExternalMatch.createdAt` was fixed in Plan 07.

The only items requiring human confirmation are live UI behaviors (visual highlight, real-time recomputation feedback, round-trip persist-reload) that cannot be verified statically.

---

_Verified: 2026-03-07T17:00:00Z_
_Verifier: Claude (gsd-verifier)_
