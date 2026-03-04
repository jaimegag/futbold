import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { tournamentsApi } from '@/api/tournaments';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';

export function TournamentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);

  const { data: tournament, isLoading, error } = useQuery({
    queryKey: ['tournament', tournamentId],
    queryFn: () => tournamentsApi.getById(tournamentId),
    enabled: !isNaN(tournamentId),
  });

  if (isLoading) {
    return <div className="p-6 text-muted-foreground">Loading tournament...</div>;
  }

  if (error || !tournament) {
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
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <Link to="/tournaments" className="text-sm text-muted-foreground hover:underline">
        &larr; Tournaments
      </Link>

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

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Matches</h2>
        <p className="text-sm text-muted-foreground">
          No matches yet. Add a match from the Matches tab.
        </p>
      </div>
    </div>
  );
}
