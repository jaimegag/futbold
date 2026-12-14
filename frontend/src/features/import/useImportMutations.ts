import { useMutation, useQueryClient } from '@tanstack/react-query';
import { importsApi } from '@/api/imports';
import type { ConfirmRequest } from '@/types/import';
import { queryKeys } from '@/lib/queryKeys';

export function useParseCsv() {
  return useMutation({
    mutationFn: ({
      file,
      mode,
      matchId,
    }: {
      file: File;
      mode: 'create' | 'attach';
      matchId?: number;
    }) => importsApi.parse(file, mode, matchId),
    // No cache invalidation — parse is stateless (no DB writes)
  });
}

export function useConfirmImport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: ConfirmRequest) => importsApi.confirm(req),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.detail(data.matchId) });
      // D-04: was the dead raw-literal stats key (matchId-scoped), which matched
      // nothing — PlayerStatsTable queries queryKeys.stats.match(matchId), so the
      // import flow never actually refreshed match stats until this fix.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.match(data.matchId) });
      // 142 WR-01: an import writes goals and assists, which feed the aggregate stats.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.aggregateAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.events(data.matchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.squad(data.matchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.imports.log() });
      // 126 WR-01 / D-128-01: create mode adds a match, flipping the tournament's hasMatches
      // (Squad Size lock). D-128-02: every import writes squads and stats, which feed the
      // roster's activity fields.
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all });
      // G-147-4: imported stats feed the player page's totals and match history.
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detailAll });
      // 147-05 WR-01: imported squad rows change which tournaments each player "played in" (D-98-02).
      queryClient.invalidateQueries({ queryKey: queryKeys.players.viewTournamentsManagerAll });
      // 147-05 WR-02: an import completes a match with a score, which feeds the league's Our Team row.
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.standingsAll });
      // 147-05 WR-03: imported position minutes and per-match rows feed /stats and the breakdown dialog.
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.positionBreakdownAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.playerBreakdownAll });
      // 147-05 S-02: attach mode can rescore a cup match.
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.bracketAll });
    },
  });
}
