import type { PositionMinute } from '@/api/playerView';
import { POSITIONS, type Position } from '@/types/player';

/** Maximum number of position badges the trading card shows (CARD-25). */
export const CARD_BADGE_CAP = 6;

export interface CardBadge {
  position: string;
  minutes: number;
  pct: number;
}

/** Index in GK->ST pitch order; an unknown code maps to the 999 sentinel (sorts last). */
function pitchIndex(position: string): number {
  const i = POSITIONS.indexOf(position as Position);
  return i === -1 ? 999 : i;
}

/**
 * Select the position badges shown on the player trading card.
 *
 * - CARD-25: at most `CARD_BADGE_CAP` (6) badges, so the badge row stays on one line.
 * - D-01: the kept badges are the ones with the most raw minutes (not the rounded pct). A tie at
 *   the cut goes to the position earlier in `POSITIONS` (pitch order).
 * - Display order is GK->ST pitch order, never minutes order.
 * - D-02: no "+N" or any overflow marker. Hidden positions are dropped; the full breakdown stays
 *   on the Stats tab and Stats page.
 * - D-04: each `pct` is the share of ALL minutes, hidden positions included, rounded like the
 *   Stats tab's PositionBars. The shown values may therefore sum to less than 100.
 *
 * Tiers (primary/secondary) are the caller's job and must be computed over this capped list
 * (D-03, A-02): for exact shares the top 4 always lie inside the top 6 by minutes, but tiers rank
 * by rounded pct, so a rounding tie can otherwise give a hidden position a tier.
 */
export function selectCardBadges(breakdown: readonly PositionMinute[]): CardBadge[] {
  const totalMinutes = breakdown.reduce((s, pm) => s + pm.minutes, 0);
  const all: CardBadge[] = breakdown.map(pm => ({
    position: pm.position,
    minutes: pm.minutes,
    pct: totalMinutes > 0 ? Math.round((pm.minutes / totalMinutes) * 100) : 0,
  }));
  const kept = new Set(
    [...all]
      .sort((a, b) => b.minutes - a.minutes || pitchIndex(a.position) - pitchIndex(b.position))
      .slice(0, CARD_BADGE_CAP),
  );
  return all
    .filter(b => kept.has(b))
    .sort((a, b) => pitchIndex(a.position) - pitchIndex(b.position));
}
