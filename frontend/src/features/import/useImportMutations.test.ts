import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement, type ReactNode } from 'react';
import { useConfirmImport } from './useImportMutations';
import { queryKeys } from '@/lib/queryKeys';
import type { ConfirmRequest } from '@/types/import';

// Mock the imports API module so the mutation resolves without a real network call.
vi.mock('@/api/imports', () => ({
  importsApi: {
    confirm: vi.fn(() => Promise.resolve({ matchId: 5, statsWritten: 0, eventsWritten: 0 })),
  },
}));

// 126 WR-01 / D-128-01 / D-128-02: create mode adds a match (flips the tournament's hasMatches,
// which drives the Squad Size lock) and every import writes squads and stats (roster activity
// fields), so both cached lists must refresh instead of waiting out the 60s staleTime.
describe('useConfirmImport list refresh (126 WR-01, D-128-01, D-128-02)', () => {
  it('invalidates tournaments.all and players.all, and keeps the existing keys', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
    });
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    function wrapper({ children }: { children: ReactNode }) {
      return createElement(QueryClientProvider, { client: queryClient }, children);
    }

    const { result } = renderHook(() => useConfirmImport(), { wrapper });

    result.current.mutate({ mode: 'create' } as ConfirmRequest);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.tournaments.all });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.players.all });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.matches.detail(5) });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.imports.log() });
  });
});
