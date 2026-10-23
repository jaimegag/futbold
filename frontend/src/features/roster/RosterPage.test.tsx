import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { RosterPage } from './RosterPage';

const canWriteMock = vi.hoisted(() => ({ value: false }));
vi.mock('@/hooks/useCanWrite', () => ({
  useCanWrite: () => canWriteMock.value,
}));

// ROST-22 / D-03: the exact JSON shape Plan 01's IT pins for GET /api/players. Only fetch is
// stubbed, so the date travels through the real playersApi, useQuery and PlayerTable.
// ROST-25 / D-127-06: lastSeasonPositionMinutes is each player's own last season, picked server-side.
// Alex's ST is 5 of 95 minutes, under the 10% floor deriveActualRoles still applies.
const PLAYERS = [
  {
    id: 1, name: 'Alex Ruiz', jerseyNumber: 11, photoUrl: null, active: true, lastAppeared: '2026-03-21', joinedSeason: '2024-25',
    lastSeasonPositionMinutes: [{ position: 'CB', minutes: 50 }, { position: 'CM', minutes: 40 }, { position: 'ST', minutes: 5 }],
  },
  { id: 2, name: 'Dana Kim', jerseyNumber: 2, photoUrl: null, active: true, lastAppeared: null, joinedSeason: null, lastSeasonPositionMinutes: [] },
];

// A disagreeing all-time breakdown: only the pre-phase RosterPage requests it, and it would show GK for Alex.
const ALL_TIME_BREAKDOWN = [{ playerId: 1, playerName: 'Alex Ruiz', positionMinutes: [{ position: 'GK', minutes: 500 }] }];

function stubFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: async () => {
          if (String(url).endsWith('/api/players')) return PLAYERS;
          if (String(url).includes('/stats/position-breakdown')) return ALL_TIME_BREAKDOWN;
          return [];
        },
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
  vi.restoreAllMocks();
  canWriteMock.value = false;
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

describe("RosterPage: Actual Positions from each player's own last season (ROST-25)", () => {
  it('R2: badges come from the players query in both layouts, the floor still applies, no breakdown request', async () => {
    stubFetch();
    renderPage();

    const table = await screen.findByRole('table');
    const rows = within(table).getAllByRole('row');
    const alexRow = rows.find((r) => within(r).queryByText('Alex Ruiz'))!;
    const danaRow = rows.find((r) => within(r).queryByText('Dana Kim'))!;
    expect(alexRow).toBeTruthy();
    expect(danaRow).toBeTruthy();

    // Badges arrive with the players query (D-127-06), so await them.
    expect(await within(alexRow).findByText('CB')).toBeTruthy();
    expect(within(alexRow).getByText('CM')).toBeTruthy();
    expect(within(alexRow).queryByText('ST')).toBeNull(); // 5 of 95 minutes: under the 10% floor
    expect(within(alexRow).queryByText('GK')).toBeNull(); // the all-time breakdown is never read
    for (const code of ['CB', 'CM', 'ST', 'GK']) {
      expect(within(danaRow).queryByText(code)).toBeNull(); // [] renders no badge
    }

    // ROADMAP criterion 3: the card stack matches the table.
    const cards = screen.getByTestId('roster-cards');
    expect(within(cards).getAllByText('CB')).toHaveLength(1);
    expect(within(cards).getAllByText('CM')).toHaveLength(1);
    expect(within(cards).queryByText('ST')).toBeNull();
    expect(within(cards).queryByText('GK')).toBeNull();

    // D-127-07: the roster makes no all-time breakdown request.
    const fetchMock = globalThis.fetch as unknown as ReturnType<typeof vi.fn>;
    const urls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(urls.some((u) => u.includes('/stats/position-breakdown'))).toBe(false);
  });
});

// Plan 124-03 prohibition: the native confirm() guards on Deactivate and Delete must stay.
describe('RosterPage: destructive actions stay confirm()-guarded (ROST-20)', () => {
  const requests = (fetchMock: ReturnType<typeof vi.fn>) =>
    fetchMock.mock.calls.map((c) => `${(c[1] as RequestInit | undefined)?.method ?? 'GET'} ${String(c[0])}`);

  async function setup(confirmResult: boolean) {
    canWriteMock.value = true;
    stubFetch();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(confirmResult);
    renderPage();
    await screen.findByRole('table');
    return { confirmSpy, fetchMock: globalThis.fetch as unknown as ReturnType<typeof vi.fn> };
  }

  // jsdom ignores md:hidden, so the desktop Actions cell and the mobile card both render
  // PlayerRowActions: every action has two buttons (124 IN-05, D-128-08). Click them all.
  const DEACTIVATE_MESSAGE = 'Deactivate Alex Ruiz? They will remain in the roster history.';
  const DELETE_MESSAGE = 'Permanently delete Alex Ruiz? This cannot be undone.';

  it('declining the Deactivate confirm sends no PATCH, with the exact message', async () => {
    const { confirmSpy, fetchMock } = await setup(false);
    const buttons = screen.getAllByRole('button', { name: 'Deactivate Alex Ruiz' });
    expect(buttons).toHaveLength(2);
    for (const button of buttons) fireEvent.click(button);
    expect(confirmSpy).toHaveBeenCalledTimes(buttons.length);
    for (const call of confirmSpy.mock.calls) expect(call[0]).toBe(DEACTIVATE_MESSAGE);
    // mutate() defers mutationFn past onMutate, so let a wrongly-fired request reach fetch first.
    await new Promise((r) => setTimeout(r, 0));
    expect(requests(fetchMock).some((r) => r.startsWith('PATCH'))).toBe(false);
  });

  it('declining the Delete confirm sends no DELETE, with the exact message', async () => {
    const { confirmSpy, fetchMock } = await setup(false);
    const buttons = screen.getAllByRole('button', { name: 'Delete Alex Ruiz' });
    expect(buttons).toHaveLength(2);
    for (const button of buttons) fireEvent.click(button);
    expect(confirmSpy).toHaveBeenCalledTimes(buttons.length);
    for (const call of confirmSpy.mock.calls) expect(call[0]).toBe(DELETE_MESSAGE);
    // mutate() defers mutationFn past onMutate, so let a wrongly-fired request reach fetch first.
    await new Promise((r) => setTimeout(r, 0));
    expect(requests(fetchMock).some((r) => r.startsWith('DELETE'))).toBe(false);
  });

  it('accepting the confirms sends the PATCH deactivate and DELETE requests', async () => {
    const { confirmSpy, fetchMock } = await setup(true);
    const count = (method: string, suffix: string) =>
      requests(fetchMock).filter((r) => r.startsWith(method) && r.endsWith(suffix)).length;

    const deactivateButtons = screen.getAllByRole('button', { name: 'Deactivate Alex Ruiz' });
    for (const button of deactivateButtons) fireEvent.click(button);
    await waitFor(() => expect(count('PATCH', '/players/1/deactivate')).toBe(deactivateButtons.length));
    expect(confirmSpy).toHaveBeenCalledTimes(deactivateButtons.length);

    const deleteButtons = screen.getAllByRole('button', { name: 'Delete Alex Ruiz' });
    for (const button of deleteButtons) fireEvent.click(button);
    await waitFor(() => expect(count('DELETE', '/players/1')).toBe(deleteButtons.length));
    expect(confirmSpy).toHaveBeenCalledTimes(deactivateButtons.length + deleteButtons.length);
  });
});
