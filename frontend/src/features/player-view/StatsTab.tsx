import type { StatsResponse } from '@/api/playerView';
import { PositionBadge } from '@/features/roster/PositionBadge';
import { PositionBars } from './PositionBars';

export function StatsTab({ data }: { data: StatsResponse }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Games', value: data.appearances },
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
      <div>
        <h3 className="text-sm font-medium mb-3">Preferred Positions</h3>
        <div className="flex gap-1 flex-wrap">
          {data.player.positions.map(pos => (
            <PositionBadge key={pos} position={pos} />
          ))}
        </div>
      </div>
      <PositionBars positionBreakdown={data.positionBreakdown} />
    </div>
  );
}
