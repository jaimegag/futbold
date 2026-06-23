import { useMutation, useQueryClient } from '@tanstack/react-query';
import { matchesApi } from '@/api/matches';
import type {
  CreateMatchDto,
  UpdateMatchDto,
  UpdateScoreDto,
  UpdateStatusDto,
  MatchEventRequest,
} from '@/types/match';

export const MATCHES_KEY = ['matches'] as const;

export function useCreateMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ dto }: { dto: CreateMatchDto; tournamentId?: number }) =>
      matchesApi.create(dto),
    onSuccess: (_, { tournamentId }) => {
      queryClient.invalidateQueries({ queryKey: MATCHES_KEY });
      if (tournamentId) {
        queryClient.invalidateQueries({ queryKey: ['bracket', tournamentId] });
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
      queryClient.invalidateQueries({ queryKey: MATCHES_KEY });
      queryClient.invalidateQueries({ queryKey: ['match', id] });
      if (tournamentId) {
        queryClient.invalidateQueries({ queryKey: ['bracket', tournamentId] });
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
      queryClient.invalidateQueries({ queryKey: MATCHES_KEY });
      queryClient.invalidateQueries({ queryKey: ['match', id] });
      if (tournamentId) {
        queryClient.invalidateQueries({ queryKey: ['bracket', tournamentId] });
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
      queryClient.invalidateQueries({ queryKey: MATCHES_KEY });
      queryClient.invalidateQueries({ queryKey: ['match', id] });
    },
  });
}

export function useDeleteMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => matchesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MATCHES_KEY }),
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
    onSuccess: (_, { matchId }) => {
      queryClient.invalidateQueries({ queryKey: ['squad', matchId] });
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
      queryClient.invalidateQueries({ queryKey: ['events', matchId] });
    },
  });
}
