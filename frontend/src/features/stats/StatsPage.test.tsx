import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { defaultTournamentSelection } from '@/lib/statsFilterOptions';
import { queryKeys } from '@/lib/queryKeys';
import type { Tournament } from '@/types/tournament';

vi.mock('@/api/stats', () => ({
  statsApi: {
    getSeasons: vi.fn(),
    getAggregateStats: vi.fn(),
    getPositionBreakdown: vi.fn(),
    getPlayerStatBreakdown: vi.fn(),
  },
}));
vi.mock('@/api/tournaments', () => ({
  tournamentsApi: {
    getAll: vi.fn(),
  },
}));

import { StatsPage } from './StatsPage';
import { statsApi } from '@/api/stats';

const mockStatsApi = statsApi as unknown as {
  getSeasons: ReturnType<typeof vi.fn>;
  getAggregateStats: ReturnType<typeof vi.fn>;
  getPositionBreakdown: ReturnType<typeof vi.fn>;
  getPlayerStatBreakdown: ReturnType<typeof vi.fn>;
};

function makeTournament(overrides: Partial<Tournament> & { id: number; name: string }): Tournament {
  return {
    format: 'LEAGUE',
    season: '2024',
    startDate: null,
    endDate: null,
    gameDuration: 90,
    squadSize: null,
    isActive: false,
    hasMatches: false,
    ...overrides,
  };
}

describe('defaultTournamentSelection (STAT-15)', () => {
  it('returns an empty array given an empty tournament list', () => {
    expect(defaultTournamentSelection([])).toEqual([]);
  });

  it('returns a one-element array holding the id of a single unflagged tournament', () => {
    const tournaments = [makeTournament({ id: 1, name: 'Only Cup' })];
    expect(defaultTournamentSelection(tournaments)).toEqual(['1']);
  });

  it('returns the flagged tournament id when a non-first row is flagged active', () => {
    const tournaments = [
      makeTournament({ id: 1, name: 'Spring League' }),
      makeTournament({ id: 2, name: 'Winter Cup', isActive: true }),
      makeTournament({ id: 3, name: 'Summer Classic' }),
    ];
    expect(defaultTournamentSelection(tournaments)).toEqual(['2']);
  });

  it('returns exactly one element (never two, never a duplicate) when the FIRST row is flagged active — the adjacency edge', () => {
    const tournaments = [
      makeTournament({ id: 1, name: 'Spring League', isActive: true }),
      makeTournament({ id: 2, name: 'Winter Cup' }),
    ];
    const result = defaultTournamentSelection(tournaments);
    expect(result).toHaveLength(1);
    expect(result).toEqual(['1']);
  });

  it('falls back to the FIRST tournament id when none is flagged active', () => {
    const tournaments = [
      makeTournament({ id: 1, name: 'Spring League' }),
      makeTournament({ id: 2, name: 'Winter Cup' }),
      makeTournament({ id: 3, name: 'Summer Classic' }),
    ];
    expect(defaultTournamentSelection(tournaments)).toEqual(['1']);
  });

  it('treats rows whose isActive is absent/undefined exactly like the none-flagged case', () => {
    const tournaments = [
      { id: 1, name: 'Spring League' } as unknown as Tournament,
      { id: 2, name: 'Winter Cup' } as unknown as Tournament,
    ];
    expect(defaultTournamentSelection(tournaments)).toEqual(['1']);
  });

  it('never returns more than one element, across a list with several rows', () => {
    const tournaments = [
      makeTournament({ id: 1, name: 'Spring League' }),
      makeTournament({ id: 2, name: 'Winter Cup', isActive: true }),
      makeTournament({ id: 3, name: 'Summer Classic' }),
      makeTournament({ id: 4, name: 'Fall Friendly' }),
    ];
    expect(defaultTournamentSelection(tournaments).length).toBeLessThanOrEqual(1);
  });
});

// ---------------------------------------------------------------------------
// D-04 / SC-2: StatsPage takes its filter state from the shared hook and
// renders its tab bar from STATS_FILTER_OPTIONS. A zero-tournament team lands
// on All Time (the one deliberate user-visible change this phase makes).
// ---------------------------------------------------------------------------
function renderStatsPage(tournaments: Tournament[], seasons: string[]) {
  // staleTime: Infinity — no unmocked background refetch can flip the page into
  // an error branch; the seeded cache stays authoritative for the whole test.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  client.setQueryData(queryKeys.stats.seasons(), seasons);
  client.setQueryData(queryKeys.tournaments.all, tournaments);
  mockStatsApi.getAggregateStats.mockResolvedValue([]);
  mockStatsApi.getPositionBreakdown.mockResolvedValue([]);

  return render(
    <QueryClientProvider client={client}>
      <StatsPage />
    </QueryClientProvider>,
  );
}

describe('StatsPage filter defaults (D-04, SC-2)', () => {
  it('opens on All Time and shows stats when the tournament list resolves successfully to empty (D-04)', async () => {
    renderStatsPage([], ['2025', '2024']);

    await waitFor(() => {
      expect(mockStatsApi.getAggregateStats).toHaveBeenCalledWith(undefined);
    });
    expect(screen.queryByText('No filter selected')).toBeNull();
    expect(screen.queryByRole('button', { name: /^Tournament\s/ })).toBeNull();
  });

  it('renders the three filter tab buttons in DOM order By Tournament, By Season, All Time (SC-2)', () => {
    renderStatsPage([], []);

    // Read positionally, never by name lookup — a name lookup cannot observe order.
    const tabButtons = screen
      .getAllByRole('button')
      .filter(b => ['By Tournament', 'By Season', 'All Time'].includes(b.textContent ?? ''));
    expect(tabButtons.map(b => b.textContent)).toEqual(['By Tournament', 'By Season', 'All Time']);
  });

  it('preselects the active-flagged tournament, not tournaments[0] (SC-2)', async () => {
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Winter Cup' }),
      makeTournament({ id: 2, name: 'Spring League', isActive: true }),
    ];
    renderStatsPage(tournaments, []);

    const trigger = await screen.findByRole('button', { name: /^Tournament\s/ });
    expect(trigger.textContent).toContain('Spring League');
    expect(trigger.textContent).not.toContain('Winter Cup');

    await waitFor(() => {
      expect(mockStatsApi.getAggregateStats).toHaveBeenCalledWith(
        expect.objectContaining({ tournamentIds: ['2'] }),
      );
    });
  });
});

// ---------------------------------------------------------------------------
// WR-01 (Phase 141): a tab or filter change to data that is not cached yet keeps the
// previous rows on screen while it loads. AggregateStatsTable therefore stays mounted,
// and the manager's chosen sort survives instead of falling back to Goals.
// ---------------------------------------------------------------------------
describe('StatsPage keeps the chosen sort across an uncached tab change (141 WR-01)', () => {
  it('a sort chosen on All Time is still applied after By Season finishes loading, with the old rows dimmed meanwhile', async () => {
    const stat = (playerId: number, playerName: string, goals: number, assists: number) => ({
      playerId, playerName, appearances: 1, goals, assists, minutesPlayed: 90, minPerGame: 90, pctMinutes: 100,
    });
    // Queued before render: the All Time fetch starts as soon as the page mounts.
    mockStatsApi.getAggregateStats.mockReset();
    mockStatsApi.getAggregateStats.mockResolvedValueOnce([stat(1, 'Abe', 3, 0), stat(2, 'Bea', 0, 4)]);
    let resolveSeason: (rows: unknown[]) => void = () => {};
    mockStatsApi.getAggregateStats.mockImplementationOnce(
      () => new Promise(resolve => { resolveSeason = resolve; }),
    );
    renderStatsPage([], ['2025']);

    const assistsHeader = await screen.findByRole('columnheader', { name: /^Assists/ });
    fireEvent.click(within(assistsHeader).getByRole('button'));
    const controls = screen.getByTestId('stats-sort-controls');
    await within(controls).findByRole('combobox', { name: 'Sort by Assists' });

    fireEvent.click(screen.getByRole('button', { name: 'By Season' }));
    await waitFor(() => {
      expect(mockStatsApi.getAggregateStats).toHaveBeenCalledWith({ seasons: ['2025'] });
    });
    // While By Season loads, the All Time rows stay mounted but dimmed and marked busy.
    const results = screen.getByTestId('stats-results');
    await waitFor(() => expect(results.getAttribute('aria-busy')).toBe('true'));
    expect(results.className).toContain('opacity-50');

    resolveSeason([stat(1, 'Abe', 5, 1), stat(2, 'Bea', 1, 6)]);

    await waitFor(() => {
      const names = Array.from(screen.getByRole('table').querySelectorAll('tbody tr')).map(
        tr => tr.querySelector('td')?.textContent,
      );
      expect(names).toEqual(['Bea', 'Abe']);
    });
    expect(
      within(screen.getByTestId('stats-sort-controls')).getByRole('combobox', { name: 'Sort by Assists' }),
    ).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: /^Assists/ }).getAttribute('aria-sort')).toBe('descending');
    await waitFor(() => expect(screen.getByTestId('stats-results').getAttribute('aria-busy')).toBe('false'));
    expect(screen.getByTestId('stats-results').className).not.toContain('opacity-50');
  });

  it('the position breakdown keeps its previous rows on screen while By Season loads', async () => {
    mockStatsApi.getAggregateStats.mockReset();
    mockStatsApi.getPositionBreakdown.mockReset();
    mockStatsApi.getPositionBreakdown.mockResolvedValueOnce([
      { playerId: 7, playerName: 'Gus', positionMinutes: [{ position: 'GK', minutes: 90 }] },
    ]);
    mockStatsApi.getPositionBreakdown.mockImplementationOnce(() => new Promise(() => {}));
    renderStatsPage([], ['2025']);

    await screen.findByText('Gus');
    fireEvent.click(screen.getByRole('button', { name: 'By Season' }));
    await waitFor(() => {
      expect(mockStatsApi.getPositionBreakdown).toHaveBeenCalledWith({ seasons: ['2025'] });
    });
    expect(screen.getByText('Gus')).toBeTruthy();
    expect(screen.getByTestId('stats-results').getAttribute('aria-busy')).toBe('true');
  });
});
