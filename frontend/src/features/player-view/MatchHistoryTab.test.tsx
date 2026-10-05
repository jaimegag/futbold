import { render, screen } from '@testing-library/react';
import { MatchHistoryTab } from './MatchHistoryTab';
import type { MatchHistoryResponse, MatchEntry } from '@/api/playerView';

const PLAYER = { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, positions: [] };

function makeEntry(overrides: Partial<MatchEntry> & { matchId: number }): MatchEntry {
  return {
    matchDate: '2024-06-01',
    opponent: 'Test FC',
    result: null,
    goalsFor: null,
    goalsAgainst: null,
    penaltyFor: null,
    penaltyAgainst: null,
    playerGoals: 0,
    playerAssists: 0,
    playerMinutes: 90,
    positionMinutes: [],
    events: [],
    ...overrides,
  };
}

function makeData(matches: MatchEntry[]): MatchHistoryResponse {
  return { player: PLAYER, matches };
}

describe('MatchHistoryTab', () => {
  it('renders "No matches recorded yet." when matches array is empty', () => {
    render(<MatchHistoryTab data={makeData([])} />);
    expect(screen.getByText('No matches recorded yet.')).toBeDefined();
  });

  it('renders penalty match score as "2 (4) : 2 (3)" with W result prefix (CUP-07)', () => {
    render(
      <MatchHistoryTab
        data={makeData([
          makeEntry({
            matchId: 1,
            result: 'W',
            goalsFor: 2,
            goalsAgainst: 2,
            penaltyFor: 4,
            penaltyAgainst: 3,
          }),
        ])}
      />
    );
    // formatMatchScore should render the intertwined penalty notation
    expect(document.body.textContent).toContain('2 (4) : 2 (3)');
  });

  it('renders non-penalty match score as "2 : 3" with L result prefix (CUP-07)', () => {
    render(
      <MatchHistoryTab
        data={makeData([
          makeEntry({
            matchId: 2,
            result: 'L',
            goalsFor: 2,
            goalsAgainst: 3,
            penaltyFor: null,
            penaltyAgainst: null,
          }),
        ])}
      />
    );
    // formatMatchScore should use colon-with-spaces notation, not en-dash
    expect(document.body.textContent).toContain('2 : 3');
  });

  it('renders em-dash "—" result prefix and en-dash "–" from formatMatchScore when score is null', () => {
    render(
      <MatchHistoryTab
        data={makeData([
          makeEntry({
            matchId: 3,
            result: null,
            goalsFor: null,
            goalsAgainst: null,
          }),
        ])}
      />
    );
    // result ?? '—' gives em-dash (U+2014); formatMatchScore returns '–' (en-dash, U+2013) for null goals
    expect(document.body.textContent).toContain('—');
    expect(document.body.textContent).toContain('–');
  });

  it('preserves W result coloring: text-green-600 class on the score span', () => {
    const { container } = render(
      <MatchHistoryTab
        data={makeData([
          makeEntry({
            matchId: 4,
            result: 'W',
            goalsFor: 1,
            goalsAgainst: 0,
          }),
        ])}
      />
    );
    const greenEl = container.querySelector('.text-green-600');
    expect(greenEl).not.toBeNull();
    expect(greenEl?.textContent).toContain('W');
  });

  it('preserves L result coloring: text-red-600 class on the score span', () => {
    const { container } = render(
      <MatchHistoryTab
        data={makeData([
          makeEntry({
            matchId: 5,
            result: 'L',
            goalsFor: 0,
            goalsAgainst: 1,
          }),
        ])}
      />
    );
    const redEl = container.querySelector('.text-red-600');
    expect(redEl).not.toBeNull();
    expect(redEl?.textContent).toContain('L');
  });
});
