import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { PlayerTable } from './PlayerTable';
import { PlayerForm } from './PlayerForm';
import { GetLinkDialog } from './GetLinkDialog';
import { deriveActualRoles } from './actualRole';
import { useDeactivatePlayer, useReactivatePlayer, useDeletePlayer } from './usePlayerMutations';
import { playersApi } from '@/api/players';
import { statsApi } from '@/api/stats';
import { useCanWrite } from '@/hooks/useCanWrite';
import { queryKeys } from '@/lib/queryKeys';
import type { Player } from '@/types/player';

export function RosterPage() {
  const canWrite = useCanWrite();
  const [formOpen, setFormOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [getLinkPlayer, setGetLinkPlayer] = useState<Player | null>(null);

  const { data: players = [], isLoading, error } = useQuery({
    queryKey: queryKeys.players.all,
    queryFn: playersApi.getAll,
  });

  // Reuses the existing all-time, all-players position-breakdown read path
  // (no new backend endpoint, D-06) to derive each player's actual on-pitch
  // role. Not gated on the roster's own loading/error state — the roster
  // should render with silent empty Actual Positions cells while this is pending.
  const { data: positionBreakdown = [], error: positionBreakdownError } = useQuery({
    queryKey: queryKeys.stats.positionBreakdown('all-time', [], []),
    queryFn: () => statsApi.getPositionBreakdown(),
  });

  // A failed breakdown fetch degrades to the same empty Actual Positions cells as a
  // legitimate no-minutes player (D-09). Log it so a persistent backend failure is
  // diagnosable rather than silently indistinguishable from the expected empty state.
  useEffect(() => {
    if (positionBreakdownError) {
      console.error(
        'Failed to load position breakdown; roster Actual Positions cells will be empty.',
        positionBreakdownError,
      );
    }
  }, [positionBreakdownError]);

  const actualRoleByPlayerId = useMemo(() => {
    const map = new Map<number, string[]>();
    for (const pb of positionBreakdown) {
      map.set(pb.playerId, deriveActualRoles(pb.positionMinutes));
    }
    return map;
  }, [positionBreakdown]);

  const deactivate = useDeactivatePlayer();
  const reactivate = useReactivatePlayer();
  const deletePlayer = useDeletePlayer();

  const handleEdit = (player: Player) => {
    setEditingPlayer(player);
    setFormOpen(true);
  };

  const handleDeactivate = (player: Player) => {
    if (confirm(`Deactivate ${player.name}? They will remain in the roster history.`)) {
      deactivate.mutate(player.id);
    }
  };

  const handleReactivate = (player: Player) => {
    reactivate.mutate(player.id);
  };

  const handleDelete = (player: Player) => {
    if (confirm(`Permanently delete ${player.name}? This cannot be undone.`)) {
      deletePlayer.mutate(player.id);
    }
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingPlayer(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] px-4 py-6 md:p-6">
        <div className="max-w-5xl mx-auto text-muted-foreground">Loading roster...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#f8fafc] px-4 py-6 md:p-6">
        <div className="max-w-5xl mx-auto text-destructive">
          Failed to load roster. Is the backend running?
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-6 md:p-6">
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            {/* Maroon title underline per APPROVED-SKETCH.md (refines 71-CONTEXT.md D-01) */}
            <h1 className="text-2xl font-bold inline-block border-b-[3px] border-[#8b1c1c] pb-1">
              Roster
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {players.filter(p => p.active).length} active players
              {players.some(p => !p.active) &&
                ` · ${players.filter(p => !p.active).length} inactive`}
            </p>
          </div>
          {canWrite && (
            <Button onClick={() => { setEditingPlayer(null); setFormOpen(true); }}>
              Add player
            </Button>
          )}
        </div>

        <PlayerTable
          players={players}
          canWrite={canWrite}
          actualRoleByPlayerId={actualRoleByPlayerId}
          onEdit={handleEdit}
          onDeactivate={handleDeactivate}
          onReactivate={handleReactivate}
          onDelete={handleDelete}
          onGetLink={(player) => setGetLinkPlayer(player)}
        />

        <PlayerForm
          open={formOpen}
          onClose={handleCloseForm}
          editingPlayer={editingPlayer}
        />

        <GetLinkDialog
          player={getLinkPlayer}
          open={getLinkPlayer !== null}
          onOpenChange={(open) => { if (!open) setGetLinkPlayer(null); }}
        />
      </div>
    </div>
  );
}
