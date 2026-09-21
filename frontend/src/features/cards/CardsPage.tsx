import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { playersApi } from '@/api/players';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import { PlayerTradingCard } from '@/features/player-detail/PlayerTradingCard';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';
import { PageShell } from '@/components/layout/PageShell';
import { queryKeys } from '@/lib/queryKeys';
import { STATS_FILTER_OPTIONS } from '@/lib/statsFilterOptions';
import { defaultTournamentSelection } from '@/features/stats/StatsPage';

type Tab = 'all-time' | 'by-season' | 'by-tournament';

export function CardsPage() {
  const [tab, setTab] = useState<Tab>('by-tournament');
  const [selectedSeasons, setSelectedSeasons] = useState<string[]>([]);
  const [selectedTournamentIds, setSelectedTournamentIds] = useState<string[]>([]);

  const { data: allPlayers = [], isLoading: playersLoading, error } = useQuery({
    queryKey: queryKeys.players.all,
    queryFn: playersApi.getAll,
  });

  const { data: seasons = [], isLoading: seasonsLoading, isError: seasonsError } = useQuery({
    queryKey: queryKeys.stats.seasons(),
    queryFn: statsApi.getSeasons,
  });

  const {
    data: tournaments = [],
    isLoading: tournamentsLoading,
    isError: tournamentsError,
    isSuccess: tournamentsSuccess,
  } = useQuery({
    queryKey: queryKeys.tournaments.all,
    queryFn: tournamentsApi.getAll,
  });

  // Combined loading: hold skeleton until all three queries resolve so the
  // filter bar never renders with empty season/tournament dropdowns.
  const isLoading = playersLoading || seasonsLoading || tournamentsLoading;

  const sortedSeasons = [...seasons].sort((a, b) => b.localeCompare(a));

  // Seed the default selection exactly once when options first load.
  // After that, raw selection state is the source of truth — "Clear" empties it.
  const seededTournaments = useRef(false);
  useEffect(() => {
    if (!seededTournaments.current && tournaments.length > 0) {
      setSelectedTournamentIds(defaultTournamentSelection(tournaments));
      seededTournaments.current = true;
    }
  }, [tournaments]);

  const seededSeasons = useRef(false);
  useEffect(() => {
    if (!seededSeasons.current && sortedSeasons.length > 0) {
      setSelectedSeasons([sortedSeasons[0]]);
      seededSeasons.current = true;
    }
  }, [sortedSeasons]);

  // D-100-05: when the tournament list resolves successfully to empty (no tournaments
  // at all), fall back to the All Time tab rather than sitting inert on an unselectable
  // By Tournament with no options. Gated on isSuccess (not a loading flag or bare length
  // check) so this never fires against a still-empty pre-fetch array and never masks the
  // tournamentsError branch above. One-shot, like the seed effects above.
  const seededEmptyTournamentFallback = useRef(false);
  useEffect(() => {
    if (!seededEmptyTournamentFallback.current && tournamentsSuccess && tournaments.length === 0) {
      // WR-01: only override the tab the empty list made unusable, never an explicit
      // user choice. Unreachable today — the combined isLoading gate keeps the tab bar
      // out of the DOM until tournaments resolves — but that gate is the only thing
      // holding it. Ref consumed either way; see PlayerTradingCard for the reasoning.
      if (tab === 'by-tournament') {
        setTab('all-time');
      }
      seededEmptyTournamentFallback.current = true;
    }
  }, [tournamentsSuccess, tournaments, tab]);

  const isEmptySelection =
    (tab === 'by-tournament' && selectedTournamentIds.length === 0) ||
    (tab === 'by-season' && selectedSeasons.length === 0);

  const players = [...allPlayers]
    .filter(p => p.active)
    .sort((a, b) => a.jerseyNumber - b.jerseyNumber);

  if (isLoading) {
    return (
      <PageShell title="Squad Cards" maxWidth="max-w-6xl">
        <p className="text-sm text-muted-foreground py-8 text-center">Loading cards...</p>
      </PageShell>
    );
  }

  if (error) {
    return (
      <PageShell title="Squad Cards" maxWidth="max-w-6xl">
        <div className="p-6 text-destructive text-sm">
          Failed to load players. Check your connection and refresh.
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title="Squad Cards" maxWidth="max-w-6xl">
      {/* Sticky filter bar — shared filter for every card in the grid (D-02, D-05) */}
      <div className="sticky top-16 z-10 bg-background border-b py-4 -mx-4 px-4 md:-mx-6 md:px-6 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1">
            {STATS_FILTER_OPTIONS.map(t => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tab === t.id}
                onClick={() => setTab(t.id)}
                className={
                  tab === t.id
                    ? 'px-4 py-2 border-b-2 border-foreground text-foreground text-sm -mb-px'
                    : 'px-4 py-2 text-sm text-muted-foreground hover:text-foreground'
                }
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'by-season' && (
            <div className="w-full md:w-48">
              {seasonsError ? (
                <p className="text-xs text-destructive">Failed to load seasons. Refresh to retry.</p>
              ) : (
                <MultiSelectDropdown
                  fieldLabel="Season"
                  options={sortedSeasons.map(s => ({ value: s, label: s }))}
                  selected={selectedSeasons}
                  onChange={setSelectedSeasons}
                  triggerClassName="w-full"
                  maxHeight={240}
                />
              )}
            </div>
          )}

          {tab === 'by-tournament' && (
            <div className="w-full md:w-64">
              {tournamentsError ? (
                <p className="text-xs text-destructive">Failed to load tournaments. Refresh to retry.</p>
              ) : (
                <MultiSelectDropdown
                  fieldLabel="Tournament"
                  options={tournaments.map(t => ({ value: String(t.id), label: t.name }))}
                  selected={selectedTournamentIds}
                  onChange={setSelectedTournamentIds}
                  triggerClassName="w-full"
                  maxHeight={240}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Card grid (D-02 columns, D-03 full-width cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isEmptySelection ? (
          <div className="col-span-full py-16 text-center">
            <p className="text-sm font-medium text-foreground">No filter selected</p>
            <p className="text-sm text-muted-foreground mt-1">
              Select one or more options in the filter bar to see cards.
            </p>
          </div>
        ) : players.length === 0 ? (
          <div className="col-span-full py-16 text-center">
            <p className="text-sm font-medium text-foreground">No active players</p>
            <p className="text-sm text-muted-foreground mt-1">
              Add players to the roster and activate them to see their cards here.
            </p>
          </div>
        ) : (
          players.map(player => (
            <div key={player.id} className="mx-auto w-full max-w-[357px]">
              <PlayerTradingCard
                playerId={player.id}
                player={player}
                controlledTab={tab}
                controlledSeasons={tab === 'by-season' ? selectedSeasons : []}
                controlledTournamentIds={tab === 'by-tournament' ? selectedTournamentIds : []}
              />
            </div>
          ))
        )}
      </div>
    </PageShell>
  );
}
