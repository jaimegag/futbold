import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PALETTE, initials } from '@/features/roster/PlayerAvatar';
import { playerViewApi } from '@/api/playerView';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';

interface PlayerTradingCardProps {
  playerId: number;
  player: { id: number; name: string; jerseyNumber: number; photoUrl: string | null };
}

type Tab = 'all-time' | 'by-season' | 'by-tournament';

const POSITION_GRADIENTS: Record<string, string> = {
  GK: 'from-amber-600 to-yellow-500',
  DEF: 'from-blue-700 to-blue-500',
  MID: 'from-green-700 to-emerald-500',
  FWD: 'from-red-700 to-rose-500',
};
const DEFAULT_GRADIENT = 'from-purple-700 to-violet-500';

export function PlayerTradingCard({ playerId, player }: PlayerTradingCardProps) {
  const [tab, setTab] = useState<Tab>('all-time');
  const [selectedSeason, setSelectedSeason] = useState<string | null>(null);
  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);

  const { data: seasons = [] } = useQuery({
    queryKey: ['stats-seasons'],
    queryFn: statsApi.getSeasons,
  });

  const { data: tournaments = [] } = useQuery({
    queryKey: ['tournaments'],
    queryFn: tournamentsApi.getAll,
  });

  const sortedSeasons = [...seasons].sort((a, b) => b.localeCompare(a));
  const effectiveSeason = selectedSeason ?? (sortedSeasons[0] ?? null);
  const effectiveTournamentId = selectedTournamentId ?? (tournaments[0]?.id ?? null);

  const { data: cardStats, isLoading } = useQuery({
    queryKey: ['player-detail', 'card-stats', playerId, tab, effectiveTournamentId, effectiveSeason],
    queryFn: () =>
      playerViewApi.getManagerStats(playerId, {
        tournamentId: tab === 'by-tournament' ? effectiveTournamentId ?? undefined : undefined,
        season: tab === 'by-season' ? effectiveSeason ?? undefined : undefined,
      }),
  });

  const positionBreakdown = cardStats?.positionBreakdown ?? [];
  const totalMinutes = positionBreakdown.reduce((s, pm) => s + pm.minutes, 0);
  const badges = positionBreakdown.map(pm => ({
    position: pm.position,
    pct: totalMinutes > 0 ? Math.round((pm.minutes / totalMinutes) * 100) : 0,
  }));

  const bgClass = PALETTE[player.id % PALETTE.length];

  return (
    <div className="flex flex-col items-center">
      {/* Stats selector row */}
      <div className="flex items-center gap-2 mb-4 max-w-xs mx-auto">
        <Select value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all-time">All Time</SelectItem>
            <SelectItem value="by-season">By Season</SelectItem>
            <SelectItem value="by-tournament">By Tournament</SelectItem>
          </SelectContent>
        </Select>
        {tab === 'by-season' && sortedSeasons.length > 0 && (
          <Select value={effectiveSeason ?? ''} onValueChange={setSelectedSeason}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              {sortedSeasons.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        {tab === 'by-tournament' && tournaments.length > 0 && (
          <Select
            value={effectiveTournamentId != null ? String(effectiveTournamentId) : ''}
            onValueChange={(v) => setSelectedTournamentId(Number(v))}
          >
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              {tournaments.map(t => <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Card container */}
      <div className="w-full max-w-xs mx-auto rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 to-slate-700 shadow-2xl aspect-[3/4] flex flex-col text-white">
        {/* Photo area: flex-1, fills top portion */}
        <div className="flex-1 flex items-center justify-center overflow-hidden">
          {player.photoUrl ? (
            <img src={player.photoUrl} alt={player.name} className="w-full h-full object-cover" />
          ) : (
            <div className={`w-full h-full flex items-center justify-center ${bgClass}`}>
              <span className="text-2xl font-bold text-white">{initials(player.name)}</span>
            </div>
          )}
        </div>

        {/* Info block */}
        <div className="px-4 py-3 flex flex-col gap-1">
          <h2 className="text-lg font-bold text-white">{player.name}</h2>
          <p className="text-sm text-slate-300">#{player.jerseyNumber}</p>

          {/* Position badges */}
          <div className="flex flex-wrap gap-1 mt-1">
            {badges.length > 0 ? badges.map(b => (
              <span
                key={b.position}
                className={`text-xs font-bold px-2 py-0.5 rounded-full bg-gradient-to-r ${POSITION_GRADIENTS[b.position] ?? DEFAULT_GRADIENT} text-white`}
                aria-label={`${b.position} ${b.pct}% of minutes`}
              >
                {b.position} {b.pct}%
              </span>
            )) : (
              <span className="text-xs text-slate-400">No match data yet</span>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-600 mx-4" />

        {/* Stats row: GLS | AST | GP */}
        <div className="flex justify-around px-4 py-3">
          {[
            { label: 'GLS', value: isLoading ? '\u2014' : (cardStats?.goals ?? 0) },
            { label: 'AST', value: isLoading ? '\u2014' : (cardStats?.assists ?? 0) },
            { label: 'GP', value: isLoading ? '\u2014' : (cardStats?.appearances ?? 0) },
          ].map(stat => (
            <div key={stat.label} className="flex flex-col items-center gap-1" role="group" aria-label={`${stat.label}: ${stat.value}`}>
              <span className="text-2xl font-bold text-white">{stat.value}</span>
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
