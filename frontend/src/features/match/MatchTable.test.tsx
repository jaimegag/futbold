import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { MatchTable } from './MatchTable';
import { BRAND_TABLE_HEADER_CLASS } from '@/components/ui/brand-table';
import { formatMatchScore } from '@/types/match';
import type { Match } from '@/types/match';

// react-router-dom's useNavigate cannot be vi.spyOn'd directly (non-configurable export in this
// module resolution), so it is overridden via a partial vi.mock instead — every other export
// (MemoryRouter, etc.) stays the real implementation. Only the one stopPropagation-guard test
// below asserts on mockNavigate; no other test in this file triggers a real row/card click.
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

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
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const table = screen.getByRole('table');
    const rows = within(table).getAllByRole('row');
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

    const table = screen.getByRole('table');
    const rows = within(table).getAllByRole('row');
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

    const table = screen.getByRole('table');
    // Actions column header should be present
    expect(within(table).getByRole('columnheader', { name: /actions/i })).toBeDefined();
    // Delete button should appear in the row — scoped to the table since jsdom keeps both the
    // hidden md:block desktop branch and the md:hidden card branch in the DOM.
    expect(within(table).getByRole('button', { name: /Delete match vs/i })).toBeDefined();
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

    const table = screen.getByRole('table');

    // Default: descending — "No Date FC" must still be last
    let rows = within(table).getAllByRole('row');
    expect(rows[rows.length - 1].textContent).toContain('No Date FC');

    // Click Date header button to switch to ascending
    const dateHeader = within(table).getAllByRole('columnheader').find(h => /Date/.test(h.textContent ?? ''));
    fireEvent.click(dateHeader!.querySelector('button')!);

    rows = within(table).getAllByRole('row');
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

    const table = screen.getByRole('table');

    // Date header defaults to descending
    const headers = within(table).getAllByRole('columnheader');
    const dateHeader = headers.find(h => /Date/.test(h.textContent ?? ''));
    expect(dateHeader?.getAttribute('aria-sort')).toBe('descending');

    // Contains a button (guarantees Tab-focusable + Enter/Space)
    const sortButton = dateHeader?.querySelector('button');
    expect(sortButton).toBeTruthy();

    // Click to ascending
    fireEvent.click(sortButton!);
    const headersAfter = within(table).getAllByRole('columnheader');
    const dateHeaderAfter = headersAfter.find(h => /Date/.test(h.textContent ?? ''));
    expect(dateHeaderAfter?.getAttribute('aria-sort')).toBe('ascending');

    // Actions column has no aria-sort (non-sortable columns must omit the attribute)
    const actionsHeader = within(table).getByRole('columnheader', { name: /actions/i });
    expect(actionsHeader.getAttribute('aria-sort')).toBeNull();
  });

  describe('mobile card-stack (D-13/D-14/D-18)', () => {
    it('renders a card per match with the opponent, score and W/L/D badge', () => {
      const matches: Match[] = [
        makeMatch({ id: 10, matchDate: '2024-06-01', opponent: 'Card FC', result: 'W' }),
      ];

      render(
        <MemoryRouter>
          <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
        </MemoryRouter>
      );

      const cards = screen.getByTestId('match-cards');
      expect(within(cards).getByText('Card FC')).toBeTruthy();
      expect(within(cards).getByText(formatMatchScore(matches[0]))).toBeTruthy();
      expect(within(cards).getByText('W')).toBeTruthy();
    });

    it('shows no Status text on the card', () => {
      const matches: Match[] = [
        makeMatch({ id: 11, matchDate: '2024-06-01', opponent: 'Status FC', status: 'COMPLETED' }),
        makeMatch({ id: 12, matchDate: '2024-07-01', opponent: 'Sched FC', status: 'SCHEDULED', result: null, goalsFor: null, goalsAgainst: null }),
      ];

      render(
        <MemoryRouter>
          <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
        </MemoryRouter>
      );

      const cards = screen.getByTestId('match-cards');
      expect(within(cards).queryByText('COMPLETED')).toBeNull();
      expect(within(cards).queryByText('SCHEDULED')).toBeNull();
    });

    it('hideTournamentColumn hides the Tournament column on the table and the card', () => {
      const matches: Match[] = [
        makeMatch({ id: 13, matchDate: '2024-06-01', opponent: 'Tourney FC', tournamentName: 'Spring Cup' }),
      ];

      const { rerender } = render(
        <MemoryRouter>
          <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} hideTournamentColumn />
        </MemoryRouter>
      );

      const table = screen.getByRole('table');
      expect(within(table).queryByRole('columnheader', { name: /tournament/i })).toBeNull();
      const cards = screen.getByTestId('match-cards');
      expect(within(cards).queryByText('Spring Cup')).toBeNull();

      rerender(
        <MemoryRouter>
          <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
        </MemoryRouter>
      );

      const tableAfter = screen.getByRole('table');
      expect(within(tableAfter).getByRole('columnheader', { name: /tournament/i })).toBeTruthy();
      const cardsAfter = screen.getByTestId('match-cards');
      expect(within(cardsAfter).getByText('Spring Cup')).toBeTruthy();
    });

    it('hideActions suppresses the Actions column and every Delete button even when canWrite is true (T-75-03-01)', () => {
      const matches: Match[] = [
        makeMatch({ id: 14, matchDate: '2024-06-01', opponent: 'NoActions FC' }),
      ];

      render(
        <MemoryRouter>
          <MatchTable matches={matches} canWrite={true} onDelete={vi.fn()} hideActions />
        </MemoryRouter>
      );

      const table = screen.getByRole('table');
      expect(within(table).queryByRole('columnheader', { name: /actions/i })).toBeNull();
      expect(within(table).queryByRole('button', { name: /Delete match vs/i })).toBeNull();

      const cards = screen.getByTestId('match-cards');
      expect(within(cards).queryByRole('button', { name: /Delete match vs/i })).toBeNull();
    });

    it('the card Delete button is reachable and calls onDelete when clicked (TBL-05)', () => {
      const matches: Match[] = [
        makeMatch({ id: 15, matchDate: '2024-06-01', opponent: 'Deletable FC' }),
      ];
      const onDelete = vi.fn();

      render(
        <MemoryRouter>
          <MatchTable matches={matches} canWrite={true} onDelete={onDelete} />
        </MemoryRouter>
      );

      const cards = screen.getByTestId('match-cards');
      fireEvent.click(within(cards).getByRole('button', { name: 'Delete match vs Deletable FC' }));
      expect(onDelete).toHaveBeenCalledTimes(1);
      expect(onDelete).toHaveBeenCalledWith(matches[0]);
    });

    it('renders the Delete control in its own action row (flex justify-end mt-2), not inside the opponent/score/badge row (regression guard for commit 097e8fe)', () => {
      const matches: Match[] = [
        makeMatch({ id: 20, matchDate: '2024-06-01', opponent: 'Rowcheck FC', result: 'W' }),
      ];

      render(
        <MemoryRouter>
          <MatchTable matches={matches} canWrite={true} onDelete={vi.fn()} />
        </MemoryRouter>
      );

      const cards = screen.getByTestId('match-cards');
      const deleteButton = within(cards).getByRole('button', { name: 'Delete match vs Rowcheck FC' });

      // The Delete button's own row carries this exact class combination.
      const actionRow = deleteButton.closest('.flex.justify-end.mt-2');
      expect(actionRow).toBeTruthy();

      // The opponent/score/badge top row (flex items-center gap-2.5) must NOT contain Delete.
      const topRow = within(cards).getByText('Rowcheck FC').closest('.flex.items-center.gap-2\\.5');
      expect(topRow).toBeTruthy();
      expect(topRow!.contains(deleteButton)).toBeFalsy();
    });

    it('the Delete control stopPropagation guard prevents card navigation, while clicking elsewhere on the card still navigates', () => {
      mockNavigate.mockClear();
      const matches: Match[] = [
        makeMatch({ id: 21, matchDate: '2024-06-01', opponent: 'Guarded FC' }),
      ];

      render(
        <MemoryRouter initialEntries={['/matches']}>
          <MatchTable matches={matches} canWrite={true} onDelete={vi.fn()} />
        </MemoryRouter>
      );

      const cards = screen.getByTestId('match-cards');
      const deleteButton = within(cards).getByRole('button', { name: 'Delete match vs Guarded FC' });
      fireEvent.click(deleteButton);
      expect(mockNavigate).not.toHaveBeenCalled();

      // Clicking elsewhere on the same card (the opponent name) still triggers navigation —
      // proving the guard is scoped to Delete, not a broken/no-op card onClick.
      fireEvent.click(within(cards).getByText('Guarded FC'));
      expect(mockNavigate).toHaveBeenCalledWith('/matches/21', { state: { from: '/matches' } });
    });
  });

  describe('D-12 row tint treatment (TBL-02)', () => {
    it('applies the maroon header and the exact retuned rgba tint per W/L/D result; SCHEDULED rows stay untinted', () => {
      const matches: Match[] = [
        makeMatch({ id: 30, matchDate: '2024-01-10', opponent: 'Win FC', result: 'W' }),
        makeMatch({ id: 31, matchDate: '2024-01-09', opponent: 'Loss FC', result: 'L' }),
        makeMatch({ id: 32, matchDate: '2024-01-08', opponent: 'Draw FC', result: 'D' }),
        makeMatch({
          id: 33, matchDate: '2024-01-07', opponent: 'Sched FC', status: 'SCHEDULED',
          result: null, goalsFor: null, goalsAgainst: null,
        }),
      ];

      render(
        <MemoryRouter>
          <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
        </MemoryRouter>
      );

      const table = screen.getByRole('table');
      const headerRow = within(table).getAllByRole('row')[0];
      for (const cls of BRAND_TABLE_HEADER_CLASS.split(' ')) {
        expect(headerRow.classList.contains(cls)).toBeTruthy();
      }

      const rowFor = (text: string) =>
        within(table).getAllByRole('row').find(r => r.textContent?.includes(text))!;

      expect(rowFor('Win FC').classList.contains('bg-[rgba(34,197,94,0.05)]')).toBeTruthy();
      expect(rowFor('Loss FC').classList.contains('bg-[rgba(239,68,68,0.05)]')).toBeTruthy();
      expect(rowFor('Draw FC').classList.contains('bg-[rgba(245,158,11,0.05)]')).toBeTruthy();

      const schedRow = rowFor('Sched FC');
      expect(schedRow.classList.contains('bg-[rgba(34,197,94,0.05)]')).toBeFalsy();
      expect(schedRow.classList.contains('bg-[rgba(239,68,68,0.05)]')).toBeFalsy();
      expect(schedRow.classList.contains('bg-[rgba(245,158,11,0.05)]')).toBeFalsy();
      expect(schedRow.classList.contains('bg-white')).toBeTruthy();
    });

    it('keeps the W/L/D Result badge on its existing solid colors independent of the row tint', () => {
      const matches: Match[] = [
        makeMatch({ id: 34, matchDate: '2024-02-01', opponent: 'Badge W FC', result: 'W' }),
        makeMatch({ id: 35, matchDate: '2024-02-02', opponent: 'Badge L FC', result: 'L' }),
        makeMatch({ id: 36, matchDate: '2024-02-03', opponent: 'Badge D FC', result: 'D' }),
      ];

      render(
        <MemoryRouter>
          <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
        </MemoryRouter>
      );

      const table = screen.getByRole('table');
      const rowFor = (text: string) =>
        within(table).getAllByRole('row').find(r => r.textContent?.includes(text))!;

      const wBadge = within(rowFor('Badge W FC')).getByText('W');
      expect(wBadge.classList.contains('bg-green-100')).toBeTruthy();
      expect(wBadge.classList.contains('text-green-800')).toBeTruthy();
      expect(wBadge.classList.contains('border-green-300')).toBeTruthy();

      const lBadge = within(rowFor('Badge L FC')).getByText('L');
      expect(lBadge.classList.contains('bg-red-100')).toBeTruthy();
      expect(lBadge.classList.contains('text-red-800')).toBeTruthy();
      expect(lBadge.classList.contains('border-red-300')).toBeTruthy();

      const dBadge = within(rowFor('Badge D FC')).getByText('D');
      expect(dBadge.classList.contains('bg-amber-100')).toBeTruthy();
      expect(dBadge.classList.contains('text-amber-800')).toBeTruthy();
      expect(dBadge.classList.contains('border-amber-300')).toBeTruthy();
    });
  });
});

describe('UX-10 origin state', () => {
  it('desktop row click from a tournament detail page (/tournaments/5) calls navigate with that origin', () => {
    mockNavigate.mockClear();
    const matches: Match[] = [
      makeMatch({ id: 40, matchDate: '2024-06-01', opponent: 'Origin FC' }),
    ];

    render(
      <MemoryRouter initialEntries={['/tournaments/5']}>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const table = screen.getByRole('table');
    const row = within(table).getAllByRole('row')[1];
    fireEvent.click(row);
    expect(mockNavigate).toHaveBeenCalledWith('/matches/40', { state: { from: '/tournaments/5' } });
  });

  it('desktop row click from /matches calls navigate with the /matches origin', () => {
    mockNavigate.mockClear();
    const matches: Match[] = [
      makeMatch({ id: 41, matchDate: '2024-06-01', opponent: 'Origin FC 2' }),
    ];

    render(
      <MemoryRouter initialEntries={['/matches']}>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const table = screen.getByRole('table');
    const row = within(table).getAllByRole('row')[1];
    fireEvent.click(row);
    expect(mockNavigate).toHaveBeenCalledWith('/matches/41', { state: { from: '/matches' } });
  });

  it('ordering/last-wins: the same match id clicked from two different origins produces two navigate calls whose from values match their respective MemoryRouter entries', () => {
    mockNavigate.mockClear();
    const matches: Match[] = [
      makeMatch({ id: 42, matchDate: '2024-06-01', opponent: 'Ordering FC' }),
    ];

    const { unmount } = render(
      <MemoryRouter initialEntries={['/tournaments/9']}>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );
    const firstTable = screen.getByRole('table');
    fireEvent.click(within(firstTable).getAllByRole('row')[1]);
    unmount();

    render(
      <MemoryRouter initialEntries={['/matches']}>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );
    const secondTable = screen.getByRole('table');
    fireEvent.click(within(secondTable).getAllByRole('row')[1]);

    expect(mockNavigate).toHaveBeenNthCalledWith(1, '/matches/42', { state: { from: '/tournaments/9' } });
    expect(mockNavigate).toHaveBeenNthCalledWith(2, '/matches/42', { state: { from: '/matches' } });
  });

  it('mobile card click at /matches calls navigate with the /matches origin', () => {
    mockNavigate.mockClear();
    const matches: Match[] = [
      makeMatch({ id: 43, matchDate: '2024-06-01', opponent: 'Card Origin FC' }),
    ];

    render(
      <MemoryRouter initialEntries={['/matches']}>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const cards = screen.getByTestId('match-cards');
    fireEvent.click(within(cards).getByText('Card Origin FC'));
    expect(mockNavigate).toHaveBeenCalledWith('/matches/43', { state: { from: '/matches' } });
  });

  it('mobile card click at /tournaments/5 calls navigate with that origin', () => {
    mockNavigate.mockClear();
    const matches: Match[] = [
      makeMatch({ id: 44, matchDate: '2024-06-01', opponent: 'Card Origin FC 2' }),
    ];

    render(
      <MemoryRouter initialEntries={['/tournaments/5']}>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const cards = screen.getByTestId('match-cards');
    fireEvent.click(within(cards).getByText('Card Origin FC 2'));
    expect(mockNavigate).toHaveBeenCalledWith('/matches/44', { state: { from: '/tournaments/5' } });
  });

  // 94-01 D-11: the origin now carries the query string too, so a season-scoped /matches
  // URL round-trips through Back to the exact same scoped view rather than the bare route.
  it('desktop row click from a query-carrying /matches URL calls navigate with the full path including the query string', () => {
    mockNavigate.mockClear();
    const matches: Match[] = [
      makeMatch({ id: 80, matchDate: '2024-06-01', opponent: 'Query Origin FC' }),
    ];

    render(
      <MemoryRouter initialEntries={['/matches?season=2025']}>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const table = screen.getByRole('table');
    const row = within(table).getAllByRole('row')[1];
    fireEvent.click(row);
    expect(mockNavigate).toHaveBeenCalledWith('/matches/80', { state: { from: '/matches?season=2025' } });
  });

  it('mobile card click from a query-carrying /matches URL calls navigate with the full path including the query string', () => {
    mockNavigate.mockClear();
    const matches: Match[] = [
      makeMatch({ id: 81, matchDate: '2024-06-01', opponent: 'Query Origin FC 2' }),
    ];

    render(
      <MemoryRouter initialEntries={['/matches?season=2025']}>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const cards = screen.getByTestId('match-cards');
    fireEvent.click(within(cards).getByText('Query Origin FC 2'));
    expect(mockNavigate).toHaveBeenCalledWith('/matches/81', { state: { from: '/matches?season=2025' } });
  });
});

describe('UX-09 mobile card metadata overflow (D-01/D-02)', () => {
  it('the metadata div carries both truncate and min-w-0 with a 75+ character tournament name', () => {
    const longName = 'A'.repeat(80) + ' Very Long Tournament Name For Overflow Testing Purposes';
    const matches: Match[] = [
      makeMatch({ id: 50, matchDate: '2024-06-01', opponent: 'Long Name FC', tournamentName: longName }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const cards = screen.getByTestId('match-cards');
    const nameSpan = within(cards).getByText(longName);
    const metadataDiv = nameSpan.closest('div.mt-1\\.5');
    expect(metadataDiv).toBeTruthy();
    expect(metadataDiv!.classList.contains('truncate')).toBeTruthy();
    expect(metadataDiv!.classList.contains('min-w-0')).toBeTruthy();
  });

  it('the full long tournament name is still present in textContent — truncation is presentational only', () => {
    const longName = 'B'.repeat(90);
    const matches: Match[] = [
      makeMatch({ id: 51, matchDate: '2024-06-01', opponent: 'Preserved FC', tournamentName: longName }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const cards = screen.getByTestId('match-cards');
    expect(cards.textContent).toContain(longName);
  });

  it('a tournament name with emoji and combining marks renders in full, byte-for-byte, in textContent', () => {
    const fancyName = 'Coupe dé Football ⚽🏆 Championnat';
    const matches: Match[] = [
      makeMatch({ id: 52, matchDate: '2024-06-01', opponent: 'Emoji FC', tournamentName: fancyName }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const cards = screen.getByTestId('match-cards');
    expect(cards.textContent).toContain(fancyName);
  });

  it('with matchDate null, homeAway null and a long tournament name, the — placeholders and both classes still render', () => {
    const longName = 'C'.repeat(75);
    const matches: Match[] = [
      makeMatch({
        id: 53, matchDate: null, opponent: 'Null FC', tournamentName: longName,
        homeAway: null, status: 'SCHEDULED', result: null, goalsFor: null, goalsAgainst: null,
      }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const cards = screen.getByTestId('match-cards');
    const nameSpan = within(cards).getByText(longName);
    const metadataDiv = nameSpan.closest('div.mt-1\\.5');
    expect(metadataDiv).toBeTruthy();
    expect(metadataDiv!.classList.contains('truncate')).toBeTruthy();
    expect(metadataDiv!.classList.contains('min-w-0')).toBeTruthy();
    // formatMatchDate(null) -> '—'; homeAway null -> '—'
    const dashCount = (metadataDiv!.textContent!.match(/—/g) ?? []).length;
    expect(dashCount).toBe(2);
  });

  it('with hideTournamentColumn set, the tournament name does not appear on the card at all', () => {
    const longName = 'D'.repeat(75);
    const matches: Match[] = [
      makeMatch({ id: 54, matchDate: '2024-06-01', opponent: 'Hidden FC', tournamentName: longName }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} hideTournamentColumn />
      </MemoryRouter>
    );

    const cards = screen.getByTestId('match-cards');
    expect(within(cards).queryByText(longName)).toBeNull();
  });
});

describe('D-15/D-16 inert row (disableNavigation, VIEW-09)', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('renders zero anchors pointing at a match-detail path', () => {
    const matches: Match[] = [
      makeMatch({ id: 60, matchDate: '2024-06-01', opponent: 'Inert FC' }),
    ];

    const { container } = render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} disableNavigation />
      </MemoryRouter>
    );

    expect(container.querySelectorAll('a[href*="/matches/"]')).toHaveLength(0);
  });

  it('a desktop row click leaves the navigate spy uncalled', () => {
    const matches: Match[] = [
      makeMatch({ id: 61, matchDate: '2024-06-01', opponent: 'Inert Desktop FC' }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} disableNavigation />
      </MemoryRouter>
    );

    const table = screen.getByRole('table');
    fireEvent.click(within(table).getAllByRole('row')[1]);
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('a mobile card click leaves the navigate spy uncalled', () => {
    const matches: Match[] = [
      makeMatch({ id: 62, matchDate: '2024-06-01', opponent: 'Inert Mobile FC' }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} disableNavigation />
      </MemoryRouter>
    );

    const cards = screen.getByTestId('match-cards');
    fireEvent.click(within(cards).getByText('Inert Mobile FC'));
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('drops the pointer cursor from the mobile card and the hover background from the desktop row', () => {
    const matches: Match[] = [
      makeMatch({ id: 63, matchDate: '2024-06-01', opponent: 'Inert Tint FC', result: 'W' }),
    ];

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} disableNavigation />
      </MemoryRouter>
    );

    const cards = screen.getByTestId('match-cards');
    const card = within(cards).getByText('Inert Tint FC').closest('div.rounded-md.border.p-3')!;
    expect(card.classList.contains('cursor-pointer')).toBe(false);

    const table = screen.getByRole('table');
    const row = within(table).getAllByRole('row').find(r => r.textContent?.includes('Inert Tint FC'))!;
    expect(row.classList.contains('hover:bg-[rgba(34,197,94,0.1)]')).toBe(false);
    // Base tint (information, not affordance) survives.
    expect(row.classList.contains('bg-[rgba(34,197,94,0.05)]')).toBe(true);
  });

  it('without the prop, a desktop row click still calls the navigate spy with the match-detail path (regression guard)', () => {
    const matches: Match[] = [
      makeMatch({ id: 64, matchDate: '2024-06-01', opponent: 'Still Live FC' }),
    ];

    render(
      <MemoryRouter initialEntries={['/matches']}>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    const table = screen.getByRole('table');
    fireEvent.click(within(table).getAllByRole('row')[1]);
    expect(mockNavigate).toHaveBeenCalledWith('/matches/64', { state: { from: '/matches' } });
  });

  it('an empty match array still renders zero match-detail anchors and the mobile empty box', () => {
    const { container } = render(
      <MemoryRouter>
        <MatchTable matches={[]} canWrite={false} onDelete={vi.fn()} disableNavigation />
      </MemoryRouter>
    );

    expect(container.querySelectorAll('a[href*="/matches/"]')).toHaveLength(0);
    const cards = screen.getByTestId('match-cards');
    expect(within(cards).getByText('No matches yet. Create one to get started.')).toBeTruthy();
  });

  it('row order is identical with and without the prop for the same fixture set', () => {
    const matches: Match[] = [
      makeMatch({ id: 70, matchDate: '2024-01-01', opponent: 'Older FC' }),
      makeMatch({ id: 71, matchDate: '2024-12-31', opponent: 'Newer FC' }),
    ];

    const { unmount } = render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} disableNavigation />
      </MemoryRouter>
    );
    const inertOrder = within(screen.getByRole('table')).getAllByRole('row').slice(1).map(r => r.textContent);
    unmount();

    render(
      <MemoryRouter>
        <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
      </MemoryRouter>
    );
    const liveOrder = within(screen.getByRole('table')).getAllByRole('row').slice(1).map(r => r.textContent);

    expect(inertOrder[0]).toContain('Newer FC');
    expect(liveOrder[0]).toContain('Newer FC');
    expect(inertOrder[1]).toContain('Older FC');
    expect(liveOrder[1]).toContain('Older FC');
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
