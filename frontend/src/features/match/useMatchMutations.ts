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
    },
  });
}

export function useDeleteMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => matchesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.matches.all }),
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
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.squad(matchId) });
      // 98-03 WR-01: squad membership is what defines "played in" (D-98-02), so refresh
      // every affected player's manager-mode By Tournament list rather than waiting out
      // the 60s staleTime. Scoped to the players actually in the saved squad — never a
      // broad player-view prefix (would also refetch stats/matches/tournament-detail).
      for (const { playerId } of squad) {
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
    },
  });
}
