import { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import type { AggregateStat } from '@/types/stats';

interface AggregateStatsTableProps {
  data: AggregateStat[];
  onRowClick: (playerId: number, playerName: string) => void;
  showMinPerGame?: boolean;
  showPctMinutes?: boolean;
}

const columnHelper = createColumnHelper<AggregateStat>();

function getColumns(showMinPerGame: boolean, showPctMinutes: boolean) {
  return [
    columnHelper.accessor('playerName', {
      header: 'Player',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('appearances', {
      header: 'Games',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('goals', {
      header: 'Goals',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('assists', {
      header: 'Assists',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('minutesPlayed', {
      header: 'Minutes',
      cell: info => info.getValue(),
    }),
    ...(showMinPerGame
      ? [
          columnHelper.accessor('minPerGame', {
            header: 'Min/Game',
            cell: info => info.getValue() != null ? info.getValue()!.toFixed(1) : '—',
          }),
        ]
      : []),
    ...(showPctMinutes
      ? [
          columnHelper.accessor('pctMinutes', {
            header: '% Min',
            cell: info => info.getValue() != null ? `${info.getValue()!.toFixed(1)}%` : '—',
          }),
        ]
      : []),
  ];
}

export function AggregateStatsTable({ data, onRowClick, showMinPerGame, showPctMinutes }: AggregateStatsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'goals', desc: true }]);

  const columns = useMemo(() => getColumns(showMinPerGame ?? false, showPctMinutes ?? false), [showMinPerGame, showPctMinutes]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
    onSortingChange: setSorting,
  });

  if (data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No stats available for this filter.</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          {table.getHeaderGroups().map(headerGroup => (
            <tr key={headerGroup.id} className="border-b text-muted-foreground text-xs">
              {headerGroup.headers.map(header => (
                <th
                  key={header.id}
                  className={`py-2 pr-3 text-left font-medium select-none ${
                    header.column.getCanSort() ? 'cursor-pointer hover:text-foreground' : ''
                  }`}
                  onClick={header.column.getToggleSortingHandler()}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  {header.column.getIsSorted() === 'asc'
                    ? ' ↑'
                    : header.column.getIsSorted() === 'desc'
                    ? ' ↓'
                    : ''}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y">
          {table.getRowModel().rows.map(row => (
            <tr
              key={row.id}
              className="cursor-pointer hover:bg-muted/40 transition-colors"
              onClick={() => onRowClick(row.original.playerId, row.original.playerName)}
            >
              {row.getVisibleCells().map(cell => (
                <td key={cell.id} className="py-2 pr-3 tabular-nums">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
