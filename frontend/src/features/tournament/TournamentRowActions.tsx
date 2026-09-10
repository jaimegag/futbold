import { Pencil, Star, StarOff, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Tournament } from '@/types/tournament';

export interface TournamentRowActionsProps {
  tournament: Tournament;
  /** 'sm' = desktop table cell, 'xs' = mobile card (tighter). Mirrors PlayerRowActions. */
  size?: 'sm' | 'xs';
  onEdit: (tournament: Tournament) => void;
  onDelete: (tournament: Tournament) => void;
  onActivate: (tournament: Tournament) => void;
  onDeactivate: (tournament: Tournament) => void;
  /** True while THIS row's activate/deactivate mutation is in flight (per-row, not global). */
  isPending?: boolean;
}

// Mirrors PlayerRowActions' SIZE_CONFIG shape — a tournament has Edit + Delete today.
const SIZE_CONFIG = {
  sm: { button: 'icon-sm', divider: 'h-4 mx-1', container: 'gap-1 justify-end' },
  xs: { button: 'icon-xs', divider: 'h-3.5 mx-0.5', container: 'gap-0.5 shrink-0' },
} as const;

export function TournamentRowActions({
  tournament,
  size = 'sm',
  onEdit,
  onDelete,
  onActivate,
  onDeactivate,
  isPending = false,
}: TournamentRowActionsProps) {
  const cfg = SIZE_CONFIG[size];
  return (
    <div className={`flex items-center ${cfg.container}`}>
      <Button
        variant="ghost"
        size={cfg.button}
        aria-label={`Edit ${tournament.name}`}
        title="Edit"
        className="text-muted-foreground hover:text-foreground"
        onClick={() => onEdit(tournament)}
      >
        <Pencil />
      </Button>
      {tournament.isActive ? (
        <Button
          variant="ghost"
          size={cfg.button}
          aria-label="Clear active tournament"
          title="Clear Active Tournament"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => onDeactivate(tournament)}
          disabled={isPending}
        >
          <StarOff />
        </Button>
      ) : (
        <Button
          variant="ghost"
          size={cfg.button}
          aria-label={`Set ${tournament.name} as active tournament`}
          title="Set as Active"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => onActivate(tournament)}
          disabled={isPending}
        >
          <Star />
        </Button>
      )}
      <span className={`w-px ${cfg.divider} bg-border`} aria-hidden="true" />
      <Button
        variant="ghost"
        size={cfg.button}
        aria-label={`Delete ${tournament.name}`}
        title="Delete"
        className="text-destructive hover:text-destructive hover:bg-destructive/10"
        onClick={() => onDelete(tournament)}
      >
        <Trash2 />
      </Button>
    </div>
  );
}
