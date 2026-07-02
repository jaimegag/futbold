import { useParams, Link, useNavigate } from 'react-router-dom';
import { LeagueStandingsTable } from './LeagueStandingsTable';
import { CupBracketSection } from './CupBracketSection';
import { useQuery } from '@tanstack/react-query';
import { tournamentsApi } from '@/api/tournaments';
import { matchesApi } from '@/api/matches';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { useCanWrite } from '@/hooks/useCanWrite';
import { queryKeys } from '@/lib/queryKeys';
import type { Match } from '@/types/match';
import { formatMatchScore } from '@/types/match';

function resultClass(match: Match): string {
  if (match.status !== 'COMPLETED') return '';
  if (match.result === 'W') return 'bg-green-50 hover:bg-green-100';
  if (match.result === 'L') return 'bg-red-50 hover:bg-red-100';
  if (match.result === 'D') return 'bg-amber-50 hover:bg-amber-100';
  return '';
}

function resultBadgeClass(result: 'W' | 'D' | 'L' | null): string {
  if (result === 'W') return 'bg-green-100 text-green-800 border-green-300';
  if (result === 'L') return 'bg-red-100 text-red-800 border-red-300';
  if (result === 'D') return 'bg-amber-100 text-amber-800 border-amber-300';
  return '';
}

export function TournamentDetailPage() {
  const canWrite = useCanWrite();
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);
  const navigate = useNavigate();

  const { data: tournament, isLoading: tournamentLoading, error: tournamentError } = useQuery({
    queryKey: queryKeys.tournaments.detail(tournamentId),
    queryFn: () => tournamentsApi.getById(tournamentId),
    enabled: !isNaN(tournamentId),
  });

  const { data: allMatches, isLoading: matchesLoading } = useQuery({
    queryKey: queryKeys.matches.all,
    queryFn: matchesApi.getAll,
  });

  const tournamentMatches = (allMatches ?? [])
    .filter(m => m.tournamentId === tournamentId)
    .sort((a, b) => {
      // most recent first; null dates sort last
      if (a.matchDate === b.matchDate) return 0;
      if (a.matchDate == null) return 1;
      if (b.matchDate == null) return -1;
      return a.matchDate < b.matchDate ? 1 : -1;
    });

  const isLoading = tournamentLoading || matchesLoading;

  if (isLoading) {
    return <div className="p-6 text-muted-foreground">Loading tournament...</div>;
  }

  if (tournamentError || !tournament) {
    return (
      <div className="p-6">
        <Link to="/tournaments" className="text-sm text-muted-foreground hover:underline">
          &larr; Tournaments
        </Link>
        <p className="mt-4 text-destructive">Tournament not found or failed to load.</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 md:p-6 max-w-5xl mx-auto space-y-6">
      <Link to="/tournaments" className="text-sm text-muted-foreground hover:underline">
        &larr; Tournaments
      </Link>

      {/* Tournament info */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">{tournament.name}</h1>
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

      {/* Matches section */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Matches</h2>

        {tournamentMatches.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No matches in this tournament yet. Create matches from the Matches tab.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <div className="rounded-md border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">Date</th>
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">Opponent</th>
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">Score</th>
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">Result</th>
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">H/A</th>
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {tournamentMatches.map(match => (
                  <tr
                    key={match.id}
                    className={cn(resultClass(match), 'cursor-pointer')}
                    onClick={() => navigate(`/matches/${match.id}`)}
                  >
                    <td className="px-4 py-2">
                      {(() => {
                        if (!match.matchDate) return '—';
                        try {
                          return format(parseISO(match.matchDate), 'EEE, MMM d, yyyy');
                        } catch {
                          return match.matchDate;
                        }
                      })()}
                    </td>
                    <td className="px-4 py-2 font-medium">{match.opponent}</td>
                    <td className="px-4 py-2 tabular-nums">
                      {formatMatchScore(match)}
                    </td>
                    <td className="px-4 py-2">
                      {match.result ? (
                        <Badge variant="outline" className={resultBadgeClass(match.result)}>
                          {match.result}
                        </Badge>
                      ) : null}
                    </td>
                    <td className="px-4 py-2">
                      {match.homeAway ? (match.homeAway === 'HOME' ? 'Home' : 'Away') : '—'}
                    </td>
                    <td className="px-4 py-2">
                      <Badge
                        variant={
                          match.status === 'SCHEDULED'
                            ? 'secondary'
                            : match.status === 'COMPLETED'
                            ? 'default'
                            : 'outline'
                        }
                      >
                        {match.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}
      </div>
      {/* League Standings — only for LEAGUE format */}
      {tournament.format === 'LEAGUE' && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">League Standings</h2>
          <LeagueStandingsTable tournamentId={tournamentId} />
        </div>
      )}

      {/* Cup Bracket — only for CUP format */}
      {tournament.format === 'CUP' && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Cup Bracket</h2>
          <p className="text-sm text-muted-foreground">
            Matches with a round label appear here. Add external bracket results below.
          </p>
          <CupBracketSection tournamentId={tournamentId} canWrite={canWrite} />
        </div>
      )}
    </div>
  );
}
