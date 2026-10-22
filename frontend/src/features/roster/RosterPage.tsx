import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { PageShell } from '@/components/layout/PageShell';
import { PlayerTable } from './PlayerTable';
import { PlayerForm } from './PlayerForm';
import { GetLinkDialog } from './GetLinkDialog';
import { deriveActualRoles } from './actualRole';
import { useDeactivatePlayer, useReactivatePlayer, useDeletePlayer } from './usePlayerMutations';
import { playersApi } from '@/api/players';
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

  // Actual Positions come from each player's own last season, picked server-side (ROST-25,
  // D-127-06); the roster makes no second request for them (D-127-07). The type says the field is
  // always present, but a bundle served against a pre-127 backend (deploy race) gets no key, so
  // the runtime `?? []` renders empty cells there instead of throwing (T-124-04).
  const actualRoleByPlayerId = useMemo(() => {
    const map = new Map<number, string[]>();
    for (const p of players) {
      map.set(p.id, deriveActualRoles(p.lastSeasonPositionMinutes ?? []));
    }
    return map;
  }, [players]);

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
      <PageShell>
        <div className="text-muted-foreground">Loading roster...</div>
      </PageShell>
    );
  }

  if (error) {
    return (
      <PageShell>
        <div className="text-destructive">Failed to load roster. Is the backend running?</div>
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Roster"
      subtitle={
        <>
          {players.filter(p => p.active).length} active players
          {players.some(p => !p.active) &&
            ` · ${players.filter(p => !p.active).length} inactive`}
        </>
      }
      actions={
        canWrite && (
          <Button onClick={() => { setEditingPlayer(null); setFormOpen(true); }}>
            Add player
          </Button>
        )
      }
    >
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
    </PageShell>
  );
}
