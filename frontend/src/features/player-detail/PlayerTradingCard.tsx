import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PALETTE, initials } from '@/features/roster/PlayerAvatar';
import { playerViewApi } from '@/api/playerView';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import { POSITIONS } from '@/types/player';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';

type Tab = 'all-time' | 'by-season' | 'by-tournament';

interface PlayerTradingCardProps {
  playerId: number;
  player: { id: number; name: string; jerseyNumber: number; photoUrl: string | null };
  /** Present for external (token-based) users — routes stats fetches to the public endpoint */
  token?: string;
  /** When provided, card uses this tab value and hides its own filter Select row */
  controlledTab?: Tab;
  /** When provided alongside controlledTab='by-season', card uses this season; otherwise the card's own selectedSeason wins */
  controlledSeason?: string | null;
  /** When provided alongside controlledTab='by-tournament', card uses this tournament id; otherwise the card's own selectedTournamentId wins */
  controlledTournamentId?: number | null;
}


const teamLogoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;


export function PlayerTradingCard({
  playerId,
  player,
  token,
  controlledTab,
  controlledSeason,
  controlledTournamentId,
}: PlayerTradingCardProps) {
  const [tab, setTab] = useState<Tab>('all-time');
  const [selectedSeason, setSelectedSeason] = useState<string | null>(null);
  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);

  const isControlled = controlledTab !== undefined;
  const activeTab = isControlled ? controlledTab : tab;

  const { data: seasons = [] } = useQuery({
    queryKey: ['stats-seasons'],
    queryFn: statsApi.getSeasons,
    enabled: !isControlled,
  });

  const { data: tournaments = [] } = useQuery({
    queryKey: ['tournaments'],
    queryFn: tournamentsApi.getAll,
    enabled: !isControlled,
  });

  const sortedSeasons = [...seasons].sort((a, b) => b.localeCompare(a));
  // Controlled: pass exactly what the parent provided (may be null — honour "no filter" intent)
  // Uncontrolled: apply local defaults (first season / first tournament)
  const effectiveSeason = isControlled
    ? controlledSeason ?? null
    : (selectedSeason ?? (sortedSeasons[0] ?? null));
  const effectiveTournamentId = isControlled
    ? controlledTournamentId ?? null
    : (selectedTournamentId ?? (tournaments[0]?.id ?? null));

  const filterParams = {
    tournamentId: activeTab === 'by-tournament' ? effectiveTournamentId ?? undefined : undefined,
    season: activeTab === 'by-season' ? effectiveSeason ?? undefined : undefined,
  };

  const { data: cardStats, isLoading, isFetching } = useQuery({
    queryKey: ['player-detail', 'card-stats', playerId, token ?? 'manager', activeTab, effectiveTournamentId, effectiveSeason],
    queryFn: () =>
      token
        ? playerViewApi.getStats(token, filterParams)
        : playerViewApi.getManagerStats(playerId, filterParams),
  });

  const positionBreakdown = cardStats?.positionBreakdown ?? [];
  const totalMinutes = positionBreakdown.reduce((s, pm) => s + pm.minutes, 0);
  const badges = positionBreakdown
    .map(pm => ({
      position: pm.position,
      pct: totalMinutes > 0 ? Math.round((pm.minutes / totalMinutes) * 100) : 0,
    }))
    .sort((a, b) => {
      const ai = POSITIONS.indexOf(a.position as typeof POSITIONS[number]);
      const bi = POSITIONS.indexOf(b.position as typeof POSITIONS[number]);
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });
  // Tier assignment: sort by pct to rank, then map back to position set
  const byPct = [...badges].sort((a, b) => b.pct - a.pct);
  const primaryPos = byPct[0]?.position ?? null;
  const secondarySet = new Set<string>();
  if (byPct[1]) secondarySet.add(byPct[1].position);
  if (byPct[2]) secondarySet.add(byPct[2].position);
  // Include 4th if very close to 3rd (within 5 pct points)
  if (byPct[3] && byPct[2] && byPct[2].pct - byPct[3].pct < 5) secondarySet.add(byPct[3].position);

  // Fix 4: fallback bg color matches roster avatar — PALETTE[player.id % PALETTE.length]
  const bgClass = PALETTE[player.id % PALETTE.length];

  return (
    <div className="flex flex-col items-center">
      {/* Stats selector row — hidden when filter is controlled externally (grid mode) */}
      {!isControlled && (
        <div className="flex items-center gap-2 mb-4 max-w-[357px] mx-auto">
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
              onValueChange={(v) => setSelectedTournamentId(v ? Number(v) : null)}
            >
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                {tournaments.map(t => <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
        </div>
      )}

      {/* Card container — textured red gradient background */}
      <div
        className={`w-full mx-auto rounded-2xl overflow-hidden border-4 border-red-900 shadow-2xl aspect-[3/4] flex flex-col text-white p-3 ${isControlled ? '' : 'max-w-[357px]'}`}
        style={{
          backgroundImage: [
            'repeating-linear-gradient(45deg, rgba(0,0,0,0.07) 0px, rgba(0,0,0,0.07) 1px, transparent 1px, transparent 7px)',
            'repeating-linear-gradient(-45deg, rgba(0,0,0,0.07) 0px, rgba(0,0,0,0.07) 1px, transparent 1px, transparent 7px)',
            'linear-gradient(135deg, rgb(220,38,38) 0%, rgb(127,29,29) 100%)',
          ].join(', '),
        }}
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
          <div className="w-44 h-44 rounded-xl overflow-hidden border-2 border-red-300 mt-4 flex-shrink-0">
            {player.photoUrl ? (
              <img
                src={player.photoUrl}
                alt={player.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className={`w-full h-full flex items-center justify-center ${bgClass}`}>
                <span className="text-3xl font-bold text-white">{initials(player.name)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Info block — dark translucent frame contrasts with red gradient */}
        <div
          className="px-1 py-2 flex flex-col gap-1 rounded-xl mx-0"
          style={{ backgroundColor: 'rgb(69,10,10)' }}
        >
          <h2 className="text-[21px] font-bold text-white text-center">{player.name}</h2>

          {/* Position badges — tier-based: primary larger+bold-red, secondary warm, tertiary muted */}
          <div className="flex gap-0.5 mt-1 justify-center items-center flex-wrap">
            {badges.length > 0 ? badges.map(b => {
              const isPrimary = b.position === primaryPos;
              const isSecondary = !isPrimary && secondarySet.has(b.position);
              return (
                <div
                  key={b.position}
                  className="flex flex-col items-center rounded-lg"
                  style={isPrimary
                    ? { backgroundColor: 'rgb(153,27,27)', padding: '5px 9px' }
                    : isSecondary
                    ? { backgroundColor: 'rgb(254,243,199)', padding: '4px 6px' }
                    : { backgroundColor: 'rgba(255,255,255,0.12)', padding: '4px 6px' }
                  }
                  aria-label={`${b.position} ${b.pct}% of minutes`}
                >
                  <span
                    className="font-bold leading-tight"
                    style={isPrimary
                      ? { fontSize: 18, color: 'white' }
                      : isSecondary
                      ? { fontSize: 15, color: 'rgb(120,53,15)' }
                      : { fontSize: 15, color: 'rgba(255,255,255,0.5)' }
                    }
                  >{b.position}</span>
                  <span
                    className="leading-tight"
                    style={isPrimary
                      ? { fontSize: 12, color: 'rgb(254,202,202)' }
                      : isSecondary
                      ? { fontSize: 10, color: 'rgb(146,64,14)' }
                      : { fontSize: 10, color: 'rgba(255,255,255,0.4)' }
                    }
                  >{b.pct}%</span>
                </div>
              );
            }) : (
              <span className="text-xs text-red-200">No match data yet</span>
            )}
          </div>
        </div>

        {/* Wave + stats pinned to card bottom */}
        <div className={`mt-auto${isFetching && !isLoading ? ' opacity-50' : ''}`}>
          {/* SVG paints on gradient bg; fill matches stats-row to carve a visible wave edge */}
          <svg
            viewBox="0 0 320 24"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{ display: 'block', width: '100%', height: 24 }}
          >
            <path
              d="M0,24 L0,12 C53,0 107,24 160,12 C213,0 267,24 320,12 L320,24 Z"
              fill="rgb(69,10,10)"
            />
          </svg>
          <div className="flex justify-around px-2 py-3" style={{ backgroundColor: 'rgb(69,10,10)' }}>
            {[
              {
                label: 'GLS',
                value: isLoading ? '—' : (cardStats?.goals ?? 0),
                icon: (
                  <svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="rgb(234,179,8)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="8" cy="8" r="5.5"/>
                    <polygon points="8,5.5 10,6.8 9.2,9 6.8,9 6,6.8" strokeWidth="1"/>
                    <line x1="8" y1="2.5" x2="8" y2="5.5"/>
                    <line x1="13.5" y1="8" x2="10" y2="6.8"/>
                    <line x1="11.2" y1="12.8" x2="9.2" y2="9"/>
                    <line x1="4.8" y1="12.8" x2="6.8" y2="9"/>
                    <line x1="2.5" y1="8" x2="6" y2="6.8"/>
                  </svg>
                ),
              },
              {
                label: 'AST',
                value: isLoading ? '—' : (cardStats?.assists ?? 0),
                icon: (
                  <svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="rgb(234,179,8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 2L5 8h4l-2 6 6-8H9l2-4z"/>
                  </svg>
                ),
              },
              {
                label: 'GP',
                value: isLoading ? '—' : (cardStats?.appearances ?? 0),
                icon: (
                  <svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="rgb(234,179,8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="8" cy="5" r="2.5"/>
                    <path d="M3 14c0-2.8 2.2-5 5-5s5 2.2 5 5"/>
                  </svg>
                ),
              },
            ].map(stat => (
              <div key={stat.label} className="flex flex-col items-center gap-1" role="group" aria-label={`${stat.label}: ${stat.value}`}>
                <div
                  className="flex flex-col items-center justify-center rounded-lg px-4 py-3 gap-0.5 min-w-[54px]"
                  style={{ border: '2px solid rgb(234,179,8)' }}
                >
                  <span className="text-2xl font-bold text-white leading-none">{stat.value}</span>
                  {stat.icon}
                </div>
                <span className="text-sm font-bold uppercase tracking-wide" style={{ color: 'rgb(234,179,8)' }}>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
