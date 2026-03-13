import { useParams } from 'react-router-dom';
import { usePlayerStats, usePlayerMatchHistory } from './usePlayerView';
import { PlayerViewHeader } from './PlayerViewHeader';
import { StatsTab } from './StatsTab';
import { MatchHistoryTab } from './MatchHistoryTab';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
export function PlayerViewPage() {
  const { token } = useParams<{ token: string }>();
  const statsQuery = usePlayerStats(token!);
  const matchQuery = usePlayerMatchHistory(token!);

  if (statsQuery.error) {
    const isExpired = (statsQuery.error as Error & { code?: string }).code === 'EXPIRED';
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <p className="text-center text-muted-foreground max-w-sm">
          {isExpired
            ? 'This link has expired. Ask your manager for a new one.'
            : 'Link not found.'}
        </p>
      </div>
    );
  }

  if (statsQuery.isLoading || !statsQuery.data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const { player } = statsQuery.data;

  return (
    <div className="min-h-screen bg-background">
      <PlayerViewHeader playerName={player.name} jerseyNumber={player.jerseyNumber} photoUrl={player.photoUrl} />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <Tabs defaultValue="stats">
          <TabsList>
            <TabsTrigger value="stats">Stats</TabsTrigger>
            <TabsTrigger value="matches">Match History</TabsTrigger>
          </TabsList>
          <TabsContent value="stats">
            <StatsTab data={statsQuery.data} />
          </TabsContent>
          <TabsContent value="matches">
            {matchQuery.isLoading && (
              <p className="text-sm text-muted-foreground">Loading...</p>
            )}
            {matchQuery.data && <MatchHistoryTab data={matchQuery.data} />}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
