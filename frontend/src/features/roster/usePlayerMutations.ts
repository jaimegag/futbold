import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import { playersApi } from '@/api/players';
import type { CreatePlayerDto, UpdatePlayerDto } from '@/types/player';
import { queryKeys } from '@/lib/queryKeys';

// players.all is not a prefix of the per-player keys (G-147-1), and queryKeys.ts keeps exact keys
// per its own header note, so the per-player keys that carry the player's photo, name, jersey and
// active flag (detail, detailStats) are listed here; detailMatches and cardStats carry none of them.
function invalidatePlayerQueries(queryClient: QueryClient, id: number) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.players.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.players.detail(id) }),
    queryClient.invalidateQueries({ queryKey: queryKeys.players.detailStats(id) }),
  ]);
}

export function useCreatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePlayerDto) => playersApi.create(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.players.all }),
  });
}

export function useUpdatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdatePlayerDto }) => playersApi.update(id, dto),
    onSuccess: (_, { id }) => invalidatePlayerQueries(queryClient, id),
  });
}

export function useDeactivatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => playersApi.deactivate(id),
    onSuccess: (_, id) => invalidatePlayerQueries(queryClient, id),
  });
}

export function useUploadPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) => playersApi.uploadPhoto(id, file),
    onSuccess: (_, { id }) => invalidatePlayerQueries(queryClient, id),
  });
}

export function useReactivatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => playersApi.reactivate(id),
    onSuccess: (_, id) => invalidatePlayerQueries(queryClient, id),
  });
}

export function useDeletePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => playersApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.players.all }),
  });
}
