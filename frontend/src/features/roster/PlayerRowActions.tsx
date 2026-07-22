import { Pencil, Power, Link2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Player } from '@/types/player';

export interface PlayerRowActionsProps {
  player: Player;
  /** 'sm' = desktop table row, 'xs' = mobile card-stack (tighter). */
  size?: 'sm' | 'xs';
  onEdit: (player: Player) => void;
  onDeactivate: (player: Player) => void;
  onReactivate: (player: Player) => void;
  onDelete: (player: Player) => void;
  onGetLink: (player: Player) => void;
}

// Only the button size, divider spacing, and container layout differ between the
// desktop table cell and the mobile card — the icons, aria-labels, titles,
// destructive styling, and confirm()-guarded handlers are identical (single source).
const SIZE_CONFIG = {
  sm: { button: 'icon-sm', divider: 'h-4 mx-1', container: 'gap-1 justify-end' },
  xs: { button: 'icon-xs', divider: 'h-3.5 mx-0.5', container: 'gap-0.5 shrink-0' },
} as const;

export function PlayerRowActions({
  player,
  size = 'sm',
  onEdit,
  onDeactivate,
  onReactivate,
  onDelete,
  onGetLink,
}: PlayerRowActionsProps) {
  const cfg = SIZE_CONFIG[size];
  return (
    <div className={`flex items-center ${cfg.container}`}>
      <Button
        variant="ghost"
        size={cfg.button}
        aria-label={`Edit ${player.name}`}
        title="Edit"
        className="text-muted-foreground hover:text-foreground"
        onClick={() => onEdit(player)}
      >
        <Pencil />
      </Button>
      {player.active ? (
        <Button
          variant="ghost"
          size={cfg.button}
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
          size={cfg.button}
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
        size={cfg.button}
        aria-label={`Get Link for ${player.name}`}
        title="Get Link"
        className="text-muted-foreground hover:text-foreground"
        onClick={() => onGetLink(player)}
      >
        <Link2 />
      </Button>
      <span className={`w-px ${cfg.divider} bg-border`} aria-hidden="true" />
      <Button
        variant="ghost"
        size={cfg.button}
        aria-label={`Delete ${player.name}`}
        title="Delete"
        className="text-destructive hover:text-destructive hover:bg-destructive/10"
        onClick={() => onDelete(player)}
      >
        <Trash2 />
      </Button>
    </div>
  );
}
