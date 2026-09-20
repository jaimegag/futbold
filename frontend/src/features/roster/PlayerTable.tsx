import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
  type OnChangeFn,
} from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { BrandTable } from '@/components/ui/brand-table';
import { useState } from 'react';
import { buildColumns } from './columns';
import { PlayerAvatar } from './PlayerAvatar';
import { PositionBadge } from './PositionBadge';
import { ActualRoleBadge } from './ActualRoleBadge';
import { PlayerRowActions } from './PlayerRowActions';
import type { Player } from '@/types/player';

interface PlayerTableProps {
  players: Player[];
  canWrite: boolean;
  actualRoleByPlayerId?: Map<number, string[]>;
  onEdit: (player: Player) => void;
  onDeactivate: (player: Player) => void;
  onReactivate: (player: Player) => void;
  onDelete: (player: Player) => void;
  onGetLink: (player: Player) => void;
}

// ROST-11 / D-100-08: pinned leading sort key that groups deactivated players below active
// ones under every user-chosen sort. `desc: true` is what puts active players first — the
// `active` column's sortingFn (columns.tsx) ranks `false` below `true` ascending, and
// TanStack inverts the comparator for descending.
const ACTIVE_GROUP_SORT: SortingState[number] = { id: 'active', desc: true };

export function PlayerTable({ players, canWrite, actualRoleByPlayerId, onEdit, onDeactivate, onReactivate, onDelete, onGetLink }: PlayerTableProps) {
  // `sorting` represents the USER's sort alone — the pinned grouping key is composed in
  // separately below and never stored here.
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'jerseyNumber', desc: false }, // default sort: jersey number ascending
  ]);

  const columns = buildColumns({ onEdit, onDeactivate, onReactivate, onDelete, onGetLink }, canWrite, actualRoleByPlayerId);

  const composedSorting: SortingState = [ACTIVE_GROUP_SORT, ...sorting];

  // TanStack hands this either a new SortingState or an updater function. When it's an
  // updater, invoke it against the COMPOSED array (the state TanStack believes is current),
  // then strip the pinned key out of the result before persisting to `sorting`.
  const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
    const next = typeof updater === 'function' ? updater(composedSorting) : updater;
    setSorting(next.filter((entry) => entry.id !== ACTIVE_GROUP_SORT.id));
  };

  const table = useReactTable({
    data: players,
    columns,
    state: { sorting: composedSorting },
    onSortingChange: handleSortingChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: { columnVisibility: { active: false } },
  });

  const isEmpty = table.getRowModel().rows.length === 0;

  return (
    <div>
      {/*
        Desktop table (md and up, ~768px+): maroon is inverted onto the
        header row per APPROVED-SKETCH.md — #8b1c1c background, light text.
        This refines 71-CONTEXT.md D-01: data rows stay neutral white, there
        is NO maroon active-row tint (rejected during sketch review).
      */}
      <BrandTable
        table={table}
        columnCount={table.getVisibleLeafColumns().length}
        emptyMessage="No players yet. Add your first player."
        rowClassName={(row) =>
          !row.original.active
            ? 'opacity-60 bg-muted/30 [&_td]:py-3'
            : 'bg-white [&_td]:py-3'
        }
      />

      {/*
        Mobile card-stack (below md, D-10 — "Compact A" per APPROVED-SKETCH.md):
        avatar + name + jersey + the four action icons ride in the top row;
        Preferred/Actual position rows (small uppercase labels) tuck underneath.
        Inactive dimming mirrors the desktop table exactly (opacity-60 bg-muted/30
        row wrapper + opacity-50 line-through pointer-events-none name link).
      */}
      <div className="md:hidden space-y-2" data-testid="roster-cards">
        {isEmpty ? (
          <div className="h-24 flex items-center justify-center text-center text-muted-foreground rounded-md border">
            No players yet. Add your first player.
          </div>
        ) : (
          table.getRowModel().rows.map(row => {
            const player = row.original;
            const roles = actualRoleByPlayerId?.get(player.id);
            return (
              <div
                key={row.id}
                className={
                  !player.active
                    ? 'opacity-60 bg-muted/30 rounded-md border p-3'
                    : 'bg-white rounded-md border p-3'
                }
              >
                <div className="flex items-center gap-2.5">
                  <PlayerAvatar name={player.name} photoUrl={player.photoUrl} id={player.id} size="sm" />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/players/${player.id}`}
                      className={
                        player.active
                          ? 'font-medium text-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm block truncate'
                          : 'font-medium text-sm opacity-50 line-through pointer-events-none block truncate'
                      }
                    >
                      {player.name}
                    </Link>
                    <div className="text-xs text-muted-foreground">#{player.jerseyNumber}</div>
                  </div>
                  {canWrite && (
                    <PlayerRowActions
                      player={player}
                      size="xs"
                      onEdit={onEdit}
                      onDeactivate={onDeactivate}
                      onReactivate={onReactivate}
                      onDelete={onDelete}
                      onGetLink={onGetLink}
                    />
                  )}
                </div>
                {/* IN-02: only render the positions block when there's something to show,
                    so players with no Pref/Actual data don't leave a residual gap. */}
                {(player.positions.length > 0 || (roles && roles.length > 0)) && (
                  <div className="mt-1.5 space-y-1">
                    {player.positions.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] uppercase tracking-wide text-muted-foreground font-bold w-9 shrink-0">
                          Pref
                        </span>
                        <div className="flex gap-1 flex-wrap">
                          {player.positions.map(pos => (
                            <PositionBadge key={pos} position={pos} />
                          ))}
                        </div>
                      </div>
                    )}
                    {roles && roles.length > 0 && ( // silent empty state (D-09) — same as desktop
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] uppercase tracking-wide text-muted-foreground font-bold w-9 shrink-0">
                          Actual
                        </span>
                        <div className="flex gap-1 flex-wrap">
                          {roles.map(pos => (
                            <ActualRoleBadge key={pos} position={pos} />
                          ))}
                        </div>
                      </div>
                    )}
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
