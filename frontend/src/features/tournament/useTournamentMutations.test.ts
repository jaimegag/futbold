import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement, type ReactNode } from 'react';
import { useUpdateTournament } from './useTournamentMutations';
import { queryKeys } from '@/lib/queryKeys';
import type { UpdateTournamentDto } from '@/types/tournament';

// Mock the tournaments API module so the mutation resolves without a real network call.
vi.mock('@/api/tournaments', () => ({
  tournamentsApi: {
    update: vi.fn(() => Promise.resolve({})),
  },
}));

// D-128-02: a tournament's season feeds the roster's Joined column (joinedSeason) and the
// last-season grouping behind Actual Positions, both read from the cached players list.
describe('useUpdateTournament refreshes the roster (D-128-02)', () => {
  it('invalidates tournaments.all and players.all', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
    });
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    function wrapper({ children }: { children: ReactNode }) {
      return createElement(QueryClientProvider, { client: queryClient }, children);
    }

    const { result } = renderHook(() => useUpdateTournament(), { wrapper });

    result.current.mutate({ id: 2, dto: {} as UpdateTournamentDto });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.tournaments.all });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.players.all });
  });
});
