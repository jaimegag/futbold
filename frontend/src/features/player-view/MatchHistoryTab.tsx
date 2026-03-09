import type { MatchHistoryResponse, MatchEventEntry } from '@/api/playerView';

function resultClass(result: string | null): string {
  if (result === 'W') return 'text-green-600';
  if (result === 'L') return 'text-red-600';
  return 'text-muted-foreground';
}

function formatEventType(ev: MatchEventEntry): string {
  const labels: Record<string, string> = {
    GOAL: 'Goal',
    ASSIST: 'Assist',
    YELLOW_CARD: 'Yellow card',
    RED_CARD: 'Red card',
    SUBSTITUTION_IN: 'Sub in',
    SUBSTITUTION_OUT: 'Sub off',
  };
  const label = labels[ev.eventType] ?? ev.eventType.replace(/_/g, ' ');
  return ev.minute != null ? `${ev.minute}' ${label}` : label;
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
                ? `${match.goalsFor}–${match.goalsAgainst}`
                : ''}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {new Date(match.matchDate).toLocaleDateString()}
          </p>
          <p className="text-xs">
            {match.playerGoals}G · {match.playerAssists}A · {match.playerMinutes}min
          </p>
          {match.events.length > 0 && (
            <ul className="flex flex-wrap gap-1 mt-1">
              {match.events.map((ev, i) => (
                <li key={i} className="text-xs bg-muted rounded px-2 py-0.5">
                  {formatEventType(ev)}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}
