import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TournamentTable } from './TournamentTable';
import type { Tournament } from '@/types/tournament';

function makeTournament(overrides: Partial<Tournament> & { id: number; name: string; startDate: string | null }): Tournament {
  return {
    format: 'LEAGUE',
    season: '2024',
    endDate: null,
    gameDuration: 90,
    ...overrides,
  };
}

describe('TournamentTable', () => {
  it('renders the most recent tournament (by startDate) as the first body row by default', () => {
    // Fixtures in non-descending order (oldest first) to prove the table reorders them
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Spring League', startDate: '2024-03-01' }),
      makeTournament({ id: 2, name: 'Winter Cup', startDate: '2024-11-15' }),
    ];

    render(
      <MemoryRouter>
        <TournamentTable
          tournaments={tournaments}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </MemoryRouter>
    );

    const rows = screen.getAllByRole('row');
    // rows[0] = header row, rows[1] = first body row
    const firstBodyRow = rows[1];
    expect(firstBodyRow.textContent).toContain('Winter Cup');
  });
});
