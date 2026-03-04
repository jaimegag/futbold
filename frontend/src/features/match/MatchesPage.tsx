import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { MatchTable } from './MatchTable';
import { MatchForm } from './MatchForm';
import { useDeleteMatch, MATCHES_KEY } from './useMatchMutations';
import { matchesApi } from '@/api/matches';
import type { Match } from '@/types/match';

export function MatchesPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);

  const { data: matches = [], isLoading, error } = useQuery({
    queryKey: MATCHES_KEY,
    queryFn: matchesApi.getAll,
  });

  const deleteMatch = useDeleteMatch();

  const handleEdit = (match: Match) => {
    setEditingMatch(match);
    setFormOpen(true);
  };

  const handleDelete = (match: Match) => {
    if (confirm(`Permanently delete match vs "${match.opponent}"? This cannot be undone.`)) {
      deleteMatch.mutate(match.id);
    }
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingMatch(null);
  };

  if (isLoading) {
    return (
      <div className="p-6 text-muted-foreground">Loading matches...</div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-destructive">
        Failed to load matches. Is the backend running?
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Matches</h1>
          <p className="text-sm text-muted-foreground">
            {matches.length} match{matches.length !== 1 ? 'es' : ''}
          </p>
        </div>
        <Button onClick={() => { setEditingMatch(null); setFormOpen(true); }}>
          Add match
        </Button>
      </div>

      <MatchTable
        matches={matches}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <MatchForm
        open={formOpen}
        onClose={handleCloseForm}
        editingMatch={editingMatch}
      />
    </div>
  );
}
