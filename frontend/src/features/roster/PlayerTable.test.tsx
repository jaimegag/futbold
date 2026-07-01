import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { PlayerTable } from './PlayerTable';
import type { Player } from '@/types/player';

function makePlayer(overrides: Partial<Player> & { id: number; name: string; jerseyNumber: number }): Player {
  return {
    positions: [],
    photoUrl: null,
    active: true,
    ...overrides,
  };
}

describe('PlayerTable', () => {
  it('sortable column header (Name) contains a button for keyboard access', () => {
    const players = [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })];

    render(
      <MemoryRouter>
        <PlayerTable
          players={players}
          canWrite={false}
          onEdit={vi.fn()}
          onDeactivate={vi.fn()}
          onReactivate={vi.fn()}
          onDelete={vi.fn()}
          onGetLink={vi.fn()}
        />
      </MemoryRouter>
    );

    const headers = screen.getAllByRole('columnheader');
    const nameHeader = headers.find(h => /Name/.test(h.textContent ?? ''));
    expect(nameHeader?.querySelector('button')).toBeTruthy();
  });

  it('jerseyNumber (#) header has aria-sort="ascending" by default (default sort is jerseyNumber asc)', () => {
    const players = [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })];

    render(
      <MemoryRouter>
        <PlayerTable
          players={players}
          canWrite={false}
          onEdit={vi.fn()}
          onDeactivate={vi.fn()}
          onReactivate={vi.fn()}
          onDelete={vi.fn()}
          onGetLink={vi.fn()}
        />
      </MemoryRouter>
    );

    const headers = screen.getAllByRole('columnheader');
    const jerseyHeader = headers.find(h => h.textContent?.includes('#'));
    expect(jerseyHeader?.getAttribute('aria-sort')).toBe('ascending');
  });

  it('clicking Name header button toggles aria-sort to "ascending"', () => {
    const players = [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })];

    render(
      <MemoryRouter>
        <PlayerTable
          players={players}
          canWrite={false}
          onEdit={vi.fn()}
          onDeactivate={vi.fn()}
          onReactivate={vi.fn()}
          onDelete={vi.fn()}
          onGetLink={vi.fn()}
        />
      </MemoryRouter>
    );

    const headers = screen.getAllByRole('columnheader');
    const nameHeader = headers.find(h => /Name/.test(h.textContent ?? ''));
    const button = nameHeader?.querySelector('button');
    expect(button).toBeTruthy();
    fireEvent.click(button!);
    const headersAfter = screen.getAllByRole('columnheader');
    const nameHeaderAfter = headersAfter.find(h => /Name/.test(h.textContent ?? ''));
    expect(nameHeaderAfter?.getAttribute('aria-sort')).toBe('ascending');
  });

  it('non-sortable column header (photo) has no button and no aria-sort', () => {
    const players = [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })];

    render(
      <MemoryRouter>
        <PlayerTable
          players={players}
          canWrite={true}
          onEdit={vi.fn()}
          onDeactivate={vi.fn()}
          onReactivate={vi.fn()}
          onDelete={vi.fn()}
          onGetLink={vi.fn()}
        />
      </MemoryRouter>
    );

    // photo (id: 'photo', header: '') is a display column, not sortable — select by
    // stable data-testid rather than positional index (both photo and actions have empty headers)
    const photoHeader = screen.getByTestId('header-photo');
    expect(photoHeader.querySelector('button')).toBeNull();
    expect(photoHeader.getAttribute('aria-sort')).toBeNull();
  });
});
