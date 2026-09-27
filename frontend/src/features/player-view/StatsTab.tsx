import type { StatsResponse } from '@/api/playerView';
import { PositionBadge } from '@/features/roster/PositionBadge';
import { PositionBars } from './PositionBars';

/**
 * 109 D-11/D-12: `placeholderMessage` is set when the shared page-level filter has no
 * ready stats to show — nothing selected (D-11), the first load, or a failed filtered
 * request (D-12). In that mode the four totals render `—` instead of a value, and the
 * message replaces the Actual Positions bars in place. Only `data.player` is read in
 * this mode — `data.appearances`/`goals`/`assists`/`minutesPlayed`/`positionBreakdown`
 * are ignored, since they belong to the page's unfiltered header query, not the
 * selection this message describes.
 */
export function StatsTab({ data, placeholderMessage }: { data: StatsResponse; placeholderMessage?: string }) {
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
            <p className="text-2xl font-bold">{placeholderMessage ? '—' : value}</p>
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
      {placeholderMessage ? (
        <p className="text-sm text-muted-foreground">{placeholderMessage}</p>
      ) : (
        <PositionBars positionBreakdown={data.positionBreakdown} />
      )}
    </div>
  );
}
