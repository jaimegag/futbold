import { useState } from 'react';
import { useSearchParams, Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { PageShell } from '@/components/layout/PageShell';
import { AppNav } from '@/components/layout/AppNav';
import { TournamentTable } from './TournamentTable';
import { TournamentForm } from './TournamentForm';
import { useDeleteTournament, useActivateTournament, useDeactivateTournament } from './useTournamentMutations';
import { tournamentsApi } from '@/api/tournaments';
import { playerViewApi } from '@/api/playerView';
import { useAuth } from '@/hooks/useAuth';
import { useCanWrite } from '@/hooks/useCanWrite';
import { queryKeys } from '@/lib/queryKeys';
import { ApiError } from '@/api/client';
import type { Tournament } from '@/types/tournament';

export function TournamentPage() {
  const [searchParams] = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const token = searchParams.get('token');
  const isManager = !!user;
  const canWrite = useCanWrite();
  const [formOpen, setFormOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);

  // 93-01 D-01: the tournaments query branches by auth world — a manager sees the global
  // list, a token holder sees only tournaments they have a match_squads row in.
  const {
    data: tournaments = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: isManager ? queryKeys.tournaments.all : queryKeys.players.viewTournaments(token!),
    queryFn: () =>
      isManager ? tournamentsApi.getAll() : playerViewApi.getTournaments(token!),
    enabled: !authLoading && (isManager || !!token),
    retry: false,
  });

  // 93-01 D-14: identity query for the token branch only — StatsResponse.player already
  // carries id/name/jerseyNumber/photoUrl, which is exactly what PlayerViewHeader needs.
  const identityQuery = useQuery({
    queryKey: queryKeys.players.viewStats(token!),
    queryFn: () => playerViewApi.getStats(token!),
    enabled: !authLoading && !isManager && !!token,
    retry: false,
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

  // 1. Auth still loading — neutral spinner, no layout flash (mirrors PlayerDetailPage).
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  // 2. No session and no token — 93-01 D-13 DIVERGES from PlayerDetailPage's dead-end: a
  // manager whose session expired should reach /login, not a message aimed at players.
  if (!isManager && !token) {
    return <Navigate to="/login" replace />;
  }

  // 3. Token-mode identity/error branch — EXPIRED / INVALID_TOKEN split, copy lifted
  // verbatim from PlayerDetailPage (93-01 D-13 keeps this shape for the token world).
  if (!isManager && identityQuery.error) {
    const errCode = identityQuery.error instanceof ApiError ? identityQuery.error.message : '';
    const isExpired = errCode === 'EXPIRED';
    const isInvalidToken = errCode === 'INVALID_TOKEN';
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <p className="text-center text-muted-foreground max-w-sm">
          {isExpired
            ? 'This link has expired. Ask your manager for a new one.'
            : isInvalidToken
            ? 'This player link is invalid. Ask your manager for a new one.'
            : 'Tournament list unavailable.'}
        </p>
      </div>
    );
  }

  // 4. Loading
  if (isLoading) {
    return (
      <PageShell maxWidth="max-w-5xl">
        <div className="text-muted-foreground">Loading tournaments...</div>
      </PageShell>
    );
  }

  // 5. Error — token-mode copy is finished in Task 2; this task keeps the existing copy.
  if (error) {
    return (
      <PageShell maxWidth="max-w-5xl">
        <div className="text-destructive">
          Failed to load tournaments. Is the backend running?
        </div>
      </PageShell>
    );
  }

  // 6. Body — the manager world self-renders AppNav now that this route has left
  // ManagerLayout's <Outlet /> (93-01 D-11). Token-mode chrome lands in Task 2.
  return (
    <>
      {isManager ? <AppNav /> : null}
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
    </>
  );
}
