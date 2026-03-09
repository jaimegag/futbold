import type { StatsResponse } from '@/api/playerView';

export function StatsTab({ data }: { data: StatsResponse }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Appearances', value: data.appearances },
          { label: 'Goals', value: data.goals },
          { label: 'Assists', value: data.assists },
          { label: 'Minutes', value: data.minutesPlayed },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-lg border bg-card p-4 text-center">
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      {data.positionBreakdown.length > 0 ? (
        <div>
          <h3 className="text-sm font-medium mb-2">Position Breakdown</h3>
          <ul className="space-y-1">
            {data.positionBreakdown.map(({ position, minutes }) => (
              <li key={position} className="flex justify-between text-sm">
                <span>{position}</span>
                <span className="text-muted-foreground">{minutes} min</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No position data recorded.</p>
      )}
    </div>
  );
}
