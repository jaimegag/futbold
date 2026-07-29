import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { PageShell } from '@/components/layout/PageShell';
import { MatchTable } from './MatchTable';
import { MatchForm } from './MatchForm';
import { useDeleteMatch } from './useMatchMutations';
import { matchesApi } from '@/api/matches';
import { useCanWrite } from '@/hooks/useCanWrite';
import { queryKeys } from '@/lib/queryKeys';
import type { Match } from '@/types/match';

export function MatchesPage() {
  const canWrite = useCanWrite();
  const [formOpen, setFormOpen] = useState(false);

  const { data: matches = [], isLoading, error } = useQuery({
    queryKey: queryKeys.matches.all,
    queryFn: matchesApi.getAll,
  });

  const deleteMatch = useDeleteMatch();

  const handleDelete = (match: Match) => {
    if (confirm(`Permanently delete match vs "${match.opponent}"? This cannot be undone.`)) {
      deleteMatch.mutate(match.id);
    }
  };

  const handleCloseForm = () => {
    setFormOpen(false);
  };

  if (isLoading) {
    return (
      <PageShell maxWidth="max-w-6xl">
        <div className="text-muted-foreground">Loading matches...</div>
      </PageShell>
    );
  }

  if (error) {
    return (
      <PageShell maxWidth="max-w-6xl">
        <div className="text-destructive">
          Failed to load matches. Is the backend running?
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Matches"
      subtitle={`${matches.length} match${matches.length !== 1 ? 'es' : ''}`}
      maxWidth="max-w-6xl"
      actions={
        canWrite && (
          <Button onClick={() => setFormOpen(true)}>
            Add match
          </Button>
        )
      }
    >
      <MatchTable
        matches={matches}
        canWrite={canWrite}
        onDelete={handleDelete}
      />

      <MatchForm
        open={formOpen}
        onClose={handleCloseForm}
      />
    </PageShell>
  );
}
