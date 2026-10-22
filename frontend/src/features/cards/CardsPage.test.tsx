import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CardsPage } from './CardsPage';
import type { Player } from '@/types/player';
import type { Tournament } from '@/types/tournament';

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

// Mock PlayerTradingCard to avoid cascading query setup — we only test CardsPage behaviour
vi.mock('@/features/player-detail/PlayerTradingCard', () => ({
  PlayerTradingCard: ({ player }: { player: { name: string; jerseyNumber: number } }) => (
    <div data-testid="trading-card">{player.name} #{player.jerseyNumber}</div>
  ),
}));

function makePlayer(overrides: Partial<Player> & { id: number; jerseyNumber: number }): Player {
  return {
    name: `Player ${overrides.id}`,
    photoUrl: null,
    active: true,
    lastAppeared: null,
    joinedSeason: null,
    lastSeasonPositionMinutes: [],
    ...overrides,
  };
}

function renderWithQueryClient(players: Player[]) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  // Pre-populate all three caches CardsPage reads
  client.setQueryData(['players'], players);
  client.setQueryData(['stats-seasons'], []);
  client.setQueryData(['tournaments'], []);

  return render(
    <QueryClientProvider client={client}>
      <CardsPage />
    </QueryClientProvider>,
  );
}

describe('CardsPage', () => {
  it('excludes inactive players from the grid', () => {
    const players: Player[] = [
      makePlayer({ id: 1, jerseyNumber: 7, active: true }),
      makePlayer({ id: 2, jerseyNumber: 9, name: 'Inactive Joe', active: false }),
      makePlayer({ id: 3, jerseyNumber: 5, active: true }),
    ];
    renderWithQueryClient(players);

    const cards = screen.getAllByTestId('trading-card');
    // Only the two active players should appear
    expect(cards).toHaveLength(2);
    expect(screen.queryByText(/Inactive Joe/)).toBeNull();
  });

  it('renders players sorted by jersey number ascending', () => {
    const players: Player[] = [
      makePlayer({ id: 1, jerseyNumber: 10, name: 'Ten' }),
      makePlayer({ id: 2, jerseyNumber: 3, name: 'Three' }),
      makePlayer({ id: 3, jerseyNumber: 7, name: 'Seven' }),
    ];
    renderWithQueryClient(players);

    const cards = screen.getAllByTestId('trading-card');
    expect(cards[0].textContent).toContain('#3');
    expect(cards[1].textContent).toContain('#7');
    expect(cards[2].textContent).toContain('#10');
  });

  it('renders "No active players" empty state when zero active players exist', () => {
    const players: Player[] = [
      makePlayer({ id: 1, jerseyNumber: 7, active: false }),
    ];
    renderWithQueryClient(players);

    expect(screen.getByText('No active players')).toBeDefined();
    expect(screen.queryByTestId('trading-card')).toBeNull();
  });

  it('renders "Loading cards..." while the players query is in flight', () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    // Do NOT pre-populate ['players'] — leave query pending to trigger isLoading
    // Pre-populate only the secondary queries so they don't interfere
    client.setQueryData(['stats-seasons'], []);
    client.setQueryData(['tournaments'], []);

    render(
      <QueryClientProvider client={client}>
        <CardsPage />
      </QueryClientProvider>,
    );

    expect(screen.getByText('Loading cards...')).toBeDefined();
  });
});

describe('CardsPage tab bar order and default (CARD-21)', () => {
  it('renders the three tabs in DOM order By Tournament, By Season, All Time', () => {
    const players: Player[] = [makePlayer({ id: 1, jerseyNumber: 7 })];
    const tournaments: Tournament[] = [makeTournament({ id: 1, name: 'Spring League' })];
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['players'], players);
    client.setQueryData(['stats-seasons'], []);
    client.setQueryData(['tournaments'], tournaments);

    render(
      <QueryClientProvider client={client}>
        <CardsPage />
      </QueryClientProvider>,
    );

    // Read positionally, never by name lookup — a name lookup cannot observe order.
    const tabButtons = screen
      .getAllByRole('button')
      .filter(b => ['By Tournament', 'By Season', 'All Time'].includes(b.textContent ?? ''));
    expect(tabButtons.map(b => b.textContent)).toEqual(['By Tournament', 'By Season', 'All Time']);
  });

  it('opens on By Tournament with exactly one tab aria-pressed=true against a non-empty tournament list', () => {
    const players: Player[] = [makePlayer({ id: 1, jerseyNumber: 7 })];
    const tournaments: Tournament[] = [makeTournament({ id: 1, name: 'Spring League' })];
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['players'], players);
    client.setQueryData(['stats-seasons'], []);
    client.setQueryData(['tournaments'], tournaments);

    render(
      <QueryClientProvider client={client}>
        <CardsPage />
      </QueryClientProvider>,
    );

    const tabButtons = screen
      .getAllByRole('button')
      .filter(b => ['By Tournament', 'By Season', 'All Time'].includes(b.textContent ?? ''));
    const pressed = tabButtons.filter(b => b.getAttribute('aria-pressed') === 'true');
    expect(pressed).toHaveLength(1);
    expect(pressed[0].textContent).toBe('By Tournament');
  });
});

describe('CardsPage tournament preselection and All-Time fallback (D-100-03, D-100-05)', () => {
  it('preselects the active-flagged tournament out of three, not tournaments[0]', async () => {
    const players: Player[] = [makePlayer({ id: 1, jerseyNumber: 7 })];
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Winter Cup' }),
      makeTournament({ id: 2, name: 'Spring League', isActive: true }),
      makeTournament({ id: 3, name: 'Summer Classic' }),
    ];
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    client.setQueryData(['players'], players);
    client.setQueryData(['stats-seasons'], []);
    client.setQueryData(['tournaments'], tournaments);

    render(
      <QueryClientProvider client={client}>
        <CardsPage />
      </QueryClientProvider>,
    );

    // Default tab is already by-tournament — the tournament dropdown trigger composes
    // "Tournament <value>" (G-94-4); it must show the active-flagged tournament's name.
    const trigger = await screen.findByRole('button', { name: /^Tournament\s/ });
    expect(trigger.textContent).toContain('Spring League');
    expect(trigger.textContent).not.toContain('Winter Cup');
  });

  it('falls back to the All Time tab when the tournament list resolves successfully to empty', async () => {
    const players: Player[] = [makePlayer({ id: 1, jerseyNumber: 7 })];
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    client.setQueryData(['players'], players);
    client.setQueryData(['stats-seasons'], []);
    client.setQueryData(['tournaments'], []);

    render(
      <QueryClientProvider client={client}>
        <CardsPage />
      </QueryClientProvider>,
    );

    const tabButtons = await screen.findAllByRole('button');
    const filterTabs = tabButtons.filter(b => ['By Tournament', 'By Season', 'All Time'].includes(b.textContent ?? ''));
    await waitFor(() => {
      const pressed = filterTabs.filter(b => b.getAttribute('aria-pressed') === 'true');
      expect(pressed).toHaveLength(1);
      expect(pressed[0].textContent).toBe('All Time');
    });
    // The empty selection message must NOT render once the fallback has landed.
    expect(screen.queryByText('No filter selected')).toBeNull();
  });
});

describe('CardsPage filter trigger accessible name (Phase 94 gap closure, G-94-4)', () => {
  it('composes "Season <value>" as the By Season trigger\'s accessible name', async () => {
    const players: Player[] = [makePlayer({ id: 1, jerseyNumber: 7 })];
    // staleTime: Infinity — no api mocks exist in this file (unlike MatchesPage.test.tsx),
    // and an `await find*` query gives an unmocked background refetch time to fail and flip
    // the page into its error branch. Infinity keeps the seeded cache authoritative.
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    client.setQueryData(['players'], players);
    client.setQueryData(['stats-seasons'], ['2025', '2024']);
    client.setQueryData(['tournaments'], []);

    render(
      <QueryClientProvider client={client}>
        <CardsPage />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'By Season' }));

    // Bound to the exact element (not "a button with this name exists somewhere") — the
    // season selector seeds its default selection to the newest season on mount.
    const trigger = await screen.findByRole('button', { name: /^Season\s/ });
    expect(trigger.textContent).toContain('2025');
  });

  it('composes "Tournament <value>" as the By Tournament trigger\'s accessible name', async () => {
    const players: Player[] = [makePlayer({ id: 1, jerseyNumber: 7 })];
    const tournaments: Tournament[] = [makeTournament({ id: 1, name: 'Spring League' })];
    // staleTime: Infinity — no api mocks exist in this file (unlike MatchesPage.test.tsx),
    // and an `await find*` query gives an unmocked background refetch time to fail and flip
    // the page into its error branch. Infinity keeps the seeded cache authoritative.
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    client.setQueryData(['players'], players);
    client.setQueryData(['stats-seasons'], []);
    client.setQueryData(['tournaments'], tournaments);

    render(
      <QueryClientProvider client={client}>
        <CardsPage />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'By Tournament' }));

    const trigger = await screen.findByRole('button', { name: /^Tournament\s/ });
    expect(trigger.textContent).toContain('Spring League');
  });
});
