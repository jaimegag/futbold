import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { MatchTable } from './MatchTable';
import type { Match } from '@/types/match';

function makeMatch(overrides: Partial<Match> & { id: number; matchDate: string; opponent: string }): Match {
  return {
    tournamentId: 1,
    tournamentName: 'Test Tournament',
    venue: null,
    homeAway: 'HOME',
    status: 'COMPLETED',
    goalsFor: 2,
    goalsAgainst: 1,
    round: null,
    result: 'W',
    ...overrides,
  };
}

describe('MatchTable', () => {
  it('renders the most recent match (by matchDate) as the first body row by default', () => {
    // Fixtures in non-descending order (oldest first) to prove the table reorders them
    const matches: Match[] = [
      makeMatch({ id: 1, matchDate: '2024-01-01', opponent: 'Old Rivals' }),
      makeMatch({ id: 2, matchDate: '2024-12-31', opponent: 'Recent FC' }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const rows = screen.getAllByRole('row');
    // rows[0] = header row, rows[1] = first body row
    const firstBodyRow = rows[1];
    expect(firstBodyRow.textContent).toContain('Recent FC');
  });
});
