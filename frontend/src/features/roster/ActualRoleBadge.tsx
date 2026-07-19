import { Badge } from '@/components/ui/badge';

// Deliberately does NOT import/extend PositionBadge or its GROUP_CLASSES —
// the outline+color (preferred) vs solid+neutral (actual) opposition is the
// required visual distinction (D-08 / 70-UI-SPEC Color Contrast Rule).
export function ActualRoleBadge({ position }: { position: string }) {
  return <Badge variant="secondary">{position}</Badge>;
}
