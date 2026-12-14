import { useMutation, useQueryClient } from '@tanstack/react-query';
import { matchesApi } from '@/api/matches';
import type {
  CreateMatchDto,
  UpdateMatchDto,
  UpdateScoreDto,
  UpdateStatusDto,
  MatchEventRequest,
} from '@/types/match';
import { queryKeys } from '@/lib/queryKeys';

export function useCreateMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ dto }: { dto: CreateMatchDto; tournamentId?: number }) =>
      matchesApi.create(dto),
    onSuccess: (_, { tournamentId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
      // 126 WR-01 / D-128-01: a first match flips the tournament's hasMatches (Squad Size lock)
      // whether or not the caller passed tournamentId, so this call is unconditional.
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });
      if (tournamentId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.bracket(tournamentId) });
      }
    },
  });
}

export function useUpdateMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateMatchDto; tournamentId?: number }) =>
      matchesApi.update(id, dto),
    onSuccess: (_, { id, tournamentId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.detail(id) });
      // D-128-02: matchDate is editable and feeds the roster's Last appeared column.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all });
      // G-147-4: matchDate and opponent show in the player page's match history.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detailAll });
      // 147-05 S-03: opponent and date show in the breakdown dialog's rows.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.playerBreakdownAll });
      // 147-05 S-10: the import log's Match column shows the linked match's opponent and date.
      queryClient.invalidateQueries({ queryKey: queryKeys.imports.log() });
      if (tournamentId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.bracket(tournamentId) });
      }
    },
  });
}

export function useUpdateScore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateScoreDto; tournamentId?: number }) =>
      matchesApi.updateScore(id, dto),
    onSuccess: (_, { id, tournamentId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.detail(id) });
      // G-147-4: the score and the W/L/D result show in the player page's match history.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detailAll });
      // 147-05 WR-02: the score feeds the league's Our Team row once the match is completed.
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.standingsAll });
      if (tournamentId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.bracket(tournamentId) });
      }
    },
  });
}

export function useUpdateStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateStatusDto }) =>
      matchesApi.updateStatus(id, dto),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.detail(id) });
      // G-147-4: the W/L/D result in the player page's match history shows only for a completed match.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detailAll });
      // 147-05 WR-02: only completed matches count in the league's Our Team row.
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.standingsAll });
    },
  });
}

export function useDeleteMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => matchesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
      // 126 WR-01 / D-128-01: a deleted match changes the tournament's hasMatches, which drives
      // the Squad Size lock in TournamentForm, so refresh the cached tournaments list.
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });
      // D-128-02: the match's stats and squad rows feed the roster's activity fields.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all });
      // G-147-4: the deleted match's stats leave the player page's totals and match history.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detailAll });
      // 142 WR-01: the deleted match's goals and assists leave the aggregate stats.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.aggregateAll });
      // 147-05 WR-01: the deleted match's squad rows leave each player's "played in" list (D-98-02).
      queryClient.invalidateQueries({ queryKey: queryKeys.players.viewTournamentsManagerAll });
      // 147-05 WR-02: a completed match's score leaves its league's Our Team row, and delete carries no tournament id.
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.standingsAll });
      // 147-05 WR-03: its position minutes leave /stats.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.positionBreakdownAll });
      // 147-05 WR-03: its rows leave the breakdown dialog.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.playerBreakdownAll });
      // 147-05 S-01: a deleted cup match leaves its bracket.
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.bracketAll });
      // 147-05 S-10: import_log.match_id is ON DELETE SET NULL, so the deleted match's log row loses its label.
      queryClient.invalidateQueries({ queryKey: queryKeys.imports.log() });
    },
  });
}

export function useUpdateSquad() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      matchId,
      squad,
      unlock,
    }: {
      matchId: number;
      squad: Array<{ playerId: number; role: string }>;
      unlock?: boolean;
    }) => matchesApi.updateSquad(matchId, squad, unlock),
    onSuccess: (_, { matchId, squad }) => {
      // Read the outgoing squad BEFORE invalidating, so removed players are still known.
      const previousSquad =
        queryClient.getQueryData<Array<{ playerId: number }>>(queryKeys.matches.squad(matchId)) ?? [];

      queryClient.invalidateQueries({ queryKey: queryKeys.matches.squad(matchId) });
      // 128 WR-01: syncStatRowsToSquad adds/deletes this match's stat rows server-side; without
      // this a mounted stats table keeps a removed player's row and re-creates it on its next save.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.match(matchId) });
      // 142 WR-01: the same stat-row sync adds or drops goals/assists rows in the aggregate stats.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.aggregateAll });
      // D-128-02: squad rows feed Joined (joinedSeason), and the server-side stat-row sync on a
      // squad save changes Last appeared and Actual Positions.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all });
      // G-147-4: the server-side stat-row sync changes the player page's totals and match history.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detailAll });
      // 147-05 WR-03: the stat-row sync adds or drops rows with their position minutes, which /stats
      // and the breakdown dialog show.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.positionBreakdownAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.playerBreakdownAll });

      // 98-03 WR-01: squad membership is what defines "played in" (D-98-02), so refresh
      // every affected player's manager-mode By Tournament list rather than waiting out
      // the 60s staleTime. The narrow per-player scoping is for the 'player-view' By Tournament
      // key only: a broad 'player-view' prefix would also refetch the token-side stats, matches
      // and tournament-detail keys. The 'player-detail' keys above are invalidated for every
      // player on purpose (G-147-4, T-147-11: at most one player page is mounted). Writes that
      // cannot name the affected players (delete, import, tournament edits) use the manager
      // By Tournament root instead (147-05).
      //
      // v5.1 audit (WINDOWS id 3): the affected set is the UNION of the saved squad and the
      // previous one. Iterating the saved squad alone missed every player REMOVED by this
      // save — they are absent from `squad` by construction, so their By Tournament list
      // kept a tournament they no longer played in until the 60s staleTime expired.
      const affectedPlayerIds = new Set<number>(squad.map(({ playerId }) => playerId));
      for (const { playerId } of previousSquad) {
        affectedPlayerIds.add(playerId);
      }

      for (const playerId of affectedPlayerIds) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.players.viewTournamentsManager(playerId),
        });
      }
    },
  });
}

export function useBulkReplaceEvents() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      matchId,
      events,
    }: {
      matchId: number;
      events: Array<MatchEventRequest>;
    }) => matchesApi.bulkReplaceEvents(matchId, events),
    onSuccess: (_, { matchId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.events(matchId) });
      // 128 WR-01: bulkReplaceEvents recomputes event-derived goals/assists on the stat rows.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.match(matchId) });
      // 142 WR-01: and those goals/assists feed the aggregate stats and Top Performers.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.aggregateAll });
      // G-147-4: the recomputed goals and assists show on the player page's card and Stats view.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detailAll });
      // 147-05 WR-03: the recomputed goals and assists show in the breakdown dialog's rows.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.playerBreakdownAll });
    },
  });
}
