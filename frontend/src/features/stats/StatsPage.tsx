import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import { AggregateStatsTable } from './AggregateStatsTable';
import { PlayerMatchBreakdownDialog } from './PlayerMatchBreakdownDialog';
import { PositionBreakdownTable } from './PositionBreakdownTable';
import { TopPerformersTable } from './TopPerformersTable';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type Tab = 'all-time' | 'by-season' | 'by-tournament';

export function StatsPage() {
  const [tab, setTab] = useState<Tab>('by-tournament');
  const [selectedSeason, setSelectedSeason] = useState<string | null>(null);
  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);
  const [breakdownPlayer, setBreakdownPlayer] = useState<{ id: number; name: string } | null>(
    null
  );

  const { data: seasons = [] } = useQuery({
    queryKey: ['stats-seasons'],
    queryFn: statsApi.getSeasons,
  });

  const { data: tournaments = [] } = useQuery({
    queryKey: ['tournaments'],
    queryFn: tournamentsApi.getAll,
  });

  const sortedSeasons = [...seasons].sort((a, b) => b.localeCompare(a));
  const effectiveSeason = selectedSeason ?? (sortedSeasons[0] ?? null);
  const effectiveTournamentId = selectedTournamentId ?? (tournaments[0]?.id ?? null);

  const { data: aggregateStats = [], isLoading } = useQuery({
    queryKey: ['aggregate-stats', tab, effectiveSeason, effectiveTournamentId],
    queryFn: () =>
      statsApi.getAggregateStats(
        tab === 'by-tournament'
          ? { tournamentId: effectiveTournamentId ?? undefined }
          : tab === 'by-season'
          ? { season: effectiveSeason ?? undefined }
          : undefined
      ),
  });

  const { data: positionBreakdown = [] } = useQuery({
    queryKey: ['position-breakdown', tab, effectiveSeason, effectiveTournamentId],
    queryFn: () =>
      statsApi.getPositionBreakdown(
        tab === 'by-tournament'
          ? { tournamentId: effectiveTournamentId ?? undefined }
          : tab === 'by-season'
          ? { season: effectiveSeason ?? undefined }
          : undefined
      ),
  });

  const tabs: { id: Tab; label: string }[] = [
    { id: 'by-tournament', label: 'By Tournament' },
    { id: 'by-season', label: 'By Season' },
    { id: 'all-time', label: 'All Time' },
  ];

  return (
    <div className="px-4 py-6 md:p-6 max-w-4xl mx-auto">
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
        <div className="mb-4 w-full md:w-48">
          <Select
            value={effectiveSeason ?? ''}
            onValueChange={v => setSelectedSeason(v || null)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select season" />
            </SelectTrigger>
            <SelectContent>
              {sortedSeasons.map(s => (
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
        <div className="mb-4 w-full md:w-64">
          <Select
            value={effectiveTournamentId != null ? String(effectiveTournamentId) : ''}
            onValueChange={v => setSelectedTournamentId(v ? Number(v) : null)}
          >
            <SelectTrigger className="w-full">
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
            showMinPerGame={tab === 'by-tournament'}
            showPctMinutes={tab === 'by-tournament'}
          />
          <TopPerformersTable data={aggregateStats} />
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
