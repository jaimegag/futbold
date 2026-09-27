import { useEffect, useState } from 'react';
import type { PlayerPositionBreakdown } from '@/types/stats';
import type { Position } from '@/types/player';
import { POSITIONS } from '@/types/player';
import { BRAND_ACCENT_ACTIVE_CLASS } from '@/components/ui/brand-table';
import { POSITION_GROUP } from '@/features/roster/PositionBadge';

// Pitch coordinates (x%, y%) for the full 16-code position vocabulary, copied verbatim from
// .claude/skills/sketch-findings-futbold/references/stats-position-view.md. The type annotation
// binds this map to the shared Position union — growing the vocabulary without adding a
// coordinate here fails `npm run build` instead of drifting silently.
const PITCH: Record<Position, readonly [number, number]> = {
  GK: [50, 92],
  LCB: [34, 78],
  CB: [50, 78],
  RCB: [66, 78],
  LB: [14, 75],
  RB: [86, 75],
  CDM: [50, 63],
  LM: [17, 47],
  CM: [50, 47],
  RM: [83, 47],
  CAM: [50, 31],
  LCM: [32, 31],
  RCM: [68, 31],
  LW: [16, 24],
  RW: [84, 24],
  ST: [50, 14],
};

function isPitchPosition(pos: string): pos is Position {
  return Object.prototype.hasOwnProperty.call(PITCH, pos);
}

// D-13: the matrix column order is STATIC and never derived from the data — defense to offense,
// left to right within each band, wingers flanking the striker. This supersedes only the
// ordering clause of D-03; D-03's capping half (never bounded, no "Other" bucket, zero cells
// kept) is unchanged and enforced separately by `presentPositions` below.
//
// D-99-06: rank is DERIVED from POSITIONS (POSITIONS.indexOf) rather than hand-maintained as a
// second list, so the matrix and the picker cannot disagree by construction. D-13 still holds —
// the order stays static and is never derived from minutes magnitude. Accepted cost: this gives
// up the Record<Position, number> compile-time exhaustiveness prompt PITCH (above) still has — a
// future code silently inherits whatever slot it occupies in POSITIONS, rather than failing tsc
// until someone assigns it a rank on purpose.
//
// A position code outside the vocabulary sorts after every known one (T-90-21) — never NaN,
// never undefined, so an unmapped code still renders a column, just last.
function columnRank(position: string): number {
  const idx = POSITIONS.indexOf(position as Position);
  return idx === -1 ? 99 : idx;
}

// G-90-3b: the four position-group RGB triples the pitch dots fill with, lifted verbatim from
// the sketch theme's own position tokens. Deliberately a different value from the matrix's own
// red ramp (rgba(239, 68, 68, …)) — the two ramps answer different questions and are not unified.
const GROUP_RGB: Record<'gk' | 'def' | 'mid' | 'fwd', string> = {
  gk: '202, 138, 4',
  def: '37, 99, 235',
  mid: '22, 163, 74',
  fwd: '220, 38, 38',
};

// Resolves a position's group through the roster's own POSITION_GROUP map (imported, never
// copied) and returns the inline rgba fill for the pitch dot. Falls back to 'mid', matching
// PositionBadge's own fallback for an unknown code (T-90-22) — never rgba(undefined, …).
function dotFill(position: string, alpha: number): string {
  const group = POSITION_GROUP[position] ?? 'mid';
  return `rgba(${GROUP_RGB[group]}, ${alpha})`;
}

// D-15 (G-90-3e): the dot fill is a STATIC alpha — size alone encodes the percentage.
//
// The sketch's `alpha = 0.34 + (pct/rowMax) * 0.66` was authored when these dots were monochrome
// red, where alpha was the only colour channel and genuinely carried the data. G-90-3b made the
// fill group-coloured, which left the ramp doing a second job on top of `size` and pushed the
// label below AA. Measured contrast of the near-black label against the composited fill, at the
// 7-8.5px label size (so AA small text, 4.5:1, is the bar):
//
//   alpha 1.0 (max %):  def 3.90 FAIL | fwd 4.17 FAIL | mid 6.12 | gk 6.86
//   alpha 0.55 (this):  def 8.44      | fwd 7.85      | mid 10.35 | gk 11.14
//
// The failing bubbles were the LARGEST — a player's primary position, the label that matters most.
// Nothing is lost: `size` still encodes the percentage, the % is printed inside dots >= 34px, and
// the tooltip carries exact minutes and percentage.
const DOT_ALPHA = 0.55;

interface PositionBreakdownTableProps {
  data: PlayerPositionBreakdown[];
}

type ViewMode = 'matrix' | 'pitch';
// 109 D-09: exported so the player page's Pitch view (PlayerPitchView.tsx) can drive
// the extracted PositionPitchCard/ValueModeToggle below without re-implementing them.
export type ValueMode = 'pct' | 'pct-min';

// Section-heading literal — byte-identical to TopPerformersTable.tsx's SECTION_HEADING_CLASS
// (90-02-PLAN.md §"Shared section-heading class"). mb-3 lives on the wrapping header row here,
// not on the heading itself, so both files carry the exact same string.
const SECTION_HEADING_CLASS = 'text-sm font-bold text-muted-foreground uppercase tracking-wide';

const SEG_BUTTON_BASE = 'text-xs px-3 py-1 whitespace-nowrap';
const SEG_BUTTON_INACTIVE = 'text-muted-foreground hover:bg-slate-50';
const SEG_BUTTON_ACTIVE = `${BRAND_ACCENT_ACTIVE_CLASS} font-bold`;

function segButtonClass(active: boolean): string {
  return `${SEG_BUTTON_BASE} ${active ? SEG_BUTTON_ACTIVE : SEG_BUTTON_INACTIVE}`;
}

interface PitchViewProps {
  data: PlayerPositionBreakdown[];
  valueMode: ValueMode;
}

// STAT-17 (D-98-06/D-98-08): the phone/desktop split is gated on the VIEWPORT, never the pitch
// card's own container width. PitchView's grid is fluid (`repeat(auto-fill, minmax(168px,1fr))`),
// so a wide desktop window with many players can still produce an individual pitch card in the
// same 168-330px range a phone produces — a container-width gate would misfire there and violate
// the desktop-byte-unchanged requirement. Below this viewport width the phone formula always
// applies; at and above it, the byte-unchanged desktop formula always applies.
const PHONE_MEDIA_QUERY = '(max-width: 639.98px)';

// STAT-17 gap closure (98-03, WR-03): the phone dot/label/value sizing as one exported constant
// set and one exported pure function, so a test can pin the arithmetic directly instead of
// re-deriving magic numbers from rendered output (jsdom cannot resolve a cqw unit anyway). The
// base rose from 12 to 17 so the smallest label clears 7px at the 142px narrowest structurally
// reachable pitch container; the span dropped from 15 to 10 so the largest dot holds at the
// unchanged 27cqw (raising it would push neighbouring dots into covering each other's centres);
// the print threshold moved from 19.6 to 22.1 so the value-print cut point stays at roughly half
// the row maximum instead of doubling the count of dots that print a value. Per D-98-07 the label
// stays a fixed fraction of the dot — no separate absolute px floor. See 98-03-PLAN.md "The
// arithmetic — why these constants" for the full derivation.
//
// The plan's own artifact spec requires both to live in this component file (so the test can
// import them directly), which trips react-refresh/only-export-components — a Vite fast-refresh
// HMR-granularity lint, not a correctness rule. Disabled for just these two exports.
/* eslint-disable react-refresh/only-export-components */
export const PHONE_PITCH_SIZING = {
  dotBaseCqw: 17,
  dotSpanCqw: 10,
  labelRatio: 0.3,
  valueRatio: 0.26,
  valueThresholdCqw: 22.1,
} as const;

export function phonePitchSizing(share: number): {
  dotCqw: number;
  labelCqw: number;
  valueCqw: number;
  showValue: boolean;
} {
  const dotCqw = PHONE_PITCH_SIZING.dotBaseCqw + share * PHONE_PITCH_SIZING.dotSpanCqw;
  return {
    dotCqw,
    labelCqw: dotCqw * PHONE_PITCH_SIZING.labelRatio,
    valueCqw: dotCqw * PHONE_PITCH_SIZING.valueRatio,
    showValue: dotCqw >= PHONE_PITCH_SIZING.valueThresholdCqw,
  };
}
/* eslint-enable react-refresh/only-export-components */

// Reactive by design (D-98-06): a phone rotating between portrait and landscape mid-session is a
// realistic case for a diagram being viewed on a phone, unlike PlayerTradingCard.tsx:72-81's
// device-fixed canShareFiles probe this shape is modeled on. Defaults to false so the desktop
// formula renders before any measurement, and so a server or test environment without
// `matchMedia` degrades to desktop instead of crashing.
function useIsPhoneViewport(): boolean {
  const [isPhone, setIsPhone] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(PHONE_MEDIA_QUERY);
    setIsPhone(mql.matches);
    const handleChange = (event: MediaQueryListEvent) => setIsPhone(event.matches);
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  return isPhone;
}

interface PositionPitchCardProps {
  player: PlayerPositionBreakdown;
  valueMode: ValueMode;
  /** Defaults to true (this file's own PitchView). 109 D-07 sets it false on the player page. */
  showName?: boolean;
  /**
   * Defaults to 'viewport', which this file's own PitchView uses: its 168-330px grid cards keep
   * the STAT-17 viewport gate, so the desktop px formula applies at 640px and wider.
   * 110 D-06: PlayerPitchView sets 'fluid', so its single pitch, capped at 357px, always takes
   * the phone cqw branch regardless of viewport width.
   */
  sizing?: 'viewport' | 'fluid';
}

// 109 D-09: extracted verbatim from PitchView's per-player card body (below) so the player
// page reuses this exact /stats rendering — coordinates, group colours, DOT_ALPHA, desktop
// sizing and the viewport-gated phone sizing — instead of re-implementing it. showName=false
// (109 D-07) drops only the player-name line; the summary line and pitch box are unchanged.
// 110 D-06: or, when a caller passes sizing fluid, the phone sizing at every viewport.
export function PositionPitchCard({ player, valueMode, showName = true, sizing = 'viewport' }: PositionPitchCardProps) {
  const isPhone = useIsPhoneViewport();
  // 110 D-06/D-07: the whole phone branch (dot, label, value and print threshold) switches
  // together. With the default 'viewport' sizing, phoneSizing reduces to exactly isPhone, so
  // /stats' PitchView (which never passes sizing) is unchanged (SC-4).
  const phoneSizing = sizing === 'fluid' || isPhone;
  const totalMins = player.positionMinutes.reduce((s, pm) => s + pm.minutes, 0);
  const entries = player.positionMinutes
    .map(pm => ({
      position: pm.position,
      minutes: pm.minutes,
      pct: totalMins > 0 ? (pm.minutes / totalMins) * 100 : 0,
    }))
    .sort((a, b) => b.pct - a.pct);
  // Row maximum, clamped to 1 so an empty or all-zero row can never divide into NaN.
  const rowMaxPct = entries.length > 0 ? entries[0].pct : 0;
  const denom = rowMaxPct > 0 ? rowMaxPct : 1;
  const topEntry = entries[0];

  return (
    <div className="bg-white border rounded-lg p-3">
      {showName && (
        <div className="truncate block min-w-0 text-[12.5px] font-bold">
          {player.playerName}
        </div>
      )}
      <div className="text-[11px] text-muted-foreground mb-1.5">
        {topEntry
          ? valueMode === 'pct-min'
            ? `${topEntry.position} · ${topEntry.pct.toFixed(0)}% · ${topEntry.minutes}′ / ${totalMins}′`
            : `${topEntry.position} · ${topEntry.pct.toFixed(0)}%`
          : ''}
      </div>
      <div className="relative w-full aspect-[3/4] overflow-hidden rounded-md border bg-slate-50 [container-type:inline-size]">
        <div className="absolute inset-x-0 top-1/2 h-px bg-slate-200" />
        <div className="absolute left-[28%] right-[28%] bottom-0 h-[16%] border border-slate-200 bg-transparent" />
        <div className="absolute left-[28%] right-[28%] top-0 h-[16%] border border-slate-200 bg-transparent" />
        {entries.map(entry => {
          // Skip a position code that isn't a key of PITCH — never destructure a possibly
          // undefined coordinate pair (T-90-06).
          if (!isPitchPosition(entry.position)) return null;
          const [left, top] = PITCH[entry.position];
          // Desktop (D-98-08: byte-unchanged) — kept as separate NUMERIC variables so the
          // phone branch below never compares a unit-suffixed string against a number.
          const size = 21 + (entry.pct / denom) * 26;
          const fontSize = size < 30 ? 7 : 8.5;
          // Phone (D-98-06/D-98-07/D-98-09) — derived from the single exported sizing
          // function (98-03), never shared with the desktop `size`/`fontSize` above.
          const phone = phonePitchSizing(entry.pct / denom);

          const dotDimension = phoneSizing ? `${phone.dotCqw}cqw` : `${size}px`;
          const labelFontSize = phoneSizing ? `${phone.labelCqw}cqw` : `${fontSize}px`;
          const valueFontSize = phoneSizing ? `${phone.valueCqw}cqw` : `${fontSize - 1}px`;
          const showValue = phoneSizing ? phone.showValue : size >= 34;
          const title = `${entry.position}: ${entry.minutes} min (${entry.pct.toFixed(0)}%)`;
          return (
            <div
              key={entry.position}
              className="absolute rounded-full flex flex-col items-center justify-center"
              style={{
                left: `${left}%`,
                top: `${top}%`,
                transform: 'translate(-50%, -50%)',
                width: dotDimension,
                height: dotDimension,
                backgroundColor: dotFill(entry.position, DOT_ALPHA),
              }}
              title={title}
            >
              <span className="font-bold text-foreground leading-none" style={{ fontSize: labelFontSize }}>
                {entry.position}
              </span>
              {showValue && (
                <span
                  className="font-semibold text-foreground leading-none"
                  style={{ fontSize: valueFontSize }}
                >
                  {valueMode === 'pct-min' ? `${entry.minutes}′` : `${entry.pct.toFixed(0)}%`}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 109 D-09: exported so the player page's Pitch view reuses the exact /stats %/% + min
// segmented control, rather than re-implementing it.
export function ValueModeToggle({
  valueMode,
  onChange,
}: {
  valueMode: ValueMode;
  onChange: (mode: ValueMode) => void;
}) {
  return (
    <div className="inline-flex rounded-md border overflow-hidden bg-white">
      <button
        type="button"
        aria-pressed={valueMode === 'pct'}
        className={segButtonClass(valueMode === 'pct')}
        onClick={() => onChange('pct')}
      >
        %
      </button>
      <button
        type="button"
        aria-pressed={valueMode === 'pct-min'}
        className={segButtonClass(valueMode === 'pct-min')}
        onClick={() => onChange('pct-min')}
      >
        % + min
      </button>
    </div>
  );
}

// The phone-width answer (STAT-14/D-09): one labelled-dot pitch card per player, on the same
// per-row scale as the matrix. Never a stacked-bar variant, never a top-N cap, never an
// unlabelled dot — see 90-03-PLAN.md §"Two documented divergences" and the sketch's own
// "What to Avoid" list.
function PitchView({ data, valueMode }: PitchViewProps) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(168px,1fr))] gap-3">
      {data.map(player => (
        <PositionPitchCard key={player.playerId} player={player} valueMode={valueMode} />
      ))}
    </div>
  );
}

export function PositionBreakdownTable({ data }: PositionBreakdownTableProps) {
  const [view, setView] = useState<ViewMode>('matrix');
  const [valueMode, setValueMode] = useState<ValueMode>('pct');

  if (data.length === 0) return null;

  // Derive all positions present in the filtered result — D-03's capping half, unchanged: never
  // bounded, no "Other" bucket. Order is now STATIC per D-13 (columnRank above, derived from
  // POSITIONS per D-99-06), never derived from minutes — a filter change must never reshuffle
  // the header.
  const presentPositions = new Set<string>();
  for (const player of data) {
    for (const pm of player.positionMinutes) {
      presentPositions.add(pm.position);
    }
  }
  const positions = [...presentPositions].sort((a, b) => {
    const rankDiff = columnRank(a) - columnRank(b);
    return rankDiff !== 0 ? rankDiff : a.localeCompare(b);
  });

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h2 className={SECTION_HEADING_CLASS}>Actual Positions</h2>
        <div className="flex flex-wrap gap-2">
          <div className="inline-flex rounded-md border overflow-hidden bg-white">
            <button
              type="button"
              aria-pressed={view === 'matrix'}
              className={segButtonClass(view === 'matrix')}
              onClick={() => setView('matrix')}
            >
              Matrix
            </button>
            <button
              type="button"
              aria-pressed={view === 'pitch'}
              className={segButtonClass(view === 'pitch')}
              onClick={() => setView('pitch')}
            >
              Pitch
            </button>
          </div>
          <ValueModeToggle valueMode={valueMode} onChange={setValueMode} />
        </div>
      </div>

      {view === 'matrix' ? (
        <div className="rounded-lg border bg-white overflow-hidden">
          <div className="overflow-x-auto px-3">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b text-muted-foreground text-xs">
                  <th className="py-2 pr-3 text-left font-medium">Player</th>
                  {positions.map(pos => (
                    <th key={pos} className="py-2 pr-3 text-right font-medium">{pos}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map(player => {
                  // Per-player total minutes
                  const totalMins = player.positionMinutes.reduce((s, pm) => s + pm.minutes, 0);
                  // Map position → pct for this player
                  const pctByPos: Record<string, number> = {};
                  const minsByPos: Record<string, number> = {};
                  for (const pm of player.positionMinutes) {
                    pctByPos[pm.position] = totalMins > 0 ? (pm.minutes / totalMins) * 100 : 0;
                    minsByPos[pm.position] = pm.minutes;
                  }
                  // Max pct in this player's row (for gradient scaling) — PER-ROW, deliberate.
                  // Dividing by a fixed 100 instead is the change the [^stat11] amendment removed.
                  const maxPct = Math.max(0, ...Object.values(pctByPos));

                  return (
                    <tr key={player.playerId} className="border-b last:border-0">
                      <td className="py-2 pr-3 font-medium">{player.playerName}</td>
                      {positions.map(pos => {
                        const pct = pctByPos[pos] ?? 0;
                        const mins = minsByPos[pos] ?? 0;
                        // Scale opacity 10–70 relative to this player's max position
                        const opacity = pct === 0 ? 0 : Math.round(10 + (pct / maxPct) * 60);
                        const bgStyle = pct > 0
                          ? { backgroundColor: `rgba(239, 68, 68, ${opacity / 100})` }  // red-500
                          : {};
                        const title = `${player.playerName} — ${pos}: ${mins} min (${pct.toFixed(0)}%)`;
                        return (
                          <td
                            key={pos}
                            className="py-2 pr-3 text-right tabular-nums"
                            style={bgStyle}
                            title={title}
                          >
                            {pct > 0 ? `${pct.toFixed(0)}%` : '0%'}
                            {valueMode === 'pct-min' && pct > 0 && (
                              <span className="block text-[10px] leading-tight">
                                {mins}&prime;
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <PitchView data={data} valueMode={valueMode} />
      )}
    </div>
  );
}
