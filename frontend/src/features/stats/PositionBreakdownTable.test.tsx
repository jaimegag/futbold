import { fireEvent, render, screen } from '@testing-library/react';
import { PositionBreakdownTable } from './PositionBreakdownTable';
import type { PlayerPositionBreakdown } from '@/types/stats';

function makeBreakdown(
  playerId: number,
  playerName: string,
  positionMinutes: Record<string, number>,
): PlayerPositionBreakdown {
  return {
    playerId,
    playerName,
    positionMinutes: Object.entries(positionMinutes).map(([position, minutes]) => ({
      position,
      minutes,
    })),
  };
}

describe('PositionBreakdownTable', () => {
  // Test A: zero-cell copy is unchanged by the [^stat11] amendment — 0% on a blank background,
  // in both value modes.
  it('renders the literal 0% with no background for a zero cell in both value modes', () => {
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, 'Alice', { ST: 60, CAM: 0 }),
    ];
    render(<PositionBreakdownTable data={data} />);

    const zeroCell = screen.getAllByText('0%')[0];
    expect(zeroCell.style.backgroundColor).toBe('');

    fireEvent.click(screen.getByText('% + min'));
    const zeroCellAfterToggle = screen.getAllByText('0%')[0];
    expect(zeroCellAfterToggle.textContent).toBe('0%');
    expect(zeroCellAfterToggle.style.backgroundColor).toBe('');
  });

  // Test B (the [^stat11] amendment's own discriminator): the per-row denominator, not a fixed
  // 100, decides the colour. A single-position player at 100% and a two-position player whose
  // top share is 50% both hit their OWN row maximum, so both render at the same alpha. Under a
  // fixed-100 denominator the second player would render at 0.4, not 0.7 — this test goes red
  // exactly if someone "fixes" the per-row scale back to a global one.
  it('renders the same background alpha for two players with different top shares, proving the per-row (not fixed-100) denominator', () => {
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, 'SinglePosition', { ST: 90 }),
      makeBreakdown(2, 'SplitPosition', { ST: 45, CAM: 45 }),
    ];
    render(<PositionBreakdownTable data={data} />);

    const rows = screen.getAllByRole('row').slice(1); // drop header row
    const singleRow = rows.find(r => r.textContent?.includes('SinglePosition'))!;
    const splitRow = rows.find(r => r.textContent?.includes('SplitPosition'))!;

    const singleMaxCell = Array.from(singleRow.querySelectorAll('td')).find(
      td => td.textContent === '100%',
    )!;
    const splitMaxCell = Array.from(splitRow.querySelectorAll('td')).find(
      td => td.textContent === '50%',
    )!;

    expect(singleMaxCell.style.backgroundColor).toBe('rgba(239, 68, 68, 0.7)');
    expect(splitMaxCell.style.backgroundColor).toBe('rgba(239, 68, 68, 0.7)');
  });

  // Test C (D-12): the pitch card's player-name element is a block DIV, never a flex container
  // and never a button — negative structural assertions first, class presence last.
  it('renders the pitch card player-name element as a non-flex, non-button DIV (D-12)', () => {
    const longName = 'UltraUltraUltraUltraUltraUltra12'; // 32 characters
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, longName, { ST: 90 }),
    ];
    render(<PositionBreakdownTable data={data} />);

    fireEvent.click(screen.getByText('Pitch'));
    const nameEl = screen.getByText(longName);

    // Identity first — this is the assertion D-12 exists for.
    expect(nameEl.tagName).toBe('DIV');
    expect(nameEl.tagName).not.toBe('BUTTON');
    expect(nameEl.closest('button')).toBeNull();
    expect(nameEl.getAttribute('data-slot')).not.toBe('badge');
    expect(Array.from(nameEl.classList)).not.toContain('flex');

    // Only then, class presence — as confirmation, never as the sole assertion.
    expect(nameEl.classList.contains('truncate')).toBe(true);
    expect(nameEl.classList.contains('block')).toBe(true);
  });

  // Test D: a position code absent from the PITCH coordinate map still renders as a matrix
  // column, and switching to Pitch neither throws nor emits NaN into the document (T-90-06/07).
  it('renders an unmapped position code as a matrix column and degrades safely in the pitch view', () => {
    const data: PlayerPositionBreakdown[] = [
      makeBreakdown(1, 'UnmappedPlayer', { UNMAPPED_CODE: 30, ST: 60 }),
    ];
    render(<PositionBreakdownTable data={data} />);

    expect(screen.getByText('UNMAPPED_CODE')).toBeDefined();

    expect(() => fireEvent.click(screen.getByText('Pitch'))).not.toThrow();
    expect(document.body.innerHTML).not.toContain('NaN');
  });
});
