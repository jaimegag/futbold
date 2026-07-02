import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { playerViewApi } from '@/api/playerView';
import { queryKeys } from '@/lib/queryKeys';

export function usePlayerStats(token: string) {
  return useQuery({
    queryKey: queryKeys.players.viewStats(token),
    queryFn: () => playerViewApi.getStats(token),
    retry: false, // don't retry on 401
  });
}

export function usePlayerMatchHistory(token: string) {
  return useQuery({
    queryKey: queryKeys.players.viewMatches(token),
    queryFn: () => playerViewApi.getMatchHistory(token),
    retry: false,
  });
}

export function useGenerateToken(playerId: number | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => playerViewApi.generateToken(playerId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.players.token(playerId!) });
    },
  });
}
