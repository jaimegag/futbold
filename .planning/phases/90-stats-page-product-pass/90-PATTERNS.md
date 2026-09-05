# Phase 90: Stats Page Product Pass - Pattern Map

**Mapped:** 2026-09-04
**Files analyzed:** 4 (3 modified components + test files)
**Analogs found:** 4 / 4

> Note: UI-SPEC.md rounds several sketch pixel values (e.g. zero-cell treatment stays `0%`
> unchanged, not the sketch's `—` em-dash; spacing rounds to multiples of 4; font-weight collapses
> to a 2-weight 400/700 scale). Where a skill reference CSS pattern below conflicts with UI-SPEC.md,
> **UI-SPEC.md wins** — it is the locked, checker-passed contract. Excerpts from the skill are
> included for CSS/HTML shape, not for literal pixel/color values that UI-SPEC overrides.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `frontend/src/features/stats/AggregateStatsTable.tsx` | component (table) | CRUD-read/request-response | `frontend/src/features/roster/PlayerTable.tsx` | exact (BrandTable + card-stack adoption, same shape) |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | component (matrix/chart) | transform (client-side aggregation) | itself (in-place restyle + new pitch view) — no BrandTable analog applies; segmented-control shape is new | role-match (no existing segmented-control component; hand-rolled per sketch) |
| `frontend/src/features/stats/TopPerformersTable.tsx` | component (stat cards) | transform (client-side aggregation) | `frontend/src/features/roster/PlayerAvatar.tsx` (avatar helpers only) + sketch CSS (`stats-top-performers.md`) | partial — no existing "stat card row" component in codebase; closest structural analog for the truncating-name pattern is `MatchTable.tsx`'s card-stack `<span>` |
| `frontend/src/features/stats/StatsPage.tsx` | container/route | request-response (TanStack Query) | itself, minimal change (composition order/heading unify only) | exact (no restructuring needed beyond consuming the above) |
| `frontend/src/features/stats/AggregateStatsTable.test.tsx` | test | — | `frontend/src/features/match/MatchDetailPage.test.tsx` (negative-assertion pattern, D-12) | exact |
| `frontend/src/features/stats/TopPerformersTable.test.tsx` | test | — | `frontend/src/features/match/MatchDetailPage.test.tsx` (negative-assertion pattern, D-12) | exact |

All analog files verified tracked: `git ls-files` confirmed non-empty for
`components/ui/brand-table.tsx`, `components/SortableHeader.tsx`, `features/roster/PlayerTable.tsx`,
`features/roster/PlayerAvatar.tsx`, `features/match/MatchTable.tsx`,
`features/match/MatchDetailPage.test.tsx`, and all four `features/stats/*.tsx` files being modified.

## Pattern Assignments

### `frontend/src/features/stats/AggregateStatsTable.tsx` (component, CRUD-read)

**Analog:** `frontend/src/features/roster/PlayerTable.tsx` (full `BrandTable` + `md:hidden` card-stack adoption)

**Imports pattern** (`PlayerTable.tsx` lines 1-15):
```typescript
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
} from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { BrandTable } from '@/components/ui/brand-table';
import { useState } from 'react';
```
`AggregateStatsTable.tsx` already imports `useReactTable`/`getCoreRowModel`/`getSortedRowModel`/
`createColumnHelper`/`SortingState` (lines 1-9) — add the `BrandTable` import, drop nothing else
(the `flexRender` import becomes unused once the hand-rolled `<thead>`/`<tbody>` blocks in
`AggregateStatsTable.tsx:82-138` are deleted and replaced by `<BrandTable>`).

**Core BrandTable + card-stack pattern** (`PlayerTable.tsx` lines 46-63, 72-151):
```typescript
<BrandTable
  table={table}
  columnCount={columns.length}
  emptyMessage="No stats available for this filter."   // keep existing copy, UI-SPEC unchanged
  onRowClick={(row) => onRowClick(row.original.playerId, row.original.playerName)}
/>

<div className="md:hidden space-y-2" data-testid="stats-cards">  {/* stats-page-chrome.md uses "stats-cards" */}
  {isEmpty ? (
    <div className="h-24 flex items-center justify-center text-center text-muted-foreground rounded-md border">
      No stats available for this filter.
    </div>
  ) : (
    table.getRowModel().rows.map(row => {
      const stat = row.original;
      return (
        <div
          key={row.id}
          className="bg-white rounded-md border p-3 cursor-pointer"
          onClick={() => onRowClick(stat.playerId, stat.playerName)}
        >
          {/* avatar + name + jersey row, name truncates on inner <span>/<Link>, never the flex row or a <button> */}
          {/* 4-up stat line grid, per stats-page-chrome.md .statline pattern (GP / Goals / Assists / Mins) */}
        </div>
      );
    })
  )}
</div>
```
`BrandTable`'s `onRowClick` prop (see `brand-table.tsx:30-31,76-81`) already adds `cursor-pointer`
and the click handler to `<TableRow>` — do not hand-roll that on the desktop side.

**SortableHeader deletion note:** `AggregateStatsTable.tsx:85-121`'s entire hand-rolled `<thead>`
block (canSort/ariaSort/button/indicator logic) is deleted outright — `BrandTable` renders
`SortableHeader` internally per header (`brand-table.tsx:49-55`); duplicating it is the exact
anti-pattern D-07 calls out.

**Card-stack truncation (D-12 compliance):** Mirror `PlayerTable.tsx:93-102` — the player name is
an inner `<Link>` (this table already navigates via `onRowClick` for breakdown, but per
CLAUDE.md/D-12 the truncating element itself must be a `<span>` or `<Link>`, never the flex row or
a `<button>`):
```typescript
<span className="font-medium text-sm truncate block">{stat.playerName}</span>
```

**Error handling / empty state:** No new error handling — `StatsPage.tsx` gates all three
components at the page level (`isLoading`/`aggregateError`, `StatsPage.tsx:148-151`). The
component's own `data.length === 0` branch stays, just re-copy the message into `BrandTable`'s
`emptyMessage` prop and the mobile empty-state `<div>` (`PlayerTable.tsx:73-76` shape).

---

### `frontend/src/features/stats/PositionBreakdownTable.tsx` (matrix/chart component, transform)

**No direct in-repo analog for the segmented-control or pitch-diagram shapes — these are new.**
Closest existing pattern is the file's own current per-row scaling logic, which is KEPT AS-IS
(D-01/STAT-11: per-row is correct, do not change to global `/100`).

**Existing pattern to preserve exactly** (`PositionBreakdownTable.tsx` lines 39-46, 52-66):
```typescript
const totalMins = player.positionMinutes.reduce((s, pm) => s + pm.minutes, 0);
const pctByPos: Record<string, number> = {};
for (const pm of player.positionMinutes) {
  pctByPos[pm.position] = totalMins > 0 ? (pm.minutes / totalMins) * 100 : 0;
}
const maxPct = Math.max(0, ...Object.values(pctByPos));   // PER-ROW — do not change

const pct = pctByPos[pos] ?? 0;
const opacity = pct === 0 ? 0 : Math.round(10 + (pct / maxPct) * 60);
const bgStyle = pct > 0
  ? { backgroundColor: `rgba(239, 68, 68, ${opacity / 100})` }   // red-500, inline rgba only
  : {};
```
Per UI-SPEC.md "Locked Sketch Decisions", **zero cells stay `0%` on blank background** (unchanged
from production) — do NOT adopt the skill reference's `—` em-dash treatment; that was rejected by
the operator 2026-09-04.

**New segmented-control pattern** (from `.claude/skills/sketch-findings-futbold/references/stats-position-view.md`,
rounded to UI-SPEC.md's spacing/typography scale — 4px/12px padding, not the skill's 5px/11px):
```css
.seg-ctl { display:inline-flex; border:1px solid var(--color-border); border-radius:8px; overflow:hidden; background:#fff; }
.seg-ctl button { font-size:12px; padding:4px 12px; border:0; background:transparent; color:#64748b; }
.seg-ctl button.on { background:#8b1c1c; color:#fdecec; font-weight:700; }
```
Implement as a hand-rolled `<div className="seg-ctl">` + `<button>` pair over local `useState`
(view: `'matrix' | 'pitch'`, value: `'pct' | 'pct-min'`) — UI-SPEC.md explicitly says NOT to
introduce shadcn `Tabs` for this.

**Pitch coordinate map** (`stats-position-view.md`, verbatim — all 14 position codes):
```javascript
const PITCH = {
  GK:[50,92], LCB:[34,78], CB:[50,78], RCB:[66,78], LB:[14,75], RB:[86,75],
  LWB:[12,60], RWB:[88,60], CDM:[50,63], LM:[17,47], CM:[50,47], RM:[83,47],
  CAM:[50,31], ST:[50,14],
};
```

**Pitch dot sizing/labeling** (per-row rule mirrors the matrix, per UI-SPEC "font-size drops from
8.5px to 7px below a 30px dot diameter"):
```javascript
const size  = 21 + (pct / rowMax) * 26;      // px
const alpha = 0.34 + (pct / rowMax) * 0.66;
const fontSize = size < 30 ? 7 : 8.5;        // never omit the label
```

**Truncation on pitch labels:** per `stats-position-view.md`/UI-SPEC row "E2 pitch / long-text" —
`.pitchname` truncates on a block `<div>`, never a flex container or `<button>`. Same negative
pattern as `MatchTable.tsx`'s card-stack `<span>` (see Shared Patterns below).

**Section heading:** unify to `<h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Actual Positions</h2>` (`PositionBreakdownTable.tsx:23-25`'s existing class string is the one kept — do not introduce a new class).

---

### `frontend/src/features/stats/TopPerformersTable.tsx` (stat-card component, transform)

**Analog:** `.claude/skills/sketch-findings-futbold/references/stats-top-performers.md` (CSS/HTML
shape — no in-repo table/card component matches this shape) + `frontend/src/features/roster/PlayerAvatar.tsx`
(avatar color/initials helpers only, per UI-SPEC's explicit instruction not to reuse the
`PlayerAvatar` component itself).

**Avatar helper reuse** (`PlayerAvatar.tsx` lines 4-22):
```typescript
export const PALETTE = [
  'bg-slate-500', 'bg-zinc-500', 'bg-red-500', 'bg-orange-500',
  'bg-amber-500', 'bg-lime-600', 'bg-teal-500', 'bg-cyan-600',
  'bg-sky-500', 'bg-violet-500', 'bg-rose-500', 'bg-indigo-500',
];
export function initials(name: string): string { /* first-letter-of-each-word, max 2, '?' fallback */ }
```
Import `PALETTE`/`initials` from `@/features/roster/PlayerAvatar`; build a small inline 24×24px
`<span>` avatar (NOT the `PlayerAvatar` component — its smallest size is 36px, too big for this
card). Color seed is `player.id % PALETTE.length` (no TanStack row here — UI-SPEC Component
Inventory table, `PlayerAvatar.tsx:39-40` unsigned-modulo convention: `(hash >>> 0) % N`, though
here it's a direct `id % PALETTE.length`, no hashing needed).

**Card row + stat card CSS** (`stats-top-performers.md` lines 45-54, rounded per UI-SPEC to
`padding:16px` and weight 700 not 800):
```css
.cardrow  { display:grid; grid-template-columns:repeat(auto-fit, minmax(240px,1fr)); gap:12px; }
.statcard { background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:16px; }
.statcard .cat   { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.06em; color:#8b1c1c; margin-bottom:10px; }
.statcard .value { font-size:44px; font-weight:700; line-height:1; font-variant-numeric:tabular-nums; }
.statcard .unit  { font-size:12px; color:#64748b; margin-left:8px; }
.names           { display:flex; flex-direction:column; gap:4px; margin-top:8px; }
```

**Name-row truncation pattern — CRITICAL, this is the D-12 negative-assertion target**
(`stats-top-performers.md` lines 57-63):
```css
.who     { display:flex; align-items:center; gap:8px; min-width:0; }
.who .nm { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
```
```html
<span class="who">
  <span class="avatar">NB</span>
  <span class="nm">Nico Brandt</span>   <!-- truncating element: inner span, NEVER the flex .who row -->
</span>
```

**Ties-as-rows (replaces comma-join defect)** — current code to DELETE
(`TopPerformersTable.tsx:22,30`):
```typescript
playerName: topScorers.map(p => p.playerName).join(', '),   // DELETE — this is the defect
```
Replace with: each tied player renders its own `.who` row (own avatar + own truncating `.nm`
span) inside the card's `.names` container — never comma-joined.

**Empty state (new — UI-SPEC Copywriting Contract):**
```typescript
// Replaces today's `if (rows.length === 0) return null;` (TopPerformersTable.tsx:35)
if (rows.length === 0) {
  return (
    <div className="cardrow">
      <div className="statcard">No goals or assists recorded yet.</div>
    </div>
  );
}
```

---

### `frontend/src/features/stats/StatsPage.tsx` (container, request-response)

**No structural change needed** — `StatsPage.tsx:154-161` already composes the three components in
the right order; only prop-shape changes flow through from the three children above. If heading
levels are unified (`<h2>` everywhere per UI-SPEC "Resolved discretion items" #3), that change is
internal to each child component, not `StatsPage.tsx`.

**Existing query/gating pattern to leave untouched** (`StatsPage.tsx` lines 57-87, 148-163):
```typescript
const { data: aggregateStats = [], isLoading, isError: aggregateError } = useQuery({
  queryKey: queryKeys.stats.aggregate(tab, selectedTournamentIds, selectedSeasons),
  queryFn: () => statsApi.getAggregateStats(/* ... */),
  enabled: /* ... */,
});
// ... isEmptySelection ? ... : aggregateError ? ... : isLoading ? ... : (
//   <AggregateStatsTable .../> <TopPerformersTable .../> <PositionBreakdownTable .../>
// )
```

---

### `frontend/src/features/stats/AggregateStatsTable.test.tsx` / `TopPerformersTable.test.tsx` (test, D-12)

**Analog:** `frontend/src/features/match/MatchDetailPage.test.tsx` lines 340-362 — the durable
negative-assertion form.

**Negative structural assertion pattern** (`MatchDetailPage.test.tsx` lines 340-362):
```typescript
const truncEl = /* the element expected to carry `truncate` */;

// 1. Not a <button> — truncate is inert there
expect(truncEl.tagName).not.toBe('BUTTON');
expect(truncEl.closest('button')).toBeNull();

// 2. Not a flex Badge — truncate is inert on inline-flex containers too
expect(truncEl.getAttribute('data-slot')).not.toBe('badge');
const badgeEl = truncEl.closest('[data-slot="badge"]');
// (only assert badgeEl relationships if a Badge ancestor is expected to exist at all)

// 3. Only then, class presence — as confirmation, never as the sole assertion
expect(truncEl.classList.contains('truncate')).toBe(true);
```
Apply this shape to: the `AggregateStatsTable` card-stack player name (assert it is a `<span>`/`<Link>`,
not the flex row div, not a `<button>`), the `TopPerformersTable` `.nm` name span (assert it is not
the `.who` flex container), and the `PositionBreakdownTable` pitch `.pitchname` (assert it is a
block `<div>`, not a flex container).

## Shared Patterns

### Maroon single-definition (`BRAND_TABLE_HEADER_CLASS`)
**Source:** `frontend/src/components/ui/brand-table.tsx` lines 16-20
**Apply to:** `AggregateStatsTable.tsx` (via `BrandTable` adoption — automatic) and any other file
that needs the `#8b1c1c`/`#fdecec` maroon value — always import the constant, never retype the hex.
```typescript
export const BRAND_TABLE_HEADER_CLASS =
  'bg-[#8b1c1c] hover:bg-[#8b1c1c] border-b-0 [&_th]:!text-[#fdecec] [&_th]:font-bold';
export const BRAND_TABLE_ROW_CLASS = 'bg-white [&_td]:py-3';
```

### Truncation — inner non-flex, non-button element only
**Source:** `frontend/src/features/match/MatchTable.tsx` lines 187, 196 (card-stack `<span>`) and
`frontend/src/features/roster/PlayerTable.tsx` lines 93-102 (card-stack `<Link>`)
**Apply to:** every new truncating element this phase introduces — the card-stack player name in
`AggregateStatsTable`, the `.nm` name span in `TopPerformersTable`, and the `.pitchname` label in
`PositionBreakdownTable`'s pitch view. Never a `<button>`, never a bare flex/`Badge` child.
```typescript
// MatchTable.tsx:187
<span className="font-medium text-sm truncate block">{match.opponent}</span>
```

### Card-stack shape (`md:hidden space-y-2`, `data-testid`, `bg-white rounded-md border p-3`)
**Source:** `frontend/src/features/roster/PlayerTable.tsx` lines 72-151
**Apply to:** `AggregateStatsTable`'s new `md:hidden` stack only (`PositionBreakdownTable` and
`TopPerformersTable` do not follow `BrandTable`/card-stack route per D-07 — they get their own
`auto-fit`/`auto-fill` grid shapes instead, per the sketch CSS above).

### Avatar color seed — index vs id
**Source:** `frontend/src/features/roster/PlayerAvatar.tsx` lines 4-8, 39-40; CLAUDE.md "Avatar colors"
**Apply to:** `TopPerformersTable`'s inline avatars (`player.id % PALETTE.length` — no TanStack row
context exists here, so use `id`, never a name hash and never `row.index`).

### Segmented control — hand-rolled, no shadcn Tabs
**Source:** `.claude/skills/sketch-findings-futbold/references/stats-position-view.md` lines 86-94
**Apply to:** `PositionBreakdownTable`'s two toggles (view: Matrix/Pitch; value: `%`/`% + min`).
UI-SPEC.md explicitly forbids introducing `@/components/ui/tabs` for this — plain button-group +
local `useState`.

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| Pitch diagram sub-view (new, inside `PositionBreakdownTable.tsx`) | component (SVG/absolute-positioned diagram) | transform | No existing pitch/field-diagram component in the codebase; built entirely from the sketch's CSS/HTML pattern (`stats-position-view.md` lines 110-119) — no in-repo analog exists for absolutely-positioned dots over an aspect-ratio box |
| Stat-card row (new, inside `TopPerformersTable.tsx`) | component (card grid) | transform | No existing "row of stat cards" component; closest available primitive is plain Tailwind + the sketch's own CSS (`stats-top-performers.md`) |

## Metadata

**Analog search scope:** `frontend/src/features/stats/`, `frontend/src/features/roster/`,
`frontend/src/features/match/`, `frontend/src/components/ui/`, `frontend/src/components/`,
`.claude/skills/sketch-findings-futbold/references/`
**Files scanned:** 13 (stats feature files, roster/match table + avatar analogs, brand-table +
SortableHeader shared components, 3 sketch-findings reference docs)
**Pattern extraction date:** 2026-09-04
