import { render, screen, within } from '@testing-library/react';
import { ImportHistoryTable } from './ImportHistoryTable';
import { BRAND_TABLE_HEADER_CLASS, BRAND_TABLE_ROW_CLASS } from '@/components/ui/brand-table';
import type { ImportLogEntry } from '@/types/import';

function makeEntry(overrides: Partial<ImportLogEntry> = {}): ImportLogEntry {
  return {
    id: 1,
    importedAt: '2026-08-01T12:00:00Z',
    filename: 'match-2026-08-01.csv',
    rowCount: 18,
    matchLabel: 'vs Riverside FC',
    ...overrides,
  };
}

describe('ImportHistoryTable (UX-13, D-03/D-03a)', () => {
  it('the header row carries every class in BRAND_TABLE_HEADER_CLASS', () => {
    render(<ImportHistoryTable entries={[makeEntry()]} />);

    const table = screen.getByRole('table');
    const headerRow = within(table).getAllByRole('row')[0];
    for (const cls of BRAND_TABLE_HEADER_CLASS.split(' ')) {
      expect(headerRow.classList.contains(cls)).toBeTruthy();
    }
  });

  it('every data row carries every class in BRAND_TABLE_ROW_CLASS', () => {
    render(<ImportHistoryTable entries={[makeEntry({ id: 1 }), makeEntry({ id: 2 })]} />);

    const table = screen.getByRole('table');
    const bodyRows = within(table).getAllByRole('row').slice(1);
    expect(bodyRows.length).toBe(2);
    for (const row of bodyRows) {
      for (const cls of BRAND_TABLE_ROW_CLASS.split(' ')) {
        expect(row.classList.contains(cls)).toBeTruthy();
      }
    }
  });

  it('the table sits in a rounded-md/border/overflow-hidden shell inside an overflow-x-auto parent', () => {
    render(<ImportHistoryTable entries={[makeEntry()]} />);

    const table = screen.getByRole('table');
    const shell = table.parentElement;
    expect(shell).toBeTruthy();
    expect(shell!.classList.contains('rounded-md')).toBeTruthy();
    expect(shell!.classList.contains('border')).toBeTruthy();
    expect(shell!.classList.contains('overflow-hidden')).toBeTruthy();

    const scrollParent = shell!.parentElement;
    expect(scrollParent).toBeTruthy();
    expect(scrollParent!.classList.contains('overflow-x-auto')).toBeTruthy();
  });

  it('preserves the empty state and the truncated, title-bearing filename cell (D-03a)', () => {
    const { unmount } = render(<ImportHistoryTable entries={[]} />);
    expect(screen.getByText('No imports yet')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
    unmount();

    const longFilename = 'a-genuinely-long-original-subtime-export-filename-that-truncates.csv';
    render(<ImportHistoryTable entries={[makeEntry({ filename: longFilename })]} />);
    const table = screen.getByRole('table');
    const filenameCell = within(table).getByTitle(longFilename);
    expect(filenameCell.classList.contains('max-w-[200px]')).toBeTruthy();
    expect(filenameCell.classList.contains('truncate')).toBeTruthy();
    expect(filenameCell.textContent).toBe(longFilename);
  });
});
