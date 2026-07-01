import { render, fireEvent } from '@testing-library/react';
import { useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import { SortableHeader } from './SortableHeader';
import { Table, TableHeader, TableRow } from '@/components/ui/table';

type Row = { name: string };
const columnHelper = createColumnHelper<Row>();

const columns = [
  columnHelper.accessor('name', {
    id: 'name',
    header: 'Name',
  }),
  columnHelper.display({
    id: 'actions',
    header: 'Actions',
  }),
];

const data: Row[] = [{ name: 'Alice' }];

function TestHarness() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map(headerGroup => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map(header => (
              <SortableHeader key={header.id} header={header} />
            ))}
          </TableRow>
        ))}
      </TableHeader>
    </Table>
  );
}

describe('SortableHeader', () => {
  it('sortable column header contains a button', () => {
    const { getAllByRole } = render(<TestHarness />);
    const headers = getAllByRole('columnheader');
    const nameHeader = headers.find(h => h.textContent?.includes('Name'));
    expect(nameHeader?.querySelector('button')).toBeTruthy();
  });

  it('has aria-sort="none" on sortable column when not currently sorted', () => {
    const { getAllByRole } = render(<TestHarness />);
    const headers = getAllByRole('columnheader');
    const nameHeader = headers.find(h => h.textContent?.includes('Name'));
    expect(nameHeader?.getAttribute('aria-sort')).toBe('none');
  });

  it('updates aria-sort to "ascending" after clicking the sort button', () => {
    const { getAllByRole } = render(<TestHarness />);
    const headers = getAllByRole('columnheader');
    const nameHeader = headers.find(h => h.textContent?.includes('Name'));
    const button = nameHeader?.querySelector('button');
    fireEvent.click(button!);
    const headersAfter = getAllByRole('columnheader');
    const nameHeaderAfter = headersAfter.find(h => h.textContent?.match(/Name/));
    expect(nameHeaderAfter?.getAttribute('aria-sort')).toBe('ascending');
  });

  it('cycles aria-sort and indicator through ascending → descending → none on repeated clicks', () => {
    const { getAllByRole } = render(<TestHarness />);
    const nameHeader = () => getAllByRole('columnheader').find(h => h.textContent?.includes('Name'));

    fireEvent.click(nameHeader()!.querySelector('button')!);
    expect(nameHeader()?.getAttribute('aria-sort')).toBe('ascending');
    expect(nameHeader()?.textContent).toContain('↑');

    fireEvent.click(nameHeader()!.querySelector('button')!);
    expect(nameHeader()?.getAttribute('aria-sort')).toBe('descending');
    expect(nameHeader()?.textContent).toContain('↓');

    fireEvent.click(nameHeader()!.querySelector('button')!);
    expect(nameHeader()?.getAttribute('aria-sort')).toBe('none');
    expect(nameHeader()?.textContent).not.toContain('↑');
    expect(nameHeader()?.textContent).not.toContain('↓');
  });

  it('non-sortable column has no button and no aria-sort', () => {
    const { getAllByRole } = render(<TestHarness />);
    const headers = getAllByRole('columnheader');
    const actionsHeader = headers.find(h => h.textContent?.includes('Actions'));
    expect(actionsHeader?.querySelector('button')).toBeNull();
    expect(actionsHeader?.getAttribute('aria-sort')).toBeNull();
  });
});
