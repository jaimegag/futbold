import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';
import { MatchesPage } from './MatchesPage';
import { resolveBackTarget } from './MatchDetailPage';
import {
  ALL_SEASONS_VALUE,
  NO_SEASON_VALUE,
  NO_SEASON_LABEL,
  buildTournamentSeasonMap,
  seasonOfMatch,
  buildSeasonOptions,
  resolveSeasonSelection,
  filterMatches,
} from './matchesFilter';
import type { Match } from '@/types/match';
import type { Tournament } from '@/types/tournament';

// react-router-dom's useNavigate cannot be vi.spyOn'd directly (non-configurable export in
// this module resolution) — override it via a partial vi.mock, keeping everything else
// (MemoryRouter, useSearchParams, useLocation, ...) real, per MatchTable.test.tsx's pattern.
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('@/hooks/useCanWrite', () => ({
  useCanWrite: () => false,
}));

vi.mock('./MatchForm', () => ({
  MatchForm: () => <div data-testid="match-form-stub" />,
}));

vi.mock('@/api/matches', () => ({
  matchesApi: { getAll: vi.fn() },
}));
vi.mock('@/api/tournaments', () => ({
  tournamentsApi: { getAll: vi.fn() },
}));

import { matchesApi } from '@/api/matches';
import { tournamentsApi } from '@/api/tournaments';

const mockGetAllMatches = matchesApi.getAll as ReturnType<typeof vi.fn>;
const mockGetAllTournaments = tournamentsApi.getAll as ReturnType<typeof vi.fn>;

function makeTournament(overrides: Partial<Tournament> & { id: number; name: string }): Tournament {
  return {
    format: 'LEAGUE',
    season: null,
    startDate: null,
    endDate: null,
    gameDuration: 90,
    squadSize: null,
    isActive: false,
    ...overrides,
  };
}

function makeMatch(overrides: Partial<Match> & { id: number; tournamentId: number; opponent: string }): Match {
  return {
    tournamentName: 'Tournament',
    matchDate: '2024-01-01',
    venue: null,
    homeAway: 'HOME',
    status: 'COMPLETED',
    goalsFor: 1,
    goalsAgainst: 0,
    penaltyFor: null,
    penaltyAgainst: null,
    round: null,
    result: 'W',
    ...overrides,
  };
}

function renderPage(initialEntry = '/matches') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <MatchesPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('MatchesPage season scoping round-trip (UX-15, Phase 94 tracer)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
  });

  it('opens on the newest season, scopes the URL, navigates with the scoped origin, and resolveBackTarget round-trips it under the Matches label', async () => {
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Spring League', season: '2025' }),
      makeTournament({ id: 2, name: 'Winter Cup', season: '2024' }),
      makeTournament({ id: 3, name: 'Friendly Series', season: null }),
    ];
    const matches: Match[] = [
      makeMatch({ id: 101, tournamentId: 1, tournamentName: 'Spring League', matchDate: '2025-03-01', opponent: 'Newest FC' }),
      makeMatch({ id: 102, tournamentId: 2, tournamentName: 'Winter Cup', matchDate: '2024-01-01', opponent: 'Older FC' }),
      makeMatch({ id: 103, tournamentId: 3, tournamentName: 'Friendly Series', matchDate: '2024-06-01', opponent: 'NoSeason FC' }),
    ];
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage('/matches');

    // D-05/D-13: bare /matches opens on the newest season (2025) by default. Both the
    // desktop table and the mobile card stack render simultaneously in jsdom (no real
    // layout engine, no responsive hiding), so scope every assertion to the table.
    const table = await screen.findByRole('table');
    await within(table).findByText('Newest FC');
    expect(within(table).queryByText('Older FC')).toBeNull();
    expect(within(table).queryByText('NoSeason FC')).toBeNull();

    // D-18: the subtitle reports the filtered count, singular for one match.
    expect(screen.getByText('1 match')).toBeDefined();

    // Row click from bare /matches carries the bare pathname as origin (D-11) — the default
    // is derived, never written to the URL, so there is no query string here.
    const row = within(table).getAllByRole('row')[1];
    fireEvent.click(row);
    expect(mockNavigate).toHaveBeenCalledWith('/matches/101', { state: { from: '/matches' } });

    // Change the Season selection through the dropdown — add 2024 to the current selection.
    const seasonTrigger = screen.getByRole('button', { name: '2025' });
    fireEvent.click(seasonTrigger);
    const option2024 = await screen.findByRole('option', { name: '2024' });
    fireEvent.click(option2024);

    // The URL now carries the season param.
    await waitFor(() => {
      expect(within(table).getByText('Older FC')).toBeDefined();
    });

    // Click a row again — the scoped URL (carrying the season query string) is the origin.
    mockNavigate.mockClear();
    const tableAfter = screen.getByRole('table');
    const rowAfter = within(tableAfter).getAllByRole('row')[1];
    fireEvent.click(rowAfter);

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    const [, navState] = mockNavigate.mock.calls[0] as [string, { state: { from: string } }];
    const scopedFrom = navState.state.from;
    expect(scopedFrom.startsWith('/matches?')).toBe(true);
    expect(scopedFrom).toContain('season=');

    // D-12: resolveBackTarget maps that scoped from back to itself, labelled "Matches".
    const back = resolveBackTarget({ from: scopedFrom });
    expect(back.to).toBe(scopedFrom);
    expect(back.label).toBe('Matches');
  });
});

describe('matchesFilter pure helpers (Task 2 — pins every rule)', () => {
  describe('buildSeasonOptions', () => {
    it('orders real seasons descending by localeCompare and appends — No season last only when a null-season match exists (D-07/D-08, EDGE/ordering)', () => {
      const tournaments = [
        makeTournament({ id: 1, name: 'A', season: '2023' }),
        makeTournament({ id: 2, name: 'B', season: '2025' }),
        makeTournament({ id: 3, name: 'C', season: '2024' }),
        makeTournament({ id: 4, name: 'D', season: null }),
      ];
      const seasonById = buildTournamentSeasonMap(tournaments);
      const matches = [
        makeMatch({ id: 1, tournamentId: 1, opponent: 'a' }),
        makeMatch({ id: 2, tournamentId: 2, opponent: 'b' }),
        makeMatch({ id: 3, tournamentId: 3, opponent: 'c' }),
        makeMatch({ id: 4, tournamentId: 4, opponent: 'd' }),
      ];

      const { sortedRealSeasons, options } = buildSeasonOptions(matches, seasonById);

      expect(sortedRealSeasons).toEqual(['2025', '2024', '2023']);
      expect(options).toEqual([
        { value: '2025', label: '2025' },
        { value: '2024', label: '2024' },
        { value: '2023', label: '2023' },
        { value: NO_SEASON_VALUE, label: NO_SEASON_LABEL },
      ]);
    });

    it('does not append the — No season option when every match resolves to a real season', () => {
      const tournaments = [makeTournament({ id: 1, name: 'A', season: '2025' })];
      const seasonById = buildTournamentSeasonMap(tournaments);
      const matches = [makeMatch({ id: 1, tournamentId: 1, opponent: 'a' })];

      const { options } = buildSeasonOptions(matches, seasonById);

      expect(options).toEqual([{ value: '2025', label: '2025' }]);
    });

    it('does not mutate its input matches array', () => {
      const tournaments = [
        makeTournament({ id: 1, name: 'A', season: '2025' }),
        makeTournament({ id: 2, name: 'B', season: '2023' }),
      ];
      const seasonById = buildTournamentSeasonMap(tournaments);
      const matches = [
        makeMatch({ id: 2, tournamentId: 2, opponent: 'older' }),
        makeMatch({ id: 1, tournamentId: 1, opponent: 'newer' }),
      ];
      const snapshot = [...matches];

      buildSeasonOptions(matches, seasonById);

      expect(matches).toEqual(snapshot);
      expect(matches.map(m => m.id)).toEqual([2, 1]); // original order preserved
    });
  });

  describe('resolveSeasonSelection', () => {
    it('returns the newest season for empty params (D-05)', () => {
      const seasonById = buildTournamentSeasonMap([
        makeTournament({ id: 1, name: 'A', season: '2024' }),
        makeTournament({ id: 2, name: 'B', season: '2025' }),
      ]);
      const matches = [
        makeMatch({ id: 1, tournamentId: 1, opponent: 'a' }),
        makeMatch({ id: 2, tournamentId: 2, opponent: 'b' }),
      ];

      const result = resolveSeasonSelection({
        rawSeasonParams: [],
        sortedRealSeasons: ['2025', '2024'],
        matches,
        seasonById,
      });

      expect(result).toEqual(['2025']);
    });

    it('returns an empty array when sortedRealSeasons is empty (D-09 first clause)', () => {
      const result = resolveSeasonSelection({
        rawSeasonParams: [],
        sortedRealSeasons: [],
        matches: [],
        seasonById: new Map(),
      });

      expect(result).toEqual([]);
    });

    it('returns an empty array when the newest-season candidate matches zero rows (D-09 second clause)', () => {
      const seasonById = buildTournamentSeasonMap([
        makeTournament({ id: 1, name: 'A', season: '2024' }),
      ]);
      const matches = [makeMatch({ id: 1, tournamentId: 1, opponent: 'a' })];

      // '2025' claims to be the newest real season, but no match actually resolves to it.
      const result = resolveSeasonSelection({
        rawSeasonParams: [],
        sortedRealSeasons: ['2025'],
        matches,
        seasonById,
      });

      expect(result).toEqual([]);
    });

    it('returns an empty array for a lone "all" param (D-13)', () => {
      const result = resolveSeasonSelection({
        rawSeasonParams: [ALL_SEASONS_VALUE],
        sortedRealSeasons: ['2025', '2024'],
        matches: [],
        seasonById: new Map(),
      });

      expect(result).toEqual([]);
    });

    it('returns the single-element selection ["all"] when "all" is itself one of the available seasons (EDGE/adjacency)', () => {
      const result = resolveSeasonSelection({
        rawSeasonParams: [ALL_SEASONS_VALUE],
        sortedRealSeasons: ['all', '2024'],
        matches: [],
        seasonById: new Map(),
      });

      expect(result).toEqual(['all']);
    });

    it('drops unknown values and widens to an empty selection when nothing survives', () => {
      const result = resolveSeasonSelection({
        rawSeasonParams: ['not-a-real-season'],
        sortedRealSeasons: ['2025', '2024'],
        matches: [],
        seasonById: new Map(),
      });

      expect(result).toEqual([]);
    });

    it('keeps only known values from a mixed set, preserving URL order', () => {
      const result = resolveSeasonSelection({
        rawSeasonParams: ['bogus', '2024', NO_SEASON_VALUE],
        sortedRealSeasons: ['2025', '2024'],
        matches: [],
        seasonById: new Map(),
      });

      expect(result).toEqual(['2024', NO_SEASON_VALUE]);
    });
  });

  describe('filterMatches', () => {
    it('puts a null-season match in the — No season bucket and never in a real season\'s slice (EDGE/adjacency)', () => {
      const seasonById = buildTournamentSeasonMap([
        makeTournament({ id: 1, name: 'A', season: '2025' }),
        makeTournament({ id: 2, name: 'B', season: null }),
      ]);
      const matches = [
        makeMatch({ id: 1, tournamentId: 1, opponent: 'real-season' }),
        makeMatch({ id: 2, tournamentId: 2, opponent: 'null-season' }),
      ];

      const scopedToReal = filterMatches({
        matches,
        seasonById,
        selectedSeasons: ['2025'],
        selectedTournamentIds: [],
      });
      expect(scopedToReal.map(m => m.opponent)).toEqual(['real-season']);

      const scopedToNull = filterMatches({
        matches,
        seasonById,
        selectedSeasons: [NO_SEASON_VALUE],
        selectedTournamentIds: [],
      });
      expect(scopedToNull.map(m => m.opponent)).toEqual(['null-season']);
    });

    it('ANDs the two axes and returns every match when both selections are empty (D-16 shape)', () => {
      const seasonById = buildTournamentSeasonMap([
        makeTournament({ id: 1, name: 'A', season: '2025' }),
        makeTournament({ id: 2, name: 'B', season: '2024' }),
      ]);
      const matches = [
        makeMatch({ id: 1, tournamentId: 1, opponent: 'one' }),
        makeMatch({ id: 2, tournamentId: 2, opponent: 'two' }),
      ];

      expect(
        filterMatches({ matches, seasonById, selectedSeasons: [], selectedTournamentIds: [] })
      ).toEqual(matches);

      expect(
        filterMatches({
          matches,
          seasonById,
          selectedSeasons: ['2025'],
          selectedTournamentIds: ['2'],
        })
      ).toEqual([]);
    });
  });

  describe('seasonOfMatch', () => {
    it('returns null for a match whose tournament id is absent from the map', () => {
      const seasonById = buildTournamentSeasonMap([
        makeTournament({ id: 1, name: 'A', season: '2025' }),
      ]);
      const orphanMatch = makeMatch({ id: 99, tournamentId: 999, opponent: 'orphan' });

      expect(seasonOfMatch(orphanMatch, seasonById)).toBeNull();
    });
  });
});
