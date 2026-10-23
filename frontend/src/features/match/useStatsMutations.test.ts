import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement, type ReactNode } from 'react';
import { useResetStatToEvents, useSaveMatchStats } from './useStatsMutations';
import { queryKeys } from '@/lib/queryKeys';

// Mock the stats API module so the mutations resolve without a real network call.
vi.mock('@/api/stats', () => ({
  statsApi: {
    saveMatchStats: vi.fn(() => Promise.resolve([])),
    resetStatToEvents: vi.fn(() => Promise.resolve({})),
  },
}));

// D-128-02: saved minutes and position minutes feed the roster's Last appeared and Actual
// Positions, which come from the cached players list. Reset is kept because D-128-02 names it,
// although today it only recomputes goals and assists.
describe('stats mutations refresh the roster (D-128-02)', () => {
  function setup() {
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
    });
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    function wrapper({ children }: { children: ReactNode }) {
      return createElement(QueryClientProvider, { client: queryClient }, children);
    }
    return { invalidateSpy, wrapper };
  }

  it('useSaveMatchStats invalidates players.all', async () => {
    const { invalidateSpy, wrapper } = setup();
    const { result } = renderHook(() => useSaveMatchStats(9), { wrapper });

    result.current.mutate({ stats: [] });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.stats.match(9) });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.players.all });
  });

  it('useResetStatToEvents invalidates players.all', async () => {
    const { invalidateSpy, wrapper } = setup();
    const { result } = renderHook(() => useResetStatToEvents(9), { wrapper });

    result.current.mutate(44);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.stats.match(9) });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.players.all });
  });
});
