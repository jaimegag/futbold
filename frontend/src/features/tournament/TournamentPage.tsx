import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { PageShell } from '@/components/layout/PageShell';
import { TournamentTable } from './TournamentTable';
import { TournamentForm } from './TournamentForm';
import { useDeleteTournament, useActivateTournament, useDeactivateTournament } from './useTournamentMutations';
import { tournamentsApi } from '@/api/tournaments';
import { useCanWrite } from '@/hooks/useCanWrite';
import { queryKeys } from '@/lib/queryKeys';
import type { Tournament } from '@/types/tournament';

export function TournamentPage() {
  const canWrite = useCanWrite();
  const [formOpen, setFormOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);

  const { data: tournaments = [], isLoading, error } = useQuery({
    queryKey: queryKeys.tournaments.all,
    queryFn: tournamentsApi.getAll,
  });

  const deleteTournament = useDeleteTournament();
  const activateTournament = useActivateTournament();
  const deactivateTournament = useDeactivateTournament();

  const handleEdit = (tournament: Tournament) => {
    setEditingTournament(tournament);
    setFormOpen(true);
  };

  const handleDelete = (tournament: Tournament) => {
    if (confirm(`Permanently delete "${tournament.name}"? This cannot be undone.`)) {
      deleteTournament.mutate(tournament.id, {
        onError: (err) => alert(err instanceof Error ? err.message : 'Failed to delete tournament.'),
      });
    }
  };

  // onError mirrors handleDelete above: activate can legitimately fail with a 409 when a
  // concurrent activation won the race, and without this the failure is silent — the star
  // simply does not move and the manager has no idea why.
  const handleActivate = (tournament: Tournament) => {
    activateTournament.mutate(tournament.id, {
      onError: (err) => alert(err instanceof Error ? err.message : 'Failed to set active tournament.'),
    });
  };

  const handleDeactivate = (tournament: Tournament) => {
    deactivateTournament.mutate(tournament.id, {
      onError: (err) => alert(err instanceof Error ? err.message : 'Failed to clear active tournament.'),
    });
  };

  const pendingActiveId = activateTournament.isPending
    ? (activateTournament.variables ?? null)
    : deactivateTournament.isPending
      ? (deactivateTournament.variables ?? null)
      : null;

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingTournament(null);
  };

  if (isLoading) {
    return (
      <PageShell maxWidth="max-w-5xl">
        <div className="text-muted-foreground">Loading tournaments...</div>
      </PageShell>
    );
  }

  if (error) {
    return (
      <PageShell maxWidth="max-w-5xl">
        <div className="text-destructive">
          Failed to load tournaments. Is the backend running?
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Tournaments"
      maxWidth="max-w-5xl"
      actions={
        canWrite && (
          <Button onClick={() => { setEditingTournament(null); setFormOpen(true); }}>
            Add tournament
          </Button>
        )
      }
    >
      <TournamentTable
        tournaments={tournaments}
        canWrite={canWrite}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onActivate={handleActivate}
        onDeactivate={handleDeactivate}
        pendingActiveId={pendingActiveId}
      />

      <TournamentForm
        open={formOpen}
        onClose={handleCloseForm}
        editingTournament={editingTournament}
      />
    </PageShell>
  );
}
