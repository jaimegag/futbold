import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tournamentsApi } from '@/api/tournaments';
import type { CreateTournamentDto, UpdateTournamentDto } from '@/types/tournament';
import { queryKeys } from '@/lib/queryKeys';

export function useCreateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTournamentDto) => tournamentsApi.create(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all }),
  });
}

export function useUpdateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateTournamentDto }) =>
      tournamentsApi.update(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });
      // D-128-02: the season feeds the roster's Joined column (joinedSeason) and the last-season
      // grouping behind Actual Positions.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all });
    },
  });
}

export function useDeleteTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tournamentsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all }),
  });
}

export function useActivateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tournamentsApi.activate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all }),
  });
}

export function useDeactivateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tournamentsApi.deactivate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all }),
  });
}
