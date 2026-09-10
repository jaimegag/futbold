import { defaultTournamentSelection } from './StatsPage';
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
    ...overrides,
  };
}

describe('defaultTournamentSelection (STAT-15)', () => {
  it('returns an empty array given an empty tournament list', () => {
    expect(defaultTournamentSelection([])).toEqual([]);
  });

  it('returns a one-element array holding the id of a single unflagged tournament', () => {
    const tournaments = [makeTournament({ id: 1, name: 'Only Cup' })];
    expect(defaultTournamentSelection(tournaments)).toEqual(['1']);
  });

  it('returns the flagged tournament id when a non-first row is flagged active', () => {
    const tournaments = [
      makeTournament({ id: 1, name: 'Spring League' }),
      makeTournament({ id: 2, name: 'Winter Cup', isActive: true }),
      makeTournament({ id: 3, name: 'Summer Classic' }),
    ];
    expect(defaultTournamentSelection(tournaments)).toEqual(['2']);
  });

  it('returns exactly one element (never two, never a duplicate) when the FIRST row is flagged active — the adjacency edge', () => {
    const tournaments = [
      makeTournament({ id: 1, name: 'Spring League', isActive: true }),
      makeTournament({ id: 2, name: 'Winter Cup' }),
    ];
    const result = defaultTournamentSelection(tournaments);
    expect(result).toHaveLength(1);
    expect(result).toEqual(['1']);
  });

  it('falls back to the FIRST tournament id when none is flagged active', () => {
    const tournaments = [
      makeTournament({ id: 1, name: 'Spring League' }),
      makeTournament({ id: 2, name: 'Winter Cup' }),
      makeTournament({ id: 3, name: 'Summer Classic' }),
    ];
    expect(defaultTournamentSelection(tournaments)).toEqual(['1']);
  });

  it('treats rows whose isActive is absent/undefined exactly like the none-flagged case', () => {
    const tournaments = [
      { id: 1, name: 'Spring League' } as unknown as Tournament,
      { id: 2, name: 'Winter Cup' } as unknown as Tournament,
    ];
    expect(defaultTournamentSelection(tournaments)).toEqual(['1']);
  });

  it('never returns more than one element, across a list with several rows', () => {
    const tournaments = [
      makeTournament({ id: 1, name: 'Spring League' }),
      makeTournament({ id: 2, name: 'Winter Cup', isActive: true }),
      makeTournament({ id: 3, name: 'Summer Classic' }),
      makeTournament({ id: 4, name: 'Fall Friendly' }),
    ];
    expect(defaultTournamentSelection(tournaments).length).toBeLessThanOrEqual(1);
  });
});
