import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { playersApi } from '@/api/players';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import { PlayerTradingCard } from '@/features/player-detail/PlayerTradingCard';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type Tab = 'all-time' | 'by-season' | 'by-tournament';

const tabs: { id: Tab; label: string }[] = [
  { id: 'all-time', label: 'All Time' },
  { id: 'by-season', label: 'By Season' },
  { id: 'by-tournament', label: 'By Tournament' },
];

export function CardsPage() {
  const [tab, setTab] = useState<Tab>('all-time');
  const [selectedSeason, setSelectedSeason] = useState<string | null>(null);
  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);

  const { data: allPlayers = [], isLoading: playersLoading, error } = useQuery({
    queryKey: ['players'],
    queryFn: playersApi.getAll,
  });

  const { data: seasons = [], isLoading: seasonsLoading, isError: seasonsError } = useQuery({
    queryKey: ['stats-seasons'],
    queryFn: statsApi.getSeasons,
  });

  const { data: tournaments = [], isLoading: tournamentsLoading, isError: tournamentsError } = useQuery({
    queryKey: ['tournaments'],
    queryFn: tournamentsApi.getAll,
  });

  // Combined loading: hold skeleton until all three queries resolve so the
  // filter bar never renders with empty season/tournament dropdowns.
  const isLoading = playersLoading || seasonsLoading || tournamentsLoading;

  const sortedSeasons = [...seasons].sort((a, b) => b.localeCompare(a));
  const effectiveSeason = selectedSeason ?? (sortedSeasons[0] ?? null);
  const effectiveTournamentId = selectedTournamentId ?? (tournaments[0]?.id ?? null);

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
                <p className="text-xs text-destructive">Failed to load seasons.</p>
              ) : (
                <Select
                  value={effectiveSeason ?? ''}
                  onValueChange={v => setSelectedSeason(v || null)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select season" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortedSeasons.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}

          {tab === 'by-tournament' && (
            <div className="w-full md:w-64">
              {tournamentsError ? (
                <p className="text-xs text-destructive">Failed to load tournaments.</p>
              ) : (
                <Select
                  value={effectiveTournamentId != null ? String(effectiveTournamentId) : ''}
                  onValueChange={v => setSelectedTournamentId(v ? Number(v) : null)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select tournament" />
                  </SelectTrigger>
                  <SelectContent>
                    {tournaments.map(t => (
                      <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Card grid (D-02 columns, D-03 full-width cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {players.length === 0 ? (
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
                controlledSeason={tab === 'by-season' ? effectiveSeason : null}
                controlledTournamentId={tab === 'by-tournament' ? effectiveTournamentId : null}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
