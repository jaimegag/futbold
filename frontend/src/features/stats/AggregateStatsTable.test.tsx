import { render, screen, fireEvent, within } from '@testing-library/react';
import { vi } from 'vitest';
import { AggregateStatsTable } from './AggregateStatsTable';
import type { AggregateStat } from '@/types/stats';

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
    render(<AggregateStatsTable data={data} onRowClick={vi.fn()} />);
    const headers = screen.getAllByRole('columnheader');
    const goalsHeader = headers.find(h => h.textContent?.includes('Goals'));
    expect(goalsHeader?.querySelector('button')).toBeTruthy();
  });

  it('exposes aria-sort reflecting the current sort state (default goals desc)', () => {
    render(<AggregateStatsTable data={data} onRowClick={vi.fn()} />);
    const headers = screen.getAllByRole('columnheader');
    const goalsHeader = headers.find(h => h.textContent?.includes('Goals'));
    expect(goalsHeader?.getAttribute('aria-sort')).toBe('descending');
  });

  it('toggles aria-sort when a header button is activated', () => {
    render(<AggregateStatsTable data={data} onRowClick={vi.fn()} />);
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
    render(<AggregateStatsTable data={oneStat} onRowClick={vi.fn()} />);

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
  });

  it('renders the em-dash fallback for null minPerGame/pctMinutes after BrandTable adoption (E5 partial backstop)', () => {
    const oneStat: AggregateStat[] = [
      makeStat({ playerId: 3, playerName: 'Carol', minPerGame: null, pctMinutes: null }),
    ];
    render(
      <AggregateStatsTable data={oneStat} onRowClick={vi.fn()} showMinPerGame showPctMinutes />
    );

    const emDashes = screen.getAllByText('—');
    expect(emDashes.length).toBeGreaterThanOrEqual(2);
  });

  it('shows the empty-state copy inside data-testid="stats-cards" when data is empty (E5 empty)', () => {
    render(<AggregateStatsTable data={[]} onRowClick={vi.fn()} />);

    const cardStack = screen.getByTestId('stats-cards');
    expect(cardStack.textContent).toBe('No stats available for this filter.');
  });
});
