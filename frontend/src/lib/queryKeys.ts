/**
 * Single source-of-truth hierarchical (TkDodo-style) query key factory (D-01).
 *
 * Every `useQuery` / `useMutation` invalidation across `frontend/src` must resolve
 * its cache key through this module — no raw string-array literals. This eliminates
 * the drift class where a mutation's `invalidateQueries` key silently diverges from
 * the query key it means to refresh (DX-01).
 *
 * D-02: every entry below reproduces today's raw key array EXACTLY (same elements,
 * same order). This phase is purely mechanical centralization — it does NOT introduce
 * prefix-based/partial invalidation or otherwise change runtime invalidation semantics.
 * Later phases added prefix roots on purpose, each named after its reader with an All suffix and
 * documented at its entry: stats.aggregateAll (142 WR-01) and players.detailAll (147 G-147-4) came
 * first, and nine more came in 147-05. A write invalidates the root, or the exact key, of every
 * reader whose data it changes.
 */

import type { StatsFilterTab } from './statsFilterOptions';

/** Alias for the canonical `StatsFilterTab` union from lib/statsFilterOptions.ts — there is NO 'overall' value. */
type Tab = StatsFilterTab;

export const queryKeys = {
  players: {
    all: ['players'] as const,
    /**
     * 147 G-147-4: prefix of every ['player-detail', ...] key (detailStats, detailMatches and
     * cardStats, for every player; cardStats is also read on /cards). Invalidate this root from any
     * write that changes a player's saved stats or squad rows, a match's date, opponent, score,
     * status or events, or a tournament's season, so the player page's card, Stats view and match
     * history refetch instead of waiting out the 60s staleTime. players.all does not reach these keys.
     */
    detailAll: ['player-detail'] as const,
    detail: (id: number) => ['player', id] as const,
    detailStats: (playerId: number) => ['player-detail', 'stats', playerId] as const,
    detailMatches: (playerId: number) => ['player-detail', 'matches', playerId] as const,
    viewStats: (token: string) => ['player-view', 'stats', token] as const,
    viewMatches: (token: string) => ['player-view', 'matches', token] as const,
    viewSeasons: (token: string) => ['player-view', 'seasons', token] as const,
    viewTournaments: (token: string) => ['player-view', 'tournaments', token] as const,
    /**
     * 147-05 WR-01: prefix of every player's viewTournamentsManager key and of no other key; its
     * second element keeps it off the token-side 'player-view' keys, so 98-03's no-broad-player-view
     * rule holds. Invalidate it from any write that changes which tournaments a player has a squad
     * row in, or a tournament's name, season or active flag, so the By Tournament list refetches
     * instead of waiting out the 60s staleTime.
     */
    viewTournamentsManagerAll: ['player-view', 'tournaments-manager'] as const,
    /**
     * 98-01 D-98-01/D-98-02 (CARD-20): manager-mode sibling of viewTournaments(token),
     * keyed by playerId instead of a token. Structurally distinct from the token key
     * above so a shared QueryClient never conflates a manager's cached list with a
     * token viewer's (the BUG-03 cache-isolation class).
     */
    viewTournamentsManager: (playerId: number) => ['player-view', 'tournaments-manager', playerId] as const,
    token: (id: number) => ['player-token', id] as const,
    /**
     * Pinned by `PlayerTradingCard.test.tsx` — do not reorder or the test goes red.
     * D-02 asymmetry (preserve exactly): the tournament/season spread is gated by
     * `activeTab` (only the active tab's list is appended, sorted); this is unlike
     * the unconditional double-spread in stats.aggregate / positionBreakdown /
     * playerBreakdown below — do not "fix" this to match those.
     */
    cardStats: (
      playerId: number,
      token: string | undefined,
      activeTab: Tab,
      tournamentIds: readonly string[],
      seasons: readonly string[]
    ) =>
      [
        'player-detail',
        'card-stats',
        playerId,
        token ?? 'manager',
        activeTab,
        ...(activeTab === 'by-tournament' ? [...tournamentIds].sort() : []),
        ...(activeTab === 'by-season' ? [...seasons].sort() : []),
      ] as const,
  },
  matches: {
    all: ['matches'] as const,
    detail: (id: number) => ['match', id] as const,
    squad: (matchId: number) => ['squad', matchId] as const,
    events: (matchId: number) => ['events', matchId] as const,
    /**
     * 147-05 S-05: prefix of every match page's detail key; a tournament's name shows on each.
     * Invalidate it from a write that changes a tournament's name, so the pages refetch instead of
     * waiting out the 60s staleTime.
     */
    detailAll: ['match'] as const,
    /**
     * 147-05 S-09: prefix of every match's squad key; a player's name shows in each. Invalidate it
     * from a write that renames a player, so the squad lists refetch instead of waiting out the 60s
     * staleTime.
     */
    squadAll: ['squad'] as const,
    /**
     * 147-05 S-09: prefix of every match's events key; a player's name shows in each. Invalidate it
     * from a write that renames a player, so the event lists refetch instead of waiting out the 60s
     * staleTime.
     */
    eventsAll: ['events'] as const,
  },
  tournaments: {
    all: ['tournaments'] as const,
    detail: (id: number) => ['tournament', id] as const,
    bracket: (tournamentId: number) => ['bracket', tournamentId] as const,
    standings: (tournamentId: number) => ['standings', tournamentId] as const,
    /**
     * 147-05 S-01: prefix of every bracket key. Invalidate it from any write that changes a cup
     * match without carrying its tournament id (a match delete, an import), so the bracket
     * refetches instead of waiting out the 60s staleTime.
     */
    bracketAll: ['bracket'] as const,
    /**
     * 147-05 WR-02: prefix of every standings key. Invalidate it from any write that changes a
     * completed match's score or status, or which matches are completed, since the league's Our
     * Team row is computed from them, so it refetches instead of waiting out the 60s staleTime.
     */
    standingsAll: ['standings'] as const,
    // 93-02 D-06: token-mode query keys for the tournament detail surface — each leads with
    // the 'player-view' element the existing player-view keys use, per the shared prefix
    // convention, so they never collide with the session-side keys above.
    viewDetail: (tournamentId: number, token: string) =>
      ['player-view', 'tournament-detail', tournamentId, token] as const,
    viewStandings: (tournamentId: number, token: string) =>
      ['player-view', 'tournament-standings', tournamentId, token] as const,
    viewBracket: (tournamentId: number, token: string) =>
      ['player-view', 'tournament-bracket', tournamentId, token] as const,
    viewMatches: (tournamentId: number, token: string) =>
      ['player-view', 'tournament-matches', tournamentId, token] as const,
    viewTopPerformers: (tournamentId: number, token: string) =>
      ['player-view', 'tournament-top-performers', tournamentId, token] as const,
  },
  stats: {
    /**
     * D-04: this is the key the dead `['stats', matchId]` invalidation in
     * `useImportMutations.ts` must be re-pointed to — `PlayerStatsTable.tsx` queries
     * this exact key (previously via a now-removed parameterized stats-key constant
     * of the same shape), so the dead invalidation never refreshed match stats
     * after an import. Fixed in Plan 60-06.
     */
    match: (matchId: number) => ['match-stats', matchId] as const,
    /**
     * 147-05 S-09: prefix of every match-stats key; a player's name shows in each table. Invalidate
     * it from a write that renames a player, so the tables refetch instead of waiting out the 60s
     * staleTime.
     */
    matchAll: ['match-stats'] as const,
    seasons: () => ['stats-seasons'] as const,
    /**
     * 142 WR-01: prefix of every `aggregate` key (and so of the tournament page's manager Top
     * Performers query). Invalidate this root wherever goals or assists change, so /stats and
     * the tournament page refetch instead of waiting out the 60s staleTime.
     */
    aggregateAll: ['aggregate-stats'] as const,
    /** D-02: BOTH lists spread + sorted unconditionally — no tab-gating (unlike players.cardStats). */
    aggregate: (tab: Tab, tournamentIds: readonly string[], seasons: readonly string[]) =>
      ['aggregate-stats', tab, ...[...tournamentIds].sort(), ...[...seasons].sort()] as const,
    /**
     * 147-05 WR-03: prefix of every position-breakdown key. Invalidate it from a write that changes
     * saved position minutes, a player's name or a tournament's season, so /stats refetches instead
     * of waiting out the 60s staleTime.
     */
    positionBreakdownAll: ['position-breakdown'] as const,
    /** D-02: BOTH lists spread + sorted unconditionally — no tab-gating (unlike players.cardStats). */
    positionBreakdown: (tab: Tab, tournamentIds: readonly string[], seasons: readonly string[]) =>
      ['position-breakdown', tab, ...[...tournamentIds].sort(), ...[...seasons].sort()] as const,
    /**
     * 147-05 WR-03: prefix of every per-player breakdown key. Invalidate it from a write that
     * changes a player's per-match goals, assists, minutes or position minutes, a match's date or
     * opponent, or a tournament's season, so the breakdown dialog refetches instead of waiting out
     * the 60s staleTime.
     */
    playerBreakdownAll: ['player-stats'] as const,
    playerBreakdown: (
      playerId: number | null,
      tournamentIds: readonly string[] | undefined,
      seasons: readonly string[] | undefined
    ) =>
      [
        'player-stats',
        playerId,
        ...(tournamentIds ? [...tournamentIds].sort() : []),
        ...(seasons ? [...seasons].sort() : []),
      ] as const,
  },
  imports: {
    log: () => ['import-log'] as const,
  },
} as const;
