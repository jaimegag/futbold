# Phase 76: Match Events Timeline - Pattern Map

**Mapped:** 2026-08-01
**Files analyzed:** 3 (1 new component + its test + 1 sketch) / 2 modified
**Analogs found:** 5 strong matches, all sourced from CONTEXT.md's own anchors and verified by reading the files directly

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/features/match/MatchEventTimeline.tsx` | component | read/transform (client-side sort + grouping over an existing query) | `frontend/src/features/player-view/MatchHistoryTab.tsx` | role-match (list-of-cards, not icon-rail — see caveat below) |
| `frontend/src/features/match/MatchEventTimeline.test.tsx` | test | request-response (render + assert) | `frontend/src/features/roster/PlayerTable.test.tsx` | exact (house test style) |
| `frontend/src/features/match/MatchEventTable.tsx` (modify: delete 214-255, restyle grid, add mobile cards + sticky bar) | component | CRUD (local row state + bulk save) | `frontend/src/features/tournament/LeagueStandingsTable.tsx` (raw-table restyle precedent) + `frontend/src/features/match/MatchTable.tsx` (mobile card-stack precedent) | exact for restyle-in-place; exact for card-stack |
| `frontend/src/features/match/MatchDetailPage.tsx` (modify: toggle at "Match Events" section) | container/page | request-response | `frontend/src/features/cards/CardsPage.tsx` (mode/tab toggle + sticky bar) | role-match |
| sketch (`.planning/phases/76-match-events-timeline/sketch/*.html`) | throwaway asset | n/a | `.planning/phases/75-table-design-rollout/sketch/{tables-desktop,tables-mobile}.html` | exact |

## Verification of CONTEXT.md's cited anchors

All read directly, not assumed:

- `MatchEventTable.tsx:35-36` (props) — confirmed: `squadPlayers: Array<{ playerId; playerName }>`, `allPlayers: Array<{ id; name }>`. Correct.
- `MatchEventTable.tsx:87-88` — confirmed inside `PlayerSelect`: `squadIds = new Set(...)` / `nonSquadPlayers = allPlayers.filter(...)`. Correct.
- `MatchEventTable.tsx:154` (`isOpponentGoal` derivation) — confirmed exact line: `isOpponentGoal: e.eventType === 'GOAL' && !e.isOwnGoal && e.playerId == null && !e.guestPlayerName,`
- `MatchEventTable.tsx:43, 49` (own-goal/opponent-goal nulling in `rowToRequest`) — confirmed: line 43 nulls `playerId` when `isOwnGoal || isOpponentGoal`; line 49 nulls `guestPlayerName` under the same condition.
- **Correction — D-14's `214-260` read-only-branch range is off by ~5 lines.** The `if (!canWrite) { ... }` block actually runs **214-255** (opens at 214, its closing `}` is at 255; the write-branch `return (` starts fresh at 257). Line **262** (`<div className="overflow-x-auto">`, cited separately by D-13) is correctly inside the *write* branch, confirming 255 (not 260) is the true boundary. Planner/executor should delete lines **214-255** verbatim, not 214-260 — deleting through 260 would eat 5 lines of the retained write-branch (`return (` through the empty-state check).
- `MatchDetailPage.tsx:395-417` — confirmed the "Match Events" `<section>` runs **395-407** exactly (header, static description, `<MatchEventTable>` call, closing `</section>`). **The claim "description text at 413-415 already branches on `canWrite`" does NOT apply to this section** — the Match Events description at 398-400 is static text with no `canWrite` branch. Lines 413-415 are inside the **next** section, "Player Stats" (409-418), whose description *does* branch on `canWrite`. This is a citation mismatch worth flagging to the planner: the toggle-hosting section (395-407) has no existing canWrite-branch precedent to imitate in place — the nearest one is 3 lines below it, in a sibling section.
- `types/match.ts:50-65` (`MatchEvent` shape) — confirmed at lines 50-65 exactly.
- `MatchService.java:205-207` (own-goal invariant) — confirmed: line 205 `if (eventType == EventType.GOAL && evtReq.isOwnGoal() && evtReq.playerId() != null) {`, 206 throws 400, 207 is the message continuation "must have null player_id". Accurate.
- `CardsPage.tsx:92` (sticky bar) — confirmed exact: `sticky top-16 z-10 bg-background border-b py-4 -mx-4 px-4 md:-mx-6 md:px-6 mb-6`.

## Pattern Assignments

### `frontend/src/features/match/MatchEventTimeline.tsx` (new component, read-only)

**Best analog:** `frontend/src/features/player-view/MatchHistoryTab.tsx` (50 lines, full file read) — closest *existing* read-only list-of-domain-events component. **Caveat: imperfect fit.** It is a card-per-match list (each `<li>` is a bordered box), not a single-column icon-rail timeline with offset/dimmed entries. Nothing in the codebase currently renders an icon-rail vertical timeline — treat this analog for its **data-shape idioms** (empty state, per-item derived styling, muted secondary line), not its visual layout. The sketch (MATCH-11) is the actual layout source of truth once approved.

**Empty state pattern** (`MatchHistoryTab.tsx:11-13`):
```tsx
if (data.matches.length === 0) {
  return <p className="text-sm text-muted-foreground">No matches recorded yet.</p>;
}
```
Reuse verbatim for the timeline's zero-events case (D-05 requires this to render even for a manager with zero events — no separate empty/non-empty code path beyond this single early return).

**Derived-class-by-value pattern** (`MatchHistoryTab.tsx:4-8`):
```tsx
function resultClass(result: string | null): string {
  if (result === 'W') return 'text-green-600';
  if (result === 'L') return 'text-red-600';
  return 'text-muted-foreground';
}
```
Same shape for D-03's event-type-to-color mapping (amber for cards, red for red card, neutral otherwise) and D-11's dimmed-offset class for opponent/own-goal entries.

**Secondary muted line under a primary line** (`MatchHistoryTab.tsx:30-32`):
```tsx
<p className="text-xs">
  {match.playerGoals} Goals · {match.playerAssists} Assists · {match.playerMinutes} Minutes
</p>
```
Directly reusable shape for D-10's assist sub-line under the scorer (a muted line nested under the primary entry).

**Query source (already the read path for events today):** `MatchEventTable.tsx:136-139`
```tsx
const { data: existingEvents } = useQuery({
  queryKey: queryKeys.matches.events(matchId),
  queryFn: () => matchesApi.getEvents(matchId),
});
```
The timeline should consume this **same query key** (`queryKeys.matches.events(matchId)`) directly rather than re-deriving `EventRow` — it can map straight from `MatchEvent[]` (`types/match.ts:50-65`), which already carries `playerName`/`assistPlayerName`/`playerOutName`/`guestPlayerName` resolved server-side (no need for the `allPlayers`/`squadPlayers` lookup dance `MatchEventTable` does for its editable `<Select>`s — the timeline is read-only, and `MatchEvent` already has names).

**Sort/grouping for D-02 (earliest-first) + D-12 (null-minute last, under a divider):** No existing exact precedent for `sortUndefined: 'last'` in a plain array sort (that convention lives inside TanStack Table's column-sort config on `/matches`, not directly portable). Implement as a plain array sort: partition into `[...withMinute].sort((a,b) => a.minute! - b.minute!)` followed by `[...withoutMinute]`, with a divider element inserted between the two groups only when the second group is non-empty. No shared helper exists for this — write it inline in the new file.

**Icon-by-event-type:** No lucide-icon-by-domain-enum map exists yet anywhere in the codebase (`MatchRowActions.tsx` and `TournamentRowActions.tsx` use lucide icons for *actions* — `Trash2`, `Pencil` — not for *data categories*). This is genuinely new ground; Claude's Discretion per CONTEXT.md governs exact icon choice, gated by the approved sketch.

---

### `frontend/src/features/match/MatchEventTimeline.test.tsx` (new test)

**Analog:** `frontend/src/features/roster/PlayerTable.test.tsx` (229 lines — house style reference, read lines 1-80).

**Render harness pattern** (lines 1-33):
```tsx
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';
import { PlayerTable } from './PlayerTable';
import type { Player } from '@/types/player';

function makePlayer(overrides: Partial<Player> & { id: number; name: string; jerseyNumber: number }): Player {
  return { positions: [], photoUrl: null, active: true, ...overrides };
}

function renderTable(props: Partial<ComponentProps<typeof PlayerTable>> & { players: Player[] }) {
  const handlers = { canWrite: false, onEdit: vi.fn(), /* ... */ ...props };
  render(<MemoryRouter>...</MemoryRouter>);
  return handlers;
}
```
Adapt: a `makeEvent(overrides)` factory building a minimal `MatchEvent`, and a `renderTimeline(events)` wrapper. `MatchEventTimeline` has no router-dependent links, so `MemoryRouter` is likely unnecessary unless it renders inside a page that expects a router context — check before including it.

**CRITICAL — assertion style, confirmed project-wide:** `@testing-library/jest-dom` is **not** configured. Every assertion in `PlayerTable.test.tsx` uses `.toBeTruthy()` / `.toBeNull()` / direct property reads (`.textContent`, `.getAttribute(...)`), e.g. lines 55, 77-78:
```tsx
expect(nameHeader?.querySelector('button')).toBeTruthy();
...
expect(jerseyHeader?.getAttribute('aria-sort')).toBe('ascending');
```
Do **not** write `expect(x).toBeInTheDocument()` — it fails at runtime with "Invalid Chai property: toBeInTheDocument". This is the single highest-value gotcha for this phase's test file.

**Test run command (house convention, not this file specifically):** full-parallel `vitest run` is flaky on this machine — use `--no-file-parallelism` for the true signal before declaring green.

---

### `frontend/src/features/match/MatchEventTable.tsx` (modify — restyle grid + mobile cards + sticky bar)

**Analog 1 (restyle-in-place precedent for D-04's shell):** `frontend/src/features/tournament/LeagueStandingsTable.tsx` (190 lines, full file read). This is the closest precedent for "keep the raw `<table>`/edit-state-machine, but wrap it in the Phase 75 shell classes without adopting `BrandTable`":

**Shell-reuse pattern** (`LeagueStandingsTable.tsx:8, 83-84, 159-161`):
```tsx
import { BRAND_TABLE_HEADER_CLASS } from '@/components/ui/brand-table';
// ...
<div className="overflow-x-auto">
  <div className="min-w-[620px] rounded-md border overflow-hidden bg-white">
    <table className="w-full text-sm border-collapse">
      {/* ... */}
    </table>
  </div>
</div>
```
Header note for D-04: `LeagueStandingsTable` **applies** `BRAND_TABLE_HEADER_CLASS` (maroon) at line 86 — but D-04 explicitly wants **NO maroon header** for the events section. So the pattern to copy from this file is only the **shell wrapper** (`rounded-md border overflow-hidden bg-white`, i.e. `BRAND_TABLE_ROW_CLASS`'s `bg-white` half without the header class), not the header line itself. Import `BRAND_TABLE_ROW_CLASS` (or just its literal value) from `brand-table.tsx:20`, skip `BRAND_TABLE_HEADER_CLASS` entirely for this file.

**`window.confirm()` convention for D-07's dirty-switch guard** (`LeagueStandingsTable.tsx:149`):
```tsx
onClick={() => { if (window.confirm('Remove this team from the standings?')) deleteMutation.mutate(row.standingId!); }}
```
Same convention appears in `MatchesPage.tsx:25`:
```tsx
if (confirm(`Permanently delete match vs "${match.opponent}"? This cannot be undone.`)) {
```
D-07's "switch back from a dirty grid warns and lets the manager choose discard-or-stay" should use the identical `if (window.confirm('...')) { discard-and-switch } ` shape — a single blocking confirm, no custom dialog component (no existing precedent for a two-choice non-confirm dialog for this kind of guard).

**Analog 2 (mobile card-stack conversion, D-13):** `frontend/src/features/match/MatchTable.tsx:163-217` (read directly) and `frontend/src/features/tournament/TournamentTable.tsx:107-157` (read directly) — both are the **exact** Phase 75 precedent for converting a table row into a stacked card below `md`:
```tsx
<div className="md:hidden space-y-2" data-testid="match-cards">
  {isEmpty ? (
    <div className="h-24 flex items-center justify-center text-center text-muted-foreground rounded-md border">
      No matches yet. Create one to get started.
    </div>
  ) : (
    table.getRowModel().rows.map(row => {
      const match = row.original;
      return (
        <div key={row.id} className="bg-white rounded-md border p-3 cursor-pointer" onClick={...}>
          <div className="flex items-center gap-2.5">
            <div className="flex-1 min-w-0">
              <span className="font-medium text-sm truncate block">{match.opponent}</span>
            </div>
            {/* ... */}
          </div>
          <div className="mt-1.5 text-xs text-muted-foreground">{/* metadata line */}</div>
          {canWrite && !hideActions && (
            <div className="flex justify-end mt-2">
              <span onClick={(e) => e.stopPropagation()}>
                <MatchRowActions match={match} size="xs" onDelete={onDelete} />
              </span>
            </div>
          )}
        </div>
      );
    })
  )}
</div>
```
Key transferable shape for D-13: `bg-white rounded-md border p-3` card, a top row for primary content, a muted metadata line below, and (per D-13's spec) full-width form controls + a delete affordance inside the card — MatchEventTable's mobile cards will need live `<Select>`/`<input>` controls inside the card (not static text like MatchTable/TournamentTable's read-only cards), so this is a **structural** analog only, not a literal copy — MatchEventTable's card body must inline the same `Select`/`PlayerSelect`/checkbox controls the desktop grid uses, just full-width and stacked instead of table-cells.

**Defect called out in D-13 — do NOT reproduce it:** `MatchEventTable.tsx:262` today has `overflow-x-auto` with no `min-width` on the child, which squeezes columns instead of scrolling (the exact defect `LeagueStandingsTable` just fixed by moving `min-w-[620px]` onto the inner shell div, per the comment at `LeagueStandingsTable.tsx:78-82`). D-13's fix is the mobile card path entirely replacing horizontal scroll for this section below `md` — not adding a `min-width` to the existing table.

**Icon-button-with-aria-label pattern for the mobile card's delete control (D-13):** `frontend/src/features/match/MatchRowActions.tsx` (35 lines, full file read):
```tsx
const SIZE_CONFIG = {
  sm: { button: 'icon-sm', container: 'gap-1 justify-end' },
  xs: { button: 'icon-xs', container: 'gap-0.5 shrink-0' },
} as const;
// ...
<Button
  variant="ghost"
  size={cfg.button}
  aria-label={`Delete match vs ${match.opponent}`}
  title="Delete"
  className="text-destructive hover:text-destructive hover:bg-destructive/10"
  onClick={() => onDelete(match)}
>
  <Trash2 />
</Button>
```
`MatchEventTable`'s existing remove button (line 410-417) already has `aria-label="Remove event"` — it is **not** a `RowActions`-style extracted component (it is inline), and that's fine to keep inline; just carry the `aria-label` through unchanged when the button moves into the mobile card body. `TournamentRowActions.tsx` (46 lines, full file read) shows the two-button `sm`/`xs` `SIZE_CONFIG` shape if the mobile card ever needs more than one icon action — not needed here since only "Remove event" exists.

**Sticky action bar for D-15:** `frontend/src/features/cards/CardsPage.tsx:92`:
```tsx
<div className="sticky top-16 z-10 bg-background border-b py-4 -mx-4 px-4 md:-mx-6 md:px-6 mb-6">
```
**Read `.planning/milestones/v2.4-phases/33-cards-page-sticky-fix/33-CONTEXT.md` before implementing D-15** (done — full file read, 82 lines). Key facts from that phase, directly load-bearing for D-15:
- The `top-16` (64px) offset is hardcoded and correct **only because `AppNav` is globally `sticky top-0 z-20`** (fixed in that same phase, `AppNav.tsx` root `<nav>`). If `MatchEventTable`'s new sticky bottom bar anchors to the **bottom** of the viewport instead of the top, this offset logic doesn't directly apply — D-15 wants a **bottom** sticky bar (`sticky bottom-0`), which is a different axis than the Phase 33 fix. There is **no existing bottom-sticky precedent anywhere in the codebase** — this is new ground. Reuse only the *pattern shape* (`sticky` + explicit z-index sitting below Radix's `z-50` overlays + `bg-background`/`border-t` for a bottom bar's visual separation), not the literal `top-16` value.
- Z-index ladder established in that phase: `AppNav` z-20, filter/action bars z-10, Radix overlays z-50. The new bottom action bar should follow the same z-10 tier (it's a page-level control bar, not a nav or an overlay).
- `ManagerLayout` in `App.tsx` uses plain body scroll (no `overflow` constraint) — confirmed compatible with `position: sticky` generally; but note MatchEventTable is not a top-level route, it's a section **nested inside** `MatchDetailPage`'s `<div className="px-4 py-6 md:p-6 max-w-3xl mx-auto space-y-8">` — a bottom-sticky bar inside a non-full-height inner container can behave differently than a top-level sticky bar (it will stick to the bottom of its nearest scrolling ancestor's viewport, which here is the whole page since no ancestor sets `overflow`/`height` — should be fine, but worth an explicit visual check on a long match-events list, per Phase 33's own "visual regression check recommended" caution).

---

### `frontend/src/features/match/MatchDetailPage.tsx` (modify — host the toggle at the "Match Events" section)

**Current section, verified exact** (`MatchDetailPage.tsx:395-407`):
```tsx
{/* Match Events */}
<section className="mt-6">
  <h2 className="text-lg font-semibold mb-3">Match Events</h2>
  <p className="text-sm text-muted-foreground mb-3">
    Log goals, cards, and substitutions. Click "Save events" to commit all changes.
  </p>
  <MatchEventTable
    matchId={matchId}
    squadPlayers={squadPlayerOptions}
    allPlayers={allPlayerOptions}
    canWrite={canWrite}
  />
</section>
```
No existing `canWrite`-branch or mode-toggle precedent lives in *this* section today (correcting CONTEXT.md's citation — see "Verification" above); the nearest sibling precedent, "Player Stats" (409-418), does branch its description text on `canWrite` but has no mode toggle either.

**Closest toggle-affordance precedent (D-08, text button swapping label, right-aligned on a header row):** No exact "Edit X" / "Back to Y" text-button precedent exists elsewhere in the codebase for a whole-section mode switch. The two nearest partial analogs:
1. `MatchDetailPage.tsx:214-219` itself — the existing `canWrite && <Button variant="outline" size="sm" onClick={...}><Pencil .../>Edit match</Button>` pattern, right-aligned next to a heading-adjacent row. Reuse this **button styling** (`variant="outline" size="sm"`) but D-08 explicitly wants a **text button**, not icon+label — so drop the `<Pencil>` icon for this one.
2. `CardsPage.tsx`'s tab buttons (lines ~96-109) for a *label-swap on click* interaction shape (`aria-pressed`, conditional className) — structurally closer to a toggle than to a `Button`, but CardsPage's is a persistent multi-tab selector, not a two-state swap-in-place label. Use only for the "conditional label" idea, not the tab visual.

**`canWrite` gating for the toggle control itself (D-08: "a viewer never sees it"):** Straightforward reuse of the existing `useCanWrite()` hook already imported and used throughout `MatchDetailPage.tsx` (line 12, 82): `const canWrite = useCanWrite();` — gate the toggle button with `{canWrite && (...)}` exactly like every other write-affordance in this file (e.g. lines 214, 265).

---

## Shared Patterns

### Sticky positioning (top vs bottom)
**Source:** `CardsPage.tsx:92` + `.planning/milestones/v2.4-phases/33-cards-page-sticky-fix/33-CONTEXT.md`
**Apply to:** `MatchEventTable.tsx`'s new bottom action bar (D-15)
```tsx
<div className="sticky top-16 z-10 bg-background border-b py-4 -mx-4 px-4 md:-mx-6 md:px-6 mb-6">
```
Adapt to `sticky bottom-0 z-10 bg-background border-t ...` for a bottom bar. No bottom-sticky precedent exists yet — treat this as the first one, and re-read the Phase 33 CONTEXT before shipping since that phase exists specifically because a first sticky attempt shipped subtly wrong.

### `window.confirm()` for irreversible/discard actions
**Source:** `MatchesPage.tsx:25`, `LeagueStandingsTable.tsx:149`
**Apply to:** D-07's dirty-grid-switch guard in whichever component owns the toggle state (likely `MatchDetailPage.tsx` or a small wrapper)
```tsx
if (confirm(`...`)) { /* perform the destructive/discard action */ }
```

### Radius-clipped white shell without the maroon header
**Source:** `brand-table.tsx:16-20` (`BRAND_TABLE_ROW_CLASS`) + `LeagueStandingsTable.tsx:83-84` (shell div structure)
**Apply to:** `MatchEventTimeline.tsx`'s outer wrapper (D-04) and `MatchEventTable.tsx`'s restyled grid shell
```tsx
<div className="rounded-md border overflow-hidden bg-white">
  {/* content — no BRAND_TABLE_HEADER_CLASS row */}
</div>
```

### Mobile card-stack (`md:hidden`, `bg-white rounded-md border p-3`)
**Source:** `MatchTable.tsx:170-217`, `TournamentTable.tsx:114-157`
**Apply to:** `MatchEventTable.tsx`'s D-13 mobile cards

### `useCanWrite()` gates every write affordance; a visibility prop only ever removes capability
**Source:** `MatchDetailPage.tsx:82, 214, 265, 392, 405, 417` (used consistently throughout this exact file)
**Apply to:** the toggle button (D-08) and `MatchEventTable`'s retained `canWrite` prop (Claude's Discretion note: keep it as defense-in-depth even though only the manager path reaches it post-D-14)

## No Analog Found

| File/Concern | Role | Data Flow | Reason |
|---|---|---|---|
| Icon-rail vertical timeline with offset/dimmed opponent column | component (layout) | read | No existing component in this codebase renders a single-column icon-rail timeline; `MatchHistoryTab.tsx` is card-per-item, not rail-per-item. The sketch (MATCH-11) is the actual source of truth for this layout — do not force-fit `MatchHistoryTab`'s visual structure. |
| lucide-icon-by-domain-enum mapping (event type → icon/color) | utility | transform | `MatchRowActions`/`TournamentRowActions` use lucide for actions (Trash2, Pencil), not for categorizing domain data. Genuinely new; gated by sketch per Claude's Discretion. |
| Bottom-anchored sticky bar (`sticky bottom-0`) | layout | n/a | Every sticky precedent in the codebase (`AppNav`, `CardsPage` filter bar) anchors to the **top**. No existing bottom-sticky bar to copy structurally — only the general pattern (position + z-index tier + solid background) transfers. |
| Two-choice "discard or stay" non-blocking dialog | component | event-driven | Every precedent in this codebase for a destructive/discard choice is a blocking `window.confirm()`, never a custom two-button dialog. D-07 explicitly says to mirror the `confirm()` convention, so this is confirmed as the right (not a gap) choice, not a missing analog. |

## Metadata

**Analog search scope:** `frontend/src/features/match/`, `frontend/src/features/tournament/`, `frontend/src/features/player-view/`, `frontend/src/features/cards/`, `frontend/src/features/roster/`, `frontend/src/components/ui/brand-table.tsx`, `frontend/src/components/layout/PageShell.tsx`, `.planning/milestones/v2.4-phases/33-cards-page-sticky-fix/`, `.planning/phases/75-table-design-rollout/sketch/`, `backend/src/main/java/com/futbold/match/MatchService.java`
**Files scanned:** 13 read in full or targeted range (MatchEventTable.tsx, MatchDetailPage.tsx, MatchHistoryTab.tsx, brand-table.tsx, types/match.ts, MatchTable.tsx §140-220, TournamentTable.tsx §95-160, LeagueStandingsTable.tsx, MatchRowActions.tsx, TournamentRowActions.tsx, CardsPage.tsx §75-115, 33-CONTEXT.md, PlayerTable.test.tsx §1-80) + 2 grep/line-count passes (MatchService.java own-goal invariant; MatchesPage.tsx confirm() call; sketch dir listing)
**Pattern extraction date:** 2026-08-01
