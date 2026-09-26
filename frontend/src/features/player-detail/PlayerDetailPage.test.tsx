import type { ReactNode } from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PlayerDetailPage } from './PlayerDetailPage';
import type { StatsResponse, MatchHistoryResponse } from '@/api/playerView';

// --- Router mock: a player id in the path, configurable search params -------
// Link/NavLink/useNavigate are needed because the manager layout renders <AppNav />.
let mockSearch = new URLSearchParams('');
vi.mock('react-router-dom', () => ({
  useParams: () => ({ id: '1' }),
  useSearchParams: () => [mockSearch],
  useNavigate: () => vi.fn(),
  // NavLink/Link may receive className as a function (NavLink) — drop it so React
  // doesn't warn about a function prop on a plain <a>.
  Link: ({ children }: { children?: ReactNode }) => <a>{children}</a>,
  NavLink: ({ children }: { children?: ReactNode }) => <a>{children}</a>,
}));

// --- Auth mocks: default to token (public) layout ---------------------------
let mockUser: { username: string } | null = null;
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: mockUser, isLoading: false, setUser: vi.fn() }),
}));
vi.mock('@/hooks/useCanWrite', () => ({
  useCanWrite: () => false,
}));

// --- API mocks --------------------------------------------------------------
vi.mock('@/api/playerView', () => ({
  playerViewApi: {
    getManagerStats: vi.fn(),
    getStats: vi.fn(),
    getMatchHistory: vi.fn(),
    getManagerMatchHistory: vi.fn(),
    getSeasons: vi.fn(() => Promise.resolve([])),
    getTournaments: vi.fn(() => Promise.resolve([])),
  },
}));
vi.mock('@/api/players', () => ({
  playersApi: { getById: vi.fn(() => Promise.resolve({ id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, active: true })) },
}));
vi.mock('@/api/stats', () => ({
  statsApi: {
    getSeasons: vi.fn(() => Promise.resolve([])),
    getPlayerStatBreakdown: vi.fn(() => Promise.resolve([])),
    getPositionBreakdown: vi.fn(() => Promise.resolve([])),
  },
}));
vi.mock('@/api/tournaments', () => ({
  tournamentsApi: { getAll: vi.fn(() => Promise.resolve([])) },
}));

import { playerViewApi } from '@/api/playerView';

const mockApi = playerViewApi as unknown as {
  getStats: ReturnType<typeof vi.fn>;
  getManagerStats: ReturnType<typeof vi.fn>;
  getMatchHistory: ReturnType<typeof vi.fn>;
  getManagerMatchHistory: ReturnType<typeof vi.fn>;
};

const PLAYER = { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, positions: ['ST'] };

function makeStats(): StatsResponse {
  return {
    player: PLAYER,
    appearances: 10,
    goals: 5,
    assists: 3,
    minutesPlayed: 900,
    positionBreakdown: [],
  };
}

function makeHistory(): MatchHistoryResponse {
  return {
    player: PLAYER,
    matches: [
      {
        matchId: 1,
        matchDate: '2024-06-01',
        opponent: 'Rivals FC',
        result: 'W',
        goalsFor: 2,
        goalsAgainst: 1,
        penaltyFor: null,
        penaltyAgainst: null,
        playerGoals: 1,
        playerAssists: 0,
        playerMinutes: 90,
        positionMinutes: [],
        events: [],
      },
    ],
  };
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['stats-seasons'], []);
  client.setQueryData(['tournaments'], []);
  return render(
    <QueryClientProvider client={client}>
      <PlayerDetailPage />
    </QueryClientProvider>,
  );
}

describe('PlayerDetailPage view navigation (UX-07)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // jsdom does not implement scrollIntoView — stub it so the open effect can call it.
    Element.prototype.scrollIntoView = vi.fn();
    mockSearch = new URLSearchParams('token=abc123');
    mockUser = null;
    mockApi.getStats.mockResolvedValue(makeStats());
    mockApi.getMatchHistory.mockResolvedValue(makeHistory());
    mockApi.getManagerStats.mockResolvedValue(makeStats());
    mockApi.getManagerMatchHistory.mockResolvedValue(makeHistory());
  });

  it('token layout: lands on Card view by default, not Stats', async () => {
    renderPage();
    // Labeled toggle exposes both options
    expect(await screen.findByRole('tab', { name: 'Card' })).toBeDefined();
    expect(screen.getByRole('tab', { name: 'Stats' })).toBeDefined();
    // Card tab is the active one on load
    const cardTab = screen.getByRole('tab', { name: 'Card' });
    expect(cardTab.getAttribute('data-state')).toBe('active');
  });

  it('manager layout: also lands on Card view by default', async () => {
    mockUser = { username: 'manager' };
    mockSearch = new URLSearchParams('');
    renderPage();
    const cardTab = await screen.findByRole('tab', { name: 'Card' });
    expect(cardTab.getAttribute('data-state')).toBe('active');
  });

  it('clicking the Stats toggle switches the active view to Stats', async () => {
    renderPage();
    const statsTab = await screen.findByRole('tab', { name: 'Stats' });
    // Radix Tabs triggers activate on pointer-down in jsdom; fire the full sequence.
    fireEvent.pointerDown(statsTab, { button: 0, ctrlKey: false });
    fireEvent.mouseDown(statsTab, { button: 0 });
    fireEvent.click(statsTab);
    await waitFor(() => {
      expect(statsTab.getAttribute('data-state')).toBe('active');
    });
    // StatsTab content (its labeled stats) is now visible
    expect(screen.getByText('Assists')).toBeDefined();
  });

  it('Match History is collapsed by default and expands/collapses inline without hiding the view', async () => {
    renderPage();
    const historyBtn = await screen.findByRole('button', { name: /Match History/i });
    // Collapsed by default — the match row is not rendered
    expect(screen.queryByText(/vs Rivals FC/)).toBeNull();

    // Expand
    fireEvent.click(historyBtn);
    expect(await screen.findByText(/vs Rivals FC/)).toBeDefined();
    // The Card/Stats toggle is still present (view not replaced)
    expect(screen.getByRole('tab', { name: 'Card' })).toBeDefined();
    // A 'Match History' heading labels the expanded section for post-scroll context
    expect(screen.getByRole('heading', { name: 'Match History' })).toBeDefined();
    // The section scrolls into view on open so mobile users see it appear
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();

    // Collapse again
    fireEvent.click(historyBtn);
    await waitFor(() => {
      expect(screen.queryByText(/vs Rivals FC/)).toBeNull();
    });
  });

  it('shows an error message in the Match History section when the history query fails', async () => {
    mockApi.getMatchHistory.mockRejectedValue(new Error('boom'));
    renderPage();
    const historyBtn = await screen.findByRole('button', { name: /Match History/i });
    fireEvent.click(historyBtn);
    expect(await screen.findByText(/Could not load match history/i)).toBeDefined();
  });

  it("token layout: the player name is the page's only h1 (VIEW-10, D-02)", async () => {
    renderPage();
    await screen.findByRole('heading', { level: 1, name: 'Test Player' });
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });
});
