import { PALETTE, initials } from '@/features/roster/PlayerAvatar';
import { BRAND_ACCENT_TEXT_CLASS } from '@/components/ui/brand-table';
import type { AggregateStat } from '@/types/stats';

interface TopPerformersTableProps {
  data: AggregateStat[];
}

// Locked verbatim by UI-SPEC §"Copywriting Contract" — do not reword.
export const TOP_PERFORMERS_EMPTY_COPY = 'No goals or assists recorded yet.';

// Shared section-heading class — byte-identical to PositionBreakdownTable.tsx's <h2> (plan 90-03).
// See 90-02-PLAN.md §"Shared section-heading class" for why this rounds font-weight to 700
// and drops mb-3 onto the section wrapper instead of the heading itself.
const SECTION_HEADING_CLASS = 'text-sm font-bold text-muted-foreground uppercase tracking-wide';

interface TopPerformerRow {
  category: string;
  players: AggregateStat[];
  value: number;
  unit: string;
}

export function TopPerformersTable({ data }: TopPerformersTableProps) {
  // D-13: hidden when no stats data
  if (data.length === 0) return null;

  const maxGoals = Math.max(...data.map(d => d.goals));
  const maxAssists = Math.max(...data.map(d => d.assists));

  const topScorers = data.filter(d => d.goals === maxGoals);
  const topAssisters = data.filter(d => d.assists === maxAssists);

  const rows: TopPerformerRow[] = [];

  if (maxGoals > 0) {
    rows.push({
      category: topScorers.length > 1 ? 'Top Scorers' : 'Top Scorer',
      players: topScorers,
      value: maxGoals,
      unit: 'goals',
    });
  }

  if (maxAssists > 0) {
    rows.push({
      category: topAssisters.length > 1 ? 'Top Assisters' : 'Top Assister',
      players: topAssisters,
      value: maxAssists,
      unit: 'assists',
    });
  }

  return (
    <div className="mt-6">
      <div className="mb-3">
        <h2 className={SECTION_HEADING_CLASS}>Top Performers</h2>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
        {rows.length === 0 ? (
          <div className="bg-white border rounded-lg p-4 transition-shadow hover:shadow-sm">
            <span className="text-sm text-muted-foreground">{TOP_PERFORMERS_EMPTY_COPY}</span>
          </div>
        ) : (
          rows.map(row => (
            <div
              key={row.category}
              className="bg-white border rounded-lg p-4 transition-shadow hover:shadow-sm"
            >
              <div className={`text-[11px] font-bold uppercase tracking-[0.06em] mb-2.5 ${BRAND_ACCENT_TEXT_CLASS}`}>
                {row.category}
              </div>
              <div>
                <span className="text-[44px] font-bold leading-none tabular-nums">{row.value}</span>
                <span className="text-xs text-muted-foreground ml-2">{row.unit}</span>
              </div>
              <div className="flex flex-col gap-1 mt-2">
                {row.players.map(player => (
                  <span key={player.playerId} className="flex items-center gap-2 min-w-0">
                    <span
                      className={`shrink-0 inline-flex items-center justify-center size-6 rounded-full text-white text-[10px] font-bold ${PALETTE[(player.playerId >>> 0) % PALETTE.length]}`}
                    >
                      {initials(player.playerName)}
                    </span>
                    <span className="truncate block min-w-0 text-sm">{player.playerName}</span>
                  </span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
