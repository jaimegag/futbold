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

  return (
    <div className="overflow-x-auto">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <SortableHeader key={header.id} header={header} />
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow
                  key={row.id}
                  className={!row.original.active ? 'opacity-60 bg-muted/30' : ''}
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
                  No players yet. Add your first player.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
