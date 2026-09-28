import { useState } from 'react';
import { PositionPitchCard, ValueModeToggle, type ValueMode } from '@/features/stats/PositionBreakdownTable';
import { filteredStateMessage, type FilteredStatsState } from './usePlayerStatsFilter';

const NO_POSITION_MINUTES_MESSAGE = 'No position minutes for this selection.';

// 109 D-06/D-07/D-10/D-11/D-12: one player's position minutes on the same /stats pitch card,
// capped at the trading card's 357px footprint so switching Card <-> Pitch never moves the
// layout sideways. PositionPitchCard sizes its bubbles relative to the pitch's own width at
// every viewport (110 VIEW-17 and VIEW-18), so they keep their phone proportions. Zero minutes
// shows a muted message in place of the pitch (D-10) rather than a dot-less pitch outline;
// "nothing selected" is a distinct prompt from the caller (D-11); a filter change keeps the
// previous pitch on screen, dimmed, until the new data arrives (D-12).
export function PlayerPitchView({ state }: { state: FilteredStatsState }) {
  const [valueMode, setValueMode] = useState<ValueMode>('pct');

  if (state.kind !== 'ready') {
    return (
      <div className="w-full max-w-[357px] mx-auto py-8 text-center" role="status">
        <p className="text-sm text-muted-foreground">{filteredStateMessage(state)}</p>
      </div>
    );
  }

  const { stats, refreshing } = state;
  const totalMinutes = stats.positionBreakdown.reduce((s, pm) => s + pm.minutes, 0);

  // D-10: a valid filter with zero position minutes is distinct from "nothing selected"
  // (D-11, handled above via the caller's empty-selection state) — it gets the same muted
  // message, never a dot-less pitch outline.
  if (totalMinutes === 0) {
    return (
      <div className="w-full max-w-[357px] mx-auto py-8 text-center" role="status">
        <p className="text-sm text-muted-foreground">{NO_POSITION_MINUTES_MESSAGE}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[357px] mx-auto">
      <div className="flex justify-end mb-2">
        <ValueModeToggle valueMode={valueMode} onChange={setValueMode} />
      </div>
      {/* D-12: dim the pitch card during a background refetch instead of flashing a
          spinner — the switch itself stays undimmed so it is usable mid-refresh. */}
      <div className={refreshing ? 'transition-opacity opacity-50' : 'transition-opacity'}>
        <PositionPitchCard
          player={{
            playerId: stats.player.id,
            playerName: stats.player.name,
            positionMinutes: stats.positionBreakdown,
          }}
          valueMode={valueMode}
          showName={false}
        />
      </div>
    </div>
  );
}
