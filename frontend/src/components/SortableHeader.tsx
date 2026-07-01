import { flexRender, type Header } from '@tanstack/react-table';
import { TableHead } from '@/components/ui/table';

export function SortableHeader<TData, TValue>({ header }: { header: Header<TData, TValue> }) {
  const canSort = header.column.getCanSort();
  const testId = `header-${header.column.id}`;

  if (!canSort) {
    return (
      <TableHead data-testid={testId}>
        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
      </TableHead>
    );
  }

  const isSorted = header.column.getIsSorted();
  const ariaSort = isSorted === 'asc'
    ? 'ascending'
    : isSorted === 'desc'
    ? 'descending'
    : 'none';

  return (
    <TableHead
      data-testid={testId}
      aria-sort={ariaSort}
      className="hover:text-foreground"
    >
      {header.isPlaceholder ? null : (
        <button
          type="button"
          onClick={header.column.getToggleSortingHandler()}
          className="inline-flex items-center cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:border-ring rounded-sm"
        >
          {flexRender(header.column.columnDef.header, header.getContext())}
          {isSorted === 'asc' ? ' ↑' : isSorted === 'desc' ? ' ↓' : ''}
        </button>
      )}
    </TableHead>
  );
}
