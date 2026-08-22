import { useParams, Link } from 'react-router-dom';
import { LeagueStandingsTable } from './LeagueStandingsTable';
import { CupBracketSection } from './CupBracketSection';
import { MatchTable } from '@/features/match/MatchTable';
import { useQuery } from '@tanstack/react-query';
import { tournamentsApi } from '@/api/tournaments';
import { matchesApi } from '@/api/matches';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { useCanWrite } from '@/hooks/useCanWrite';
import { queryKeys } from '@/lib/queryKeys';
import { PageShell, PAGE_TITLE_CLASS } from '@/components/layout/PageShell';

export function TournamentDetailPage() {
  const canWrite = useCanWrite();
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);

  const { data: tournament, isLoading: tournamentLoading, error: tournamentError } = useQuery({
    queryKey: queryKeys.tournaments.detail(tournamentId),
    queryFn: () => tournamentsApi.getById(tournamentId),
    enabled: !isNaN(tournamentId),
  });

  const { data: allMatches, isLoading: matchesLoading } = useQuery({
    queryKey: queryKeys.matches.all,
    queryFn: matchesApi.getAll,
  });

  // MatchTable owns sorting internally (date-desc default, nulls-last, D-09) — no manual sort here.
  const tournamentMatches = (allMatches ?? []).filter(m => m.tournamentId === tournamentId);

  const isLoading = tournamentLoading || matchesLoading;

  if (isLoading) {
    return (
      <PageShell maxWidth="max-w-5xl">
        <div className="text-muted-foreground">Loading tournament...</div>
      </PageShell>
    );
  }

  if (tournamentError || !tournament) {
    return (
      <PageShell maxWidth="max-w-5xl">
        <Link to="/tournaments" className="text-sm text-muted-foreground hover:underline">
          &larr; Tournaments
        </Link>
        <p className="mt-4 text-destructive">Tournament not found or failed to load.</p>
      </PageShell>
    );
  }

  return (
    <PageShell maxWidth="max-w-5xl">
      <div className="space-y-6">
        <Link to="/tournaments" className="text-sm text-muted-foreground hover:underline">
          &larr; Tournaments
        </Link>

        {/* Tournament info */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className={PAGE_TITLE_CLASS}>{tournament.name}</h1>
            <Badge variant={tournament.format === 'LEAGUE' ? 'default' : 'secondary'}>
              {tournament.format}
            </Badge>
          </div>

          <dl className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm max-w-md">
            {tournament.season && (
              <>
                <dt className="text-muted-foreground font-medium">Season</dt>
                <dd>{tournament.season}</dd>
              </>
            )}
            {tournament.startDate && (
              <>
                <dt className="text-muted-foreground font-medium">Start Date</dt>
                <dd>{format(parseISO(tournament.startDate), 'MMM d, yyyy')}</dd>
              </>
            )}
            {tournament.endDate && (
              <>
                <dt className="text-muted-foreground font-medium">End Date</dt>
                <dd>{format(parseISO(tournament.endDate), 'MMM d, yyyy')}</dd>
              </>
            )}
          </dl>
        </div>

        {/* League Standings — only for LEAGUE format */}
        {tournament.format === 'LEAGUE' && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">League Standings</h2>
            <LeagueStandingsTable tournamentId={tournamentId} canWrite={canWrite} />
          </div>
        )}

        {/* Matches section */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Matches</h2>

          {tournamentMatches.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No matches in this tournament yet.
            </p>
          ) : (
            <MatchTable
              matches={tournamentMatches}
              canWrite={canWrite}
              onDelete={() => {}}
              hideTournamentColumn
              hideActions
            />
          )}
        </div>

        {/* Cup Bracket — only for CUP format */}
        {tournament.format === 'CUP' && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Cup Bracket</h2>
            <p className="text-sm text-muted-foreground">
              Your matches with a round label appear here. Add other teams' bracket results below.
            </p>
            <CupBracketSection tournamentId={tournamentId} canWrite={canWrite} />
          </div>
        )}
      </div>
    </PageShell>
  );
}
