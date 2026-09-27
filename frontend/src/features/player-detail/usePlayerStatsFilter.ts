import { useQuery } from '@tanstack/react-query';
import { playerViewApi } from '@/api/playerView';
import type { StatsResponse } from '@/api/playerView';
import { statsApi } from '@/api/stats';
import { queryKeys } from '@/lib/queryKeys';
import { useStatsFilterDefaults } from '@/lib/statsFilterOptions';

// 109 D-01: the page-level shared filter — the fourth consumer of useStatsFilterDefaults
// (after PlayerTradingCard's own uncontrolled path, CardsPage and StatsPage). It exists so
// one selection drives Card, Stats and Pitch (109 D-01). Its token argument must be the
// EFFECTIVE token the page hands the card (undefined for a session, the URL token for a
// token viewer) — passing the raw URL token unconditionally would route a manager's own
// filter-option queries through the public token endpoints (109 D-05, SC-3).

/** The two tabs that can be "empty" (no fetch fires) — All Time never is. */
export const EMPTY_SELECTION_PROMPT: Record<'by-tournament' | 'by-season', string> = {
  'by-tournament': 'Select a tournament to see positions.',
  'by-season': 'Select a season to see positions.',
};

export type FilteredStatsState =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'empty-selection'; tab: 'by-tournament' | 'by-season' }
  | { kind: 'ready'; stats: StatsResponse; refreshing: boolean };

export function filteredStateMessage(state: FilteredStatsState): string | null {
  switch (state.kind) {
    case 'loading':
      return 'Loading…';
    case 'error':
      return 'Could not load stats for this selection.';
    case 'empty-selection':
      return EMPTY_SELECTION_PROMPT[state.tab];
    case 'ready':
      return null;
  }
}

export interface UsePlayerStatsFilterInput {
  playerId: number;
  /** Effective token: undefined for a session (manager or viewer), the URL token otherwise. */
  token: string | undefined;
  /** Gates every query this hook owns — false while auth is resolving or no session/token exists. */
  enabled: boolean;
}

export function usePlayerStatsFilter({ playerId, token, enabled }: UsePlayerStatsFilterInput) {
  // 109 D-05: token viewers fetch filter options from the public token endpoints;
  // managers (and session viewers) use the session-protected endpoints — copied from
  // PlayerTradingCard.tsx's own branching so both stay in lockstep.
  const seasonsQuery = useQuery({
    queryKey: token ? queryKeys.players.viewSeasons(token) : queryKeys.stats.seasons(),
    queryFn: () => (token ? playerViewApi.getSeasons(token) : statsApi.getSeasons()),
    enabled,
  });
  const seasons = seasonsQuery.data ?? [];

  const tournamentsQuery = useQuery({
    queryKey: token
      ? queryKeys.players.viewTournaments(token)
      : queryKeys.players.viewTournamentsManager(playerId),
    queryFn: () =>
      token ? playerViewApi.getTournaments(token) : playerViewApi.getManagerTournaments(playerId),
    enabled,
  });
  const tournaments = tournamentsQuery.data ?? [];

  // WR-01/109 D-01: when the player/token context changes, the filter re-seeds for the
  // new player — the same resetKey convention PlayerTradingCard.tsx established.
  const {
    tab,
    setTab,
    selectedSeasons,
    setSelectedSeasons,
    selectedTournamentIds,
    setSelectedTournamentIds,
    sortedSeasons,
  } = useStatsFilterDefaults({
    tournaments,
    seasons,
    tournamentsSuccess: tournamentsQuery.isSuccess,
    enabled,
    resetKey: `${token ?? 'manager'}:${playerId}`,
  });

  const isEmptySelection =
    (tab === 'by-tournament' && selectedTournamentIds.length === 0) ||
    (tab === 'by-season' && selectedSeasons.length === 0);

  // Card's own lines 189-201: build list params for the player-view stats API.
  const filterParams = {
    tournamentIds:
      tab === 'by-tournament' && selectedTournamentIds.length > 0 ? selectedTournamentIds : undefined,
    seasons: tab === 'by-season' && selectedSeasons.length > 0 ? selectedSeasons : undefined,
  };

  const statsQuery = useQuery({
    // The card's own cache key — Card, Stats and Pitch therefore share one fetch per
    // selection (idempotency edge: VIEW-12).
    queryKey: queryKeys.players.cardStats(playerId, token, tab, selectedTournamentIds, selectedSeasons),
    queryFn: () =>
      token
        ? playerViewApi.getStats(token, filterParams)
        : playerViewApi.getManagerStats(playerId, filterParams),
    enabled: enabled && !isEmptySelection,
    // 109 D-12: keep showing the previous result, dimmed, while a filter change is
    // loading — no spinner flash. Guarded on player.id (not TanStack's plain
    // keepPreviousData) because an in-app route change keeps PlayerDetailPage mounted:
    // an unguarded placeholder would show player 1's pitch on player 2's page (P7,
    // the 109 D-12 guard / prohibition against another player's data).
    placeholderData: (previousData: StatsResponse | undefined) =>
      previousData && previousData.player.id === playerId ? previousData : undefined,
  });

  // The options query for whichever tab is active decides whether "nothing selected" is a
  // real state (its list has already loaded) or just the pre-seed window before it has.
  const activeTabOptionsFetched = tab === 'by-season' ? seasonsQuery.isFetched : tournamentsQuery.isFetched;

  let filteredState: FilteredStatsState;
  if (isEmptySelection) {
    filteredState = activeTabOptionsFetched
      ? { kind: 'empty-selection', tab: tab === 'by-season' ? 'by-season' : 'by-tournament' }
      : { kind: 'loading' };
  } else if (statsQuery.isError) {
    filteredState = { kind: 'error' };
  } else if (statsQuery.data === undefined) {
    filteredState = { kind: 'loading' };
  } else {
    filteredState = { kind: 'ready', stats: statsQuery.data, refreshing: statsQuery.isFetching };
  }

  return {
    tab,
    setTab,
    selectedSeasons,
    setSelectedSeasons,
    selectedTournamentIds,
    setSelectedTournamentIds,
    sortedSeasons,
    tournaments,
    filteredState,
  };
}
