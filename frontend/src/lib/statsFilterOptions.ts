import { useEffect, useMemo, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Tournament } from '@/types/tournament';

// D-100-06: the single ordered definition of the three-way stats filter (By Tournament,
// By Season, All Time), shared by /cards' tab bar, /stats' tab bar and the trading card's
// uncontrolled Select so the three duplicated call sites cannot drift on order again. This
// module also holds the default-tournament rule (D-02) and the shared seeding hook (D-01)
// all three consumers use.
export const STATS_FILTER_OPTIONS = [
  { id: 'by-tournament', label: 'By Tournament' },
  { id: 'by-season', label: 'By Season' },
  { id: 'all-time', label: 'All Time' },
] as const;

export type StatsFilterTab = (typeof STATS_FILTER_OPTIONS)[number]['id'];

// Seeds the "By Tournament" selection (D-06): the manager-flagged active tournament if one
// exists, else the first tournament in the list (today's pre-phase fallback), else empty.
// Pure — no hooks, no side effects — so the seeding rule is unit-testable directly.
export function defaultTournamentSelection(tournaments: Tournament[]): string[] {
  if (tournaments.length === 0) return [];
  const active = tournaments.find(t => t.isActive);
  const chosen = active ?? tournaments[0];
  return [String(chosen.id)];
}

export interface StatsFilterDefaultsInput {
  tournaments: Tournament[];
  seasons: string[];
  tournamentsSuccess: boolean;
  /** Defaults to true. CardsPage/StatsPage always seed; the card passes !isControlled. */
  enabled?: boolean;
  /**
   * When provided and it changes value, the whole filter state resets to its defaults —
   * tab included (D-07) — before the empty-tournament fallback re-evaluates. Callers that
   * never pass a resetKey (CardsPage, StatsPage) never reset.
   */
  resetKey?: string;
}

export interface StatsFilterDefaults {
  tab: StatsFilterTab;
  setTab: Dispatch<SetStateAction<StatsFilterTab>>;
  selectedSeasons: string[];
  setSelectedSeasons: Dispatch<SetStateAction<string[]>>;
  selectedTournamentIds: string[];
  setSelectedTournamentIds: Dispatch<SetStateAction<string[]>>;
  sortedSeasons: string[];
}

// D-05: a unique sentinel so a caller with no resetKey (undefined) still seeds exactly
// once — the first ref comparison (UNSEEDED !== undefined) is true, later ones are not.
const UNSEEDED = Symbol('UNSEEDED');

/**
 * D-01: the single shared seeding hook behind /cards, /stats and the trading card's
 * uncontrolled Select. Owns tab/selectedSeasons/selectedTournamentIds together with their
 * setters, the one-time tournament and season seeding, the D-100-05 empty-tournament ->
 * All Time fallback, and sortedSeasons. Calls no useQuery — tournaments/seasons/
 * tournamentsSuccess are passed in, and callers keep their own queries.
 */
export function useStatsFilterDefaults({
  tournaments,
  seasons,
  tournamentsSuccess,
  enabled = true,
  resetKey,
}: StatsFilterDefaultsInput): StatsFilterDefaults {
  const [tab, setTab] = useState<StatsFilterTab>('by-tournament');
  const [selectedSeasons, setSelectedSeasons] = useState<string[]>([]);
  const [selectedTournamentIds, setSelectedTournamentIds] = useState<string[]>([]);

  // D-07: reset during render, not in an effect. Holds the last-seen key; when the
  // incoming resetKey differs, resets the tab and both selections in the SAME render
  // pass — React's documented pattern for adjusting state when a prop changes. This
  // finishes before any effect of this commit reads state, so the fallback below
  // re-evaluates against By Tournament with no dependence on effect order (D-05).
  // Callers that pass no resetKey never enter this branch.
  // IN-01: gated on `enabled`, matching the three seed/fallback effects below — while
  // disabled, `lastResetKey` deliberately does NOT advance, so a resetKey change that
  // happens during a disabled window is not lost: it stays pending and is applied
  // exactly once, the next time this renders with `enabled: true` (see test 9 in
  // statsFilterOptions.test.ts).
  const [lastResetKey, setLastResetKey] = useState(resetKey);
  if (enabled && resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    setTab('by-tournament');
    setSelectedSeasons([]);
    setSelectedTournamentIds([]);
  }

  const sortedSeasons = useMemo(
    () => [...seasons].sort((a, b) => b.localeCompare(a)),
    [seasons],
  );

  // Seed the default selection exactly once per resetKey when options first load.
  // After that, raw selection state is the source of truth — "Clear" empties it.
  const tournamentsSeededFor = useRef<string | undefined | typeof UNSEEDED>(UNSEEDED);
  useEffect(() => {
    if (enabled && tournamentsSeededFor.current !== resetKey && tournaments.length > 0) {
      setSelectedTournamentIds(defaultTournamentSelection(tournaments));
      tournamentsSeededFor.current = resetKey;
    }
  }, [enabled, resetKey, tournaments]);

  const seasonsSeededFor = useRef<string | undefined | typeof UNSEEDED>(UNSEEDED);
  useEffect(() => {
    if (enabled && seasonsSeededFor.current !== resetKey && sortedSeasons.length > 0) {
      setSelectedSeasons([sortedSeasons[0]]);
      seasonsSeededFor.current = resetKey;
    }
  }, [enabled, resetKey, sortedSeasons]);

  // D-100-05: when the tournament list resolves successfully to empty (no tournaments
  // at all), fall back to the All Time tab rather than sitting inert on an unselectable
  // By Tournament with no options. Gated on isSuccess (not a loading flag or bare length
  // check) so this never fires against a still-empty pre-fetch array and never masks the
  // caller's error branch. One-shot per resetKey, like the seed effects above.
  const emptyFallbackSeededFor = useRef<string | undefined | typeof UNSEEDED>(UNSEEDED);
  useEffect(() => {
    if (
      enabled &&
      emptyFallbackSeededFor.current !== resetKey &&
      tournamentsSuccess &&
      tournaments.length === 0
    ) {
      // CR-01: only override the tab the empty list actually made unusable. The filter
      // Select is interactive from first paint, well before this query resolves, so a
      // user can pick By Season during the loading window — reverting them there would
      // swap the stats slice under them. The one-shot is consumed either way (D-05): a
      // later deliberate switch back to By Tournament stays put, and a second player
      // with a non-empty list is not stranded on a prior player's All-Time fallback.
      if (tab === 'by-tournament') {
        setTab('all-time');
      }
      emptyFallbackSeededFor.current = resetKey;
    }
  }, [enabled, resetKey, tournamentsSuccess, tournaments, tab]);

  return {
    tab,
    setTab,
    selectedSeasons,
    setSelectedSeasons,
    selectedTournamentIds,
    setSelectedTournamentIds,
    sortedSeasons,
  };
}
