import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { MatchTable } from './MatchTable';
import { formatMatchScore } from '@/types/match';
import type { Match } from '@/types/match';

function makeMatch(overrides: Partial<Match> & { id: number; matchDate: string | null; opponent: string }): Match {
  return {
    tournamentId: 1,
    tournamentName: 'Test Tournament',
    venue: null,
    homeAway: 'HOME',
    status: 'COMPLETED',
    goalsFor: 2,
    goalsAgainst: 1,
    penaltyFor: null,
    penaltyAgainst: null,
    round: null,
    result: 'W',
    ...overrides,
  } as unknown as Match;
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
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const rows = screen.getAllByRole('row');
    // rows[0] = header row, rows[1] = first body row
    const firstBodyRow = rows[1];
    expect(firstBodyRow.textContent).toContain('Recent FC');
  });

  it('renders intertwined penalty notation "1 (3) : 1 (2)" for a shootout-decided match', () => {
    const matches: Match[] = [
      makeMatch({
        id: 3,
        matchDate: '2024-06-01',
        opponent: 'Penalty FC',
        goalsFor: 1,
        goalsAgainst: 1,
        penaltyFor: 3,
        penaltyAgainst: 2,
        round: 'FINAL',
        result: 'W',
      }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const rows = screen.getAllByRole('row');
    const bodyRow = rows[1];
    // Intertwined format: "1 (3) : 1 (2)"
    expect(bodyRow.textContent).toContain('1 (3) : 1 (2)');
    // Must NOT use the old broken suffix format "(3) : (2)"
    expect(bodyRow.textContent).not.toContain('(3) : (2)');
  });

  it('renders the Delete button when canWrite={true}', () => {
    const matches: Match[] = [
      makeMatch({ id: 4, matchDate: '2024-03-15', opponent: 'Write Target' }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={true} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    // Actions column header should be present
    expect(screen.getByRole('columnheader', { name: /actions/i })).toBeDefined();
    // Delete button should appear in the row
    expect(screen.getByRole('button', { name: /delete/i })).toBeDefined();
  });

  it('sorts null matchDate rows last in ascending AND descending order', () => {
    const matches: Match[] = [
      makeMatch({ id: 5, matchDate: '2024-06-01', opponent: 'Dated FC' }),
      makeMatch({ id: 6, matchDate: null, opponent: 'No Date FC' }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    // Default: descending — "No Date FC" must still be last
    let rows = screen.getAllByRole('row');
    expect(rows[rows.length - 1].textContent).toContain('No Date FC');

    // Click Date header button to switch to ascending
    const dateHeader = screen.getAllByRole('columnheader').find(h => /Date/.test(h.textContent ?? ''));
    fireEvent.click(dateHeader!.querySelector('button')!);

    rows = screen.getAllByRole('row');
    expect(rows[rows.length - 1].textContent).toContain('No Date FC'); // still last
  });

  it('date header has aria-sort and button; Actions header has no aria-sort', () => {
    const matches: Match[] = [
      makeMatch({ id: 7, matchDate: '2024-06-01', opponent: 'Test FC' }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={true} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    // Date header defaults to descending
    const headers = screen.getAllByRole('columnheader');
    const dateHeader = headers.find(h => /Date/.test(h.textContent ?? ''));
    expect(dateHeader?.getAttribute('aria-sort')).toBe('descending');

    // Contains a button (guarantees Tab-focusable + Enter/Space)
    const sortButton = dateHeader?.querySelector('button');
    expect(sortButton).toBeTruthy();

    // Click to ascending
    fireEvent.click(sortButton!);
    const headersAfter = screen.getAllByRole('columnheader');
    const dateHeaderAfter = headersAfter.find(h => /Date/.test(h.textContent ?? ''));
    expect(dateHeaderAfter?.getAttribute('aria-sort')).toBe('ascending');

    // Actions column has no aria-sort (non-sortable columns must omit the attribute)
    const actionsHeader = screen.getByRole('columnheader', { name: /actions/i });
    expect(actionsHeader.getAttribute('aria-sort')).toBeNull();
  });
});

describe('formatMatchScore', () => {
  it('returns "–" when goalsFor is null (unplayed match)', () => {
    expect(formatMatchScore({ goalsFor: null, goalsAgainst: 1, penaltyFor: null, penaltyAgainst: null })).toBe('–');
  });

  it('returns "–" when goalsAgainst is null (unplayed match)', () => {
    expect(formatMatchScore({ goalsFor: 2, goalsAgainst: null, penaltyFor: null, penaltyAgainst: null })).toBe('–');
  });

  it('returns "–" when both goals are null', () => {
    expect(formatMatchScore({ goalsFor: null, goalsAgainst: null, penaltyFor: null, penaltyAgainst: null })).toBe('–');
  });

  it('returns "2 : 3" for a completed match without penalties', () => {
    expect(formatMatchScore({ goalsFor: 2, goalsAgainst: 3, penaltyFor: null, penaltyAgainst: null })).toBe('2 : 3');
  });

  it('returns "2 (4) : 2 (3)" for a shootout match with both penalties', () => {
    expect(formatMatchScore({ goalsFor: 2, goalsAgainst: 2, penaltyFor: 4, penaltyAgainst: 3 })).toBe('2 (4) : 2 (3)');
  });

  it('returns score without parens when only penaltyFor is set (one-sided)', () => {
    expect(formatMatchScore({ goalsFor: 1, goalsAgainst: 1, penaltyFor: 3, penaltyAgainst: null })).toBe('1 : 1');
  });

  it('returns score without parens when only penaltyAgainst is set (one-sided)', () => {
    expect(formatMatchScore({ goalsFor: 1, goalsAgainst: 1, penaltyFor: null, penaltyAgainst: 2 })).toBe('1 : 1');
  });
});
