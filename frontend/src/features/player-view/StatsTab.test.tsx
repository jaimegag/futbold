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
          player: { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, positions: ['CB', 'LWB'] },
        })}
      />,
    );
    expect(screen.getByText('Preferred Positions')).toBeDefined();
    // Both preferred positions render as distinct badges (not just concatenated text)
    expect(screen.getByText('CB')).toBeDefined();
    expect(screen.getByText('LWB')).toBeDefined();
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
