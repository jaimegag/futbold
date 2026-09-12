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
import { buildTokenHref } from '@/lib/playerViewLinks';
import { PlayerViewHeader } from '@/features/player-view/PlayerViewHeader';
import type { Tournament } from '@/types/tournament';

export function TournamentPage() {
  const [searchParams] = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const token = searchParams.get('token');
  const isManager = !!user;
  const canWrite = useCanWrite();
  // WR-01 (93 code review): child components branch their OWN queries on token presence
  // alone, so a stray ?token= on a logged-in manager's URL — e.g. opening a player's share
  // link in the same tab — silently reroutes their reads to the public token endpoint while
  // their mutations still invalidate the session query key, leaving stale UI after a
  // successful edit. Session wins: mirror the disableNavigation={!isManager} pattern.
  const effectiveToken = isManager ? null : token;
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

  // 4. Loading (tournaments list). D-11: the manager world lost ManagerLayout's <Outlet />
  // (which used to render AppNav unconditionally for every state), so AppNav must be
  // re-rendered at every early return here too, not just in the populated body.
  if (isLoading) {
    return (
      <>
        {isManager ? <AppNav /> : null}
        <PageShell maxWidth="max-w-5xl">
          <div className="text-muted-foreground">Loading tournaments...</div>
        </PageShell>
      </>
    );
  }

  // 5. Error (tournaments list) — token branch gets non-actionable copy (UI E3/error); the
  // manager branch keeps its existing server-oriented copy, unchanged and untouched.
  if (error) {
    return (
      <>
        {isManager ? <AppNav /> : null}
        <PageShell maxWidth="max-w-5xl">
          <div className="text-destructive">
            {isManager
              ? 'Failed to load tournaments. Is the backend running?'
              : "Couldn't load tournaments. Please try again later."}
          </div>
        </PageShell>
      </>
    );
  }

  // 6. Token-mode identity gate — the whole token body waits for identity to resolve so
  // PlayerViewHeader never renders without a name (UI E2/loading; identity errors are
  // already routed to step 3 above).
  const tokenPlayer = !isManager ? identityQuery.data?.player : undefined;
  if (!isManager && !tokenPlayer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  // 7. Body — the manager world self-renders AppNav (D-11); the token world renders
  // PlayerViewHeader with a "← My Card" return link (D-14) and, when the scoped list is
  // empty, D-03's bordered empty-state box instead of TournamentTable.
  const isEmptyTokenList = !isManager && tournaments.length === 0;
  return (
    <>
      {isManager ? (
        <AppNav />
      ) : (
        <PlayerViewHeader
          playerName={tokenPlayer!.name}
          jerseyNumber={tokenPlayer!.jerseyNumber}
          photoUrl={tokenPlayer!.photoUrl}
          navLink={{ label: '← My Card', href: buildTokenHref(`/players/${tokenPlayer!.id}`, token) }}
        />
      )}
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
        {isEmptyTokenList ? (
          <div className="rounded-md border py-12 px-4 text-center">
            <p className="text-sm font-semibold">No tournaments yet</p>
            <p className="text-sm text-muted-foreground mt-1">Check back after your first match.</p>
          </div>
        ) : (
          <TournamentTable
            tournaments={tournaments}
            canWrite={canWrite}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
            pendingActiveId={pendingActiveId}
            token={effectiveToken}
          />
        )}

        <TournamentForm
          open={formOpen}
          onClose={handleCloseForm}
          editingTournament={editingTournament}
        />
      </PageShell>
    </>
  );
}
