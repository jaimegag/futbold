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
      // D-128-02: saved minutes and position minutes feed the roster's Last appeared and
      // Actual Positions columns.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all });
    },
  });
}

export function useResetStatToEvents(matchId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (statId: number) => statsApi.resetStatToEvents(matchId, statId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.match(matchId) });
      // D-128-02: kept per the named list, although reset today only recomputes goals and assists.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all });
    },
  });
}
