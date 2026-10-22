/**
 * Derives each player's "actual on-pitch role" from raw position minutes
 * (`player_match_position_minutes`), the players query's `lastSeasonPositionMinutes`:
 * each player's own last season played (ROST-25).
 *
 * D-06: computed at read time from raw minutes, never by summing pre-rounded percentages.
 * D-07: positions below ACTUAL_ROLE_MIN_SHARE of the player's total minutes are dropped
 *       (suppresses one-off "utility cameo" positions, e.g. a defender's 3 minutes at ST).
 * D-08: capped at the top 3 positions by minutes.
 * D-09: a player with zero total minutes (or an empty breakdown) returns [] — silent
 *       empty state, mirroring the PositionBars.tsx / PositionBreakdownTable.tsx
 *       division-by-zero guard idiom (`total > 0 ? ... : 0`).
 */

/** Single tunable constant (D-07) — positions below this share of total minutes are noise. */
export const ACTUAL_ROLE_MIN_SHARE = 0.10;

export function deriveActualRoles(
  positionMinutes: { position: string; minutes: number }[]
): string[] {
  const total = positionMinutes.reduce((sum, p) => sum + p.minutes, 0);
  if (total === 0) return [];

  return positionMinutes
    .filter(p => p.minutes / total >= ACTUAL_ROLE_MIN_SHARE)
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 3)
    .map(p => p.position);
}
