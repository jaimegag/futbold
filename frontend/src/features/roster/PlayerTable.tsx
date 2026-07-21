import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type SortingState,
} from '@tanstack/react-table';
import {
  Table, TableBody, TableCell, TableHeader, TableRow,
} from '@/components/ui/table';
import { useState } from 'react';
import { buildColumns } from './columns';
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
        Mobile breakpoint scaffolding (below md, D-10 — card-stack, "Compact A"):
        this is the responsive container/breakpoint switch only. The full
        Compact A card layout (avatar/name/jersey top row with inline action
        icons, Pref/Actual position label rows) is 71-03's job — that plan
        owns columns.tsx and per-cell content. Here we reuse the existing
        column cells stacked vertically per player as scaffolding.
      */}
      <div className="md:hidden space-y-2">
        {isEmpty ? (
          <div className="h-24 flex items-center justify-center text-center text-muted-foreground rounded-md border">
            No players yet. Add your first player.
          </div>
        ) : (
          table.getRowModel().rows.map(row => (
            <div
              key={row.id}
              className={
                !row.original.active
                  ? 'opacity-60 bg-muted/30 rounded-md border p-3 space-y-1'
                  : 'bg-white rounded-md border p-3 space-y-1'
              }
            >
              {row.getVisibleCells().map(cell => (
                <div key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
