import { type ColumnDef } from '@tanstack/react-table';
import { Link } from 'react-router-dom';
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
        <div className="flex gap-1 flex-wrap">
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
          <div className="flex gap-1 flex-wrap">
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
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={() => actions.onEdit(player)}>
              Edit
            </Button>
            {player.active ? (
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-destructive"
                onClick={() => actions.onDeactivate(player)}
              >
                Deactivate
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-green-600"
                onClick={() => actions.onReactivate(player)}
              >
                Reactivate
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={() => actions.onGetLink(player)}>
              Get Link
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => actions.onDelete(player)}
            >
              Delete
            </Button>
          </div>
        );
      },
    });
  }

  return cols;
}
