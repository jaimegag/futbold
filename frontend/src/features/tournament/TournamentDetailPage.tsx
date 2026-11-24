import { useEffect } from 'react';
import { useParams, useSearchParams, Navigate, Link } from 'react-router-dom';
import { LeagueStandingsTable } from './LeagueStandingsTable';
import { CupBracketSection } from './CupBracketSection';
import { MatchTable } from '@/features/match/MatchTable';
import { useQuery } from '@tanstack/react-query';
import { tournamentsApi } from '@/api/tournaments';
import { matchesApi } from '@/api/matches';
import { statsApi } from '@/api/stats';
import { playerViewApi } from '@/api/playerView';
import { ApiError } from '@/api/client';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { useCanWrite } from '@/hooks/useCanWrite';
import { useAuth } from '@/hooks/useAuth';
import { queryKeys } from '@/lib/queryKeys';
import { PageShell, PAGE_TITLE_CLASS } from '@/components/layout/PageShell';
import { AppNav } from '@/components/layout/AppNav';
import { PlayerViewHeader } from '@/features/player-view/PlayerViewHeader';
import { buildTokenHref } from '@/lib/playerViewLinks';
import { TopPerformersTable } from '@/features/stats/TopPerformersTable';
import type { TopPerformerRow } from '@/types/stats';

export function TournamentDetailPage() {
  const canWrite = useCanWrite();
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);
  const [searchParams] = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const token = searchParams.get('token');
  const isManager = !!user;
  // WR-01 (93 code review): LeagueStandingsTable and CupBracketSection branch their OWN
  // queries on token presence alone, while their mutations invalidate the session query key
  // unconditionally. A stray ?token= on a logged-in manager's URL therefore reroutes their
  // reads to the public endpoint and leaves stale UI after a successful edit. Session wins:
  // mirror the disableNavigation={!isManager} pattern at the same call sites.
  const effectiveToken = isManager ? null : token;

  // 93-02: identity query, token mode only — the same resolution the list page uses, giving the
  // header its player name/jersey/photo and the id for the "My Card" back href (D-14). No fifth
  // endpoint is added for this — StatsResponse.player already carries everything needed.
  const identityQuery = useQuery({
    queryKey: queryKeys.players.viewStats(token!),
    queryFn: () => playerViewApi.getStats(token!),
    enabled: !authLoading && !isManager && !!token,
    retry: false,
  });

  // 93-02 D-06: branches to the token-scoped detail endpoint in token mode. The detail read is
  // deliberately NOT scoped to the player (D-08) — the server enforces that, not this query.
  const tournamentQuery = useQuery({
    queryKey: isManager
      ? queryKeys.tournaments.detail(tournamentId)
      : queryKeys.tournaments.viewDetail(tournamentId, token!),
    queryFn: () =>
      isManager
        ? tournamentsApi.getById(tournamentId)
        : playerViewApi.getTournamentDetail(token!, tournamentId),
    enabled: !authLoading && (isManager || !!token) && !isNaN(tournamentId),
  });

  // 93-02 D-06/D-09: the manager path deliberately keeps its existing matchesApi.getAll() query
  // plus the client-side filter (adopting a server-filtered session endpoint is outside D-06's
  // four token GETs); the token path uses the new per-tournament endpoint, already scoped
  // server-side and returning ALL of the tournament's matches, not just the player's own squad
  // rows. MatchTable owns sorting internally (date-desc default, nulls-last) — no manual sort here,
  // so the two paths agree on order by construction.
  const matchesQuery = useQuery({
    queryKey: isManager
      ? queryKeys.matches.all
      : queryKeys.tournaments.viewMatches(tournamentId, token!),
    queryFn: () =>
      isManager
        ? matchesApi.getAll()
        : playerViewApi.getTournamentMatches(token!, tournamentId),
    enabled: !authLoading && (isManager || !!token) && !isNaN(tournamentId),
  });

  // 142 D-09: rows are passed to the cards as they are, with no mapping layer. Manager mode reads
  // full AggregateStat rows; its request equals /stats' By Tournament tab for this one id, under a
  // key no different /stats request can collide with. In practice /stats' key also carries the
  // seeded season, so the two cache entries are separate; invalidate the shared
  // queryKeys.stats.aggregateAll prefix to refresh both. Token mode (VIEW-19) reads the token
  // endpoint's four-field rows. Branches on isManager, never on the raw ?token=, so the session
  // wins (WR-01), as matchesQuery does. Deliberately NOT part of isLoading (UC-1): the section
  // must not hold back the page.
  const topPerformersQuery = useQuery<TopPerformerRow[]>({
    queryKey: isManager
      ? queryKeys.stats.aggregate('by-tournament', [String(tournamentId)], [])
      : queryKeys.tournaments.viewTopPerformers(tournamentId, token!),
    queryFn: () =>
      isManager
        ? statsApi.getAggregateStats({ tournamentIds: [String(tournamentId)] })
        : playerViewApi.getTournamentTopPerformers(token!, tournamentId),
    enabled: !authLoading && (isManager || !!token) && !isNaN(tournamentId),
  });

  // 142 D-05: a failed load is silent in the UI (the section stays hidden, and the empty copy is
  // never shown for a failure) but diagnosable. Same pattern as MatchEventTimeline.tsx's Phase 70
  // WR-02 effect. Above every early return (rules of hooks).
  // 142 IN-02: an EXPIRED / INVALID_TOKEN link fails this request too, but the page already
  // explains that with the token-error copy (step 3), so it is not logged a second time. The
  // identity error covers the usual order; the error code on the request itself covers the case
  // where this request fails before the identity one does.
  const topPerformersError = topPerformersQuery.error;
  const identityError = identityQuery.error;
  const topPerformersCode = topPerformersError instanceof ApiError ? topPerformersError.message : '';
  const tokenAlreadyExplained =
    !isManager &&
    (!!identityError || topPerformersCode === 'EXPIRED' || topPerformersCode === 'INVALID_TOKEN');
  useEffect(() => {
    if (topPerformersError && !tokenAlreadyExplained) {
      console.error('Failed to load top performers:', topPerformersError);
    }
  }, [topPerformersError, tokenAlreadyExplained]);

  const tournamentMatches = isManager
    ? (matchesQuery.data ?? []).filter(m => m.tournamentId === tournamentId)
    : (matchesQuery.data ?? []);

  const tournament = tournamentQuery.data;
  const tournamentError = tournamentQuery.error;
  const isLoading = tournamentQuery.isLoading || matchesQuery.isLoading;

  // 1. Auth still loading — neutral spinner, no layout flash (mirrors TournamentPage).
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  // 2. No session and no token — D-13 DIVERGES from PlayerDetailPage's dead-end: a manager whose
  // session expired should reach /login, not a message aimed at players.
  if (!isManager && !token) {
    return <Navigate to="/login" replace />;
  }

  // 3. Token-mode identity error — EXPIRED / INVALID_TOKEN split, copy lifted verbatim from
  // PlayerDetailPage / TournamentPage (D-13 keeps this shape for the token world).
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
            : 'Tournament not found.'}
        </p>
      </div>
    );
  }

  // 4. Loading (tournament + matches). D-11: the manager world lost ManagerLayout's <Outlet />
  // (which used to render AppNav unconditionally for every state), so AppNav must be re-rendered
  // at every early return here too, not just in the populated body (Plan 01's Rule 2 fix, same
  // regression class).
  if (isLoading) {
    return (
      <>
        {isManager ? <AppNav /> : null}
        <PageShell maxWidth="max-w-5xl">
          <div className="text-muted-foreground">Loading tournament...</div>
        </PageShell>
      </>
    );
  }

  // 5. Not found / failed to load. D-12: the back link must carry the token — this branch matters
  // specifically because the happy path never exercises it.
  if (tournamentError || !tournament) {
    return (
      <>
        {isManager ? <AppNav /> : null}
        <PageShell maxWidth="max-w-5xl">
          <Link to={buildTokenHref('/tournaments', token)} className="text-sm text-muted-foreground hover:underline">
            &larr; Tournaments
          </Link>
          <p className="mt-4 text-destructive">Tournament not found or failed to load.</p>
        </PageShell>
      </>
    );
  }

  // 6. Token-mode identity gate — mirrors TournamentPage: the token body waits for identity to
  // resolve so PlayerViewHeader never renders without a name (identity errors are already routed
  // to step 3 above).
  const tokenPlayer = !isManager ? identityQuery.data?.player : undefined;
  if (!isManager && !tokenPlayer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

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
      <PageShell maxWidth="max-w-5xl">
        <div className="space-y-6">
          <Link to={buildTokenHref('/tournaments', token)} className="text-sm text-muted-foreground hover:underline">
            &larr; Tournaments
          </Link>

          {/* Tournament info */}
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className={PAGE_TITLE_CLASS}>{tournament.name}</h1>
              <Badge variant={tournament.format === 'LEAGUE' ? 'default' : 'secondary'}>
                {tournament.format}
              </Badge>
            </div>

            <dl className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm max-w-md">
              {tournament.season && (
                <>
                  <dt className="text-muted-foreground font-medium">Season</dt>
                  <dd>{tournament.season}</dd>
                </>
              )}
              {tournament.startDate && (
                <>
                  <dt className="text-muted-foreground font-medium">Start Date</dt>
                  <dd>{format(parseISO(tournament.startDate), 'MMM d, yyyy')}</dd>
                </>
              )}
              {tournament.endDate && (
                <>
                  <dt className="text-muted-foreground font-medium">End Date</dt>
                  <dd>{format(parseISO(tournament.endDate), 'MMM d, yyyy')}</dd>
                </>
              )}
            </dl>
          </div>

          {/* League Standings — only for LEAGUE format */}
          {tournament.format === 'LEAGUE' && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">League Standings</h2>
              <LeagueStandingsTable tournamentId={tournamentId} canWrite={canWrite} token={effectiveToken} />
            </div>
          )}

          {/* Matches section */}
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Matches</h2>

            {tournamentMatches.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No matches in this tournament yet.
              </p>
            ) : (
              <MatchTable
                matches={tournamentMatches}
                canWrite={canWrite}
                onDelete={() => {}}
                hideTournamentColumn
                hideActions
                disableNavigation={!isManager}
              />
            )}
          </div>

          {/* Cup Bracket — only for CUP format */}
          {tournament.format === 'CUP' && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Cup Bracket</h2>
              {/* Same rule as CupBracketSection's E6/empty message: telling a read-only viewer to
                  add results is a copy-form write invitation when they have no add control. Branch
                  on canWrite, not on token presence — the shipped VIEWER session role reaches this
                  page too. Found by the Phase 93 browser pass; the sibling message was gated in
                  93-02 and this one, one element up, was missed. */}
              {canWrite && (
                <p className="text-sm text-muted-foreground">
                  Your matches with a round label appear here. Add other teams' bracket results below.
                </p>
              )}
              <CupBracketSection tournamentId={tournamentId} canWrite={canWrite} token={effectiveToken} disableNavigation={!isManager} />
            </div>
          )}

          {/* 142 D-01: Top Performers is last in both formats. D-05: nothing while loading or on error. */}
          {topPerformersQuery.isSuccess && (
            <TopPerformersTable data={topPerformersQuery.data} variant="section" />
          )}
        </div>
      </PageShell>
    </>
  );
}
