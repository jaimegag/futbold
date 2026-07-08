import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TournamentDetailPage } from './TournamentDetailPage';
import type { Tournament } from '@/types/tournament';

// --- Router mock: fixed tournament id in the path ---------------------------
vi.mock('react-router-dom', () => ({
  useParams: () => ({ id: '1' }),
  useNavigate: () => vi.fn(),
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
