/**
 * Pure season/tournament scoping helpers for MatchesPage (Phase 94, UX-15).
 *
 * D-06: season lives on Tournament, not Match — this module builds the client-side join
 * and derives filter options/selections from it. No backend change (D-06), no React import
 * (this is a pure module, deliberately not co-located as page-level exports the way
 * StatsPage.tsx does).
 */
import type { Match } from '@/types/match';
import type { Tournament } from '@/types/tournament';

export const SEASON_PARAM = 'season';
export const TOURNAMENT_PARAM = 'tournament';
export const ALL_SEASONS_VALUE = 'all';
export const NO_SEASON_VALUE = '__no_season__';
export const NO_SEASON_LABEL = '— No season';

/** D-06 client-side join: tournamentId -> season, normalising blank/whitespace to null. */
export function buildTournamentSeasonMap(tournaments: Tournament[]): Map<number, string | null> {
  const map = new Map<number, string | null>();
  for (const t of tournaments) {
    const season = t.season != null && t.season.trim() !== '' ? t.season : null;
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
 * StatsPage.tsx:48. — No season is appended LAST and only when at least one match resolves
 * to a null season (D-07).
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
 * Filters matches by season and tournament, AND'd together (D-16). Does not sort — MatchTable
 * owns the date-descending order (D-14). `selectedTournamentIds` is always empty in plan 01.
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
