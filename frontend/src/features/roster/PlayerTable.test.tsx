import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { vi } from 'vitest';
import { useState, type ComponentProps } from 'react';
import type { Row } from '@tanstack/react-table';
import { PlayerTable } from './PlayerTable';
import { nullsLastSortingFn } from './columns';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { Player } from '@/types/player';

function makePlayer(overrides: Partial<Player> & { id: number; name: string; jerseyNumber: number }): Player {
  return {
    photoUrl: null,
    active: true,
    lastAppeared: null,
    joinedSeason: null,
    lastSeasonPositionMinutes: [],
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

// Reads row order positionally off the DOM rather than looking rows up by name (which
// cannot observe order). Matches the leaf element whose own text is one of the fixture's names,
// so it reads an active player's link and a deactivated player's plain span alike (ROST-24: a
// deactivated name is no longer a link). Text queries ignore aria-hidden, so it also works while a
// Radix dialog hides the table from role queries.
function namesInOrder(container: HTMLElement, names: string[]): string[] {
  return within(container)
    .getAllByText((content, el) => el !== null && el.children.length === 0 && names.includes(content.trim()))
    .map((el) => el.textContent?.trim() ?? '');
}

// Clicks the real header button (never reaches into component state), the same way the
// pre-existing aria-sort test above does.
function clickHeader(headerText: string, times: number): void {
  const headers = screen.getAllByRole('columnheader');
  const header = headers.find((h) => h.textContent?.includes(headerText));
  const button = header?.querySelector('button');
  if (!button) throw new Error(`No sortable header button found for "${headerText}"`);
  for (let i = 0; i < times; i++) {
    fireEvent.click(button);
  }
}

// Adjacency as a property over rendered order (Test 5): the last active row's index must
// be below the first inactive row's index — expressed once, applied to every state below,
// rather than restating the literal expected sequence a third time.
function expectNoInactiveAboveActive(order: string[], activeNames: string[]): void {
  const lastActiveIndex = Math.max(...activeNames.map((n) => order.indexOf(n)));
  const inactiveIndices = order
    .map((name, i) => ({ name, i }))
    .filter(({ name }) => !activeNames.includes(name))
    .map(({ i }) => i);
  const firstInactiveIndex = Math.min(...inactiveIndices);
  expect(lastActiveIndex).toBeLessThan(firstInactiveIndex);
}

// Clicks a sortable header button located by its stable data-testid (SortableHeader).
function clickHeaderByTestId(testId: string, times: number): void {
  const button = screen.getByTestId(testId).querySelector('button');
  if (!button) throw new Error(`No sortable header button found for "${testId}"`);
  for (let i = 0; i < times; i++) {
    fireEvent.click(button);
  }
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

    it('labeled pill actions (ROST-20, D-14, D-16)', () => {
      const handlers = renderTable({
        canWrite: true,
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
      });

      const labels: Array<[string, string]> = [
        ['Edit Alice', 'Edit'],
        ['Deactivate Alice', 'Deactivate'],
        ['Get Link for Alice', 'Get Link'],
        ['Delete Alice', 'Delete'],
      ];
      // The visible text is the fixed label (the player name lives only in aria-label), no pill
      // holds an icon, and truncate is never on a button (CLAUDE.md § UI Components).
      for (const container of [screen.getByRole('table'), screen.getByTestId('roster-cards')]) {
        for (const [name, text] of labels) {
          const pill = within(container).getByRole('button', { name });
          expect(pill.textContent).toBe(text);
          expect(pill.querySelector('svg')).toBeNull();
          expect(Array.from(pill.classList)).toContain('rounded-full');
          expect(Array.from(pill.classList)).not.toContain('truncate');
        }
      }

      const cards = screen.getByTestId('roster-cards');
      fireEvent.click(within(cards).getByRole('button', { name: 'Edit Alice' }));
      expect(handlers.onEdit).toHaveBeenCalledTimes(1);
      fireEvent.click(within(cards).getByRole('button', { name: 'Deactivate Alice' }));
      expect(handlers.onDeactivate).toHaveBeenCalledTimes(1);
      fireEvent.click(within(cards).getByRole('button', { name: 'Get Link for Alice' }));
      expect(handlers.onGetLink).toHaveBeenCalledTimes(1);
      fireEvent.click(within(cards).getByRole('button', { name: 'Delete Alice' }));
      expect(handlers.onDelete).toHaveBeenCalledTimes(1);
    });

    it('P3: the Delete pill is destructive and keeps the aria-hidden divider before it', () => {
      renderTable({
        canWrite: true,
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
      });

      for (const container of [screen.getByRole('table'), screen.getByTestId('roster-cards')]) {
        const del = within(container).getByRole('button', { name: 'Delete Alice' });
        expect(Array.from(del.classList)).toContain('text-destructive');
        const divider = del.previousElementSibling;
        expect(divider?.tagName).toBe('SPAN');
        expect(divider?.getAttribute('aria-hidden')).toBe('true');
        expect(Array.from(divider?.classList ?? [])).toContain('bg-border');

        // 124 IN-04 / D-128-07: the divider and Delete share one non-wrapping group, so a wrapped
        // pill row never ends on a lone divider. The group sits inside the flex-wrap container.
        const group = del.parentElement;
        expect(Array.from(group?.classList ?? [])).toEqual(expect.arrayContaining(['inline-flex', 'items-center']));
        expect(Array.from(group?.classList ?? [])).not.toContain('flex-wrap');
        expect(group?.contains(divider)).toBe(true);
        expect(Array.from(group?.parentElement?.classList ?? [])).toContain('flex-wrap');
      }
    });

    it('shows Reactivate (not Deactivate) for an inactive player and dims the card', () => {
      const handlers = renderTable({
        canWrite: true,
        players: [makePlayer({ id: 3, name: 'Cara', jerseyNumber: 3, active: false })],
      });

      const cards = screen.getByTestId('roster-cards');
      expect(within(cards).queryByRole('button', { name: 'Deactivate Cara' })).toBeNull();
      expect(within(cards).getByRole('button', { name: 'Reactivate Cara' }).textContent).toBe('Reactivate');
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

    it('C1: card rows read avatar/name/jersey, activity line, then a left-aligned pill row (D-15)', () => {
      renderTable({
        canWrite: true,
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
        actualRoleByPlayerId: new Map([[1, ['ST']]]),
      });

      const card = screen.getByTestId('roster-cards').firstElementChild as HTMLElement;
      const row1 = card.firstElementChild as HTMLElement;
      expect(row1.textContent).toContain('Alice');
      expect(row1.textContent).toContain('#7');
      expect(row1.querySelector('button')).toBeNull();
      const jersey = within(row1).getByText('#7');
      expect(jersey.closest('.flex-1')).toBeNull();
      expect(Array.from(jersey.classList)).toContain('shrink-0');
      expect(Array.from(jersey.classList)).toContain('tabular-nums');

      const lastRow = card.lastElementChild as HTMLElement;
      const pills = within(lastRow).getAllByRole('button');
      expect(pills.map((b) => b.textContent)).toEqual(['Edit', 'Deactivate', 'Get Link', 'Delete']);
      const pillContainer = pills[0].parentElement as HTMLElement;
      expect(Array.from(pillContainer.classList)).toContain('justify-start');
      expect(Array.from(lastRow.classList)).toContain('mt-3');

      const activity = within(card).getByTestId('player-activity');
      expect(
        activity.compareDocumentPosition(lastRow) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    });

    it('C2: with canWrite false the card has no button and ends after the activity line', () => {
      renderTable({
        canWrite: false,
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
      });

      const card = screen.getByTestId('roster-cards').firstElementChild as HTMLElement;
      expect(card.querySelector('button')).toBeNull();
      expect(card.lastElementChild?.getAttribute('data-testid')).toBe('player-activity');
    });
  });

  describe('Actions header alignment (ROST-21, D-13)', () => {
    it('H1: centres the Actions label in a wrapper (not on the th) over a centred pill container', () => {
      renderTable({
        canWrite: true,
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
      });

      const actionsHeader = screen.getByTestId('header-actions');
      expect(actionsHeader.textContent).toBe('Actions');

      // Positive: a centred wrapper inside the header cell carries the label.
      const centredWrapper = actionsHeader.querySelector('.text-center');
      expect(centredWrapper).not.toBeNull();

      // Negative (CLAUDE.md § UI Components): the element carrying the alignment class is NOT
      // the header cell itself, and nothing in the header is right-aligned any more.
      expect(centredWrapper).not.toBe(actionsHeader);
      expect(Array.from(actionsHeader.classList)).not.toContain('text-center');
      expect(actionsHeader.querySelector('.text-right')).toBeNull();

      // Same column, same axis: the desktop pills sit in a justify-center container.
      const edit = within(screen.getByRole('table')).getByRole('button', { name: 'Edit Alice' });
      expect(Array.from(edit.parentElement!.classList)).toContain('justify-center');
      expect(Array.from(edit.parentElement!.classList)).not.toContain('justify-end');
    });

    it('still hides the actions column and its header entirely when canWrite is false', () => {
      renderTable({
        canWrite: false,
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
      });

      expect(screen.queryByTestId('header-actions')).toBeNull();
    });
  });

  describe('position columns: Actual only (POS-13, D-08)', () => {
    it('desktop table shows the Actual chip and an Actual Positions header, with no Preferred header', () => {
      renderTable({
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
        actualRoleByPlayerId: new Map([[1, ['ST']]]),
      });

      // hidden md:block / md:hidden both stay in the DOM under jsdom, so scope to the <table>.
      const table = screen.getByRole('table');
      expect(within(table).getByText('ST')).toBeTruthy(); // actual
      const headers = within(table).getAllByRole('columnheader').map(h => h.textContent ?? '');
      expect(headers).toContain('Actual Positions');
      expect(headers.some(h => /Preferred/.test(h))).toBe(false);
    });

    it('mobile card keeps the Actual label and chip and has no Pref row', () => {
      renderTable({
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 })],
        actualRoleByPlayerId: new Map([[1, ['ST']]]),
      });

      const cards = within(screen.getByTestId('roster-cards'));
      expect(cards.getByText('Actual')).toBeTruthy();
      expect(cards.getByText('ST')).toBeTruthy();
      expect(cards.queryByText('Pref')).toBeNull();
    });

    it('renders no Actual label or chip for a player with no derived roles (silent empty state, D-09)', () => {
      renderTable({
        // Last appeared / Joined are set so the only possible em dash in the table would be the
        // Actual cell's (D-09): this negative keeps isolating that cell.
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7, lastAppeared: '2026-03-21', joinedSeason: '2025-26' })],
        actualRoleByPlayerId: new Map(), // no derived roles for anyone
      });

      const table = screen.getByRole('table');
      expect(within(table).getByText('Actual Positions')).toBeTruthy(); // header stays
      // The Actual cell renders null — no stray placeholder/em-dash text.
      expect(within(table).queryByText('—')).toBeNull();
      const cards = within(screen.getByTestId('roster-cards'));
      expect(cards.queryByText('Actual')).toBeNull();
      expect(cards.queryByText('Pref')).toBeNull();
    });
  });

  describe('Actual Positions group colours (ROST-19, D-17)', () => {
    const GROUP_PLAYERS: Player[] = [
      makePlayer({ id: 1, name: 'Gina', jerseyNumber: 1 }),
      makePlayer({ id: 2, name: 'Dev', jerseyNumber: 2 }),
      makePlayer({ id: 3, name: 'Mel', jerseyNumber: 3 }),
      makePlayer({ id: 4, name: 'Finn', jerseyNumber: 4 }),
    ];
    const ROLES = new Map<number, string[]>([
      [1, ['GK']],
      [2, ['CB', 'LCB']],
      [3, ['CM']],
      [4, ['ST']],
    ]);
    const EXPECTED: Array<[string, string[]]> = [
      ['GK', ['bg-yellow-100', 'text-yellow-700', 'border-yellow-300']],
      ['CB', ['bg-blue-100', 'text-blue-700', 'border-blue-300']],
      ['LCB', ['bg-blue-100', 'text-blue-700', 'border-blue-300']],
      ['CM', ['bg-green-100', 'text-green-700', 'border-green-300']],
      ['ST', ['bg-red-100', 'text-red-700', 'border-red-300']],
    ];

    function badgesIn(el: HTMLElement): HTMLElement[] {
      return Array.from(el.querySelectorAll<HTMLElement>('[data-slot="badge"]'));
    }

    it('B1: every badge carries its group classes, in both renderers, and none is bg-secondary', () => {
      renderTable({ players: GROUP_PLAYERS, actualRoleByPlayerId: ROLES });

      for (const container of [screen.getByRole('table'), screen.getByTestId('roster-cards')]) {
        for (const [pos, classes] of EXPECTED) {
          const badge = within(container).getByText(pos);
          expect(badge.getAttribute('data-slot')).toBe('badge');
          for (const cls of classes) expect(Array.from(badge.classList)).toContain(cls);
        }
        for (const badge of badgesIn(container)) {
          expect(Array.from(badge.classList)).not.toContain('bg-secondary');
        }
      }
    });

    it('B2: adjacent same-group badges stay two separate badges, in derived order, in a wrapping gap-1 container', () => {
      renderTable({ players: GROUP_PLAYERS, actualRoleByPlayerId: ROLES });

      const tableRow = within(screen.getByRole('table'))
        .getAllByRole('row')
        .find((r) => within(r).queryByText('Dev'))!;
      const card = (screen.getByTestId('roster-cards').children as HTMLCollection)[1] as HTMLElement;
      expect(card.textContent).toContain('Dev');

      for (const scope of [tableRow, card]) {
        const badges = badgesIn(scope);
        expect(badges.map((b) => b.textContent)).toEqual(['CB', 'LCB']);
        const container = badges[0].parentElement!;
        expect(badges[1].parentElement).toBe(container);
        expect(Array.from(container.classList)).toContain('flex-wrap');
        expect(Array.from(container.classList)).toContain('gap-1');
      }
    });

    it('B4: the card ACTUAL label is text-xs font-medium w-14', () => {
      renderTable({ players: GROUP_PLAYERS, actualRoleByPlayerId: ROLES });

      const label = within(screen.getByTestId('roster-cards')).getAllByText('Actual')[0];
      for (const cls of ['text-xs', 'font-medium', 'w-14']) {
        expect(Array.from(label.classList)).toContain(cls);
      }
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

    const ACTIVE_NAMES = ['Alex Ruiz', 'Dana Kim', 'Mia Lopez'];
    const ALL_NAMES = rost11Players.map((p) => p.name);

    it('groups deactivated players below active players under the default jersey-ascending sort, in both renderers', () => {
      renderTable({ players: rost11Players });

      const table = screen.getByRole('table');
      const desktopOrder = namesInOrder(table, ALL_NAMES);
      expect(desktopOrder).toEqual([
        'Dana Kim',
        'Mia Lopez',
        'Alex Ruiz',
        'Dorian Wells',
        'Zane Myers',
      ]);
      expectNoInactiveAboveActive(desktopOrder, ACTIVE_NAMES);

      const cards = screen.getByTestId('roster-cards');
      const mobileOrder = namesInOrder(cards, ALL_NAMES);
      expect(mobileOrder).toEqual([
        'Dana Kim',
        'Mia Lopez',
        'Alex Ruiz',
        'Dorian Wells',
        'Zane Myers',
      ]);
      expectNoInactiveAboveActive(mobileOrder, ACTIVE_NAMES);
    });

    it('groups deactivated players below active players under jersey-descending, in both renderers', () => {
      renderTable({ players: rost11Players });

      // Empirically confirmed against the live component (not assumed): jerseyNumber is a
      // numeric column, so TanStack's auto-detected "first" sort direction for it is
      // DESCENDING (RowSorting.ts getAutoSortDir returns 'desc' for non-string values). Our
      // default initial state pins it ascending instead, which is NOT that natural first
      // direction — so one click on an already-"ascending" numeric column REMOVES the sort
      // (current direction mismatches the column's natural first direction), and a second
      // click is what actually reaches descending. Divergence recorded in the SUMMARY.
      clickHeader('#', 2);

      const expected = ['Alex Ruiz', 'Mia Lopez', 'Dana Kim', 'Zane Myers', 'Dorian Wells'];
      const desktopOrder = namesInOrder(screen.getByRole('table'), ALL_NAMES);
      expect(desktopOrder).toEqual(expected);
      expectNoInactiveAboveActive(desktopOrder, ACTIVE_NAMES);

      const mobileOrder = namesInOrder(screen.getByTestId('roster-cards'), ALL_NAMES);
      expect(mobileOrder).toEqual(expected);
      expectNoInactiveAboveActive(mobileOrder, ACTIVE_NAMES);
    });

    it('groups deactivated players below active players under name-ascending, in both renderers', () => {
      renderTable({ players: rost11Players });

      // Not yet sorted by Name — one click sorts it ascending.
      clickHeader('Name', 1);

      const expected = ['Alex Ruiz', 'Dana Kim', 'Mia Lopez', 'Dorian Wells', 'Zane Myers'];
      const desktopOrder = namesInOrder(screen.getByRole('table'), ALL_NAMES);
      expect(desktopOrder).toEqual(expected);
      expectNoInactiveAboveActive(desktopOrder, ACTIVE_NAMES);

      const mobileOrder = namesInOrder(screen.getByTestId('roster-cards'), ALL_NAMES);
      expect(mobileOrder).toEqual(expected);
      expectNoInactiveAboveActive(mobileOrder, ACTIVE_NAMES);
    });

    it('groups deactivated players below active players under name-descending, in both renderers', () => {
      renderTable({ players: rost11Players });

      // First click sorts ascending, second click flips to descending.
      clickHeader('Name', 2);

      const expected = ['Mia Lopez', 'Dana Kim', 'Alex Ruiz', 'Zane Myers', 'Dorian Wells'];
      const desktopOrder = namesInOrder(screen.getByRole('table'), ALL_NAMES);
      expect(desktopOrder).toEqual(expected);
      expectNoInactiveAboveActive(desktopOrder, ACTIVE_NAMES);

      const mobileOrder = namesInOrder(screen.getByTestId('roster-cards'), ALL_NAMES);
      expect(mobileOrder).toEqual(expected);
      expectNoInactiveAboveActive(mobileOrder, ACTIVE_NAMES);
    });

    it('keeps deactivated players last, and preserves each group\'s input-array order, once the user sort is removed (third header click)', () => {
      renderTable({ players: rost11Players });

      // Click 1: Name ascending. Click 2: Name descending. Click 3: sort removed — verified
      // against the live component (TanStack's default enableSortingRemoval cycle), not assumed.
      clickHeader('Name', 3);

      // Stability: with no user sort active, each group preserves the fixture's INPUT order —
      // Alex, Dana, Mia (active) then Dorian, Zane (inactive) — proving equal-comparing rows
      // (all tied on the single remaining `active` key) are not reshuffled.
      const expected = ['Alex Ruiz', 'Dana Kim', 'Mia Lopez', 'Dorian Wells', 'Zane Myers'];
      const desktopOrder = namesInOrder(screen.getByRole('table'), ALL_NAMES);
      expect(desktopOrder).toEqual(expected);
      expectNoInactiveAboveActive(desktopOrder, ACTIVE_NAMES);

      const mobileOrder = namesInOrder(screen.getByTestId('roster-cards'), ALL_NAMES);
      expect(mobileOrder).toEqual(expected);
      expectNoInactiveAboveActive(mobileOrder, ACTIVE_NAMES);

      // The header itself confirms the sort was actually removed, not merely re-toggled.
      const headers = screen.getAllByRole('columnheader');
      const nameHeader = headers.find((h) => h.textContent?.includes('Name'));
      expect(nameHeader?.getAttribute('aria-sort')).toBe('none');
    });

    it('renders the existing empty message when there are zero players, in both renderers', () => {
      renderTable({ players: [] });

      // The desktop table and the md:hidden stack both render the empty message — scope
      // each query to its own container rather than a single ambiguous getByText.
      expect(within(screen.getByRole('table')).getByText('No players yet. Add your first player.')).toBeTruthy();
      expect(within(screen.getByTestId('roster-cards')).getByText('No players yet. Add your first player.')).toBeTruthy();
      // Empty-state colSpan uses the visible leaf column count (not columns.length, which
      // would be inflated by one by the hidden grouping column).
      const cell = screen.getByRole('table').querySelector('td');
      expect(cell?.getAttribute('colspan')).toBe('6'); // photo, #, Name, Actual, Last appeared, Joined (canWrite: false)
    });

    it('renders a single deactivated player as the only row, in both renderers', () => {
      renderTable({
        players: [makePlayer({ id: 9, name: 'Solo Player', jerseyNumber: 1, active: false })],
      });

      expect(namesInOrder(screen.getByRole('table'), ['Solo Player'])).toEqual(['Solo Player']);
      expect(namesInOrder(screen.getByTestId('roster-cards'), ['Solo Player'])).toEqual(['Solo Player']);
    });

    it('never renders the grouping column as a visible header (queryByTestId negative assertion)', () => {
      renderTable({ players: rost11Players, canWrite: false });

      // Negative, per CLAUDE.md § UI Components: a positive-only assertion that the expected
      // headers exist would stay green even if an extra (visible) column appeared.
      expect(screen.queryByTestId('header-active')).toBeNull();

      // Visible column-header count for canWrite: false (photo, #, Name, Actual Positions, Last appeared, Joined).
      expect(screen.getAllByRole('columnheader')).toHaveLength(6);
    });

    it('never renders the grouping column as a visible header when canWrite is true either', () => {
      renderTable({ players: rost11Players, canWrite: true });

      expect(screen.queryByTestId('header-active')).toBeNull();
      // canWrite: true adds the Actions column to the six above.
      expect(screen.getAllByRole('columnheader')).toHaveLength(7);
    });
  });

  describe('Last appeared and Joined (ROST-22, ROST-23)', () => {
    // Input order is fixed. Index 0 deliberately has a date and no season, so both explicit
    // sortDescFirst settings are discriminated (TanStack's auto first direction keys off the
    // FIRST data row's value type).
    const ACTIVITY_PLAYERS: Player[] = [
      makePlayer({ id: 1, name: 'Ivy Chen', jerseyNumber: 4, lastAppeared: '2026-02-07', joinedSeason: null }),
      makePlayer({ id: 2, name: 'Alex Ruiz', jerseyNumber: 11, lastAppeared: '2026-03-21', joinedSeason: '2025-26' }),
      makePlayer({ id: 3, name: 'Dorian Wells', jerseyNumber: 6, active: false, lastAppeared: '2026-04-01', joinedSeason: '2023-24' }),
      makePlayer({ id: 4, name: 'Dana Kim', jerseyNumber: 2, lastAppeared: null, joinedSeason: null }),
      makePlayer({ id: 5, name: 'Mia Lopez', jerseyNumber: 9, lastAppeared: '2025-10-04', joinedSeason: '2024-25' }),
      makePlayer({ id: 6, name: 'Zane Myers', jerseyNumber: 50, active: false, lastAppeared: null, joinedSeason: '2025-26' }),
    ];
    const ACTIVITY_ACTIVE = ['Ivy Chen', 'Alex Ruiz', 'Dana Kim', 'Mia Lopez'];

    function ariaSort(testId: string): string | null {
      return screen.getByTestId(testId).getAttribute('aria-sort');
    }

    function bothRenderers(): HTMLElement[] {
      return [screen.getByRole('table'), screen.getByTestId('roster-cards')];
    }

    it('S1: Last appeared sorts most recent first on the first click, null last, deactivated below active', () => {
      renderTable({ players: ACTIVITY_PLAYERS });
      clickHeaderByTestId('header-lastAppeared', 1);

      expect(ariaSort('header-lastAppeared')).toBe('descending');
      for (const container of bothRenderers()) {
        const order = namesInOrder(container, ACTIVITY_PLAYERS.map((p) => p.name));
        expect(order).toEqual(['Alex Ruiz', 'Ivy Chen', 'Mia Lopez', 'Dana Kim', 'Dorian Wells', 'Zane Myers']);
        expectNoInactiveAboveActive(order, ACTIVITY_ACTIVE);
      }
    });

    it('S2: Last appeared ascending on the second click, null still last among actives and overall', () => {
      renderTable({ players: ACTIVITY_PLAYERS });
      clickHeaderByTestId('header-lastAppeared', 2);

      expect(ariaSort('header-lastAppeared')).toBe('ascending');
      for (const container of bothRenderers()) {
        const order = namesInOrder(container, ACTIVITY_PLAYERS.map((p) => p.name));
        expect(order).toEqual(['Mia Lopez', 'Ivy Chen', 'Alex Ruiz', 'Dana Kim', 'Dorian Wells', 'Zane Myers']);
        expectNoInactiveAboveActive(order, ACTIVITY_ACTIVE);
      }
    });

    it('S3: Joined sorts earliest first even when the first row has no season, null last, deactivated below active', () => {
      renderTable({ players: ACTIVITY_PLAYERS });
      clickHeaderByTestId('header-joinedSeason', 1);

      expect(ariaSort('header-joinedSeason')).toBe('ascending');
      for (const container of bothRenderers()) {
        const order = namesInOrder(container, ACTIVITY_PLAYERS.map((p) => p.name));
        expect(order.slice(0, 2)).toEqual(['Mia Lopez', 'Alex Ruiz']);
        // Two missing rows order by jersey ascending (Dana 2, then Ivy 4): D-128-04.
        expect(order.slice(2, 4)).toEqual(['Dana Kim', 'Ivy Chen']);
        expect(order.slice(4)).toEqual(['Dorian Wells', 'Zane Myers']);
        expectNoInactiveAboveActive(order, ACTIVITY_ACTIVE);
      }
    });

    it('S4: Joined descending on the second click, null still last, deactivated below active', () => {
      renderTable({ players: ACTIVITY_PLAYERS });
      clickHeaderByTestId('header-joinedSeason', 2);

      expect(ariaSort('header-joinedSeason')).toBe('descending');
      for (const container of bothRenderers()) {
        const order = namesInOrder(container, ACTIVITY_PLAYERS.map((p) => p.name));
        expect(order.slice(0, 2)).toEqual(['Alex Ruiz', 'Mia Lopez']);
        // Still jersey ascending when the column is descending: D-128-04.
        expect(order.slice(2, 4)).toEqual(['Dana Kim', 'Ivy Chen']);
        expect(order.slice(4)).toEqual(['Zane Myers', 'Dorian Wells']);
        expectNoInactiveAboveActive(order, ACTIVITY_ACTIVE);
      }
    });

    it('S5: two never-played actives order by jersey in both directions, and a third click still clears the sort', () => {
      // Input order is deliberately the reverse of jersey order for the null pair (8 before 3).
      const players = [
        makePlayer({ id: 1, name: 'Pat Ortiz', jerseyNumber: 8, lastAppeared: null }),
        makePlayer({ id: 2, name: 'Lee Park', jerseyNumber: 3, lastAppeared: null }),
        makePlayer({ id: 3, name: 'Alex Ruiz', jerseyNumber: 11, lastAppeared: '2026-03-21' }),
      ];
      const names = players.map((p) => p.name);
      renderTable({ players });

      clickHeaderByTestId('header-lastAppeared', 1);
      expect(ariaSort('header-lastAppeared')).toBe('descending');
      for (const container of bothRenderers()) {
        expect(namesInOrder(container, names)).toEqual(['Alex Ruiz', 'Lee Park', 'Pat Ortiz']);
      }

      clickHeaderByTestId('header-lastAppeared', 1);
      expect(ariaSort('header-lastAppeared')).toBe('ascending');
      for (const container of bothRenderers()) {
        expect(namesInOrder(container, names)).toEqual(['Alex Ruiz', 'Lee Park', 'Pat Ortiz']);
      }

      clickHeaderByTestId('header-lastAppeared', 1);
      expect(ariaSort('header-lastAppeared')).toBe('none');
      for (const container of bothRenderers()) {
        expect(namesInOrder(container, names)).toEqual(['Pat Ortiz', 'Lee Park', 'Alex Ruiz']);
      }
    });

    it('S6: nullsLastSortingFn returns 0 for two missing rows and places a missing row last in both directions', () => {
      const fakeRow = (value: string | null | undefined) =>
        ({ getValue: () => value }) as unknown as Row<Player>;
      for (const desc of [false, true]) {
        const fn = nullsLastSortingFn('lastAppeared', desc);
        const compare = (a: string | null | undefined, b: string | null | undefined) =>
          fn(fakeRow(a), fakeRow(b), 'lastAppeared');
        const lastWhenAscending = desc ? -1 : 1;

        // Two missing rows: 0 in both argument orders, so the next sort key decides.
        expect(compare(undefined, undefined)).toBe(0);
        expect(compare(null, undefined)).toBe(0);
        expect(compare(undefined, null)).toBe(0);
        // A missing row against a present one: pre-flipped by direction (TanStack negates desc).
        expect(compare(null, '2026-03-21')).toBe(lastWhenAscending);
        expect(compare('2026-03-21', null)).toBe(-lastWhenAscending);
        expect(compare(undefined, '2026-03-21')).toBe(lastWhenAscending);
        expect(compare('2026-03-21', undefined)).toBe(-lastWhenAscending);
        // Two present values compare as plain strings.
        expect(compare('2026-03-21', '2025-10-04')).toBe(1);
        expect(compare('2025-10-04', '2026-03-21')).toBe(-1);
        expect(compare('2026-03-21', '2026-03-21')).toBe(0);
      }
    });

    it('J1: the Joined cell shows the season as stored, or an aria-hidden dash plus sr-only text', () => {
      renderTable({ players: ACTIVITY_PLAYERS });

      const table = screen.getByRole('table');
      const rows = within(table).getAllByRole('row');
      const alexRow = rows.find((r) => within(r).queryByText('Alex Ruiz'))!;
      const danaRow = rows.find((r) => within(r).queryByText('Dana Kim'))!;

      expect(within(alexRow).getByText('2025-26')).toBeTruthy();
      const notInSquad = within(danaRow).getByText('Not in a squad yet');
      expect(notInSquad.classList.contains('sr-only')).toBe(true);
      const dash = within(danaRow)
        .getAllByText('—')
        .find((el) => el.getAttribute('aria-hidden') === 'true');
      expect(dash).toBeTruthy();
    });

    it('J1: header list is photo, #, Name, Actual Positions, Last appeared, Joined (+ Actions with canWrite)', () => {
      renderTable({ players: ACTIVITY_PLAYERS, canWrite: false });
      expect(screen.getAllByRole('columnheader').map((h) => h.textContent?.replace(/\s*[↑↓]$/, ''))).toEqual([
        '', '#', 'Name', 'Actual Positions', 'Last appeared', 'Joined',
      ]);
    });

    it('J1: neither new cell overrides the default whitespace-nowrap', () => {
      renderTable({ players: ACTIVITY_PLAYERS });
      const row = within(screen.getByRole('table')).getAllByRole('row').find((r) => within(r).queryByText('Alex Ruiz'))!;
      const cells = within(row).getAllByRole('cell');
      for (const text of ['Mar 21, 2026', '2025-26']) {
        const cell = cells.find((c) => c.textContent === text)!;
        expect(cell.className).toContain('whitespace-nowrap');
        expect(cell.className).not.toMatch(/whitespace-(normal|pre|wrap)|break-/);
      }
    });
  });

  describe('mobile activity line (D-06, D-07)', () => {
    const CASES: Array<{
      label: string;
      lastAppeared: string | null;
      joinedSeason: string | null;
      text: string;
      separator: boolean;
      dash: boolean;
    }> = [
      { label: 'M1 both set', lastAppeared: '2026-03-21', joinedSeason: '2025-26', text: 'Last: Mar 21, 2026', separator: true, dash: false },
      { label: 'M2 season null', lastAppeared: '2026-02-07', joinedSeason: null, text: 'Last: Feb 7, 2026', separator: false, dash: false },
      { label: 'M3 never played, with season', lastAppeared: null, joinedSeason: '2025-26', text: 'Last:', separator: true, dash: true },
      { label: 'M4 neither', lastAppeared: null, joinedSeason: null, text: 'Last:', separator: false, dash: true },
    ];

    it.each(CASES)('$label', ({ lastAppeared, joinedSeason, text, separator, dash }) => {
      renderTable({
        canWrite: false,
        players: [makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7, lastAppeared, joinedSeason })],
      });

      const line = within(screen.getByTestId('roster-cards')).getByTestId('player-activity');
      expect(line.textContent).toContain(text);
      expect(line.textContent?.includes('·')).toBe(separator);

      const srOnly = Array.from(line.querySelectorAll('.sr-only')).map((el) => el.textContent);
      const dashEl = Array.from(line.querySelectorAll('[aria-hidden="true"]')).find((el) => el.textContent === '—');
      if (dash) {
        expect(dashEl).toBeTruthy();
        expect(srOnly).toContain('Not played yet');
      } else {
        expect(dashEl).toBeUndefined();
        expect(srOnly).not.toContain('Not played yet');
      }
      if (joinedSeason) {
        expect(srOnly.some((t) => t?.trim() === 'Joined')).toBe(true);
        expect(line.textContent).toContain(joinedSeason);
      } else {
        expect(srOnly.some((t) => t?.trim() === 'Joined')).toBe(false);
      }
      expect(line.className).toContain('text-xs');
      expect(line.className).toContain('text-muted-foreground');
    });
  });

  describe('row actions under a STATEFUL parent (UAT regression)', () => {
    // Why this exists: the row-action test above wires every handler to a bare vi.fn(), so
    // clicking one changes nothing and PlayerTable never re-renders. The real RosterPage
    // handlers call setState (setEditingPlayer/setFormOpen/setGetLinkPlayer), which DOES
    // re-render PlayerTable. That re-render path had zero coverage, and a defect living in
    // it kept the whole suite green while making /roster unusable in a real browser.
    const players: Player[] = [
      makePlayer({ id: 1, name: 'Alex Ruiz', jerseyNumber: 11, active: true }),
      makePlayer({ id: 2, name: 'Dorian Wells', jerseyNumber: 6, active: false }),
      makePlayer({ id: 3, name: 'Dana Kim', jerseyNumber: 2, active: true }),
    ];

    /** Mirrors RosterPage: the action handler sets parent state, forcing a re-render. */
    function StatefulHarness() {
      const [editing, setEditing] = useState<Player | null>(null);
      const [openCount, setOpenCount] = useState(0);
      return (
        <MemoryRouter>
          <PlayerTable
            players={players}
            canWrite={true}
            onEdit={(p) => { setEditing(p); setOpenCount((n) => n + 1); }}
            onDeactivate={vi.fn()}
            onReactivate={vi.fn()}
            onDelete={vi.fn()}
            onGetLink={vi.fn()}
          />
          <div data-testid="editing-name">{editing?.name ?? 'none'}</div>
          <div data-testid="open-count">{openCount}</div>
        </MemoryRouter>
      );
    }

    it('clicking Edit re-renders the parent without an update loop, and the table survives', () => {
      render(<StatefulHarness />);

      const editButtons = screen.getAllByRole('button', { name: 'Edit Alex Ruiz' });
      fireEvent.click(editButtons[0]);

      // If the re-render path loops, React throws "Maximum update depth exceeded" here (or the
      // run hangs) rather than reaching these assertions.
      expect(screen.getByTestId('editing-name').textContent).toBe('Alex Ruiz');
      expect(screen.getByTestId('open-count').textContent).toBe('1');

      // The grouping must still hold after the parent-driven re-render — a re-render that
      // silently drops the pinned sort key would put Dorian Wells back above active rows.
      const order = namesInOrder(screen.getByRole('table'), players.map((p) => p.name));
      expect(order).toEqual(['Dana Kim', 'Alex Ruiz', 'Dorian Wells']);
    });

    it('survives repeated parent-driven re-renders (loop would compound across clicks)', () => {
      render(<StatefulHarness />);

      for (let i = 0; i < 5; i++) {
        fireEvent.click(screen.getAllByRole('button', { name: 'Edit Dana Kim' })[0]);
      }

      expect(screen.getByTestId('open-count').textContent).toBe('5');
      expect(screen.getByTestId('editing-name').textContent).toBe('Dana Kim');
    });

    /**
     * UAT freeze repro. Every roster action that froze the real browser — Edit, Add player,
     * Get Link — mounts a Radix Dialog (PlayerForm / GetLinkDialog). Deactivate and Delete
     * go through native confirm() instead. The bisect isolated the cause to PlayerTable's
     * composed-sorting wiring, which rebuilds `composedSorting` on every render and feeds it
     * through state.sorting -> handleSortingChange -> setSorting. Mounting a Radix Dialog
     * (focus trap + scroll lock + aria-hidden sibling walk) is the variable the earlier
     * stateful-parent repro lacked.
     *
     * Deliberately a bare Dialog rather than the real PlayerForm: PlayerForm pulls in
     * react-hook-form, Zod and three mutation hooks, any of which would muddy attribution
     * if this hung.
     */
    function DialogHarness() {
      const [editing, setEditing] = useState<Player | null>(null);
      return (
        <MemoryRouter>
          <PlayerTable
            players={players}
            canWrite={true}
            onEdit={(p) => setEditing(p)}
            onDeactivate={vi.fn()}
            onReactivate={vi.fn()}
            onDelete={vi.fn()}
            onGetLink={vi.fn()}
          />
          <Dialog open={editing !== null} onOpenChange={(o) => { if (!o) setEditing(null); }}>
            <DialogContent aria-describedby={undefined}>
              <DialogTitle>Edit {editing?.name ?? ''}</DialogTitle>
            </DialogContent>
          </Dialog>
        </MemoryRouter>
      );
    }

    it('opening a Radix dialog from a row action does not hang or loop the table', () => {
      render(<DialogHarness />);

      fireEvent.click(screen.getAllByRole('button', { name: 'Edit Alex Ruiz' })[0]);

      // A render loop throws "Maximum update depth exceeded" before reaching here; a
      // synchronous spin never returns at all.
      expect(screen.getByRole('dialog')).toBeTruthy();

      // The table must survive the dialog mount with its grouping intact.
      //
      // Query by selector, NOT getByRole('table'): Radix marks everything outside the open
      // dialog aria-hidden, and testing-library's role queries skip aria-hidden subtrees, so
      // getByRole would throw "unable to find role" even though the table is present.
      const tableEl = document.querySelector('table');
      expect(tableEl).not.toBeNull();
      const order = namesInOrder(tableEl as HTMLElement, players.map((p) => p.name));
      expect(order).toEqual(['Dana Kim', 'Alex Ruiz', 'Dorian Wells']);
    });
  });

  describe('deactivated name is not a link or a tab stop (ROST-24, D-20)', () => {
    const NAME_PLAYERS: Player[] = [
      makePlayer({ id: 1, name: 'Alice', jerseyNumber: 7 }),
      makePlayer({ id: 3, name: 'Cara', jerseyNumber: 3, active: false }),
    ];

    it('N1: a deactivated name is a plain dimmed span out of the tab order and still exposed to AT, in both renderers', () => {
      renderTable({ players: NAME_PLAYERS });

      for (const container of [screen.getByRole('table'), screen.getByTestId('roster-cards')]) {
        expect(within(container).queryByRole('link', { name: 'Cara' })).toBeNull();
        const name = within(container).getByText('Cara');
        expect(name.tagName).toBe('SPAN');
        // Negative forms (CLAUDE.md § UI Components: assert the negative).
        expect(name.tagName).not.toBe('A');
        expect(name.tagName).not.toBe('BUTTON');
        expect(name.getAttribute('tabindex')).toBeNull();
        expect(name.getAttribute('aria-hidden')).toBeNull();
        expect(name.closest('[aria-hidden="true"]')).toBeNull();
        expect(Array.from(name.classList)).toContain('line-through');
        expect(Array.from(name.classList)).toContain('opacity-50');
      }
      const cardName = within(screen.getByTestId('roster-cards')).getByText('Cara');
      expect(Array.from(cardName.classList)).toContain('block');
      expect(Array.from(cardName.classList)).toContain('truncate');
    });

    it('N2: an active name stays a link to /players/{id}, with block truncate on the card', () => {
      renderTable({ players: NAME_PLAYERS });

      for (const container of [screen.getByRole('table'), screen.getByTestId('roster-cards')]) {
        const link = within(container).getByRole('link', { name: 'Alice' });
        expect(link.getAttribute('href')).toBe('/players/1');
      }
      const cardLink = within(screen.getByTestId('roster-cards')).getByRole('link', { name: 'Alice' });
      expect(cardLink.tagName).toBe('A');
      expect(Array.from(cardLink.classList)).toContain('block');
      expect(Array.from(cardLink.classList)).toContain('truncate');
    });
  });

  describe('avatar link (ROST-13..16)', () => {
    function LocationProbe() {
      return <div data-testid="location">{useLocation().pathname}</div>;
    }

    function renderWithLocation(players: Player[]) {
      render(
        <MemoryRouter initialEntries={['/roster']}>
          <PlayerTable
            players={players}
            canWrite={false}
            onEdit={vi.fn()}
            onDeactivate={vi.fn()}
            onReactivate={vi.fn()}
            onDelete={vi.fn()}
            onGetLink={vi.fn()}
          />
          <LocationProbe />
        </MemoryRouter>
      );
    }

    // Finds the anchors wrapping an avatar structurally (not by aria-hidden: the tests assert
    // that attribute, so the helper must find its subject without depending on it).
    function avatarLinks(container: HTMLElement): HTMLAnchorElement[] {
      return Array.from(container.querySelectorAll('[data-slot="avatar"]'))
        .map((el) => el.closest('a'))
        .filter((a): a is HTMLAnchorElement => a !== null);
    }

    const alex = makePlayer({ id: 7, name: 'Alex Ruiz', jerseyNumber: 11 });

    it('A1: ROST-13/14 — an active player\'s desktop avatar links to /players/{id}, hidden from AT and Tab (D-01, D-02)', () => {
      renderWithLocation([alex]);
      const table = screen.getByRole('table');
      const nameLink = within(table).getByRole('link', { name: 'Alex Ruiz' });

      const links = avatarLinks(table);
      expect(links).toHaveLength(1);
      expect(links[0].getAttribute('href')).toBe('/players/7');
      expect(links[0].getAttribute('href')).toBe(nameLink.getAttribute('href'));
      expect(links[0]).not.toBe(nameLink);
      expect(links[0].getAttribute('aria-hidden')).toBe('true');
      expect(links[0].tabIndex).toBe(-1);
      expect(within(table).getAllByRole('link')).toHaveLength(1);
    });

    it('A2: ROST-13 — clicking the desktop avatar opens the player page', () => {
      renderWithLocation([alex]);
      const table = screen.getByRole('table');
      expect(screen.getByTestId('location').textContent).toBe('/roster');

      const links = avatarLinks(table);
      expect(links).toHaveLength(1);
      fireEvent.click(links[0]);

      expect(screen.getByTestId('location').textContent).toBe('/players/7');
    });

    it('A3: ROST-13/14 — an active player\'s phone-card avatar links to /players/{id} and navigates on click (D-02)', () => {
      renderWithLocation([alex]);
      const cards = screen.getByTestId('roster-cards');
      const nameLink = within(cards).getByRole('link', { name: 'Alex Ruiz' });

      const links = avatarLinks(cards);
      expect(links).toHaveLength(1);
      expect(links[0].getAttribute('href')).toBe('/players/7');
      expect(links[0].getAttribute('href')).toBe(nameLink.getAttribute('href'));
      expect(links[0]).not.toBe(nameLink);
      expect(links[0].getAttribute('aria-hidden')).toBe('true');
      expect(links[0].tabIndex).toBe(-1);
      expect(within(cards).getAllByRole('link')).toHaveLength(1);

      fireEvent.click(links[0]);
      expect(screen.getByTestId('location').textContent).toBe('/players/7');
    });

    // The photoUrl fixtures in A4 and A5 are cosmetic under jsdom: Radix AvatarImage renders only after
    // the image's load event, which jsdom never fires, so these rows show the initials fallback. The
    // assertions key on the [data-slot="avatar"] root, present either way; the photo path is a browser
    // UAT check (112-REVIEW IN-02).
    it('A4: ROST-14/15 — each renderer exposes one link per ACTIVE player, the name, and only active rows get an avatar link pointing where their name points', () => {
      renderWithLocation([
        makePlayer({ id: 1, name: 'Alex Ruiz', jerseyNumber: 11, photoUrl: 'https://example.test/alex.jpg' }),
        makePlayer({ id: 2, name: 'Dorian Wells', jerseyNumber: 6, active: false }),
        makePlayer({ id: 3, name: 'Dana Kim', jerseyNumber: 2 }),
        makePlayer({ id: 4, name: 'Mia Lopez', jerseyNumber: 9 }),
        makePlayer({ id: 5, name: 'Zane Myers', jerseyNumber: 50, active: false }),
      ]);

      for (const container of [screen.getByRole('table'), screen.getByTestId('roster-cards')]) {
        expect(
          within(container).getAllByRole('link').map((el) => el.textContent?.trim() ?? '')
        ).toEqual(['Dana Kim', 'Mia Lopez', 'Alex Ruiz']);
        expect(within(container).queryByRole('link', { name: 'Dorian Wells' })).toBeNull();
        expect(within(container).queryByRole('link', { name: 'Zane Myers' })).toBeNull();

        const links = avatarLinks(container);
        expect(links.map((a) => a.getAttribute('href'))).toEqual(['/players/3', '/players/4', '/players/1']);
        for (const a of links) {
          expect(a.getAttribute('aria-hidden')).toBe('true');
          expect(a.tabIndex).toBe(-1);
        }
        // three name links + three avatar links; deactivated rows hold no anchor at all
        expect(container.querySelectorAll('a')).toHaveLength(6);
      }
    });

    it('A5: ROST-15/24 — a deactivated player\'s avatar and name are not links in either renderer (D-03, D-20)', () => {
      renderWithLocation([
        makePlayer({ id: 2, name: 'Dorian Wells', jerseyNumber: 6, active: false }),
        makePlayer({ id: 5, name: 'Zane Myers', jerseyNumber: 50, active: false, photoUrl: 'https://example.test/zane.jpg' }),
      ]);

      for (const container of [screen.getByRole('table'), screen.getByTestId('roster-cards')]) {
        const avatars = container.querySelectorAll('[data-slot="avatar"]');
        expect(avatars).toHaveLength(2);
        for (const av of Array.from(avatars)) {
          expect(av.closest('a')).toBeNull();
        }
        expect(avatarLinks(container)).toHaveLength(0);
        // Neither the avatar nor the name is an anchor now (ROST-24, D-20).
        expect(within(container).queryAllByRole('link')).toHaveLength(0);
        expect(container.querySelectorAll('a')).toHaveLength(0);
      }

      fireEvent.click(screen.getByRole('table').querySelector('[data-slot="avatar"]')!);
      expect(screen.getByTestId('location').textContent).toBe('/roster');
    });

    it('A6: ROST-14/15 empty edge — an empty roster renders no anchor in either renderer', () => {
      renderWithLocation([]);
      expect(screen.getByRole('table').querySelectorAll('a')).toHaveLength(0);
      expect(screen.getByTestId('roster-cards').querySelectorAll('a')).toHaveLength(0);
    });
  });
});
