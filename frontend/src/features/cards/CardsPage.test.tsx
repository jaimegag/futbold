import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CardsPage } from './CardsPage';
import type { Player } from '@/types/player';

// Mock PlayerTradingCard to avoid cascading query setup — we only test CardsPage behaviour
vi.mock('@/features/player-detail/PlayerTradingCard', () => ({
  PlayerTradingCard: ({ player }: { player: { name: string; jerseyNumber: number } }) => (
    <div data-testid="trading-card">{player.name} #{player.jerseyNumber}</div>
  ),
}));

function makePlayer(overrides: Partial<Player> & { id: number; jerseyNumber: number }): Player {
  return {
    name: `Player ${overrides.id}`,
    positions: [],
    photoUrl: null,
    active: true,
    ...overrides,
  };
}

function renderWithQueryClient(players: Player[], isLoading = false) {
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
