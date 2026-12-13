import type { ReactNode } from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PlayerDetailPage } from './PlayerDetailPage';
import type { StatsResponse, MatchHistoryResponse } from '@/api/playerView';
import type { Tournament } from '@/types/tournament';

// --- Router mock: a player id in the path, configurable search params -------
// Link/NavLink/useNavigate are needed because the manager layout renders <AppNav />.
// mockId is mutable (Task 3, P7) so a test can simulate an in-app player switch
// (/players/1 -> /players/2) without unmounting PlayerDetailPage.
let mockId = '1';
let mockSearch = new URLSearchParams('');
vi.mock('react-router-dom', () => ({
  useParams: () => ({ id: mockId }),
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
// Mutable (G-147-1) so one test can open the manager Edit dialog; reset to false per test.
let mockCanWrite = false;
vi.mock('@/hooks/useCanWrite', () => ({
  useCanWrite: () => mockCanWrite,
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
    getManagerTournaments: vi.fn(() => Promise.resolve([])),
  },
}));
vi.mock('@/api/players', () => ({
  playersApi: {
    getById: vi.fn(() => Promise.resolve({ id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, active: true })),
    update: vi.fn(),
    uploadPhoto: vi.fn(),
  },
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
import { playersApi } from '@/api/players';
import { statsApi } from '@/api/stats';

const mockApi = playerViewApi as unknown as {
  getStats: ReturnType<typeof vi.fn>;
  getManagerStats: ReturnType<typeof vi.fn>;
  getMatchHistory: ReturnType<typeof vi.fn>;
  getManagerMatchHistory: ReturnType<typeof vi.fn>;
  getSeasons: ReturnType<typeof vi.fn>;
  getTournaments: ReturnType<typeof vi.fn>;
  getManagerTournaments: ReturnType<typeof vi.fn>;
};

const mockPlayersApi = playersApi as unknown as {
  update: ReturnType<typeof vi.fn>;
  uploadPhoto: ReturnType<typeof vi.fn>;
};

const mockStatsApi = statsApi as unknown as {
  getSeasons: ReturnType<typeof vi.fn>;
  getPositionBreakdown: ReturnType<typeof vi.fn>;
};

const PLAYER = { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null };

function makeStats(overrides?: Partial<StatsResponse>): StatsResponse {
  return {
    player: PLAYER,
    appearances: 10,
    goals: 5,
    assists: 3,
    minutesPlayed: 900,
    positionBreakdown: [],
    ...overrides,
  };
}

// Phase 109 fixtures — a player-scoped tournament list with an active-flagged entry
// (SC-2: the filter must default to the active-flagged tournament, not the first).
const OLDER_CUP: Tournament = {
  id: 3,
  name: 'Older Cup',
  format: 'CUP',
  season: '2024',
  startDate: null,
  endDate: null,
  gameDuration: 90,
  squadSize: null,
  isActive: false,
  hasMatches: false,
};
const SPRING_CUP: Tournament = {
  id: 5,
  name: 'Spring Cup',
  format: 'CUP',
  season: '2025',
  startDate: null,
  endDate: null,
  gameDuration: 90,
  squadSize: null,
  isActive: true,
  hasMatches: false,
};
const CM_STATS = makeStats({
  appearances: 3,
  goals: 1,
  assists: 2,
  minutesPlayed: 100,
  positionBreakdown: [
    { position: 'CM', minutes: 60 },
    { position: 'ST', minutes: 40 },
  ],
});
// S3 (D-01): the By Season fixture — ST 180 then CM 60 of 240 total minutes (75%/25%).
const SEASON_STATS = makeStats({
  appearances: 4,
  minutesPlayed: 240,
  positionBreakdown: [
    { position: 'ST', minutes: 180 },
    { position: 'CM', minutes: 60 },
  ],
});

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
  const utils = render(
    <QueryClientProvider client={client}>
      <PlayerDetailPage />
    </QueryClientProvider>,
  );
  // P7: re-render the SAME QueryClientProvider tree with the same client, so a test can
  // change mockId and observe an in-app player switch without unmounting the page.
  function rerenderPage() {
    utils.rerender(
      <QueryClientProvider client={client}>
        <PlayerDetailPage />
      </QueryClientProvider>,
    );
  }
  return { ...utils, rerenderPage, client };
}

// Radix Tabs triggers activate on the pointerDown/mouseDown/click sequence in jsdom
// (see the existing Stats-toggle test below) — reused here for the Pitch tab.
async function clickTab(name: string) {
  const tab = await screen.findByRole('tab', { name });
  fireEvent.pointerDown(tab, { button: 0, ctrlKey: false });
  fireEvent.mouseDown(tab, { button: 0 });
  fireEvent.click(tab);
  await waitFor(() => {
    expect(tab.getAttribute('data-state')).toBe('active');
  });
}

// Radix Select's jsdom activation dance — the same switchToTab sequence
// PlayerTradingCard.test.tsx uses for its single Select combobox.
async function chooseFilter(label: string) {
  const tabTrigger = await screen.findByRole('combobox');
  fireEvent.pointerDown(tabTrigger, { button: 0, ctrlKey: false });
  fireEvent.click(tabTrigger);
  await waitFor(() => {
    expect(screen.getByRole('option', { name: label })).toBeDefined();
  });
  fireEvent.click(screen.getByRole('option', { name: label }));
}

// Module-scoped so it applies to every describe in this file. `vi.clearAllMocks()`
// (in the UX-07 describe's own beforeEach below) does NOT undo a `mockResolvedValue`
// set in an earlier test — only `mockClear`'s call/result bookkeeping, never the
// implementation — so every filter-option mock must be reset to resolve [] here on
// every test, not just once at module load.
beforeEach(() => {
  mockId = '1';
  mockCanWrite = false;
  mockApi.getSeasons.mockResolvedValue([]);
  mockApi.getTournaments.mockResolvedValue([]);
  mockApi.getManagerTournaments.mockResolvedValue([]);
  mockStatsApi.getSeasons.mockResolvedValue([]);
  // jsdom does not implement these — Radix Select's pointer-based open/scroll
  // handling needs them stubbed so fireEvent can open the listbox in tests.
  Element.prototype.hasPointerCapture = vi.fn();
  Element.prototype.releasePointerCapture = vi.fn();
});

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

describe('PlayerDetailPage Pitch view and shared filter (Phase 109)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.scrollIntoView = vi.fn();
    mockSearch = new URLSearchParams('token=abc123');
    mockUser = null;
    mockApi.getStats.mockResolvedValue(makeStats());
    mockApi.getMatchHistory.mockResolvedValue(makeHistory());
    mockApi.getManagerStats.mockResolvedValue(makeStats());
    mockApi.getManagerMatchHistory.mockResolvedValue(makeHistory());
  });

  it("P1: token layout — Pitch shows the player's position minutes for the manager-flagged tournament, from the token endpoint (VIEW-12, VIEW-13, D-01, D-03, D-05, D-13)", async () => {
    mockApi.getTournaments.mockResolvedValue([OLDER_CUP, SPRING_CUP]);
    mockApi.getStats.mockImplementation(
      (_token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) return Promise.resolve(CM_STATS);
        return Promise.resolve(makeStats());
      },
    );

    renderPage();

    const tabs = await screen.findAllByRole('tab');
    expect(tabs.map(t => t.textContent)).toEqual(['Stats', 'Card', 'Pitch']);
    expect(screen.getByRole('tab', { name: 'Card' }).getAttribute('data-state')).toBe('active');
    expect(screen.getAllByRole('combobox')).toHaveLength(1);

    await clickTab('Pitch');
    await screen.findByText('CM · 60%');
    expect(screen.getByTitle('CM: 60 min (60%)')).toBeDefined();
    expect(screen.getByTitle('ST: 40 min (40%)')).toBeDefined();

    expect(mockApi.getStats).toHaveBeenCalledWith('abc123', { tournamentIds: ['5'], seasons: undefined });

    const tournamentTrigger = screen.getByRole('button', { name: /^Tournament\s/ });
    expect(tournamentTrigger.textContent).toContain('Spring Cup');
    expect(screen.getAllByRole('combobox')).toHaveLength(1);
  });

  it('P2: manager layout — the filter opens on the manager-flagged tournament and Pitch reads the session endpoints (SC-2, D-01, D-05)', async () => {
    mockUser = { username: 'manager' };
    mockSearch = new URLSearchParams('');
    mockApi.getManagerTournaments.mockResolvedValue([OLDER_CUP, SPRING_CUP]);
    mockApi.getManagerStats.mockImplementation(
      (_playerId: number, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) return Promise.resolve(CM_STATS);
        return Promise.resolve(makeStats());
      },
    );

    renderPage();
    await clickTab('Pitch');
    await screen.findByText('CM · 60%');

    expect(mockApi.getManagerStats).toHaveBeenCalledWith(1, { tournamentIds: ['5'], seasons: undefined });
    expect(mockApi.getManagerTournaments).toHaveBeenCalledWith(1);
    expect(mockApi.getStats).not.toHaveBeenCalled();
    expect(mockApi.getSeasons).not.toHaveBeenCalled();
    expect(mockApi.getTournaments).not.toHaveBeenCalled();

    const tournamentTrigger = screen.getByRole('button', { name: /^Tournament\s/ });
    expect(tournamentTrigger.textContent).toContain('Spring Cup');
  });

  it('P3: token layout — changing the filter on Pitch stays on the token endpoints; no session or squad-wide endpoint is ever called (SC-3, D-05)', async () => {
    mockApi.getTournaments.mockResolvedValue([SPRING_CUP]);
    mockApi.getStats.mockImplementation(
      (_token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) return Promise.resolve(CM_STATS);
        if (params === undefined) return Promise.resolve(makeStats());
        return Promise.resolve(makeStats({ positionBreakdown: [{ position: 'ST', minutes: 90 }] }));
      },
    );

    renderPage();
    await clickTab('Pitch');
    await screen.findByText('CM · 60%');

    await chooseFilter('All Time');
    await screen.findByText('ST · 100%');

    expect(mockApi.getStats).toHaveBeenCalledWith('abc123', { tournamentIds: undefined, seasons: undefined });
    expect(mockStatsApi.getSeasons).not.toHaveBeenCalled();
    expect(mockStatsApi.getPositionBreakdown).not.toHaveBeenCalled();
    expect(mockApi.getManagerTournaments).not.toHaveBeenCalled();
    expect(mockApi.getManagerStats).not.toHaveBeenCalled();
    expect(mockApi.getManagerMatchHistory).not.toHaveBeenCalled();
  });

  it('P4: no session and no token — the access message renders and no filter-option or stats request fires', async () => {
    mockUser = null;
    mockSearch = new URLSearchParams('');

    renderPage();
    await screen.findByText('You need a valid player link to view this page.');
    // React Query's onError/settle cycle spans more than one microtask — flush a
    // macrotask inside act before trusting the "never called" assertions below.
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(mockStatsApi.getSeasons).not.toHaveBeenCalled();
    expect(mockApi.getSeasons).not.toHaveBeenCalled();
    expect(mockApi.getTournaments).not.toHaveBeenCalled();
    expect(mockApi.getManagerTournaments).not.toHaveBeenCalled();
    expect(mockApi.getStats).not.toHaveBeenCalled();
    expect(mockApi.getManagerStats).not.toHaveBeenCalled();
  });

  it('P5: D-12 — switching the filter keeps the previous pitch visible and dimmed until the new data arrives', async () => {
    mockApi.getTournaments.mockResolvedValue([SPRING_CUP]);
    mockApi.getStats.mockImplementation(
      (_token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) return Promise.resolve(CM_STATS);
        if (params === undefined) return Promise.resolve(makeStats());
        return new Promise(() => {});
      },
    );

    renderPage();
    await clickTab('Pitch');
    await screen.findByText('CM · 60%');

    await chooseFilter('All Time');
    const trigger = await screen.findByRole('combobox');
    await waitFor(() => expect(trigger.textContent).toBe('All Time'));

    expect(screen.getByText('CM · 60%')).toBeDefined();
    expect(screen.getByTitle('CM: 60 min (60%)').closest('.opacity-50')).not.toBeNull();
    expect(screen.queryByText('Loading…')).toBeNull();
  });

  it('P6: D-11/WR-03 — By Season with an empty season list says so on Pitch (no dead-end prompt) and fires no season-filtered request', async () => {
    mockApi.getSeasons.mockResolvedValue([]);
    mockApi.getTournaments.mockResolvedValue([SPRING_CUP]);
    mockApi.getStats.mockImplementation(
      (_token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) return Promise.resolve(CM_STATS);
        return Promise.resolve(makeStats());
      },
    );

    renderPage();
    await clickTab('Pitch');
    await screen.findByText('CM · 60%');

    await chooseFilter('By Season');
    await screen.findByText('No seasons yet.');
    expect(screen.queryByText('Select a season to see positions.')).toBeNull();

    for (const call of mockApi.getStats.mock.calls) {
      const params = call[1] as { tournamentIds?: string[]; seasons?: string[] } | undefined;
      expect(params === undefined || params.seasons === undefined).toBe(true);
    }
    expect(screen.queryByText('No position minutes for this selection.')).toBeNull();
  });

  it("P7: a player switch never shows the previous player's pitch as a placeholder (prohibition, D-12 guard)", async () => {
    mockUser = { username: 'manager' };
    mockSearch = new URLSearchParams('');
    mockId = '1';

    mockApi.getManagerTournaments.mockResolvedValue([SPRING_CUP]);
    mockApi.getManagerStats.mockImplementation(
      (playerId: number, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (playerId === 1 && params?.tournamentIds?.includes('5')) return Promise.resolve(CM_STATS);
        if (playerId === 1 && params === undefined) return Promise.resolve(makeStats());
        if (playerId === 2 && params === undefined) {
          return Promise.resolve(makeStats({ player: { ...PLAYER, id: 2, name: 'Other Player' } }));
        }
        if (playerId === 2 && params?.tournamentIds) return new Promise(() => {});
        return Promise.resolve(makeStats());
      },
    );

    const { rerenderPage } = renderPage();
    await clickTab('Pitch');
    await screen.findByText('CM · 60%');

    mockId = '2';
    rerenderPage();
    await screen.findByRole('heading', { level: 1, name: 'Other Player' });

    // Wait until player 2's filtered query is actually live before asserting — checking
    // any earlier would land in the pre-seed loading window and pass vacuously.
    await waitFor(() => {
      expect(mockApi.getManagerStats).toHaveBeenCalledWith(2, { tournamentIds: ['5'], seasons: undefined });
    });

    await waitFor(() => {
      expect(screen.getByText('Loading…')).toBeDefined();
      expect(screen.queryByText('CM · 60%')).toBeNull();
    });
  });

  it("S1: Stats shows the selected tournament's totals, not all-time (VIEW-15, SC-5, D-04)", async () => {
    mockApi.getTournaments.mockResolvedValue([SPRING_CUP]);
    mockApi.getStats.mockImplementation(
      (_token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) return Promise.resolve(CM_STATS);
        return Promise.resolve(makeStats());
      },
    );

    renderPage();
    await clickTab('Stats');
    await screen.findByText('100');

    expect(screen.getByText('Games').previousElementSibling?.textContent).toBe('3');
    expect(screen.queryByText('900')).toBeNull();
    expect(screen.getByTestId('bar-fill-CM')).toBeDefined();
  });

  it('S2: D-11/WR-03: an empty season list shows — for every Stats total and the no-seasons message, and fires no season-filtered request', async () => {
    mockApi.getSeasons.mockResolvedValue([]);
    mockApi.getTournaments.mockResolvedValue([SPRING_CUP]);
    mockApi.getStats.mockImplementation(
      (_token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) return Promise.resolve(CM_STATS);
        return Promise.resolve(makeStats());
      },
    );

    renderPage();
    await clickTab('Stats');
    await screen.findByText('100');

    await chooseFilter('By Season');
    await screen.findByText('No seasons yet.');
    expect(screen.queryByText('Select a season to see positions.')).toBeNull();

    expect(screen.getAllByText('—')).toHaveLength(4);
    expect(screen.queryByText('Preferred Positions')).toBeNull();

    for (const call of mockApi.getStats.mock.calls) {
      const params = call[1] as { tournamentIds?: string[]; seasons?: string[] } | undefined;
      expect(params === undefined || params.seasons === undefined).toBe(true);
    }
  });

  it('S4: D-12: switching the filter keeps the previous Stats totals visible and dimmed until the new data arrives', async () => {
    mockApi.getTournaments.mockResolvedValue([SPRING_CUP]);
    mockApi.getStats.mockImplementation(
      (_token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) return Promise.resolve(CM_STATS);
        if (params === undefined) return Promise.resolve(makeStats());
        return new Promise(() => {});
      },
    );

    renderPage();
    await clickTab('Stats');
    await screen.findByText('100');

    await chooseFilter('All Time');
    const trigger = await screen.findByRole('combobox');
    await waitFor(() => expect(trigger.textContent).toBe('All Time'));

    expect(screen.getByText('100')).toBeDefined();
    expect(screen.getByText('100').closest('.opacity-50')).not.toBeNull();
    expect(screen.queryByText('Loading…')).toBeNull();
  });

  it('S3: D-01: one selection drives all three views — By Season chosen on Card survives Stats, Pitch and back to Card (SC-5)', async () => {
    mockApi.getSeasons.mockResolvedValue(['2025', '2024']);
    mockApi.getTournaments.mockResolvedValue([SPRING_CUP]);
    mockApi.getStats.mockImplementation(
      (_token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) return Promise.resolve(CM_STATS);
        if (params?.seasons?.includes('2025')) return Promise.resolve(SEASON_STATS);
        return Promise.resolve(makeStats());
      },
    );

    renderPage();

    await chooseFilter('By Season');
    let trigger = await screen.findByRole('combobox');
    await waitFor(() => expect(trigger.textContent).toBe('By Season'));
    const seasonTrigger = await screen.findByRole('button', { name: /^Season\s/ });
    await waitFor(() => expect(seasonTrigger.textContent).toContain('2025'));

    await clickTab('Stats');
    trigger = screen.getByRole('combobox');
    expect(screen.getAllByRole('combobox')).toHaveLength(1);
    expect(trigger.textContent).toBe('By Season');
    await screen.findByText('240');
    expect(mockApi.getStats).toHaveBeenCalledWith('abc123', { tournamentIds: undefined, seasons: ['2025'] });

    await clickTab('Pitch');
    expect(screen.getByRole('combobox').textContent).toBe('By Season');
    await screen.findByText('ST · 75%');

    await clickTab('Card');
    expect(screen.getAllByRole('combobox')).toHaveLength(1);
    expect(screen.getByRole('combobox').textContent).toBe('By Season');
  });

  it('W1: WR-01 — a background refetch of the current selection does not dim the pitch', async () => {
    mockApi.getTournaments.mockResolvedValue([SPRING_CUP]);
    let calls = 0;
    mockApi.getStats.mockImplementation(
      (_token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) {
          calls += 1;
          return calls === 1 ? Promise.resolve(CM_STATS) : new Promise(() => {});
        }
        return Promise.resolve(makeStats());
      },
    );

    const { client } = renderPage();
    await clickTab('Pitch');
    await screen.findByText('CM · 60%');

    act(() => {
      void client.refetchQueries({ type: 'active' });
    });
    // The refetch must actually be in flight, or the "not dimmed" assertion passes vacuously.
    await waitFor(() => expect(calls).toBe(2));

    expect(screen.getByText('CM · 60%')).toBeDefined();
    expect(screen.getByTitle('CM: 60 min (60%)').closest('.opacity-50')).toBeNull();
  });

  it('W2: WR-02 — a failed background refetch keeps the pitch and Stats totals instead of an error', async () => {
    mockApi.getTournaments.mockResolvedValue([SPRING_CUP]);
    let calls = 0;
    mockApi.getStats.mockImplementation(
      (_token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) {
          calls += 1;
          return calls === 1 ? Promise.resolve(CM_STATS) : Promise.reject(new Error('offline'));
        }
        return Promise.resolve(makeStats());
      },
    );

    const { client } = renderPage();
    await clickTab('Pitch');
    await screen.findByText('CM · 60%');

    await act(async () => {
      await client.refetchQueries({ type: 'active' });
    });
    expect(calls).toBe(2);

    expect(screen.queryByText('Could not load stats for this selection.')).toBeNull();
    expect(screen.getByText('CM · 60%')).toBeDefined();

    await clickTab('Stats');
    expect(screen.getByText('100')).toBeDefined();
    expect(screen.queryByText('Could not load stats for this selection.')).toBeNull();
  });

  it('W3: WR-03 — a failed tournament-list query reports an error, not a prompt to pick from a missing dropdown', async () => {
    mockApi.getTournaments.mockRejectedValue(new Error('boom'));
    mockApi.getStats.mockResolvedValue(makeStats());

    renderPage();
    await clickTab('Pitch');

    await screen.findByText('Could not load stats for this selection.');
    expect(screen.queryByText('Select a tournament to see positions.')).toBeNull();
  });

  it('D11: R-109-1 — deselecting every season from a non-empty list shows the season prompt and fires no request', async () => {
    mockApi.getSeasons.mockResolvedValue(['2025']);
    mockApi.getTournaments.mockResolvedValue([SPRING_CUP]);
    mockApi.getStats.mockImplementation(
      (_token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
        if (params?.tournamentIds?.includes('5')) return Promise.resolve(CM_STATS);
        if (params?.seasons?.includes('2025')) return Promise.resolve(SEASON_STATS);
        return Promise.resolve(makeStats());
      },
    );

    renderPage();
    await clickTab('Pitch');
    await screen.findByText('CM · 60%');

    // The season list is non-empty, so By Season seeds the latest season. Wait for that
    // seeded request, or the "nothing selected" state below is never really reached.
    await chooseFilter('By Season');
    await screen.findByText('ST · 75%');
    const callsBeforeClear = mockApi.getStats.mock.calls.length;

    fireEvent.click(screen.getByRole('button', { name: /^Season/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Clear' }));

    await screen.findByText('Select a season to see positions.');
    expect(screen.queryByText('No seasons yet.')).toBeNull();
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });
    expect(mockApi.getStats.mock.calls.length).toBe(callsBeforeClear);
  });

  it('F1: VIEW-16 — below md the filter row stacks: one row holds the view Select and the dropdown, each full-width, for Tournament, Season and All Time (110 D-01, D-02, D-03)', async () => {
    mockApi.getTournaments.mockResolvedValue([SPRING_CUP]);
    mockApi.getSeasons.mockResolvedValue(['2025', '2024']);

    renderPage();

    // Tournament state (the default).
    const tournamentButton = await screen.findByRole('button', { name: /^Tournament\s/ });
    const combobox = screen.getByRole('combobox');
    const row = combobox.parentElement as HTMLElement;
    const tournamentWrapper = tournamentButton.parentElement as HTMLElement;
    expect(tournamentWrapper.parentElement).toBe(row);
    expect(row.classList.contains('flex')).toBe(true);
    expect(row.classList.contains('flex-col')).toBe(true);
    expect(row.classList.contains('md:flex-row')).toBe(true);
    expect(row.classList.contains('w-full')).toBe(true);
    // 110 WR-01: no md:w-auto — from md up the row keeps its 357px width, so the
    // dropdown (and its menu, pinned to trigger width) is never narrower than the
    // menu's own Select all / Clear bar, whatever label is selected.
    expect(row.classList.contains('md:w-auto')).toBe(false);
    expect(row.classList.contains('max-w-[357px]')).toBe(true);
    expect(combobox.classList.contains('w-full')).toBe(true);
    expect(combobox.classList.contains('md:w-40')).toBe(true);
    expect(combobox.classList.contains('w-40')).toBe(false);
    expect(tournamentWrapper.classList.contains('w-full')).toBe(true);
    expect(tournamentWrapper.classList.contains('md:flex-1')).toBe(true);
    expect(tournamentWrapper.classList.contains('md:min-w-0')).toBe(true);

    // Season state (D-03) — same wrapper classes, same row.
    await chooseFilter('By Season');
    const seasonButton = await screen.findByRole('button', { name: /^Season\s/ });
    const comboboxAfterSeason = screen.getByRole('combobox');
    const seasonWrapper = seasonButton.parentElement as HTMLElement;
    expect(seasonWrapper.parentElement).toBe(comboboxAfterSeason.parentElement);
    expect(seasonWrapper.classList.contains('w-full')).toBe(true);
    expect(seasonWrapper.classList.contains('md:flex-1')).toBe(true);
    expect(seasonWrapper.classList.contains('md:min-w-0')).toBe(true);

    // All Time state (D-03) — no dropdown, lone Select keeps its full-width-below-md classes.
    await chooseFilter('All Time');
    expect(screen.queryByRole('button', { name: /^(Season|Tournament)\s/ })).toBeNull();
    const comboboxAllTime = screen.getByRole('combobox');
    expect(comboboxAllTime.classList.contains('w-full')).toBe(true);
    expect(comboboxAllTime.classList.contains('md:w-40')).toBe(true);
  });
});

describe('PlayerDetailPage photo upload refresh (G-147-1)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('G-147-1: a photo uploaded from the Edit dialog replaces the card and header photo without a reload', async () => {
    mockUser = { username: 'manager' };
    mockSearch = new URLSearchParams('');
    mockCanWrite = true;
    const OLD = '/api/files/photos/1_old.png';
    const NEW = '/api/files/photos/1_new.png';
    let serverPhotoUrl = OLD;
    const serverPlayer = () => ({
      id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: serverPhotoUrl, active: true,
    });
    // The card's filtered stats call the same function, so any arguments resolve the live server photo.
    mockApi.getManagerStats.mockImplementation(() =>
      Promise.resolve(makeStats({ player: { ...PLAYER, photoUrl: serverPhotoUrl } })),
    );
    mockApi.getManagerMatchHistory.mockResolvedValue(makeHistory());
    mockPlayersApi.update.mockImplementation(() => Promise.resolve(serverPlayer()));
    mockPlayersApi.uploadPhoto.mockImplementation(() => {
      serverPhotoUrl = NEW;
      return Promise.resolve(serverPlayer());
    });

    renderPage();

    // Precondition: the header avatar and the card photo both show the old photo.
    await waitFor(() => {
      const imgs = screen.getAllByRole('img', { name: 'Test Player' });
      expect(imgs).toHaveLength(2);
      imgs.forEach((img) => expect(img.getAttribute('src')).toBe(OLD));
    });

    await waitFor(() => {
      expect((screen.getByRole('button', { name: 'Edit' }) as HTMLButtonElement).disabled).toBe(false);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    await screen.findByRole('dialog');

    const fileInput = document.body.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();
    fireEvent.change(fileInput, {
      target: { files: [new File(['png'], 'new.png', { type: 'image/png' })] },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => {
      expect(mockPlayersApi.uploadPhoto).toHaveBeenCalledTimes(1);
    });
    expect(mockPlayersApi.uploadPhoto.mock.calls[0][0]).toBe(1);

    await waitFor(() => {
      const imgs = screen.getAllByRole('img', { name: 'Test Player' });
      expect(imgs.length).toBeGreaterThan(0);
      imgs.forEach((img) => expect(img.getAttribute('src')).toBe(NEW));
    });
  });
});
