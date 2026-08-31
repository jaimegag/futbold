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

  it('the table sits in a rounded-md/border/overflow-hidden shell inside an overflow-x-auto parent', () => {
    render(<ImportHistoryTable entries={[makeEntry()]} />);
    const shell = screen.getByRole('table').parentElement!;
    expect(shell.classList.contains('rounded-md')).toBeTruthy();
    expect(shell.classList.contains('border')).toBeTruthy();
    expect(shell.classList.contains('overflow-hidden')).toBeTruthy();
    expect(shell.parentElement!.classList.contains('overflow-x-auto')).toBeTruthy();
  });

  it('preserves the empty state and the truncated, title-bearing filename cell (D-03a)', () => {
    const { unmount } = render(<ImportHistoryTable entries={[]} />);
    expect(screen.getByText('No imports yet')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
    unmount();

    const long = 'a-genuinely-long-original-subtime-export-filename-that-truncates.csv';
    render(<ImportHistoryTable entries={[makeEntry({ filename: long })]} />);
    const cell = within(screen.getByRole('table')).getByTitle(long);
    expect(cell.classList.contains('max-w-[200px]')).toBeTruthy();
    expect(cell.classList.contains('truncate')).toBeTruthy();
    expect(cell.textContent).toBe(long);
  });
});
