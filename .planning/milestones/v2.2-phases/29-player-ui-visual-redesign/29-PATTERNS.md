# Phase 29: Player UI Visual Redesign - Pattern Map

**Mapped:** 2026-04-18
**Files analyzed:** 3 (2 modified, 1 new inline component)
**Analogs found:** 2 / 3 (1 file has no codebase analog — novel pattern)

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | component | request-response | itself (modify in place) | exact |
| `frontend/src/features/player-view/StatsTab.tsx` | component | transform | `frontend/src/features/stats/PositionBreakdownTable.tsx` | role-match |
| `frontend/src/features/player-view/PositionBars.tsx` (new, may stay inline) | component | transform | `frontend/src/features/stats/PositionBreakdownTable.tsx` | partial — same red-scale opacity logic, different layout |

---

## Pattern Assignments

### `frontend/src/features/player-detail/PlayerTradingCard.tsx` (component, request-response)

**Analog:** itself — this is a direct restyle of the existing component, not a new file.

**Current imports — keep as-is** (lines 1–13):
```tsx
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
```

**`redBadgeStyle()` helper — retain, clamp t minimum to 0.15** (lines 24–33):
```tsx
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
```
Change: clamp `t` at call site — `redBadgeStyle(Math.max(0.15, pctRange === 0 ? 1 : (b.pct - pctMin) / pctRange))` — so badges on the dark red card background stay at least red-200 and never wash out.

**Card outer container — gradient restyle** (line 116, currently):
```tsx
<div className="w-full max-w-xs mx-auto rounded-2xl overflow-hidden border-4 border-slate-500 bg-gradient-to-br from-slate-100 to-slate-200 shadow-2xl aspect-[3/4] flex flex-col text-slate-900 p-3">
```
Replace with:
```tsx
<div
  className="w-full max-w-xs mx-auto rounded-2xl overflow-hidden border-4 border-red-900 shadow-2xl aspect-[3/4] flex flex-col text-white p-3"
  style={{ background: 'linear-gradient(135deg, rgb(185,28,28) 0%, rgb(69,10,10) 100%)' }}
>
```
Rule: use inline `style` with `linear-gradient`, NOT Tailwind `from-*/to-*` gradient classes. Source: CLAUDE.md.

**Jersey number — gold accent** (line 130, currently `text-slate-700`):
```tsx
<span className="absolute right-0 top-0 text-lg font-black text-slate-700 leading-none">
  #{player.jerseyNumber}
</span>
```
Replace with:
```tsx
<span
  className="absolute right-0 top-0 text-lg font-black leading-none"
  style={{ color: 'rgb(234,179,8)' }}
>
  #{player.jerseyNumber}
</span>
```

**Photo border — visibility on dark background** (line 134, currently `border-slate-400`):
```tsx
<div className="w-36 h-36 rounded-xl overflow-hidden border-2 border-slate-400 mt-4 flex-shrink-0">
```
Change `border-slate-400` to `border-red-300`.

**Player name — text color flip** (line 151, currently `text-slate-900`):
```tsx
<h2 className="text-[21px] font-bold text-slate-900 text-center">{player.name}</h2>
```
Change `text-slate-900` to `text-white`.

**Empty badge fallback — text color flip** (line 165, currently `text-slate-400`):
```tsx
<span className="text-xs text-slate-400">No match data yet</span>
```
Change `text-slate-400` to `text-red-200`.

**Divider — remove flat border, add SVG wave** (line 171, currently):
```tsx
<div className="border-t border-slate-300 mx-2 mt-auto" />
```
Replace entirely with (wave fill matches gradient end color `rgb(69,10,10)`):
```tsx
<div className="mt-auto">
  <div className="relative w-full overflow-hidden" style={{ height: 24 }}>
    <svg
      viewBox="0 0 320 24"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <path
        d="M0,12 C53,0 107,24 160,12 C213,0 267,24 320,12 L320,24 L0,24 Z"
        fill="rgb(69,10,10)"
      />
    </svg>
  </div>
</div>
```

**Stats row — dark lower panel + white text** (lines 174–185, currently no background):
```tsx
<div className="flex justify-around px-2 py-3">
  {[
    { label: 'GLS', value: ... },
    ...
  ].map(stat => (
    <div key={stat.label} ...>
      <span className="text-2xl font-bold text-slate-900">{stat.value}</span>
      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{stat.label}</span>
    </div>
  ))}
</div>
```
Add `style={{ backgroundColor: 'rgb(69,10,10)' }}` to the outer `<div>`. Change `text-slate-900` to `text-white`. Change `text-slate-500` to `text-red-200`.

---

### `frontend/src/features/player-view/StatsTab.tsx` (component, transform)

**Analog:** `frontend/src/features/stats/PositionBreakdownTable.tsx`

**Current imports — keep as-is** (line 1):
```tsx
import type { StatsResponse } from '@/api/playerView';
```
No new imports needed if `PositionBars` is kept inline. If extracted to its own file, add:
```tsx
import { PositionBars } from './PositionBars';
```

**Current position breakdown section to replace** (lines 19–33):
```tsx
{data.positionBreakdown.length > 0 ? (
  <div>
    <h3 className="text-sm font-medium mb-2">Position Breakdown</h3>
    <ul className="space-y-1">
      {data.positionBreakdown.map(({ position, minutes }) => (
        <li key={position} className="flex justify-between text-sm">
          <span>{position}</span>
          <span className="text-muted-foreground">{minutes} min</span>
        </li>
      ))}
    </ul>
  </div>
) : (
  <p className="text-sm text-muted-foreground">No position data recorded.</p>
)}
```
Replace the entire block with:
```tsx
<PositionBars positionBreakdown={data.positionBreakdown} />
```
(or inline the component — see PositionBars pattern assignment below)

---

### `frontend/src/features/player-view/PositionBars.tsx` (new component, transform)

**Analog:** `frontend/src/features/stats/PositionBreakdownTable.tsx` — same red-scale opacity computation, different HTML structure (horizontal bars instead of table cells).

**Red-scale opacity formula from analog** (PositionBreakdownTable.tsx lines 46–57):
```tsx
// Scale opacity 10–70 relative to this player's max position
const opacity = pct === 0 ? 0 : Math.round(10 + (pct / maxPct) * 60);
const bgStyle = pct > 0
  ? { backgroundColor: `rgba(239, 68, 68, ${opacity / 100})` }
  : {};
```
Adapt for PositionBars: opacity range is **0.10–0.90** (wider range for progress bars per UI spec — more visual contrast). Formula:
```tsx
const maxMinutes = Math.max(...positionBreakdown.map(p => p.minutes));
const opacity = 0.10 + (minutes / maxMinutes) * 0.80;
// backgroundColor: `rgba(239, 68, 68, ${opacity})`
```

**Full PositionBars component pattern** (new — no exact analog exists):
```tsx
interface PositionBarsProps {
  positionBreakdown: { position: string; minutes: number }[];
}

export function PositionBars({ positionBreakdown }: PositionBarsProps) {
  if (positionBreakdown.length === 0) {
    return <p className="text-sm text-muted-foreground">No position data recorded.</p>;
  }

  const sorted = [...positionBreakdown].sort((a, b) => b.minutes - a.minutes);
  const totalMinutes = sorted.reduce((s, p) => s + p.minutes, 0);
  const maxMinutes = sorted[0].minutes; // already sorted desc

  return (
    <div>
      <h3 className="text-sm font-medium mb-3">Position Breakdown</h3>
      <div className="space-y-2">
        {sorted.map(({ position, minutes }) => {
          const pct = totalMinutes > 0 ? Math.round((minutes / totalMinutes) * 100) : 0;
          const opacity = 0.10 + (minutes / maxMinutes) * 0.80;
          return (
            <div key={position} className="flex items-center gap-2">
              <span className="text-sm font-medium w-12 shrink-0">{position}</span>
              <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: `rgba(239, 68, 68, ${opacity})`,
                  }}
                />
              </div>
              <span className="text-sm font-medium tabular-nums w-10 text-right">{pct}%</span>
              <span className="text-xs text-muted-foreground w-16 text-right">({minutes} min)</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```
Rule: `backgroundColor` is inline `rgba(239,68,68,opacity)` — never `bg-red-*` Tailwind class. Source: CLAUDE.md.

---

## Shared Patterns

### Red-scale opacity (inline style only)
**Source:** `frontend/src/features/stats/PositionBreakdownTable.tsx` lines 53–57
**Apply to:** `PositionBars` fill color, `PlayerTradingCard` position badge t-value clamping
```tsx
// Pattern: opacity computed at runtime from relative position minutes
const opacity = pct === 0 ? 0 : Math.round(10 + (pct / maxPct) * 60);
{ backgroundColor: `rgba(239, 68, 68, ${opacity / 100})` }
```
Note: PositionBars uses wider range (0.10–0.90, not 0.10–0.70) per UI spec for stronger visual contrast in a dedicated bar layout.

### Inline gradient (never Tailwind gradient classes)
**Source:** CLAUDE.md rule, confirmed in UI-SPEC.md
**Apply to:** `PlayerTradingCard` outer container background
```tsx
style={{ background: 'linear-gradient(135deg, rgb(185,28,28) 0%, rgb(69,10,10) 100%)' }}
```

### Non-table avatar fallback
**Source:** `PlayerTradingCard.tsx` line 80
**Apply to:** no change needed — keep as-is
```tsx
const bgClass = PALETTE[player.id % PALETTE.length];
```

---

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `PositionBars` (new component) | component | transform | No horizontal progress bar component exists in the codebase. The red-scale opacity formula is borrowed from `PositionBreakdownTable` but the bar layout is entirely novel. Planner should use UI-SPEC.md layout contract directly. |

---

## Metadata

**Analog search scope:** `frontend/src/features/` (all .tsx files)
**Files scanned:** PlayerTradingCard.tsx, StatsTab.tsx, PositionBreakdownTable.tsx, PlayerAvatar.tsx
**Pattern extraction date:** 2026-04-18
