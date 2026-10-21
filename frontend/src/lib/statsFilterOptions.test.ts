import { act, renderHook } from '@testing-library/react';
import { useStatsFilterDefaults } from './statsFilterOptions';
import type { StatsFilterDefaultsInput } from './statsFilterOptions';
import type { Tournament } from '@/types/tournament';

function makeTournament(overrides: Partial<Tournament> & { id: number; name: string }): Tournament {
  return {
    format: 'LEAGUE',
    season: '2024',
    startDate: null,
    endDate: null,
    gameDuration: 90,
    squadSize: null,
    isActive: false,
    hasMatches: false,
    ...overrides,
  };
}

function renderStatsFilterDefaults(initialProps: StatsFilterDefaultsInput) {
  // No QueryClientProvider wrapper — the hook calls no useQuery; tournaments/seasons/
  // tournamentsSuccess are passed in and callers keep their own queries (D-01).
  return renderHook((props: StatsFilterDefaultsInput) => useStatsFilterDefaults(props), {
    initialProps,
  });
}

describe('useStatsFilterDefaults', () => {
  it('(1) seeds tab, tournament, season defaults and sortedSeasons newest-first once a non-empty list arrives', () => {
    const tournaments = [
      makeTournament({ id: 1, name: 'Spring League' }),
      makeTournament({ id: 2, name: 'Winter Cup', isActive: true }),
    ];
    const { result } = renderStatsFilterDefaults({
      tournaments,
      seasons: ['2024', '2025'],
      tournamentsSuccess: true,
    });

    expect(result.current.tab).toBe('by-tournament');
    expect(result.current.selectedTournamentIds).toEqual(['2']);
    expect(result.current.selectedSeasons).toEqual(['2025']);
    expect(result.current.sortedSeasons).toEqual(['2025', '2024']);
  });

  it('(2) Clear persists across a rerender with new array references of the same data (D-01)', () => {
    const tournaments = [makeTournament({ id: 1, name: 'Only Cup' })];
    const seasons = ['2025'];
    const { result, rerender } = renderStatsFilterDefaults({
      tournaments,
      seasons,
      tournamentsSuccess: true,
    });

    expect(result.current.selectedTournamentIds).toEqual(['1']);
    expect(result.current.selectedSeasons).toEqual(['2025']);

    act(() => {
      result.current.setSelectedTournamentIds([]);
      result.current.setSelectedSeasons([]);
    });
    expect(result.current.selectedTournamentIds).toEqual([]);
    expect(result.current.selectedSeasons).toEqual([]);

    // A refetch delivering equal DATA at a NEW array reference must not re-seed.
    rerender({ tournaments: [...tournaments], seasons: [...seasons], tournamentsSuccess: true });
    expect(result.current.selectedTournamentIds).toEqual([]);
    expect(result.current.selectedSeasons).toEqual([]);
  });

  it('(3) the empty-tournament fallback waits for tournamentsSuccess before switching to All Time', () => {
    const { result, rerender } = renderStatsFilterDefaults({
      tournaments: [],
      seasons: [],
      tournamentsSuccess: false,
    });
    expect(result.current.tab).toBe('by-tournament');

    rerender({ tournaments: [], seasons: [], tournamentsSuccess: true });
    expect(result.current.tab).toBe('all-time');
  });

  it('(4) CR-01: an explicit tab choice made while pending survives the fallback, and a later deliberate switch back stays put (D-03)', () => {
    const { result, rerender } = renderStatsFilterDefaults({
      tournaments: [],
      seasons: ['2025'],
      tournamentsSuccess: false,
    });

    act(() => {
      result.current.setTab('by-season');
    });
    expect(result.current.tab).toBe('by-season');

    // The tournament query resolves empty while the user is on By Season — the
    // fallback's one-shot is consumed, but the tab is NOT overridden.
    rerender({ tournaments: [], seasons: ['2025'], tournamentsSuccess: true });
    expect(result.current.tab).toBe('by-season');

    act(() => {
      result.current.setTab('by-tournament');
    });
    rerender({ tournaments: [], seasons: ['2025'], tournamentsSuccess: true });
    expect(result.current.tab).toBe('by-tournament');
  });

  it('(5) enabled: false never seeds and never falls back, through non-empty lists and an empty successful list', () => {
    const tournaments = [makeTournament({ id: 1, name: 'Only Cup' })];
    const { result, rerender } = renderStatsFilterDefaults({
      tournaments,
      seasons: ['2025'],
      tournamentsSuccess: false,
      enabled: false,
    });
    expect(result.current.tab).toBe('by-tournament');
    expect(result.current.selectedTournamentIds).toEqual([]);
    expect(result.current.selectedSeasons).toEqual([]);

    rerender({ tournaments: [], seasons: ['2025'], tournamentsSuccess: true, enabled: false });
    expect(result.current.tab).toBe('by-tournament');
    expect(result.current.selectedTournamentIds).toEqual([]);
    expect(result.current.selectedSeasons).toEqual([]);
  });

  it('(6) D-07: a resetKey change from an empty-list player to a non-empty-list player restores By Tournament and the newest season', () => {
    const { result, rerender } = renderStatsFilterDefaults({
      tournaments: [],
      seasons: ['2025', '2024'],
      tournamentsSuccess: true,
      resetKey: 'manager:1',
    });
    expect(result.current.tab).toBe('all-time');

    act(() => {
      result.current.setSelectedSeasons(['2024']);
    });
    expect(result.current.selectedSeasons).toEqual(['2024']);

    const list2 = [makeTournament({ id: 9, name: 'Winter Cup', isActive: true })];
    rerender({
      tournaments: list2,
      seasons: ['2025', '2024'],
      tournamentsSuccess: true,
      resetKey: 'manager:2',
    });
    expect(result.current.tab).toBe('by-tournament');
    expect(result.current.selectedTournamentIds).toEqual(['9']);
    expect(result.current.selectedSeasons).toEqual(['2025']);
  });

  it('(7) a resetKey change to an empty-list player clears the tournament selection and lands on All Time', () => {
    const listA = [makeTournament({ id: 1, name: 'Spring League' })];
    const { result, rerender } = renderStatsFilterDefaults({
      tournaments: listA,
      seasons: [],
      tournamentsSuccess: true,
      resetKey: 'manager:A',
    });
    expect(result.current.selectedTournamentIds).toEqual(['1']);

    rerender({ tournaments: [], seasons: [], tournamentsSuccess: true, resetKey: 'manager:B' });
    expect(result.current.tab).toBe('all-time');
    expect(result.current.selectedTournamentIds).toEqual([]);
  });

  it('(9) IN-01: the render-phase reset is gated on enabled — a resetKey change while disabled stays deferred and fires exactly once on re-enable', () => {
    const { result, rerender } = renderStatsFilterDefaults({
      tournaments: [],
      seasons: [],
      tournamentsSuccess: false,
      enabled: false,
      resetKey: 'manager:A',
    });

    // Simulate some internal tab divergence while disabled (the setter is exposed
    // regardless of `enabled` — this is what proves whether a stale-but-pending
    // resetKey change clobbers state it shouldn't touch yet).
    act(() => {
      result.current.setTab('by-season');
    });
    expect(result.current.tab).toBe('by-season');

    // resetKey changes while STILL disabled — must NOT reset immediately.
    rerender({
      tournaments: [],
      seasons: [],
      tournamentsSuccess: false,
      enabled: false,
      resetKey: 'manager:B',
    });
    expect(result.current.tab).toBe('by-season');

    // Re-enabled with the SAME (already-changed) resetKey — the deferred reset
    // from A -> B must still fire now, exactly once, not be lost.
    rerender({
      tournaments: [],
      seasons: [],
      tournamentsSuccess: false,
      enabled: true,
      resetKey: 'manager:B',
    });
    expect(result.current.tab).toBe('by-tournament');
  });

  it('(10) an unchanged resetKey never resets — a By Season choice and custom selections survive rerenders with new data references', () => {
    const tournaments = [makeTournament({ id: 1, name: 'Only Cup' })];
    const seasons = ['2025', '2024'];
    const { result, rerender } = renderStatsFilterDefaults({
      tournaments,
      seasons,
      tournamentsSuccess: true,
      resetKey: 'manager:1',
    });

    act(() => {
      result.current.setTab('by-season');
      result.current.setSelectedSeasons(['2024']);
    });
    expect(result.current.tab).toBe('by-season');
    expect(result.current.selectedSeasons).toEqual(['2024']);

    rerender({
      tournaments: [...tournaments],
      seasons: [...seasons],
      tournamentsSuccess: true,
      resetKey: 'manager:1',
    });
    expect(result.current.tab).toBe('by-season');
    expect(result.current.selectedSeasons).toEqual(['2024']);
  });
});
