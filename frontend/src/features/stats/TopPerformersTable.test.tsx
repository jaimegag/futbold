import { render, screen } from '@testing-library/react';
import { TopPerformersTable } from './TopPerformersTable';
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

describe('TopPerformersTable', () => {
  // Test 1: Single top scorer and single top assister
  it('renders singular labels when one player leads goals and one leads assists', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 5, assists: 3 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 3, assists: 1 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Scorer')).toBeDefined();
    expect(screen.getByText('Top Assister')).toBeDefined();
    expect(screen.getAllByText('Alice').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('5').length).toBeGreaterThanOrEqual(1);
  });

  // Test 2: Two players tied for goals
  it('renders "Top Scorers" (plural) and comma-separated names when two players tie for goals', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 5, assists: 1 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 5, assists: 0 }),
      makeStat({ playerId: 3, playerName: 'Carol', goals: 2, assists: 3 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Scorers')).toBeDefined();
    expect(screen.getByText('Alice, Bob')).toBeDefined();
  });

  // Test 3: Three players tied for assists
  it('renders "Top Assisters" (plural) and comma-separated names when three players tie for assists', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'P1', goals: 5, assists: 3 }),
      makeStat({ playerId: 2, playerName: 'P2', goals: 2, assists: 3 }),
      makeStat({ playerId: 3, playerName: 'P3', goals: 1, assists: 3 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Assisters')).toBeDefined();
    expect(screen.getByText('P1, P2, P3')).toBeDefined();
  });

  // Test 4: Top goals value is 0 — scorer row hidden
  it('hides scorer row when top goals value is 0 but shows assister row if assists > 0', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 0, assists: 2 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 0, assists: 1 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.queryByText('Top Scorer')).toBeNull();
    expect(screen.queryByText('Top Scorers')).toBeNull();
    expect(screen.getByText('Top Assister')).toBeDefined();
    expect(screen.getByText('Alice')).toBeDefined();
  });

  // Test 5: Top assists value is 0 — assister row hidden
  it('hides assister row when top assists value is 0 but shows scorer row if goals > 0', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 3, assists: 0 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 1, assists: 0 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Scorer')).toBeDefined();
    expect(screen.queryByText('Top Assister')).toBeNull();
    expect(screen.queryByText('Top Assisters')).toBeNull();
  });

  // Test 6: Both top values are 0 — entire component returns null
  it('returns null when both top goals and top assists are 0', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 0, assists: 0 }),
    ];
    const { container } = render(<TopPerformersTable data={data} />);
    expect(container.firstChild).toBeNull();
  });

  // Test 7: Empty data array — returns null
  it('returns null for empty data', () => {
    const { container } = render(<TopPerformersTable data={[]} />);
    expect(container.firstChild).toBeNull();
  });

  // Test 8: Mixed — one player leads goals (no tie), two players tie for assists
  it('handles mixed scenario: single goal leader and tied assisters', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 7, assists: 4 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 3, assists: 4 }),
      makeStat({ playerId: 3, playerName: 'Carol', goals: 1, assists: 1 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Scorer')).toBeDefined();
    expect(screen.getAllByText('Alice').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Top Assisters')).toBeDefined();
    expect(screen.getByText('Alice, Bob')).toBeDefined();
  });
});
