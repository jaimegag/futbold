import type { PlayerPositionBreakdown } from '@/types/stats';

interface PositionBreakdownTableProps {
  data: PlayerPositionBreakdown[];
}

export function PositionBreakdownTable({ data }: PositionBreakdownTableProps) {
  if (data.length === 0) return null;

  // Derive all positions present, ordered by total minutes desc
  const positionTotals: Record<string, number> = {};
  for (const player of data) {
    for (const pm of player.positionMinutes) {
      positionTotals[pm.position] = (positionTotals[pm.position] ?? 0) + pm.minutes;
    }
  }
  const positions = Object.entries(positionTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([pos]) => pos);

  return (
    <div className="mt-8">
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
        Position Breakdown
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b text-muted-foreground text-xs">
              <th className="py-2 pr-3 text-left font-medium">Player</th>
              {positions.map(pos => (
                <th key={pos} className="py-2 pr-3 text-right font-medium">{pos}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {data.map(player => {
              // Per-player total minutes
              const totalMins = player.positionMinutes.reduce((s, pm) => s + pm.minutes, 0);
              // Map position → pct for this player
              const pctByPos: Record<string, number> = {};
              for (const pm of player.positionMinutes) {
                pctByPos[pm.position] = totalMins > 0 ? (pm.minutes / totalMins) * 100 : 0;
              }
              // Max pct in this player's row (for gradient scaling)
              const maxPct = Math.max(0, ...Object.values(pctByPos));

              return (
                <tr key={player.playerId} className="border-b last:border-0">
                  <td className="py-2 pr-3 font-medium">{player.playerName}</td>
                  {positions.map(pos => {
                    const pct = pctByPos[pos] ?? 0;
                    // Scale opacity 10–70 relative to this player's max position
                    const opacity = pct === 0 ? 0 : Math.round(10 + (pct / maxPct) * 60);
                    const bgStyle = pct > 0
                      ? { backgroundColor: `rgba(239, 68, 68, ${opacity / 100})` }  // red-500
                      : {};
                    return (
                      <td
                        key={pos}
                        className="py-2 pr-3 text-right tabular-nums"
                        style={bgStyle}
                      >
                        {pct > 0 ? `${pct.toFixed(0)}%` : '0%'}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
