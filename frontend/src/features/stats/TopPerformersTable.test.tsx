import { render, screen } from '@testing-library/react';
import { TopPerformersTable } from './TopPerformersTable';
import { avatarColorClass } from '@/features/roster/PlayerAvatar';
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

  // Test 2 (replaces the old comma-join test): three players tied on assists stack as
  // three separate name rows — never a single comma-joined cell.
  it('stacks three tied assisters as three separate name rows, never comma-joined', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 4, playerName: 'GoalLeader', goals: 10, assists: 0 }),
      makeStat({ playerId: 1, playerName: 'P1', goals: 2, assists: 3 }),
      makeStat({ playerId: 2, playerName: 'P2', goals: 2, assists: 3 }),
      makeStat({ playerId: 3, playerName: 'P3', goals: 1, assists: 3 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Assisters')).toBeDefined();

    // Three distinct name nodes, one per tied player.
    expect(screen.getByText('P1')).toBeDefined();
    expect(screen.getByText('P2')).toBeDefined();
    expect(screen.getByText('P3')).toBeDefined();

    // Negative assertion: no single node's text is a comma-joined pair/triple — a regression
    // back to concatenation must go red here, not merely change which query matches.
    expect(screen.queryByText('P1, P2, P3')).toBeNull();
    expect(screen.queryByText('P1, P2')).toBeNull();
    expect(screen.queryByText(/,/)).toBeNull();
  });

  // Test 3: Top goals value is 0 — scorer card hidden
  it('hides scorer card when top goals value is 0 but shows assister card if assists > 0', () => {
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

  // Test 4: Top assists value is 0 — assister card hidden
  it('hides assister card when top assists value is 0 but shows scorer card if goals > 0', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 3, assists: 0 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 1, assists: 0 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Scorer')).toBeDefined();
    expect(screen.queryByText('Top Assister')).toBeNull();
    expect(screen.queryByText('Top Assisters')).toBeNull();
  });

  // Test 5 (replaces the old "both zero returns null" test): both top values are 0 with
  // non-empty data renders the rendered empty-state card instead of returning null (E4 empty).
  it('renders the empty-state copy when both top goals and top assists are 0, with non-empty data', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 0, assists: 0 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('No goals or assists recorded yet.')).toBeDefined();
    expect(screen.queryByText('Top Scorer')).toBeNull();
  });

  // Test 6: Empty data array — component still returns null (pre-existing guard, unchanged)
  it('returns null for empty data', () => {
    const { container } = render(<TopPerformersTable data={[]} />);
    expect(container.firstChild).toBeNull();
  });

  // Test 7: Mixed — one player leads goals (no tie), two players tie for assists
  it('handles mixed scenario: single goal leader and tied assisters stacked as separate rows', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: 'Alice', goals: 7, assists: 4 }),
      makeStat({ playerId: 2, playerName: 'Bob', goals: 3, assists: 4 }),
      makeStat({ playerId: 3, playerName: 'Carol', goals: 1, assists: 1 }),
    ];
    render(<TopPerformersTable data={data} />);
    expect(screen.getByText('Top Scorer')).toBeDefined();
    expect(screen.getAllByText('Alice').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Top Assisters')).toBeDefined();
    expect(screen.getByText('Bob')).toBeDefined();
    expect(screen.queryByText('Alice, Bob')).toBeNull();
  });

  // Test 8 (D-12): the truncating name node must be proven NOT the flex row and NOT a button
  // BEFORE any class-presence assertion — a class-presence-only check passed for the whole
  // life of the G-82-B bug (CLAUDE.md § "UI Components"), and Phase 87's CR-01 shipped broken
  // behind an assertion that named its container positively.
  it('renders the truncating name element as an inner SPAN that is NOT the flex row or a button (D-12)', () => {
    const longName = 'UltraUltraUltraUltraUltraUltra12'; // 32 characters
    const data: AggregateStat[] = [
      makeStat({ playerId: 1, playerName: longName, goals: 4, assists: 0 }),
    ];
    render(<TopPerformersTable data={data} />);

    const nameEl = screen.getByText(longName);

    // Identity first.
    expect(nameEl.tagName).toBe('SPAN');
    expect(nameEl.tagName).not.toBe('BUTTON');
    expect(nameEl.closest('button')).toBeNull();
    expect(nameEl.getAttribute('data-slot')).not.toBe('badge');

    // The truncating node is the child, never the flex row that also holds the avatar.
    const flexRow = nameEl.parentElement!;
    expect(Array.from(flexRow.classList)).toContain('flex');
    expect(Array.from(nameEl.classList)).not.toContain('flex');

    // Only then, class presence — as confirmation, never as the sole assertion.
    expect(nameEl.classList.contains('truncate')).toBe(true);
  });

  // Test 9 (WR-01): every tied-row avatar must route through the single shared
  // avatarColorClass() source, never re-derive PALETTE[...] inline. Asserted against the
  // helper's own return value — never a hardcoded palette class string — so a regression to
  // an inline re-derivation only goes red if it disagrees with the shared helper, and a
  // future PALETTE reorder can never make this test pass for the wrong reason.
  it('renders each tied assister avatar with exactly avatarColorClass(playerId), the shared source (WR-01)', () => {
    const data: AggregateStat[] = [
      makeStat({ playerId: 4, playerName: 'GoalLeader', goals: 10, assists: 0 }),
      makeStat({ playerId: 1, playerName: 'P1', goals: 2, assists: 3 }),
      makeStat({ playerId: 2, playerName: 'P2', goals: 2, assists: 3 }),
      makeStat({ playerId: 3, playerName: 'P3', goals: 1, assists: 3 }),
    ];
    render(<TopPerformersTable data={data} />);

    for (const [playerId, playerName] of [[1, 'P1'], [2, 'P2'], [3, 'P3']] as const) {
      const nameEl = screen.getByText(playerName);
      const row = nameEl.parentElement!; // the flex row holding both avatar + name spans
      const avatarEl = row.firstElementChild as HTMLElement;
      expect(avatarEl).not.toBe(nameEl);
      expect(avatarEl.classList.contains(avatarColorClass(playerId))).toBe(true);
    }
  });
});
