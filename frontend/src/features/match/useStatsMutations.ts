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
      // 142 WR-01: saved or reset goals and assists feed the aggregate stats and Top Performers.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.aggregateAll });
      // D-128-02: saved minutes and position minutes feed the roster's Last appeared and
      // Actual Positions columns.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all });
      // G-147-4: and the player page's card totals, Stats view and match history, which
      // players.all does not reach.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detailAll });
      // 147-05 WR-03: saved minutes and position minutes feed /stats and its breakdown dialog.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.positionBreakdownAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.playerBreakdownAll });
    },
  });
}

export function useResetStatToEvents(matchId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (statId: number) => statsApi.resetStatToEvents(matchId, statId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.match(matchId) });
      // 142 WR-01: saved or reset goals and assists feed the aggregate stats and Top Performers.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.aggregateAll });
      // D-128-02: kept per the named list, although reset today only recomputes goals and assists.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all });
      // G-147-4: reset recomputes goals and assists, which the player page's card and Stats view show.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detailAll });
      // 147-05 WR-03: the reset row's goals and assists show in the breakdown dialog.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.playerBreakdownAll });
    },
  });
}
