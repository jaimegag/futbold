import { render, screen } from '@testing-library/react';
import { PositionBars } from './PositionBars';

describe('PositionBars', () => {
  it('renders empty state when no data', () => {
    render(<PositionBars positionBreakdown={[]} />);
    expect(screen.getByText('No position data recorded.')).toBeDefined();
  });

  it('sorts positions by minutes descending', () => {
    render(<PositionBars positionBreakdown={[
      { position: 'DEF', minutes: 100 },
      { position: 'GK', minutes: 300 },
      { position: 'MID', minutes: 200 },
    ]} />);
    const labels = screen.getAllByText(/GK|MID|DEF/);
    expect(labels[0].textContent).toBe('GK');
    expect(labels[1].textContent).toBe('MID');
    expect(labels[2].textContent).toBe('DEF');
  });

  it('computes percentage against total minutes', () => {
    render(<PositionBars positionBreakdown={[
      { position: 'GK', minutes: 300 },
      { position: 'DEF', minutes: 300 },
    ]} />);
    // Both at 50%
    expect(screen.getAllByText('50%').length).toBe(2);
  });

  it('scales opacity 0.10–0.90 relative to player max position', () => {
    render(<PositionBars positionBreakdown={[
      { position: 'GK', minutes: 100 },   // max
      { position: 'DEF', minutes: 0 },     // min (but 0 minutes = opacity 0.10 floor)
    ]} />);
    const gkFill = screen.getByTestId('bar-fill-GK');
    const defFill = screen.getByTestId('bar-fill-DEF');
    expect(gkFill.getAttribute('style')).toContain('rgba(239, 68, 68, 0.9');
    expect(defFill.getAttribute('style')).toContain('rgba(239, 68, 68, 0.1');
  });

  it('renders minutes in muted parens', () => {
    render(<PositionBars positionBreakdown={[{ position: 'GK', minutes: 300 }]} />);
    expect(screen.getByText('(300 min)')).toBeDefined();
  });

  it('renders Position Breakdown heading', () => {
    render(<PositionBars positionBreakdown={[{ position: 'GK', minutes: 100 }]} />);
    expect(screen.getByText('Position Breakdown')).toBeDefined();
  });
});
