import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';
import { MatchesPage } from './MatchesPage';
import { resolveBackTarget } from './MatchDetailPage';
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
