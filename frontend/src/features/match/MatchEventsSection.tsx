import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MatchEventTimeline } from './MatchEventTimeline';
import { MatchEventTable } from './MatchEventTable';

interface MatchEventsSectionProps {
  matchId: number;
  squadPlayers: Array<{ playerId: number; playerName: string }>;
  allPlayers: Array<{ id: number; name: string }>;
  canWrite: boolean;
}

/**
 * The Match Events section (D-14): owns the mutually exclusive timeline/grid mode switch that
 * lives on the "Match Events" h2 row.
 *
 * - D-05: everyone — manager and token viewer alike — lands on the timeline by default,
 *   including when the match has zero events. One default, one code path.
 * - D-06: "Edit events" REPLACES the timeline with the existing edit grid. The two modes are
 *   mutually exclusive in this single section — never side by side, never a dialog.
 * - D-08 / MATCH-09: the mode control is a text button (no icon) right-aligned on the h2 row,
 *   reading "Edit events" in timeline mode and "Back to timeline" in grid mode. It renders only
 *   when `canWrite` — a viewer never sees it and can never reach the grid.
 * - D-07: leaving a DIRTY grid raises a blocking `window.confirm` offering discard-or-stay.
 *   Declining leaves the manager in the grid with edits intact — the grid holds a whole match's
 *   entry in local row state until "Save events", so a silent discard could destroy real work.
 *
 * `canWrite` is taken as a prop rather than read via `useCanWrite()` internally — the page owns
 * the hook call, exactly like every other child of `MatchDetailPage`.
 *
 * - MATCH-12 / D-06: `showSubstitutions` lives here (plain `useState`, default shown), so it
 *   survives the timeline unmounting while the grid shows, and resets when the page remounts.
 */
export function MatchEventsSection({
  matchId,
  squadPlayers,
  allPlayers,
  canWrite,
}: MatchEventsSectionProps) {
  const [mode, setMode] = useState<'timeline' | 'edit'>('timeline');
  const [gridDirty, setGridDirty] = useState(false);
  const [showSubstitutions, setShowSubstitutions] = useState(true);

  // Defence in depth (MATCH-09): even if `mode` were ever forced to 'edit' by a bug elsewhere,
  // a viewer still can never see the grid — the effective mode always collapses to 'timeline'
  // unless canWrite is true. A visibility prop may only ever REMOVE capability, never grant it.
  const effectiveMode: 'timeline' | 'edit' = canWrite && mode === 'edit' ? 'edit' : 'timeline';

  const handleToggleClick = () => {
    if (effectiveMode === 'edit') {
      // Leaving the grid. D-07: a dirty grid must warn before discarding local row state.
      if (
        gridDirty &&
        !window.confirm(
          'You have unsaved event changes since the last save. Discard them and go back to the timeline?'
        )
      ) {
        // Declined — stay in the grid, edits intact, mode/dirty untouched.
        return;
      }
      setMode('timeline');
      setGridDirty(false);
    } else {
      // Entering the grid never confirms — nothing to lose yet.
      setMode('edit');
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Match Events</h2>
        {canWrite && (
          <Button type="button" variant="outline" size="sm" onClick={handleToggleClick}>
            {effectiveMode === 'edit' ? 'Back to timeline' : 'Edit events'}
          </Button>
        )}
      </div>

      {effectiveMode === 'edit' && (
        <p className="text-sm text-muted-foreground mb-3">
          Log goals, cards, and substitutions. Click &quot;Save events&quot; to commit all changes.
        </p>
      )}

      {effectiveMode === 'edit' ? (
        <MatchEventTable
          matchId={matchId}
          squadPlayers={squadPlayers}
          allPlayers={allPlayers}
          canWrite={canWrite}
          onDirtyChange={setGridDirty}
        />
      ) : (
        <MatchEventTimeline
          matchId={matchId}
          showSubstitutions={showSubstitutions}
          onShowSubstitutionsChange={setShowSubstitutions}
        />
      )}
    </>
  );
}
