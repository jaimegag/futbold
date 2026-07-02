import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { playersApi } from '@/api/players';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import { PlayerTradingCard } from '@/features/player-detail/PlayerTradingCard';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';
import { queryKeys } from '@/lib/queryKeys';

type Tab = 'all-time' | 'by-season' | 'by-tournament';

const tabs: { id: Tab; label: string }[] = [
  { id: 'all-time', label: 'All Time' },
  { id: 'by-season', label: 'By Season' },
  { id: 'by-tournament', label: 'By Tournament' },
];

export function CardsPage() {
  const [tab, setTab] = useState<Tab>('all-time');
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

  const { data: tournaments = [], isLoading: tournamentsLoading, isError: tournamentsError } = useQuery({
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
      setSelectedTournamentIds([String(tournaments[0].id)]);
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

  const isEmptySelection =
    (tab === 'by-tournament' && selectedTournamentIds.length === 0) ||
    (tab === 'by-season' && selectedSeasons.length === 0);

  const players = [...allPlayers]
    .filter(p => p.active)
    .sort((a, b) => a.jerseyNumber - b.jerseyNumber);

  if (isLoading) {
    return (
      <div className="px-4 py-6 md:p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Squad Cards</h1>
        <p className="text-sm text-muted-foreground py-8 text-center">Loading cards...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-6 md:p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Squad Cards</h1>
        <div className="p-6 text-destructive text-sm">
          Failed to load players. Check your connection and refresh.
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 md:p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Squad Cards</h1>

      {/* Sticky filter bar — shared filter for every card in the grid (D-02, D-05) */}
      <div className="sticky top-16 z-10 bg-background border-b py-4 -mx-4 px-4 md:-mx-6 md:px-6 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1">
            {tabs.map(t => (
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
    </div>
  );
}
