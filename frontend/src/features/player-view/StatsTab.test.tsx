import { render, screen } from '@testing-library/react';
import { StatsTab } from './StatsTab';
import type { StatsResponse } from '@/api/playerView';

function makeStats(overrides: Partial<StatsResponse> = {}): StatsResponse {
  return {
    player: { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null },
    appearances: 10,
    goals: 5,
    assists: 3,
    minutesPlayed: 900,
    positionBreakdown: [{ position: 'ST', minutes: 900 }],
    ...overrides,
  };
}

describe('StatsTab shows Actual Positions only (POS-13, D-07)', () => {
  it('ready mode: renders the Actual Positions bars and no Preferred Positions block', () => {
    render(<StatsTab data={makeStats({ positionBreakdown: [{ position: 'CAM', minutes: 450 }] })} />);

    expect(screen.getByText('Actual Positions')).toBeDefined();
    expect(screen.getByText('CAM')).toBeDefined();
    expect(screen.queryByText(/Preferred/)).toBeNull();
  });

  it('empty breakdown: shows the no-data message and no Preferred Positions block', () => {
    render(<StatsTab data={makeStats({ positionBreakdown: [] })} />);

    expect(screen.getByText('No position data recorded.')).toBeDefined();
    expect(screen.queryByText(/Preferred/)).toBeNull();
  });
});

describe('StatsTab placeholderMessage prop (109 D-11, D-12, VIEW-15)', () => {
  it('ST1: D-11: with placeholderMessage the four totals read —, the message replaces the Actual Positions bars, and no Preferred Positions block shows', () => {
    render(<StatsTab data={makeStats()} placeholderMessage="Select a season to see positions." />);

    expect(screen.getAllByText('—')).toHaveLength(4);
    expect(screen.queryByText('10')).toBeNull();
    expect(screen.queryByText('900')).toBeNull();

    expect(screen.getByText('Select a season to see positions.')).toBeDefined();
    expect(screen.queryByText('Actual Positions')).toBeNull();

    expect(screen.queryByText(/Preferred/)).toBeNull();
    expect(screen.queryByText('ST')).toBeNull(); // bars replaced, and no preferred badge exists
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
