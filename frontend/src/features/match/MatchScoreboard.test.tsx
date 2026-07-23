import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { MatchScoreboard } from './MatchScoreboard';

type ScoreboardProps = ComponentProps<typeof MatchScoreboard>;

function makeProps(overrides: Partial<ScoreboardProps> = {}): ScoreboardProps {
  return {
    homeAway: 'HOME',
    opponent: 'Rivals FC',
    goalsFor: 2,
    goalsAgainst: 0,
    penaltyFor: null,
    penaltyAgainst: null,
    result: 'W',
    status: 'COMPLETED',
    ...overrides,
  };
}

describe('MatchScoreboard', () => {
  it('renders our team on the left and the opponent on the right for a HOME match, with the centered score and a Win badge', () => {
    render(<MatchScoreboard {...makeProps({ homeAway: 'HOME' })} />);

    const leftName = screen.getByTestId('scoreboard-left-name');
    const rightName = screen.getByTestId('scoreboard-right-name');

    expect(rightName.textContent).toBe('Rivals FC');
    expect(leftName.textContent).not.toBe('Rivals FC');
    expect(screen.getByTestId('scoreboard-score').textContent).toBe('2 : 0');
    expect(screen.getByText('Win')).toBeDefined();
  });

  it('flips orientation for an AWAY match — opponent on the left, us on the right — and swaps the displayed score sides', () => {
    render(<MatchScoreboard {...makeProps({ homeAway: 'AWAY', goalsFor: 2, goalsAgainst: 0, result: 'W' })} />);

    const leftName = screen.getByTestId('scoreboard-left-name');
    const rightName = screen.getByTestId('scoreboard-right-name');

    expect(leftName.textContent).toBe('Rivals FC');
    expect(rightName.textContent).not.toBe('Rivals FC');
    // Our side (goalsFor=2) now displays on the right, so the left-right notation flips to "0 : 2"
    expect(screen.getByTestId('scoreboard-score').textContent).toBe('0 : 2');
    expect(screen.getByText('Win')).toBeDefined();
  });

  it('defaults to us-left / opponent-right when homeAway is null', () => {
    render(<MatchScoreboard {...makeProps({ homeAway: null })} />);

    const rightName = screen.getByTestId('scoreboard-right-name');
    expect(rightName.textContent).toBe('Rivals FC');
  });

  it('renders the neutral "–" placeholder and no W/L/D badge for a Scheduled/no-score match', () => {
    render(
      <MatchScoreboard
        {...makeProps({
          status: 'SCHEDULED',
          goalsFor: null,
          goalsAgainst: null,
          result: null,
        })}
      />
    );

    expect(screen.getByTestId('scoreboard-score').textContent).toBe('–');
    expect(screen.queryByText('Win')).toBeNull();
    expect(screen.queryByText('Draw')).toBeNull();
    expect(screen.queryByText('Loss')).toBeNull();
  });

  it('renders intertwined penalty notation "1 (3) : 1 (2)" via formatMatchScore for a shootout-decided match', () => {
    render(
      <MatchScoreboard
        {...makeProps({
          goalsFor: 1,
          goalsAgainst: 1,
          penaltyFor: 3,
          penaltyAgainst: 2,
          result: 'W',
          status: 'COMPLETED',
        })}
      />
    );

    expect(screen.getByTestId('scoreboard-score').textContent).toBe('1 (3) : 1 (2)');
  });

  it('renders a CANCELLED match without crashing and shows no W/L/D badge', () => {
    render(
      <MatchScoreboard
        {...makeProps({
          status: 'CANCELLED',
          result: null,
        })}
      />
    );

    expect(screen.queryByText('Win')).toBeNull();
    expect(screen.queryByText('Draw')).toBeNull();
    expect(screen.queryByText('Loss')).toBeNull();
  });
});
