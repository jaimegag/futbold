import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tournamentsApi } from '@/api/tournaments';
import type { CreateTournamentDto, UpdateTournamentDto } from '@/types/tournament';

export const TOURNAMENTS_KEY = ['tournaments'] as const;

export function useCreateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTournamentDto) => tournamentsApi.create(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TOURNAMENTS_KEY }),
  });
}

export function useUpdateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateTournamentDto }) =>
      tournamentsApi.update(id, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TOURNAMENTS_KEY }),
  });
}

export function useDeleteTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tournamentsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TOURNAMENTS_KEY }),
  });
}
