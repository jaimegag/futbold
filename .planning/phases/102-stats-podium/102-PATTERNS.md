# Phase 102: Stats Podium - Pattern Map

**Mapped:** 2026-09-22
**Files analyzed:** 2 (1 component rewrite, 1 test file extension)
**Analogs found:** 2 / 2 (both are role-match/exact — no analog gaps)

This phase touches exactly one runtime file and its test file — no new files, no new routes, no
backend/API change (confirmed by 102-CONTEXT.md §Phase Boundary and 102-UI-SPEC.md §Scope). The
"closest analog" for the primary file is substantially itself (the existing card chrome, avatar
row, and truncating-span markup survive unchanged); the *new* pieces — the ranked-row grid, the
per-rank "+N more" toggle, and the data-change reset — each have a distinct closest analog
elsewhere in `frontend/src/features/stats/` and `frontend/src/features/roster/`.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|-----------------|---------------|
| `frontend/src/features/stats/TopPerformersTable.tsx` | component | transform (client-side ranking of an already-fetched prop, no fetch/mutation of its own) | itself (pre-phase version, in place) + `frontend/src/features/stats/PositionBreakdownTable.tsx` (toggle button + exported pure-helper shape) + `frontend/src/features/roster/PlayerAvatar.tsx` (avatar colour/initials source) | exact (base file) / role-match (toggle + reset patterns) |
| `frontend/src/features/stats/TopPerformersTable.test.tsx` | test | transform | itself (pre-phase version, 9 tests) | exact |

## Pattern Assignments

### `frontend/src/features/stats/TopPerformersTable.tsx` (component, transform)

**Primary analog: itself, pre-phase** (`frontend/src/features/stats/TopPerformersTable.tsx`, read in full — 95 lines). This file is not being replaced wholesale; large parts of it are load-bearing and must survive byte-identical or near-identical.

**Imports pattern to keep (lines 1-3):**
```typescript
import { avatarColorClass, initials } from '@/features/roster/PlayerAvatar';
import { BRAND_ACCENT_TEXT_CLASS } from '@/components/ui/brand-table';
import type { AggregateStat } from '@/types/stats';
```
Add `useEffect, useState` from `react` for the per-rank expand/collapse state (D-10, D-11, D-12) — see the reset-pattern analog below for the exact shape.

**Constants to keep verbatim (lines 9-15):**
```typescript
// Locked verbatim by UI-SPEC §"Copywriting Contract" — do not reword.
export const TOP_PERFORMERS_EMPTY_COPY = 'No goals or assists recorded yet.';

// Shared section-heading class — byte-identical to PositionBreakdownTable.tsx's <h2> (plan 90-03).
const SECTION_HEADING_CLASS = 'text-sm font-bold text-muted-foreground uppercase tracking-wide';
```
`SECTION_HEADING_CLASS` is asserted byte-identical against `PositionBreakdownTable.tsx:98` by prior-phase comment — do not diverge the string in either file.

**Card shell / empty-state pattern to keep (lines 54-63):**
```typescript
return (
  <div className="mt-6">
    <div className="mb-3">
      <h2 className={SECTION_HEADING_CLASS}>Top Performers</h2>
    </div>
    <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
      {rows.length === 0 ? (
        <div className="bg-white border rounded-lg p-4 transition-shadow hover:shadow-sm">
          <span className="text-sm text-muted-foreground">{TOP_PERFORMERS_EMPTY_COPY}</span>
        </div>
      ) : ( /* ...per-card rendering, replaced per below... */ )}
    </div>
  </div>
);
```
D-08 locks this section unchanged: `data.length === 0` early return, the empty-state card block, the outer `grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3` row, and the card wrapper `bg-white border rounded-lg p-4 transition-shadow hover:shadow-sm`.

**Category label to keep unchanged (line 70, D-08):**
```typescript
<div className={`text-[11px] font-bold uppercase tracking-[0.06em] mb-2.5 ${BRAND_ACCENT_TEXT_CLASS}`}>
  {row.category}
</div>
```
Only the *content* changes (D-07: fixed `'Top Scorers'` / `'Top Assisters'`, no singular branch) — drop the `topScorers.length > 1 ? 'Top Scorers' : 'Top Scorer'` ternary at lines 38/47 entirely.

**Avatar + truncating-name row — copy verbatim per player row (lines 79-86), this is the D-02/D-13 backbone:**
```typescript
<span key={player.playerId} className="flex items-center gap-2 min-w-0">
  <span
    className={`shrink-0 inline-flex items-center justify-center size-6 rounded-full text-white text-[10px] font-bold ${avatarColorClass(player.playerId)}`}
  >
    {initials(player.playerName)}
  </span>
  <span className="truncate block min-w-0 text-sm">{player.playerName}</span>
</span>
```
This is the CLAUDE.md "truncate is inert on button/flex" pattern already correctly implemented here: the truncating node is an **inner `<span>` child**, never the flex row itself and never a `<button>`. Reuse this exact shape for every name row in the new ranked layout (including inside an expanded "+N more" group) — do not move `truncate` onto the flex row or onto the "+N more" button (D-13 explicitly re-states the button prohibition).

**What must change (new work, no direct byte-copy exists pre-phase):**
1. Replace the single "one leader value + tied list" `TopPerformerRow` shape with a ranked list: group by distinct value descending, take the first 3 distinct values, sort players within a rank alphabetically by name (D-09).
2. Replace the `text-[44px]` dominant-numeral block (line 74) with the row-grid shape from UI-SPEC §Spacing Scale: `grid grid-cols-[2rem_2rem_1fr] items-center gap-x-2` per name row, rank marker + value only on a rank's first row, blank spacer cells on subsequent tied rows (UI-SPEC "New layout, concrete values").
3. Add the rank marker column: `<span className="text-sm text-muted-foreground">{ordinal}</span>` where `ordinal` is `1st`/`2nd`/`3rd` (D-04).
4. Add the value column: `<span className="text-lg font-bold tabular-nums">{value}</span>` (D-06) — no unit word (D-05).
5. Add the per-rank "+N more"/"Show less" control — see the `PositionBreakdownTable.tsx` toggle-button analog below for the closest existing button-and-`useState` shape, and the reset-on-data-change analog below for D-12.

---

### Toggle-state pattern (button, useState) — for D-10/D-11 "+N more" / "Show less"

**Analog:** `frontend/src/features/stats/PositionBreakdownTable.tsx` (same directory — closest sibling stats component; also the file `SECTION_HEADING_CLASS` is already pinned against).

**State + plain toggle button (lines 273-274, 297-315):**
```typescript
const [view, setView] = useState<ViewMode>('matrix');
const [valueMode, setValueMode] = useState<ValueMode>('pct');
...
<button
  type="button"
  aria-pressed={view === 'matrix'}
  className={segButtonClass(view === 'matrix')}
  onClick={() => setView('matrix')}
>
  Matrix
</button>
```
This is a segmented two-state toggle; the new control is a single per-rank boolean (expanded/collapsed) rather than a segmented pair, so the shape to copy is narrower: a plain `<button type="button">` with an `onClick` flipping one boolean, styled as muted text per UI-SPEC (`text-xs text-muted-foreground hover:text-foreground`, no shadcn `Button` import — UI-SPEC §Component Inventory explicitly rejects the shadcn `Button` component for this control). Do **not** reuse `segButtonClass`/`SEG_BUTTON_*` — those are the pill/border segmented-control look, not this card's minimal-markup look.

**Per-rank state shape:** since expansion is per rank (D-11) and there are at most 3 ranks per card × 2 cards, a `Record<number, boolean>` keyed by rank index (or by the rank's numeric value, which is already unique per card) is sufficient — no need for an array or a `Set`. Example shape to introduce:
```typescript
const [expandedRanks, setExpandedRanks] = useState<Record<number, boolean>>({});
const toggleRank = (rankKey: number) =>
  setExpandedRanks(prev => ({ ...prev, [rankKey]: !prev[rankKey] }));
```

**Button copy and negative-truncation requirement (D-13, UI-SPEC copy contract):**
```typescript
<button
  type="button"
  className="text-xs text-muted-foreground hover:text-foreground"
  onClick={() => toggleRank(rankValue)}
>
  {expandedRanks[rankValue] ? 'Show less' : `+${hiddenCount} more`}
</button>
```
This button must never carry `truncate` itself (D-13) — it holds short fixed copy (`+{N} more` / `Show less`), never a player name, so there is nothing to truncate; the CLAUDE.md button-truncation trap is avoided by construction here, not by a class choice.

---

### Reset-on-data-change pattern — for D-12 (expansion resets when `data` prop changes)

**Analog:** `frontend/src/features/roster/PlayerForm.tsx` (Dialog reset pattern named directly in CLAUDE.md §"Form Patterns" — "Dialog reset: Always include `open` in the `useEffect` dependency array...").

**Pattern (lines 1, 49-56):**
```typescript
import { useEffect, useRef } from 'react';
...
useEffect(() => {
  if (editingPlayer) {
    form.reset({
      name: editingPlayer.name,
      jerseyNumber: editingPlayer.jerseyNumber,
      positions: editingPlayer.positions,
      ...
```
The transferable shape is "an effect keyed on the prop that signals a new context resets local UI state" — here the trigger is `data` (the `aggregateStats` array from `StatsPage`) rather than a dialog's `open` boolean. Apply as:
```typescript
useEffect(() => {
  setExpandedRanks({});
}, [data]);
```
`StatsPage.tsx:177` passes `aggregateStats` from a `useQuery` result — a new tournament/season filter selection produces a new query result (and typically a new array reference) whenever the filter changes, which is exactly the D-12 trigger ("tournament or season filter change"). This is simpler than the Dialog's conditional-populate effect (there is no "editing vs. add" branch to mirror) — copy only the "effect + dependency array" shape, not the `form.reset(...)` call itself.

**Discretion note (CONTEXT §Claude's Discretion):** a `key`-based remount (keying a per-card subcomponent on a stable digest of `data`) is a valid alternative to this effect and was considered — the effect form is recommended because it requires no new subcomponent split and is the same shape CLAUDE.md already documents as this codebase's standard reset idiom.

---

### Pure-helper extraction pattern (optional, CONTEXT §Claude's Discretion: "whether the ranking logic is extracted into a pure helper for unit testing")

**Analog:** `frontend/src/features/stats/PositionBreakdownTable.tsx` lines 136-158 — `PHONE_PITCH_SIZING` constant + `phonePitchSizing()` pure function, exported alongside the component from the *same file* (not a separate `utils.ts`), specifically so a test can import the arithmetic directly:
```typescript
/* eslint-disable react-refresh/only-export-components */
export const PHONE_PITCH_SIZING = { ... } as const;

export function phonePitchSizing(share: number): { ... } {
  ...
}
/* eslint-enable react-refresh/only-export-components */
```
The `eslint-disable react-refresh/only-export-components` bracket is required *only* if a second export is added alongside the component export — it is Vite's fast-refresh HMR-granularity lint, not a correctness rule (comment at `PositionBreakdownTable.tsx:132-135` explains this exactly). If the phase extracts a `rankPlayers(data, statKey)`-shaped pure function, mirror this exact placement (co-located in `TopPerformersTable.tsx`, not a new file) and this exact eslint-disable bracket. `102-CONTEXT.md`'s Reusable Assets section names `TopPerformersTable.tsx` as "the only file whose rendering changes" — a separate `utils.ts` would be a scope expansion beyond what CONTEXT anticipates, so co-location is the recommended default, not just the tested analog.

---

## Shared Patterns

### Truncation (CLAUDE.md §"UI Components")
**Source:** `frontend/src/features/stats/TopPerformersTable.tsx:85` (pre-phase, already correct)
**Apply to:** every player-name row in the new ranked layout, including expanded "+N more" rows
```typescript
<span className="truncate block min-w-0 text-sm">{player.playerName}</span>
```
Never put `truncate` on the flex/grid row, never on the "+N more"/"Show less" `<button>`. Tests must assert the negative first (see Testing pattern below) before asserting class presence — this is not optional stylistic advice, it is the literal cause of two prior shipped defects (G-82-B, Phase 87 CR-01) cited in CLAUDE.md.

### Avatar colour (CLAUDE.md §"UI Components", WR-01)
**Source:** `frontend/src/features/roster/PlayerAvatar.tsx:33-35`
```typescript
export function avatarColorClass(id: number): string {
  return PALETTE[(id >>> 0) % PALETTE.length];
}
```
**Apply to:** every avatar rendered in the new ranked rows (every rank, not just rank 1) — call `avatarColorClass(player.playerId)` and `initials(player.playerName)`, never re-derive `PALETTE[...]` inline. D-02 explicitly extends this to every rank, not just today's single-leader row.

### Section heading (byte-identical across stats cards)
**Source:** `frontend/src/features/stats/TopPerformersTable.tsx:15` / `frontend/src/features/stats/PositionBreakdownTable.tsx:98`
```typescript
const SECTION_HEADING_CLASS = 'text-sm font-bold text-muted-foreground uppercase tracking-wide';
```
Unchanged by this phase (D-08) — keep the string byte-identical in `TopPerformersTable.tsx`.

### Testing — assert the negative before the positive (CLAUDE.md §"UI Components")
**Source:** `frontend/src/features/stats/TopPerformersTable.test.tsx` Test 8 (lines 117-139, pre-phase)
```typescript
const nameEl = screen.getByText(longName);
expect(nameEl.tagName).toBe('SPAN');
expect(nameEl.tagName).not.toBe('BUTTON');
expect(nameEl.closest('button')).toBeNull();
expect(nameEl.getAttribute('data-slot')).not.toBe('badge');

const flexRow = nameEl.parentElement!;
expect(Array.from(flexRow.classList)).toContain('flex');
expect(Array.from(nameEl.classList)).not.toContain('flex');

// Only then, class presence — as confirmation, never as the sole assertion.
expect(nameEl.classList.contains('truncate')).toBe(true);
```
**Apply to:** any new test asserting truncation on the ranked-row name spans, and to a new test asserting the "+N more" control is a real `<button>` (D-13) rather than a styled `<span>` — assert `tagName === 'BUTTON'` and that it carries no `truncate` class, mirroring this same "identity first, class second" order.

**Test 9 pattern** (`TopPerformersTable.test.tsx:146-162`) — avatar colour sourced from the shared helper, never hardcoded — extend the same loop shape to cover all 3 ranks, not just one tied group.

**Tests requiring rewrite, not extension** (per D-07/D-01):
- Test 1 (`renders singular labels...`) — D-07 removes the singular/plural flip entirely; this test's premise (`'Top Scorer'`/`'Top Assister'` singular) is invalidated. Rewrite to assert the fixed plural titles `'Top Scorers'`/`'Top Assisters'` render regardless of tie count (CONTEXT §D-07: "the existing 'renders singular labels' test changes accordingly").
- Tests 2, 3, 4, 7 reference `'Top Scorer'`/`'Top Assister'` singular strings (lines 63, 65, 76-77) — every such assertion must flip to the plural form.

## No Analog Found

None. Both files in scope have a strong, exact analog (the pre-phase version of themselves) plus role-matched analogs for every net-new UI piece (toggle button, reset-on-change, pure-helper extraction). No file in this phase requires falling back to RESEARCH.md-style abstract guidance — there is no RESEARCH.md for this phase (research was skipped by the user per phase directory contents), and none was needed given the strength of in-repo analogs.

## Metadata

**Analog search scope:** `frontend/src/features/stats/`, `frontend/src/features/roster/` (PlayerAvatar.tsx, PlayerForm.tsx)
**Files scanned:** `TopPerformersTable.tsx`, `TopPerformersTable.test.tsx`, `PositionBreakdownTable.tsx`, `PlayerAvatar.tsx`, `PlayerForm.tsx`, `StatsPage.tsx` (integration point only, not modified)
**Pattern extraction date:** 2026-09-22
**Git-tracked verification:** all five analog paths confirmed via `git ls-files` (no gitignored-mirror substitution needed).
