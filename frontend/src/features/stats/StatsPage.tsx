import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import { queryKeys } from '@/lib/queryKeys';
import { PageShell } from '@/components/layout/PageShell';
import { AggregateStatsTable } from './AggregateStatsTable';
import { PlayerMatchBreakdownDialog } from './PlayerMatchBreakdownDialog';
import { PositionBreakdownTable } from './PositionBreakdownTable';
import { TopPerformersTable } from './TopPerformersTable';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';
import type { Tournament } from '@/types/tournament';

type Tab = 'all-time' | 'by-season' | 'by-tournament';

// Seeds the "By Tournament" selection (D-06): the manager-flagged active tournament if one
// exists, else the first tournament in the list (today's pre-phase fallback), else empty.
// Pure — no hooks, no side effects — so the seeding rule is unit-testable directly.
// Intentional named export of a pure helper alongside the page component (92-03 Task 1) —
// fast-refresh is unaffected in practice since this export never changes independently of
// the component that uses it.
// eslint-disable-next-line react-refresh/only-export-components
export function defaultTournamentSelection(tournaments: Tournament[]): string[] {
  if (tournaments.length === 0) return [];
  const active = tournaments.find(t => t.isActive);
  const chosen = active ?? tournaments[0];
  return [String(chosen.id)];
}

export function StatsPage() {
  const [tab, setTab] = useState<Tab>('by-tournament');
  const [selectedSeasons, setSelectedSeasons] = useState<string[]>([]);
  const [selectedTournamentIds, setSelectedTournamentIds] = useState<string[]>([]);
  const [breakdownPlayer, setBreakdownPlayer] = useState<{ id: number; name: string } | null>(
    null
  );

  const { data: seasons = [] } = useQuery({
    queryKey: queryKeys.stats.seasons(),
    queryFn: statsApi.getSeasons,
  });

  const { data: tournaments = [] } = useQuery({
    queryKey: queryKeys.tournaments.all,
    queryFn: tournamentsApi.getAll,
  });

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

  const isEmptySelection =
    (tab === 'by-tournament' && selectedTournamentIds.length === 0) ||
    (tab === 'by-season' && selectedSeasons.length === 0);

  const { data: aggregateStats = [], isLoading, isError: aggregateError } = useQuery({
    queryKey: queryKeys.stats.aggregate(tab, selectedTournamentIds, selectedSeasons),
    queryFn: () =>
      statsApi.getAggregateStats(
        tab === 'by-tournament'
          ? { tournamentIds: selectedTournamentIds }
          : tab === 'by-season'
          ? { seasons: selectedSeasons }
          : undefined
      ),
    enabled:
      tab === 'all-time' ||
      (tab === 'by-tournament' && selectedTournamentIds.length > 0) ||
      (tab === 'by-season' && selectedSeasons.length > 0),
  });

  const { data: positionBreakdown = [] } = useQuery({
    queryKey: queryKeys.stats.positionBreakdown(tab, selectedTournamentIds, selectedSeasons),
    queryFn: () =>
      statsApi.getPositionBreakdown(
        tab === 'by-tournament'
          ? { tournamentIds: selectedTournamentIds }
          : tab === 'by-season'
          ? { seasons: selectedSeasons }
          : undefined
      ),
    enabled:
      tab === 'all-time' ||
      (tab === 'by-tournament' && selectedTournamentIds.length > 0) ||
      (tab === 'by-season' && selectedSeasons.length > 0),
  });

  const tabs: { id: Tab; label: string }[] = [
    { id: 'by-tournament', label: 'By Tournament' },
    { id: 'by-season', label: 'By Season' },
    { id: 'all-time', label: 'All Time' },
  ];

  return (
    <PageShell title="Stats" maxWidth="max-w-4xl">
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
          <MultiSelectDropdown
            fieldLabel="Season"
            options={sortedSeasons.map(s => ({ value: s, label: s }))}
            selected={selectedSeasons}
            onChange={setSelectedSeasons}
            triggerClassName="w-full"
            maxHeight={240}
          />
        </div>
      )}

      {/* Tournament selector */}
      {tab === 'by-tournament' && (
        <div className="mb-4 w-full md:w-64">
          <MultiSelectDropdown
            fieldLabel="Tournament"
            options={tournaments.map(t => ({ value: String(t.id), label: t.name }))}
            selected={selectedTournamentIds}
            onChange={setSelectedTournamentIds}
            triggerClassName="w-full"
            maxHeight={240}
          />
        </div>
      )}

      {isEmptySelection ? (
        <div className="py-8 text-center">
          <p className="text-sm font-medium text-foreground">No filter selected</p>
          <p className="text-sm text-muted-foreground mt-1">
            Select one or more tournaments (or seasons) above to see stats.
          </p>
        </div>
      ) : aggregateError ? (
        <p className="text-sm text-destructive">Failed to load stats. Check your connection and refresh.</p>
      ) : isLoading ? (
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
        tournamentIds={tab === 'by-tournament' ? selectedTournamentIds : undefined}
        seasons={tab === 'by-season' ? selectedSeasons : undefined}
      />
    </PageShell>
  );
}
