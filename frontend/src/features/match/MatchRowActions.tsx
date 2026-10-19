import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Match } from '@/types/match';

export interface MatchRowActionsProps {
  match: Match;
  /** 'sm' = desktop table cell, 'xs' = mobile card (tighter). */
  size?: 'sm' | 'xs';
  onDelete: (match: Match) => void;
}

// A match has only Delete today (no Edit, no Deactivate): icon buttons in two size variants,
// exactly one button, so there is no divider.
const SIZE_CONFIG = {
  sm: { button: 'icon-sm', container: 'gap-1 justify-end' },
  xs: { button: 'icon-xs', container: 'gap-0.5 shrink-0' },
} as const;

export function MatchRowActions({ match, size = 'sm', onDelete }: MatchRowActionsProps) {
  const cfg = SIZE_CONFIG[size];
  return (
    <div className={`flex items-center ${cfg.container}`}>
      <Button
        variant="ghost"
        size={cfg.button}
        aria-label={`Delete match vs ${match.opponent}`}
        title="Delete"
        className="text-destructive hover:text-destructive hover:bg-destructive/10"
        onClick={() => onDelete(match)}
      >
        <Trash2 />
      </Button>
    </div>
  );
}
