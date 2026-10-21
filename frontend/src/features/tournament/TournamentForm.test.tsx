import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';
import { TournamentForm } from './TournamentForm';
import type { Tournament } from '@/types/tournament';

vi.mock('@/api/tournaments', () => ({
  tournamentsApi: {
    create: vi.fn(() => Promise.resolve({ id: 1 })),
    update: vi.fn(() => Promise.resolve({ id: 1 })),
  },
}));

import { tournamentsApi } from '@/api/tournaments';

const mockCreate = tournamentsApi.create as ReturnType<typeof vi.fn>;
const mockUpdate = tournamentsApi.update as ReturnType<typeof vi.fn>;

function renderForm() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TournamentForm open onClose={vi.fn()} />
    </QueryClientProvider>,
  );
}

describe('TournamentForm squad size selector (POS-01)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // jsdom does not implement these — Radix Select's pointer-based open/scroll
    // handling needs them stubbed so fireEvent can open the listbox in tests.
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('defaults the squad size trigger to 9 (9v9) on a new tournament', async () => {
    renderForm();
    const trigger = await screen.findByRole('combobox', { name: /squad size/i }).catch(() =>
      // FormLabel isn't wired via aria-labelledby in this UI kit — fall back to the last combobox
      screen.getAllByRole('combobox').slice(-1)[0],
    );
    expect(trigger.textContent).toContain('9');
  });

  it('offers 7, 9, and 11 as selectable squad-size options', async () => {
    renderForm();
    const triggers = screen.getAllByRole('combobox');
    const squadSizeTrigger = triggers[triggers.length - 1];

    fireEvent.pointerDown(squadSizeTrigger, { button: 0, ctrlKey: false });
    fireEvent.click(squadSizeTrigger);

    await waitFor(() => {
      expect(screen.getByRole('option', { name: '7 (7v7)' })).toBeDefined();
    });
    expect(screen.getByRole('option', { name: '9 (9v9)' })).toBeDefined();
    expect(screen.getByRole('option', { name: '11 (11v11)' })).toBeDefined();
  });

  it('submits the selected squad size (11) as a number, not the default 9', async () => {
    renderForm();

    fireEvent.change(screen.getByPlaceholderText('e.g. Liga Local'), { target: { value: 'Test League' } });

    const triggers = screen.getAllByRole('combobox');
    const squadSizeTrigger = triggers[triggers.length - 1];
    fireEvent.pointerDown(squadSizeTrigger, { button: 0, ctrlKey: false });
    fireEvent.click(squadSizeTrigger);
    const option11 = await screen.findByRole('option', { name: '11 (11v11)' });
    fireEvent.pointerUp(option11);
    fireEvent.click(option11);

    await waitFor(() => {
      expect(squadSizeTrigger.textContent).toContain('11');
    });

    fireEvent.click(screen.getByRole('button', { name: /add tournament/i }));

    await waitFor(() => {
      expect(mockCreate).toHaveBeenCalled();
    });
    const dto = mockCreate.mock.calls[0][0];
    expect(dto.squadSize).toBe(11);
    expect(typeof dto.squadSize).toBe('number');
  });
});

const LOCK_NOTE = 'Squad size is fixed once matches exist — delete the matches to change it';

const LOCKED: Tournament = {
  id: 5,
  name: 'Copa Regional',
  format: 'CUP',
  season: '2025',
  startDate: null,
  endDate: null,
  gameDuration: 90,
  squadSize: 9,
  isActive: false,
  hasMatches: true,
};

function renderEditForm(tournament: Tournament, onClose = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TournamentForm open onClose={onClose} editingTournament={tournament} />
    </QueryClientProvider>,
  );
}

describe('TournamentForm squad size lock (MATCH-16)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('disables the squad size select in place and shows the fixed-size note when the tournament has matches (D-126-05)', async () => {
    renderEditForm(LOCKED);

    expect(screen.getByText('Squad Size')).toBeDefined();
    const triggers = screen.getAllByRole('combobox');
    const squadSizeTrigger = triggers[triggers.length - 1] as HTMLButtonElement;
    expect(squadSizeTrigger.disabled).toBe(true);
    expect(screen.getByText(LOCK_NOTE)).toBeDefined();

    fireEvent.pointerDown(squadSizeTrigger, { button: 0, ctrlKey: false });
    fireEvent.click(squadSizeTrigger);
    expect(screen.queryByRole('option', { name: '7 (7v7)' })).toBeNull();

    // D-126-06: the locked form still submits the stored size
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalled();
    });
    const [id, dto] = mockUpdate.mock.calls[0];
    expect(id).toBe(5);
    expect(dto.squadSize).toBe(9);
    expect(dto.name).toBe('Copa Regional');
  });

  it('leaves the squad size select enabled and the note hidden when the tournament has no matches (D-126-05)', async () => {
    renderEditForm({ ...LOCKED, hasMatches: false });

    const triggers = screen.getAllByRole('combobox');
    const squadSizeTrigger = triggers[triggers.length - 1] as HTMLButtonElement;
    expect(squadSizeTrigger.disabled).toBe(false);
    expect(screen.queryByText(LOCK_NOTE)).toBeNull();

    fireEvent.pointerDown(squadSizeTrigger, { button: 0, ctrlKey: false });
    fireEvent.click(squadSizeTrigger);
    expect(await screen.findByRole('option', { name: '7 (7v7)' })).toBeDefined();
  });

  it('leaves the Add form unlocked with no note (D-126-05)', () => {
    renderForm();

    const triggers = screen.getAllByRole('combobox');
    expect((triggers[triggers.length - 1] as HTMLButtonElement).disabled).toBe(false);
    expect(screen.queryByText(LOCK_NOTE)).toBeNull();
  });

  it('shows the 409 reason in the root error and keeps the dialog open when a stale form changes the size (MATCH-16)', async () => {
    mockUpdate.mockRejectedValueOnce(new Error('Squad size is fixed once matches exist — delete the matches to change it.'));
    const onClose = vi.fn();
    renderEditForm({ ...LOCKED, hasMatches: false }, onClose);

    const triggers = screen.getAllByRole('combobox');
    const squadSizeTrigger = triggers[triggers.length - 1];
    fireEvent.pointerDown(squadSizeTrigger, { button: 0, ctrlKey: false });
    fireEvent.click(squadSizeTrigger);
    const option11 = await screen.findByRole('option', { name: '11 (11v11)' });
    fireEvent.pointerUp(option11);
    fireEvent.click(option11);
    await waitFor(() => {
      expect(squadSizeTrigger.textContent).toContain('11');
    });

    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    expect(await screen.findByText(`${LOCK_NOTE}.`)).toBeDefined();
    expect(onClose).not.toHaveBeenCalled();
  });
});
