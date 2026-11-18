import { render, screen, within } from '@testing-library/react';
import { ImportHistoryTable } from './ImportHistoryTable';
import { BRAND_TABLE_HEADER_CLASS, BRAND_TABLE_ROW_CLASS } from '@/components/ui/brand-table';
import type { ImportLogEntry } from '@/types/import';

const BASE: ImportLogEntry = {
  id: 1,
  importedAt: '2026-08-01T12:00:00Z',
  filename: 'match-2026-08-01.csv',
  rowCount: 18,
  matchLabel: 'vs Riverside FC',
};
const makeEntry = (o: Partial<ImportLogEntry> = {}): ImportLogEntry => ({ ...BASE, ...o });
// 70-character synthetic export name (G-138-4).
const LONG = 'subtime-export-matchday-07-second-half-corrected-final-version-two.csv';

describe('ImportHistoryTable (UX-13, D-03/D-03a)', () => {
  // Two cases merged, no assertion dropped — NR-87-01 / calibration rule 3.
  it('header and data rows carry every class in the imported brand constants', () => {
    render(<ImportHistoryTable entries={[makeEntry({ id: 1 }), makeEntry({ id: 2 })]} />);
    const rows = within(screen.getByRole('table')).getAllByRole('row');
    for (const cls of BRAND_TABLE_HEADER_CLASS.split(' ')) {
      expect(rows[0].classList.contains(cls)).toBeTruthy();
    }
    expect(rows.length).toBe(3);
    for (const row of rows.slice(1)) {
      for (const cls of BRAND_TABLE_ROW_CLASS.split(' ')) {
        expect(row.classList.contains(cls)).toBeTruthy();
      }
    }
  });

  it('G-138-4: the overflow-hidden shell, not the <table>, carries min-w-[560px] inside the overflow-x-auto parent, and a long file name wraps in full', () => {
    render(<ImportHistoryTable entries={[makeEntry({ filename: LONG })]} />);
    const table = screen.getByRole('table');
    const shell = table.parentElement!;
    expect(shell.classList.contains('rounded-md')).toBeTruthy();
    expect(shell.classList.contains('border')).toBeTruthy();
    expect(shell.classList.contains('overflow-hidden')).toBeTruthy();
    expect(shell.classList.contains('min-w-[560px]')).toBeTruthy();
    // The <table> itself must NOT carry the min-width (the shell would clip it there).
    expect(table.classList.contains('min-w-[560px]')).toBeFalsy();
    expect(shell.parentElement!.classList.contains('overflow-x-auto')).toBeTruthy();

    const name = within(table).getByText(LONG);
    expect(name.textContent).toBe(LONG);
    expect(name.classList.contains('wrap-anywhere')).toBeTruthy();
    // A title tooltip cannot open on a touch screen, so the full name must render;
    // assert the negative: no truncate on the name element or any ancestor (CLAUDE.md UI Components).
    expect(name.closest('.truncate')).toBeNull();
    // 138 review IN-01: the Match cell wraps anywhere too, or a long unbroken opponent name would
    // widen the table past the shell and overflow-hidden would clip the Rows column again.
    expect(within(table).getByText('vs Riverside FC').classList.contains('wrap-anywhere')).toBeTruthy();
  });

  it('preserves the empty state (D-03a)', () => {
    render(<ImportHistoryTable entries={[]} />);
    expect(screen.getByText('No imports yet')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });
});
