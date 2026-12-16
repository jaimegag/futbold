import { Fragment, useEffect, useId, useState } from 'react';
import { avatarColorClass, initials } from '@/features/roster/PlayerAvatar';
import { BRAND_ACCENT_TEXT_CLASS } from '@/components/ui/brand-table';
import type { TopPerformerRow } from '@/types/stats';

interface TopPerformersTableProps {
  data: TopPerformerRow[];
  /**
   * 'stats' (default) is the /stats render: hidden on empty data (102 D-08), mt-6 wrapper and
   * the small uppercase heading. 'section' is the 142 opt-in for a page section: it always
   * renders (D-03, an empty box after a successful empty load) and uses the page's own sibling
   * heading (D-06).
   */
  variant?: 'stats' | 'section';
}

// Locked verbatim by UI-SPEC §"Copywriting Contract" — do not reword.
export const TOP_PERFORMERS_EMPTY_COPY = 'No goals or assists recorded yet.';

// Shared section-heading class — byte-identical to PositionBreakdownTable.tsx's <h2> (plan 90-03).
// See 90-02-PLAN.md §"Shared section-heading class" for why this rounds font-weight to 700
// and drops mb-3 onto the section wrapper instead of the heading itself.
const SECTION_HEADING_CLASS = 'text-sm font-bold text-muted-foreground uppercase tracking-wide';

export interface PerformerRank {
  ordinal: string;
  value: number;
  players: TopPerformerRow[];
}

// Co-located pure helper, exported only so the test can import it directly — mirrors
// PositionBreakdownTable.tsx's phonePitchSizing() co-location pattern. This trips
// react-refresh/only-export-components (a Vite fast-refresh HMR-granularity lint, not a
// correctness rule) because a second value export sits alongside the component export.
/* eslint-disable react-refresh/only-export-components */
// The array's length is the number of places each card shows (five, STAT-22/STAT-23); rankPlayers slices to it.
const RANK_ORDINALS = ['1st', '2nd', '3rd', '4th', '5th'] as const;
const VISIBLE_NAMES_PER_RANK = 3;

export function rankPlayers(data: TopPerformerRow[], stat: 'goals' | 'assists'): PerformerRank[] {
  // Filter into a new array first — never sort `data` itself. StatsPage passes the same
  // array reference to AggregateStatsTable; an in-place sort would reorder that table too.
  const eligible = data.filter(d => d[stat] > 0);
  const distinctValues = Array.from(new Set(eligible.map(d => d[stat]))).sort((a, b) => b - a);
  const topValues = distinctValues.slice(0, RANK_ORDINALS.length);

  return topValues.map((value, index) => ({
    ordinal: RANK_ORDINALS[index],
    value,
    players: eligible
      .filter(d => d[stat] === value)
      .sort((a, b) => a.playerName.localeCompare(b.playerName) || a.playerId - b.playerId),
  }));
}
/* eslint-enable react-refresh/only-export-components */

// Local by 105 CONTEXT discretion, not a shared pluralize or i18n utility — every noun and unit
// used in this file takes a regular -s plural.
function plural(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
}

export function TopPerformersTable({ data, variant = 'stats' }: TopPerformersTableProps) {
  // Every hook sits BEFORE the data.length===0 early return — a hook after an early return breaks
  // the rules of hooks, and `npm run lint` enforces that.
  const toggleIdBase = useId();
  const [expandedRanks, setExpandedRanks] = useState<Record<string, boolean>>({});
  const toggleRank = (rankKey: string) =>
    setExpandedRanks(prev => ({ ...prev, [rankKey]: !prev[rankKey] }));

  // D-12: expansion resets to collapsed whenever the data prop changes (a tournament or season
  // filter switch) — held only in this component's state, never persisted. This is the
  // codebase's standard reset idiom (CLAUDE.md "Form Patterns"); `react-hooks/set-state-in-effect`
  // is off project-wide for exactly this pattern (see eslint.config.js).
  useEffect(() => {
    setExpandedRanks({});
  }, [data]);

  // 102 D-08: unchanged empty-data guard — hidden entirely when there is no stats data at all.
  // 142 D-04: the section variant skips this and shows the empty box instead.
  if (variant === 'stats' && data.length === 0) return null;

  const cards = [
    { title: 'Top Scorers', stat: 'goals' as const, noun: 'top scorer', unit: 'goal', ranks: rankPlayers(data, 'goals') },
    { title: 'Top Assisters', stat: 'assists' as const, noun: 'top assister', unit: 'assist', ranks: rankPlayers(data, 'assists') },
  ].filter(card => card.ranks.length > 0);

  const cardsGrid = (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
      {cards.length === 0 ? (
        <div className="bg-white border rounded-lg p-4">
          <span className="text-sm text-muted-foreground">{TOP_PERFORMERS_EMPTY_COPY}</span>
        </div>
      ) : (
        cards.map(card => (
          <div
            key={card.title}
            className="bg-white border rounded-lg p-4 transition-shadow hover:shadow-sm"
          >
            <div className={`text-[11px] font-bold uppercase tracking-[0.06em] mb-2.5 ${BRAND_ACCENT_TEXT_CLASS}`}>
              {card.title}
            </div>
            <div className="flex flex-col gap-2">
              {card.ranks.map(rank => {
                const rankKey = `${card.stat}:${rank.value}`;
                const isExpanded = !!expandedRanks[rankKey];
                const hiddenCount = rank.players.length - VISIBLE_NAMES_PER_RANK;
                const visiblePlayers = isExpanded
                  ? rank.players
                  : rank.players.slice(0, VISIBLE_NAMES_PER_RANK);
                // IN-02 (105-REVIEW.md): only build the text and the context when a toggle
                // actually renders (hiddenCount > 0) — otherwise a rank with fewer than
                // VISIBLE_NAMES_PER_RANK players computes a nonsensical negative-count string that
                // happens to go unused today, but would surface if a later edit read
                // toggleContext outside the hiddenCount > 0 guard below.
                // G-143-2: the button's accessible name is its visible text and nothing else
                // ("+N more" collapsed, "Show less" expanded), because macOS Voice Control in
                // Chrome matches a spoken "click ..." against the whole accessible name. That is
                // the operator decision of 2026-11-26, superseding 143 D-04/D-05's context in the
                // name (which had itself reversed 105 D-04). Do not put an aria-label on this
                // button.
                const tiedAt = `tied at ${rank.value} ${plural(card.unit, rank.value)}`;
                const toggleText = hiddenCount <= 0
                  ? undefined
                  : isExpanded
                    ? 'Show less'
                    : `+${hiddenCount} more`;
                // The card and rank context is the accessible description (aria-describedby to the
                // hidden span below), so a screen reader still hears which list the toggle opens.
                const toggleContext = toggleText === undefined
                  ? undefined
                  : isExpanded
                    ? `${plural(card.noun, rank.players.length)} ${tiedAt}`
                    : `${plural(card.noun, hiddenCount)} ${tiedAt}`;
                // Unique per card and rank within this instance, distinct across instances
                // through useId, and unchanged by expand and collapse.
                const toggleContextId = [toggleIdBase, card.stat, rank.value].join('-');

                return (
                  <div
                    key={rank.value}
                    className="grid grid-cols-[2rem_2rem_1fr] items-center gap-x-2 gap-y-1"
                  >
                    {visiblePlayers.map((player, playerIndex) => (
                      <Fragment key={player.playerId}>
                        {playerIndex === 0 ? (
                          <span className="text-sm text-muted-foreground">{rank.ordinal}</span>
                        ) : (
                          <span aria-hidden="true" />
                        )}
                        {playerIndex === 0 ? (
                          <span className="text-lg font-bold tabular-nums">{rank.value}</span>
                        ) : (
                          <span aria-hidden="true" />
                        )}
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            aria-hidden="true"
                            className={`shrink-0 inline-flex items-center justify-center size-6 rounded-full text-white text-[10px] font-bold ${avatarColorClass(player.playerId)}`}
                          >
                            {initials(player.playerName)}
                          </span>
                          <span className="truncate block min-w-0 text-sm" title={player.playerName}>
                            {player.playerName}
                          </span>
                        </span>
                      </Fragment>
                    ))}
                    {hiddenCount > 0 && (
                      // STAT-20 / G-143-2: the name is the visible text only; the card and rank
                      // context is the description. The span is `hidden` (not sr-only) so browse
                      // mode does not read it twice and it takes no grid cell, and it sits
                      // outside the button so it never joins the name. No ordinal goes in the
                      // context (105 D-02); the rank row above already announces it.
                      // A11Y-02 (R-143-01, 149 D-01..D-03): py-1 gives the button a 24px tap box
                      // (the 16px text-xs line plus 4px above and 4px below), and -my-1 cancels it
                      // in layout. The grid row, the card and every row below stay the same size,
                      // and the text stays put. The 4px overhangs fall into the empty gap-y-1
                      // above and the gap-2 or card padding below. Keep it as wide as the text
                      // (D-02): no horizontal padding, no width utility.
                      <Fragment>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-describedby={toggleContextId}
                          onClick={() => toggleRank(rankKey)}
                          className="col-start-3 justify-self-start py-1 -my-1 text-xs text-muted-foreground hover:text-foreground"
                        >
                          {toggleText}
                        </button>
                        <span id={toggleContextId} hidden>
                          {toggleContext}
                        </span>
                      </Fragment>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );

  if (variant === 'section') {
    return (
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Top Performers</h2>
        {cardsGrid}
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="mb-3">
        <h2 className={SECTION_HEADING_CLASS}>Top Performers</h2>
      </div>
      {cardsGrid}
    </div>
  );
}
