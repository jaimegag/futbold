import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import { AggregateStatsTable } from './AggregateStatsTable';
import { PlayerMatchBreakdownDialog } from './PlayerMatchBreakdownDialog';
import { PositionBreakdownTable } from './PositionBreakdownTable';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type Tab = 'all-time' | 'by-season' | 'by-tournament';

export function StatsPage() {
  const [tab, setTab] = useState<Tab>('all-time');
  const [selectedSeason, setSelectedSeason] = useState<string | null>(null);
  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);
  const [breakdownPlayer, setBreakdownPlayer] = useState<{ id: number; name: string } | null>(
    null
  );

  const { data: aggregateStats = [], isLoading } = useQuery({
    queryKey: ['aggregate-stats', tab, selectedSeason, selectedTournamentId],
    queryFn: () =>
      statsApi.getAggregateStats(
        tab === 'by-tournament'
          ? { tournamentId: selectedTournamentId ?? undefined }
          : tab === 'by-season'
          ? { season: selectedSeason ?? undefined }
          : undefined
      ),
  });

  const { data: seasons = [] } = useQuery({
    queryKey: ['stats-seasons'],
    queryFn: statsApi.getSeasons,
  });

  const { data: tournaments = [] } = useQuery({
    queryKey: ['tournaments'],
    queryFn: tournamentsApi.getAll,
  });

  const { data: positionBreakdown = [] } = useQuery({
    queryKey: ['position-breakdown', tab, selectedSeason, selectedTournamentId],
    queryFn: () =>
      statsApi.getPositionBreakdown(
        tab === 'by-tournament'
          ? { tournamentId: selectedTournamentId ?? undefined }
          : tab === 'by-season'
          ? { season: selectedSeason ?? undefined }
          : undefined
      ),
  });

  const tabs: { id: Tab; label: string }[] = [
    { id: 'all-time', label: 'All Time' },
    { id: 'by-season', label: 'By Season' },
    { id: 'by-tournament', label: 'By Tournament' },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Stats</h1>

      {/* Tab filter */}
      <div className="flex gap-1 border-b mb-4">
        {tabs.map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={
              tab === t.id
                ? 'px-4 py-2 border-b-2 border-foreground font-medium text-sm -mb-px'
                : 'px-4 py-2 text-sm text-muted-foreground hover:text-foreground'
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Season selector */}
      {tab === 'by-season' && (
        <div className="mb-4">
          <Select
            value={selectedSeason ?? ''}
            onValueChange={v => setSelectedSeason(v || null)}
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select season" />
            </SelectTrigger>
            <SelectContent>
              {seasons.map(s => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Tournament selector */}
      {tab === 'by-tournament' && (
        <div className="mb-4">
          <Select
            value={selectedTournamentId != null ? String(selectedTournamentId) : ''}
            onValueChange={v => setSelectedTournamentId(v ? Number(v) : null)}
          >
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select tournament" />
            </SelectTrigger>
            <SelectContent>
              {tournaments.map(t => (
                <SelectItem key={t.id} value={String(t.id)}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading stats...</p>
      ) : (
        <>
          <AggregateStatsTable
            data={aggregateStats}
            onRowClick={(id, name) => setBreakdownPlayer({ id, name })}
            showPctMinutes={tab === 'by-tournament'}
          />
          <PositionBreakdownTable data={positionBreakdown} />
        </>
      )}

      <PlayerMatchBreakdownDialog
        playerId={breakdownPlayer?.id ?? null}
        playerName={breakdownPlayer?.name ?? ''}
        open={!!breakdownPlayer}
        onOpenChange={open => {
          if (!open) setBreakdownPlayer(null);
        }}
      />
    </div>
  );
}
