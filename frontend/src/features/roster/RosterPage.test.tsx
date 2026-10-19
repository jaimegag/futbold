import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { RosterPage } from './RosterPage';

vi.mock('@/hooks/useCanWrite', () => ({
  useCanWrite: () => false,
}));

// ROST-22 / D-03: the exact JSON shape Plan 01's IT pins for GET /api/players. Only fetch is
// stubbed, so the date travels through the real playersApi, useQuery and PlayerTable.
const PLAYERS = [
  { id: 1, name: 'Alex Ruiz', jerseyNumber: 11, photoUrl: null, active: true, lastAppeared: '2026-03-21', joinedSeason: '2024-25' },
  { id: 2, name: 'Dana Kim', jerseyNumber: 2, photoUrl: null, active: true, lastAppeared: null, joinedSeason: null },
];

function stubFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: async () => (String(url).endsWith('/api/players') ? PLAYERS : []),
      }),
    ),
  );
}

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <RosterPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('RosterPage: Last appeared column (ROST-22, D-03, D-04)', () => {
  it('R1: backend-shaped lastAppeared JSON renders as a formatted date, and null as a dash', async () => {
    stubFetch();
    renderPage();

    const table = await screen.findByRole('table');
    const headers = within(table).getAllByRole('columnheader').map((h) => h.textContent ?? '');
    expect(headers.some((h) => h.includes('Last appeared'))).toBe(true);

    const rows = within(table).getAllByRole('row');
    const alexRow = rows.find((r) => within(r).queryByText('Alex Ruiz'));
    const danaRow = rows.find((r) => within(r).queryByText('Dana Kim'));
    expect(alexRow).toBeTruthy();
    expect(danaRow).toBeTruthy();

    expect(within(alexRow!).getByText('Mar 21, 2026')).toBeTruthy();

    const notPlayed = within(danaRow!).getByText('Not played yet');
    expect(notPlayed.classList.contains('sr-only')).toBe(true);
    const dash = within(danaRow!).getAllByText('—').find((el) => el.getAttribute('aria-hidden') === 'true');
    expect(dash).toBeTruthy();
  });
});
