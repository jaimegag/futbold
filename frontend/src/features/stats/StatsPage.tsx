import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { SortingState } from '@tanstack/react-table';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import { queryKeys } from '@/lib/queryKeys';
import { PageShell } from '@/components/layout/PageShell';
import { AggregateStatsTable } from './AggregateStatsTable';
import { PlayerMatchBreakdownDialog } from './PlayerMatchBreakdownDialog';
import { PositionBreakdownTable } from './PositionBreakdownTable';
import { TopPerformersTable } from './TopPerformersTable';
import { DEFAULT_SORTING } from './statsSorting';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';
import { STATS_FILTER_OPTIONS, useStatsFilterDefaults } from '@/lib/statsFilterOptions';

export function StatsPage() {
  const [breakdownPlayer, setBreakdownPlayer] = useState<{ id: number; name: string } | null>(
    null
  );
  // The sort lives here, not in the table, so it survives "No filter selected" (STAT-28, D-01).
  // It is kept only for the life of this page: nothing writes it to the URL or to storage.
  const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);

  const { data: seasons = [] } = useQuery({
    queryKey: queryKeys.stats.seasons(),
    queryFn: statsApi.getSeasons,
  });

  const { data: tournaments = [], isSuccess: tournamentsSuccess } = useQuery({
    queryKey: queryKeys.tournaments.all,
    queryFn: tournamentsApi.getAll,
  });

  // No resetKey — StatsPage never resets (D-07): raw selection state stays the source
  // of truth after seeding, so a user's Clear survives a refetch that delivers a new
  // array reference. No loading gate here either, so an early By Season click (before
  // the tournament list resolves) is possible — the hook's By-Tournament-only fallback
  // guard (D-03) protects that click, and no extra code is needed.
  const {
    tab,
    setTab,
    selectedSeasons,
    setSelectedSeasons,
    selectedTournamentIds,
    setSelectedTournamentIds,
    sortedSeasons,
  } = useStatsFilterDefaults({ tournaments, seasons, tournamentsSuccess });

  const isEmptySelection =
    (tab === 'by-tournament' && selectedTournamentIds.length === 0) ||
    (tab === 'by-season' && selectedSeasons.length === 0);

  // WR-01 (Phase 141): keep the previous rows on screen while a new tab or filter loads, so the
  // table stays visible (dimmed, aria-busy) instead of being replaced by the loading line. Since
  // STAT-28 the chosen sort lives in this component and survives an unmount either way.
  const {
    data: aggregateStats = [],
    isLoading,
    isError: aggregateError,
    isPlaceholderData: aggregateRefreshing,
  } = useQuery({
    queryKey: queryKeys.stats.aggregate(tab, selectedTournamentIds, selectedSeasons),
    placeholderData: keepPreviousData,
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

  const { data: positionBreakdown = [], isPlaceholderData: breakdownRefreshing } = useQuery({
    queryKey: queryKeys.stats.positionBreakdown(tab, selectedTournamentIds, selectedSeasons),
    placeholderData: keepPreviousData,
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

  return (
    <PageShell title="Stats" maxWidth="max-w-4xl">
      {/* Tab filter */}
      <div className="flex gap-1 border-b mb-4">
        {STATS_FILTER_OPTIONS.map(t => (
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
        // While a new tab or filter loads, the previous rows stay mounted (WR-01) but are dimmed,
        // the same refreshing cue PlayerDetailPage uses, so they never read as the new selection.
        <div
          data-testid="stats-results"
          aria-busy={aggregateRefreshing || breakdownRefreshing}
          className={aggregateRefreshing || breakdownRefreshing ? 'transition-opacity opacity-50' : 'transition-opacity'}
        >
          <AggregateStatsTable
            data={aggregateStats}
            sorting={sorting}
            onSortingChange={setSorting}
            onRowClick={(id, name) => setBreakdownPlayer({ id, name })}
            showMinPerGame={tab === 'by-tournament'}
            showPctMinutes={tab === 'by-tournament'}
          />
          <TopPerformersTable data={aggregateStats} />
          <PositionBreakdownTable data={positionBreakdown} />
        </div>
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
