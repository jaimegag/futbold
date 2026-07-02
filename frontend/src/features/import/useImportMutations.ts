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
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.events(data.matchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.squad(data.matchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.imports.log() });
    },
  });
}
