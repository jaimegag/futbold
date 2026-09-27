import { render, screen } from '@testing-library/react';
import { StatsTab } from './StatsTab';
import type { StatsResponse } from '@/api/playerView';

function makeStats(overrides: Partial<StatsResponse> = {}): StatsResponse {
  return {
    player: { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, positions: ['ST'] },
    appearances: 10,
    goals: 5,
    assists: 3,
    minutesPlayed: 900,
    positionBreakdown: [{ position: 'ST', minutes: 900 }],
    ...overrides,
  };
}

describe('StatsTab preferred-vs-actual breakdown (POS-05)', () => {
  it('renders a Preferred Positions heading with a badge for each of the player\'s preferred positions', () => {
    render(
      <StatsTab
        data={makeStats({
          player: { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, positions: ['CB', 'LW'] },
        })}
      />,
    );
    expect(screen.getByText('Preferred Positions')).toBeDefined();
    // Both preferred positions render as distinct badges (not just concatenated text)
    expect(screen.getByText('CB')).toBeDefined();
    expect(screen.getByText('LW')).toBeDefined();
  });

  it('renders the existing Actual Positions breakdown alongside the new Preferred Positions block', () => {
    render(
      <StatsTab
        data={makeStats({
          player: { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, positions: ['ST'] },
          positionBreakdown: [{ position: 'CAM', minutes: 450 }],
        })}
      />,
    );
    // Preferred (badge) and Actual (bar chart) both present — the whole point of POS-05.
    expect(screen.getByText('Preferred Positions')).toBeDefined();
    expect(screen.getByText('Actual Positions')).toBeDefined();
    // Preferred shows ST as a badge...
    expect(screen.getByText('ST')).toBeDefined();
    // ...while Actual shows the distinct CAM bar row — proving the two sections carry independent data.
    expect(screen.getByText('CAM')).toBeDefined();
  });

  it('renders Preferred Positions section without crashing when the player has no preferred positions', () => {
    render(
      <StatsTab
        data={makeStats({
          player: { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, positions: [] },
          positionBreakdown: [],
        })}
      />,
    );
    // Heading still renders (silent empty state — no crash), just no badge chips beneath it.
    expect(screen.getByText('Preferred Positions')).toBeDefined();
    expect(screen.getByText('No position data recorded.')).toBeDefined();
  });
});

describe('StatsTab placeholderMessage prop (109 D-11, D-12, VIEW-15)', () => {
  it('ST1: D-11: with placeholderMessage the four totals read —, Preferred Positions stays, and the message replaces the Actual Positions bars', () => {
    render(<StatsTab data={makeStats()} placeholderMessage="Select a season to see positions." />);

    expect(screen.getAllByText('—')).toHaveLength(4);
    expect(screen.queryByText('10')).toBeNull();
    expect(screen.queryByText('900')).toBeNull();

    expect(screen.getByText('Select a season to see positions.')).toBeDefined();
    expect(screen.queryByText('Actual Positions')).toBeNull();

    expect(screen.getByText('Preferred Positions')).toBeDefined();
    expect(screen.getByText('ST')).toBeDefined();
  });

  it('ST2: VIEW-15 adjacency edge: a valid selection with no appearances shows real zeros, not dashes', () => {
    render(
      <StatsTab
        data={makeStats({
          appearances: 0,
          goals: 0,
          assists: 0,
          minutesPlayed: 0,
          positionBreakdown: [],
        })}
      />,
    );

    expect(screen.getAllByText('0')).toHaveLength(4);
    expect(screen.queryByText('—')).toBeNull();
    expect(screen.getByText('No position data recorded.')).toBeDefined();
  });
});
