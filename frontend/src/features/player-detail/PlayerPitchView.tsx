import { PositionPitchCard } from '@/features/stats/PositionBreakdownTable';
import { filteredStateMessage, type FilteredStatsState } from './usePlayerStatsFilter';

// 109 D-06/D-07/D-09: one player's position minutes on the same /stats pitch card, capped at
// the trading card's 357px footprint so switching Card <-> Pitch never moves the layout
// sideways. The pitch itself is the /stats PositionPitchCard (D-09), reused unchanged.
// Task 2 adds the %/% + min switch (D-08), the no-minutes message (D-10) and the
// keep-previous dimming (D-12) on top of this tracer version.
export function PlayerPitchView({ state }: { state: FilteredStatsState }) {
  if (state.kind !== 'ready') {
    return (
      <div className="w-full max-w-[357px] mx-auto py-8 text-center" role="status">
        <p className="text-sm text-muted-foreground">{filteredStateMessage(state)}</p>
      </div>
    );
  }

  const { stats } = state;
  return (
    <div className="w-full max-w-[357px] mx-auto">
      <PositionPitchCard
        player={{
          playerId: stats.player.id,
          playerName: stats.player.name,
          positionMinutes: stats.positionBreakdown,
        }}
        valueMode="pct"
        showName={false}
      />
    </div>
  );
}
