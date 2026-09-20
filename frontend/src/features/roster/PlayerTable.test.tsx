import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';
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

function renderTable(props: Partial<ComponentProps<typeof PlayerTable>> & { players: Player[] }) {
  const handlers = {
    canWrite: false,
    onEdit: vi.fn(),
    onDeactivate: vi.fn(),
    onReactivate: vi.fn(),
    onDelete: vi.fn(),
    onGetLink: vi.fn(),
    ...props,
  };
  render(
    <MemoryRouter>
      <PlayerTable {...handlers} />
    </MemoryRouter>
  );
  return handlers;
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

  describe('mobile card-stack (D-10, Compact A)', () => {
    it('renders a card per player with the name and jersey number', () => {
      renderTable({
        players: [
          makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 }),
          makePlayer({ id: 2, name: 'Bob', jerseyNumber: 9 }),
        ],
      });

      const cards = screen.getByTestId('roster-cards');
      // getByText throws if absent; toBeTruthy matches this project's matcher style (no jest-dom).
      expect(within(cards).getByText('Alice')).toBeTruthy();
      expect(within(cards).getByText('#7')).toBeTruthy();
      expect(within(cards).getByText('Bob')).toBeTruthy();
      expect(within(cards).getByText('#9')).toBeTruthy();
    });

    it('icon-only row actions expose accessible aria-labels naming the player and action (WR-03)', () => {
      const handlers = renderTable({
        canWrite: true,
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
      });

      const cards = screen.getByTestId('roster-cards');
      // Each action is icon-only, so its aria-label is the only accessible name.
      fireEvent.click(within(cards).getByRole('button', { name: 'Edit Alice' }));
      expect(handlers.onEdit).toHaveBeenCalledTimes(1);
      fireEvent.click(within(cards).getByRole('button', { name: 'Deactivate Alice' }));
      expect(handlers.onDeactivate).toHaveBeenCalledTimes(1);
      fireEvent.click(within(cards).getByRole('button', { name: 'Get Link for Alice' }));
      expect(handlers.onGetLink).toHaveBeenCalledTimes(1);
      fireEvent.click(within(cards).getByRole('button', { name: 'Delete Alice' }));
      expect(handlers.onDelete).toHaveBeenCalledTimes(1);
    });

    it('shows Reactivate (not Deactivate) for an inactive player and dims the card', () => {
      const handlers = renderTable({
        canWrite: true,
        players: [makePlayer({ id: 3, name: 'Cara', jerseyNumber: 3, active: false })],
      });

      const cards = screen.getByTestId('roster-cards');
      expect(within(cards).queryByRole('button', { name: 'Deactivate Cara' })).toBeNull();
      fireEvent.click(within(cards).getByRole('button', { name: 'Reactivate Cara' }));
      expect(handlers.onReactivate).toHaveBeenCalledTimes(1);
      // inactive dimming convention preserved on the card (ROST-08/SC-3)
      expect(cards.querySelector('.opacity-60.bg-muted\\/30')).toBeTruthy();
    });

    it('hides the actions cluster when canWrite is false', () => {
      renderTable({
        canWrite: false,
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
      });

      const cards = screen.getByTestId('roster-cards');
      expect(within(cards).queryByRole('button', { name: 'Edit Alice' })).toBeNull();
    });
  });

  describe('Actions header alignment (ROST-10)', () => {
    it('renders the Actions header label inside a right-aligned wrapper, not on the header cell itself', () => {
      renderTable({
        canWrite: true,
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
      });

      const actionsHeader = screen.getByTestId('header-actions');
      expect(actionsHeader.textContent).toBe('Actions');

      // Positive: a right-aligned wrapper inside the header cell carries the label.
      const alignedWrapper = actionsHeader.querySelector('.text-right');
      expect(alignedWrapper).not.toBeNull();

      // Negative (the assertion this fix's own shipped-defect precedent requires, CLAUDE.md
      // § UI Components): the element carrying the alignment class is NOT the header cell
      // itself — the positive form of this assertion alone stayed green through a prior
      // shipped truncation defect on this codebase.
      expect(alignedWrapper).not.toBe(actionsHeader);
      expect(Array.from(actionsHeader.classList)).not.toContain('text-right');
    });

    it('still hides the actions column and its header entirely when canWrite is false', () => {
      renderTable({
        canWrite: false,
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
      });

      expect(screen.queryByTestId('header-actions')).toBeNull();
    });
  });

  describe('position columns (ROST-09 / POS-04)', () => {
    it('renders Preferred (PositionBadge) and Actual (ActualRoleBadge) chips in the desktop table', () => {
      renderTable({
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7, positions: ['CB', 'RB'] })],
        actualRoleByPlayerId: new Map([[1, ['ST']]]),
      });

      // hidden md:block / md:hidden both stay in the DOM under jsdom, so scope to the <table>.
      const table = screen.getByRole('table');
      expect(within(table).getByText('CB')).toBeTruthy(); // preferred
      expect(within(table).getByText('RB')).toBeTruthy(); // preferred
      expect(within(table).getByText('ST')).toBeTruthy(); // actual
    });

    it('keeps Preferred and Actual as two separate columns with their exact headers', () => {
      renderTable({
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7, positions: ['GK'] })],
      });

      const headers = screen.getAllByRole('columnheader').map(h => h.textContent);
      expect(headers).toContain('Preferred Positions');
      expect(headers).toContain('Actual Positions');
    });

    it('renders no Actual chip for a player with no derived roles (silent empty state, D-09)', () => {
      renderTable({
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7, positions: ['CM'] })],
        actualRoleByPlayerId: new Map(), // no derived roles for anyone
      });

      const table = screen.getByRole('table');
      expect(within(table).getByText('CM')).toBeTruthy(); // preferred still shows
      // The Actual cell renders null — no stray placeholder/em-dash text.
      const actualHeader = within(table).getByText('Actual Positions');
      expect(actualHeader).toBeTruthy();
      expect(within(table).queryByText('—')).toBeNull();
    });
  });

  describe('ROST-11 — deactivated players sort below active players', () => {
    // D-100-12: two deactivated players bracket the sort range — Dorian Wells (#6, low)
    // discriminates under ascending sorts, Zane Myers (#50, high) discriminates under
    // descending sorts, so every sort direction has an inactive row the pre-phase
    // behaviour placed at position 1 or 2. This is the INPUT array order, referenced by
    // the stability assertions later in this describe block — do not reorder it.
    const rost11Players: Player[] = [
      makePlayer({ id: 1, name: 'Alex Ruiz', jerseyNumber: 11, active: true }),
      makePlayer({ id: 2, name: 'Dorian Wells', jerseyNumber: 6, active: false }),
      makePlayer({ id: 3, name: 'Dana Kim', jerseyNumber: 2, active: true }),
      makePlayer({ id: 4, name: 'Mia Lopez', jerseyNumber: 9, active: true }),
      makePlayer({ id: 5, name: 'Zane Myers', jerseyNumber: 50, active: false }),
    ];

    // Reads row order positionally off the DOM rather than looking rows up by name (which
    // cannot observe order). The Name column's Link is the only <a> in either renderer, one
    // per row, in document order.
    function namesInOrder(container: HTMLElement): string[] {
      return within(container)
        .getAllByRole('link')
        .map((el) => el.textContent?.trim() ?? '');
    }

    it('groups deactivated players below active players under the default jersey-ascending sort, in both renderers', () => {
      renderTable({ players: rost11Players });

      const table = screen.getByRole('table');
      expect(namesInOrder(table)).toEqual([
        'Dana Kim',
        'Mia Lopez',
        'Alex Ruiz',
        'Dorian Wells',
        'Zane Myers',
      ]);

      const cards = screen.getByTestId('roster-cards');
      expect(namesInOrder(cards)).toEqual([
        'Dana Kim',
        'Mia Lopez',
        'Alex Ruiz',
        'Dorian Wells',
        'Zane Myers',
      ]);
    });
  });
});
