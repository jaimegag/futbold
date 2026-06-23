import type { MatchHistoryResponse } from '@/api/playerView';

function resultClass(result: string | null): string {
  if (result === 'W') return 'text-green-600';
  if (result === 'L') return 'text-red-600';
  return 'text-muted-foreground';
}

export function MatchHistoryTab({ data }: { data: MatchHistoryResponse }) {
  if (data.matches.length === 0) {
    return <p className="text-sm text-muted-foreground">No matches recorded yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {data.matches.map((match) => (
        <li key={match.matchId} className="rounded-lg border p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">vs {match.opponent}</span>
            <span className={`text-sm font-semibold ${resultClass(match.result)}`}>
              {match.result ?? '—'}{' '}
              {match.goalsFor != null && match.goalsAgainst != null
                ? match.penaltyFor != null && match.penaltyAgainst != null
                  ? `${match.goalsFor} (${match.penaltyFor})–${match.goalsAgainst} (${match.penaltyAgainst})`
                  : `${match.goalsFor}–${match.goalsAgainst}`
                : ''}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {new Date(match.matchDate).toLocaleDateString()}
          </p>
          <p className="text-xs">
            {match.playerGoals} Goals · {match.playerAssists} Assists · {match.playerMinutes} Minutes
          </p>
          {match.positionMinutes.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {match.positionMinutes.map((pm) => (
                <span
                  key={pm.position}
                  className="inline-flex items-center gap-1 rounded-md border border-input bg-muted px-2 py-0.5 text-xs"
                >
                  <span className="font-medium">{pm.position}</span>
                  <span className="tabular-nums text-muted-foreground">{pm.minutes}'</span>
                </span>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
