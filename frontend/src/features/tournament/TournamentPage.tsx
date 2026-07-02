import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { TournamentTable } from './TournamentTable';
import { TournamentForm } from './TournamentForm';
import { useDeleteTournament } from './useTournamentMutations';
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

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingTournament(null);
  };

  if (isLoading) {
    return (
      <div className="p-6 text-muted-foreground">Loading tournaments...</div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-destructive">
        Failed to load tournaments. Is the backend running?
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Tournaments</h1>
        {canWrite && (
          <Button onClick={() => { setEditingTournament(null); setFormOpen(true); }}>
            Add tournament
          </Button>
        )}
      </div>

      {tournaments.length === 0 && !isLoading && (
        <p className="text-muted-foreground">No tournaments yet. Create one to get started.</p>
      )}

      <TournamentTable
        tournaments={tournaments}
        canWrite={canWrite}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <TournamentForm
        open={formOpen}
        onClose={handleCloseForm}
        editingTournament={editingTournament}
      />
    </div>
  );
}
