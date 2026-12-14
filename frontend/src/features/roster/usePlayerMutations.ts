import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import { playersApi } from '@/api/players';
import type { CreatePlayerDto, UpdatePlayerDto } from '@/types/player';
import { queryKeys } from '@/lib/queryKeys';

// players.all is not a prefix of the per-player keys (G-147-1), so the keys that carry the player's
// photo, name, jersey and active flag (detail, detailStats) are listed here by exact key;
// detailMatches and cardStats render none of them. A rename also shows in readers outside the
// player's own keys, which useUpdatePlayer reaches through their prefix roots (147-05 S-09).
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
    onSuccess: (_, { id }) => {
      // 147-05 S-09: a rename also shows in every match's squad and event lists, the match stats
      // table, and /stats (aggregate, Top Performers, position breakdown).
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.squadAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.eventsAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.matchAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.aggregateAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.positionBreakdownAll });
      return invalidatePlayerQueries(queryClient, id);
    },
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
