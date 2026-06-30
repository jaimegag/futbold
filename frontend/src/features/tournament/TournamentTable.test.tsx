import { render, screen, fireEvent } from '@testing-library/react';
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
          canWrite={false}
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

  it('sorts null startDate rows last in ascending AND descending order', () => {
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Dated', startDate: '2024-06-01' }),
      makeTournament({ id: 2, name: 'No Date', startDate: null }),
    ];

    render(
      <MemoryRouter>
        <TournamentTable
          tournaments={tournaments}
          canWrite={false}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </MemoryRouter>
    );

    // Default: descending — "No Date" must still be last
    let rows = screen.getAllByRole('row');
    expect(rows[rows.length - 1].textContent).toContain('No Date');

    // Click Start Date header button to switch to ascending
    const dateHeader = screen.getAllByRole('columnheader').find(h => h.textContent?.match(/Start Date/));
    fireEvent.click(dateHeader!.querySelector('button')!);

    rows = screen.getAllByRole('row');
    expect(rows[rows.length - 1].textContent).toContain('No Date'); // still last
  });

  it('Start Date header has aria-sort and button; Actions header has no aria-sort', () => {
    const tournaments: Tournament[] = [
      makeTournament({ id: 3, name: 'Test Cup', startDate: '2024-06-01' }),
    ];

    render(
      <MemoryRouter>
        <TournamentTable
          tournaments={tournaments}
          canWrite={true}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </MemoryRouter>
    );

    // Start Date header defaults to descending
    const headers = screen.getAllByRole('columnheader');
    const dateHeader = headers.find(h => h.textContent?.match(/Start Date/));
    expect(dateHeader?.getAttribute('aria-sort')).toBe('descending');

    // Contains a button (guarantees Tab-focusable + Enter/Space)
    const sortButton = dateHeader?.querySelector('button');
    expect(sortButton).toBeTruthy();

    // Click to ascending
    fireEvent.click(sortButton!);
    const headersAfter = screen.getAllByRole('columnheader');
    const dateHeaderAfter = headersAfter.find(h => h.textContent?.match(/Start Date/));
    expect(dateHeaderAfter?.getAttribute('aria-sort')).toBe('ascending');

    // Actions column has no aria-sort (non-sortable columns must omit the attribute)
    const actionsHeader = screen.getByRole('columnheader', { name: /actions/i });
    expect(actionsHeader.getAttribute('aria-sort')).toBeNull();
  });
});
