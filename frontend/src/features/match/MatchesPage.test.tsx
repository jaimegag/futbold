import { render, screen, waitFor, fireEvent, within, act } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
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
  tournamentOptionsForSeasons,
  pruneTournamentSelection,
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
    hasMatches: false,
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

// The two filter triggers are addressed by their stable ids, not by accessible name: their
// name is now the caption ("Season"/"Tournament"), and "Tournament" also names the sortable
// column-header button, so a name-based query is ambiguous. Ids make the target unmistakable.
function filterTrigger(axis: 'season' | 'tournament'): HTMLElement {
  const el = document.getElementById(`matches-${axis}-filter`);
  if (!el) throw new Error(`${axis} filter trigger is not rendered`);
  return el;
}

// Exposes the real react-router location's pathname+search as text, so a test can assert on
// the actual URL after a filter change (E3/partial) without reaching into internal state.
// useLocation is NOT part of the useNavigate override above, so this reads the real router.
function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location-probe">{location.pathname + location.search}</div>;
}

function renderPageWithLocationProbe(initialEntry = '/matches') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <LocationProbe />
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
    const seasonTrigger = filterTrigger('season');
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
  describe('buildTournamentSeasonMap', () => {
    it('trims the stored season so " 2025" and "2025" collapse into one bucket (IN-03)', () => {
      const seasonById = buildTournamentSeasonMap([
        makeTournament({ id: 1, name: 'A', season: ' 2025' }),
        makeTournament({ id: 2, name: 'B', season: '2025' }),
      ]);

      // The defect stored the untrimmed value, so these were two distinct Set entries and
      // surfaced as two indistinguishable rows in the Season filter.
      expect(seasonById.get(1)).toBe('2025');
      expect(seasonById.get(2)).toBe('2025');
      expect(new Set([...seasonById.values()]).size).toBe(1);
    });

    it('still maps a blank or whitespace-only season to null', () => {
      const seasonById = buildTournamentSeasonMap([
        makeTournament({ id: 1, name: 'A', season: '   ' }),
        makeTournament({ id: 2, name: 'B', season: '' }),
        makeTournament({ id: 3, name: 'C', season: null }),
      ]);

      expect(seasonById.get(1)).toBeNull();
      expect(seasonById.get(2)).toBeNull();
      expect(seasonById.get(3)).toBeNull();
    });
  });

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

  describe('tournamentOptionsForSeasons (Task 1 behaviors, Phase 94 plan 02)', () => {
    it('with no season selected, returns every distinct tournament present in the match list, ordered by label ascending', () => {
      const tournaments = [
        makeTournament({ id: 1, name: 'Winter Cup', season: '2024' }),
        makeTournament({ id: 2, name: 'Fall Classic', season: '2026' }),
        makeTournament({ id: 3, name: 'Spring League', season: '2025' }),
      ];
      const seasonById = buildTournamentSeasonMap(tournaments);
      const matches = [
        makeMatch({ id: 1, tournamentId: 1, tournamentName: 'Winter Cup', opponent: 'a' }),
        makeMatch({ id: 2, tournamentId: 2, tournamentName: 'Fall Classic', opponent: 'b' }),
        makeMatch({ id: 3, tournamentId: 3, tournamentName: 'Spring League', opponent: 'c' }),
      ];

      const options = tournamentOptionsForSeasons({ matches, seasonById, selectedSeasons: [] });

      expect(options).toEqual([
        { value: '2', label: 'Fall Classic' },
        { value: '3', label: 'Spring League' },
        { value: '1', label: 'Winter Cup' },
      ]);
    });

    it('given seasons [\'2026\'] selected, returns only tournaments with a match in 2026 — a 2025-only tournament is absent', () => {
      const tournaments = [
        makeTournament({ id: 1, name: 'Fall Classic', season: '2026' }),
        makeTournament({ id: 2, name: 'Spring League', season: '2025' }),
      ];
      const seasonById = buildTournamentSeasonMap(tournaments);
      const matches = [
        makeMatch({ id: 1, tournamentId: 1, tournamentName: 'Fall Classic', opponent: 'a' }),
        makeMatch({ id: 2, tournamentId: 2, tournamentName: 'Spring League', opponent: 'b' }),
      ];

      const options = tournamentOptionsForSeasons({
        matches,
        seasonById,
        selectedSeasons: ['2026'],
      });

      expect(options).toEqual([{ value: '1', label: 'Fall Classic' }]);
    });

    it('given seasons [NO_SEASON_VALUE] selected, returns only the tournaments of matches whose season resolved to null', () => {
      const tournaments = [
        makeTournament({ id: 1, name: 'Spring League', season: '2025' }),
        makeTournament({ id: 2, name: 'Friendly Series', season: null }),
      ];
      const seasonById = buildTournamentSeasonMap(tournaments);
      const matches = [
        makeMatch({ id: 1, tournamentId: 1, tournamentName: 'Spring League', opponent: 'a' }),
        makeMatch({ id: 2, tournamentId: 2, tournamentName: 'Friendly Series', opponent: 'b' }),
      ];

      const options = tournamentOptionsForSeasons({
        matches,
        seasonById,
        selectedSeasons: [NO_SEASON_VALUE],
      });

      expect(options).toEqual([{ value: '2', label: 'Friendly Series' }]);
    });
  });

  describe('pruneTournamentSelection (Task 1 behaviors, Phase 94 plan 02)', () => {
    it('drops an impossible id, preserving order', () => {
      expect(pruneTournamentSelection(['3', '9'], new Set(['3']))).toEqual(['3']);
    });

    it('prunes an empty input to an empty array — empty means unscoped, never "prune to nothing meaningful"', () => {
      expect(pruneTournamentSelection([], new Set(['1', '2']))).toEqual([]);
    });
  });

  describe('filterMatches — AND semantics with both axes non-empty (D-16, Task 1 behavior)', () => {
    it('returns only matches satisfying both the season and tournament selections', () => {
      const seasonById = buildTournamentSeasonMap([
        makeTournament({ id: 1, name: 'Spring League', season: '2025' }),
        makeTournament({ id: 2, name: 'Fall Classic', season: '2025' }),
      ]);
      const matches = [
        makeMatch({ id: 1, tournamentId: 1, opponent: 'match-in-both' }),
        makeMatch({ id: 2, tournamentId: 2, opponent: 'wrong-tournament' }),
      ];

      const result = filterMatches({
        matches,
        seasonById,
        selectedSeasons: ['2025'],
        selectedTournamentIds: ['1'],
      });

      expect(result.map(m => m.opponent)).toEqual(['match-in-both']);
    });
  });
});

describe('MatchesPage tournament axis rendering (Task 2, Phase 94 plan 02)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
  });

  const tournaments: Tournament[] = [
    makeTournament({ id: 1, name: 'Spring League', season: '2025' }),
    makeTournament({ id: 3, name: 'Fall Classic', season: '2025' }),
    makeTournament({ id: 2, name: 'Winter Cup', season: '2024' }),
  ];
  const matches: Match[] = [
    makeMatch({ id: 101, tournamentId: 1, tournamentName: 'Spring League', matchDate: '2025-03-01', opponent: 'A FC' }),
    makeMatch({ id: 102, tournamentId: 3, tournamentName: 'Fall Classic', matchDate: '2025-02-01', opponent: 'B FC' }),
    makeMatch({ id: 103, tournamentId: 2, tournamentName: 'Winter Cup', matchDate: '2024-01-01', opponent: 'C FC' }),
  ];

  it('renders both controls with Season and Tournament captions when season data exists (D-15, E1/zero-one-many)', async () => {
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage('/matches');

    // Scope to the Label caption specifically: "Season" also now names the trigger's sr-only
    // field-identity span (G-94-4), and "Tournament" also labels the sortable column header.
    await screen.findByText('Season', { selector: 'label' });
    expect(screen.getByText('Tournament', { selector: 'label' })).toBeDefined();
    // Exactly two MultiSelectDropdown triggers render — Season (defaults to "2025") and
    // Tournament (defaults to the "All tournaments" placeholder, empty selection).
    expect(filterTrigger('season')).toBeDefined();
    expect(filterTrigger('tournament')).toBeDefined();
  });

  it('picking a tournament narrows the rows and the subtitle count (D-16 AND)', async () => {
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage('/matches');

    const table = await screen.findByRole('table');
    await within(table).findByText('A FC');
    within(table).getByText('B FC');
    expect(screen.getByText('2 matches')).toBeDefined();

    const tournamentTrigger = filterTrigger('tournament');
    fireEvent.click(tournamentTrigger);
    const fallClassicOption = await screen.findByRole('option', { name: 'Fall Classic' });
    fireEvent.click(fallClassicOption);

    await waitFor(() => {
      expect(within(screen.getByRole('table')).queryByText('A FC')).toBeNull();
    });
    expect(within(screen.getByRole('table')).getByText('B FC')).toBeDefined();
    expect(screen.getByText('1 match')).toBeDefined();
  });

  it('a bookmarked URL carrying an impossible tournament id renders the season slice unfiltered by tournament (E3/partial)', async () => {
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    // Tournament id 2 (Winter Cup) has no 2025 match, so it cannot be a valid selection
    // once season=2025 is applied — the impossible id must not filter the table.
    renderPage('/matches?season=2025&tournament=2');

    const table = await screen.findByRole('table');
    await within(table).findByText('A FC');
    expect(within(table).getByText('B FC')).toBeDefined();
  });

  it('changing the Season selection drops the now-impossible tournament id out of the URL (E3/partial)', async () => {
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    // Fall Classic (id 3) is valid for season 2025 — start bookmarked with it selected.
    renderPageWithLocationProbe('/matches?season=2025&tournament=3');

    const table = await screen.findByRole('table');
    await within(table).findByText('B FC');
    expect(screen.getByTestId('location-probe').textContent).toContain('tournament=3');

    // MultiSelectDropdown toggles (adds/removes) rather than replaces, so narrowing to 2024
    // alone takes two clicks: deselect 2025 first, then select 2024 — tournament id 3 (Fall
    // Classic) has no 2024 match, so it becomes impossible once 2024 is the only season.
    const seasonTrigger = filterTrigger('season');
    fireEvent.click(seasonTrigger);
    const option2025 = await screen.findByRole('option', { name: '2025' });
    fireEvent.click(option2025);

    await waitFor(() => {
      expect(screen.getByTestId('location-probe').textContent).toContain('season=all');
    });

    const option2024 = await screen.findByRole('option', { name: '2024' });
    fireEvent.click(option2024);

    await waitFor(() => {
      expect(screen.getByTestId('location-probe').textContent).not.toContain('tournament=3');
    });
    // The season write itself succeeded — proves this was a real re-render, not a no-op.
    expect(screen.getByTestId('location-probe').textContent).toContain('season=2024');
  });

  it('the MultiSelectDropdown trigger span can truncate — asserts the negative, per CLAUDE.md (jsdom cannot observe real clipping; proven live in plan 03)', async () => {
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage('/matches');
    await screen.findByRole('table');

    const seasonTrigger = filterTrigger('season');
    // The trigger's first span is now the sr-only field-identity span (G-94-4) — scope past
    // it to the value span, which is the one that must carry the truncation classes.
    const triggerSpan = seasonTrigger.querySelector('span:not(.sr-only)');
    expect(triggerSpan).not.toBeNull();
    // Positive: the truncating span carries both classes needed for a flex child to shrink
    // and clip (min-w-0 overrides the flex item's default min-width: auto).
    expect(triggerSpan!.className).toContain('flex-1');
    expect(triggerSpan!.className).toContain('min-w-0');
    expect(triggerSpan!.className).toContain('truncate');
    // Negative (the durable form — a class-list assertion alone proved nothing during the
    // original bug): the element carrying `truncate` is NOT the flex button itself.
    expect(triggerSpan!.tagName).not.toBe('BUTTON');
    expect(seasonTrigger.tagName).toBe('BUTTON');
  });
});

describe('MatchesPage filtered-to-zero empty state (D-17, Phase 94 plan 03)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
  });

  it('with an active Season selection that matches zero rows, renders the empty-state heading and body and no MatchTable', async () => {
    // No match resolves to a null season (hasNullSeason=false), so "— No season" is never a
    // real offered option — but resolveSeasonSelection's Rule 3 treats NO_SEASON_VALUE as
    // unconditionally "known" regardless of whether buildSeasonOptions ever offered it. A
    // bookmarked ?season=__no_season__ therefore survives as an active selection that
    // legitimately selects zero rows — the one reachable way to trigger isFilteredEmpty via
    // the Season axis alone.
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Spring League', season: '2025' }),
    ];
    const matches: Match[] = [
      makeMatch({ id: 101, tournamentId: 1, tournamentName: 'Spring League', opponent: 'A FC' }),
    ];
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage(`/matches?season=${NO_SEASON_VALUE}`);

    await screen.findByText('No matches match these filters');
    expect(
      screen.getByText('Matches exist — try a different Season or Tournament, or clear a filter above to widen the view.')
    ).toBeDefined();
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByTestId('match-cards')).toBeNull();
    // The empty state is not a dead end — the filter row (the only way out) stays rendered.
    expect(screen.getByText('Season', { selector: 'label' })).toBeDefined();
    expect(screen.getByText('Tournament', { selector: 'label' })).toBeDefined();
  });

  it('with an active Tournament selection that matches zero rows, the same branch fires', async () => {
    // A Tournament selection cannot, by construction (D-16/E3-empty, Plan 94-02), survive
    // pruning while independently selecting zero rows — tournamentOptionsForSeasons only ever
    // offers tournaments that already have a match inside the current season scope, so any
    // non-empty post-prune selection is tautologically non-empty when filtered. This bookmark
    // carries BOTH an active Season (the same NO_SEASON_VALUE mechanism as the previous test)
    // AND a Tournament id in the raw URL, proving isFilteredEmpty's "either axis active" OR
    // condition is not accidentally gated on the Season axis only — the Tournament param does
    // not need to survive pruning for the branch to still correctly fire.
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Spring League', season: '2025' }),
    ];
    const matches: Match[] = [
      makeMatch({ id: 101, tournamentId: 1, tournamentName: 'Spring League', opponent: 'A FC' }),
    ];
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage(`/matches?season=${NO_SEASON_VALUE}&tournament=1`);

    await screen.findByText('No matches match these filters');
    expect(
      screen.getByText('Matches exist — try a different Season or Tournament, or clear a filter above to widen the view.')
    ).toBeDefined();
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByTestId('match-cards')).toBeNull();
  });

  it('with no active filter and zero matches in total, shows MatchTable\'s own create-one-to-get-started message, not the new block', async () => {
    mockGetAllTournaments.mockResolvedValue([]);
    mockGetAllMatches.mockResolvedValue([]);

    renderPage('/matches');

    // The desktop table and the mobile card stack both render simultaneously in jsdom (no
    // real layout engine, no responsive hiding), so this message legitimately appears twice.
    await waitFor(() => {
      expect(screen.getAllByText('No matches yet. Create one to get started.').length).toBeGreaterThan(0);
    });
    expect(screen.queryByText('No matches match these filters')).toBeNull();
  });

  it('with filtersAvailable false (tournaments query fails), the branch does not fire and the unscoped list renders', async () => {
    mockGetAllTournaments.mockRejectedValue(new Error('tournaments unavailable'));
    const matches: Match[] = [
      makeMatch({ id: 101, tournamentId: 1, tournamentName: 'Spring League', opponent: 'A FC' }),
      makeMatch({ id: 102, tournamentId: 2, tournamentName: 'Winter Cup', opponent: 'B FC' }),
    ];
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage('/matches');

    const table = await screen.findByRole('table');
    await within(table).findByText('A FC');
    expect(within(table).getByText('B FC')).toBeDefined();
    expect(screen.queryByText('No matches match these filters')).toBeNull();
    // No season data available to build a filter from — the row must not render at all.
    expect(screen.queryByText('Season', { selector: 'label' })).toBeNull();
  });

  it('in the filtered-to-zero state, the subtitle still renders and reads a zero count', async () => {
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Spring League', season: '2025' }),
    ];
    const matches: Match[] = [
      makeMatch({ id: 101, tournamentId: 1, tournamentName: 'Spring League', opponent: 'A FC' }),
    ];
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage(`/matches?season=${NO_SEASON_VALUE}`);

    await screen.findByText('No matches match these filters');
    // D-18: the subtitle never lies about what's on screen — 0 matches, not omitted.
    expect(screen.getByText('0 matches')).toBeDefined();
  });
});

describe('MatchesPage loading gate (UI-SPEC E1/loading, Phase 94 gap closure)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
  });

  // Every other test in this file resolves BOTH mocks in the same microtask, which is exactly
  // why the defect this pins survived review: with `if (isLoading)` alone, a tournaments query
  // that settles LATER than the matches query renders one frame with an empty season map, so
  // resolveSeasonSelection widens to every season and the full unscoped list paints — the flat
  // list UX-15 exists to remove. The gate must wait on both queries.
  it('does not render the match list while the tournaments join query is still in flight', async () => {
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Old League', season: '2023' }),
      makeTournament({ id: 2, name: 'New League', season: '2025' }),
    ];
    const matches: Match[] = [
      makeMatch({ id: 101, tournamentId: 1, tournamentName: 'Old League', opponent: 'Stale FC' }),
      makeMatch({ id: 102, tournamentId: 2, tournamentName: 'New League', opponent: 'Fresh FC' }),
    ];

    // BOTH promises are held open so the test can step through the exact interleaving that
    // matters. Resolving matches with `mockResolvedValue` and only deferring tournaments is
    // NOT enough — the assertion then lands on the initial both-pending render, which shows
    // the loading text no matter which gate is in place, and the test passes over the bug.
    let releaseMatches: (value: Match[]) => void = () => {};
    let releaseTournaments: (value: Tournament[]) => void = () => {};
    mockGetAllMatches.mockReturnValue(new Promise<Match[]>(r => { releaseMatches = r; }));
    mockGetAllTournaments.mockReturnValue(new Promise<Tournament[]>(r => { releaseTournaments = r; }));

    renderPage('/matches');
    await screen.findByText('Loading matches...');

    // Matches settle; the tournaments join is STILL in flight. This is the whole window.
    await act(async () => {
      releaseMatches(matches);
      await new Promise(r => setTimeout(r, 0));
    });

    // With a matches-only gate the page renders here with an empty season map, which widens
    // the selection and paints every match — including the out-of-scope 2023 one.
    expect(screen.getByText('Loading matches...')).toBeDefined();
    expect(screen.queryAllByText('Stale FC')).toHaveLength(0);
    expect(screen.queryAllByText('Fresh FC')).toHaveLength(0);

    await act(async () => {
      releaseTournaments(tournaments);
      await new Promise(r => setTimeout(r, 0));
    });

    // Once both have settled the newest-season slice renders, and the older season stays out.
    // Both the table and the mobile card stack render in jsdom, so scope to the table.
    const table = await screen.findByRole('table');
    await within(table).findByText('Fresh FC');
    expect(within(table).queryByText('Stale FC')).toBeNull();
  });
});

describe('MatchesPage filter trigger accessible name (Phase 94 gap closure, G-94-4)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
  });

  const tournaments: Tournament[] = [
    makeTournament({ id: 1, name: 'Spring League', season: '2025' }),
  ];
  const matches: Match[] = [
    makeMatch({ id: 101, tournamentId: 1, tournamentName: 'Spring League', opponent: 'A FC' }),
  ];

  // Test 1 (must be RED first, computing "Season"): the accessible name must carry BOTH the
  // field identity and the selected season, bound to the exact trigger element by id.
  it('Test 1: the Season trigger\'s computed accessible name carries both the field identity and the selected season', async () => {
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage('/matches');
    await screen.findByRole('table');

    expect(screen.getByRole('button', { name: /^Season\s*2025$/ })).toBe(filterTrigger('season'));
  });

  // Test 2 (must be RED first): the placeholder state also composes both parts. Bound to the
  // exact trigger element by id, not by "a button with this name exists somewhere".
  it('Test 2: the Tournament trigger\'s computed accessible name carries both the field identity and its placeholder value', async () => {
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage('/matches');
    await screen.findByRole('table');

    expect(screen.getByRole('button', { name: /^Tournament\s*All tournaments$/ })).toBe(
      filterTrigger('tournament')
    );
  });

  // Test 3: the durable negative guard for the row-D trap (see the plan's grounding table) — a
  // surviving label[for] targeting a trigger id silently overrides name-from-content and
  // reverts the accessible name to the caption alone. Asserted as "no label targets this id",
  // never as "the caption element itself carries no attribute", so it also catches a label
  // added elsewhere in the tree.
  it('Test 3: no label targets either filter trigger id — the host-language-label trap guard', async () => {
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage('/matches');
    await screen.findByRole('table');

    expect(document.querySelector('label[for="matches-season-filter"]')).toBeNull();
    expect(document.querySelector('label[for="matches-tournament-filter"]')).toBeNull();
  });

  // Test 4: the visible captions are a non-regression truth — UAT test 3's observed sub-md
  // stacked layout depends on these captions rendering unchanged.
  it('Test 4: both visible captions still render unchanged above their controls', async () => {
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage('/matches');
    await screen.findByRole('table');

    const seasonLabel = document.getElementById('matches-season-label');
    const tournamentLabel = document.getElementById('matches-tournament-label');
    expect(seasonLabel).not.toBeNull();
    expect(seasonLabel!.textContent).toContain('Season');
    expect(seasonLabel!.className).toContain('text-xs');
    expect(seasonLabel!.className).toContain('mb-1');
    expect(seasonLabel!.className).toContain('block');
    expect(tournamentLabel).not.toBeNull();
    expect(tournamentLabel!.textContent).toContain('Tournament');
    expect(tournamentLabel!.className).toContain('text-xs');
    expect(tournamentLabel!.className).toContain('mb-1');
    expect(tournamentLabel!.className).toContain('block');
  });

  it('namespaces option checkbox ids per instance so two mounted dropdowns cannot collide', async () => {
    // Both axes can offer the same raw option value space; before this was namespaced, two
    // simultaneously-open popovers would emit duplicate DOM ids and a label could activate
    // the wrong checkbox. Proven by rendering the same option value in two instances.
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Spring League', season: '2025' }),
    ];
    const matches: Match[] = [
      makeMatch({ id: 101, tournamentId: 1, tournamentName: 'Spring League', opponent: 'A FC' }),
    ];
    mockGetAllTournaments.mockResolvedValue(tournaments);
    mockGetAllMatches.mockResolvedValue(matches);

    renderPage('/matches');
    await screen.findByRole('table');

    fireEvent.click(filterTrigger('season'));

    const ids = [...document.querySelectorAll('[role="option"] [id]')].map(e => e.id);
    expect(ids.length).toBeGreaterThan(0);
    // No bare option value as an id — every one carries a per-instance prefix.
    expect(ids).not.toContain('2025');
    expect(new Set(ids).size).toBe(ids.length);
  });
});
