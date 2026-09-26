import { useState, useRef, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useCanWrite } from '@/hooks/useCanWrite';
import { playerViewApi } from '@/api/playerView';
import { playersApi } from '@/api/players';
import { queryKeys } from '@/lib/queryKeys';
import { ApiError } from '@/api/client';
import { PlayerViewHeader } from '@/features/player-view/PlayerViewHeader';
import { buildTokenHref } from '@/lib/playerViewLinks';
import { StatsTab } from '@/features/player-view/StatsTab';
import { MatchHistoryTab } from '@/features/player-view/MatchHistoryTab';
import { AppNav } from '@/components/layout/AppNav';
import { PlayerForm } from '@/features/roster/PlayerForm';
import { GetLinkDialog } from '@/features/roster/GetLinkDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PlayerTradingCard } from './PlayerTradingCard';
import type { Player } from '@/types/player';

export function PlayerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const token = searchParams.get('token');
  const isManager = !!user;
  const canWrite = useCanWrite();
  const playerId = Number(id);

  const [editOpen, setEditOpen] = useState(false);
  const [getLinkOpen, setGetLinkOpen] = useState(false);
  const [activeView, setActiveView] = useState<'stats' | 'card'>('card');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const historyRef = useRef<HTMLDivElement>(null);

  // On mobile the Match History section expands below the tall card, off-screen.
  // Scroll it into view when opened so the user sees their matches appear.
  useEffect(() => {
    if (isHistoryOpen) {
      historyRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }
  }, [isHistoryOpen]);

  const statsQuery = useQuery({
    queryKey: isManager
      ? queryKeys.players.detailStats(playerId)
      : queryKeys.players.viewStats(token!),
    queryFn: () =>
      isManager
        ? playerViewApi.getManagerStats(playerId)
        : playerViewApi.getStats(token!),
    enabled: !authLoading && (isManager || !!token),
    retry: false,
  });

  const matchQuery = useQuery({
    queryKey: isManager
      ? queryKeys.players.detailMatches(playerId)
      : queryKeys.players.viewMatches(token!),
    queryFn: () =>
      isManager
        ? playerViewApi.getManagerMatchHistory(playerId)
        : playerViewApi.getMatchHistory(token!),
    enabled: !authLoading && (isManager || !!token),
    retry: false,
  });

  // Full Player object for Edit and GetLink dialogs (manager only)
  const playerQuery = useQuery<Player>({
    queryKey: queryKeys.players.detail(playerId),
    queryFn: () => playersApi.getById(playerId),
    enabled: isManager,
  });

  // 1. Auth still loading — show neutral spinner to prevent layout flash
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  // 2. No session and no token — access denied
  if (!user && !token) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <p className="text-center text-muted-foreground max-w-sm">
          You need a valid player link to view this page.
        </p>
      </div>
    );
  }

  // 3. Stats error
  if (statsQuery.error) {
    // IN-01: only an ApiError carries the backend error code (in .message); a network
    // failure (plain Error) leaves errCode '' and falls through to "Player not found.".
    const errCode = statsQuery.error instanceof ApiError ? statsQuery.error.message : '';
    const isExpired = errCode === 'EXPIRED';
    const isInvalidToken = errCode === 'INVALID_TOKEN';
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <p className="text-center text-muted-foreground max-w-sm">
          {isExpired
            ? 'This link has expired. Ask your manager for a new one.'
            : isInvalidToken
            ? 'This player link is invalid. Ask your manager for a new one.'
            : 'Player not found.'}
        </p>
      </div>
    );
  }

  // 4. Stats loading
  if (statsQuery.isLoading || !statsQuery.data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  // Shared view-controls cluster: labeled Stats/Card toggle (left) + separate
  // Match History disclosure button (right). Rendered identically in both the
  // manager and token layouts (D-06).
  const viewControls = (
    <div className="flex items-center justify-between mb-4">
      <Tabs value={activeView} onValueChange={(v) => setActiveView(v as 'stats' | 'card')}>
        <TabsList>
          <TabsTrigger value="stats">Stats</TabsTrigger>
          <TabsTrigger value="card">Card</TabsTrigger>
        </TabsList>
      </Tabs>
      <Button
        size="sm"
        variant="outline"
        onClick={() => setIsHistoryOpen(v => !v)}
      >
        Match History{' '}
        {isHistoryOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </Button>
    </div>
  );

  // Inline collapsible Match History — rendered below the Card/Stats content
  // without hiding it, collapsed by default (D-03/D-04).
  const historySection = isHistoryOpen && (
    <div ref={historyRef} className="mt-4 border-t pt-4 scroll-mt-4">
      <h2 className="text-sm font-semibold mb-3">Match History</h2>
      {matchQuery.isLoading && (
        <p className="text-sm text-muted-foreground">Loading...</p>
      )}
      {matchQuery.error && (
        <p className="text-sm text-muted-foreground">Could not load match history.</p>
      )}
      {matchQuery.data && <MatchHistoryTab data={matchQuery.data} />}
    </div>
  );

  // 5. Manager layout
  if (isManager) {
    const { player } = statsQuery.data;
    return (
      <div className="min-h-screen bg-background">
        <AppNav />
        <main className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-6">
            {player.photoUrl && (
              <img
                src={player.photoUrl}
                alt={player.name}
                className="h-12 w-12 rounded-full object-cover"
              />
            )}
            <div className="flex-1">
              <h1 className="text-lg font-semibold">{player.name}</h1>
              <p className="text-sm text-muted-foreground">#{player.jerseyNumber}</p>
              {playerQuery.data && !playerQuery.data.active && (
                <Badge variant="outline" className="mt-1">Deactivated</Badge>
              )}
            </div>
            <div className="flex gap-2">
              {canWrite && (
                <>
                  <Button
                    size="sm"
                    variant="default"
                    onClick={() => setEditOpen(true)}
                    disabled={!playerQuery.data}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setGetLinkOpen(true)}
                    disabled={!playerQuery.data}
                  >
                    Get Link
                  </Button>
                </>
              )}
            </div>
          </div>
          {viewControls}
          {activeView === 'card' ? (
            <PlayerTradingCard
              playerId={playerId}
              player={statsQuery.data.player}
              showDeactivated={isManager && playerQuery.data != null && !playerQuery.data.active}
            />
          ) : (
            <StatsTab data={statsQuery.data} />
          )}
          {historySection}
        </main>
        {canWrite && playerQuery.data && (
          <>
            <PlayerForm
              editingPlayer={playerQuery.data}
              open={editOpen}
              onClose={() => setEditOpen(false)}
            />
            <GetLinkDialog
              player={playerQuery.data}
              open={getLinkOpen}
              onOpenChange={setGetLinkOpen}
            />
          </>
        )}
      </div>
    );
  }

  // 6. External layout (token-based, read-only) — also has card toggle
  const { player } = statsQuery.data;
  return (
    <div className="min-h-screen bg-background">
      <PlayerViewHeader
        playerName={player.name}
        jerseyNumber={player.jerseyNumber}
        photoUrl={player.photoUrl}
        navLink={{ label: 'Tournaments', href: buildTokenHref('/tournaments', token), emphasis: 'button' }}
        asPageHeading
      />
      <main className="max-w-2xl mx-auto px-4 py-6">
        {viewControls}
        {activeView === 'card' ? (
          <PlayerTradingCard
            playerId={playerId}
            player={statsQuery.data.player}
            token={token ?? undefined}
          />
        ) : (
          <StatsTab data={statsQuery.data} />
        )}
        {historySection}
      </main>
    </div>
  );
}
