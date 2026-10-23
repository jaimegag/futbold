import { Button } from '@/components/ui/button';
import type { Player } from '@/types/player';

export interface PlayerRowActionsProps {
  player: Player;
  /** 'center' = desktop Actions cell (under the centred header), 'start' = mobile card row. */
  align?: 'center' | 'start';
  onEdit: (player: Player) => void;
  onDeactivate: (player: Player) => void;
  onReactivate: (player: Player) => void;
  onDelete: (player: Player) => void;
  onGetLink: (player: Player) => void;
}

// One labeled outline pill per action, one size for both layouts (ROST-20, D-14): the desktop
// table cell and the mobile card render the same control, and only the container alignment
// differs. The visible label replaces the old icon + title; the aria-labels (which name the
// player) and the confirm()-guarded handlers are unchanged (D-16). Never add `truncate` to a
// pill: it is a <button>, where truncate is inert (CLAUDE.md § UI Components). `whitespace-normal`
// on the container lets the pills wrap between buttons in a narrow Actions cell; each pill keeps
// Button's own nowrap. The divider and Delete form one non-wrapping group, so a wrapped row never
// ends on a lone divider (124 IN-04, D-128-07).
const PILL = 'h-7 rounded-full px-3 text-xs font-medium shadow-none';

export function PlayerRowActions({
  player,
  align = 'center',
  onEdit,
  onDeactivate,
  onReactivate,
  onDelete,
  onGetLink,
}: PlayerRowActionsProps) {
  const justify = align === 'center' ? 'justify-center' : 'justify-start';
  return (
    <div className={`flex flex-wrap items-center gap-1 whitespace-normal ${justify}`}>
      <Button
        variant="outline"
        size="xs"
        aria-label={`Edit ${player.name}`}
        className={`${PILL} text-muted-foreground hover:text-foreground`}
        onClick={() => onEdit(player)}
      >
        Edit
      </Button>
      {player.active ? (
        <Button
          variant="outline"
          size="xs"
          aria-label={`Deactivate ${player.name}`}
          className={`${PILL} text-muted-foreground hover:text-destructive hover:bg-destructive/10`}
          onClick={() => onDeactivate(player)}
        >
          Deactivate
        </Button>
      ) : (
        <Button
          variant="outline"
          size="xs"
          aria-label={`Reactivate ${player.name}`}
          className={`${PILL} text-muted-foreground hover:text-green-600 hover:bg-green-50`}
          onClick={() => onReactivate(player)}
        >
          Reactivate
        </Button>
      )}
      <Button
        variant="outline"
        size="xs"
        aria-label={`Get Link for ${player.name}`}
        className={`${PILL} text-muted-foreground hover:text-foreground`}
        onClick={() => onGetLink(player)}
      >
        Get Link
      </Button>
      <span className="inline-flex items-center gap-1">
        <span className="w-px h-4 mx-1 bg-border" aria-hidden="true" />
        <Button
          variant="outline"
          size="xs"
          aria-label={`Delete ${player.name}`}
          className={`${PILL} text-destructive border-destructive/50 hover:text-destructive hover:bg-destructive/10`}
          onClick={() => onDelete(player)}
        >
          Delete
        </Button>
      </span>
    </div>
  );
}
