import { render, screen, fireEvent, within } from '@testing-library/react';
import { useReactTable, getCoreRowModel, createColumnHelper, type Row } from '@tanstack/react-table';
import { vi } from 'vitest';
import { BrandTable, BRAND_TABLE_HEADER_CLASS, BRAND_TABLE_ROW_CLASS } from './brand-table';

interface Item { id: number; name: string; }

const columnHelper = createColumnHelper<Item>();
const columns = [columnHelper.accessor('name', { header: 'Name' })];

interface HarnessProps {
  data: Item[];
  rowClassName?: (row: Row<Item>) => string;
  onRowClick?: (row: Row<Item>) => void;
  emptyMessage?: string;
}

function Harness({ data, rowClassName, onRowClick, emptyMessage = 'Nothing here' }: HarnessProps) {
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });
  return (
    <BrandTable
      table={table}
      columnCount={columns.length}
      emptyMessage={emptyMessage}
      rowClassName={rowClassName}
      onRowClick={onRowClick}
    />
  );
}

describe('BrandTable', () => {
  it('renders the maroon BRAND_TABLE_HEADER_CLASS on the header row', () => {
    render(<Harness data={[{ id: 1, name: 'Alice' }]} />);

    const table = screen.getByRole('table');
    const headerRow = within(table).getAllByRole('row')[0];
    for (const cls of BRAND_TABLE_HEADER_CLASS.split(' ')) {
      expect(headerRow.classList.contains(cls)).toBeTruthy();
    }
  });

  it('renders emptyMessage spanning columnCount when there are no rows', () => {
    render(<Harness data={[]} emptyMessage="No items found" />);

    expect(screen.getByText('No items found')).toBeTruthy();
    const table = screen.getByRole('table');
    const cell = within(table).getByRole('cell');
    expect(cell.getAttribute('colspan')).toBe(String(columns.length));
  });

  it('defaults to BRAND_TABLE_ROW_CLASS when rowClassName is omitted', () => {
    render(<Harness data={[{ id: 1, name: 'Alice' }]} />);

    const table = screen.getByRole('table');
    const bodyRow = within(table).getAllByRole('row')[1];
    for (const cls of BRAND_TABLE_ROW_CLASS.split(' ')) {
      expect(bodyRow.classList.contains(cls)).toBeTruthy();
    }
  });

  it('renders the caller-supplied rowClassName as-is, never falling back to the BRAND_TABLE_ROW_CLASS default alongside it (T-75-02-03)', () => {
    // T-75-02-03: BrandTable composes rowClassName via a plain space-join, NEVER cn()/twMerge —
    // if that were changed to `cn(BRAND_TABLE_ROW_CLASS, rowClassName(row))` (merge instead of
    // ternary-replace) with the default placed last, twMerge would resolve the same
    // "background-color" utility group in the default's favor and silently drop the caller's
    // semantic tint (e.g. PlayerTable's bg-muted/30 inactive dimming, or MatchTable's W/L/D
    // tint) — this is exactly the caller-intent-dropping regression the comment guards against.
    render(<Harness data={[{ id: 1, name: 'Alice' }]} rowClassName={() => 'bg-muted/30'} />);

    const table = screen.getByRole('table');
    const bodyRow = within(table).getAllByRole('row')[1];
    expect(bodyRow.classList.contains('bg-muted/30')).toBeTruthy();
    // BRAND_TABLE_ROW_CLASS's own 'bg-white' must NOT bleed in alongside the caller's override.
    expect(bodyRow.classList.contains('bg-white')).toBeFalsy();
  });

  it('appends cursor-pointer and wires the row onClick only when onRowClick is provided', () => {
    const onRowClick = vi.fn();
    render(<Harness data={[{ id: 1, name: 'Alice' }]} onRowClick={onRowClick} />);

    const table = screen.getByRole('table');
    const bodyRow = within(table).getAllByRole('row')[1];
    expect(bodyRow.classList.contains('cursor-pointer')).toBeTruthy();

    fireEvent.click(bodyRow);
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it('does not add cursor-pointer or an onClick handler when onRowClick is omitted', () => {
    render(<Harness data={[{ id: 1, name: 'Alice' }]} />);

    const table = screen.getByRole('table');
    const bodyRow = within(table).getAllByRole('row')[1];
    expect(bodyRow.classList.contains('cursor-pointer')).toBeFalsy();
  });
});
