import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PlayerTradingCard } from './PlayerTradingCard';
import { queryKeys } from '@/lib/queryKeys';
import type { PositionMinute, StatsResponse } from '@/api/playerView';
import type { Tournament } from '@/types/tournament';

// SHARE-01: jsdom cannot rasterize a real <canvas>, so html-to-image must be
// mocked at the module level (RESEARCH.md Wave 0 Gaps — required, not optional).
vi.mock('html-to-image', () => ({
  toBlob: vi.fn(),
}));
import { toBlob } from 'html-to-image';
const mockToBlob = toBlob as ReturnType<typeof vi.fn>;

// Mock all three api modules so no real network calls happen
vi.mock('@/api/playerView', () => ({
  playerViewApi: {
    getManagerStats: vi.fn(),
    getStats: vi.fn(),
    getMatchHistory: vi.fn(),
    generateToken: vi.fn(),
    getExistingToken: vi.fn(),
    getManagerMatchHistory: vi.fn(),
    getSeasons: vi.fn(() => Promise.resolve([])),
    getTournaments: vi.fn(() => Promise.resolve([])),
    getManagerTournaments: vi.fn(() => Promise.resolve([])),
  },
}));
vi.mock('@/api/stats', () => ({
  statsApi: {
    getSeasons: vi.fn(),
    getMatchStats: vi.fn(),
    saveMatchStats: vi.fn(),
    resetStatToEvents: vi.fn(),
    getAggregateStats: vi.fn(),
    getPlayerStatBreakdown: vi.fn(),
    getPositionBreakdown: vi.fn(),
  },
}));
vi.mock('@/api/tournaments', () => ({
  tournamentsApi: {
    getAll: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    getStandings: vi.fn(),
    addStanding: vi.fn(),
    updateStanding: vi.fn(),
    deleteStanding: vi.fn(),
    getBracket: vi.fn(),
    createExternalMatch: vi.fn(),
    deleteExternalMatch: vi.fn(),
    updateExternalMatch: vi.fn(),
  },
}));

// Import mocked modules so we can control return values and spy on calls
import { playerViewApi } from '@/api/playerView';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';

const mockPlayerViewApi = playerViewApi as unknown as {
  getManagerStats: ReturnType<typeof vi.fn>;
  getStats: ReturnType<typeof vi.fn>;
  getSeasons: ReturnType<typeof vi.fn>;
  getTournaments: ReturnType<typeof vi.fn>;
  getManagerTournaments: ReturnType<typeof vi.fn>;
};
const mockStatsApi = statsApi as unknown as { getSeasons: ReturnType<typeof vi.fn> };
const mockTournamentsApi = tournamentsApi as unknown as { getAll: ReturnType<typeof vi.fn> };

const PLAYER = { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null };

function makeStats(goals: number): StatsResponse {
  return {
    player: { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null },
    appearances: 10,
    goals,
    assists: 3,
    minutesPlayed: 900,
    positionBreakdown: [],
  };
}

/** Wrap component in a fresh QueryClient with retry disabled */
function renderCard(
  props: Partial<Parameters<typeof PlayerTradingCard>[0]> & { client?: QueryClient } = {},
) {
  const { client: existingClient, ...cardProps } = props;
  const client = existingClient ?? new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  // Pre-seed secondary queries to avoid unrelated pending-query noise
  if (!existingClient) {
    client.setQueryData(['stats-seasons'], []);
    client.setQueryData(['tournaments'], []);
  }
  return render(
    <QueryClientProvider client={client}>
      <PlayerTradingCard
        playerId={1}
        player={PLAYER}
        {...cardProps}
      />
    </QueryClientProvider>,
  );
}

describe('PlayerTradingCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default: both api fns return a never-resolving promise (pending)
    mockPlayerViewApi.getManagerStats.mockReturnValue(new Promise(() => {}));
    mockPlayerViewApi.getStats.mockReturnValue(new Promise(() => {}));
    mockStatsApi.getSeasons.mockReturnValue(new Promise(() => {}));
    mockTournamentsApi.getAll.mockReturnValue(new Promise(() => {}));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // ---------------------------------------------------------------------------
  // WR-03 / AUTH-06: filter-option queries route by token presence
  // ---------------------------------------------------------------------------
  describe('AUTH-06: filter-option query routing', () => {
    it('calls playerViewApi.getSeasons/getTournaments (not the manager endpoints) when a token is present', async () => {
      mockPlayerViewApi.getSeasons.mockResolvedValue([]);
      mockPlayerViewApi.getTournaments.mockResolvedValue([]);
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      render(
        <QueryClientProvider client={client}>
          <PlayerTradingCard playerId={1} player={PLAYER} token="abc123" />
        </QueryClientProvider>,
      );
      await waitFor(() => {
        expect(mockPlayerViewApi.getSeasons).toHaveBeenCalledWith('abc123');
        expect(mockPlayerViewApi.getTournaments).toHaveBeenCalledWith('abc123');
      });
      expect(mockStatsApi.getSeasons).not.toHaveBeenCalled();
      expect(mockTournamentsApi.getAll).not.toHaveBeenCalled();
    });

    it('calls statsApi.getSeasons/playerViewApi.getManagerTournaments (not tournamentsApi.getAll) in manager mode (no token)', async () => {
      // CARD-20 (D-98-01/D-98-02): the manager arm converged on the player-scoped mirror —
      // this inverts the pre-CARD-20 assertion that the manager branch called the GLOBAL
      // tournamentsApi.getAll(). See 98-CONTEXT.md Folded Todos.
      mockStatsApi.getSeasons.mockResolvedValue([]);
      mockPlayerViewApi.getManagerTournaments.mockResolvedValue([]);
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      render(
        <QueryClientProvider client={client}>
          <PlayerTradingCard playerId={1} player={PLAYER} />
        </QueryClientProvider>,
      );
      await waitFor(() => {
        expect(mockStatsApi.getSeasons).toHaveBeenCalled();
        expect(mockPlayerViewApi.getManagerTournaments).toHaveBeenCalledWith(1);
      });
      expect(mockPlayerViewApi.getSeasons).not.toHaveBeenCalled();
      expect(mockPlayerViewApi.getTournaments).not.toHaveBeenCalled();
      expect(mockTournamentsApi.getAll).not.toHaveBeenCalled(); // was previously asserted TO be called — this is the inversion
    });
  });

  // ---------------------------------------------------------------------------
  // BUG-03: Cache isolation — manager and token views must NOT share cache entry
  // ---------------------------------------------------------------------------
  describe('BUG-03: cache isolation between manager and token views', () => {
    it('card-stats query key includes token so manager and token renders use distinct cache entries', async () => {
      // Shared QueryClient — simulates the browser's single shared cache (as in production)
      const sharedClient = new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: Infinity } },
      });
      sharedClient.setQueryData(['stats-seasons'], []);
      sharedClient.setQueryData(['tournaments'], []);

      // Manager gets 5 goals; getStats (token path) returns 10 goals
      mockPlayerViewApi.getManagerStats.mockResolvedValue(makeStats(5));
      mockPlayerViewApi.getStats.mockResolvedValue(makeStats(10));

      // Render manager view first — populates the cache
      const { unmount: unmount1 } = render(
        <QueryClientProvider client={sharedClient}>
          <PlayerTradingCard playerId={1} player={PLAYER} />
        </QueryClientProvider>,
      );
      await screen.findByText('5');
      unmount1();

      // Now render the token view with the SAME shared client.
      // BUG (before fix): queryKey is ['player-detail', 'card-stats', 1, 'all-time', null, null]
      // for BOTH manager and token sessions (no discriminant). With staleTime=Infinity the
      // token view picks up the cached manager entry (5 goals) and never calls getStats.
      // FIX: queryKey includes token ?? 'manager' so it becomes
      //   ['player-detail', 'card-stats', 1, 'abc123', 'all-time', null, null]
      // — a distinct cache miss that calls getStats and renders 10.
      render(
        <QueryClientProvider client={sharedClient}>
          <PlayerTradingCard playerId={1} player={PLAYER} token="abc123" />
        </QueryClientProvider>,
      );

      // The token view must invoke getStats (its own fetch), NOT reuse the manager's cached entry.
      // With the bug (no discriminant) and staleTime=Infinity, getStats is never called
      // because the token view finds the same cache key as the manager and serves 5 goals.
      // After the fix, distinct cache keys force a fresh call to getStats, which resolves to 10.

      // Wait for the GLS group to show 10 (goals from makeStats(10)).
      // With the bug: the cached manager entry has goals=5 → this never resolves → test fails (RED).
      // After the fix: distinct cache key → getStats called → goals=10 rendered → passes (GREEN).
      await screen.findByRole('group', { name: /GLS: 10/i });
    });
  });

  // ---------------------------------------------------------------------------
  // BUG-04: Secondary queries must be suppressed in controlled (grid) mode
  // ---------------------------------------------------------------------------
  describe('BUG-04: secondary queries suppressed in controlled mode', () => {
    it('does NOT call statsApi.getSeasons or tournamentsApi.getAll in controlled mode', async () => {
      // Pre-seed card-stats so the main query resolves quickly
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      client.setQueryData(['stats-seasons'], ['2024']);
      client.setQueryData(['tournaments'], []);
      mockPlayerViewApi.getManagerStats.mockResolvedValue(makeStats(0));

      render(
        <QueryClientProvider client={client}>
          <PlayerTradingCard playerId={1} player={PLAYER} controlledTab="all-time" />
        </QueryClientProvider>,
      );

      // Neither secondary query should fire in controlled mode
      expect(mockStatsApi.getSeasons).not.toHaveBeenCalled();
      expect(mockTournamentsApi.getAll).not.toHaveBeenCalled();
    });

    it('DOES call statsApi.getSeasons and playerViewApi.getManagerTournaments in uncontrolled mode (negative control)', async () => {
      // CARD-20: the manager-mode tournaments source moved to getManagerTournaments (D-98-01).
      mockStatsApi.getSeasons.mockResolvedValue([]);
      mockPlayerViewApi.getManagerTournaments.mockResolvedValue([]);
      mockPlayerViewApi.getManagerStats.mockResolvedValue(makeStats(0));

      renderCard(); // No controlledTab → uncontrolled mode

      // Both secondary queries should be invoked when not in controlled mode
      expect(mockStatsApi.getSeasons).toHaveBeenCalled();
      expect(mockPlayerViewApi.getManagerTournaments).toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------------------
  // BUG-05: Background refetch dims stats section; initial load unchanged
  // ---------------------------------------------------------------------------
  describe('BUG-05: stats section opacity during fetch states', () => {
    it('shows em-dash placeholders at full opacity during initial load (isLoading=true)', () => {
      // No pre-seeded card-stats → isLoading=true (query pending)
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      client.setQueryData(['stats-seasons'], []);
      client.setQueryData(['tournaments'], []);
      // getManagerStats stays pending (never resolves) → isLoading=true

      render(
        <QueryClientProvider client={client}>
          <PlayerTradingCard playerId={1} player={PLAYER} />
        </QueryClientProvider>,
      );

      // During initial load: the GLS group's nearest .opacity-50 ancestor must be null (full opacity)
      const glsGroup = screen.getByRole('group', { name: /GLS/i });
      expect(glsGroup.closest('.opacity-50')).toBeNull();
      // Stats show '—' placeholders
      const dashes = screen.getAllByText('—');
      expect(dashes.length).toBeGreaterThanOrEqual(3);
    });

    it('applies opacity-50 to the frosted stats panel during background refetch (isFetching && !isLoading)', async () => {
      // Pre-seed card-stats data so isLoading=false but the component fires a background refetch
      const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } });
      client.setQueryData(['stats-seasons'], []);
      client.setQueryData(['tournaments'], []);

      // Pre-seed the card-stats cache so isLoading=false
      // Key shape: ['player-detail','card-stats', playerId, token ?? 'manager', activeTab, ...sortedIds]
      // (BUG-03 added the 'manager' 4th element; Phase 44 made the tail a sorted array spread —
      // empty for 'all-time', so there are no trailing slots.)
      const cardStatsKey = ['player-detail', 'card-stats', 1, 'manager', 'all-time'];
      client.setQueryData(cardStatsKey, makeStats(7));

      // Make the re-fetch (triggered because data is stale) hang so isFetching stays true
      mockPlayerViewApi.getManagerStats.mockReturnValue(new Promise(() => {}));

      render(
        <QueryClientProvider client={client}>
          <PlayerTradingCard playerId={1} player={PLAYER} />
        </QueryClientProvider>,
      );

      // isLoading=false (we have data), isFetching=true (background refetch in progress).
      // D-100-05: awaited because the card opens on by-tournament with an empty
      // tournament list — the All-Time fallback effect must settle first before the
      // pre-seeded 'all-time' cache entry (and its background refetch) is reachable.
      await waitFor(() => {
        const glsGroup = screen.getByRole('group', { name: /GLS/i });
        expect(glsGroup.closest('.opacity-50')).not.toBeNull();
      });
    });

    it('does NOT apply opacity-50 to photo or player name during background refetch', async () => {
      const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } });
      client.setQueryData(['stats-seasons'], []);
      client.setQueryData(['tournaments'], []);
      // Key shape: ['player-detail','card-stats', playerId, token ?? 'manager', activeTab, ...sortedIds]
      // (BUG-03 added the 'manager' 4th element; Phase 44 made the tail a sorted array spread —
      // empty for 'all-time', so there are no trailing slots.)
      const cardStatsKey = ['player-detail', 'card-stats', 1, 'manager', 'all-time'];
      client.setQueryData(cardStatsKey, makeStats(7));
      mockPlayerViewApi.getManagerStats.mockReturnValue(new Promise(() => {}));

      const { container } = render(
        <QueryClientProvider client={client}>
          <PlayerTradingCard playerId={1} player={PLAYER} />
        </QueryClientProvider>,
      );

      // Player name heading must NOT be inside a dimmed wrapper
      const nameEl = screen.getByText('Test Player');
      expect(nameEl.closest('.opacity-50')).toBeNull();

      // Photo container (the card outer div) must NOT have opacity-50
      const cardRoot = container.firstChild as HTMLElement;
      expect(cardRoot.className).not.toContain('opacity-50');
    });
  });

  // ---------------------------------------------------------------------------
  // SHARE-01: card image export (D-01..D-07)
  // ---------------------------------------------------------------------------
  describe('SHARE-01: card image export', () => {
    /** Renders the card with a resolved (non-empty, non-loading) stats result so the export button is enabled. */
    function renderWithResolvedStats() {
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      client.setQueryData(['stats-seasons'], []);
      client.setQueryData(['tournaments'], []);
      const cardStatsKey = ['player-detail', 'card-stats', 1, 'manager', 'all-time'];
      client.setQueryData(cardStatsKey, makeStats(7));
      mockPlayerViewApi.getManagerStats.mockReturnValue(new Promise(() => {}));
      return renderCard({ client });
    }

    // Desktop browsers implement canShare({ files }) too, so the component gates the
    // share sheet behind a touch-primary device — (pointer: coarse). Stub that here
    // to exercise the mobile share branch (jsdom provides no matchMedia by default,
    // so without this the component correctly falls through to the download path).
    function stubTouchDevice() {
      vi.stubGlobal(
        'matchMedia',
        vi.fn((query: string) => ({
          matches: query.includes('coarse'),
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      );
    }

    it('shows "Share card" and calls navigator.share with files only (no title/text/url) when canShare is available', async () => {
      const shareMock = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal('navigator', {
        ...navigator,
        canShare: vi.fn(() => true),
        share: shareMock,
      });
      stubTouchDevice();
      mockToBlob.mockResolvedValue(new Blob(['x'], { type: 'image/png' }));

      renderWithResolvedStats();

      // D-100-05: the card opens on by-tournament with an empty tournament list, so
      // the export button starts disabled until the All-Time fallback effect settles
      // and the pre-seeded 'all-time' cache entry becomes reachable.
      const button = (await screen.findByRole('button', { name: /share card/i })) as HTMLButtonElement;
      await waitFor(() => expect(button.disabled).toBe(false));
      fireEvent.click(button);

      await waitFor(() => expect(shareMock).toHaveBeenCalled());
      const shareArg = shareMock.mock.calls[0][0];
      expect(shareArg.files).toHaveLength(1);
      expect(shareArg.files[0]).toBeInstanceOf(File);
      expect(shareArg).not.toHaveProperty('title');
      expect(shareArg).not.toHaveProperty('text');
      expect(shareArg).not.toHaveProperty('url');

      // D-03: spike-locked pixelRatio + required cacheBust for the CORS-taint fix
      expect(mockToBlob).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ pixelRatio: 3, cacheBust: true }),
      );
    });

    it('shows "Save card" and triggers the anchor-download path with the slugified filename when canShare is unavailable', async () => {
      vi.stubGlobal('navigator', {
        ...navigator,
        canShare: undefined,
      });
      mockToBlob.mockResolvedValue(new Blob(['x'], { type: 'image/png' }));

      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url');
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
      const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

      renderWithResolvedStats();

      const button = (await screen.findByRole('button', { name: /save card/i })) as HTMLButtonElement;
      await waitFor(() => expect(button.disabled).toBe(false));
      fireEvent.click(button);

      await waitFor(() => expect(clickSpy).toHaveBeenCalled());
      const anchor = clickSpy.mock.instances[0] as HTMLAnchorElement;
      expect(anchor.download).toBe('test-player-card.png'); // D-04: slugify('Test Player') === 'test-player'
      // Regression: the rounded corners must export transparent. An opaque
      // backgroundColor painted them black; the drop shadow (not stripped) then
      // showed through as grey. So the export must have no backgroundColor AND
      // strip the box-shadow on the cloned node.
      const exportOpts = mockToBlob.mock.calls[0][1];
      expect(exportOpts).not.toHaveProperty('backgroundColor');
      expect(exportOpts.style).toMatchObject({ boxShadow: 'none' });
    });

    it('disables the export button while card stats are still loading (D-05)', () => {
      // Default beforeEach: getManagerStats stays pending → isLoading=true, all-time tab (isEmptySelection=false)
      renderCard();
      const button = screen.getByRole('button', { name: /save card|share card/i }) as HTMLButtonElement;
      expect(button.disabled).toBe(true);
    });

    it('disables the export button when the filter selection is empty (D-05)', () => {
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      client.setQueryData(['stats-seasons'], []);
      client.setQueryData(['tournaments'], []);
      renderCard({ client, controlledTab: 'by-season', controlledSeasons: [] });
      const button = screen.getByRole('button', { name: /save card|share card/i }) as HTMLButtonElement;
      expect(button.disabled).toBe(true);
    });

    it('does NOT disable the export button on a resolved zero-stats (hasNoStats) card — a zero-stats card is valid and exportable (D-05)', async () => {
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      client.setQueryData(['stats-seasons'], []);
      client.setQueryData(['tournaments'], []);
      const cardStatsKey = ['player-detail', 'card-stats', 1, 'manager', 'all-time'];
      client.setQueryData(cardStatsKey, {
        player: { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null },
        appearances: 0,
        goals: 0,
        assists: 0,
        minutesPlayed: 0,
        positionBreakdown: [],
      } satisfies StatsResponse);
      mockPlayerViewApi.getManagerStats.mockReturnValue(new Promise(() => {}));

      renderCard({ client });

      const button = (await screen.findByRole('button', { name: /save card|share card/i })) as HTMLButtonElement;
      await waitFor(() => expect(button.disabled).toBe(false));
    });

    it('swallows a user-cancelled share (AbortError) silently — no inline error shown (D-07)', async () => {
      const shareMock = vi.fn().mockRejectedValue(new DOMException('cancel', 'AbortError'));
      vi.stubGlobal('navigator', {
        ...navigator,
        canShare: vi.fn(() => true),
        share: shareMock,
      });
      stubTouchDevice();
      mockToBlob.mockResolvedValue(new Blob(['x'], { type: 'image/png' }));

      renderWithResolvedStats();

      const button = (await screen.findByRole('button', { name: /share card/i })) as HTMLButtonElement;
      await waitFor(() => expect(button.disabled).toBe(false));
      fireEvent.click(button);

      await waitFor(() => expect(shareMock).toHaveBeenCalled());
      // Spinner clears and no inline error appears for a user cancellation
      await screen.findByRole('button', { name: /share card/i });
      expect(screen.queryByText(/couldn't export/i)).toBeNull();
    });

    it('shows an inline text-destructive error and clears the spinner on a non-abort export failure (D-07)', async () => {
      vi.stubGlobal('navigator', {
        ...navigator,
        canShare: vi.fn(() => true),
      });
      stubTouchDevice();
      mockToBlob.mockRejectedValue(new Error('tainted canvas'));

      renderWithResolvedStats();

      const button = (await screen.findByRole('button', { name: /share card/i })) as HTMLButtonElement;
      await waitFor(() => expect(button.disabled).toBe(false));
      fireEvent.click(button);

      const errorMsg = await screen.findByText(/couldn't export/i);
      expect(errorMsg.className).toContain('text-destructive');

      // Spinner clears — button returns to its idle label and is re-enabled
      const idleButton = (await screen.findByRole('button', { name: /share card/i })) as HTMLButtonElement;
      expect(idleButton.disabled).toBe(false);
    });
  });
});

// ---------------------------------------------------------------------------
// G-94-4 gap closure: the accessible name of the compact Season/Tournament
// selectors must carry both the field identity and the selected value. This
// is the ONLY one of the four affected surfaces a token user can reach
// (/players/:id sits outside ProtectedRoute — App.tsx:43).
// ---------------------------------------------------------------------------
describe('PlayerTradingCard filter trigger accessible name (Phase 94 gap closure, G-94-4)', () => {
  beforeEach(() => {
    // jsdom does not implement these — Radix Select's pointer-based open/scroll
    // handling needs them stubbed so fireEvent can open the listbox in tests.
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  async function switchToTab(label: string) {
    const tabTrigger = await screen.findByRole('combobox');
    fireEvent.pointerDown(tabTrigger, { button: 0, ctrlKey: false });
    fireEvent.click(tabTrigger);
    await waitFor(() => {
      expect(screen.getByRole('option', { name: label })).toBeDefined();
    });
    fireEvent.click(screen.getByRole('option', { name: label }));
  }

  it('composes "Season <value>" as the accessible name in uncontrolled by-season mode', async () => {
    mockStatsApi.getSeasons.mockResolvedValue(['2025', '2024']);
    mockTournamentsApi.getAll.mockResolvedValue([]);
    mockPlayerViewApi.getManagerStats.mockResolvedValue(makeStats(0));

    renderCard();
    await switchToTab('By Season');

    // Bound to the exact element — the season selector seeds its default selection to the
    // newest season on mount.
    const trigger = await screen.findByRole('button', { name: /^Season\s/ });
    expect(trigger.textContent).toContain('2025');
  });

  it('composes "Tournament <value>" as the accessible name in uncontrolled by-tournament mode', async () => {
    // CARD-20: manager mode now sources tournaments from getManagerTournaments (D-98-01),
    // not the global tournamentsApi.getAll.
    mockStatsApi.getSeasons.mockResolvedValue([]);
    mockPlayerViewApi.getManagerTournaments.mockResolvedValue([
      { id: 1, name: 'Spring League', format: 'LEAGUE', season: '2025', startDate: null, endDate: null, gameDuration: 90, squadSize: null, isActive: false },
    ]);
    mockPlayerViewApi.getManagerStats.mockResolvedValue(makeStats(0));

    renderCard();
    await switchToTab('By Tournament');

    const trigger = await screen.findByRole('button', { name: /^Tournament\s/ });
    expect(trigger.textContent).toContain('Spring League');
  });
});

// ---------------------------------------------------------------------------
// CARD-22: the uncontrolled Select's option order and default match STATS_FILTER_OPTIONS
// ---------------------------------------------------------------------------
describe('PlayerTradingCard uncontrolled Select order and default (CARD-22)', () => {
  beforeEach(() => {
    // jsdom does not implement these — Radix Select's pointer-based open/scroll
    // handling needs them stubbed so fireEvent can open the listbox in tests.
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  async function openSelect() {
    const tabTrigger = await screen.findByRole('combobox');
    fireEvent.pointerDown(tabTrigger, { button: 0, ctrlKey: false });
    fireEvent.click(tabTrigger);
    await waitFor(() => {
      expect(screen.getAllByRole('option').length).toBeGreaterThan(0);
    });
  }

  it('renders the three Select options in DOM order By Tournament, By Season, All Time — manager mode', async () => {
    mockStatsApi.getSeasons.mockResolvedValue([]);
    mockPlayerViewApi.getManagerTournaments.mockResolvedValue([]);
    mockPlayerViewApi.getManagerStats.mockResolvedValue(makeStats(0));

    renderCard();
    await openSelect();

    const options = screen.getAllByRole('option');
    expect(options.map(o => o.textContent)).toEqual(['By Tournament', 'By Season', 'All Time']);
  });

  it('opens with By Tournament selected on the closed trigger and exactly one option selected — manager mode', async () => {
    // A non-empty tournaments list — the D-100-05 All-Time fallback only fires on an
    // empty list, and that behaviour has its own dedicated test below.
    mockStatsApi.getSeasons.mockResolvedValue([]);
    mockPlayerViewApi.getManagerTournaments.mockResolvedValue([
      { id: 1, name: 'Spring League', format: 'LEAGUE', season: '2025', startDate: null, endDate: null, gameDuration: 90, squadSize: null, isActive: false },
    ]);
    mockPlayerViewApi.getManagerStats.mockResolvedValue(makeStats(0));

    renderCard();

    const trigger = await screen.findByRole('combobox');
    expect(trigger.textContent).toBe('By Tournament');

    await openSelect();
    const options = screen.getAllByRole('option');
    const selected = options.filter(o => o.getAttribute('aria-selected') === 'true');
    expect(selected).toHaveLength(1);
    expect(selected[0].textContent).toBe('By Tournament');
  });

  it('renders the same option order and default under a token (non-manager) session', async () => {
    // A non-empty tournaments list — see the comment on the manager-mode test above.
    mockPlayerViewApi.getSeasons.mockResolvedValue([]);
    mockPlayerViewApi.getTournaments.mockResolvedValue([
      { id: 1, name: 'Spring League', format: 'LEAGUE', season: '2025', startDate: null, endDate: null, gameDuration: 90, squadSize: null, isActive: false },
    ]);
    mockPlayerViewApi.getStats.mockResolvedValue(makeStats(0));

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <PlayerTradingCard playerId={1} player={PLAYER} token="abc123" />
      </QueryClientProvider>,
    );

    const trigger = await screen.findByRole('combobox');
    expect(trigger.textContent).toBe('By Tournament');

    await openSelect();
    const options = screen.getAllByRole('option');
    expect(options.map(o => o.textContent)).toEqual(['By Tournament', 'By Season', 'All Time']);
    const selected = options.filter(o => o.getAttribute('aria-selected') === 'true');
    expect(selected).toHaveLength(1);
    expect(selected[0].textContent).toBe('By Tournament');
  });
});

// ---------------------------------------------------------------------------
// D-100-04 / D-100-05: player-scoped tournament preselection and the All-Time
// empty-list fallback (CARD-22 preselection + fallback behaviours)
// ---------------------------------------------------------------------------
describe('PlayerTradingCard tournament preselection and All-Time fallback (D-100-04, D-100-05)', () => {
  it('preselects the first entry of a player-scoped list with no active-flagged tournament', async () => {
    mockStatsApi.getSeasons.mockResolvedValue([]);
    mockPlayerViewApi.getManagerTournaments.mockResolvedValue([
      { id: 5, name: 'Newest Played', format: 'LEAGUE', season: '2025', startDate: null, endDate: null, gameDuration: 90, squadSize: null, isActive: false },
      { id: 3, name: 'Older Played', format: 'LEAGUE', season: '2024', startDate: null, endDate: null, gameDuration: 90, squadSize: null, isActive: false },
    ]);
    mockPlayerViewApi.getManagerStats.mockResolvedValue(makeStats(0));

    renderCard();

    const trigger = await screen.findByRole('button', { name: /^Tournament\s/ });
    expect(trigger.textContent).toContain('Newest Played');
    expect(trigger.textContent).not.toContain('Older Played');
  });

  it('falls back to the All Time tab and renders no tournament dropdown on an empty player-scoped list', async () => {
    mockStatsApi.getSeasons.mockResolvedValue([]);
    mockPlayerViewApi.getManagerTournaments.mockResolvedValue([]);
    mockPlayerViewApi.getManagerStats.mockResolvedValue(makeStats(0));

    renderCard();

    const trigger = await screen.findByRole('combobox');
    await waitFor(() => expect(trigger.textContent).toBe('All Time'));
    expect(screen.queryByRole('button', { name: /^Tournament\s/ })).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// CR-01: the D-100-05 All-Time fallback must not override an explicit tab choice.
// The tab Select is interactive from first paint, well before the tournaments
// query resolves, so a user can pick By Season inside that loading window. These
// two tests share one deferred-query harness: the control proves the fallback
// DOES fire at the moment the empty list lands, so the second test's "still on
// By Season" assertion is a real gate and not a vacuous pass.
// ---------------------------------------------------------------------------
describe('PlayerTradingCard empty-tournaments fallback vs. an explicit tab choice (CR-01)', () => {
  beforeEach(() => {
    // jsdom does not implement these — Radix Select's pointer-based open/scroll
    // handling needs them stubbed so fireEvent can open the listbox in tests.
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    // Drop any deferred implementation a previous test in this file installed.
    mockPlayerViewApi.getManagerTournaments.mockResolvedValue([]);
  });

  async function switchToTab(label: string) {
    const tabTrigger = await screen.findByRole('combobox');
    fireEvent.pointerDown(tabTrigger, { button: 0, ctrlKey: false });
    fireEvent.click(tabTrigger);
    await waitFor(() => {
      expect(screen.getByRole('option', { name: label })).toBeDefined();
    });
    fireEvent.click(screen.getByRole('option', { name: label }));
  }

  /** Renders uncontrolled with the tournaments query held open; returns its resolver. */
  function renderWithDeferredTournaments() {
    mockStatsApi.getSeasons.mockResolvedValue(['2025', '2024']);
    mockPlayerViewApi.getManagerStats.mockResolvedValue(makeStats(0));

    let resolveTournaments!: (value: unknown[]) => void;
    mockPlayerViewApi.getManagerTournaments.mockReturnValue(
      new Promise<unknown[]>(resolve => {
        resolveTournaments = resolve;
      }),
    );

    renderCard();

    // Resolving is not enough on its own: React Query settles the query across more
    // than one microtask tick, so a bare `act(async () => resolve())` can return with
    // isSuccess still false — which made an earlier draft of the second test below pass
    // against the unfixed component. Flushing a macrotask inside act is what makes the
    // fallback effect actually observe the empty list.
    async function resolveEmpty() {
      resolveTournaments([]);
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });
    }

    return { resolveEmpty };
  }

  it('control: still falls back to All Time when the user has not touched the tab', async () => {
    const { resolveEmpty } = renderWithDeferredTournaments();

    const trigger = await screen.findByRole('combobox');
    expect(trigger.textContent).toBe('By Tournament');

    await resolveEmpty();

    expect(trigger.textContent).toBe('All Time');
  });

  it('keeps an explicit By Season choice made while the tournaments query was still pending', async () => {
    const { resolveEmpty } = renderWithDeferredTournaments();

    await switchToTab('By Season');
    const trigger = await screen.findByRole('combobox');
    expect(trigger.textContent).toBe('By Season');

    await resolveEmpty();

    // Before the CR-01 fix this read 'All Time' — the user's choice was reverted
    // and the underlying stats query switched slices under them.
    expect(trigger.textContent).toBe('By Season');
  });
});

// ---------------------------------------------------------------------------
// WR-02 / CARD-24: switching the uncontrolled card to a cached player must
// re-seed that player's filter defaults instead of keeping the previous
// player's selection. PlayerDetailPage never unmounts the card on a :id
// change, so this is the only path that reaches it — see the WR-02 todo.
// ---------------------------------------------------------------------------
describe('PlayerTradingCard cached player switch (WR-02, CARD-24)', () => {
  beforeEach(() => {
    // Any fetch that resolves hands the card a fresh array reference, which
    // re-fires the pre-fix seed effect after its guard was cleared. The test
    // would then pass against the unfixed card, which is the same trap that
    // caught the CR-01 test's first draft (see renderWithDeferredTournaments
    // above).
    mockPlayerViewApi.getManagerStats.mockReturnValue(new Promise(() => {}));
    mockPlayerViewApi.getManagerTournaments.mockReturnValue(new Promise(() => {}));
    mockStatsApi.getSeasons.mockReturnValue(new Promise(() => {}));
  });

  const PLAYER_TWO = { id: 2, name: 'Player Two', jerseyNumber: 9, photoUrl: null };

  function makeTournament(overrides: Partial<Tournament> & { id: number; name: string }): Tournament {
    return {
      format: 'LEAGUE',
      season: '2025',
      startDate: null,
      endDate: null,
      gameDuration: 90,
      squadSize: null,
      isActive: false,
      hasMatches: false,
      ...overrides,
    };
  }

  /**
   * Renders PlayerTradingCard for player 1 on a shared QueryClient with player 2's
   * tournaments pre-cached but player 1's held on a deferred promise, resolved only
   * via the returned `settlePlayer1`. This mirrors a real network fetch: player 1's
   * data lands in a commit SEPARATE from mount's own effects, which is what leaves
   * the pre-fix guard ref set TRUE and left untouched (nothing resets it again until
   * the player actually changes). Pre-seeding both lists synchronously settles
   * everything inside the single mount commit, where the WR-01 reset effect ALSO
   * always fires (on every mount) immediately after the seed effects and re-clears
   * the guard the same commit sets it — masking the defect this test exists to catch.
   * Returns an async switcher that rerenders the same element in place with
   * playerId=2 — the exact PlayerDetailPage condition (same route element, the :id
   * param mutates in place, no remount).
   */
  function renderSwitchable(firstList: Tournament[], secondList: Tournament[]) {
    // staleTime: Infinity models the app's real 60-second staleTime — a player
    // revisited inside that window is served from cache with no refetch, which
    // is the exact WR-02 trigger condition.
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    client.setQueryData(queryKeys.stats.seasons(), ['2025', '2024']);
    client.setQueryData(queryKeys.players.viewTournamentsManager(2), secondList);

    let resolveFirst!: (value: Tournament[]) => void;
    mockPlayerViewApi.getManagerTournaments.mockImplementation((id: number) =>
      id === 1
        ? new Promise<Tournament[]>(resolve => {
            resolveFirst = resolve;
          })
        : Promise.resolve(secondList),
    );

    const { rerender } = render(
      <QueryClientProvider client={client}>
        <PlayerTradingCard playerId={1} player={PLAYER} />
      </QueryClientProvider>,
    );

    async function settlePlayer1() {
      resolveFirst(firstList);
      // React Query settles across more than one microtask tick — a bare resolve
      // can return before the effects reading the newly-arrived data have run.
      // Flushing a macrotask inside act is what makes seeding actually observe it
      // (same idiom as the CR-01 harness above).
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });
    }

    async function switchToPlayer2() {
      rerender(
        <QueryClientProvider client={client}>
          <PlayerTradingCard playerId={2} player={PLAYER_TWO} />
        </QueryClientProvider>,
      );
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });
    }

    return { settlePlayer1, switchToPlayer2 };
  }

  it("re-seeds the tournament selection to the new player's default when that player's data is already cached", async () => {
    const firstList: Tournament[] = [makeTournament({ id: 1, name: 'Spring League' })];
    const secondList: Tournament[] = [
      makeTournament({ id: 8, name: 'Autumn Cup' }),
      makeTournament({ id: 9, name: 'Winter Cup', isActive: true }),
    ];
    const { settlePlayer1, switchToPlayer2 } = renderSwitchable(firstList, secondList);
    await settlePlayer1();

    const triggerBefore = await screen.findByRole('button', { name: /^Tournament\s/ });
    expect(triggerBefore.textContent).toContain('Spring League');

    await switchToPlayer2();

    const combobox = await screen.findByRole('combobox');
    expect(combobox.textContent).toBe('By Tournament');

    const triggerAfter = await screen.findByRole('button', { name: /^Tournament\s/ });
    expect(triggerAfter.textContent).toContain('Winter Cup');
    expect(triggerAfter.textContent).not.toContain('Spring League');
  });

  it("returns to By Tournament for a cached player with tournaments after the previous player's empty list forced All Time (D-07)", async () => {
    const firstList: Tournament[] = [];
    const secondList: Tournament[] = [
      makeTournament({ id: 8, name: 'Autumn Cup' }),
      makeTournament({ id: 9, name: 'Winter Cup', isActive: true }),
    ];
    const { settlePlayer1, switchToPlayer2 } = renderSwitchable(firstList, secondList);
    await settlePlayer1();

    const comboboxBefore = await screen.findByRole('combobox');
    // Control: proves the fallback actually fires, so the post-switch assertion
    // below is a real gate and not a vacuous pass.
    await waitFor(() => expect(comboboxBefore.textContent).toBe('All Time'));

    await switchToPlayer2();

    const comboboxAfter = await screen.findByRole('combobox');
    expect(comboboxAfter.textContent).toBe('By Tournament');

    const triggerAfter = await screen.findByRole('button', { name: /^Tournament\s/ });
    expect(triggerAfter.textContent).toContain('Winter Cup');
  });
});

describe('PlayerTradingCard position badge cap (CARD-25, CARD-26)', () => {
  // D-09 worst case: the kept six (LCB, RCB, CDM, LCM, CAM, RCM) are all 3-letter codes, and so is
  // the primary (CAM). API order is deliberately not pitch order. Total minutes = 1000.
  const WORST_CASE: PositionMinute[] = [
    { position: 'RCM', minutes: 150 },
    { position: 'GK', minutes: 30 },
    { position: 'CAM', minutes: 300 },
    { position: 'LB', minutes: 50 },
    { position: 'LCB', minutes: 90 },
    { position: 'CDM', minutes: 120 },
    { position: 'RCB', minutes: 60 },
    { position: 'LCM', minutes: 200 },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    mockPlayerViewApi.getManagerStats.mockReturnValue(new Promise(() => {}));
  });

  function renderCardWithBreakdown(breakdown: PositionMinute[]) {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    client.setQueryData(['stats-seasons'], []);
    client.setQueryData(['tournaments'], []);
    client.setQueryData(queryKeys.players.cardStats(1, undefined, 'all-time', [], []), {
      ...makeStats(0),
      positionBreakdown: breakdown,
    });
    return renderCard({ client, controlledTab: 'all-time' });
  }

  it('renders exactly 6 badges for an 8-position player — the top 6 by minutes, in pitch order, no +N marker (CARD-25)', async () => {
    // D-01: keep the 6 with the most minutes, shown in GK->ST order (not minutes order).
    // D-02: hidden positions (GK, LB) are silently dropped, no "+N".
    // D-04: pct is the share of ALL 1000 minutes (CAM 30, not the re-normalised 33).
    renderCardWithBreakdown(WORST_CASE);
    const badges = await screen.findAllByLabelText(/% of minutes$/);
    expect(badges.map(b => b.getAttribute('aria-label'))).toEqual([
      'LCB 9% of minutes',
      'RCB 6% of minutes',
      'CDM 12% of minutes',
      'LCM 20% of minutes',
      'CAM 30% of minutes',
      'RCM 15% of minutes',
    ]);
    expect(screen.queryByLabelText(/^GK /)).toBeNull();
    expect(screen.queryByLabelText(/^LB /)).toBeNull();
    expect(screen.queryByText(/^\+\d/)).toBeNull();
  });

  // Tier of a rendered badge, read from its code span. Colours are compared relatively to the
  // primary's code colour so the test does not depend on how jsdom normalises colours.
  function tiers(labels: string[]): string[] {
    const spans = labels.map(l => screen.getByLabelText(l).firstElementChild as HTMLElement);
    const primary = spans.filter(sp => sp.style.fontSize === '17px');
    expect(primary).toHaveLength(1);
    const primaryColor = primary[0].style.color;
    return spans.map(sp =>
      sp.style.fontSize === '17px' ? 'primary' : sp.style.color === primaryColor ? 'secondary' : 'tertiary',
    );
  }

  it('keeps top-4 tier styling on the shown badges for a 7+ position player (D-03)', async () => {
    renderCardWithBreakdown(WORST_CASE);
    const badges = await screen.findAllByLabelText(/% of minutes$/);
    const labels = badges.map(b => b.getAttribute('aria-label') as string);
    // DOM order LCB, RCB, CDM, LCM, CAM, RCM: CAM primary; LCM, RCM, CDM (close 4th) secondary.
    expect(tiers(labels)).toEqual(['tertiary', 'tertiary', 'secondary', 'secondary', 'primary', 'secondary']);
  });

  it('renders a 6-position player exactly as before — same badges, percentages, order and tiers (CARD-26)', async () => {
    renderCardWithBreakdown([
      { position: 'ST', minutes: 100 },
      { position: 'LB', minutes: 60 },
      { position: 'RW', minutes: 50 },
      { position: 'CB', minutes: 40 },
      { position: 'GK', minutes: 30 },
      { position: 'CM', minutes: 20 },
    ]);
    const badges = await screen.findAllByLabelText(/% of minutes$/);
    const labels = badges.map(b => b.getAttribute('aria-label') as string);
    expect(labels).toEqual([
      'GK 10% of minutes',
      'LB 20% of minutes',
      'CB 13% of minutes',
      'CM 7% of minutes',
      'ST 33% of minutes',
      'RW 17% of minutes',
    ]);
    expect(tiers(labels)).toEqual(['tertiary', 'secondary', 'secondary', 'tertiary', 'primary', 'secondary']);
  });

  // CARD-27 (D-126-03, 121-REVIEW IN-02): the tiers rank by rounded pct, then raw minutes, then pitch
  // order. Both rows round to CB 33% / ST 33% of 1000 minutes; the API order is deliberately not pitch order.
  it.each([
    {
      name: 'equal rounded pct, more raw minutes wins the primary tier (CB 331 vs ST 334: ST primary)',
      breakdown: [
        { position: 'CB', minutes: 331 },
        { position: 'ST', minutes: 334 },
        { position: 'GK', minutes: 202 },
        { position: 'LB', minutes: 133 },
      ],
      expected: ['secondary', 'tertiary', 'secondary', 'primary'],
    },
    {
      name: 'equal pct and equal minutes fall to pitch order (CB 333 vs ST 333: CB primary)',
      breakdown: [
        { position: 'ST', minutes: 333 },
        { position: 'CB', minutes: 333 },
        { position: 'GK', minutes: 202 },
        { position: 'LB', minutes: 132 },
      ],
      expected: ['secondary', 'tertiary', 'primary', 'secondary'],
    },
  ] as { name: string; breakdown: PositionMinute[]; expected: string[] }[])(
    'breaks a rounded-pct tie on raw minutes before pitch order: $name (CARD-27)',
    async ({ breakdown, expected }) => {
      renderCardWithBreakdown(breakdown);
      const badges = await screen.findAllByLabelText(/% of minutes$/);
      const labels = badges.map(b => b.getAttribute('aria-label') as string);
      // DOM order is pitch order: GK, LB, CB, ST.
      expect(labels).toEqual([
        'GK 20% of minutes',
        'LB 13% of minutes',
        'CB 33% of minutes',
        'ST 33% of minutes',
      ]);
      expect(tiers(labels)).toEqual(expected);
    },
  );
});
