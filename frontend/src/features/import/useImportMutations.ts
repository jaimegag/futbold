import { useMutation, useQueryClient } from '@tanstack/react-query';
import { importsApi } from '@/api/imports';
import type { ConfirmRequest } from '@/types/import';
import { MATCHES_KEY } from '@/features/match/useMatchMutations';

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
      queryClient.invalidateQueries({ queryKey: MATCHES_KEY });
      queryClient.invalidateQueries({ queryKey: ['match', data.matchId] });
      queryClient.invalidateQueries({ queryKey: ['stats', data.matchId] });
      queryClient.invalidateQueries({ queryKey: ['events', data.matchId] });
      queryClient.invalidateQueries({ queryKey: ['squad', data.matchId] });
      queryClient.invalidateQueries({ queryKey: ['import-log'] });
    },
  });
}
