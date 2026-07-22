import { type ColumnDef } from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { Pencil, Power, Link2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PlayerAvatar } from './PlayerAvatar';
import { PositionBadge } from './PositionBadge';
import { ActualRoleBadge } from './ActualRoleBadge';
import type { Player } from '@/types/player';

interface ColumnActions {
  onEdit: (player: Player) => void;
  onDeactivate: (player: Player) => void;
  onReactivate: (player: Player) => void;
  onDelete: (player: Player) => void;
  onGetLink: (player: Player) => void;
}

export function buildColumns(
  actions: ColumnActions,
  canWrite: boolean,
  actualRoleByPlayerId: Map<number, string[]> = new Map()
): ColumnDef<Player>[] {
  const cols: ColumnDef<Player>[] = [
    {
      id: 'photo',
      header: '',
      cell: ({ row }) => (
        <PlayerAvatar name={row.original.name} photoUrl={row.original.photoUrl} id={row.original.id} />
      ),
    },
    {
      accessorKey: 'jerseyNumber',
      header: '#',
      // Default sort handled via initialState in PlayerTable
    },
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <Link
          to={`/players/${row.original.id}`}
          className={
            row.original.active
              ? 'font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'
              : 'font-medium opacity-50 line-through pointer-events-none'
          }
        >
          {row.original.name}
        </Link>
      ),
    },
    {
      accessorKey: 'positions',
      header: 'Preferred Positions',
      cell: ({ row }) => (
        <div className="flex gap-1.5 flex-wrap">
          {row.original.positions.map(pos => (
            <PositionBadge key={pos} position={pos} />
          ))}
        </div>
      ),
    },
    {
      id: 'actualRole',
      header: 'Actual Positions',
      cell: ({ row }) => {
        const roles = actualRoleByPlayerId.get(row.original.id);
        if (!roles || roles.length === 0) return null; // silent empty state (D-09)
        return (
          <div className="flex gap-1.5 flex-wrap">
            {roles.map(pos => (
              <ActualRoleBadge key={pos} position={pos} />
            ))}
          </div>
        );
      },
    },
  ];

  if (canWrite) {
    cols.push({
      id: 'actions',
      header: '',
      cell: ({ row }) => {
        const player = row.original;
        return (
          <div className="flex items-center gap-1 justify-end">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Edit ${player.name}`}
              title="Edit"
              onClick={() => actions.onEdit(player)}
            >
              <Pencil />
            </Button>
            {player.active ? (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Deactivate ${player.name}`}
                title="Deactivate"
                className="text-muted-foreground hover:text-destructive"
                onClick={() => actions.onDeactivate(player)}
              >
                <Power />
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Reactivate ${player.name}`}
                title="Reactivate"
                className="text-muted-foreground hover:text-green-600"
                onClick={() => actions.onReactivate(player)}
              >
                <Power />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Get link for ${player.name}`}
              title="Get Link"
              onClick={() => actions.onGetLink(player)}
            >
              <Link2 />
            </Button>
            <span className="w-px h-4 bg-border mx-1" aria-hidden="true" />
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete ${player.name}`}
              title="Delete"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => actions.onDelete(player)}
            >
              <Trash2 />
            </Button>
          </div>
        );
      },
    });
  }

  return cols;
}
