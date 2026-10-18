import { Badge } from '@/components/ui/badge';

// Deliberately does NOT import/extend PositionBadge or its GROUP_CLASSES — actual
// positions render solid+neutral, distinct from PositionBadge's outline+color group
// styling (D-08 / 70-UI-SPEC Color Contrast Rule). The preferred-position badges this
// contrasted with on /roster were removed in Phase 123.
export function ActualRoleBadge({ position }: { position: string }) {
  return <Badge variant="secondary">{position}</Badge>;
}
