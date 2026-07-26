import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';
import { TournamentForm } from './TournamentForm';

vi.mock('@/api/tournaments', () => ({
  tournamentsApi: {
    create: vi.fn(() => Promise.resolve({ id: 1 })),
    update: vi.fn(() => Promise.resolve({ id: 1 })),
  },
}));

import { tournamentsApi } from '@/api/tournaments';

const mockCreate = tournamentsApi.create as ReturnType<typeof vi.fn>;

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
