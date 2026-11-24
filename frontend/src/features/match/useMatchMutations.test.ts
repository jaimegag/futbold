import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement, type ReactNode } from 'react';
import {
  useCreateMatch,
  useBulkReplaceEvents,
  useDeleteMatch,
  useUpdateMatch,
  useUpdateSquad,
} from './useMatchMutations';
import type { CreateMatchDto, UpdateMatchDto } from '@/types/match';
import { queryKeys } from '@/lib/queryKeys';

// Mock the matches API module so the mutation resolves without a real network call.
vi.mock('@/api/matches', () => ({
  matchesApi: {
    create: vi.fn(() => Promise.resolve({})),
    update: vi.fn(() => Promise.resolve({})),
    delete: vi.fn(() => Promise.resolve(undefined)),
    updateSquad: vi.fn(() => Promise.resolve([])),
    bulkReplaceEvents: vi.fn(() => Promise.resolve([])),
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

  // v5.1 milestone audit — WINDOWS id 3. The original implementation iterated only the SAVED
  // squad, so a player REMOVED by the save was never invalidated and kept a stale tournament in
  // their By Tournament list until the 60s staleTime expired. This test fails against that
  // implementation: 303 is absent from the saved squad, so it is only reachable via the
  // previous-squad cache read.
  it('invalidates the manager tournaments key for a player REMOVED from the squad', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
    });

    const matchId = 12;

    // The squad as it stood before this save: 101 and 303.
    queryClient.setQueryData(queryKeys.matches.squad(matchId), [
      { playerId: 101, playerName: 'Kept Player', playerActive: true, role: 'STARTER' },
      { playerId: 303, playerName: 'Removed Player', playerActive: true, role: 'SUB' },
    ]);

    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    function wrapper({ children }: { children: ReactNode }) {
      return createElement(QueryClientProvider, { client: queryClient }, children);
    }

    const { result } = renderHook(() => useUpdateSquad(), { wrapper });

    // 303 is dropped; 202 is newly added.
    const squad = [
      { playerId: 101, role: 'ST' },
      { playerId: 202, role: 'GK' },
    ];

    result.current.mutate({ matchId, squad });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    // The removed player — the whole point of this test.
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.players.viewTournamentsManager(303),
    });

    // The kept and newly-added players are still invalidated (no regression).
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.players.viewTournamentsManager(101),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.players.viewTournamentsManager(202),
    });
  });
});

// 126 WR-01 / D-128-01 / D-128-02. TournamentForm's squadSizeLocked reads hasMatches from the
// cached tournaments list, and the roster's activity columns read the cached players list; both
// sat stale for the 60s staleTime after a match write. One spy case per mutation, one key each.
describe('list refresh after match changes (126 WR-01, D-128-01, D-128-02)', () => {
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

  it('useDeleteMatch invalidates matches.all, tournaments.all and players.all', async () => {
    const { invalidateSpy, wrapper } = setup();
    const { result } = renderHook(() => useDeleteMatch(), { wrapper });

    result.current.mutate(7);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.matches.all });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.tournaments.all });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.players.all });
  });

  it('useCreateMatch invalidates tournaments.all even without a tournamentId', async () => {
    const { invalidateSpy, wrapper } = setup();
    const { result } = renderHook(() => useCreateMatch(), { wrapper });

    result.current.mutate({ dto: {} as CreateMatchDto });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.matches.all });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.tournaments.all });
  });

  it('useUpdateMatch invalidates players.all', async () => {
    const { invalidateSpy, wrapper } = setup();
    const { result } = renderHook(() => useUpdateMatch(), { wrapper });

    result.current.mutate({ id: 3, dto: {} as UpdateMatchDto });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.matches.all });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.matches.detail(3) });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.players.all });
  });

  it('useUpdateSquad invalidates players.all', async () => {
    const { invalidateSpy, wrapper } = setup();
    const { result } = renderHook(() => useUpdateSquad(), { wrapper });

    result.current.mutate({ matchId: 12, squad: [{ playerId: 101, role: 'STARTER' }] });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.players.all });
  });

  // 128 WR-01: syncStatRowsToSquad adds/deletes this match's stat rows server-side, so a mounted
  // PlayerStatsTable would keep a removed player's row and re-create it on its next save.
  it('useUpdateSquad invalidates stats.match for the match', async () => {
    const { invalidateSpy, wrapper } = setup();
    const { result } = renderHook(() => useUpdateSquad(), { wrapper });

    result.current.mutate({ matchId: 12, squad: [{ playerId: 101, role: 'STARTER' }] });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.stats.match(12) });
  });

  // 128 WR-01: bulkReplaceEvents recomputes event-derived goals/assists on the stat rows.
  it('useBulkReplaceEvents invalidates events and stats.match for the match', async () => {
    const { invalidateSpy, wrapper } = setup();
    const { result } = renderHook(() => useBulkReplaceEvents(), { wrapper });

    result.current.mutate({ matchId: 12, events: [] });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.matches.events(12) });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.stats.match(12) });
  });

  // 142 WR-01: no mutation used to invalidate aggregate-stats, so the manager's tournament Top
  // Performers (and /stats) showed counts up to the 60s staleTime old after an event edit.
  it('useBulkReplaceEvents marks the cached aggregate-stats entries stale', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
    });
    const topPerformersKey = queryKeys.stats.aggregate('by-tournament', ['7'], []);
    const statsPageKey = queryKeys.stats.aggregate('by-tournament', ['7'], ['2025']);
    queryClient.setQueryData(topPerformersKey, []);
    queryClient.setQueryData(statsPageKey, []);
    function wrapper({ children }: { children: ReactNode }) {
      return createElement(QueryClientProvider, { client: queryClient }, children);
    }
    const { result } = renderHook(() => useBulkReplaceEvents(), { wrapper });

    result.current.mutate({ matchId: 12, events: [] });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.getQueryState(topPerformersKey)?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(statsPageKey)?.isInvalidated).toBe(true);
  });
});
