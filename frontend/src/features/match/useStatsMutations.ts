import { useMutation, useQueryClient } from '@tanstack/react-query';
import { statsApi } from '@/api/stats';
import type { SaveStatsRequest } from '@/types/stats';
import { queryKeys } from '@/lib/queryKeys';

export function useSaveMatchStats(matchId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: SaveStatsRequest) => statsApi.saveMatchStats(matchId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.match(matchId) });
    },
  });
}

export function useResetStatToEvents(matchId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (statId: number) => statsApi.resetStatToEvents(matchId, statId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.match(matchId) });
    },
  });
}
