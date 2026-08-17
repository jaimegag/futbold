import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TournamentDetailPage } from './TournamentDetailPage';
import type { Tournament } from '@/types/tournament';
import { within } from '@testing-library/react';
import type { Match } from '@/types/match';
import * as useCanWriteModule from '@/hooks/useCanWrite';

// --- Router mock: fixed tournament id in the path ---------------------------
// useLocation is required because this page renders the real MatchTable (UX-10),
// which now calls useLocation() to record its navigation origin.
vi.mock('react-router-dom', () => ({
  useParams: () => ({ id: '1' }),
  useNavigate: () => vi.fn(),
  useLocation: () => ({ pathname: '/tournaments/1', state: null }),
  Link: ({ children }: { children?: ReactNode }) => <a>{children}</a>,
}));

// --- Auth mock --------------------------------------------------------------
vi.mock('@/hooks/useCanWrite', () => ({
  useCanWrite: () => false,
}));

// --- Child-component stubs (keep their internal queries from firing) ---------
vi.mock('./LeagueStandingsTable', () => ({
  LeagueStandingsTable: () => <div data-testid="standings-stub" />,
}));
vi.mock('./CupBracketSection', () => ({
  CupBracketSection: () => <div data-testid="bracket-stub" />,
}));

// --- API mocks --------------------------------------------------------------
vi.mock('@/api/tournaments', () => ({
  tournamentsApi: { getById: vi.fn() },
}));
vi.mock('@/api/matches', () => ({
  matchesApi: { getAll: vi.fn() },
}));

import { tournamentsApi } from '@/api/tournaments';
import { matchesApi } from '@/api/matches';

const mockGetById = tournamentsApi.getById as ReturnType<typeof vi.fn>;
const mockGetAll = matchesApi.getAll as ReturnType<typeof vi.fn>;

function makeTournament(format: 'LEAGUE' | 'CUP'): Tournament {
  return {
    id: 1,
    name: 'Test Tournament',
    format,
    season: null,
    startDate: null,
    endDate: null,
    gameDuration: null,
  };
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TournamentDetailPage />
    </QueryClientProvider>,
  );
}

describe('TournamentDetailPage section order (UX-08)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAll.mockResolvedValue([]);
  });

  it('LEAGUE: renders the League Standings heading before the Matches heading', async () => {
    mockGetById.mockResolvedValue(makeTournament('LEAGUE'));
    renderPage();

    const standings = await screen.findByRole('heading', { name: 'League Standings' });
    const matches = screen.getByRole('heading', { name: 'Matches' });

    // League Standings must precede Matches in document order.
    expect(
      standings.compareDocumentPosition(matches) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('CUP: renders the Matches heading before the Cup Bracket heading and no League Standings', async () => {
    mockGetById.mockResolvedValue(makeTournament('CUP'));
    renderPage();

    const matches = await screen.findByRole('heading', { name: 'Matches' });
    const bracket = screen.getByRole('heading', { name: 'Cup Bracket' });

    // Matches must precede Cup Bracket in document order.
    expect(
      matches.compareDocumentPosition(bracket) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    // No League Standings section for cups.
    expect(screen.queryByText('League Standings')).toBeNull();
  });
});

// --- D-06/D-07/D-08/D-09/D-17: the reused <MatchTable> on tournament detail -------------
function makeMatch(overrides: Partial<Match> & { id: number; matchDate: string | null; opponent: string }): Match {
  return {
    tournamentId: 1,
    tournamentName: 'Test Tournament',
    venue: null,
    homeAway: 'HOME',
    status: 'COMPLETED',
    goalsFor: 2,
    goalsAgainst: 1,
    penaltyFor: null,
    penaltyAgainst: null,
    round: null,
    result: 'W',
    ...overrides,
  };
}

describe('TournamentDetailPage matches list on <MatchTable> (D-06/D-07/D-08/D-09/D-17)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetById.mockResolvedValue(makeTournament('LEAGUE'));
    mockGetAll.mockResolvedValue([
      makeMatch({ id: 201, matchDate: '2025-03-01', opponent: 'Northside United' }),
      makeMatch({ id: 202, matchDate: '2025-04-15', opponent: 'Riverbend FC', result: 'L', goalsFor: 0, goalsAgainst: 2 }),
    ]);
  });

  it('renders the matches table with an Opponent column', async () => {
    renderPage();

    const table = await screen.findByRole('table');
    expect(within(table).getByRole('columnheader', { name: /opponent/i })).toBeTruthy();
  });

  it('D-07: does not render a Tournament column — every row shares this tournament', async () => {
    renderPage();

    const table = await screen.findByRole('table');
    expect(within(table).queryByRole('columnheader', { name: /tournament/i })).toBeNull();
  });

  it('D-08: renders no Actions column and no Delete button, even though useCanWrite is mocked false here', async () => {
    renderPage();

    const table = await screen.findByRole('table');
    expect(within(table).queryByRole('columnheader', { name: /actions/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /Delete match vs/i })).toBeNull();
  });

  it('D-08: hideActions suppresses the Delete button even when useCanWrite is mocked true (T-75-05-01)', async () => {
    const spy = vi.spyOn(useCanWriteModule, 'useCanWrite').mockReturnValue(true);
    try {
      renderPage();

      const table = await screen.findByRole('table');
      expect(within(table).queryByRole('columnheader', { name: /actions/i })).toBeNull();
      expect(screen.queryByRole('button', { name: /Delete match vs/i })).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });

  it('D-17: renders the mobile card-stack (match-cards) inherited automatically from MatchTable', async () => {
    renderPage();

    expect(await screen.findByTestId('match-cards')).toBeTruthy();
  });

  it('D-09: the Date column header defaults to descending sort and carries a focusable button', async () => {
    renderPage();

    const table = await screen.findByRole('table');
    const headers = within(table).getAllByRole('columnheader');
    const dateHeader = headers.find(h => /date/i.test(h.textContent ?? ''));
    expect(dateHeader?.getAttribute('aria-sort')).toBe('descending');
    expect(dateHeader?.querySelector('button')).toBeTruthy();
  });
});
