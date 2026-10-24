import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  createColumnHelper,
  type SortingFn,
  type SortingState,
} from '@tanstack/react-table';
import { BrandTable, BRAND_ACCENT_ACTIVE_CLASS } from '@/components/ui/brand-table';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import type { Tournament } from '@/types/tournament';
import { TournamentRowActions } from './TournamentRowActions';
import { buildTokenHref } from '@/lib/playerViewLinks';

interface TournamentTableProps {
  tournaments: Tournament[];
  canWrite: boolean;
  onEdit: (tournament: Tournament) => void;
  onDelete: (tournament: Tournament) => void;
  onActivate: (tournament: Tournament) => void;
  onDeactivate: (tournament: Tournament) => void;
  pendingActiveId: number | null;
  /** 93-01 D-12: present only in token mode — threads the token onto both row-navigation sites. */
  token?: string | null;
}

const columnHelper = createColumnHelper<Tournament>();

/**
 * Start Date comparator: a missing date sorts last in both directions, and rows that tie (equal
 * dates, or both missing) fall back to name ascending in both directions (128 IN-05, mirrors the
 * roster's `nullsLastSortingFn` from D-128-04).
 *
 * TanStack negates every non-zero comparator result for a descending entry, so each sign is
 * pre-flipped by `desc` to cancel that. The column's accessor must map a missing date to null,
 * never undefined: an undefined value is placed by TanStack's undefined handling and a pair of them
 * never reaches a comparator that could order it.
 */
function startDateSortingFn(desc: boolean): SortingFn<Tournament> {
  const flip = desc ? -1 : 1;
  return (rowA, rowB) => {
    const a = rowA.getValue<string | null>('startDate');
    const b = rowB.getValue<string | null>('startDate');
    if (a !== b) {
      if (a === null) return flip;
      if (b === null) return -flip;
      return a < b ? -1 : 1;
    }
    return flip * rowA.original.name.localeCompare(rowB.original.name);
  };
}

export function TournamentTable({
  tournaments,
  canWrite,
  onEdit,
  onDelete,
  onActivate,
  onDeactivate,
  pendingActiveId,
  token,
}: TournamentTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'startDate', desc: true }]);
  const navigate = useNavigate();

  const baseColumns = [
    columnHelper.accessor('name', {
      header: 'Name',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="text-left font-medium hover:underline cursor-pointer"
            onClick={() => navigate(buildTokenHref(`/tournaments/${row.original.id}`, token))}
          >
            {row.original.name}
          </button>
          {row.original.isActive && (
            <Badge
              data-testid="tournament-active-badge"
              className={`${BRAND_ACCENT_ACTIVE_CLASS} font-semibold`}
            >
              Active
            </Badge>
          )}
        </div>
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
      (row) => row.startDate ?? null,
      {
        id: 'startDate',
        header: 'Start Date',
        sortDescFirst: true,
        sortingFn: startDateSortingFn(sorting.find((entry) => entry.id === 'startDate')?.desc ?? false),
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
            <TournamentRowActions
              tournament={row.original}
              size="sm"
              onEdit={onEdit}
              onDelete={onDelete}
              onActivate={onActivate}
              onDeactivate={onDeactivate}
              isPending={pendingActiveId === row.original.id}
            />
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

  const isEmpty = table.getRowModel().rows.length === 0;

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

      {/*
        Mobile card-stack (below md, D-15 CANDIDATE A per APPROVED-SKETCH.md): name +
        the two action icons ride the top row, right-aligned; format badge, season and
        start date tuck underneath as a single muted metadata line. Iterates the same
        table.getRowModel().rows as the desktop table, so card order matches the
        start-date-desc default sort.
      */}
      <div className="md:hidden space-y-2" data-testid="tournament-cards">
        {isEmpty ? (
          <div className="h-24 flex items-center justify-center text-center text-muted-foreground rounded-md border">
            No tournaments yet. Create one to get started.
          </div>
        ) : (
          table.getRowModel().rows.map(row => {
            const tournament = row.original;
            return (
              <div key={row.id} className="bg-white rounded-md border p-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      className="text-left font-medium text-sm hover:underline cursor-pointer block w-full min-w-0"
                      onClick={() => navigate(buildTokenHref(`/tournaments/${tournament.id}`, token))}
                    >
                      {/*
                        UX-09 / G-82-B: `truncate` MUST live on this inner span, never on the
                        <button>. A button lays its children out in an anonymous inner box, so
                        overflow/text-overflow set on the button itself never clips that box and
                        the button keeps an intrinsic content-width floor — below ~486px it stops
                        shrinking and slides under the shrink-0 TournamentRowActions. Measured in a
                        real browser: the button rendered 376px wide against 307px of space and
                        overran the icons by 59.4px, with scrollWidth === clientWidth (no ellipsis)
                        even though computed style already read text-overflow:ellipsis;
                        overflow:hidden; display:block; min-width:0px.
                        jsdom has no layout engine and CANNOT catch a regression here — the
                        structural test in TournamentTable.test.tsx is the backstop instead.
                        The sibling card stacks avoid this by not using a button for the name:
                        MatchTable uses <span>, PlayerTable uses <Link>.
                      */}
                      <span className="truncate block">{tournament.name}</span>
                    </button>
                  </div>
                  {tournament.isActive && (
                    <Badge
                      data-testid="tournament-active-badge"
                      className={`${BRAND_ACCENT_ACTIVE_CLASS} font-semibold`}
                    >
                      Active
                    </Badge>
                  )}
                  {canWrite && (
                    <TournamentRowActions
                      tournament={tournament}
                      size="xs"
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onActivate={onActivate}
                      onDeactivate={onDeactivate}
                      isPending={pendingActiveId === tournament.id}
                    />
                  )}
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Badge variant={tournament.format === 'LEAGUE' ? 'default' : 'secondary'}>
                    {tournament.format}
                  </Badge>
                  <span>
                    {tournament.season ?? '—'}
                    {' · '}
                    {tournament.startDate ? format(parseISO(tournament.startDate), 'MMM d, yyyy') : '—'}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
