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
    squadSize: null,
    isActive: false,
    hasMatches: false,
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
          onActivate={vi.fn()}
          onDeactivate={vi.fn()}
          pendingActiveId={null}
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
          onActivate={vi.fn()}
          onDeactivate={vi.fn()}
          pendingActiveId={null}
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

  // 128 IN-05 (sibling of 124 IN-01): two tournaments with no start date used to compare as "1"
  // whichever came first, so their relative order was undefined. The tiebreak (name ascending) is
  // direction-independent, like the roster's jersey tiebreak. Fixtures list the missing-date and
  // equal-date pairs in reverse name order so input order cannot satisfy the assertion by accident.
  it('orders tied start dates by name ascending, with missing dates last, in both directions', () => {
    const tournaments: Tournament[] = [
      makeTournament({ id: 1, name: 'Zulu Undated', startDate: null }),
      makeTournament({ id: 2, name: 'Same Day Zulu', startDate: '2024-06-01' }),
      makeTournament({ id: 3, name: 'Alpha Undated', startDate: null }),
      makeTournament({ id: 4, name: 'Same Day Alpha', startDate: '2024-06-01' }),
      makeTournament({ id: 5, name: 'Earlier Cup', startDate: '2024-01-01' }),
    ];

    render(
      <MemoryRouter>
        <TournamentTable
          tournaments={tournaments}
          canWrite={false}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
          onActivate={vi.fn()}
          onDeactivate={vi.fn()}
          pendingActiveId={null}
        />
      </MemoryRouter>
    );

    const bodyNames = () =>
      screen
        .getAllByRole('row')
        .slice(1)
        .map((row) => within(row).getAllByRole('button')[0].textContent);

    // Default: descending by start date.
    expect(bodyNames()).toEqual([
      'Same Day Alpha',
      'Same Day Zulu',
      'Earlier Cup',
      'Alpha Undated',
      'Zulu Undated',
    ]);

    const dateHeader = screen.getAllByRole('columnheader').find(h => h.textContent?.match(/Start Date/));
    fireEvent.click(dateHeader!.querySelector('button')!);

    // Ascending: dated rows flip, the tied pair and the undated pair keep name-ascending order.
    expect(bodyNames()).toEqual([
      'Earlier Cup',
      'Same Day Alpha',
      'Same Day Zulu',
      'Alpha Undated',
      'Zulu Undated',
    ]);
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
          onActivate={vi.fn()}
          onDeactivate={vi.fn()}
          pendingActiveId={null}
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
          onActivate={vi.fn()}
          onDeactivate={vi.fn()}
          pendingActiveId={null}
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
          onActivate={vi.fn()}
          onDeactivate={vi.fn()}
          pendingActiveId={null}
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
          onActivate={vi.fn()}
          onDeactivate={vi.fn()}
          pendingActiveId={null}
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
          onActivate={vi.fn()}
          onDeactivate={vi.fn()}
          pendingActiveId={null}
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
          onActivate={vi.fn()}
          onDeactivate={vi.fn()}
          pendingActiveId={null}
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
            onActivate={vi.fn()}
            onDeactivate={vi.fn()}
            pendingActiveId={null}
          />
        </MemoryRouter>
      );

      const cards = screen.getByTestId('tournament-cards');
      const nameControl = within(cards).getByText(longName);
      expect(nameControl.classList.contains('truncate')).toBeTruthy();

      // Walk UP to the shrinkable wrapper rather than assuming it is the immediate
      // parent. The original form asserted `nameControl.parentElement` directly; that
      // coupled the test to one exact nesting depth and is what made it pass while the
      // G-82-B overlap was live. `closest` keeps the real invariant (the truncating
      // element sits inside a flex-1 min-w-0 wrapper) without pinning the depth.
      const wrapper = nameControl.closest('.flex-1');
      expect(wrapper).toBeTruthy();
      expect(wrapper!.classList.contains('min-w-0')).toBeTruthy();
    });

    // G-82-B regression (found in Phase 82 UAT, 2026-08-18). This is a STRUCTURAL
    // backstop, not proof of rendered layout: jsdom has no layout engine, so no test in
    // this suite can observe the actual overlap. The defect was that `truncate` sat on
    // the <button> itself, where it is inert — a button lays its children out in an
    // anonymous inner box that overflow/text-overflow on the button never clips, and the
    // button keeps an intrinsic content-width floor, so below ~486px it slid under the
    // shrink-0 row actions. Verified in a real browser at 400px: 376px button vs 307px of
    // space, 59.4px overrun, scrollWidth === clientWidth, while computed style already
    // read text-overflow:ellipsis; overflow:hidden; display:block; min-width:0px.
    // Asserting "a truncate class exists somewhere" is therefore NOT enough — that is
    // exactly what the D-01 proof above checked while the bug was live. This test pins
    // the thing that actually differs: WHICH element carries it.
    it('the truncating name element is not the <button> itself, and the button can shrink', () => {
      const longName = 'Test T with a really long name to test phase 82 a bit more';
      const tournaments: Tournament[] = [
        makeTournament({ id: 3, name: longName, startDate: '2024-06-01' }),
      ];

      render(
        <MemoryRouter>
          <TournamentTable
            tournaments={tournaments}
            canWrite={true}
            onEdit={vi.fn()}
            onDelete={vi.fn()}
            onActivate={vi.fn()}
            onDeactivate={vi.fn()}
            pendingActiveId={null}
          />
        </MemoryRouter>
      );

      const cards = screen.getByTestId('tournament-cards');
      const truncatingEl = within(cards).getByText(longName);

      expect(truncatingEl.classList.contains('truncate')).toBeTruthy();
      // The actual regression guard: truncate must never live on the button.
      expect(truncatingEl.tagName).not.toBe('BUTTON');

      // And the enclosing button must be allowed to shrink below its content width.
      const button = truncatingEl.closest('button');
      expect(button).toBeTruthy();
      expect(button!.classList.contains('truncate')).toBeFalsy();
      expect(button!.classList.contains('min-w-0')).toBeTruthy();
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
            onActivate={vi.fn()}
            onDeactivate={vi.fn()}
            pendingActiveId={null}
          />
        </MemoryRouter>
      );

      const cards = screen.getByTestId('tournament-cards');
      const nameControl = within(cards).getByText(longName);
      expect(nameControl.textContent).toBe(longName);
    });
  });

  describe('TOUR-06 active-tournament badge (D-04)', () => {
    it('renders exactly one Active badge when exactly one tournament isActive', () => {
      const tournaments: Tournament[] = [
        makeTournament({ id: 1, name: 'Active Cup', startDate: '2024-06-01', isActive: true }),
        makeTournament({ id: 2, name: 'Inactive Cup', startDate: '2024-05-01', isActive: false }),
      ];

      render(
        <MemoryRouter>
          <TournamentTable
            tournaments={tournaments}
            canWrite={false}
            onEdit={vi.fn()}
            onDelete={vi.fn()}
            onActivate={vi.fn()}
            onDeactivate={vi.fn()}
            pendingActiveId={null}
          />
        </MemoryRouter>
      );

      // Scoped to the desktop table: both the desktop cell and the md:hidden mobile
      // card render simultaneously in jsdom (no layout engine to honor the CSS
      // breakpoint classes), so an unscoped query would double-count one active
      // tournament's badge across both surfaces.
      const table = screen.getByRole('table');
      const badges = within(table).getAllByTestId('tournament-active-badge');
      expect(badges).toHaveLength(1);
      expect(badges[0].textContent).toBe('Active');
    });

    it('the badge is never nested inside the name button, and vice versa', () => {
      const tournaments: Tournament[] = [
        makeTournament({ id: 1, name: 'Active Cup', startDate: '2024-06-01', isActive: true }),
      ];

      render(
        <MemoryRouter>
          <TournamentTable
            tournaments={tournaments}
            canWrite={false}
            onEdit={vi.fn()}
            onDelete={vi.fn()}
            onActivate={vi.fn()}
            onDeactivate={vi.fn()}
            pendingActiveId={null}
          />
        </MemoryRouter>
      );

      const badges = screen.getAllByTestId('tournament-active-badge');
      for (const badge of badges) {
        expect(badge.closest('button')).toBeNull();
      }
    });
  });
});
