import { useState } from 'react';
import type { PlayerPositionBreakdown } from '@/types/stats';
import { BRAND_ACCENT_ACTIVE_CLASS } from '@/components/ui/brand-table';

interface PositionBreakdownTableProps {
  data: PlayerPositionBreakdown[];
}

type ViewMode = 'matrix' | 'pitch';
type ValueMode = 'pct' | 'pct-min';

// Section-heading literal — byte-identical to TopPerformersTable.tsx's SECTION_HEADING_CLASS
// (90-02-PLAN.md §"Shared section-heading class"). mb-3 lives on the wrapping header row here,
// not on the heading itself, so both files carry the exact same string.
const SECTION_HEADING_CLASS = 'text-sm font-bold text-muted-foreground uppercase tracking-wide';

const SEG_BUTTON_BASE = 'text-xs px-3 py-1 whitespace-nowrap';
const SEG_BUTTON_INACTIVE = 'text-muted-foreground hover:bg-slate-50';
const SEG_BUTTON_ACTIVE = `${BRAND_ACCENT_ACTIVE_CLASS} font-bold`;

function segButtonClass(active: boolean): string {
  return `${SEG_BUTTON_BASE} ${active ? SEG_BUTTON_ACTIVE : SEG_BUTTON_INACTIVE}`;
}

interface PitchViewProps {
  data: PlayerPositionBreakdown[];
  valueMode: ValueMode;
}

// Stub for Task 1 — Task 2 replaces this with the real pitch diagram. This is the plan's one
// allowed stub, filled in by the next task without an architectural change.
function PitchView(_props: PitchViewProps) {
  return null;
}

export function PositionBreakdownTable({ data }: PositionBreakdownTableProps) {
  const [view, setView] = useState<ViewMode>('matrix');
  const [valueMode, setValueMode] = useState<ValueMode>('pct');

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
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h2 className={SECTION_HEADING_CLASS}>Actual Positions</h2>
        <div className="flex flex-wrap gap-2">
          <div className="inline-flex rounded-md border overflow-hidden bg-white">
            <button
              type="button"
              aria-pressed={view === 'matrix'}
              className={segButtonClass(view === 'matrix')}
              onClick={() => setView('matrix')}
            >
              Matrix
            </button>
            <button
              type="button"
              aria-pressed={view === 'pitch'}
              className={segButtonClass(view === 'pitch')}
              onClick={() => setView('pitch')}
            >
              Pitch
            </button>
          </div>
          <div className="inline-flex rounded-md border overflow-hidden bg-white">
            <button
              type="button"
              aria-pressed={valueMode === 'pct'}
              className={segButtonClass(valueMode === 'pct')}
              onClick={() => setValueMode('pct')}
            >
              %
            </button>
            <button
              type="button"
              aria-pressed={valueMode === 'pct-min'}
              className={segButtonClass(valueMode === 'pct-min')}
              onClick={() => setValueMode('pct-min')}
            >
              % + min
            </button>
          </div>
        </div>
      </div>

      {view === 'matrix' ? (
        <div className="rounded-lg border bg-white overflow-hidden">
          <div className="overflow-x-auto px-3">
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
                  const minsByPos: Record<string, number> = {};
                  for (const pm of player.positionMinutes) {
                    pctByPos[pm.position] = totalMins > 0 ? (pm.minutes / totalMins) * 100 : 0;
                    minsByPos[pm.position] = pm.minutes;
                  }
                  // Max pct in this player's row (for gradient scaling) — PER-ROW, deliberate.
                  // Dividing by a fixed 100 instead is the change the [^stat11] amendment removed.
                  const maxPct = Math.max(0, ...Object.values(pctByPos));

                  return (
                    <tr key={player.playerId} className="border-b last:border-0">
                      <td className="py-2 pr-3 font-medium">{player.playerName}</td>
                      {positions.map(pos => {
                        const pct = pctByPos[pos] ?? 0;
                        const mins = minsByPos[pos] ?? 0;
                        // Scale opacity 10–70 relative to this player's max position
                        const opacity = pct === 0 ? 0 : Math.round(10 + (pct / maxPct) * 60);
                        const bgStyle = pct > 0
                          ? { backgroundColor: `rgba(239, 68, 68, ${opacity / 100})` }  // red-500
                          : {};
                        const title = `${player.playerName} — ${pos}: ${mins} min (${pct.toFixed(0)}%)`;
                        return (
                          <td
                            key={pos}
                            className="py-2 pr-3 text-right tabular-nums"
                            style={bgStyle}
                            title={title}
                          >
                            {pct > 0 ? `${pct.toFixed(0)}%` : '0%'}
                            {valueMode === 'pct-min' && pct > 0 && (
                              <span className="block text-[10px] leading-tight text-muted-foreground">
                                {mins}&prime;
                              </span>
                            )}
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
      ) : (
        <PitchView data={data} valueMode={valueMode} />
      )}
    </div>
  );
}
