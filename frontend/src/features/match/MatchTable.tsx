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
import { useNavigate, useLocation } from 'react-router-dom';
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
  /**
   * 93-03 D-15/D-16 — token viewers: no match-detail link, no hover affordance, no pointer
   * cursor. Deliberately NOT driven by the write-capability lever — the session VIEWER role
   * is also write-disabled and must keep its match-detail access, so gating on that lever
   * would silently regress that role. An explicit prop threaded from the page is used instead.
   */
  disableNavigation?: boolean;
}

/**
 * D-12 matches-row pick — RETUNED (Pass A), per sketch/APPROVED-SKETCH.md. Row background
 * only; the W/L/D badge column (resultBadgeClass) keeps its existing solid colors unchanged.
 * SCHEDULED / non-COMPLETED rows stay untinted (empty string).
 */
// eslint-disable-next-line react-refresh/only-export-components
export function resultClass(match: Match, disableNavigation = false): string {
  if (match.status !== 'COMPLETED') return '';
  if (match.result === 'W') return disableNavigation
    ? 'bg-[rgba(34,197,94,0.05)]'
    : 'bg-[rgba(34,197,94,0.05)] hover:bg-[rgba(34,197,94,0.1)]';
  if (match.result === 'L') return disableNavigation
    ? 'bg-[rgba(239,68,68,0.05)]'
    : 'bg-[rgba(239,68,68,0.05)] hover:bg-[rgba(239,68,68,0.1)]';
  if (match.result === 'D') return disableNavigation
    ? 'bg-[rgba(245,158,11,0.05)]'
    : 'bg-[rgba(245,158,11,0.05)] hover:bg-[rgba(245,158,11,0.1)]';
  return '';
}

// eslint-disable-next-line react-refresh/only-export-components
export function resultBadgeClass(result: 'W' | 'D' | 'L' | null): string {
  if (result === 'W') return 'bg-green-100 text-green-800 border-green-300';
  if (result === 'L') return 'bg-red-100 text-red-800 border-red-300';
  if (result === 'D') return 'bg-amber-100 text-amber-800 border-amber-300';
  return '';
}

/** Single source for the Date column's cell text and the mobile card's date metadata. */
function formatMatchDate(matchDate: string | null): string {
  if (!matchDate) return '—';
  try {
    return format(parseISO(matchDate), 'EEE, MMM d, yyyy');
  } catch {
    return matchDate;
  }
}

const columnHelper = createColumnHelper<Match>();

export function MatchTable({ matches, canWrite, onDelete, hideTournamentColumn, hideActions, disableNavigation }: MatchTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'matchDate', desc: true }]);
  const navigate = useNavigate();
  const location = useLocation();

  const baseColumns = [
    columnHelper.accessor(
      (row) => row.matchDate != null ? row.matchDate : undefined,
      {
        id: 'matchDate',
        header: 'Date',
        sortDescFirst: true,
        sortUndefined: 'last',
        cell: ({ getValue }) => formatMatchDate(getValue() ?? null),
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

  const isEmpty = table.getRowModel().rows.length === 0;

  return (
    <div>
      <BrandTable
        table={table}
        columnCount={columns.length}
        emptyMessage="No matches yet. Create one to get started."
        rowClassName={(row) => `${resultClass(row.original, disableNavigation) || 'bg-white'} [&_td]:py-3`}
        onRowClick={disableNavigation ? undefined : (row) => navigate(`/matches/${row.original.id}`, { state: { from: location.pathname + location.search } })}
      />

      {/*
        Mobile card-stack (below md, D-13/D-14/D-18 per APPROVED-SKETCH.md): opponent + score
        + W/L/D badge lead the top row (result-first, mirroring the Phase 72 MatchScoreboard),
        date + H/A tuck underneath as muted metadata. Status never renders on the card.
        Tournament is conditional on the same hideTournamentColumn prop as the desktop table,
        so table and card stay consistent by construction.
      */}
      <div className="md:hidden space-y-2" data-testid="match-cards">
        {isEmpty ? (
          <div className="h-24 flex items-center justify-center text-center text-muted-foreground rounded-md border">
            No matches yet. Create one to get started.
          </div>
        ) : (
          table.getRowModel().rows.map(row => {
            const match = row.original;
            return (
              <div
                key={row.id}
                className={['bg-white rounded-md border p-3', disableNavigation ? '' : 'cursor-pointer'].filter(Boolean).join(' ')}
                {...(disableNavigation
                  ? {}
                  : { onClick: () => navigate(`/matches/${match.id}`, { state: { from: location.pathname + location.search } }) })}
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm truncate block">{match.opponent}</span>
                  </div>
                  <span className="tabular-nums text-sm">{formatMatchScore(match)}</span>
                  {match.result && (
                    <Badge variant="outline" className={resultBadgeClass(match.result)}>
                      {match.result}
                    </Badge>
                  )}
                </div>
                <div className="mt-1.5 text-xs text-muted-foreground truncate min-w-0">
                  {formatMatchDate(match.matchDate)}
                  {' · '}
                  {match.homeAway ? (match.homeAway === 'HOME' ? 'Home' : 'Away') : '—'}
                  {!hideTournamentColumn && (
                    <>
                      {' · '}
                      <span>{match.tournamentName}</span>
                    </>
                  )}
                </div>
                {canWrite && !hideActions && (
                  <div className="flex justify-end mt-2">
                    <span onClick={(e) => e.stopPropagation()}>
                      <MatchRowActions match={match} size="xs" onDelete={onDelete} />
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
