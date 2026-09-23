/**
 * Pure season/tournament scoping helpers for MatchesPage (Phase 94, UX-15).
 *
 * D-06: season lives on Tournament, not Match — this module builds the client-side join
 * and derives filter options/selections from it. No backend change (D-06), no React import
 * (this is a pure module, deliberately not co-located as page-level exports).
 */
import type { Match } from '@/types/match';
import type { Tournament } from '@/types/tournament';

export const SEASON_PARAM = 'season';
export const TOURNAMENT_PARAM = 'tournament';
export const ALL_SEASONS_VALUE = 'all';
export const NO_SEASON_VALUE = '__no_season__';
export const NO_SEASON_LABEL = '— No season';

/**
 * D-06 client-side join: tournamentId -> season, normalising blank/whitespace to null.
 * The stored value is TRIMMED (IN-03), so ' 2025' and '2025' collapse into one season
 * bucket rather than presenting two indistinguishable rows in the Season filter.
 */
export function buildTournamentSeasonMap(tournaments: Tournament[]): Map<number, string | null> {
  const map = new Map<number, string | null>();
  for (const t of tournaments) {
    const season = t.season != null && t.season.trim() !== '' ? t.season.trim() : null;
    map.set(t.id, season);
  }
  return map;
}

/** A match whose tournament is missing from the map lands in the — No season bucket too. */
export function seasonOfMatch(match: Match, seasonById: Map<number, string | null>): string | null {
  return seasonById.get(match.tournamentId) ?? null;
}

/**
 * Derives the season set from the seasons actually represented in `matches` (joined through
 * `seasonById`) — NOT from the raw tournament list — so every offered option selects at
 * least one row. Real seasons sort newest-first via the D-08 rule copied verbatim from
 * `sortedSeasons` in `useStatsFilterDefaults` (lib/statsFilterOptions.ts). — No season is
 * appended LAST and only when at least one match resolves to a null season (D-07).
 */
export function buildSeasonOptions(
  matches: Match[],
  seasonById: Map<number, string | null>
): { sortedRealSeasons: string[]; options: { value: string; label: string }[] } {
  const realSeasons = new Set<string>();
  let hasNullSeason = false;

  for (const match of matches) {
    const season = seasonOfMatch(match, seasonById);
    if (season === null) {
      hasNullSeason = true;
    } else {
      realSeasons.add(season);
    }
  }

  const sortedRealSeasons = [...realSeasons].sort((a, b) => b.localeCompare(a));
  const options = sortedRealSeasons.map(s => ({ value: s, label: s }));
  if (hasNullSeason) {
    options.push({ value: NO_SEASON_VALUE, label: NO_SEASON_LABEL });
  }

  return { sortedRealSeasons, options };
}

/**
 * Resolves the URL's raw `season` params into the active selection. An empty return means
 * "no season scoping" (widen to everything). Three ordered rules — see 94-01-PLAN.md Task 1
 * for the full rationale of each.
 */
export function resolveSeasonSelection({
  rawSeasonParams,
  sortedRealSeasons,
  matches,
  seasonById,
}: {
  rawSeasonParams: string[];
  sortedRealSeasons: string[];
  matches: Match[];
  seasonById: Map<number, string | null>;
}): string[] {
  // Rule 1: bare /matches (no season param at all) — default to the newest real season,
  // unless there is none, or the newest candidate selects zero rows (D-05/D-09).
  if (rawSeasonParams.length === 0) {
    if (sortedRealSeasons.length === 0) return [];
    const candidate = sortedRealSeasons[0];
    const candidateHasMatches = matches.some(m => seasonOfMatch(m, seasonById) === candidate);
    return candidateHasMatches ? [candidate] : [];
  }

  // Rule 2: the lone explicit "all" sentinel (D-13) — everything, UNLESS "all" is itself a
  // real season value, in which case it is read as selecting that season (EDGE/adjacency).
  if (
    rawSeasonParams.length === 1 &&
    rawSeasonParams[0] === ALL_SEASONS_VALUE &&
    !sortedRealSeasons.includes(ALL_SEASONS_VALUE)
  ) {
    return [];
  }

  // Rule 3: keep only values present in the known option set, preserving URL order. A stale
  // or unknown bookmarked value is dropped; if nothing survives, widen rather than empty out.
  const knownValues = new Set<string>([...sortedRealSeasons, NO_SEASON_VALUE]);
  return rawSeasonParams.filter(v => knownValues.has(v));
}

/**
 * Derives the Tournament option set from the matches inside the season slice (not from the raw
 * tournament list) — every offered option therefore selects at least one row by construction
 * (E3/empty, D-16). Filters `matches` by the season axis only, using the same rule `filterMatches`
 * applies for that axis (empty `selectedSeasons` means no scoping; a null season matches
 * `NO_SEASON_VALUE`). Options are sorted ascending by label via `localeCompare` for a specified,
 * stable order.
 */
export function tournamentOptionsForSeasons({
  matches,
  seasonById,
  selectedSeasons,
}: {
  matches: Match[];
  seasonById: Map<number, string | null>;
  selectedSeasons: string[];
}): { value: string; label: string }[] {
  const seasonScoped = matches.filter(match => {
    if (selectedSeasons.length === 0) return true;
    const season = seasonOfMatch(match, seasonById);
    return selectedSeasons.includes(season === null ? NO_SEASON_VALUE : season);
  });

  const byId = new Map<string, string>();
  for (const match of seasonScoped) {
    const id = String(match.tournamentId);
    if (!byId.has(id)) {
      byId.set(id, match.tournamentName);
    }
  }

  return [...byId.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/**
 * Keeps only the selected ids that are still present in `allowedIds`, preserving input order.
 * An empty input always returns an empty array — empty means "unscoped", never "prune to
 * nothing meaningful" (E3/partial).
 */
export function pruneTournamentSelection(
  selectedIds: string[],
  allowedIds: Set<string>
): string[] {
  return selectedIds.filter(id => allowedIds.has(id));
}

/**
 * Filters matches by season and tournament, AND'd together (D-16). Does not sort — MatchTable
 * owns the date-descending order (D-14). Both axes are live: `MatchesPage` passes real, pruned
 * tournament ids through `selectedTournamentIds` (D-16).
 */
export function filterMatches({
  matches,
  seasonById,
  selectedSeasons,
  selectedTournamentIds,
}: {
  matches: Match[];
  seasonById: Map<number, string | null>;
  selectedSeasons: string[];
  selectedTournamentIds: string[];
}): Match[] {
  return matches.filter(match => {
    const season = seasonOfMatch(match, seasonById);
    const seasonPasses =
      selectedSeasons.length === 0 ||
      selectedSeasons.includes(season === null ? NO_SEASON_VALUE : season);
    const tournamentPasses =
      selectedTournamentIds.length === 0 ||
      selectedTournamentIds.includes(String(match.tournamentId));
    return seasonPasses && tournamentPasses;
  });
}
