import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import type { Tournament } from '@/types/tournament';

interface TournamentTableProps {
  tournaments: Tournament[];
  canWrite: boolean;
  onEdit: (tournament: Tournament) => void;
  onDelete: (tournament: Tournament) => void;
}

const columnHelper = createColumnHelper<Tournament>();

export function TournamentTable({ tournaments, canWrite, onEdit, onDelete }: TournamentTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'startDate', desc: true }]);
  const navigate = useNavigate();

  const baseColumns = [
    columnHelper.accessor('name', {
      header: 'Name',
      cell: ({ row }) => (
        <button
          type="button"
          className="text-left font-medium hover:underline cursor-pointer"
          onClick={() => navigate(`/tournaments/${row.original.id}`)}
        >
          {row.original.name}
        </button>
      ),
    }),
    columnHelper.accessor('format', {
      header: 'Format',
      cell: ({ getValue }) => (
        <Badge variant={getValue() === 'LEAGUE' ? 'default' : 'secondary'}>
          {getValue()}
        </Badge>
      ),
    }),
    columnHelper.accessor('season', {
      header: 'Season',
      cell: ({ getValue }) => getValue() ?? '—',
    }),
    columnHelper.accessor('startDate', {
      header: 'Start Date',
      cell: ({ getValue }) => {
        const v = getValue();
        return v ? format(parseISO(v), 'MMM d, yyyy') : '—';
      },
    }),
  ];

  const columns = canWrite
    ? [
        ...baseColumns,
        columnHelper.display({
          id: 'actions',
          header: 'Actions',
          cell: ({ row }) => (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(row.original)}
              >
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onDelete(row.original)}
              >
                Delete
              </Button>
            </div>
          ),
        }),
      ]
    : baseColumns;

  const table = useReactTable({
    data: tournaments,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map(headerGroup => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map(header => (
                <TableHead
                  key={header.id}
                  className={header.column.getCanSort() ? 'cursor-pointer hover:text-foreground' : ''}
                  onClick={header.column.getToggleSortingHandler()}
                >
                  {header.isPlaceholder ? null : (
                    <>
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() === 'asc'
                        ? ' ↑'
                        : header.column.getIsSorted() === 'desc'
                        ? ' ↓'
                        : ''}
                    </>
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map(row => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map(cell => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                No tournaments yet. Create one to get started.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
