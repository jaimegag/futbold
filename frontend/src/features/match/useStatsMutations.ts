import { useMutation, useQueryClient } from '@tanstack/react-query';
import { statsApi } from '@/api/stats';
import type { SaveStatsRequest } from '@/types/stats';

export const MATCH_STATS_KEY = (matchId: number) => ['match-stats', matchId] as const;

export function useSaveMatchStats(matchId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: SaveStatsRequest) => statsApi.saveMatchStats(matchId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCH_STATS_KEY(matchId) });
    },
  });
}

export function useResetStatToEvents(matchId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (statId: number) => statsApi.resetStatToEvents(matchId, statId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCH_STATS_KEY(matchId) });
    },
  });
}
