import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PlayerForm } from './PlayerForm';
import type { Player } from '@/types/player';

// POS-12 (D-10): drives the real form, Zod schema, mutation hook and playersApi.
// Only fetch is stubbed, so the assertions run down to the request body.

function stubFetch(status: number, saved: unknown) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status,
    json: async () => saved,
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function renderForm(props: { editingPlayer?: Player | null } = {}) {
  const onClose = vi.fn();
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <PlayerForm open onClose={onClose} editingPlayer={props.editingPlayer} />
    </QueryClientProvider>,
  );
  return { onClose };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('PlayerForm: no position field (POS-12)', () => {
  it('A: add mode shows Name and Jersey Number, with no position field or toggle', () => {
    stubFetch(201, {});
    renderForm();

    expect(screen.getByText('Add Player')).toBeTruthy();
    expect(screen.getByText('Name')).toBeTruthy();
    expect(screen.getByText('Jersey Number')).toBeTruthy();
    expect(screen.queryByText('Main positions')).toBeNull();
    expect(document.body.querySelector('[aria-pressed]')).toBeNull();
    expect(screen.queryByText('GK')).toBeNull();
  });

  it('B: add submit saves with exactly {name, jerseyNumber}', async () => {
    const fetchMock = stubFetch(201, { id: 1, name: 'Alice Smith', jerseyNumber: 10, photoUrl: null, active: true });
    const { onClose } = renderForm();

    fireEvent.change(screen.getByPlaceholderText('e.g. John Garcia'), { target: { value: 'Alice Smith' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. 9'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add player' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url.endsWith('/api/players')).toBe(true);
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toStrictEqual({ name: 'Alice Smith', jerseyNumber: 10 });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('C: edit submit sends exactly {name, jerseyNumber}; the old positions do not travel', async () => {
    const fetchMock = stubFetch(200, { id: 7, name: 'New Name', jerseyNumber: 5, photoUrl: null, active: true });
    // Player still carries `positions` until the Player type is pruned (Task 2).
    const editingPlayer = {
      id: 7, name: 'Old Name', jerseyNumber: 5, photoUrl: null, active: true, positions: ['ST'],
    } as Player;
    const { onClose } = renderForm({ editingPlayer });

    const nameInput = screen.getByPlaceholderText('e.g. John Garcia') as HTMLInputElement;
    expect(nameInput.value).toBe('Old Name');
    fireEvent.change(nameInput, { target: { value: 'New Name' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url.endsWith('/api/players/7')).toBe(true);
    expect(init.method).toBe('PUT');
    expect(JSON.parse(init.body as string)).toStrictEqual({ name: 'New Name', jerseyNumber: 5 });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });
});
