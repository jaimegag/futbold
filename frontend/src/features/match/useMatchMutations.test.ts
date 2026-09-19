import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement, type ReactNode } from 'react';
import { useUpdateSquad } from './useMatchMutations';
import { queryKeys } from '@/lib/queryKeys';

// Mock the matches API module so the mutation resolves without a real network call.
vi.mock('@/api/matches', () => ({
  matchesApi: {
    updateSquad: vi.fn(() => Promise.resolve([])),
  },
}));

describe('useUpdateSquad (98-03 WR-01)', () => {
  it('invalidates the squad key and the manager tournaments key for every player in the saved squad', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
    });
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    function wrapper({ children }: { children: ReactNode }) {
      return createElement(QueryClientProvider, { client: queryClient }, children);
    }

    const { result } = renderHook(() => useUpdateSquad(), { wrapper });

    const matchId = 12;
    const squad = [
      { playerId: 101, role: 'ST' },
      { playerId: 202, role: 'GK' },
    ];

    result.current.mutate({ matchId, squad });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.matches.squad(matchId) });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.players.viewTournamentsManager(101),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.players.viewTournamentsManager(202),
    });
  });
});
