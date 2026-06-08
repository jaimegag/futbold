# Phase 41: Card React Implementation - Pattern Map

**Mapped:** 2026-06-08
**Files analyzed:** 1 primary rewrite + 2 consumer verifications
**Analogs found:** 3 / 3 (all strong matches)

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | component (full rewrite) | request-response + conditional rendering | itself (current implementation) | exact — same file, same props, same consumers |

Consumer files (`PlayerDetailPage.tsx`, `CardsPage.tsx`) are read-only verification targets — their call sites must not change.

---

## Pattern Assignments

### `frontend/src/features/player-detail/PlayerTradingCard.tsx` (component, request-response)

**Analog:** Current `frontend/src/features/player-detail/PlayerTradingCard.tsx` — keep every non-visual behavior intact; replace only structure, styling, and layer composition.

---

#### Imports pattern (lines 1–15 of current file — keep verbatim)

```tsx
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
```

No new imports needed. `PALETTE` and `initials` remain. No new npm packages per D-scope.

---

#### Env var pattern — VITE_CARD_TEMPLATE_URL (copy from lines 32–32, same idiom as VITE_TEAM_LOGO_URL)

**Source analog:** `frontend/src/features/player-detail/PlayerTradingCard.tsx` line 32 (existing) and `frontend/src/features/player-view/PlayerViewHeader.tsx` lines 7–8.

Pattern — module-level const, cast to `string | undefined`, evaluated once:

```tsx
// Existing pattern (keep):
const teamLogoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;

// New line to add in same position block:
const cardBgUrl = import.meta.env.VITE_CARD_TEMPLATE_URL as string | undefined;
```

Place both module-level consts before the component function, after imports. This is how every other env var is read in the codebase — `PlayerViewHeader.tsx`, `LoginPage.tsx`, `AppNav.tsx` all follow this exact form.

---

#### Props interface (lines 18–29 of current file — keep verbatim, no additions)

```tsx
type Tab = 'all-time' | 'by-season' | 'by-tournament';

interface PlayerTradingCardProps {
  playerId: number;
  player: { id: number; name: string; jerseyNumber: number; photoUrl: string | null };
  token?: string;
  controlledTab?: Tab;
  controlledSeason?: string | null;
  controlledTournamentId?: number | null;
}
```

---

#### Controlled/uncontrolled state logic (lines 43–83 of current file — keep verbatim)

All TanStack Query logic, `isControlled` derivation, `effectiveSeason`, `effectiveTournamentId`, `filterParams`, and `cardStats` query remain identical. The stats fetching is not changing.

```tsx
const isControlled = controlledTab !== undefined;
const activeTab = isControlled ? controlledTab : tab;
// ... (seasons query, tournaments query, effectiveSeason, effectiveTournamentId) ...
const { data: cardStats, isLoading, isFetching } = useQuery({
  queryKey: ['player-detail', 'card-stats', playerId, token ?? 'manager', activeTab, effectiveTournamentId, effectiveSeason],
  queryFn: () =>
    token
      ? playerViewApi.getStats(token, filterParams)
      : playerViewApi.getManagerStats(playerId, filterParams),
});
```

---

#### Badge tier logic (lines 85–104 of current file — keep verbatim, add slice cap)

The tier derivation logic is unchanged. **Add `.slice(0, 4)` on `byPct` before use** to enforce the badge cap from implementation-constraints.md.

```tsx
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

const byPct = [...badges].sort((a, b) => b.pct - a.pct).slice(0, 4); // hard cap at 4
const primaryPos = byPct[0]?.position ?? null;
const secondarySet = new Set<string>();
if (byPct[1]) secondarySet.add(byPct[1].position);
if (byPct[2]) secondarySet.add(byPct[2].position);
if (byPct[3] && byPct[2] && byPct[2].pct - byPct[3].pct < 5) secondarySet.add(byPct[3].position);
```

Note: `bgClass` line (`const bgClass = PALETTE[player.id % PALETTE.length]`) is **removed** — the new initials fallback uses a CSS gradient, not a Tailwind palette class.

---

#### Filter row (lines 112–142 of current file — keep verbatim)

The Select filter row is unchanged in appearance (D-07). Keep as-is, wrapped in `{!isControlled && (…)}`.

---

#### Card shell — NEW 3-layer structure (replaces lines 144–304)

This is the primary structural change. Replace the single-div card container with a 3-layer absolute stack.

**Shell div** — fixed dimensions, overflow hidden, position relative:

```tsx
<div
  className="relative overflow-hidden flex-shrink-0"
  style={{
    width: '357px',
    height: '476px',
    borderRadius: '16px',
    border: '4px solid #b8b8c8',
    boxShadow: '0 20px 50px rgba(0,0,0,0.75), 0 4px 16px rgba(0,0,0,0.5)',
  }}
>
```

Use inline `style` for all card shell values — `border`, `boxShadow`, `borderRadius`, `width`, `height` — because these are exact design-token values not in Tailwind's default scale. Tailwind arbitrary values like `w-[357px]` are acceptable for width/height; `box-shadow` and `border` with specific rgba are cleaner as inline styles per the pattern already used in this file (lines 148–153, 192–193, 206–210).

---

#### Layer 0 — background (z-index 0, absolute inset-0)

Two states determined by `cardBgUrl`:

**Image state:**
```tsx
<div
  className="absolute inset-0"
  style={{
    zIndex: 0,
    backgroundImage: `url(${cardBgUrl})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }}
/>
```

**Fallback state (no cardBgUrl):**
```tsx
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
```

Use the same `backgroundImage: [].join(', ')` array pattern already used in the current file at lines 148–153.

---

#### Layer 1 — gradient overlay (z-index 1, image state only, conditionally rendered)

Per D-02: render this div only when `cardBgUrl` is set.

```tsx
{cardBgUrl && (
  <div
    className="absolute inset-0 pointer-events-none"
    style={{
      zIndex: 1,
      background: 'linear-gradient(to top, rgba(0,0,0,0.64) 0%, rgba(0,0,0,0.22) 40%, rgba(0,0,0,0) 62%)',
    }}
  />
)}
```

---

#### Layer 2 — content stack (z-index 2, position relative, flex column)

```tsx
<div
  className="relative flex flex-col text-white"
  style={{ zIndex: 2, height: '100%', padding: '12px' }}
>
  {/* Header row */}
  {/* Photo zone wrapper */}
  {/* Name + positions block */}
  {/* Frosted stats panel */}
</div>
```

---

#### Header row (inside Layer 2)

Dimensions from mockup: logo circle 46×46px, jersey number top-right. The current implementation uses `relative` positioning with `absolute` children — keep that approach.

```tsx
<div className="flex items-start justify-between" style={{ height: '52px' }}>
  {/* Team logo — upper left */}
  {teamLogoUrl && (
    <div className="rounded-full overflow-hidden bg-white flex-shrink-0"
         style={{ width: '46px', height: '46px' }}>
      <img src={teamLogoUrl} alt="Team logo" className="h-full w-full object-contain" />
    </div>
  )}
  {!teamLogoUrl && <div style={{ width: '46px' }} />}  {/* spacer to push jersey right */}

  {/* Jersey number — upper right */}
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
```

`textShadow` is always inline style — Tailwind has no text-shadow utility in the default v4 config.

---

#### Photo zone wrapper (inside Layer 2, flex:1)

```tsx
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
```

**Key change from current:** Remove `bgClass` (Tailwind palette class) from the initials fallback div. Use the fixed `linear-gradient(140deg, #7f1d1d 0%, #3a0808 100%)` inline background on the photo zone div itself — it shows through when no photo is present. The `PALETTE` import is no longer needed if initials is the only remaining use; confirm during implementation.

---

#### Name + positions block (inside Layer 2)

```tsx
<div
  style={{
    borderRadius: '12px',
    padding: '8px 10px',
    marginBottom: '8px',
    background: 'rgba(69,10,10,0.65)',
  }}
>
  {/* Player name — length-conditional styling */}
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

  {/* Position badge row — capped at 4 via byPct.slice(0,4) above */}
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
```

---

#### Frosted stats panel (inside Layer 2, loading dim applied here only per D-06)

The `opacity-50` loading dim moves from the outer `mt-auto` wrapper to **only** this stats panel div:

```tsx
<div
  className={isFetching && !isLoading ? 'opacity-50' : ''}
  style={{
    borderRadius: '12px',
    padding: '10px 6px',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    background: 'rgba(0,0,0,0.25)',
    borderTop: '1px solid rgba(184,184,200,0.12)',
  }}
>
  {/* Stat items — see stat box pattern below */}
</div>
```

`backdropFilter` and `WebkitBackdropFilter` must be inline styles — Tailwind's `backdrop-blur-[10px]` does not emit the `-webkit-` prefix reliably and the current file already uses the inline-style pattern for all complex CSS values.

---

#### Stat box pattern (inside stats panel)

```tsx
{[
  {
    label: 'GLS',
    value: isLoading ? '—' : (cardStats?.goals ?? 0),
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
    value: isLoading ? '—' : (cardStats?.assists ?? 0),
    icon: (
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="#b8b8c8"
           strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 2L5 8h4l-2 6 6-8H9l2-4z"/>
      </svg>
    ),
  },
  {
    label: 'GP',
    value: isLoading ? '—' : (cardStats?.appearances ?? 0),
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
```

SVG icons: change `stroke` from `rgb(234,179,8)` → `#b8b8c8`. Size reduced from `20×20` to `16×16` to match the mockup.

---

## Consumer Call Sites — Verified Unchanged

### `PlayerDetailPage.tsx` — two call sites

Manager mode (lines 166–169): passes `playerId` and `player` only (no `controlledTab`).
```tsx
<PlayerTradingCard
  playerId={playerId}
  player={statsQuery.data.player}
/>
```

External/token mode (lines 213–217): adds `token` prop.
```tsx
<PlayerTradingCard
  playerId={playerId}
  player={statsQuery.data.player}
  token={token ?? undefined}
/>
```

Both call sites are unchanged — the new implementation must accept the same props with identical behavior.

### `CardsPage.tsx` — single call site (line 158–164)

Controlled mode: passes all three controlled props.
```tsx
<PlayerTradingCard
  playerId={player.id}
  player={player}
  controlledTab={tab}
  controlledSeason={tab === 'by-season' ? effectiveSeason : null}
  controlledTournamentId={tab === 'by-tournament' ? effectiveTournamentId : null}
/>
```

The wrapping div (`<div key={player.id} className="mx-auto w-full max-w-[357px]">`) will still constrain horizontal position in the grid. Since the card is now fixed `357px` wide, `max-w-[357px]` on the wrapper is redundant but harmless — no change needed in CardsPage.

---

## Shared Patterns

### Inline style vs Tailwind decision rule

**Source:** Observed across `PlayerTradingCard.tsx` (lines 148–153, 193, 206–210, 294), `PlayerViewHeader.tsx` (all layout via Tailwind), `LoginPage.tsx`.

Rule already followed in the codebase:
- **Use inline `style={}` for:** exact rgba color values, text-shadow, box-shadow, backdrop-filter/-webkit-backdrop-filter, exact pixel dimensions not in Tailwind scale, gradient strings
- **Use Tailwind classes for:** layout (flex, grid, items-center, justify-between), spacing (p-3, gap-2), utilities (overflow-hidden, w-full, leading-none), color tokens from the shadcn scale (text-white, text-muted-foreground)

This is the established pattern for the card. Do not introduce Tailwind arbitrary value `text-shadow-*` — use inline style.

### Env var pattern (module-level const)

**Source:** `PlayerTradingCard.tsx` line 32, `PlayerViewHeader.tsx` lines 7–8, `AppNav.tsx` lines 20–21.

```tsx
// Always at module level (outside component function), after imports
const teamLogoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;
const cardBgUrl = import.meta.env.VITE_CARD_TEMPLATE_URL as string | undefined;
```

Cast to `string | undefined`. No default fallback — the component handles the `undefined` state with conditional rendering.

### backgroundImage array join pattern

**Source:** `PlayerTradingCard.tsx` lines 148–153.

For multi-layer gradients, build as an array then `.join(', ')`:
```tsx
style={{
  backgroundImage: [
    'radial-gradient(circle at 40% 32%, #8b1c1c 0%, ...)',
    'repeating-linear-gradient(45deg, ...)',
  ].join(', '),
}}
```

### Loading state pattern

**Source:** `PlayerTradingCard.tsx` line 241 — current `isFetching && !isLoading` already computed.

Per D-06: apply `opacity-50` only to the stats panel div, not the entire card or the `mt-auto` wrapper.

```tsx
// Computed once at top of return block (keep existing):
// isFetching && !isLoading is already available from the useQuery destructure
<div className={isFetching && !isLoading ? 'opacity-50' : ''} style={{ ...statsPanelStyles }}>
```

---

## No Analog Found

None. All patterns have direct codebase analogs:
- Card component: the current `PlayerTradingCard.tsx` is itself the closest analog
- Env var pattern: `PlayerViewHeader.tsx` and `AppNav.tsx`
- Multi-layer background: current card's `backgroundImage` array join (lines 148–153)
- Inline style for design tokens: current card's `style={{ color: 'rgb(234,179,8)' }}` pattern throughout

---

## Metadata

**Analog search scope:**
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` (primary)
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` (consumer)
- `frontend/src/features/cards/CardsPage.tsx` (consumer)
- `frontend/src/features/player-view/PlayerViewHeader.tsx` (env var analog)
- `.claude/skills/sketch-findings-futbold/references/trading-card-design.md` (design contract)
- `.claude/skills/sketch-findings-futbold/references/implementation-constraints.md` (edge case rules)
- `.claude/skills/sketch-findings-futbold/references/photo-zone.md` (photo zone rules)
- `mockup/card-design-phase40.html` (visual ground truth)

**Files scanned:** 8
**Pattern extraction date:** 2026-06-08
