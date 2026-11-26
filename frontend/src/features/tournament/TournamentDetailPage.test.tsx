import type { ReactNode } from 'react';
import { render, screen, within, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TournamentDetailPage } from './TournamentDetailPage';
import { ApiError } from '@/api/client';
import type { Tournament, BracketResponse } from '@/types/tournament';
import type { Match } from '@/types/match';
import type { AggregateStat } from '@/types/stats';
import * as useCanWriteModule from '@/hooks/useCanWrite';
import { TOP_PERFORMERS_EMPTY_COPY } from '@/features/stats/TopPerformersTable';

// --- Router mock: fixed tournament id in the path + configurable search params ----
// useLocation is required because this page renders the real MatchTable (UX-10),
// which now calls useLocation() to record its navigation origin. Navigate captures
// its target so D-13's /login redirect can be asserted without a real router.
// useNavigate returns a shared captured spy (mockNavigate) rather than a fresh vi.fn()
// per call, so 93-03's cross-site case can assert an inert row click leaves it uncalled.
let mockSearch = new URLSearchParams('');
const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
  useParams: () => ({ id: '1' }),
  useSearchParams: () => [mockSearch],
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/tournaments/1', state: null }),
  Navigate: ({ to }: { to: string }) => <div data-testid="navigate-stub" data-to={to} />,
  Link: ({ children, to }: { children?: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

// --- Auth mocks: default to a manager session (mirrors the pre-93-02 behavior,
// when this page lived behind ProtectedRoute) -------------------------------
let mockUser: { username: string } | null = { username: 'manager' };
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: mockUser, isLoading: false, setUser: vi.fn() }),
}));
vi.mock('@/hooks/useCanWrite', () => ({
  useCanWrite: () => false,
}));

// --- Child-component stubs (keep their internal queries from firing) ---------
// CupBracketSection is deliberately NOT stubbed (93-03 Task 3): it is the real component in
// every test in this file, so the one CUP-format fixture below exercises it directly rather
// than through a stand-in, and the cross-site case at the end of this file can assert on its
// real rendered output alongside the real MatchTable.
// The stub records the `token` prop it was handed so WR-01 can be asserted at the seam that
// actually matters: this component branches its OWN query on token presence, so what the page
// passes here decides which endpoint a manager reads from.
vi.mock('./LeagueStandingsTable', () => ({
  LeagueStandingsTable: ({ token }: { token?: string | null }) => (
    <div data-testid="standings-stub" data-token={token ?? ''} />
  ),
}));
vi.mock('@/components/layout/AppNav', () => ({
  AppNav: () => <div data-testid="app-nav-stub" />,
}));
vi.mock('@/features/player-view/PlayerViewHeader', () => ({
  PlayerViewHeader: ({
    playerName,
    navLink,
  }: {
    playerName: string;
    navLink?: { label: string; href: string };
  }) => (
    <div data-testid="player-view-header-stub">
      {playerName}
      {navLink && <a href={navLink.href}>{navLink.label}</a>}
    </div>
  ),
}));

// --- API mocks --------------------------------------------------------------
// getBracket/deleteExternalMatch/updateExternalMatch/createExternalMatch are needed because
// CupBracketSection now renders for real (see the note above) whenever a CUP-format
// tournament fixture is used, both here and in the cross-site case at the end of this file.
vi.mock('@/api/tournaments', () => ({
  tournamentsApi: {
    getById: vi.fn(),
    getBracket: vi.fn(),
    deleteExternalMatch: vi.fn(),
    updateExternalMatch: vi.fn(),
    createExternalMatch: vi.fn(),
  },
}));
vi.mock('@/api/matches', () => ({
  matchesApi: { getAll: vi.fn() },
}));
vi.mock('@/api/playerView', () => ({
  playerViewApi: {
    getStats: vi.fn(),
    getTournamentDetail: vi.fn(),
    getTournamentMatches: vi.fn(),
    getTournamentBracket: vi.fn(),
    getTournamentTopPerformers: vi.fn(() => Promise.resolve([])),
  },
}));
// 142: the factory default keeps every existing describe on a resolved empty list (Vitest 4's
// mockReset restores the implementation passed to vi.fn(impl)).
vi.mock('@/api/stats', () => ({
  statsApi: { getAggregateStats: vi.fn(() => Promise.resolve([])) },
}));

import { tournamentsApi } from '@/api/tournaments';
import { matchesApi } from '@/api/matches';
import { playerViewApi } from '@/api/playerView';
import { statsApi } from '@/api/stats';

const mockGetById = tournamentsApi.getById as ReturnType<typeof vi.fn>;
const mockGetBracket = tournamentsApi.getBracket as ReturnType<typeof vi.fn>;
const mockGetAll = matchesApi.getAll as ReturnType<typeof vi.fn>;
const mockGetStats = playerViewApi.getStats as ReturnType<typeof vi.fn>;
const mockGetTournamentDetail = playerViewApi.getTournamentDetail as ReturnType<typeof vi.fn>;
const mockGetTournamentMatches = playerViewApi.getTournamentMatches as ReturnType<typeof vi.fn>;
const mockGetTournamentBracket = playerViewApi.getTournamentBracket as ReturnType<typeof vi.fn>;
const mockGetTournamentTopPerformers = playerViewApi.getTournamentTopPerformers as ReturnType<typeof vi.fn>;
const mockGetAggregateStats = statsApi.getAggregateStats as ReturnType<typeof vi.fn>;

function makeTournament(format: 'LEAGUE' | 'CUP'): Tournament {
  return {
    id: 1,
    name: 'Test Tournament',
    format,
    season: null,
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
      <TournamentDetailPage />
    </QueryClientProvider>,
  );
}

describe('TournamentDetailPage section order (UX-08)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = { username: 'manager' };
    mockSearch = new URLSearchParams('');
    mockGetAll.mockResolvedValue([]);
    // CupBracketSection now renders for real (93-03) — give the CUP-format test below a
    // resolved, empty bracket so it doesn't hang on "Loading bracket...".
    mockGetBracket.mockResolvedValue({ rounds: [] });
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
    mockUser = { username: 'manager' };
    mockSearch = new URLSearchParams('');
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

// --- 93-02 dual-auth branching (VIEW-08) -------------------------------------
describe('TournamentDetailPage dual-auth branching (93-02 VIEW-08)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = null;
    mockSearch = new URLSearchParams('');
  });

  it('token mode renders from the token endpoints and does not call matchesApi.getAll', async () => {
    mockSearch = new URLSearchParams('token=abc123');
    mockGetStats.mockResolvedValue(makeIdentity());
    mockGetTournamentDetail.mockResolvedValue(makeTournament('LEAGUE'));
    mockGetTournamentMatches.mockResolvedValue([
      makeMatch({ id: 301, matchDate: '2025-05-01', opponent: 'Token Rivals' }),
    ]);
    renderPage();

    expect(await screen.findByRole('heading', { name: 'League Standings' })).toBeTruthy();
    expect(mockGetTournamentDetail).toHaveBeenCalledWith('abc123', 1);
    expect(mockGetTournamentMatches).toHaveBeenCalledWith('abc123', 1);
    expect(mockGetAll).not.toHaveBeenCalled();
    expect(screen.getByTestId('player-view-header-stub')).toBeTruthy();
    expect(screen.queryByTestId('app-nav-stub')).toBeNull();
  });

  it('neither session nor token renders the /login redirect, never a dead-end paragraph', () => {
    renderPage();

    const nav = screen.getByTestId('navigate-stub');
    expect(nav.dataset.to).toBe('/login');
    expect(screen.queryByText(/valid player link/i)).toBeNull();
  });

  it('an identity query rejecting with INVALID_TOKEN renders the invalid-link copy', async () => {
    mockSearch = new URLSearchParams('token=abc123');
    mockGetStats.mockRejectedValue(new ApiError(401, 'INVALID_TOKEN'));
    renderPage();

    expect(
      await screen.findByText('This player link is invalid. Ask your manager for a new one.'),
    ).toBeTruthy();
  });

  it('the tournaments back link carries the token in token mode, and does not in manager mode', async () => {
    mockSearch = new URLSearchParams('token=abc123');
    mockGetStats.mockResolvedValue(makeIdentity());
    mockGetTournamentDetail.mockResolvedValue(makeTournament('LEAGUE'));
    mockGetTournamentMatches.mockResolvedValue([]);
    renderPage();

    const backLink = await screen.findByText('← Tournaments');
    expect(backLink.closest('a')?.getAttribute('href')).toBe('/tournaments?token=abc123');
  });

  it('the tournaments back link does not carry a token in manager mode', async () => {
    mockUser = { username: 'manager' };
    mockGetById.mockResolvedValue(makeTournament('LEAGUE'));
    mockGetAll.mockResolvedValue([]);
    renderPage();

    const backLink = await screen.findByText('← Tournaments');
    expect(backLink.closest('a')?.getAttribute('href')).toBe('/tournaments');
  });
});

// --- 93-03 VIEW-09: one whole-page render proves all three sites at once ----------------
// Real MatchTable AND real CupBracketSection, not stubs — Phase 87 shipped a broken render
// behind a green positive assertion for an entire phase; the per-component suites already
// cover the branches, so this case exists solely to catch a missed thread between the page
// and its two children (CLAUDE.md calibration rule 3: proportionate, two cases, not a matrix).
describe('TournamentDetailPage session-wins token precedence (WR-01)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
  });

  // WR-01: a logged-in manager can land on this URL with a stray ?token= by accident — e.g.
  // opening a player's share link in the same tab. The child components branch their own
  // queries on token presence alone while their mutations invalidate the SESSION key, so
  // forwarding the raw param silently reroutes their reads and leaves stale UI after an edit.
  it('a manager with a stray ?token= is NOT handed the token — the session wins', async () => {
    mockUser = { username: 'manager' };
    mockSearch = new URLSearchParams('token=stray-token-abc');
    mockGetById.mockResolvedValue(makeTournament('LEAGUE'));
    mockGetAll.mockResolvedValue([]);

    renderPage();

    const stub = await screen.findByTestId('standings-stub');
    expect(stub.getAttribute('data-token')).toBe('');
    // The manager path must still be the one that ran.
    expect(mockGetById).toHaveBeenCalled();
    expect(mockGetTournamentDetail).not.toHaveBeenCalled();
  });

  it('token mirror: with no session the same token IS forwarded, proving the negative is not vacuous', async () => {
    mockUser = null;
    mockSearch = new URLSearchParams('token=stray-token-abc');
    mockGetStats.mockResolvedValue(makeIdentity());
    mockGetTournamentDetail.mockResolvedValue(makeTournament('LEAGUE'));
    mockGetTournamentMatches.mockResolvedValue([]);

    renderPage();

    const stub = await screen.findByTestId('standings-stub');
    expect(stub.getAttribute('data-token')).toBe('stray-token-abc');
  });
});

describe('TournamentDetailPage cross-site inert render (93-03 VIEW-09)', () => {
  function bracketFixture(): BracketResponse {
    return {
      rounds: [
        {
          roundName: 'FINAL',
          matches: [
            {
              id: 1,
              type: 'OUR_MATCH',
              homeTeam: 'My Team',
              awayTeam: 'Rivals FC',
              homeScore: 2,
              awayScore: 1,
              homePenalty: null,
              awayPenalty: null,
              isOurTeamHome: true,
              matchId: 99,
            },
          ],
        },
      ],
    };
  }

  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
  });

  it('token mode: a cup tournament with a completed round-labeled match and a populated bracket renders zero match-detail anchors, and a row click does not navigate', async () => {
    mockUser = null;
    mockSearch = new URLSearchParams('token=abc123');
    mockGetStats.mockResolvedValue(makeIdentity());
    mockGetTournamentDetail.mockResolvedValue(makeTournament('CUP'));
    mockGetTournamentMatches.mockResolvedValue([
      makeMatch({ id: 401, matchDate: '2025-06-01', opponent: 'Cross Site FC', round: 'FINAL' }),
    ]);
    mockGetTournamentBracket.mockResolvedValue(bracketFixture());

    const { container } = renderPage();

    // Both sites must actually be populated before the negative assertion below means anything.
    expect(await screen.findByRole('heading', { name: 'Cup Bracket' })).toBeTruthy();
    const table = screen.getByRole('table');
    expect(within(table).getByText('Cross Site FC')).toBeTruthy();
    expect(await screen.findByText('Rivals FC')).toBeTruthy();

    expect(container.querySelectorAll('a[href*="/matches/"]')).toHaveLength(0);

    fireEvent.click(within(table).getAllByRole('row')[1]);
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('manager mode mirror: the same fixture renders at least one match-detail anchor, proving the negative case above is not vacuous', async () => {
    mockUser = { username: 'manager' };
    mockSearch = new URLSearchParams('');
    mockGetById.mockResolvedValue(makeTournament('CUP'));
    mockGetAll.mockResolvedValue([
      makeMatch({ id: 401, matchDate: '2025-06-01', opponent: 'Cross Site FC', round: 'FINAL' }),
    ]);
    mockGetBracket.mockResolvedValue(bracketFixture());

    const { container } = renderPage();

    expect(await screen.findByRole('heading', { name: 'Cup Bracket' })).toBeTruthy();
    expect(await screen.findByText('Rivals FC')).toBeTruthy();

    expect(container.querySelectorAll('a[href*="/matches/"]').length).toBeGreaterThan(0);
  });

  // Found by the 93-04 browser pass, not by any existing assertion: the Cup Bracket subtitle
  // sat outside CupBracketSection and was never gated, so a read-only viewer with no add
  // control was still told to "Add other teams' bracket results below". Asserted as an
  // absence, with a canWrite mirror so the negative cannot pass vacuously.
  const WRITE_INVITE = /Add other teams' bracket results below/;

  it("token mode: the Cup Bracket heading renders but its write-inviting subtitle does not", async () => {
    mockUser = null;
    mockSearch = new URLSearchParams('token=abc123');
    mockGetStats.mockResolvedValue(makeIdentity());
    mockGetTournamentDetail.mockResolvedValue(makeTournament('CUP'));
    mockGetTournamentMatches.mockResolvedValue([]);
    mockGetTournamentBracket.mockResolvedValue(bracketFixture());

    renderPage();

    // The section must actually render, or the absence below proves nothing.
    expect(await screen.findByRole('heading', { name: 'Cup Bracket' })).toBeTruthy();
    expect(screen.queryByText(WRITE_INVITE)).toBeNull();
  });

  it('canWrite mirror: the same fixture DOES render the subtitle, proving the negative above is not vacuous', async () => {
    const spy = vi.spyOn(useCanWriteModule, 'useCanWrite').mockReturnValue(true);
    mockUser = { username: 'manager' };
    mockSearch = new URLSearchParams('');
    mockGetById.mockResolvedValue(makeTournament('CUP'));
    mockGetAll.mockResolvedValue([]);
    mockGetBracket.mockResolvedValue(bracketFixture());

    renderPage();

    expect(await screen.findByRole('heading', { name: 'Cup Bracket' })).toBeTruthy();
    expect(screen.getByText(WRITE_INVITE)).toBeTruthy();
    spy.mockRestore();
  });
});

// --- 142: Top Performers section ----------------------------------------------------------
function makeAggregateRow(
  playerId: number,
  playerName: string,
  goals: number,
  assists: number,
): AggregateStat {
  return {
    playerId,
    playerName,
    appearances: 1,
    goals,
    assists,
    minutesPlayed: 60,
    minPerGame: 60,
    pctMinutes: 100,
  };
}

describe('TournamentDetailPage Top Performers section (Phase 142)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = { username: 'manager' };
    mockSearch = new URLSearchParams('');
    mockGetById.mockResolvedValue(makeTournament('LEAGUE'));
    mockGetAll.mockResolvedValue([]);
    mockGetBracket.mockResolvedValue({ rounds: [] });
  });

  afterEach(() => {
    // A per-test value must never leak into a later describe.
    mockGetAggregateStats.mockReset();
    mockGetTournamentTopPerformers.mockReset();
  });

  async function topPerformersSection(): Promise<HTMLElement> {
    const heading = await screen.findByRole('heading', { name: 'Top Performers' });
    return heading.parentElement as HTMLElement;
  }

  it('TOUR-07/D-01: a manager sees Top Performers last on a league tournament, read from /api/stats scoped to it', async () => {
    mockGetAggregateStats.mockResolvedValue([
      makeAggregateRow(1, 'Abe', 3, 1),
      makeAggregateRow(2, 'Bea', 0, 2),
      makeAggregateRow(3, 'Cleo', 0, 0),
    ]);
    renderPage();

    const section = await topPerformersSection();
    const heading = screen.getByRole('heading', { name: 'Top Performers' });
    const matches = screen.getByRole('heading', { name: 'Matches' });

    expect(
      matches.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(section.parentElement?.lastElementChild).toBe(section);
    expect(heading.className).toBe('text-lg font-semibold');
    expect(mockGetAggregateStats).toHaveBeenCalledWith({ tournamentIds: ['1'] });

    expect(within(section).getByText('Top Scorers')).toBeTruthy();
    expect(within(section).getByText('Top Assisters')).toBeTruthy();
    expect(within(section).getAllByText('Abe')).toHaveLength(2);
    expect(within(section).getAllByText('Bea')).toHaveLength(1);
    expect(within(section).queryByText('Cleo')).toBeNull();
    expect(section.querySelectorAll('a')).toHaveLength(0);
  });

  it('VIEW-19/D-02: a token holder sees the same section last, read from the token endpoint', async () => {
    mockUser = null;
    mockSearch = new URLSearchParams('token=abc123');
    mockGetStats.mockResolvedValue(makeIdentity());
    mockGetTournamentDetail.mockResolvedValue(makeTournament('LEAGUE'));
    mockGetTournamentMatches.mockResolvedValue([]);
    mockGetTournamentTopPerformers.mockResolvedValue([
      { playerId: 1, playerName: 'Abe', goals: 2, assists: 0 },
      { playerId: 2, playerName: 'Bea', goals: 0, assists: 1 },
    ]);
    renderPage();

    const section = await topPerformersSection();
    expect(section.parentElement?.lastElementChild).toBe(section);
    expect(mockGetTournamentTopPerformers).toHaveBeenCalledWith('abc123', 1);
    expect(mockGetAggregateStats).not.toHaveBeenCalled();
    expect(within(section).getByText('Top Scorers')).toBeTruthy();
    expect(within(section).getByText('Top Assisters')).toBeTruthy();
    expect(section.querySelectorAll('a')).toHaveLength(0);
    expect(screen.getByTestId('player-view-header-stub')).toBeTruthy();
  });

  it('WR-01: a manager with a stray ?token= reads /api/stats, never the token endpoint', async () => {
    mockUser = { username: 'manager' };
    mockSearch = new URLSearchParams('token=stray-token-abc');
    mockGetAggregateStats.mockResolvedValue([makeAggregateRow(1, 'Abe', 2, 0)]);
    renderPage();

    const section = await topPerformersSection();
    expect(within(section).getByText('Top Scorers')).toBeTruthy();
    expect(mockGetAggregateStats).toHaveBeenCalledWith({ tournamentIds: ['1'] });
    expect(mockGetTournamentTopPerformers).not.toHaveBeenCalled();
  });

  it('D-01: on a cup tournament the section follows the Cup Bracket and is last', async () => {
    mockGetById.mockResolvedValue(makeTournament('CUP'));
    mockGetAggregateStats.mockResolvedValue([makeAggregateRow(1, 'Abe', 2, 0)]);
    renderPage();

    const section = await topPerformersSection();
    const bracket = screen.getByRole('heading', { name: 'Cup Bracket' });
    const heading = screen.getByRole('heading', { name: 'Top Performers' });

    expect(
      bracket.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(section.parentElement?.lastElementChild).toBe(section);
  });

  it('TOUR-08/D-03: manager rows that are all zero show the heading and the empty copy, with no cards', async () => {
    mockGetAggregateStats.mockResolvedValue([
      makeAggregateRow(1, 'Abe', 0, 0),
      makeAggregateRow(2, 'Bea', 0, 0),
    ]);
    renderPage();

    const section = await topPerformersSection();
    expect(within(section).getByText(TOP_PERFORMERS_EMPTY_COPY)).toBeTruthy();
    expect(within(section).queryByText('Top Scorers')).toBeNull();
    expect(within(section).queryByText('Top Assisters')).toBeNull();
  });

  it('TOUR-08/VIEW-19: a token holder on a tournament with no goals or assists sees the empty copy', async () => {
    mockUser = null;
    mockSearch = new URLSearchParams('token=abc123');
    mockGetStats.mockResolvedValue(makeIdentity());
    mockGetTournamentDetail.mockResolvedValue(makeTournament('LEAGUE'));
    mockGetTournamentMatches.mockResolvedValue([]);
    mockGetTournamentTopPerformers.mockResolvedValue([]);
    renderPage();

    const section = await topPerformersSection();
    expect(within(section).getByText(TOP_PERFORMERS_EMPTY_COPY)).toBeTruthy();
    expect(within(section).queryByText('Top Scorers')).toBeNull();
  });

  it('D-05/UC-1: while the query is pending nothing renders, and the page is not held back', async () => {
    mockGetAggregateStats.mockReturnValue(new Promise(() => {}));
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Matches' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Top Performers' })).toBeNull();
    expect(screen.queryByText(TOP_PERFORMERS_EMPTY_COPY)).toBeNull();
  });

  it('D-05/UC-2: a failed manager request renders nothing and logs console.error', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      mockGetAggregateStats.mockRejectedValue(new Error('boom'));
      renderPage();

      expect(await screen.findByRole('heading', { name: 'Matches' })).toBeTruthy();
      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith('Failed to load top performers:', expect.any(Error)),
      );
      expect(screen.queryByRole('heading', { name: 'Top Performers' })).toBeNull();
      expect(screen.queryByText(TOP_PERFORMERS_EMPTY_COPY)).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });

  it('D-05/UC-2: a failed token request renders nothing and logs console.error', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      mockUser = null;
      mockSearch = new URLSearchParams('token=abc123');
      mockGetStats.mockResolvedValue(makeIdentity());
      mockGetTournamentDetail.mockResolvedValue(makeTournament('LEAGUE'));
      mockGetTournamentMatches.mockResolvedValue([]);
      mockGetTournamentTopPerformers.mockRejectedValue(new ApiError(404, 'Tournament not found'));
      renderPage();

      expect(await screen.findByRole('heading', { name: 'Matches' })).toBeTruthy();
      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith('Failed to load top performers:', expect.any(ApiError)),
      );
      expect(screen.queryByRole('heading', { name: 'Top Performers' })).toBeNull();
      expect(screen.queryByText(TOP_PERFORMERS_EMPTY_COPY)).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });

  it('142 IN-02: an expired token shows the expired copy and does not also log a top performers failure', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      mockUser = null;
      mockSearch = new URLSearchParams('token=abc123');
      mockGetStats.mockRejectedValue(new ApiError(401, 'EXPIRED'));
      mockGetTournamentDetail.mockRejectedValue(new ApiError(401, 'EXPIRED'));
      mockGetTournamentMatches.mockRejectedValue(new ApiError(401, 'EXPIRED'));
      mockGetTournamentTopPerformers.mockRejectedValue(new ApiError(401, 'EXPIRED'));
      renderPage();

      expect(
        await screen.findByText('This link has expired. Ask your manager for a new one.'),
      ).toBeTruthy();
      await waitFor(() => expect(mockGetTournamentTopPerformers).toHaveBeenCalled());
      // Let the rejected top performers request settle into query state and the effect run.
      await new Promise(resolve => setTimeout(resolve, 50));
      expect(spy).not.toHaveBeenCalledWith('Failed to load top performers:', expect.anything());
    } finally {
      spy.mockRestore();
    }
  });

  it('STAT-29 / G-143-2: on /tournaments/:id both "+N more" toggles are named exactly by their visible text, described by card and rank, and still expand and collapse (D-07)', async () => {
    mockGetAggregateStats.mockResolvedValue([
      makeAggregateRow(1, 'Abe', 2, 1),
      makeAggregateRow(2, 'Bea', 2, 1),
      makeAggregateRow(3, 'Cleo', 2, 1),
      makeAggregateRow(4, 'Dov', 2, 1),
    ]);
    renderPage();

    const section = await topPerformersSection();
    const scorerCard = within(section).getByText('Top Scorers').parentElement as HTMLElement;
    const assisterCard = within(section).getByText('Top Assisters').parentElement as HTMLElement;

    const cases = [
      {
        card: scorerCard,
        collapsedDescription: 'top scorer tied at 2 goals',
        expandedDescription: 'top scorers tied at 2 goals',
      },
      {
        card: assisterCard,
        collapsedDescription: 'top assister tied at 1 assist',
        expandedDescription: 'top assisters tied at 1 assist',
      },
    ];

    for (const { card, collapsedDescription, expandedDescription } of cases) {
      // Abe, Bea and Cleo show; Dov is the hidden fourth name in both cards.
      expect(within(card).queryByText('Dov')).toBeNull();
      const toggle = within(card).getByRole('button', { name: '+1 more', description: collapsedDescription });
      expect(toggle.textContent).toBe('+1 more');
      expect(within(card).getAllByRole('button', { name: toggle.textContent ?? '' })).toContain(toggle);
      expect(toggle.getAttribute('aria-expanded')).toBe('false');

      fireEvent.click(toggle);
      expect(within(card).getByText('Dov')).toBeTruthy();
      const collapse = within(card).getByRole('button', { name: 'Show less', description: expandedDescription });
      expect(collapse.textContent).toBe('Show less');
      expect(collapse.getAttribute('aria-expanded')).toBe('true');

      fireEvent.click(collapse);
      expect(within(card).queryByText('Dov')).toBeNull();
      const reopened = within(card).getByRole('button', { name: '+1 more', description: collapsedDescription });
      expect(reopened.getAttribute('aria-expanded')).toBe('false');
    }
  });
});
