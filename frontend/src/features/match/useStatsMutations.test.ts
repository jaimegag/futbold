import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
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

// players.all is not a prefix of the ['player-detail', ...] keys, so with the 60s staleTime the
// player page kept showing the old totals after a save (147-REVIEW.md IN-02).
describe('player page refresh after a stats save (G-147-4)', () => {
  it('G-147-4: useSaveMatchStats refetches the mounted detailStats and cardStats queries', async () => {
    const queryClient = new QueryClient({
      // staleTime 60_000 is the lib/queryClient.ts value, which is what makes the stale window real.
      defaultOptions: {
        mutations: { retry: false },
        queries: { retry: false, staleTime: 60_000 },
      },
    });
    const detailStatsFn = vi.fn(() => Promise.resolve({ goals: 1 }));
    detailStatsFn.mockName('detailStatsFn');
    const cardStatsFn = vi.fn(() => Promise.resolve({ goals: 1 }));
    cardStatsFn.mockName('cardStatsFn');
    function wrapper({ children }: { children: ReactNode }) {
      return createElement(QueryClientProvider, { client: queryClient }, children);
    }

    const { result } = renderHook(
      () => ({
        detailStats: useQuery({
          queryKey: queryKeys.players.detailStats(1),
          queryFn: detailStatsFn,
        }),
        cardStats: useQuery({
          queryKey: queryKeys.players.cardStats(1, undefined, 'all-time', [], []),
          queryFn: cardStatsFn,
        }),
        save: useSaveMatchStats(9),
      }),
      { wrapper },
    );

    // Precondition: both observers loaded once, so the test cannot pass vacuously.
    await waitFor(() => {
      expect(result.current.detailStats.isSuccess).toBe(true);
      expect(result.current.cardStats.isSuccess).toBe(true);
    });
    expect(detailStatsFn).toHaveBeenCalledTimes(1);
    expect(cardStatsFn).toHaveBeenCalledTimes(1);

    result.current.save.mutate({ stats: [] });
    await waitFor(() => expect(result.current.save.isSuccess).toBe(true));

    await waitFor(() => expect(detailStatsFn).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(cardStatsFn).toHaveBeenCalledTimes(2));
  });
});
