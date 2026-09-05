import { useMemo, useState, type KeyboardEvent } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import { BrandTable } from '@/components/ui/brand-table';
import { PlayerAvatar } from '@/features/roster/PlayerAvatar';
import type { AggregateStat } from '@/types/stats';

interface AggregateStatsTableProps {
  data: AggregateStat[];
  onRowClick: (playerId: number, playerName: string) => void;
  showMinPerGame?: boolean;
  showPctMinutes?: boolean;
}

const EMPTY_MESSAGE = 'No stats available for this filter.';

// WR-02 (90-REVIEW.md): the mobile stat card carries a button role + tab index rather than
// being converted into a real button tag — CLAUDE.md documents two shipped defects from
// bounding text inside an element whose display or user-agent box defeats `truncate`, and this
// card's name already truncates correctly today on an inner span inside a flex row. Activates
// on Enter and Space (space suppresses the page-scroll default); ignores every other key.
function handleCardKeyDown(
  event: KeyboardEvent<HTMLDivElement>,
  playerId: number,
  playerName: string,
  onRowClick: (playerId: number, playerName: string) => void
) {
  if (event.key === 'Enter') {
    onRowClick(playerId, playerName);
  } else if (event.key === ' ') {
    event.preventDefault();
    onRowClick(playerId, playerName);
  }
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
            cell: info => {
              const v = info.getValue();
              return v != null ? v.toFixed(1) : '—';
            },
          }),
        ]
      : []),
    ...(showPctMinutes
      ? [
          columnHelper.accessor('pctMinutes', {
            header: '% Min',
            cell: info => {
              const v = info.getValue();
              return v != null ? `${v.toFixed(1)}%` : '—';
            },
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

  const rows = table.getRowModel().rows;
  const isEmpty = rows.length === 0;

  return (
    <div>
      <BrandTable
        table={table}
        columnCount={columns.length}
        emptyMessage={EMPTY_MESSAGE}
        onRowClick={(row) => onRowClick(row.original.playerId, row.original.playerName)}
      />

      <div className="md:hidden space-y-2" data-testid="stats-cards">
        {isEmpty ? (
          <div className="h-24 flex items-center justify-center text-center text-muted-foreground rounded-md border">
            {EMPTY_MESSAGE}
          </div>
        ) : (
          rows.map(row => {
            const stat = row.original;
            return (
              <div
                key={row.id}
                role="button"
                tabIndex={0}
                className="bg-white rounded-md border p-3 cursor-pointer"
                onClick={() => onRowClick(stat.playerId, stat.playerName)}
                onKeyDown={(e) => handleCardKeyDown(e, stat.playerId, stat.playerName, onRowClick)}
              >
                <div className="flex items-center gap-2.5">
                  <PlayerAvatar name={stat.playerName} photoUrl={null} id={stat.playerId} size="sm" />
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm truncate block">{stat.playerName}</span>
                  </div>
                </div>
                {/* IN-02 (90-REVIEW.md): the mobile grid is deliberately capped at 4 stats
                    (GP/Goals/Assists/Mins) — the two optional desktop columns (Min/Game, % Min)
                    are intentionally not surfaced here; the grid is already at its width budget
                    at 360px. */}
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  <div className="text-center bg-slate-100 rounded-md py-1.5 px-0.5">
                    <span className="block text-[15px] tabular-nums font-medium">{stat.appearances}</span>
                    <span className="block text-[9.5px] uppercase tracking-wide text-muted-foreground">GP</span>
                  </div>
                  <div className="text-center bg-slate-100 rounded-md py-1.5 px-0.5">
                    <span className="block text-[15px] tabular-nums font-medium">{stat.goals}</span>
                    <span className="block text-[9.5px] uppercase tracking-wide text-muted-foreground">Goals</span>
                  </div>
                  <div className="text-center bg-slate-100 rounded-md py-1.5 px-0.5">
                    <span className="block text-[15px] tabular-nums font-medium">{stat.assists}</span>
                    <span className="block text-[9.5px] uppercase tracking-wide text-muted-foreground">Assists</span>
                  </div>
                  <div className="text-center bg-slate-100 rounded-md py-1.5 px-0.5">
                    <span className="block text-[15px] tabular-nums font-medium">{stat.minutesPlayed}</span>
                    <span className="block text-[9.5px] uppercase tracking-wide text-muted-foreground">Mins</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
