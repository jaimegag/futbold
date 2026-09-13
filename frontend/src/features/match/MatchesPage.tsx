import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';
import { PageShell } from '@/components/layout/PageShell';
import { MatchTable } from './MatchTable';
import { MatchForm } from './MatchForm';
import { useDeleteMatch } from './useMatchMutations';
import { matchesApi } from '@/api/matches';
import { tournamentsApi } from '@/api/tournaments';
import { useCanWrite } from '@/hooks/useCanWrite';
import { queryKeys } from '@/lib/queryKeys';
import type { Match } from '@/types/match';
import {
  SEASON_PARAM,
  TOURNAMENT_PARAM,
  ALL_SEASONS_VALUE,
  buildTournamentSeasonMap,
  buildSeasonOptions,
  resolveSeasonSelection,
  tournamentOptionsForSeasons,
  pruneTournamentSelection,
  filterMatches,
} from './matchesFilter';

export function MatchesPage() {
  const canWrite = useCanWrite();
  const [formOpen, setFormOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const { data: matches = [], isLoading, error } = useQuery({
    queryKey: queryKeys.matches.all,
    queryFn: matchesApi.getAll,
  });

  // D-06: second query for the client-side season join. Its failure must NOT reach the
  // matches-query error branch below (UI-SPEC §4) — it only disables the filter row.
  const {
    data: tournaments = [],
    isLoading: tournamentsLoading,
    isError: tournamentsError,
  } = useQuery({
    queryKey: queryKeys.tournaments.all,
    queryFn: tournamentsApi.getAll,
  });

  const deleteMatch = useDeleteMatch();

  const handleDelete = (match: Match) => {
    if (confirm(`Permanently delete match vs "${match.opponent}"? This cannot be undone.`)) {
      deleteMatch.mutate(match.id);
    }
  };

  const handleCloseForm = () => {
    setFormOpen(false);
  };

  // Both queries must settle before anything renders. Gating on `isLoading` alone lets a
  // late-resolving tournaments query (the D-06 season join) render one frame with an empty
  // season map, which widens the selection to every match — the flat list UX-15 exists to
  // remove. UI-SPEC E1/loading.
  if (isLoading || tournamentsLoading) {
    return (
      <PageShell maxWidth="max-w-6xl">
        <div className="text-muted-foreground">Loading matches...</div>
      </PageShell>
    );
  }

  if (error) {
    return (
      <PageShell maxWidth="max-w-6xl">
        <div className="text-destructive">
          Failed to load matches. Is the backend running?
        </div>
      </PageShell>
    );
  }

  // D-10: no useState mirror of the selection — everything below is derived from the URL
  // and the loaded data on every render, so arriving on bare /matches never rewrites the URL.
  const seasonById = buildTournamentSeasonMap(tournaments);
  const { sortedRealSeasons, options: seasonOptions } = buildSeasonOptions(matches, seasonById);
  const rawSeasonParams = searchParams.getAll(SEASON_PARAM);
  const selectedSeasons = resolveSeasonSelection({
    rawSeasonParams,
    sortedRealSeasons,
    matches,
    seasonById,
  });
  const tournamentOptions = tournamentOptionsForSeasons({
    matches,
    seasonById,
    selectedSeasons,
  });
  const allowedTournamentIds = new Set(tournamentOptions.map(o => o.value));
  const rawTournamentParams = searchParams.getAll(TOURNAMENT_PARAM);
  const selectedTournamentIds = pruneTournamentSelection(rawTournamentParams, allowedTournamentIds);
  const filteredMatches = filterMatches({
    matches,
    seasonById,
    selectedSeasons,
    selectedTournamentIds,
  });

  // Gated on real seasons, not raw option count: a lone "— No season" option (every
  // tournament carries a null season) offers nothing meaningful to choose between — D-09/
  // E1-empty says the row must not render at all in that case, not render with one inert entry.
  const filtersAvailable = !tournamentsError && !tournamentsLoading && sortedRealSeasons.length > 0;

  // D-17: MatchesPage renders its OWN empty state when an active filter selects zero matches.
  // MatchTable's hardcoded "No matches yet. Create one to get started." is correct only when
  // there is genuinely nothing to scope by (filtersAvailable false, or no filter is active) —
  // it becomes actively wrong once a filter is the reason the table is blank, so this branch
  // only fires when at least one axis is actively selected AND that selection yields zero rows.
  const isFilteredEmpty =
    filtersAvailable &&
    (selectedSeasons.length > 0 || selectedTournamentIds.length > 0) &&
    filteredMatches.length === 0;

  const handleSeasonChange = (nextSelection: string[]) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete(SEASON_PARAM);
    if (nextSelection.length === 0) {
      // D-02/D-13: Clear means the explicit everything state, distinguishable from bare /matches.
      nextParams.append(SEASON_PARAM, ALL_SEASONS_VALUE);
    } else {
      for (const value of nextSelection) {
        nextParams.append(SEASON_PARAM, value);
      }
    }

    // E3/partial: prune any tournament selection the new season no longer offers, in the same
    // write — a now-impossible id leaves the URL at the same instant it leaves the control.
    // Derived-plus-single-write, no reconciliation effect needed.
    const nextTournamentOptions = tournamentOptionsForSeasons({
      matches,
      seasonById,
      selectedSeasons: nextSelection,
    });
    const nextAllowedTournamentIds = new Set(nextTournamentOptions.map(o => o.value));
    const prunedTournamentIds = pruneTournamentSelection(selectedTournamentIds, nextAllowedTournamentIds);
    nextParams.delete(TOURNAMENT_PARAM);
    for (const id of prunedTournamentIds) {
      nextParams.append(TOURNAMENT_PARAM, id);
    }

    setSearchParams(nextParams, { replace: true });
  };

  const handleTournamentChange = (nextSelection: string[]) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete(TOURNAMENT_PARAM);
    for (const id of nextSelection) {
      nextParams.append(TOURNAMENT_PARAM, id);
    }
    setSearchParams(nextParams, { replace: true });
  };

  return (
    <PageShell
      title="Matches"
      subtitle={`${filteredMatches.length} match${filteredMatches.length !== 1 ? 'es' : ''}`}
      maxWidth="max-w-6xl"
      actions={
        canWrite && (
          <Button onClick={() => setFormOpen(true)}>
            Add match
          </Button>
        )
      }
    >
      {filtersAvailable && (
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end md:gap-4">
          <div className="w-full md:w-48">
            <Label id="matches-season-label" htmlFor="matches-season-filter" className="text-xs mb-1 block">
              Season
            </Label>
            <MultiSelectDropdown
              id="matches-season-filter"
              labelledBy="matches-season-label"
              options={seasonOptions}
              selected={selectedSeasons}
              onChange={handleSeasonChange}
              placeholder="All seasons"
              triggerClassName="w-full"
            />
          </div>
          <div className="w-full md:w-64">
            <Label id="matches-tournament-label" htmlFor="matches-tournament-filter" className="text-xs mb-1 block">
              Tournament
            </Label>
            <MultiSelectDropdown
              id="matches-tournament-filter"
              labelledBy="matches-tournament-label"
              options={tournamentOptions}
              selected={selectedTournamentIds}
              onChange={handleTournamentChange}
              placeholder="All tournaments"
              triggerClassName="w-full"
            />
          </div>
        </div>
      )}

      {isFilteredEmpty ? (
        <div className="py-8 text-center">
          <p className="text-sm font-medium text-foreground">No matches match these filters</p>
          <p className="text-sm text-muted-foreground mt-1">
            Matches exist — try a different Season or Tournament, or clear a filter above to widen the view.
          </p>
        </div>
      ) : (
        <MatchTable
          matches={filteredMatches}
          canWrite={canWrite}
          onDelete={handleDelete}
        />
      )}

      <MatchForm
        open={formOpen}
        onClose={handleCloseForm}
      />
    </PageShell>
  );
}
