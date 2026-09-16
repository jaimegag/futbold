import { Badge } from '@/components/ui/badge';

// eslint-disable-next-line react-refresh/only-export-components
export const POSITION_GROUP: Record<string, 'gk' | 'def' | 'mid' | 'fwd'> = {
  GK: 'gk',
  CB: 'def', LCB: 'def', RCB: 'def', LB: 'def', RB: 'def',
  CDM: 'mid', CM: 'mid', CAM: 'mid', LW: 'mid', RW: 'mid', LCM: 'mid', RCM: 'mid',
  LM: 'mid', RM: 'mid', ST: 'fwd',
};

// Tailwind classes for each group — color values per user decision (GK=yellow, def=blue, mid=green, fwd=red)
const GROUP_CLASSES: Record<string, { default: string; selected: string }> = {
  gk:  { default: 'bg-yellow-100 text-yellow-700 border-yellow-300', selected: 'bg-yellow-400 text-yellow-950 border-yellow-500 font-semibold' },
  def: { default: 'bg-blue-100 text-blue-700 border-blue-300',       selected: 'bg-blue-500 text-white border-blue-600 font-semibold' },
  mid: { default: 'bg-green-100 text-green-700 border-green-300',    selected: 'bg-green-500 text-white border-green-600 font-semibold' },
  fwd: { default: 'bg-red-100 text-red-700 border-red-300',          selected: 'bg-red-500 text-white border-red-600 font-semibold' },
};

export function PositionBadge({ position, selected }: { position: string; selected?: boolean }) {
  const group = POSITION_GROUP[position] ?? 'mid';
  const classes = selected ? GROUP_CLASSES[group].selected : GROUP_CLASSES[group].default;
  return (
    <Badge variant="outline" className={classes}>
      {position}
    </Badge>
  );
}
