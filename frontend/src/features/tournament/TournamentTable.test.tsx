import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TournamentTable } from './TournamentTable';
import { BRAND_TABLE_HEADER_CLASS, BRAND_TABLE_ROW_CLASS } from '@/components/ui/brand-table';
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

  it('renders one mobile card per tournament with name, format badge, season and start date', () => {
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Winter Cup', format: 'CUP', season: '2025 Spring', startDate: '2025-03-01' }),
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

    const cards = screen.getByTestId('tournament-cards');
    expect(within(cards).getByText('Winter Cup')).toBeTruthy();
    expect(cards.textContent).toContain('CUP');
    expect(cards.textContent).toContain('2025 Spring');
    expect(cards.textContent).toContain('Mar 1, 2025');
  });

  it("card's Edit and Delete icon buttons invoke onEdit / onDelete", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Winter Cup', startDate: '2024-11-15' }),
    ];

    render(
      <MemoryRouter>
        <TournamentTable
          tournaments={tournaments}
          canWrite={true}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </MemoryRouter>
    );

    const cards = screen.getByTestId('tournament-cards');
    fireEvent.click(within(cards).getByRole('button', { name: 'Edit Winter Cup' }));
    expect(onEdit).toHaveBeenCalledWith(tournaments[0]);

    fireEvent.click(within(cards).getByRole('button', { name: 'Delete Winter Cup' }));
    expect(onDelete).toHaveBeenCalledWith(tournaments[0]);
  });

  it('renders no Edit/Delete buttons on the mobile card when canWrite is false', () => {
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Winter Cup', startDate: '2024-11-15' }),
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

    const cards = screen.getByTestId('tournament-cards');
    expect(within(cards).queryByRole('button', { name: /edit/i })).toBeNull();
    expect(within(cards).queryByRole('button', { name: /delete/i })).toBeNull();
  });

  it('desktop table icon actions are reachable by accessible name after the text-to-icon swap', () => {
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Winter Cup', startDate: '2024-11-15' }),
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

    const table = screen.getByRole('table');
    expect(within(table).getByRole('button', { name: 'Edit Winter Cup' })).toBeTruthy();
    expect(within(table).getByRole('button', { name: 'Delete Winter Cup' })).toBeTruthy();
  });

  it('the header row carries the maroon BRAND_TABLE_HEADER_CLASS and tournament rows carry no semantic row tint (D-12 does not apply to tournaments)', () => {
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Neutral Cup', startDate: '2024-05-01' }),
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

    const table = screen.getByRole('table');
    const headerRow = within(table).getAllByRole('row')[0];
    for (const cls of BRAND_TABLE_HEADER_CLASS.split(' ')) {
      expect(headerRow.classList.contains(cls)).toBeTruthy();
    }

    // BrandTable's plain default row (no rowClassName override supplied by TournamentTable).
    const bodyRow = within(table).getAllByRole('row')[1];
    for (const cls of BRAND_TABLE_ROW_CLASS.split(' ')) {
      expect(bodyRow.classList.contains(cls)).toBeTruthy();
    }
    // No W/L/D-style rgba tint and no our-team-style bg-muted tint on a tournament row.
    expect(bodyRow.className).not.toMatch(/rgba\(/);
    expect(bodyRow.classList.contains('bg-muted/50')).toBeFalsy();
  });

  describe('UX-09 tournament card long-name proof (D-01)', () => {
    it('a 75+ character tournament name control carries truncate and its immediate wrapper carries flex-1 and min-w-0', () => {
      const longName = 'E'.repeat(80) + ' Extremely Long Tournament Name For The D-01 Proof Test';
      const tournaments: Tournament[] = [
        makeTournament({ id: 1, name: longName, startDate: '2024-06-01' }),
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

      const cards = screen.getByTestId('tournament-cards');
      const nameControl = within(cards).getByText(longName);
      expect(nameControl.classList.contains('truncate')).toBeTruthy();

      const wrapper = nameControl.parentElement;
      expect(wrapper).toBeTruthy();
      expect(wrapper!.classList.contains('flex-1')).toBeTruthy();
      expect(wrapper!.classList.contains('min-w-0')).toBeTruthy();
    });

    it('the full long tournament name is present in the name control textContent', () => {
      const longName = 'F'.repeat(90);
      const tournaments: Tournament[] = [
        makeTournament({ id: 2, name: longName, startDate: '2024-06-01' }),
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

      const cards = screen.getByTestId('tournament-cards');
      const nameControl = within(cards).getByText(longName);
      expect(nameControl.textContent).toBe(longName);
    });
  });
});
