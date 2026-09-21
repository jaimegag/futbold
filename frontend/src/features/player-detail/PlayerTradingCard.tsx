import { useState, useRef, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toBlob } from 'html-to-image';
import { Share2, Download } from 'lucide-react';
import { initials } from '@/features/roster/PlayerAvatar';
import { playerViewApi } from '@/api/playerView';
import { statsApi } from '@/api/stats';
import { queryKeys } from '@/lib/queryKeys';
import { slugify } from '@/lib/slugify';
import { POSITIONS } from '@/types/player';
import { STATS_FILTER_OPTIONS } from '@/lib/statsFilterOptions';
import { defaultTournamentSelection } from '@/features/stats/StatsPage';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';

type Tab = 'all-time' | 'by-season' | 'by-tournament';

interface PlayerTradingCardProps {
  playerId: number;
  player: { id: number; name: string; jerseyNumber: number; photoUrl: string | null };
  /** Present for external (token-based) users — routes stats fetches to the public endpoint */
  token?: string;
  /** When provided, card uses this tab value and hides its own filter Select row */
  controlledTab?: Tab;
  /** When provided alongside controlledTab='by-season', card uses these seasons; otherwise the card's own selectedSeasons wins */
  controlledSeasons?: string[];
  /** When provided alongside controlledTab='by-tournament', card uses these tournament ids; otherwise the card's own selectedTournamentIds wins */
  controlledTournamentIds?: string[];
  /** When true, renders a "Deactivated" badge in the name block (manager-only, never shown to token viewers) */
  showDeactivated?: boolean;
}


const teamLogoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;
const cardBgUrl = import.meta.env.VITE_CARD_TEMPLATE_URL as string | undefined;


export function PlayerTradingCard({
  playerId,
  player,
  token,
  controlledTab,
  controlledSeasons,
  controlledTournamentIds,
  showDeactivated,
}: PlayerTradingCardProps) {
  const [tab, setTab] = useState<Tab>('by-tournament');
  const [selectedSeasons, setSelectedSeasons] = useState<string[]>([]);
  const [selectedTournamentIds, setSelectedTournamentIds] = useState<string[]>([]);

  // SHARE-01: card image export (D-01..D-07). cardRef is attached ONLY to the
  // 357x476 shell div below — the filter row and the export button itself are
  // structurally outside it, so the exported PNG is the card alone (Pattern 2).
  const cardRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // D-02: offer the native share sheet ONLY on touch-primary devices (phones/
  // tablets), where it's the natural affordance. Desktop browsers also implement
  // navigator.canShare({ files }), but their share sheet has no "save image"
  // path (verified on macOS in 61-04), so on desktop we fall through to a direct
  // download. `(pointer: coarse)` is the primary-input signal for a touch device.
  // The probe File lets us pick the label before the user ever clicks (the real
  // File isn't known until export time). Memoized — device share capability and
  // primary-pointer type don't change within a session, so it need only run once.
  const canShareFiles = useMemo(
    () =>
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches &&
      navigator.canShare({ files: [new File([], 'probe.png', { type: 'image/png' })] }),
    [],
  );

  async function handleExport() {
    if (!cardRef.current) return;
    setExporting(true);
    setExportError(null);
    try {
      // D-03/61-01 spike-locked: pixelRatio 3, no warm-up call needed for this
      // card's asset/font profile. cacheBust:true is REQUIRED — without it the
      // browser's opaque no-cors-cached copies of the Cloudinary background/logo
      // and R2 photo taint the canvas (61-01-SUMMARY.md).
      // Two things make the rounded corners export cleanly:
      // 1. No backgroundColor — html-to-image fills the whole canvas rect before
      //    compositing, so an opaque color painted the transparent triangles
      //    outside the 16px rounded corners (they came out black).
      // 2. style.boxShadow: 'none' — the card's drop shadow is cast behind it and
      //    shows through those transparent corners (light grey at top, darker at
      //    the bottom, following the downward offset). The `style` override applies
      //    to html-to-image's CLONED node only, so the on-screen card keeps its
      //    shadow — only the exported image drops it.
      const blob = await toBlob(cardRef.current, {
        pixelRatio: 3,
        cacheBust: true,
        style: { boxShadow: 'none' },
      });
      if (!blob) throw new Error('Export produced no image data');

      const filename = `${slugify(player.name)}-card.png`;
      const file = new File([blob], filename, { type: 'image/png' });

      if (canShareFiles && navigator.canShare?.({ files: [file] })) {
        try {
          // D-06: files ONLY — no title/text/url, so a token viewer can never
          // re-share their own /players/:id?token= access link.
          await navigator.share({ files: [file] });
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            // User cancelled the share sheet — not an error (D-07).
            return;
          }
          throw err;
        }
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a); // Firefox requires the anchor be in the DOM for click() to work reliably
        a.click();
        document.body.removeChild(a);
        // Defer the revoke so the browser can begin the download before the blob
        // URL is invalidated — a synchronous revoke can truncate the file in some browsers.
        setTimeout(() => URL.revokeObjectURL(url), 0);
      }
    } catch (err) {
      // Distinct failures (tainted canvas, null blob, non-abort share rejection) all
      // surface the same user message; log the real error so prod has a debugging signal.
      console.error('Card export failed:', err);
      setExportError("Couldn't export — try again");
    } finally {
      setExporting(false);
    }
  }

  const isControlled = controlledTab !== undefined;
  const activeTab = isControlled ? controlledTab : tab;

  // D-03: token viewers fetch filter options from the public token endpoints;
  // managers use the session-protected endpoints (unchanged).
  const { data: seasons = [] } = useQuery({
    queryKey: token ? queryKeys.players.viewSeasons(token) : queryKeys.stats.seasons(),
    queryFn: () => (token ? playerViewApi.getSeasons(token) : statsApi.getSeasons()),
    enabled: !isControlled,
  });

  const { data: tournaments = [], isSuccess: tournamentsSuccess } = useQuery({
    queryKey: token
      ? queryKeys.players.viewTournaments(token)
      : queryKeys.players.viewTournamentsManager(playerId),
    queryFn: () => (token ? playerViewApi.getTournaments(token) : playerViewApi.getManagerTournaments(playerId)),
    enabled: !isControlled,
  });

  const sortedSeasons = [...seasons].sort((a, b) => b.localeCompare(a));

  // Seed the default selection exactly once when options first load (self-managed / uncontrolled mode).
  // After seeding, raw selection state is the source of truth — "Clear" empties it.
  const seededTournaments = useRef(false);
  useEffect(() => {
    if (!isControlled && !seededTournaments.current && tournaments.length > 0) {
      setSelectedTournamentIds(defaultTournamentSelection(tournaments));
      seededTournaments.current = true;
    }
  }, [isControlled, tournaments]);

  const seededSeasons = useRef(false);
  useEffect(() => {
    if (!isControlled && !seededSeasons.current && sortedSeasons.length > 0) {
      setSelectedSeasons([sortedSeasons[0]]);
      seededSeasons.current = true;
    }
  }, [isControlled, sortedSeasons]);

  // D-100-05: when this player's played-in tournament list resolves successfully to
  // empty, fall back to the All Time tab (uncontrolled mode only) rather than sitting
  // inert on an unselectable By Tournament with no options. Gated on isSuccess so this
  // never fires against a still-empty pre-fetch array. One-shot per player — reset in
  // the WR-01 effect below so a second player with a non-empty list isn't stranded on
  // a prior player's All-Time fallback tab.
  const seededEmptyTournamentFallback = useRef(false);
  useEffect(() => {
    if (
      !isControlled &&
      !seededEmptyTournamentFallback.current &&
      tournamentsSuccess &&
      tournaments.length === 0
    ) {
      // CR-01: only override the tab the empty list actually made unusable. The filter
      // Select is interactive from first paint, well before this query resolves, so a
      // user can pick By Season during the loading window — reverting them there would
      // swap the stats slice under them. The one-shot ref is consumed either way: this
      // is a first-load default, not a standing rule, so a later deliberate switch back
      // to By Tournament stays put (inert, showing '—') instead of bouncing away.
      if (tab === 'by-tournament') {
        setTab('all-time');
      }
      seededEmptyTournamentFallback.current = true;
    }
  }, [isControlled, tournamentsSuccess, tournaments, tab]);

  // WR-01: when the player/token context changes (card re-used without a full page
  // reload — e.g. the manager cardView toggle between two players), clear the one-time
  // seed guards so the filter defaults re-seed for the new player. Without this the
  // refs stay true and the dropdowns silently fail to populate for the second player.
  useEffect(() => {
    seededTournaments.current = false;
    seededSeasons.current = false;
    seededEmptyTournamentFallback.current = false;
  }, [token, playerId]);

  // Controlled: use parent-provided arrays (may be empty — honours "no filter" / selection state)
  // Uncontrolled: use seeded raw selection state (starts at default, supports clear and multi-add)
  const effectiveTournamentIds = isControlled
    ? (controlledTournamentIds ?? [])
    : selectedTournamentIds;
  const effectiveSeasons = isControlled
    ? (controlledSeasons ?? [])
    : selectedSeasons;

  const isEmptySelection =
    (activeTab === 'by-tournament' && effectiveTournamentIds.length === 0) ||
    (activeTab === 'by-season' && effectiveSeasons.length === 0);

  // Build list params for the player-view stats API — pass ALL selected values
  const filterParams = {
    tournamentIds: activeTab === 'by-tournament' && effectiveTournamentIds.length > 0
      ? effectiveTournamentIds
      : undefined,
    seasons: activeTab === 'by-season' && effectiveSeasons.length > 0
      ? effectiveSeasons
      : undefined,
  };

  const { data: cardStats, isLoading, isFetching } = useQuery({
    queryKey: queryKeys.players.cardStats(
      playerId,
      token,
      activeTab,
      effectiveTournamentIds,
      effectiveSeasons
    ),
    queryFn: () =>
      token
        ? playerViewApi.getStats(token, filterParams)
        : playerViewApi.getManagerStats(playerId, filterParams),
    enabled: !isEmptySelection,
  });

  // True when the player has no stats for the current real filter selection.
  // Distinct from isEmptySelection (no filter chosen — shows '—') and from a
  // player who played but scored 0 (appearances > 0 → real zeros, no muted line).
  const hasNoStats =
    !isLoading &&
    !isEmptySelection &&
    cardStats !== undefined &&
    cardStats.appearances === 0 &&
    cardStats.goals === 0 &&
    cardStats.assists === 0;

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
  // Tier assignment: sort by pct to rank top 4 positions for primary/secondary/tertiary tiers
  const byPct = [...badges].sort((a, b) => b.pct - a.pct).slice(0, 4);
  const primaryPos = byPct[0]?.position ?? null;
  const secondarySet = new Set<string>();
  if (byPct[1]) secondarySet.add(byPct[1].position);
  if (byPct[2]) secondarySet.add(byPct[2].position);
  // Include 4th if very close to 3rd (within 5 pct points)
  if (byPct[3] && byPct[2] && byPct[2].pct - byPct[3].pct < 5) secondarySet.add(byPct[3].position);

  return (
    <div className="flex flex-col items-center">
      {/* Stats selector row — hidden when filter is controlled externally (grid mode) */}
      {!isControlled && (
        <div className="flex items-center gap-2 mb-4 max-w-[357px] mx-auto">
          <Select value={tab} onValueChange={(v) => setTab(v as Tab)}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              {STATS_FILTER_OPTIONS.map(o => (
                <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {tab === 'by-season' && sortedSeasons.length > 0 && (
            <div className="flex-1 min-w-0">
              <MultiSelectDropdown
                fieldLabel="Season"
                options={sortedSeasons.map(s => ({ value: s, label: s }))}
                selected={effectiveSeasons}
                onChange={setSelectedSeasons}
                triggerClassName="w-full"
                maxHeight={200}
              />
            </div>
          )}
          {tab === 'by-tournament' && tournaments.length > 0 && (
            <div className="flex-1 min-w-0">
              <MultiSelectDropdown
                fieldLabel="Tournament"
                options={tournaments.map(t => ({ value: String(t.id), label: t.name }))}
                selected={effectiveTournamentIds}
                onChange={setSelectedTournamentIds}
                triggerClassName="w-full"
                maxHeight={200}
              />
            </div>
          )}
        </div>
      )}

      {/* Card shell — fixed 357x476px, 3-layer absolute-position stack (D-04) */}
      <div
        ref={cardRef}
        className="relative overflow-hidden flex-shrink-0"
        style={{
          width: '357px',
          height: '476px',
          borderRadius: '16px',
          border: '4px solid #b8b8c8',
          boxShadow: '0 20px 50px rgba(0,0,0,0.75), 0 4px 16px rgba(0,0,0,0.5)',
        }}
      >
        {/* Layer 0: background image or fallback gradient (z-index 0) */}
        {cardBgUrl ? (
          <div
            className="absolute inset-0"
            style={{
              zIndex: 0,
              backgroundImage: `url(${cardBgUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              zIndex: 0,
              backgroundImage: [
                'radial-gradient(circle at 40% 32%, #8b1c1c 0%, #560d0d 36%, #2d0606 66%, #0d0101 100%)',
                'repeating-linear-gradient(45deg, rgba(0,0,0,0.032) 0px, rgba(0,0,0,0.032) 1px, transparent 1px, transparent 8px)',
                'repeating-linear-gradient(-45deg, rgba(0,0,0,0.032) 0px, rgba(0,0,0,0.032) 1px, transparent 1px, transparent 8px)',
              ].join(', '),
            }}
          />
        )}

        {/* Layer 1: gradient overlay for legibility — only in image state (D-02) */}
        {cardBgUrl && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              zIndex: 1,
              background: 'linear-gradient(to top, rgba(0,0,0,0.64) 0%, rgba(0,0,0,0.22) 40%, rgba(0,0,0,0) 62%)',
            }}
          />
        )}

        {/* Layer 2: content stack (z-index 2) */}
        <div
          className="relative flex flex-col text-white"
          style={{ zIndex: 2, height: '100%', padding: '12px' }}
        >
          {/* Header row: team logo (upper-left) + jersey number (upper-right) */}
          <div className="flex items-start justify-between" style={{ height: '52px' }}>
            {teamLogoUrl ? (
              <div className="rounded-full overflow-hidden bg-white flex-shrink-0" style={{ width: '46px', height: '46px' }}>
                <img src={teamLogoUrl} alt="Team logo" className="h-full w-full object-contain" />
              </div>
            ) : (
              <div style={{ width: '46px' }} />
            )}
            <span
              style={{
                fontSize: '19px',
                fontWeight: 900,
                lineHeight: 1,
                color: '#b8b8c8',
                textShadow: '0 1px 8px rgba(0,0,0,0.8)',
              }}
            >
              #{player.jerseyNumber}
            </span>
          </div>

          {/* Photo zone wrapper — flex:1 centers the zone vertically */}
          <div className="flex items-center justify-center" style={{ flex: 1, margin: '2px 0' }}>
            <div
              className="overflow-hidden flex-shrink-0 flex items-center justify-center"
              style={{
                width: '176px',
                height: '176px',
                borderRadius: '12px',
                border: '2px solid rgba(184,184,200,0.45)',
                background: 'linear-gradient(140deg, #7f1d1d 0%, #3a0808 100%)',
              }}
            >
              {player.photoUrl ? (
                <img
                  src={player.photoUrl}
                  alt={player.name}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <span style={{ fontSize: '50px', fontWeight: 700, color: 'rgba(255,255,255,0.82)' }}>
                  {initials(player.name)}
                </span>
              )}
            </div>
          </div>

          {/* Name + positions block */}
          <div
            style={{
              borderRadius: '12px',
              padding: '8px 10px',
              marginBottom: '8px',
              background: 'rgba(69,10,10,0.65)',
            }}
          >
            <h2
              className="text-center text-white"
              style={
                player.name.length > 24
                  ? { fontSize: '15px', fontWeight: 700, textShadow: '0 1px 8px rgba(0,0,0,0.85)', whiteSpace: 'normal', wordBreak: 'break-word', marginBottom: '7px' }
                  : { fontSize: '20px', fontWeight: 700, textShadow: '0 1px 8px rgba(0,0,0,0.85)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '7px' }
              }
            >
              {player.name}
            </h2>

            {/* Deactivated badge — rendered only when showDeactivated is true (D-02) */}
            {showDeactivated && (
              <div className="flex justify-center">
                <span
                  style={{
                    display: 'inline-block',
                    color: 'rgba(255,255,255,0.7)',
                    border: '1px solid rgba(255,255,255,0.35)',
                    background: 'rgba(255,255,255,0.08)',
                    borderRadius: '9999px',
                    padding: '2px 8px',
                    fontSize: '10px',
                    fontWeight: 600,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    marginBottom: '7px',
                  }}
                  aria-label="Player status: deactivated"
                >
                  Deactivated
                </span>
              </div>
            )}

            {/* Position badge row — all positions shown; top-4 by pct get primary/secondary tiers */}
            <div className="flex gap-1 justify-center flex-wrap">
              {badges.length > 0 ? badges.map(b => {
                const isPrimary = b.position === primaryPos;
                const isSecondary = !isPrimary && secondarySet.has(b.position);
                return (
                  <div
                    key={b.position}
                    className="flex flex-col items-center"
                    style={{
                      borderRadius: '8px',
                      ...(isPrimary
                        ? { background: '#8b1c1c', padding: '5px 9px' }
                        : isSecondary
                        ? { background: 'rgba(184,184,200,0.18)', padding: '4px 7px' }
                        : { background: 'rgba(255,255,255,0.07)', padding: '4px 7px' }),
                    }}
                    aria-label={`${b.position} ${b.pct}% of minutes`}
                  >
                    <span
                      style={{
                        fontWeight: 700,
                        lineHeight: 1.1,
                        ...(isPrimary
                          ? { fontSize: '17px', color: '#b8b8c8' }
                          : isSecondary
                          ? { fontSize: '14px', color: '#b8b8c8' }
                          : { fontSize: '14px', color: 'rgba(255,255,255,0.4)' }),
                      }}
                    >{b.position}</span>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        lineHeight: 1.1,
                        ...(isPrimary
                          ? { color: 'rgba(184,184,200,0.68)' }
                          : isSecondary
                          ? { color: 'rgba(184,184,200,0.52)' }
                          : { color: 'rgba(255,255,255,0.26)' }),
                      }}
                    >{b.pct}%</span>
                  </div>
                );
              }) : (
                <span className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>No match data yet</span>
              )}
            </div>
          </div>

          {/* Frosted stats panel — dim only here during background refetch (D-06) */}
          <div
            className={isFetching && !isLoading ? 'opacity-50' : ''}
            style={{
              borderRadius: '12px',
              padding: '10px 6px',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              background: 'rgba(0,0,0,0.25)',
              borderTop: '1px solid rgba(184,184,200,0.12)',
            }}
          >
            {/* Stat cells wrapper — dimmed when hasNoStats (D-01) */}
            <div
              className={hasNoStats ? 'opacity-30' : ''}
              style={{ display: 'flex', justifyContent: 'space-around', width: '100%' }}
            >
            {[
              {
                label: 'GLS',
                value: isLoading || isEmptySelection ? '—' : (cardStats?.goals ?? 0),
                icon: (
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="#b8b8c8"
                       strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
                value: isLoading || isEmptySelection ? '—' : (cardStats?.assists ?? 0),
                icon: (
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="#b8b8c8"
                       strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 2L5 8h4l-2 6 6-8H9l2-4z"/>
                  </svg>
                ),
              },
              {
                label: 'GP',
                value: isLoading || isEmptySelection ? '—' : (cardStats?.appearances ?? 0),
                icon: (
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="#b8b8c8"
                       strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="8" cy="5" r="2.5"/>
                    <path d="M3 14c0-2.8 2.2-5 5-5s5 2.2 5 5"/>
                  </svg>
                ),
              },
            ].map(stat => {
              const isTripleDigit = String(stat.value).length >= 3;
              return (
                <div key={stat.label} className="flex flex-col items-center" style={{ gap: '3px' }}
                     role="group" aria-label={`${stat.label}: ${stat.value}`}>
                  <div
                    className="flex flex-col items-center justify-center"
                    style={{
                      borderRadius: '10px',
                      padding: '9px 14px',
                      gap: '2px',
                      minWidth: '56px',
                      border: '2px solid #b8b8c8',
                    }}
                  >
                    <span
                      className="text-white leading-none"
                      style={{ fontSize: isTripleDigit ? '19px' : '25px', fontWeight: 800 }}
                    >
                      {stat.value}
                    </span>
                    {stat.icon}
                  </div>
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: '#b8b8c8',
                    }}
                  >{stat.label}</span>
                </div>
              );
            })}
            </div>
            {/* Empty-state line — only when hasNoStats (D-01) */}
            {hasNoStats && (
              <p
                aria-label="No statistics for this filter selection"
                style={{
                  fontSize: '11px',
                  fontWeight: 500,
                  color: 'rgba(255,255,255,0.38)',
                  letterSpacing: '0.04em',
                  textAlign: 'center',
                  marginTop: '8px',
                  width: '100%',
                }}
              >
                No stats for this selection
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Export control — DOM sibling AFTER the card shell's closing </div>,
          structurally excluded from the html-to-image capture (D-01, Pattern 2). */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-8"
        aria-live="polite"
        disabled={isEmptySelection || isLoading || exporting}
        onClick={handleExport}
      >
        {exporting ? (
          <span className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        ) : canShareFiles ? (
          <Share2 className="h-4 w-4" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        {exporting ? 'Exporting...' : canShareFiles ? 'Share card' : 'Save card'}
      </Button>
      {exportError && (
        <p role="alert" className="text-sm text-destructive mt-2">{exportError}</p>
      )}
    </div>
  );
}
