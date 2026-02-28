import { Badge } from '@/components/ui/badge';

const POSITION_GROUP: Record<string, 'gk' | 'def' | 'mid' | 'fwd'> = {
  GK: 'gk',
  CB: 'def', LB: 'def', RB: 'def',
  CDM: 'mid', CM: 'mid', CAM: 'mid',
  LW: 'fwd', RW: 'fwd', ST: 'fwd',
};

// Tailwind classes for each group — color values per user decision (GK=yellow, def=blue, mid=green, fwd=red)
const GROUP_CLASSES: Record<string, string> = {
  gk:  'bg-yellow-100 text-yellow-800 border-yellow-300',
  def: 'bg-blue-100 text-blue-800 border-blue-300',
  mid: 'bg-green-100 text-green-800 border-green-300',
  fwd: 'bg-red-100 text-red-800 border-red-300',
};

export function PositionBadge({ position }: { position: string }) {
  const group = POSITION_GROUP[position] ?? 'mid'; // custom positions default to mid color
  return (
    <Badge variant="outline" className={GROUP_CLASSES[group]}>
      {position}
    </Badge>
  );
}
