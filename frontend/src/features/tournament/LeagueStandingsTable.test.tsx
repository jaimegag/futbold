import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';
import { LeagueStandingsTable } from './LeagueStandingsTable';
import { BRAND_TABLE_HEADER_CLASS } from '@/components/ui/brand-table';
import type { StandingsRow } from '@/types/tournament';

// --- API mock ----------------------------------------------------------------
vi.mock('@/api/tournaments', () => ({
  tournamentsApi: {
    getStandings: vi.fn(),
    addStanding: vi.fn(),
    updateStanding: vi.fn(),
    deleteStanding: vi.fn(),
  },
}));

import { tournamentsApi } from '@/api/tournaments';

const mockGetStandings = tournamentsApi.getStandings as ReturnType<typeof vi.fn>;
const mockUpdateStanding = tournamentsApi.updateStanding as ReturnType<typeof vi.fn>;
const mockDeleteStanding = tournamentsApi.deleteStanding as ReturnType<typeof vi.fn>;

function ourTeamRow(overrides: Partial<StandingsRow> = {}): StandingsRow {
  return {
    standingId: null,
    teamName: 'Our Team Placeholder',
    played: 8, won: 6, drawn: 1, lost: 1,
    goalsFor: 18, goalsAgainst: 6, goalDifference: 12, points: 19,
    isOurTeam: true,
    ...overrides,
  };
}

function opponentRow(overrides: Partial<StandingsRow> = {}): StandingsRow {
  return {
    standingId: 42,
    teamName: 'Riverside FC',
    played: 8, won: 4, drawn: 2, lost: 2,
    goalsFor: 14, goalsAgainst: 9, goalDifference: 5, points: 14,
    isOurTeam: false,
    ...overrides,
  };
}

function renderTable(tournamentId = 1, canWrite = true) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <LeagueStandingsTable tournamentId={tournamentId} canWrite={canWrite} />
    </QueryClientProvider>,
  );
}

describe('LeagueStandingsTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('horizontal-scroll shell (regression guard for commit 2b71045)', () => {
    it('applies min-w-[620px] to the radius-clipped shell div, not the <table>, inside an overflow-x-auto parent', async () => {
      mockGetStandings.mockResolvedValue({ rows: [ourTeamRow(), opponentRow()] });
      renderTable();

      const table = await screen.findByRole('table');
      const shell = table.parentElement;
      expect(shell).toBeTruthy();
      // The shell (not the table) carries both the min-width and the radius-clip class.
      expect(shell!.classList.contains('min-w-[620px]')).toBeTruthy();
      expect(shell!.classList.contains('overflow-hidden')).toBeTruthy();
      // The <table> itself must NOT carry the min-width (it would get clipped there).
      expect(table.classList.contains('min-w-[620px]')).toBeFalsy();

      // The scroll parent (one level up from the shell) is the overflow-x-auto container.
      const scrollParent = shell!.parentElement;
      expect(scrollParent!.classList.contains('overflow-x-auto')).toBeTruthy();
    });
  });

  describe('D-12 our-team row: Tinted + Bold, no rejected marker/badge variants', () => {
    it('renders the isOurTeam row with BOTH bg-muted/50 and font-bold, and no left-border marker or "Our Team" badge', async () => {
      mockGetStandings.mockResolvedValue({
        rows: [ourTeamRow({ teamName: 'Riverbend FC' }), opponentRow()],
      });
      renderTable();

      const table = await screen.findByRole('table');
      const rows = within(table).getAllByRole('row');
      // Header is rows[0]; find the body row that contains the our-team placeholder team name
      // text. LeagueStandingsTable renders VITE_TEAM_NAME (or 'My Team' fallback) for the
      // isOurTeam row rather than row.teamName, so match on the OTHER row's absence instead:
      // the our-team row is whichever body row does NOT contain "Riverside FC".
      const bodyRows = rows.slice(1);
      const ourRow = bodyRows.find(r => !r.textContent?.includes('Riverside FC'));
      expect(ourRow).toBeTruthy();

      expect(ourRow!.classList.contains('bg-muted/50')).toBeTruthy();
      expect(ourRow!.classList.contains('font-bold')).toBeTruthy();

      // Rejected variants must not be present anywhere in the table.
      expect(within(table).queryByText(/our team/i)).toBeNull();
      expect(table.querySelector('.border-l')).toBeNull();
    });
  });

  describe('header treatment', () => {
    it('the header row uses BRAND_TABLE_HEADER_CLASS (maroon)', async () => {
      mockGetStandings.mockResolvedValue({ rows: [opponentRow()] });
      renderTable();

      const table = await screen.findByRole('table');
      const headerRow = within(table).getAllByRole('row')[0];
      for (const cls of BRAND_TABLE_HEADER_CLASS.split(' ')) {
        expect(headerRow.classList.contains(cls)).toBeTruthy();
      }
    });
  });

  describe('inline-edit state machine', () => {
    it('entering edit mode shows Save/Cancel and an editable team-name input, and Cancel reverts without saving', async () => {
      mockGetStandings.mockResolvedValue({ rows: [opponentRow({ teamName: 'Riverside FC' })] });
      renderTable();

      const table = await screen.findByRole('table');
      expect(within(table).getByRole('button', { name: 'Edit' })).toBeTruthy();

      fireEvent.click(within(table).getByRole('button', { name: 'Edit' }));

      // Now in edit mode: Save/Cancel appear, Edit/Del disappear, team-name is an <input>.
      expect(within(table).getByRole('button', { name: 'Save' })).toBeTruthy();
      expect(within(table).getByRole('button', { name: 'Cancel' })).toBeTruthy();
      expect(within(table).queryByRole('button', { name: 'Edit' })).toBeNull();
      expect(within(table).queryByRole('button', { name: 'Del' })).toBeNull();
      const nameInput = within(table).getByDisplayValue('Riverside FC') as HTMLInputElement;
      expect(nameInput.tagName).toBe('INPUT');

      fireEvent.click(within(table).getByRole('button', { name: 'Cancel' }));

      // Back to read-only: Edit/Del reappear, no mutation was invoked.
      expect(within(table).getByRole('button', { name: 'Edit' })).toBeTruthy();
      expect(within(table).getByRole('button', { name: 'Del' })).toBeTruthy();
      expect(mockUpdateStanding).not.toHaveBeenCalled();
    });

    it('editing the team name and clicking Save calls updateStanding with the edited value', async () => {
      mockUpdateStanding.mockResolvedValue(opponentRow({ teamName: 'Riverside United' }));
      mockGetStandings.mockResolvedValue({ rows: [opponentRow({ standingId: 42, teamName: 'Riverside FC' })] });
      renderTable(7);

      const table = await screen.findByRole('table');
      fireEvent.click(within(table).getByRole('button', { name: 'Edit' }));

      const nameInput = within(table).getByDisplayValue('Riverside FC') as HTMLInputElement;
      fireEvent.change(nameInput, { target: { value: 'Riverside United' } });

      fireEvent.click(within(table).getByRole('button', { name: 'Save' }));

      await waitFor(() => expect(mockUpdateStanding).toHaveBeenCalledTimes(1));
      expect(mockUpdateStanding).toHaveBeenCalledWith(
        7,
        42,
        expect.objectContaining({ teamName: 'Riverside United' }),
      );
    });
  });

  describe('VIEW-06 authz gating', () => {
    it('canWrite=false: no Edit or Del button renders anywhere in the table', async () => {
      mockGetStandings.mockResolvedValue({ rows: [ourTeamRow(), opponentRow()] });
      renderTable(1, false);

      const table = await screen.findByRole('table');
      expect(within(table).queryAllByRole('button', { name: 'Edit' })).toHaveLength(0);
      expect(within(table).queryAllByRole('button', { name: 'Del' })).toHaveLength(0);
    });

    it('canWrite=true: the opponent row renders Edit and Del, the isOurTeam row renders neither', async () => {
      mockGetStandings.mockResolvedValue({ rows: [ourTeamRow(), opponentRow()] });
      renderTable(1, true);

      const table = await screen.findByRole('table');
      expect(within(table).getAllByRole('button', { name: 'Edit' })).toHaveLength(1);
      expect(within(table).getAllByRole('button', { name: 'Del' })).toHaveLength(1);
    });

    it('canWrite=false: read access is untouched — table, header, both rows, and figures remain visible', async () => {
      mockGetStandings.mockResolvedValue({ rows: [ourTeamRow(), opponentRow({ teamName: 'Riverside FC' })] });
      renderTable(1, false);

      const table = await screen.findByRole('table');
      expect(table).toBeTruthy();
      const rows = within(table).getAllByRole('row');
      expect(rows.length).toBe(3); // header + 2 body rows
      expect(within(table).getByText('Riverside FC')).toBeTruthy();
      expect(within(table).getAllByText('14').length).toBeGreaterThan(0); // opponentRow goalsFor/points
    });

    it('row order and rank numbering are identical between canWrite=false and canWrite=true', async () => {
      mockGetStandings.mockResolvedValue({ rows: [ourTeamRow(), opponentRow({ teamName: 'Riverside FC' })] });
      const { unmount } = renderTable(1, false);
      const tableFalse = await screen.findByRole('table');
      const namesFalse = within(tableFalse).getAllByRole('row').slice(1).map(r => r.textContent);
      unmount();

      vi.clearAllMocks();
      mockGetStandings.mockResolvedValue({ rows: [ourTeamRow(), opponentRow({ teamName: 'Riverside FC' })] });
      renderTable(1, true);
      const tableTrue = await screen.findByRole('table');
      const namesTrue = within(tableTrue).getAllByRole('row').slice(1).map(r => r.textContent?.replace(/Edit|Del|Save|Cancel/g, ''));

      const namesFalseStripped = namesFalse.map(t => t?.replace(/Edit|Del|Save|Cancel/g, ''));
      expect(namesTrue).toEqual(namesFalseStripped);
    });

    it('canWrite=false: no + Add team button renders and "Add opponent team" is absent', async () => {
      mockGetStandings.mockResolvedValue({ rows: [opponentRow()] });
      renderTable(1, false);

      await screen.findByRole('table');
      expect(screen.queryByRole('button', { name: '+ Add team' })).toBeNull();
      expect(screen.queryByText('Add opponent team')).toBeNull();
    });

    it('canWrite=true: the + Add team button renders and clicking it reveals the form', async () => {
      mockGetStandings.mockResolvedValue({ rows: [opponentRow()] });
      renderTable(1, true);

      await screen.findByRole('table');
      const addButton = screen.getByRole('button', { name: '+ Add team' });
      expect(addButton).toBeTruthy();

      fireEvent.click(addButton);

      expect(screen.getByText('Team Name')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Add team' })).toBeTruthy();
    });

    it('canWrite=true mid-edit: clicking Edit renders Save/Cancel and hides Edit/Del', async () => {
      mockGetStandings.mockResolvedValue({ rows: [opponentRow({ teamName: 'Riverside FC' })] });
      renderTable(1, true);

      const table = await screen.findByRole('table');
      fireEvent.click(within(table).getByRole('button', { name: 'Edit' }));

      expect(within(table).getByRole('button', { name: 'Save' })).toBeTruthy();
      expect(within(table).getByRole('button', { name: 'Cancel' })).toBeTruthy();
      expect(within(table).queryByRole('button', { name: 'Edit' })).toBeNull();
      expect(within(table).queryByRole('button', { name: 'Del' })).toBeNull();
    });

    it('canWrite=false mid-edit: no Edit button exists, so edit mode cannot be entered and Save/Cancel never render', async () => {
      mockGetStandings.mockResolvedValue({ rows: [opponentRow({ teamName: 'Riverside FC' })] });
      renderTable(1, false);

      const table = await screen.findByRole('table');
      expect(within(table).queryByRole('button', { name: 'Edit' })).toBeNull();
      expect(within(table).queryByRole('button', { name: 'Save' })).toBeNull();
      expect(within(table).queryByRole('button', { name: 'Cancel' })).toBeNull();
    });

    it('empty standings: a viewer sees "No standings data yet." and no + Add team; a manager sees the message plus + Add team', async () => {
      mockGetStandings.mockResolvedValue({ rows: [] });
      const { unmount } = renderTable(1, false);

      expect(await screen.findByText('No standings data yet.')).toBeTruthy();
      expect(screen.queryByRole('button', { name: '+ Add team' })).toBeNull();
      unmount();

      vi.clearAllMocks();
      mockGetStandings.mockResolvedValue({ rows: [] });
      renderTable(1, true);

      expect(await screen.findByText('No standings data yet.')).toBeTruthy();
      expect(screen.getByRole('button', { name: '+ Add team' })).toBeTruthy();
    });

    it('fail-safe role: canWrite=false (what useCanWrite() returns for an absent/unrecognised role) produces zero write controls, identical to an explicit viewer', async () => {
      mockGetStandings.mockResolvedValue({ rows: [ourTeamRow(), opponentRow()] });
      renderTable(1, false);

      const table = await screen.findByRole('table');
      expect(within(table).queryAllByRole('button', { name: 'Edit' })).toHaveLength(0);
      expect(within(table).queryAllByRole('button', { name: 'Del' })).toHaveLength(0);
      expect(screen.queryByRole('button', { name: '+ Add team' })).toBeNull();
    });
  });

  describe('remove-team confirm() guard', () => {
    it('does NOT call deleteStanding when window.confirm is declined', async () => {
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
      mockGetStandings.mockResolvedValue({ rows: [opponentRow({ standingId: 99 })] });
      renderTable(3);

      const table = await screen.findByRole('table');
      fireEvent.click(within(table).getByRole('button', { name: 'Del' }));

      expect(confirmSpy).toHaveBeenCalledWith('Remove this team from the standings?');
      expect(mockDeleteStanding).not.toHaveBeenCalled();
      confirmSpy.mockRestore();
    });

    it('calls deleteStanding with the row id when window.confirm is accepted', async () => {
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
      mockDeleteStanding.mockResolvedValue(undefined);
      mockGetStandings.mockResolvedValue({ rows: [opponentRow({ standingId: 99 })] });
      renderTable(3);

      const table = await screen.findByRole('table');
      fireEvent.click(within(table).getByRole('button', { name: 'Del' }));

      await waitFor(() => expect(mockDeleteStanding).toHaveBeenCalledTimes(1));
      expect(mockDeleteStanding).toHaveBeenCalledWith(3, 99);
      confirmSpy.mockRestore();
    });
  });
});
