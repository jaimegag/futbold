import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { defaultTournamentSelection } from '@/lib/statsFilterOptions';
import { queryKeys } from '@/lib/queryKeys';
import type { AggregateStat } from '@/types/stats';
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
function renderStatsPage(tournaments: Tournament[], seasons: string[], aggregateRows: AggregateStat[] = []) {
  // staleTime: Infinity — no unmocked background refetch can flip the page into
  // an error branch; the seeded cache stays authoritative for the whole test.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  client.setQueryData(queryKeys.stats.seasons(), seasons);
  client.setQueryData(queryKeys.tournaments.all, tournaments);
  mockStatsApi.getAggregateStats.mockResolvedValue(aggregateRows);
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
// previous rows on screen, dimmed and aria-busy, while it loads, instead of the loading
// line. The chosen sort is also still applied afterwards; since STAT-28 (Phase 143) that
// holds because StatsPage owns the sort, not because the table stays mounted.
// ---------------------------------------------------------------------------
describe('StatsPage keeps the previous rows on screen across an uncached tab change (141 WR-01)', () => {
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

// ---------------------------------------------------------------------------
// STAT-28 (Phase 143): StatsPage owns the sort, so it survives "No filter selected", which
// unmounts the table. Fabricated names only; the order each sort gives is worked out by hand.
// ---------------------------------------------------------------------------
const STAT28_ROWS: AggregateStat[] = [
  { playerId: 1, playerName: 'Abe', appearances: 2, goals: 3, assists: 1, minutesPlayed: 100, minPerGame: 50, pctMinutes: 61.3 },
  { playerId: 2, playerName: 'Bea', appearances: 5, goals: 0, assists: 4, minutesPlayed: 250, minPerGame: 50, pctMinutes: 83.3 },
  { playerId: 3, playerName: 'Cleo', appearances: 4, goals: 6, assists: 2, minutesPlayed: 180, minPerGame: 45, pctMinutes: 40 },
  { playerId: 4, playerName: 'Dov', appearances: 1, goals: 2, assists: 0, minutesPlayed: 30, minPerGame: null, pctMinutes: null },
  { playerId: 5, playerName: 'Eve', appearances: 3, goals: 1, assists: 3, minutesPlayed: 90, minPerGame: 30, pctMinutes: 8.7 },
];

const SPRING_LEAGUE = makeTournament({ id: 1, name: 'Spring League' });

function tableOrder(): (string | null | undefined)[] {
  return Array.from(screen.getByRole('table').querySelectorAll('tbody tr')).map(
    tr => tr.querySelector('td')?.textContent,
  );
}

function cardOrder(): (string | null)[] {
  return Array.from(screen.getByTestId('stats-cards').querySelectorAll('[role="button"] span.truncate')).map(
    span => span.textContent,
  );
}

function closeDropdown() {
  fireEvent.keyDown(document.body, { key: 'Escape' });
}

async function clearFilter(fieldLabel: RegExp) {
  fireEvent.click(await screen.findByRole('button', { name: fieldLabel }));
  fireEvent.click(await screen.findByRole('button', { name: 'Clear' }));
  await screen.findByText('No filter selected');
  closeDropdown();
}

async function reselectFilter(fieldLabel: RegExp, optionName: string) {
  fireEvent.click(await screen.findByRole('button', { name: fieldLabel }));
  fireEvent.click(await screen.findByRole('option', { name: optionName }));
  closeDropdown();
}

describe('StatsPage remembers the chosen sort across an emptied selection (STAT-28)', () => {
  it('STAT-28: a sort chosen on By Tournament survives clearing every tournament and reselecting one', async () => {
    renderStatsPage([SPRING_LEAGUE], ['2025'], STAT28_ROWS);

    const assistsHeader = await screen.findByRole('columnheader', { name: /^Assists/ });
    fireEvent.click(within(assistsHeader).getByRole('button'));
    fireEvent.click(within(screen.getByRole('columnheader', { name: /^Assists/ })).getByRole('button'));
    expect(screen.getByRole('columnheader', { name: /^Assists/ }).getAttribute('aria-sort')).toBe('ascending');
    expect(tableOrder()).toEqual(['Dov', 'Abe', 'Cleo', 'Eve', 'Bea']);

    await clearFilter(/^Tournament\s/);
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByTestId('stats-sort-controls')).toBeNull();

    await reselectFilter(/^Tournament\s/, 'Spring League');

    const header = await screen.findByRole('columnheader', { name: /^Assists/ });
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    expect(tableOrder()).toEqual(['Dov', 'Abe', 'Cleo', 'Eve', 'Bea']);
    const controls = within(screen.getByTestId('stats-sort-controls'));
    expect(controls.getByRole('combobox', { name: 'Sort by Assists' })).toBeTruthy();
    expect(controls.getByRole('button', { name: 'Sorted ascending. Switch to descending' })).toBeTruthy();
    expect(controls.getByRole('status').textContent).toBe('Sorted by Assists, ascending');
    expect(cardOrder()).toEqual(tableOrder());
  });
  it('STAT-28: a sort chosen on By Season survives clearing every season and reselecting one', async () => {
    renderStatsPage([SPRING_LEAGUE], ['2025'], STAT28_ROWS);

    fireEvent.click(screen.getByRole('button', { name: 'By Season' }));
    const gamesHeader = await screen.findByRole('columnheader', { name: /^Games/ });
    fireEvent.click(within(gamesHeader).getByRole('button'));
    fireEvent.click(within(screen.getByRole('columnheader', { name: /^Games/ })).getByRole('button'));
    expect(screen.getByRole('columnheader', { name: /^Games/ }).getAttribute('aria-sort')).toBe('ascending');
    expect(tableOrder()).toEqual(['Dov', 'Abe', 'Eve', 'Cleo', 'Bea']);

    await clearFilter(/^Season\s/);
    expect(screen.queryByRole('table')).toBeNull();

    await reselectFilter(/^Season\s/, '2025');

    const header = await screen.findByRole('columnheader', { name: /^Games/ });
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    expect(tableOrder()).toEqual(['Dov', 'Abe', 'Eve', 'Cleo', 'Bea']);
    const controls = within(screen.getByTestId('stats-sort-controls'));
    expect(controls.getByRole('combobox', { name: 'Sort by Games' })).toBeTruthy();
    expect(controls.getByRole('button', { name: 'Sorted ascending. Switch to descending' })).toBeTruthy();
    expect(controls.getByRole('status').textContent).toBe('Sorted by Games, ascending');
    expect(cardOrder()).toEqual(tableOrder());
  });

  it('D-02: a sort on a column the new tab lacks resets to Goals descending and is not remembered, even when the tab changed while the selection was empty', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      renderStatsPage([SPRING_LEAGUE], ['2025'], STAT28_ROWS);

      // By Season starts empty: clear its seeded season first.
      fireEvent.click(screen.getByRole('button', { name: 'By Season' }));
      await clearFilter(/^Season\s/);

      // % Min exists only on By Tournament.
      fireEvent.click(screen.getByRole('button', { name: 'By Tournament' }));
      const pctHeader = await screen.findByRole('columnheader', { name: /^% Min/ });
      fireEvent.click(within(pctHeader).getByRole('button'));
      expect(screen.getByRole('columnheader', { name: /^% Min/ }).getAttribute('aria-sort')).toBe('descending');
      await clearFilter(/^Tournament\s/);

      // The tab changes while the selection is empty: nothing resets yet, because no table is shown.
      fireEvent.click(screen.getByRole('button', { name: 'By Season' }));
      await screen.findByText('No filter selected');
      await reselectFilter(/^Season\s/, '2025');

      const goalsHeader = await screen.findByRole('columnheader', { name: /^Goals/ });
      expect(goalsHeader.getAttribute('aria-sort')).toBe('descending');
      expect(tableOrder()[0]).toBe('Cleo');
      expect(screen.queryByRole('columnheader', { name: /^% Min/ })).toBeNull();
      expect(
        within(screen.getByTestId('stats-sort-controls')).getByRole('combobox', { name: 'Sort by Goals' }),
      ).toBeTruthy();

      // Back on By Tournament, the old % Min sort is not restored.
      fireEvent.click(screen.getByRole('button', { name: 'By Tournament' }));
      await screen.findByText('No filter selected');
      await reselectFilter(/^Tournament\s/, 'Spring League');

      const goalsBack = await screen.findByRole('columnheader', { name: /^Goals/ });
      expect(goalsBack.getAttribute('aria-sort')).toBe('descending');
      expect(tableOrder()[0]).toBe('Cleo');
      expect(screen.getByRole('columnheader', { name: /^% Min/ }).getAttribute('aria-sort')).toBe('none');

      const logged = consoleError.mock.calls.map(call => call.join(' ')).join('\n');
      expect(logged).not.toContain('Cannot update a component');
      expect(logged).not.toContain('does not exist');
    } finally {
      consoleError.mockRestore();
    }
  });
});
