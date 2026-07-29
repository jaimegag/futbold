import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import { BrandTable } from '@/components/ui/brand-table';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import type { Tournament } from '@/types/tournament';
import { TournamentRowActions } from './TournamentRowActions';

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
    columnHelper.accessor(
      (row) => row.startDate ?? undefined,
      {
        id: 'startDate',
        header: 'Start Date',
        sortDescFirst: true,
        sortUndefined: 'last',
        cell: ({ getValue }) => {
          const v = getValue();
          return v ? format(parseISO(v), 'MMM d, yyyy') : '—';
        },
      }
    ),
  ];

  const columns = canWrite
    ? [
        ...baseColumns,
        columnHelper.display({
          id: 'actions',
          header: 'Actions',
          cell: ({ row }) => (
            <TournamentRowActions tournament={row.original} size="sm" onEdit={onEdit} onDelete={onDelete} />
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
    <div>
      {/*
        Desktop table (md and up): maroon is inverted onto the header row per
        APPROVED-SKETCH.md — #8b1c1c background, light text. Tournament data
        rows carry no semantic tint (D-12 applies only to MatchTable/standings);
        BrandTable's default neutral white row is correct here.
      */}
      <BrandTable
        table={table}
        columnCount={columns.length}
        emptyMessage="No tournaments yet. Create one to get started."
      />
    </div>
  );
}
