import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TournamentPage } from './TournamentPage';
import { ApiError } from '@/api/client';
import type { Tournament } from '@/types/tournament';

// --- Router mock: configurable search params + a capturing Navigate stub ----
// TournamentPage only reads useSearchParams and (on D-13's no-auth path) renders
// <Navigate>; TournamentTable/TournamentForm own every other react-router-dom call
// and are stubbed below, so nothing else from this module is needed here.
let mockSearch = new URLSearchParams('');
vi.mock('react-router-dom', () => ({
  useSearchParams: () => [mockSearch],
  Navigate: ({ to }: { to: string }) => <div data-testid="navigate-stub" data-to={to} />,
}));

// --- Auth mocks: default to token (public) world -----------------------------
let mockUser: { username: string } | null = null;
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: mockUser, isLoading: false, setUser: vi.fn() }),
}));
vi.mock('@/hooks/useCanWrite', () => ({
  useCanWrite: () => false,
}));

// --- Child-component stubs (keep TournamentPage's own branching the thing
// under test, not TournamentTable/TournamentForm/AppNav/PlayerViewHeader's
// internals — mirrors TournamentDetailPage.test.tsx's LeagueStandingsTable/
// CupBracketSection stubbing style) --------------------------------------
vi.mock('@/components/layout/AppNav', () => ({
  AppNav: () => <div data-testid="app-nav-stub" />,
}));
vi.mock('@/features/player-view/PlayerViewHeader', () => ({
  PlayerViewHeader: ({ playerName }: { playerName: string }) => (
    <div data-testid="player-view-header-stub">{playerName}</div>
  ),
}));
vi.mock('./TournamentTable', () => ({
  TournamentTable: ({ tournaments }: { tournaments: Tournament[] }) => (
    <div data-testid="tournament-table-stub">
      {tournaments.map(t => <div key={t.id}>{t.name}</div>)}
    </div>
  ),
}));
vi.mock('./TournamentForm', () => ({
  TournamentForm: () => null,
}));

// --- API mocks ----------------------------------------------------------
vi.mock('@/api/tournaments', () => ({
  tournamentsApi: { getAll: vi.fn() },
}));
vi.mock('@/api/playerView', () => ({
  playerViewApi: { getTournaments: vi.fn(), getStats: vi.fn() },
}));

import { tournamentsApi } from '@/api/tournaments';
import { playerViewApi } from '@/api/playerView';

const mockGetAll = tournamentsApi.getAll as ReturnType<typeof vi.fn>;
const mockGetTournaments = playerViewApi.getTournaments as ReturnType<typeof vi.fn>;
const mockGetStats = playerViewApi.getStats as ReturnType<typeof vi.fn>;

function makeTournament(id: number, name: string): Tournament {
  return {
    id,
    name,
    format: 'LEAGUE',
    season: '2026',
    startDate: null,
    endDate: null,
    gameDuration: null,
    squadSize: null,
    isActive: false,
    hasMatches: false,
  };
}

function makeIdentity() {
  return {
    player: { id: 42, name: 'Test Player', jerseyNumber: 7, photoUrl: null },
    appearances: 0,
    goals: 0,
    assists: 0,
    minutesPlayed: 0,
    positionBreakdown: [],
  };
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TournamentPage />
    </QueryClientProvider>,
  );
}

describe('TournamentPage dual-auth branching (93-01 VIEW-07)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = null;
    mockSearch = new URLSearchParams('');
  });

  it('D-13: no session and no token redirects to /login, never a dead-end message', () => {
    renderPage();

    const nav = screen.getByTestId('navigate-stub');
    expect(nav.dataset.to).toBe('/login');
    expect(screen.queryByText(/valid player link/i)).toBeNull();
  });

  it('D-01: a token with a scoped list of two tournaments renders both names, not the empty state', async () => {
    mockSearch = new URLSearchParams('token=abc123');
    mockGetStats.mockResolvedValue(makeIdentity());
    mockGetTournaments.mockResolvedValue([
      makeTournament(1, 'Played In Cup'),
      makeTournament(2, 'Another Tournament'),
    ]);
    renderPage();

    expect(await screen.findByText('Played In Cup')).toBeTruthy();
    expect(screen.getByText('Another Tournament')).toBeTruthy();
    expect(screen.queryByText('No tournaments yet')).toBeNull();
  });

  it('D-03: a token with an empty scoped list renders the empty-state box, not TournamentTable', async () => {
    mockSearch = new URLSearchParams('token=abc123');
    mockGetStats.mockResolvedValue(makeIdentity());
    mockGetTournaments.mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText('No tournaments yet')).toBeTruthy();
    expect(screen.getByText('Check back after your first match.')).toBeTruthy();
    // TournamentTable (and therefore its own manager-oriented empty copy) never rendered.
    expect(screen.queryByTestId('tournament-table-stub')).toBeNull();
    expect(screen.queryByText(/Create one to get started/i)).toBeNull();
  });

  it('D-13: a token whose identity query rejects with EXPIRED renders the expired copy', async () => {
    mockSearch = new URLSearchParams('token=abc123');
    mockGetStats.mockRejectedValue(new ApiError(401, 'EXPIRED'));
    mockGetTournaments.mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText('This link has expired. Ask your manager for a new one.')).toBeTruthy();
  });

  it('E3/error: a token-mode list-query rejection renders the non-actionable copy, not the manager copy', async () => {
    mockSearch = new URLSearchParams('token=abc123');
    mockGetStats.mockResolvedValue(makeIdentity());
    mockGetTournaments.mockRejectedValue(new Error('network down'));
    renderPage();

    expect(await screen.findByText("Couldn't load tournaments. Please try again later.")).toBeTruthy();
    expect(screen.queryByText(/Is the backend running/i)).toBeNull();
  });

  it('a manager session renders AppNav, and the token-mode header is absent', async () => {
    mockUser = { username: 'manager' };
    mockGetAll.mockResolvedValue([]);
    renderPage();

    expect(await screen.findByTestId('app-nav-stub')).toBeTruthy();
    expect(screen.queryByTestId('player-view-header-stub')).toBeNull();
  });
});
