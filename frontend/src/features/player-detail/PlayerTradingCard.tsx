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
  /** Present for external (token-based) users — routes stats fetches to the public endpoint */
  token?: string;
}

type Tab = 'all-time' | 'by-season' | 'by-tournament';

/** Maps a normalized t (0=lowest %, 1=highest %) to red-200 → red-700 (vivid red scale). */
function redBadgeStyle(t: number): React.CSSProperties {
  const r = Math.round(254 - 69 * t);   // red-200(254) → red-700(185)
  const g = Math.round(202 - 174 * t);  // red-200(202) → red-700(28)
  const b = Math.round(202 - 174 * t);
  return {
    backgroundColor: `rgb(${r}, ${g}, ${b})`,
    color: t < 0.2 ? 'rgb(30, 27, 27)' : 'white',
  };
}

const teamLogoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;

export function PlayerTradingCard({ playerId, player, token }: PlayerTradingCardProps) {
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

  const filterParams = {
    tournamentId: tab === 'by-tournament' ? effectiveTournamentId ?? undefined : undefined,
    season: tab === 'by-season' ? effectiveSeason ?? undefined : undefined,
  };

  const { data: cardStats, isLoading } = useQuery({
    queryKey: ['player-detail', 'card-stats', playerId, tab, effectiveTournamentId, effectiveSeason],
    queryFn: () =>
      token
        ? playerViewApi.getStats(token, filterParams)
        : playerViewApi.getManagerStats(playerId, filterParams),
  });

  const positionBreakdown = cardStats?.positionBreakdown ?? [];
  const totalMinutes = positionBreakdown.reduce((s, pm) => s + pm.minutes, 0);
  const badges = positionBreakdown.map(pm => ({
    position: pm.position,
    pct: totalMinutes > 0 ? Math.round((pm.minutes / totalMinutes) * 100) : 0,
  }));
  const pctMin = badges.length > 0 ? Math.min(...badges.map(b => b.pct)) : 0;
  const pctMax = badges.length > 0 ? Math.max(...badges.map(b => b.pct)) : 0;
  const pctRange = pctMax - pctMin;

  // Fix 4: fallback bg color matches roster avatar — PALETTE[player.id % PALETTE.length]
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

      {/* Card container — red gradient background */}
      <div
        className="w-full max-w-xs mx-auto rounded-2xl overflow-hidden border-4 border-red-900 shadow-2xl aspect-[3/4] flex flex-col text-white p-3"
        style={{ background: 'linear-gradient(135deg, rgb(185,28,28) 0%, rgb(69,10,10) 100%)' }}
      >
        {/* Fix 5: Photo area — header with team logo (upper-left), jersey number (upper-right), photo circle centered */}
        <div className="relative flex items-center justify-center mb-2 pt-1">
          {/* Team logo — upper left, clipped to circle to hide white-background corners */}
          {teamLogoUrl && (
            <div className="absolute left-0 top-0 h-14 w-14 rounded-full overflow-hidden bg-white">
              <img
                src={teamLogoUrl}
                alt="Team logo"
                className="h-full w-full object-contain"
              />
            </div>
          )}
          {/* Jersey number — upper right */}
          <span
            className="absolute right-0 top-0 text-lg font-black leading-none"
            style={{ color: 'rgb(234,179,8)' }}
          >
            #{player.jerseyNumber}
          </span>
          {/* Photo: rounded square with initials fallback */}
          <div className="w-36 h-36 rounded-xl overflow-hidden border-2 border-red-300 mt-4 flex-shrink-0">
            {player.photoUrl ? (
              <img
                src={player.photoUrl}
                alt={player.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className={`w-full h-full flex items-center justify-center ${bgClass}`}>
                <span className="text-2xl font-bold text-white">{initials(player.name)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Info block — frosted frame so badges read against the gradient */}
        <div
          className="px-3 py-2 flex flex-col gap-1 rounded-xl mx-1"
          style={{ backgroundColor: 'rgba(255,255,255,0.22)' }}
        >
          <h2 className="text-[21px] font-bold text-white text-center">{player.name}</h2>

          {/* Position badges with red-scale gradient — higher % = darker red */}
          <div className="flex flex-wrap gap-1 mt-1 justify-center">
            {badges.length > 0 ? badges.map(b => (
              <span
                key={b.position}
                className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={redBadgeStyle(Math.max(0.15, pctRange === 0 ? 1 : (b.pct - pctMin) / pctRange))}
                aria-label={`${b.position} ${b.pct}% of minutes`}
              >
                {b.position} {b.pct}%
              </span>
            )) : (
              <span className="text-xs text-red-200">No match data yet</span>
            )}
          </div>
        </div>

        {/* Wave divider — two SVG paths fill entire container, no rectangular bg leak */}
        <div className="mt-auto">
          <div className="relative w-full overflow-hidden" style={{ height: 24 }}>
            <svg
              viewBox="0 0 320 24"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <path
                d="M0,0 L320,0 L320,12 C267,24 213,0 160,12 C107,24 53,0 0,12 Z"
                fill="rgb(185,28,28)"
              />
              <path
                d="M0,12 C53,0 107,24 160,12 C213,0 267,24 320,12 L320,24 L0,24 Z"
                fill="rgb(69,10,10)"
              />
            </svg>
          </div>
        </div>

        {/* Stats row: GLS | AST | GP */}
        <div className="flex justify-around px-2 py-3" style={{ backgroundColor: 'rgb(69,10,10)' }}>
          {[
            { label: 'GLS', value: isLoading ? '\u2014' : (cardStats?.goals ?? 0) },
            { label: 'AST', value: isLoading ? '\u2014' : (cardStats?.assists ?? 0) },
            { label: 'GP', value: isLoading ? '\u2014' : (cardStats?.appearances ?? 0) },
          ].map(stat => (
            <div key={stat.label} className="flex flex-col items-center gap-1" role="group" aria-label={`${stat.label}: ${stat.value}`}>
              <span className="text-2xl font-bold text-white">{stat.value}</span>
              <span className="text-xs font-bold text-red-200 uppercase tracking-wide">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
