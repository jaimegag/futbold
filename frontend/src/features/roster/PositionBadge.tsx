import { Badge } from '@/components/ui/badge';

// eslint-disable-next-line react-refresh/only-export-components
export const POSITION_GROUP: Record<string, 'gk' | 'def' | 'mid' | 'fwd'> = {
  GK: 'gk',
  CB: 'def', LCB: 'def', RCB: 'def', LB: 'def', RB: 'def',
  CDM: 'mid', CM: 'mid', CAM: 'mid', LCM: 'mid', RCM: 'mid',
  LM: 'mid', RM: 'mid', LW: 'fwd', ST: 'fwd', RW: 'fwd',
};

// Tailwind classes for each group — color values per user decision (GK=yellow, def=blue, mid=green, fwd=red)
const GROUP_CLASSES: Record<'gk' | 'def' | 'mid' | 'fwd', string> = {
  gk: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  def: 'bg-blue-100 text-blue-700 border-blue-300',
  mid: 'bg-green-100 text-green-700 border-green-300',
  fwd: 'bg-red-100 text-red-700 border-red-300',
};

export function PositionBadge({ position }: { position: string }) {
  const group = POSITION_GROUP[position] ?? 'mid';
  return (
    <Badge variant="outline" className={GROUP_CLASSES[group]}>
      {position}
    </Badge>
  );
}
