import { render, screen, fireEvent } from '@testing-library/react';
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
});
