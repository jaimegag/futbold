import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { BrandTable } from '@/components/ui/brand-table';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import type { Match } from '@/types/match';
import { formatMatchScore } from '@/types/match';
import { MatchRowActions } from './MatchRowActions';

export interface MatchTableProps {
  matches: Match[];
  canWrite: boolean;
  onDelete: (match: Match) => void;
  /** D-07 — tournament detail passes true; all its rows share one tournament. */
  hideTournamentColumn?: boolean;
  /** D-07/D-08 — tournament detail passes true; no Delete on a surface that never had one. */
  hideActions?: boolean;
}

/**
 * D-12 matches-row pick — RETUNED (Pass A), per sketch/APPROVED-SKETCH.md. Row background
 * only; the W/L/D badge column (resultBadgeClass) keeps its existing solid colors unchanged.
 * SCHEDULED / non-COMPLETED rows stay untinted (empty string).
 */
export function resultClass(match: Match): string {
  if (match.status !== 'COMPLETED') return '';
  if (match.result === 'W') return 'bg-[rgba(34,197,94,0.05)] hover:bg-[rgba(34,197,94,0.1)]';
  if (match.result === 'L') return 'bg-[rgba(239,68,68,0.05)] hover:bg-[rgba(239,68,68,0.1)]';
  if (match.result === 'D') return 'bg-[rgba(245,158,11,0.05)] hover:bg-[rgba(245,158,11,0.1)]';
  return '';
}

export function resultBadgeClass(result: 'W' | 'D' | 'L' | null): string {
  if (result === 'W') return 'bg-green-100 text-green-800 border-green-300';
  if (result === 'L') return 'bg-red-100 text-red-800 border-red-300';
  if (result === 'D') return 'bg-amber-100 text-amber-800 border-amber-300';
  return '';
}

const columnHelper = createColumnHelper<Match>();

export function MatchTable({ matches, canWrite, onDelete, hideTournamentColumn, hideActions }: MatchTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'matchDate', desc: true }]);
  const navigate = useNavigate();

  const baseColumns = [
    columnHelper.accessor(
      (row) => row.matchDate != null ? row.matchDate : undefined,
      {
        id: 'matchDate',
        header: 'Date',
        sortDescFirst: true,
        sortUndefined: 'last',
        cell: ({ getValue }) => {
          const v = getValue();
          if (!v) return '—';
          try {
            return format(parseISO(v), 'EEE, MMM d, yyyy');
          } catch {
            return v;
          }
        },
      }
    ),
    columnHelper.accessor('opponent', {
      header: 'Opponent',
      cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
    }),
    columnHelper.display({
      id: 'score',
      header: 'Score',
      cell: ({ row }) => (
        <span className="tabular-nums">{formatMatchScore(row.original)}</span>
      ),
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
    ...(hideTournamentColumn
      ? []
      : [
          columnHelper.accessor('tournamentName', {
            header: 'Tournament',
          }),
        ]),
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

  const columns = canWrite && !hideActions
    ? [
        ...baseColumns,
        columnHelper.display({
          id: 'actions',
          header: 'Actions',
          cell: ({ row }) => (
            <div onClick={(e) => e.stopPropagation()}>
              <MatchRowActions match={row.original} size="sm" onDelete={onDelete} />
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
    <BrandTable
      table={table}
      columnCount={columns.length}
      emptyMessage="No matches yet. Create one to get started."
      rowClassName={(row) => `${resultClass(row.original) || 'bg-white'} [&_td]:py-3`}
      onRowClick={(row) => navigate(`/matches/${row.original.id}`)}
    />
  );
}
