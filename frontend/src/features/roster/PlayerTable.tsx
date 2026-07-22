import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type SortingState,
} from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { Pencil, Power, Link2, Trash2 } from 'lucide-react';
import {
  Table, TableBody, TableCell, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { buildColumns } from './columns';
import { PlayerAvatar } from './PlayerAvatar';
import { PositionBadge } from './PositionBadge';
import { ActualRoleBadge } from './ActualRoleBadge';
import type { Player } from '@/types/player';
import { SortableHeader } from '@/components/SortableHeader';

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

export function PlayerTable({ players, canWrite, actualRoleByPlayerId, onEdit, onDeactivate, onReactivate, onDelete, onGetLink }: PlayerTableProps) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'jerseyNumber', desc: false }, // default sort: jersey number ascending
  ]);

  const columns = buildColumns({ onEdit, onDeactivate, onReactivate, onDelete, onGetLink }, canWrite, actualRoleByPlayerId);

  const table = useReactTable({
    data: players,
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
        Desktop table (md and up, ~768px+): maroon is inverted onto the
        header row per APPROVED-SKETCH.md — #8b1c1c background, light text.
        This refines 71-CONTEXT.md D-01: data rows stay neutral white, there
        is NO maroon active-row tint (rejected during sketch review).
      */}
      <div className="hidden md:block overflow-x-auto">
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow
                  key={headerGroup.id}
                  className="bg-[#8b1c1c] hover:bg-[#8b1c1c] border-b-0 [&_th]:!text-[#fdecec] [&_th]:font-bold"
                >
                  {headerGroup.headers.map(header => (
                    <SortableHeader key={header.id} header={header} />
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isEmpty ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                    No players yet. Add your first player.
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map(row => (
                  <TableRow
                    key={row.id}
                    className={
                      !row.original.active
                        ? 'opacity-60 bg-muted/30 [&_td]:py-3'
                        : 'bg-white [&_td]:py-3'
                    }
                  >
                    {row.getVisibleCells().map(cell => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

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
                    <div className="flex items-center gap-0.5 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Edit ${player.name}`}
                        title="Edit"
                        onClick={() => onEdit(player)}
                      >
                        <Pencil />
                      </Button>
                      {player.active ? (
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Deactivate ${player.name}`}
                          title="Deactivate"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => onDeactivate(player)}
                        >
                          <Power />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Reactivate ${player.name}`}
                          title="Reactivate"
                          className="text-muted-foreground hover:text-green-600"
                          onClick={() => onReactivate(player)}
                        >
                          <Power />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Get link for ${player.name}`}
                        title="Get Link"
                        onClick={() => onGetLink(player)}
                      >
                        <Link2 />
                      </Button>
                      <span className="w-px h-3.5 bg-border mx-0.5" aria-hidden="true" />
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Delete ${player.name}`}
                        title="Delete"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => onDelete(player)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  )}
                </div>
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
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
