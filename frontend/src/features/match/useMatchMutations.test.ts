import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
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

// A delete removes the match's squad, stat and position-minute rows and a completed match's score,
// but useDeleteMatch's invalidations reached none of the readers below, so with the 60s staleTime
// they kept old data (147-REVIEW.md round 3 WR-01, WR-02, WR-03; sweep S-01; round 4 WR-01 for the
// import log, whose Match column shows the deleted match's label until its match_id is nulled).
describe('reader refresh after a match delete (147-05)', () => {
  it('147-05: useDeleteMatch refetches the By Tournament list, standings, bracket, both stats breakdowns and the import log', async () => {
    const queryClient = new QueryClient({
      // staleTime 60_000 is the lib/queryClient.ts value, which is what makes the stale window real.
      defaultOptions: {
        mutations: { retry: false },
        queries: { retry: false, staleTime: 60_000 },
      },
    });
    const tournamentsManagerFn = vi.fn(() => Promise.resolve([]));
    tournamentsManagerFn.mockName('tournamentsManagerFn');
    const standingsFn = vi.fn(() => Promise.resolve([]));
    standingsFn.mockName('standingsFn');
    const bracketFn = vi.fn(() => Promise.resolve([]));
    bracketFn.mockName('bracketFn');
    const positionBreakdownFn = vi.fn(() => Promise.resolve([]));
    positionBreakdownFn.mockName('positionBreakdownFn');
    const playerBreakdownFn = vi.fn(() => Promise.resolve([]));
    playerBreakdownFn.mockName('playerBreakdownFn');
    const importLogFn = vi.fn(() => Promise.resolve([]));
    importLogFn.mockName('importLogFn');
    function wrapper({ children }: { children: ReactNode }) {
      return createElement(QueryClientProvider, { client: queryClient }, children);
    }

    const { result } = renderHook(
      () => ({
        tournamentsManager: useQuery({
          queryKey: queryKeys.players.viewTournamentsManager(1),
          queryFn: tournamentsManagerFn,
        }),
        standings: useQuery({
          queryKey: queryKeys.tournaments.standings(4),
          queryFn: standingsFn,
        }),
        bracket: useQuery({
          queryKey: queryKeys.tournaments.bracket(4),
          queryFn: bracketFn,
        }),
        positionBreakdown: useQuery({
          queryKey: queryKeys.stats.positionBreakdown('all-time', [], []),
          queryFn: positionBreakdownFn,
        }),
        playerBreakdown: useQuery({
          queryKey: queryKeys.stats.playerBreakdown(1, undefined, undefined),
          queryFn: playerBreakdownFn,
        }),
        importLog: useQuery({
          queryKey: queryKeys.imports.log(),
          queryFn: importLogFn,
        }),
        del: useDeleteMatch(),
      }),
      { wrapper },
    );

    // Precondition: all six observers loaded once, so the test cannot pass vacuously.
    await waitFor(() => {
      expect(result.current.tournamentsManager.isSuccess).toBe(true);
      expect(result.current.standings.isSuccess).toBe(true);
      expect(result.current.bracket.isSuccess).toBe(true);
      expect(result.current.positionBreakdown.isSuccess).toBe(true);
      expect(result.current.playerBreakdown.isSuccess).toBe(true);
      expect(result.current.importLog.isSuccess).toBe(true);
    });
    expect(tournamentsManagerFn).toHaveBeenCalledTimes(1);
    expect(standingsFn).toHaveBeenCalledTimes(1);
    expect(bracketFn).toHaveBeenCalledTimes(1);
    expect(positionBreakdownFn).toHaveBeenCalledTimes(1);
    expect(playerBreakdownFn).toHaveBeenCalledTimes(1);
    expect(importLogFn).toHaveBeenCalledTimes(1);

    result.current.del.mutate(12);
    await waitFor(() => expect(result.current.del.isSuccess).toBe(true));

    await waitFor(() => expect(tournamentsManagerFn).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(standingsFn).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(bracketFn).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(positionBreakdownFn).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(playerBreakdownFn).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(importLogFn).toHaveBeenCalledTimes(2));
  });
});
