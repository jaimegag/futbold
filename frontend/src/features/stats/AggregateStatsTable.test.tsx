import { render, screen, fireEvent, within, createEvent, waitFor } from '@testing-library/react';
import { useState, type ComponentProps } from 'react';
import type { SortingState } from '@tanstack/react-table';
import { vi, beforeEach } from 'vitest';
import { AggregateStatsTable } from './AggregateStatsTable';
import { DEFAULT_SORTING } from './statsSorting';
import type { AggregateStat } from '@/types/stats';

// STAT-28 (D-01): the sort is owned by StatsPage, so the table takes it as controlled props. This
// harness holds it in React state the way StatsPage does, so each test below renders the table
// with a live sort and keeps its state across rerenders, as the uncontrolled table did.
function ControlledStatsTable(props: Omit<ComponentProps<typeof AggregateStatsTable>, 'sorting' | 'onSortingChange'>) {
  const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);
  return <AggregateStatsTable {...props} sorting={sorting} onSortingChange={setSorting} />;
}

function makeStat(overrides: Partial<AggregateStat> & { playerId: number; playerName: string }): AggregateStat {
  return {
    appearances: 1,
    goals: 0,
    assists: 0,
    minutesPlayed: 90,
    minPerGame: 90,
    pctMinutes: 100,
    ...overrides,
  };
}

const data: AggregateStat[] = [
  makeStat({ playerId: 1, playerName: 'Alice', goals: 5 }),
  makeStat({ playerId: 2, playerName: 'Bob', goals: 3 }),
];

describe('AggregateStatsTable', () => {
  it('renders sortable headers as keyboard-operable buttons (A11Y-01)', () => {
    render(<ControlledStatsTable data={data} onRowClick={vi.fn()} />);
    const headers = screen.getAllByRole('columnheader');
    const goalsHeader = headers.find(h => h.textContent?.includes('Goals'));
    expect(goalsHeader?.querySelector('button')).toBeTruthy();
  });

  it('exposes aria-sort reflecting the current sort state (default goals desc)', () => {
    render(<ControlledStatsTable data={data} onRowClick={vi.fn()} />);
    const headers = screen.getAllByRole('columnheader');
    const goalsHeader = headers.find(h => h.textContent?.includes('Goals'));
    expect(goalsHeader?.getAttribute('aria-sort')).toBe('descending');
  });

  it('toggles aria-sort when a header button is activated', () => {
    render(<ControlledStatsTable data={data} onRowClick={vi.fn()} />);
    const playerHeader = () =>
      screen.getAllByRole('columnheader').find(h => h.textContent?.includes('Player'));
    expect(playerHeader()?.getAttribute('aria-sort')).toBe('none');
    fireEvent.click(playerHeader()!.querySelector('button')!);
    expect(playerHeader()?.getAttribute('aria-sort')).toBe('ascending');
  });

  // D-12: negative structural assertions FIRST, class presence LAST. A "the element has a
  // `truncate` class" assertion alone passed for the entire life of the G-82-B bug — the identity
  // of the element (not a <button>, not the flex row, not a Badge) is what actually proves the
  // truncation can take effect at all.
  it('card-stack player name truncates on an inner SPAN, never the flex row or a button (D-12)', () => {
    const longName = 'A'.repeat(40);
    const oneStat: AggregateStat[] = [makeStat({ playerId: 9, playerName: longName })];
    render(<ControlledStatsTable data={oneStat} onRowClick={vi.fn()} />);

    const cardStack = screen.getByTestId('stats-cards');
    const truncEl = within(cardStack).getByText(longName);

    // Identity first.
    expect(truncEl.tagName).toBe('SPAN');
    expect(truncEl.tagName).not.toBe('BUTTON');
    expect(truncEl.closest('button')).toBeNull();
    expect(truncEl.getAttribute('data-slot')).not.toBe('badge');
    const flexParent = truncEl.parentElement;
    expect(flexParent).not.toBeNull();
    expect(Array.from(flexParent!.classList)).not.toContain('flex');
    expect(truncEl).not.toBe(flexParent);

    // Only then, class presence — as confirmation, never as the sole assertion.
    expect(truncEl.classList.contains('truncate')).toBe(true);
    expect(truncEl.classList.contains('block')).toBe(true);

    // WR-02 extension: the truncating name element does not itself carry the card's new
    // button role — the role lives on the card wrapper, not on the text it truncates.
    expect(truncEl.getAttribute('role')).not.toBe('button');
  });

  // WR-02: the mobile card is a keyboard-reachable activation target, not just a pointer target.
  describe('mobile card keyboard activation (WR-02)', () => {
    it('is focusable and exposes a button role', () => {
      render(<ControlledStatsTable data={data} onRowClick={vi.fn()} />);
      const cardStack = screen.getByTestId('stats-cards');
      const cards = within(cardStack).getAllByRole('button');
      expect(cards.length).toBe(data.length);
      expect(cards[0].getAttribute('tabindex')).toBe('0');
    });

    it('invokes the row-click callback with the player id and name on Enter', () => {
      const onRowClick = vi.fn();
      render(<ControlledStatsTable data={data} onRowClick={onRowClick} />);
      const cardStack = screen.getByTestId('stats-cards');
      const card = within(cardStack).getAllByRole('button')[0];
      fireEvent.keyDown(card, { key: 'Enter' });
      expect(onRowClick).toHaveBeenCalledWith(1, 'Alice');
    });

    it('invokes the row-click callback on Space and suppresses the default page-scroll behaviour', () => {
      const onRowClick = vi.fn();
      render(<ControlledStatsTable data={data} onRowClick={onRowClick} />);
      const cardStack = screen.getByTestId('stats-cards');
      const card = within(cardStack).getAllByRole('button')[0];
      const spaceEvent = createEvent.keyDown(card, { key: ' ' });
      const preventDefaultSpy = vi.spyOn(spaceEvent, 'preventDefault');
      fireEvent(card, spaceEvent);
      expect(onRowClick).toHaveBeenCalledWith(1, 'Alice');
      expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('ignores an unrelated key such as Tab', () => {
      const onRowClick = vi.fn();
      render(<ControlledStatsTable data={data} onRowClick={onRowClick} />);
      const cardStack = screen.getByTestId('stats-cards');
      const card = within(cardStack).getAllByRole('button')[0];
      fireEvent.keyDown(card, { key: 'Tab' });
      expect(onRowClick).not.toHaveBeenCalled();
    });
  });

  it('renders the em-dash fallback for null minPerGame/pctMinutes after BrandTable adoption (E5 partial backstop)', () => {
    const oneStat: AggregateStat[] = [
      makeStat({ playerId: 3, playerName: 'Carol', minPerGame: null, pctMinutes: null }),
    ];
    render(
      <ControlledStatsTable data={oneStat} onRowClick={vi.fn()} showMinPerGame showPctMinutes />
    );

    const emDashes = screen.getAllByText('—');
    expect(emDashes.length).toBeGreaterThanOrEqual(2);
  });

  it('shows the empty-state copy inside data-testid="stats-cards" when data is empty (E5 empty)', () => {
    render(<ControlledStatsTable data={[]} onRowClick={vi.fn()} />);

    const cardStack = screen.getByTestId('stats-cards');
    expect(cardStack.textContent).toBe('No stats available for this filter.');
  });
});

// Phase 141: the phone "Sort by" select and direction button drive the same TanStack sort the
// desktop headers drive (STAT-25, STAT-26, STAT-27). Fabricated names only (minors' roster).
describe('mobile sort control (Phase 141)', () => {
  beforeEach(() => {
    // jsdom does not implement these; Radix Select's pointer-based open/scroll handling needs
    // them stubbed so fireEvent can open the listbox in tests (same stubs as TournamentForm.test).
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  // Input order is Dov, Bea, Eve, Abe, Cleo so no sort order equals the input order.
  const SORT_DATA: AggregateStat[] = [
    makeStat({ playerId: 4, playerName: 'Dov', appearances: 1, goals: 2, assists: 2, minutesPlayed: 30, minPerGame: null, pctMinutes: null }),
    makeStat({ playerId: 2, playerName: 'Bea', appearances: 5, goals: 0, assists: 4, minutesPlayed: 250, minPerGame: 42.5, pctMinutes: 83.3 }),
    makeStat({ playerId: 5, playerName: 'Eve', appearances: 3, goals: 3, assists: 3, minutesPlayed: 90, minPerGame: 9.5, pctMinutes: 8.7 }),
    makeStat({ playerId: 1, playerName: 'Abe', appearances: 2, goals: 3, assists: 1, minutesPlayed: 100, minPerGame: 50, pctMinutes: 61.3 }),
    makeStat({ playerId: 3, playerName: 'Cleo', appearances: 4, goals: 6, assists: 0, minutesPlayed: 180, minPerGame: 45, pctMinutes: 40 }),
  ];

  const sortControls = () => screen.getByTestId('stats-sort-controls');
  const sortTrigger = (name: string) =>
    within(sortControls()).findByRole('combobox', { name });
  const openSelect = () => {
    const trigger = within(sortControls()).getByRole('combobox');
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
    fireEvent.click(trigger);
  };
  const chooseSort = async (label: string) => {
    openSelect();
    const option = await screen.findByRole('option', { name: label });
    fireEvent.pointerUp(option);
    fireEvent.click(option);
    // Radix hides the rest of the page from role queries while the listbox is open.
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  };
  const cardOrder = () =>
    within(screen.getByTestId('stats-cards'))
      .queryAllByRole('button')
      .map(card => card.querySelector('span.truncate')?.textContent);
  const tableOrder = () =>
    Array.from(screen.getByRole('table').querySelectorAll('tbody tr')).map(
      tr => tr.querySelector('td')?.textContent
    );
  const stripArrow = (text: string | null) => (text ?? '').replace(/ [↑↓]$/, '');
  const headerFor = (label: string) =>
    screen.getAllByRole('columnheader').find(h => stripArrow(h.textContent) === label)!;
  const headerLabels = () =>
    screen.getAllByRole('columnheader').map(h => stripArrow(h.textContent));

  it('STAT-27: defaults to Goals descending in both views, with ties kept in input order', async () => {
    render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} />);
    await sortTrigger('Sort by Goals');
    expect(cardOrder()).toEqual(['Cleo', 'Eve', 'Abe', 'Dov', 'Bea']);
    expect(tableOrder()).toEqual(cardOrder());
    expect(headerFor('Goals').getAttribute('aria-sort')).toBe('descending');
  });

  it('STAT-25: lists exactly the five visible desktop headers, in header order, when Min/Game and % Min are hidden', async () => {
    render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} />);
    // Captured before opening the select: Radix aria-hides the page while it is open.
    const labels = headerLabels();
    expect(labels).toEqual(['Player', 'Games', 'Goals', 'Assists', 'Minutes']);
    await sortTrigger('Sort by Goals');
    openSelect();
    await screen.findAllByRole('option');
    expect(screen.getAllByRole('option').map(o => o.textContent)).toEqual(labels);
  });

  it('STAT-25: lists all seven desktop headers, Min/Game and % Min last, when both are shown', async () => {
    render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} showMinPerGame showPctMinutes />);
    const labels = headerLabels();
    expect(labels).toEqual(['Player', 'Games', 'Goals', 'Assists', 'Minutes', 'Min/Game', '% Min']);
    await sortTrigger('Sort by Goals');
    openSelect();
    await screen.findAllByRole('option');
    expect(screen.getAllByRole('option').map(o => o.textContent)).toEqual(labels);
  });

  it('STAT-25/STAT-27: choosing Assists sorts both views by assists descending, then choosing Player sorts them ascending (D-02, D-03)', async () => {
    render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} />);
    await sortTrigger('Sort by Goals');

    await chooseSort('Assists');
    await sortTrigger('Sort by Assists');
    expect(cardOrder()).toEqual(['Bea', 'Eve', 'Dov', 'Abe', 'Cleo']);
    expect(tableOrder()).toEqual(cardOrder());
    expect(headerFor('Assists').getAttribute('aria-sort')).toBe('descending');
    expect(headerFor('Goals').getAttribute('aria-sort')).toBe('none');

    await chooseSort('Player');
    await sortTrigger('Sort by Player');
    expect(cardOrder()).toEqual(['Abe', 'Bea', 'Cleo', 'Dov', 'Eve']);
    expect(tableOrder()).toEqual(cardOrder());
    expect(headerFor('Player').getAttribute('aria-sort')).toBe('ascending');
    expect(headerFor('Assists').getAttribute('aria-sort')).toBe('none');
  });

  it('STAT-27: a desktop header click drives the phone select (D-02)', async () => {
    render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} />);
    fireEvent.click(headerFor('Minutes').querySelector('button')!);
    await sortTrigger('Sort by Minutes');
    expect(cardOrder()).toEqual(['Bea', 'Cleo', 'Abe', 'Eve', 'Dov']);
    expect(tableOrder()).toEqual(cardOrder());
  });

  it('D-01: clicking the sorted desktop header flips its direction and never clears the sort', async () => {
    render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} />);
    fireEvent.click(headerFor('Goals').querySelector('button')!);
    expect(headerFor('Goals').getAttribute('aria-sort')).toBe('ascending');
    fireEvent.click(headerFor('Goals').querySelector('button')!);
    expect(headerFor('Goals').getAttribute('aria-sort')).toBe('descending');
    await sortTrigger('Sort by Goals');
  });

  it('a shift-click on a second desktop header replaces the sort instead of adding a key', async () => {
    render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} />);
    fireEvent.click(headerFor('Assists').querySelector('button')!, { shiftKey: true });
    expect(headerFor('Goals').getAttribute('aria-sort')).toBe('none');
    expect(headerFor('Assists').getAttribute('aria-sort')).toBe('descending');
    await sortTrigger('Sort by Assists');
  });

  it('the control row sits directly above and outside the card stack, is md:hidden, and is absent with zero rows until rows arrive', async () => {
    const { rerender } = render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} />);
    const cards = screen.getByTestId('stats-cards');
    // Identity first, class last (the D-12 rule in this file).
    expect(cards.contains(sortControls())).toBe(false);
    expect(sortControls().nextElementSibling).toBe(cards);
    expect(sortControls().classList.contains('md:hidden')).toBe(true);

    rerender(<ControlledStatsTable data={[]} onRowClick={vi.fn()} />);
    expect(screen.queryByTestId('stats-sort-controls')).toBeNull();
    expect(screen.getByTestId('stats-cards').textContent).toBe('No stats available for this filter.');
    expect(headerFor('Goals').getAttribute('aria-sort')).toBe('descending');

    rerender(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} />);
    await sortTrigger('Sort by Goals');
  });

  const DESC_LABEL = 'Sorted descending. Switch to ascending';
  const ASC_LABEL = 'Sorted ascending. Switch to descending';
  const directionButton = (name: string) =>
    within(sortControls()).getByRole('button', { name });
  const statusText = () => within(sortControls()).getByRole('status').textContent;

  it('STAT-26: the direction button flips the order, its icon, its label, the status line and the desktop aria-sort, and tied rows keep input order', async () => {
    render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} />);
    await sortTrigger('Sort by Goals');

    let button = directionButton(DESC_LABEL);
    expect(button.querySelector('.lucide-arrow-down')).not.toBeNull();
    expect(button.querySelector('.lucide-arrow-up')).toBeNull();
    expect(statusText()).toBe('Sorted by Goals, descending');

    fireEvent.click(button);
    button = directionButton(ASC_LABEL);
    expect(button.querySelector('.lucide-arrow-up')).not.toBeNull();
    expect(button.querySelector('.lucide-arrow-down')).toBeNull();
    expect(statusText()).toBe('Sorted by Goals, ascending');
    expect(headerFor('Goals').getAttribute('aria-sort')).toBe('ascending');
    expect(cardOrder()).toEqual(['Bea', 'Dov', 'Eve', 'Abe', 'Cleo']);
    expect(tableOrder()).toEqual(cardOrder());
    await sortTrigger('Sort by Goals');

    fireEvent.click(button);
    button = directionButton(DESC_LABEL);
    expect(button.querySelector('.lucide-arrow-down')).not.toBeNull();
    expect(statusText()).toBe('Sorted by Goals, descending');
    expect(headerFor('Goals').getAttribute('aria-sort')).toBe('descending');
    expect(cardOrder()).toEqual(['Cleo', 'Eve', 'Abe', 'Dov', 'Bea']);
    expect(tableOrder()).toEqual(cardOrder());
  });

  // This pins the user-visible outcome, which comes from Radix: the controlled Select never calls
  // onValueChange with the value already selected, so the component needs no guard of its own.
  it('D-03: re-selecting the current column changes nothing', async () => {
    render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} />);
    await chooseSort('Assists');
    await sortTrigger('Sort by Assists');
    fireEvent.click(directionButton(DESC_LABEL));
    expect(cardOrder()).toEqual(['Cleo', 'Abe', 'Dov', 'Eve', 'Bea']);

    await chooseSort('Assists');
    expect(directionButton(ASC_LABEL)).toBeTruthy();
    expect(cardOrder()).toEqual(['Cleo', 'Abe', 'Dov', 'Eve', 'Bea']);
    expect(tableOrder()).toEqual(cardOrder());
  });

  it('STAT-26: with one row the control renders and the direction button still flips', async () => {
    render(<ControlledStatsTable data={[SORT_DATA[3]]} onRowClick={vi.fn()} />);
    await sortTrigger('Sort by Goals');
    fireEvent.click(directionButton(DESC_LABEL));
    expect(directionButton(ASC_LABEL)).toBeTruthy();
    expect(cardOrder()).toEqual(['Abe']);
  });

  const tilesOf = (name: string) => {
    const card = within(screen.getByTestId('stats-cards'))
      .getAllByRole('button')
      .find(c => c.querySelector('span.truncate')?.textContent === name)!;
    const tiles = Array.from(card.querySelector('.grid-cols-4')!.children);
    return tiles.map(tile => {
      const spans = tile.querySelectorAll('span');
      return { value: spans[0].textContent, label: spans[1].textContent, className: tile.className };
    });
  };
  const desktopCell = (playerName: string, columnLabel: string) => {
    const index = headerLabels().indexOf(columnLabel);
    const row = Array.from(screen.getByRole('table').querySelectorAll('tbody tr')).find(
      tr => tr.querySelector('td')?.textContent === playerName
    )!;
    return row.querySelectorAll('td')[index].textContent;
  };

  it('D-04: the 4th tile shows Min/Game or % Min with the desktop formatting while that column is sorted, and Mins otherwise', async () => {
    render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} showMinPerGame showPctMinutes />);

    await chooseSort('Min/Game');
    await sortTrigger('Sort by Min/Game');
    expect(tilesOf('Abe')[3]).toMatchObject({ value: '50.0', label: 'Min/Game' });
    expect(tilesOf('Bea')[3]).toMatchObject({ value: '42.5', label: 'Min/Game' });
    expect(tilesOf('Dov')[3]).toMatchObject({ value: '—', label: 'Min/Game' });
    for (const name of ['Abe', 'Bea', 'Cleo', 'Dov', 'Eve']) {
      expect(tilesOf(name)).toHaveLength(4);
    }
    // No highlight on the swapped tile: it keeps exactly the classes of the first tile.
    expect(tilesOf('Abe')[3].className).toBe(tilesOf('Abe')[0].className);
    expect(desktopCell('Abe', 'Min/Game')).toBe(tilesOf('Abe')[3].value);

    await chooseSort('% Min');
    await sortTrigger('Sort by % Min');
    expect(tilesOf('Abe')[3]).toMatchObject({ value: '61.3%', label: '% Min' });
    expect(tilesOf('Dov')[3]).toMatchObject({ value: '—', label: '% Min' });
    expect(desktopCell('Abe', '% Min')).toBe(tilesOf('Abe')[3].value);

    await chooseSort('Goals');
    await sortTrigger('Sort by Goals');
    expect(tilesOf('Abe')[3]).toMatchObject({ value: '100', label: 'Mins' });
  });

  it('D-06: null Min/Game and % Min sort last in both directions, and values compare as numbers', async () => {
    render(<ControlledStatsTable data={SORT_DATA} onRowClick={vi.fn()} showMinPerGame showPctMinutes />);

    await chooseSort('Min/Game');
    expect(cardOrder()).toEqual(['Abe', 'Cleo', 'Bea', 'Eve', 'Dov']);
    expect(tableOrder()).toEqual(cardOrder());
    fireEvent.click(directionButton(DESC_LABEL));
    expect(cardOrder()).toEqual(['Eve', 'Bea', 'Cleo', 'Abe', 'Dov']);
    expect(tableOrder()).toEqual(cardOrder());

    await chooseSort('% Min');
    expect(cardOrder()).toEqual(['Bea', 'Abe', 'Cleo', 'Eve', 'Dov']);
    expect(tableOrder()).toEqual(cardOrder());
    fireEvent.click(directionButton(DESC_LABEL));
    expect(cardOrder()).toEqual(['Eve', 'Cleo', 'Abe', 'Bea', 'Dov']);
    expect(tableOrder()).toEqual(cardOrder());
  });

  // TanStack's sortUndefined comparator never reaches the row-index tie-break for two missing values,
  // so this pins the observed order: several null rows stay last, in input order, both ways.
  it('D-06: two null rows both sort last and keep their input order in both directions', async () => {
    const twoNulls: AggregateStat[] = [
      ...SORT_DATA,
      makeStat({ playerId: 6, playerName: 'Fay', appearances: 2, goals: 1, assists: 1, minutesPlayed: 60, minPerGame: null, pctMinutes: null }),
    ];
    render(<ControlledStatsTable data={twoNulls} onRowClick={vi.fn()} showMinPerGame showPctMinutes />);

    await chooseSort('Min/Game');
    expect(cardOrder()).toEqual(['Abe', 'Cleo', 'Bea', 'Eve', 'Dov', 'Fay']);
    expect(tableOrder()).toEqual(cardOrder());
    fireEvent.click(directionButton(DESC_LABEL));
    expect(cardOrder()).toEqual(['Eve', 'Bea', 'Cleo', 'Abe', 'Dov', 'Fay']);
    expect(tableOrder()).toEqual(cardOrder());
  });

  it('D-05: leaving by-tournament while sorted by Min/Game resets to Goals descending in the same render, and returning does not restore it', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const onRowClick = vi.fn();
      const { rerender } = render(
        <ControlledStatsTable data={SORT_DATA} onRowClick={onRowClick} showMinPerGame showPctMinutes />
      );
      await chooseSort('Min/Game');
      await sortTrigger('Sort by Min/Game');

      consoleError.mockClear();
      // A fresh data array with the flags off models StatsPage's tab switch, which swaps both.
      // Without new data TanStack keeps its cached sort and never reads the stale column id.
      rerender(<ControlledStatsTable data={[...SORT_DATA]} onRowClick={onRowClick} />);
      // Synchronous, straight after the rerender: no render shows a missing column's sort.
      expect(within(sortControls()).getByRole('combobox', { name: 'Sort by Goals' })).toBeTruthy();
      expect(statusText()).toBe('Sorted by Goals, descending');
      expect(directionButton(DESC_LABEL)).toBeTruthy();
      expect(cardOrder()).toEqual(['Cleo', 'Eve', 'Abe', 'Dov', 'Bea']);
      expect(tableOrder()).toEqual(cardOrder());
      expect(headerFor('Goals').getAttribute('aria-sort')).toBe('descending');
      expect(headerLabels()).not.toContain('Min/Game');
      expect(consoleError.mock.calls.some(call => call.join(' ').includes('does not exist'))).toBe(false);

      rerender(<ControlledStatsTable data={SORT_DATA} onRowClick={onRowClick} showMinPerGame showPctMinutes />);
      await sortTrigger('Sort by Goals');
      expect(headerFor('Min/Game').getAttribute('aria-sort')).toBe('none');
    } finally {
      consoleError.mockRestore();
    }
  });

  it('D-05: a sort on a column that still exists survives the tab change', async () => {
    const onRowClick = vi.fn();
    const { rerender } = render(
      <ControlledStatsTable data={SORT_DATA} onRowClick={onRowClick} showMinPerGame showPctMinutes />
    );
    await chooseSort('Assists');
    await sortTrigger('Sort by Assists');

    rerender(<ControlledStatsTable data={SORT_DATA} onRowClick={onRowClick} />);
    await sortTrigger('Sort by Assists');
    expect(cardOrder()).toEqual(['Bea', 'Eve', 'Dov', 'Abe', 'Cleo']);
  });
});
