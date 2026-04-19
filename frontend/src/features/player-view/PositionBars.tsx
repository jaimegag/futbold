interface PositionBarsProps {
  positionBreakdown: { position: string; minutes: number }[];
}

export function PositionBars({ positionBreakdown }: PositionBarsProps) {
  if (positionBreakdown.length === 0) {
    return <p className="text-sm text-muted-foreground">No position data recorded.</p>;
  }

  const sorted = [...positionBreakdown].sort((a, b) => b.minutes - a.minutes);
  const totalMinutes = sorted.reduce((s, p) => s + p.minutes, 0);
  const maxMinutes = sorted[0].minutes;

  return (
    <div>
      <h3 className="text-sm font-medium mb-3">Position Breakdown</h3>
      <div className="space-y-2">
        {sorted.map(({ position, minutes }) => {
          const pct = totalMinutes > 0 ? Math.round((minutes / totalMinutes) * 100) : 0;
          const opacity = maxMinutes > 0 ? 0.10 + (minutes / maxMinutes) * 0.80 : 0.10;
          return (
            <div key={position} className="flex items-center gap-2">
              <span className="text-sm font-medium w-12 shrink-0">{position}</span>
              <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                <div
                  data-testid={`bar-fill-${position}`}
                  className="h-full rounded-full"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: `rgba(239, 68, 68, ${opacity})`,
                  }}
                />
              </div>
              <span className="text-sm font-medium tabular-nums w-10 text-right">{pct}%</span>
              <span className="text-xs text-muted-foreground w-16 text-right">({minutes} min)</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
