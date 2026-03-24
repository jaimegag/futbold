import { type ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { PlayerAvatar } from './PlayerAvatar';
import { PositionBadge } from './PositionBadge';
import type { Player } from '@/types/player';

interface ColumnActions {
  onEdit: (player: Player) => void;
  onDeactivate: (player: Player) => void;
  onReactivate: (player: Player) => void;
  onDelete: (player: Player) => void;
  onGetLink: (player: Player) => void;
}

export function buildColumns(actions: ColumnActions): ColumnDef<Player>[] {
  return [
    {
      id: 'photo',
      header: '',
      cell: ({ row }) => (
        <PlayerAvatar name={row.original.name} photoUrl={row.original.photoUrl} index={row.index} />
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
        <span className={row.original.active ? 'font-medium' : 'font-medium opacity-50 line-through'}>
          {row.original.name}
        </span>
      ),
    },
    {
      accessorKey: 'positions',
      header: 'Main Positions',
      cell: ({ row }) => (
        <div className="flex gap-1 flex-wrap">
          {row.original.positions.map(pos => (
            <PositionBadge key={pos} position={pos} />
          ))}
        </div>
      ),
    },
    {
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
    },
  ];
}
