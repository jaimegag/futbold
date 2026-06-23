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
import { cn } from '@/lib/utils';
import type { Match } from '@/types/match';

interface MatchTableProps {
  matches: Match[];
  canWrite: boolean;
  onDelete: (match: Match) => void;
}

function resultClass(match: Match): string {
  if (match.status !== 'COMPLETED') return '';
  if (match.result === 'W') return 'bg-green-50 hover:bg-green-100';
  if (match.result === 'L') return 'bg-red-50 hover:bg-red-100';
  if (match.result === 'D') return 'bg-amber-50 hover:bg-amber-100';
  return '';
}

function resultBadgeClass(result: 'W' | 'D' | 'L' | null): string {
  if (result === 'W') return 'bg-green-100 text-green-800 border-green-300';
  if (result === 'L') return 'bg-red-100 text-red-800 border-red-300';
  if (result === 'D') return 'bg-amber-100 text-amber-800 border-amber-300';
  return '';
}

const columnHelper = createColumnHelper<Match>();

export function MatchTable({ matches, canWrite, onDelete }: MatchTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'matchDate', desc: true }]);
  const navigate = useNavigate();

  const baseColumns = [
    columnHelper.accessor('matchDate', {
      header: 'Date',
      cell: ({ getValue }) => {
        const v = getValue();
        try {
          return format(parseISO(v), 'EEE, MMM d, yyyy');
        } catch {
          return v;
        }
      },
    }),
    columnHelper.accessor('opponent', {
      header: 'Opponent',
      cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
    }),
    columnHelper.display({
      id: 'score',
      header: 'Score',
      cell: ({ row }) => {
        const m = row.original;
        if (m.goalsFor == null) return <span className="tabular-nums">–</span>;
        // Intertwined per-team notation per UI-SPEC D-06: "1 (3) : 1 (2)"
        const score =
          `${m.goalsFor}${m.penaltyFor != null && m.penaltyAgainst != null ? ` (${m.penaltyFor})` : ''}` +
          ` : ` +
          `${m.goalsAgainst}${m.penaltyFor != null && m.penaltyAgainst != null ? ` (${m.penaltyAgainst})` : ''}`;
        return <span className="tabular-nums">{score}</span>;
      },
    }),
    columnHelper.accessor('result', {
      header: 'Result',
      cell: ({ getValue }) => {
        const r = getValue();
        if (!r) return null;
        return (
          <Badge variant="outline" className={resultBadgeClass(r)}>
            {r}
          </Badge>
        );
      },
    }),
    columnHelper.accessor('tournamentName', {
      header: 'Tournament',
    }),
    columnHelper.accessor('homeAway', {
      header: 'H/A',
      cell: ({ getValue }) => {
        const v = getValue();
        if (!v) return '—';
        return v === 'HOME' ? 'Home' : 'Away';
      },
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      cell: ({ getValue }) => {
        const v = getValue();
        return (
          <Badge variant={v === 'SCHEDULED' ? 'secondary' : v === 'COMPLETED' ? 'default' : 'outline'}>
            {v}
          </Badge>
        );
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
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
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
    data: matches,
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
              <TableRow
                key={row.id}
                className={cn(resultClass(row.original), 'cursor-pointer')}
                onClick={() => navigate(`/matches/${row.original.id}`)}
              >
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
                No matches yet. Create one to get started.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
