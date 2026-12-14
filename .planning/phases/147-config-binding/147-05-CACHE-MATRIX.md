# Phase 147 Plan 05: Write-to-Reader Cache Matrix

Base commit `e812fd2f`. At that commit `frontend/src` holds 33 `useMutation(` call sites (the writes below) and 42 `useQuery(` call sites (the readers below), and `lib/queryClient.ts` sets a global 60s `staleTime`.

TanStack Query's invalidation matches keys by position: `invalidateQueries({ queryKey: K })` reaches only keys whose leading elements equal `K`. A reader whose key no write's invalidation prefixes keeps serving its cached data for up to 60s on re-mount. Each code-review round of Phase 147 found one more write with an unreached reader, so the operator routed the whole class to gap-closure plan 147-05 under CLAUDE.md rule 2(b). This matrix is the sweep: every write against every reader, the gaps found with the commit that fixed each, and every deliberate non-invalidation with its reason.

Verified at `e812fd2f` by reading each hook and inline mutation (all 33), each cited reader mount, and the backend methods behind the cited behaviours (squad-membership join in `TournamentService.findByPlayerId`, the 409 on tournament delete while matches exist, the FK on player delete, the COMPLETED gate in `PlayerStatsTable`, `recomputeGoalsAssistsFromEvents` and `resetStatToEventDerived` writing goals and assists only). No draft row needed correcting at that commit, except one the round-4 review (`147-REVIEW.md`, WR-01) later found wrong: R-21 rendered the linked match's opponent and date, not just "import history", and it was corrected there (gap S-10).

## Readers

| Id | Key | Mounted at | Server source | Renders |
|----|-----|-----------|---------------|---------|
| R-01 | players.all `['players']` | RosterPage:22, CardsPage:13, SquadPicker:31, MatchDetailPage:142 | PlayerService.getAll + activity | name, jersey, photo, active; Last appeared (stat rows with minutes > 0), Joined (lowest season over squad rows), Actual Positions (last-season position minutes) |
| R-02 | players.detail(id) `['player', id]` | PlayerDetailPage:81 | PlayerController get | name, jersey, photo, active |
| R-03 | players.detailStats(id) | PlayerDetailPage:57 | PlayerViewService manager stats, unfiltered | PlayerInfo, totals, position minutes |
| R-04 | players.detailMatches(id) | PlayerDetailPage:69 | manager match history | date, opponent, score, result (COMPLETED only), player goals, assists, minutes, positions, events |
| R-05 | players.cardStats(id, 'manager', tab, ...) | usePlayerStatsFilter:110, PlayerTradingCard:204 (player page and /cards) | manager stats filtered by tournament ids or seasons | totals and positions per filter |
| R-06 | players.viewTournamentsManager(id) | usePlayerStatsFilter:71, PlayerTradingCard:152 | TournamentService.findByPlayerId (squad membership) | tournament name, season; isActive seeds the default By Tournament selection (statsFilterOptions.ts:23) |
| R-07 | players.token(id) | GetLinkDialog:94 | token lookup | the player link |
| R-08 | matches.all `['matches']` | MatchesPage:34, TournamentDetailPage:70, ImportDialog:52 | MatchService list | MatchResponse incl. tournamentName (MatchTable:116), score, status, result |
| R-09 | matches.detail(id) `['match', id]` | MatchDetailPage:130 | MatchService get | same, tournamentName badge (MatchDetailPage:273) |
| R-10 | matches.squad(id) `['squad', id]` | MatchDetailPage:136, SquadPicker:26 | squad entries | playerName (event pickers, MatchDetailPage:146), role |
| R-11 | matches.events(id) `['events', id]` | MatchEventTable:377, MatchEventTimeline:298 | match events | player names |
| R-12 | tournaments.all `['tournaments']` | MatchesPage:45, MatchForm:46, CardsPage:28, StatsPage:30, ImportDialog:46, TournamentPage:42 | TournamentService.findAll | name, format, season, dates, squadSize, isActive, hasMatches |
| R-13 | tournaments.detail(id) `['tournament', id]` | TournamentDetailPage:53 | findById | name, format (picks standings or bracket), season, dates; no isActive, no hasMatches |
| R-14 | tournaments.bracket(id) `['bracket', id]` | CupBracketSection:226, MatchForm:67 | getBracket | our matches with a round (opponent, home/away, score, penalties, date order) and external matches; no status |
| R-15 | tournaments.standings(id) `['standings', id]` | LeagueStandingsTable:50 | getStandings | Our Team row from COMPLETED matches' scores, plus team_standings rows |
| R-16 | stats.match(id) `['match-stats', id]` | PlayerStatsTable:37 (enabled only when COMPLETED, line 39) | StatsService.getStats | playerName, goals, assists, minutes, source, position minutes |
| R-17 | stats.seasons() `['stats-seasons']` | StatsPage:25, CardsPage:18, usePlayerStatsFilter:62, PlayerTradingCard:144 | TournamentRepository.findDistinctSeasons (tournaments only, D-10) | season filter options |
| R-18 | stats.aggregate(...) `['aggregate-stats', ...]` | StatsPage:62, TournamentDetailPage:89 (Top Performers) | getAggregateStats | playerName, apps, goals, assists, minutes, %Min (tournament gameDuration); filtered by tournament or season; no status or active filter |
| R-19 | stats.positionBreakdown(...) `['position-breakdown', ...]` | StatsPage:79 | getPositionBreakdown | playerName, position minutes; filtered |
| R-20 | stats.playerBreakdown(pid, ...) `['player-stats', ...]` | PlayerMatchBreakdownDialog:35 | getPlayerStatBreakdown | per match opponent, date, goals, assists, minutes, source, positions; filtered |
| R-21 | imports.log() `['import-log']` | ImportPage:13 | ImportLogController.list over import_log; `matchLabel` is built from the linked match (`import_log.match_id` is ON DELETE SET NULL, V9) | date, file, row count, and the linked match's opponent and date (`matchLabel`, shown in the Match column, `—` once the match is deleted; ImportHistoryTable:50-52) |
| R-22 | token-mode keys: players.viewStats, viewMatches, viewSeasons, viewTournaments (token); tournaments.viewDetail, viewStandings, viewBracket, viewMatches, viewTopPerformers (id, token) | populated only without a session: effectiveToken is undefined or null for any session (PlayerDetailPage:89, TournamentDetailPage:37, TournamentPage:31) | token endpoints | see N-01 |

## Writes

| Id | Mutation (file) | Server write | Readers it changes | Invalidated at e812fd2f | 147-05 adds (gap) |
|----|-----------------|--------------|--------------------|-------------------------|-------------------|
| W-01 | useCreateMatch (useMatchMutations) | inserts a SCHEDULED match, no score, squad, stats or events | R-08, R-12 (hasMatches), R-14 (if round) | matches.all, tournaments.all, bracket(tid) | none (N-02) |
| W-02 | useUpdateMatch | date, opponent, venue, home/away, round | R-01, R-04, R-08, R-09, R-14, R-20, R-21 | matches.all, matches.detail(id), players.all, players.detailAll, bracket(tid) | stats.playerBreakdownAll (S-03); imports.log() (S-10) |
| W-03 | useUpdateScore | goals and penalties | R-04, R-08, R-09, R-14, R-15 | matches.all, matches.detail(id), players.detailAll, bracket(tid) | tournaments.standingsAll (WR-02) |
| W-04 | useUpdateStatus | status | R-04, R-08, R-09, R-15 | matches.all, matches.detail(id), players.detailAll | tournaments.standingsAll (WR-02) |
| W-05 | useDeleteMatch | deletes the match with its squad, stat, position-minute and event rows | R-01, R-03, R-04, R-05, R-06, R-08, R-12, R-14, R-15, R-18, R-19, R-20, R-21 | matches.all, tournaments.all, players.all, players.detailAll, stats.aggregateAll | players.viewTournamentsManagerAll (WR-01), tournaments.standingsAll (WR-02), stats.positionBreakdownAll and stats.playerBreakdownAll (WR-03), tournaments.bracketAll (S-01), imports.log() (S-10) |
| W-06 | useUpdateSquad | squad rows; syncStatRowsToSquad adds and deletes stat rows | R-01, R-03, R-04, R-05, R-06, R-10, R-16, R-18, R-19, R-20 | squad(id), stats.match(id), stats.aggregateAll, players.all, players.detailAll, viewTournamentsManager(each affected player) | stats.positionBreakdownAll and stats.playerBreakdownAll (WR-03); comment (IN-01) |
| W-07 | useBulkReplaceEvents | events; recomputes goals and assists on stat rows | R-03, R-04, R-05, R-11, R-16, R-18, R-20 | events(id), stats.match(id), stats.aggregateAll, players.detailAll | stats.playerBreakdownAll (WR-03) |
| W-08 | useSaveMatchStats (useStatsMutations) | stat rows: goals, assists, minutes, position minutes | R-01, R-03, R-04, R-05, R-16, R-18, R-19, R-20 | stats.match(id), stats.aggregateAll, players.all, players.detailAll | stats.positionBreakdownAll and stats.playerBreakdownAll (WR-03) |
| W-09 | useResetStatToEvents | one row's goals, assists, source | R-03, R-04, R-05, R-16, R-18, R-20 | stats.match(id), stats.aggregateAll, players.all (kept), players.detailAll | stats.playerBreakdownAll (WR-03) |
| W-10 | useParseCsv (useImportMutations) | none (stateless) | none | none | none (N-03) |
| W-11 | useConfirmImport | create: COMPLETED match with score; attach: COMPLETED, optional score; squads, stats, events, import_log | R-01, R-03..R-06, R-08..R-12, R-14 (attach onto a cup match), R-15, R-16, R-18..R-21 | matches.all, matches.detail(matchId), stats.match(matchId), stats.aggregateAll, events(matchId), squad(matchId), imports.log(), tournaments.all, players.all, players.detailAll | players.viewTournamentsManagerAll (WR-01), tournaments.standingsAll (WR-02), stats.positionBreakdownAll and stats.playerBreakdownAll (WR-03), tournaments.bracketAll (S-02) |
| W-12 | useCreateTournament (useTournamentMutations) | inserts a tournament | R-12, R-17 | tournaments.all | stats.seasons() (S-07) |
| W-13 | useUpdateTournament | name, format, season, dates, gameDuration, squadSize | R-01, R-05 (By Season), R-06, R-08, R-09, R-12, R-13, R-17, R-18 (By Season, %Min), R-19, R-20 | tournaments.all, players.all | players.detailAll, stats.seasons(), players.viewTournamentsManagerAll (R3-X-01); tournaments.detail(id) (S-04); matches.all, matches.detailAll (S-05); stats.aggregateAll, stats.positionBreakdownAll, stats.playerBreakdownAll (S-06) |
| W-14 | useDeleteTournament | deletes a tournament; 409 while matches exist | R-12, R-17 | tournaments.all | stats.seasons() (S-07) |
| W-15 | useActivateTournament | isActive true; clears the previous active one | R-06 (default selection), R-12 | tournaments.all | players.viewTournamentsManagerAll (S-08) |
| W-16 | useDeactivateTournament | isActive false | R-06, R-12 | tournaments.all | players.viewTournamentsManagerAll (S-08) |
| W-17 | useCreatePlayer (usePlayerMutations) | inserts a player | R-01 | players.all | none (N-13) |
| W-18 | useUpdatePlayer | name, jersey | R-01, R-02, R-03, R-10, R-11, R-16, R-18, R-19 | players.all, players.detail(id), players.detailStats(id) | matches.squadAll, matches.eventsAll, stats.matchAll, stats.aggregateAll, stats.positionBreakdownAll (S-09) |
| W-19 | useDeactivatePlayer | active false | R-01, R-02 | helper (players.all, detail(id), detailStats(id)) | none (N-12) |
| W-20 | useUploadPhoto | photoUrl | R-01, R-02, R-03 | helper | none (N-12) |
| W-21 | useReactivatePlayer | active true | R-01, R-02 | helper | none (N-12) |
| W-22 | useDeletePlayer | deletes a player; FK refuses one with squad, stat or event rows; tokens cascade | R-01 | players.all | none (N-13) |
| W-23 | useGenerateToken (usePlayerView; no caller in src) | new token | R-07 | players.token(id) | none |
| W-24 | generateMutation (GetLinkDialog) | new token | R-07 | players.token(playerId) | none |
| W-25 | addMutation (LeagueStandingsTable) | team_standings insert | R-15 | standings(tid) | none |
| W-26 | updateMutation (LeagueStandingsTable) | team_standings update | R-15 | standings(tid) | none |
| W-27 | deleteMutation (LeagueStandingsTable) | team_standings delete | R-15 | standings(tid) | none |
| W-28 | updateMutation (CupBracketSection, external match edit) | external match | R-14 | bracket(tid) | none |
| W-29 | mutation (CupBracketSection, add a match to a round) | external match | R-14 | bracket(tid) | none |
| W-30 | deleteMutation (CupBracketSection) | external match | R-14 | bracket(tid) | none |
| W-31 | addNewRoundMutation (CupBracketSection) | external match | R-14 | bracket(tid) | none |
| W-32 | useLogin (useAuthMutations) | session only | none | none | none (N-14) |
| W-33 | useLogout | session only | none | none | none (N-14) |

## Gaps

| Gap | Source | Write(s) | Reader left stale | Fix | Fixed in |
|-----|--------|----------|-------------------|-----|----------|
| WR-01 | review round 3 | W-05, W-11 | R-06 | players.viewTournamentsManagerAll in both | `19fbd458`, `8648096d` |
| WR-02 | review round 3 | W-03, W-04, W-05, W-11 | R-15 | tournaments.standingsAll in all four (W-04, W-05 carry no tournament id) | `19fbd458`, `8648096d` |
| WR-03 | review round 3 | W-05..W-09, W-11 | R-19, R-20 | stats.positionBreakdownAll in W-05, W-06, W-08, W-11 (W-07 and W-09 leave position minutes alone, N-04); stats.playerBreakdownAll in all six | `19fbd458`, `8648096d` |
| IN-01 | review round 3 | W-06 comment | none | reword the 98-03 comment | `8648096d` |
| IN-02 | review round 3 | detailAll JSDoc | none | phrase the trigger as what the root renders | `19fbd458` |
| R3-X-01 | review round 3 summary note; 147-04-SUMMARY routing note | W-13 | R-05, R-17, R-06 | players.detailAll, stats.seasons(), players.viewTournamentsManagerAll | `7b977824` |
| S-01 | sweep | W-05 | R-14 (a deleted cup match stays in its bracket) | tournaments.bracketAll | `19fbd458` |
| S-02 | sweep | W-11 (attach mode with a score update on a cup match) | R-14 | tournaments.bracketAll | `8648096d` |
| S-03 | sweep | W-02 | R-20 (opponent and date in the dialog rows) | stats.playerBreakdownAll | `8648096d` |
| S-04 | sweep | W-13 | R-13 (tournament page name, format, season, dates) | tournaments.detail(id) | `7b977824` |
| S-05 | sweep | W-13 | R-08, R-09 (tournament name in the match list and match page badge) | matches.all, matches.detailAll | `7b977824` |
| S-06 | sweep | W-13 | R-18, R-19, R-20 (a season edit regroups By Season; gameDuration changes %Min) | stats.aggregateAll, stats.positionBreakdownAll, stats.playerBreakdownAll | `7b977824` |
| S-07 | sweep | W-12, W-14 | R-17 (seasons come from tournaments) | stats.seasons() | `7b977824` |
| S-08 | sweep | W-15, W-16 | R-06 (isActive seeds the player page's default By Tournament selection) | players.viewTournamentsManagerAll | `7b977824` |
| S-09 | sweep | W-18 | R-10, R-11, R-16, R-18, R-19 (the player's name) | matches.squadAll, matches.eventsAll, stats.matchAll, stats.aggregateAll, stats.positionBreakdownAll | `7b977824` |
| S-10 | review round 4 (WR-01) | W-02, W-05 | R-21 (the Match column's opponent and date; the label goes to `—` when a delete nulls `match_id`) | imports.log() in both | `5d8463a6` (regression test `ee270ecb`, delete path) |

## Deliberate non-invalidations

| Id | Write, key not invalidated | Reason |
|----|----------------------------|--------|
| N-01 | every write, R-22 token-mode keys | Populated only when no session exists (effectiveToken), and every write needs a manager session; a token viewer gets a fresh QueryClient on page load. No QueryClient holds both. |
| N-02 | W-01, player-page, standings, stats and breakdown keys | A new match is SCHEDULED with no squad, stat or event rows (147-04 decision). |
| N-03 | W-10, everything | Parse is stateless and writes nothing. |
| N-04 | W-07 and W-09, stats.positionBreakdownAll | Both recompute goals and assists only (recomputeGoalsAssistsFromEvents, resetStatToEventDerived); position minutes and names are untouched. |
| N-05 | W-07, players.all | Roster activity reads minutes, squad rows and position minutes, never goals or assists. |
| N-06 | W-04, stats.match(id) | A status change leaves stat rows in place, and PlayerStatsTable's query is enabled only for COMPLETED (PlayerStatsTable:39). |
| N-07 | W-03 and W-04, aggregate, position breakdown, players.all | Those reads carry no status or score filter (PlayerMatchStatRepository; PlayerRepository D-127-05). |
| N-08 | W-04, bracket | BracketMatchResponse carries no status. |
| N-09 | W-14, tournaments.detail(id) and all match-derived keys | Delete is refused while matches exist, so no squad or stat row changes; the deleted tournament's page is not mounted and a refetch would 404. |
| N-10 | W-15 and W-16, tournaments.detail(id) | TournamentDetailPage renders no isActive. |
| N-11 | W-18..W-21, cardStats and detailMatches | 147-03 decision: their PlayerInfo is not rendered (the card's name and photo come from detailStats; PositionPitchCard has showName false). |
| N-12 | W-19..W-21, the S-09 rename roots | Photo and active flag are not rendered by squad, events, match stats, aggregate or position breakdown (types/match.ts playerActive has no renderer; aggregates have no active filter). |
| N-13 | W-17 and W-22, everything but players.all | A new player has no rows; a delete is refused by FK while squad, stat or event rows exist. |
| N-14 | W-32 and W-33, everything | Login and logout change the session, not any data a query renders. |
| N-15 | W-05, matches.detail, stats.match, squad and events of the deleted match | Their only readers are the deleted match's own page, which is not mounted (delete runs from MatchesPage), and a refetch would 404. |
| N-16 | W-03 and W-04, MatchDetailPage's inline onSuccess | It repeats matches.detail and matches.all; redundant and harmless, left as is. |
| N-17 | W-06, players.viewTournamentsManagerAll | 98-03: useUpdateSquad knows the affected players exactly and keeps its per-player loop; the root is for writes that cannot name them. |
| N-18 | W-13, standings and bracket | Neither reads name, season, dates or gameDuration; a format flip only changes which section TournamentDetailPage shows, which S-04's detail(id) refresh covers. |

## Note

The prefix roots this plan adds are documented at their entries in `frontend/src/lib/queryKeys.ts`. Re-run this sweep whenever a reader or a write is added, as a planning step and not as a guard (CLAUDE.md rule 5).
