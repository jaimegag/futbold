import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tournamentsApi } from '@/api/tournaments';
import type { CreateTournamentDto, UpdateTournamentDto } from '@/types/tournament';
import { queryKeys } from '@/lib/queryKeys';

export function useCreateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTournamentDto) => tournamentsApi.create(dto),
    onSuccess: () => {
      // 147-05 S-07: the season list is the tournaments' distinct seasons.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.seasons() });
      return queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });
    },
  });
}

export function useUpdateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateTournamentDto }) =>
      tournamentsApi.update(id, dto),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });
      // D-128-02: the season feeds the roster's Joined column (joinedSeason) and the last-season
      // grouping behind Actual Positions.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all });
      // 147-05 R3-X-01: a season or name edit changes the player page's By Season card stats, the
      // seasons list and the manager By Tournament list.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detailAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.seasons() });
      queryClient.invalidateQueries({ queryKey: queryKeys.players.viewTournamentsManagerAll });
      // 147-05 S-04: the tournament page shows its name, format, season and dates.
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.detail(id) });
      // 147-05 S-05: the tournament name shows on the match list and on every match page.
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.detailAll });
      // 147-05 S-06: a season edit regroups By Season, and gameDuration changes %Min.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.aggregateAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.positionBreakdownAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.playerBreakdownAll });
    },
  });
}

export function useDeleteTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tournamentsApi.delete(id),
    onSuccess: () => {
      // 147-05 S-07: the season list is the tournaments' distinct seasons.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.seasons() });
      return queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });
    },
  });
}

export function useActivateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tournamentsApi.activate(id),
    onSuccess: () => {
      // 147-05 S-08: the active flag seeds the player page's default By Tournament selection.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.viewTournamentsManagerAll });
      return queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });
    },
  });
}

export function useDeactivateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tournamentsApi.deactivate(id),
    onSuccess: () => {
      // 147-05 S-08: the active flag seeds the player page's default By Tournament selection.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.viewTournamentsManagerAll });
      return queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });
    },
  });
}
