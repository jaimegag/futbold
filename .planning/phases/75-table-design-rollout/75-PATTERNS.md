# Phase 75: Table Design Rollout - Pattern Map

**Mapped:** 2026-07-28
**Files analyzed:** 15 (2 new shared components + 13 modified/existing)
**Analogs found:** 15 / 15 (one file, `LeagueStandingsTable.tsx`, is explicitly its own analog per D-10/D-11 — restyle in place, no shared-component adoption)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|-----------------|---------------|
| `frontend/src/components/ui/brand-table.tsx` (new, name at Claude's discretion — D-01) | component (table wrapper) | request-response (render-only) | `frontend/src/features/roster/PlayerTable.tsx` lines 58–101 (desktop) + `components/ui/table.tsx` | exact (extraction source) |
| `frontend/src/components/layout/PageShell.tsx` (new, name at Claude's discretion — D-03) | component (layout wrapper) | request-response (render-only) | `frontend/src/features/roster/RosterPage.tsx` lines 85–124 | exact (extraction source) |
| `frontend/src/features/roster/PlayerTable.tsx` | component (table) | CRUD (render list + row actions) | itself (refactor target, D-02) | exact — becomes consumer of new `brand-table` |
| `frontend/src/features/roster/RosterPage.tsx` | component (page) | CRUD | itself (refactor target, D-02/D-03) | exact — becomes consumer of new `PageShell` |
| `frontend/src/features/match/MatchTable.tsx` | component (table) | CRUD | `frontend/src/features/roster/PlayerTable.tsx` | role-match (restyle + add card-stack) |
| `frontend/src/features/match/MatchesPage.tsx` | component (page) | CRUD | `frontend/src/features/roster/RosterPage.tsx` | role-match (apply shell) |
| `frontend/src/features/tournament/TournamentTable.tsx` | component (table) | CRUD | `frontend/src/features/roster/PlayerTable.tsx` | role-match (restyle + add card-stack) |
| `frontend/src/features/tournament/TournamentPage.tsx` | component (page) | CRUD | `frontend/src/features/roster/RosterPage.tsx` | role-match (apply shell) |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | component (page) | CRUD (delete hand-rolled table, mount `<MatchTable>`) | `frontend/src/features/roster/RosterPage.tsx` (shell) + `frontend/src/features/match/MatchTable.tsx` (table replacement) | exact (D-06 replacement) |
| `frontend/src/features/tournament/LeagueStandingsTable.tsx` | component (table, raw `<table>`, inline-edit) | CRUD (inline edit + add/delete rows) | itself — restyle in place only (D-10/D-11); do NOT adopt shared components | n/a by design |
| `frontend/src/features/stats/StatsPage.tsx` | component (page, shell-only) | request-response | `frontend/src/features/roster/RosterPage.tsx` (shell only, not table) | partial (shell only, D-04) |
| `frontend/src/features/cards/CardsPage.tsx` | component (page, shell-only) | request-response | `frontend/src/features/roster/RosterPage.tsx` (shell only, not table) | partial (shell only, D-04) |
| `frontend/src/features/import/ImportPage.tsx` | component (page, shell-only) | request-response | `frontend/src/features/roster/RosterPage.tsx` (shell only, not table) | partial (shell only, D-04) |
| `frontend/src/features/match/MatchTable.test.tsx` | test | n/a | itself (extend, don't replace — add card-stack + column-visibility-prop cases) | exact |
| `frontend/src/features/tournament/TournamentTable.test.tsx` | test | n/a | itself (extend — add card-stack cases) | exact |
| `frontend/src/features/roster/PlayerTable.test.tsx` | test | n/a | itself — regression net for D-02 byte-identical refactor | exact |
| `frontend/src/features/tournament/TournamentDetailPage.test.tsx` | test | n/a | itself — v3.5 section-order assertions MUST keep passing unmodified after D-06 | exact (regression guard, do not relax) |

## Pattern Assignments

### `frontend/src/components/ui/brand-table.tsx` (new shared table shell, D-01)

**Analog:** `frontend/src/features/roster/PlayerTable.tsx` (desktop block, lines 58–101) wrapping `frontend/src/components/ui/table.tsx`

**What to extract verbatim (the maroon-header + radius-clipped shell):**
```tsx
// PlayerTable.tsx lines 58-72 — desktop wrapper + maroon header row
<div className="hidden md:block overflow-x-auto">
  <div className="rounded-md border overflow-hidden">
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map(headerGroup => (
          <TableRow
            key={headerGroup.id}
            className="bg-[#8b1c1c] hover:bg-[#8b1c1c] border-b-0 [&_th]:!text-[#fdecec] [&_th]:font-bold"
          >
            {headerGroup.headers.map(header => (
              <SortableHeader key={header.id} header={header} />
            ))}
          </TableRow>
        ))}
      </TableHeader>
```

**Data-row convention to extract** (lines 81–96 — the inactive-dimming convention, generalize `!row.original.active` to a prop e.g. `isDimmed(row)` or a `rowClassName` callback so `MatchTable`/`TournamentTable` can reuse it without an `active` field):
```tsx
table.getRowModel().rows.map(row => (
  <TableRow
    key={row.id}
    className={
      !row.original.active
        ? 'opacity-60 bg-muted/30 [&_td]:py-3'
        : 'bg-white [&_td]:py-3'
    }
  >
```

**Empty-state cell pattern** (lines 74–79):
```tsx
<TableRow>
  <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
    No players yet. Add your first player.
  </TableCell>
</TableRow>
```

**Note (D-01 shape decision, Claude's discretion):** the roster's structure interleaves `useReactTable`/columns (feature-specific) with the shell markup (shared). The extraction boundary should be the *shell only* — a `<BrandTable>` wrapping `<Table>`, a `<BrandTableHeader>` wrapping `<TableHeader>`+the maroon `<TableRow>` class, so callers still build their own `useReactTable` instance and columns and pass `headerGroups`/`rows`/`columns.length` in, matching D-01's explicit rejection of "bare class constants" and "per-table copy-paste."

**SortableHeader is untouched** — `frontend/src/components/SortableHeader.tsx` (full file, 42 lines) already renders inside `TableHead`/`th` with `aria-sort` and a `button`; it is consumed as-is by header-row rendering in all three tables and must keep working through the restyle (do not fork it).

---

### `frontend/src/components/layout/PageShell.tsx` (new shared page shell, D-03)

**Analog:** `frontend/src/features/roster/RosterPage.tsx` lines 85–124 (background/max-width/title, all three render branches: loading, error, success)

**Background + max-width shell** (lines 85–91, 103–105):
```tsx
<div className="min-h-screen bg-[#f8fafc] px-4 py-6 md:p-6">
  <div className="max-w-5xl mx-auto text-muted-foreground">Loading roster...</div>
</div>
```
```tsx
<div className="min-h-screen bg-[#f8fafc] px-4 py-6 md:p-6">
  <div className="max-w-5xl mx-auto space-y-4">
    ...
  </div>
</div>
```

**Maroon-underlined title** (lines 108–111):
```tsx
<h1 className="text-2xl font-bold inline-block border-b-[3px] border-[#8b1c1c] pb-1">
  Roster
</h1>
```

**D-05 — max-width is a prop, not hardcoded:** `RosterPage`/`TournamentPage`/`StatsPage`/`CardsPage` use `max-w-5xl`; `MatchesPage` uses `max-w-6xl` (current line 48: `<div className="p-6 max-w-6xl mx-auto space-y-4">`); `ImportPage` uses a different pattern entirely (`container mx-auto px-6 py-8`, line 17) — normalize to the shell's prop-driven max-width, but D-05 says nothing narrower than today, so `/matches` must pass `max-w-6xl` explicitly.

**Watch-out (flagged in CONTEXT.md code_context):** `MatchesPage.tsx` (lines 33–45) and `TournamentPage.tsx` (lines 42–54) currently return bare `<div className="p-6 text-muted-foreground">...</div>` / `<div className="p-6 text-destructive">...</div>` for loading/error — these do NOT have the shell background and will flash unstyled on load unless brought in line with RosterPage's loading/error branches (lines 85–101), which wrap loading/error text in the same `min-h-screen bg-[#f8fafc]` + `max-w-5xl mx-auto` shell.

**D-04 — shell-only pages, whether title is rendered by the shell or slotted in (Claude's discretion):**
- `StatsPage.tsx` line 95: `<div className="px-4 py-6 md:p-6 max-w-4xl mx-auto">` + line 96 `<h1 className="text-2xl font-bold mb-6">Stats</h1>` — swap outer div for `PageShell` (max-w-4xl), keep everything inside (tabs, tables) completely untouched.
- `CardsPage.tsx` lines 71–92: three near-identical `<div className="px-4 py-6 md:p-6 max-w-6xl mx-auto">` blocks (loading/error/success) each with `<h1 className="text-2xl font-bold mb-4">Squad Cards</h1>` — same swap, max-w-6xl, leave the sticky filter bar and card grid untouched.
- `ImportPage.tsx` line 17: `<div className="container mx-auto px-6 py-8">` + line 19 `<h1 className="text-2xl font-semibold">CSV Import</h1>` — swap for `PageShell`; `ImportHistoryTable`/`ImportPreviewTable` (TBL-F2, deferred) keep their current styling untouched.

---

### `frontend/src/features/roster/PlayerTable.tsx` (refactor onto shared components, D-02)

**Analog:** itself. The refactor must be byte-identical render output — `PlayerTable.test.tsx` (full file, 229 lines) is the regression net; every existing `getByRole`/`getByTestId` assertion (columnheader `aria-sort`, `roster-cards` testid, `opacity-60 bg-muted/30` dimming class, icon-button `aria-label`s) must keep passing unmodified.

**Mobile card-stack markup to keep verbatim** (lines 110–189) — this is the reference D-13/D-15/D-18 pattern other tables' cards must match structurally:
```tsx
<div className="md:hidden space-y-2" data-testid="roster-cards">
  ...
  <div className={!player.active ? 'opacity-60 bg-muted/30 rounded-md border p-3' : 'bg-white rounded-md border p-3'}>
    <div className="flex items-center gap-2.5">
      {/* avatar/leading visual, then name+meta flex-1, then row actions */}
```
The `PlayerRowActions` `size="xs"` slot in the card top row (lines 143–153) is the direct analog for D-18's "card actions use the same icon buttons as desktop."

---

### `frontend/src/features/roster/PlayerRowActions.tsx` (analog for icon-button row actions, D-18)

**Full file is the pattern** (92 lines) — size-variant config object, `ghost` variant buttons, `aria-label` + `title` pairs, destructive Delete last with a divider:
```tsx
const SIZE_CONFIG = {
  sm: { button: 'icon-sm', divider: 'h-4 mx-1', container: 'gap-1 justify-end' },
  xs: { button: 'icon-xs', divider: 'h-3.5 mx-0.5', container: 'gap-0.5 shrink-0' },
} as const;
```
```tsx
<span className={`w-px ${cfg.divider} bg-border`} aria-hidden="true" />
<Button
  variant="ghost"
  size={cfg.button}
  aria-label={`Delete ${player.name}`}
  title="Delete"
  className="text-destructive hover:text-destructive hover:bg-destructive/10"
  onClick={() => onDelete(player)}
>
  <Trash2 />
</Button>
```
`MatchTable`'s current actions cell (a single `variant="destructive"` text `<Button>Delete</Button>`, lines 118–132 of `MatchTable.tsx`) and `TournamentTable`'s Edit+Delete text buttons (lines 76–97 of `TournamentTable.tsx`) are the **pre-restyle** state being replaced — do not copy those; copy `PlayerRowActions`'s icon-button shape instead, adding an `onEdit`/no-`onEdit` variant per table (Match has no Edit today, Tournament does).

---

### `frontend/src/features/match/MatchTable.tsx` (restyle + column-visibility props + card-stack, D-06/D-07/D-13/D-14)

**Analog:** `frontend/src/features/roster/PlayerTable.tsx` (structural analog) + itself (existing sort/result logic to preserve)

**Existing result-tint helpers to preserve as-is pending TBL-01 sketch outcome** (lines 28–41 — D-12 will decide whether these values change, but the functions/call sites stay):
```tsx
function resultClass(match: Match): string {
  if (match.status !== 'COMPLETED') return '';
  if (match.result === 'W') return 'bg-green-50 hover:bg-green-100';
  if (match.result === 'L') return 'bg-red-50 hover:bg-red-100';
  if (match.result === 'D') return 'bg-amber-50 hover:bg-amber-100';
  return '';
}
function resultBadgeClass(result: 'W' | 'D' | 'L' | null): string {
  if (result === 'W') return 'bg-green-100 text-green-800 border-green-300';
  if (result === 'L') return 'bg-red-100 text-red-800 border-red-300';
  if (result === 'D') return 'bg-amber-100 text-amber-800 border-amber-300';
  return '';
}
```

**D-06/D-08 hosting decision (Claude's discretion):** these two helpers currently exist in TWO places — `MatchTable.tsx` lines 28–41 AND `TournamentDetailPage.tsx` lines 15–28 (byte-identical duplicates). After D-06 deletes the hand-rolled table, only `MatchTable.tsx`'s copy should remain; export them from `MatchTable.tsx` (or lift to `frontend/src/types/match.ts` alongside `formatMatchScore`, which is already the single source for score formatting per the same file) so there is exactly one definition.

**Column-visibility props to add (D-07), modeled on the existing `canWrite` prop pattern** (line 24 `canWrite: boolean;` and its use at line 115 `const columns = canWrite ? [...baseColumns, actionsColumn] : baseColumns;`):
```tsx
interface MatchTableProps {
  matches: Match[];
  canWrite: boolean;
  onDelete: (match: Match) => void;
  hideTournamentColumn?: boolean; // D-07 — tournament detail passes true
  hideActions?: boolean;          // D-07/D-08 — tournament detail passes true, no Delete
}
```
Follow the exact same conditional-array-spread shape already used for `canWrite` (line 115) to conditionally exclude the `tournamentName` column (line 91) and the `actions` display column (lines 118–132).

**Sort default already correct and must not regress** (line 46): `useState<SortingState>([{ id: 'matchDate', desc: true }])` — date-desc default, matches CONTEXT.md's "do not regress" list.

**Mobile card-stack to add (new — D-13/D-14):** structural analog is `PlayerTable.tsx` lines 110–189 (`hidden`→`md:hidden`, `data-testid`, dimmed-row class, `PlayerRowActions size="xs"`). Card field order per D-13: opponent + score + W/L/D badge in the top row (reuse `formatMatchScore` from `frontend/src/types/match.ts` and `resultBadgeClass` from this file), date + H/A as muted metadata underneath, Tournament only when `!hideTournamentColumn` (D-14), no Status field on the card at all (D-14).

---

### `frontend/src/features/match/MatchesPage.tsx` (apply shell, D-03/D-05)

**Analog:** `frontend/src/features/roster/RosterPage.tsx` full shell (loading/error/success branches, lines 85–124)

Current bare-div loading/error (lines 33–45) and unstyled title (`p-6 max-w-6xl mx-auto`, line 48, `<h1 className="text-2xl font-bold">Matches</h1>` line 51 — no maroon underline) both need the `PageShell` swap; `max-w-6xl` must be preserved (D-05).

---

### `frontend/src/features/tournament/TournamentTable.tsx` (restyle + card-stack, no column-visibility props needed)

**Analog:** `frontend/src/features/roster/PlayerTable.tsx` (structural) + `MatchTable.tsx` (sibling restyle, same phase)

**Sort default already correct, must not regress** (line 30): `useState<SortingState>([{ id: 'startDate', desc: true }])`.

**Card-stack to add:** D-15 leaves the shape open between two candidates — mirror roster's Compact A card structure (`PlayerTable.tsx` lines 120–154: leading element, name+meta `flex-1`, action icons trailing) regardless of which candidate is chosen; row actions in the card use `PlayerRowActions`-style icon buttons with `onEdit`/`onDelete` (`TournamentTable.tsx`'s existing text-button actions cell, lines 76–97, is the pre-restyle behavior being replaced, same as MatchTable's).

---

### `frontend/src/features/tournament/TournamentPage.tsx` (apply shell, D-03/D-05)

**Analog:** `frontend/src/features/roster/RosterPage.tsx`

Current: `p-6 max-w-5xl mx-auto space-y-4` (line 57), plain `<h1 className="text-2xl font-bold">Tournaments</h1>` (line 59, no underline), bare-div loading/error (lines 42–54). Same shell swap as RosterPage itself, `max-w-5xl` (matches D-05, unchanged).

---

### `frontend/src/features/tournament/TournamentDetailPage.tsx` (delete hand-rolled table, mount `<MatchTable>`, D-06/D-07/D-08/D-09)

**Analog:** `frontend/src/features/match/MatchTable.tsx` (the component being adopted) + `frontend/src/features/roster/RosterPage.tsx` (shell, since this page also needs `PageShell` per D-03's "every manager page")

**Delete this entire block** (lines 119–192 — the hand-rolled `<table>`, its `<thead>`/`<tbody>` markup, and the inline `resultClass`/`resultBadgeClass` calls) and the now-orphaned helper functions at lines 15–28 (once `MatchTable.tsx` becomes the single source per the D-06 hosting decision above).

**Replace with:**
```tsx
<MatchTable
  matches={tournamentMatches}
  canWrite={canWrite}
  onDelete={() => {}}       // unreachable: hideActions=true, D-08
  hideTournamentColumn      // D-07 — all rows share this tournament
  hideActions                // D-07/D-08 — no Delete here
/>
```
Note `canWrite` is already computed at line 31 (`const canWrite = useCanWrite();`) and currently unused by the hand-rolled table — it becomes wired through once `<MatchTable>` is mounted, but `hideActions` still suppresses the Delete button per D-08 regardless of `canWrite`.

**D-09 — sorting is inherited for free:** `MatchTable`'s own `useState<SortingState>([{ id: 'matchDate', desc: true }])` (its line 46) replaces the currently-static, manually-sorted `tournamentMatches` array (lines 47–55 of `TournamentDetailPage.tsx` — the `.sort()` call becomes dead code once `MatchTable` does its own TanStack sorting; keep the array unsorted or leave the existing `.sort()`, either is safe since `MatchTable` re-sorts internally, but simplest is to leave `tournamentMatches` as the raw filtered list and let `MatchTable` own ordering).

**Empty-state string to keep or fold in:** current line 123–126 renders `"No matches in this tournament yet."` outside the table when empty; `MatchTable`'s own empty state (lines 172–178 of `MatchTable.tsx`) says `"No matches yet. Create one to get started."` — decide whether tournament detail keeps its own empty copy above `<MatchTable>` or accepts the generic string (Claude's discretion, "Empty-state ... styling" bucket in CONTEXT.md).

**Watch-out — regression guard, do not touch:** `TournamentDetailPage.test.tsx` (full file, 96 lines) mocks `LeagueStandingsTable` and `CupBracketSection` but NOT `MatchTable` — once `<MatchTable>` is mounted for real inside this test, it will pull in `SortableHeader`, `formatMatchScore`, `resultBadgeClass`/`resultClass`, and call `useNavigate()` (already mocked at file top, `vi.mock('react-router-dom', ...)` lines 8–12, returns `vi.fn()`). The two `describe('TournamentDetailPage section order (UX-08)')` tests (lines 68–94) assert `League Standings` heading precedes `Matches` heading (LEAGUE) and `Matches` precedes `Cup Bracket` (CUP) via `compareDocumentPosition` — these must keep passing exactly as written; do not relax or restructure them.

---

### `frontend/src/features/tournament/LeagueStandingsTable.tsx` (restyle in place, D-10/D-11 — NOT a shared-component consumer)

**Analog:** itself. No shared `<BrandTable>` — apply maroon header classes directly to the raw markup.

**Header row to restyle** (lines 68–81 — apply the maroon-invert treatment directly, same values as `PlayerTable.tsx` line 65 but on a raw `<tr>`/`<th>`, not a shadcn `TableRow`):
```tsx
<thead>
  <tr className="border-b text-muted-foreground text-xs">
    <th className="py-2 pr-2 text-left font-medium w-8">#</th>
    ...
```
becomes (pattern, not exact — port the maroon classes onto the existing `<tr>`):
```tsx
<tr className="bg-[#8b1c1c] hover:bg-[#8b1c1c] border-b-0 [&_th]:!text-[#fdecec] [&_th]:font-bold">
```

**`isOurTeam` row tint — the D-12 open question** (line 90): `className={row.isOurTeam ? 'bg-muted/50' : ''}` — this exact line is one of the four sketch variant sets (TBL-01 point 2: "tinted vs neutral-with-another-cue"); do not change it until the sketch resolves D-12. Its outer wrapper needs the shell classes (rounded-md border overflow-hidden, matching D-01's shell shape) even though the `<table>` element itself stays raw per D-10.

**No dedicated test file** (explicitly flagged in CONTEXT.md watch-outs) — the inline-edit flow (lines 84–133: edit/save/cancel/delete per row, `editingId`/`editForm` state) is unguarded; restyle only, do not touch the state machine or mutation wiring (lines 40–53).

---

## Shared Patterns

### Maroon header inversion (source of truth for D-01's `<BrandTable>`)
**Source:** `frontend/src/features/roster/PlayerTable.tsx` lines 64–66
**Apply to:** `brand-table.tsx` (new), consumed by `MatchTable.tsx`, `TournamentTable.tsx`, `PlayerTable.tsx` (post-refactor); `LeagueStandingsTable.tsx` copies the class values directly onto its raw `<tr>`/`<th>` (does not import the component, D-11).
```tsx
className="bg-[#8b1c1c] hover:bg-[#8b1c1c] border-b-0 [&_th]:!text-[#fdecec] [&_th]:font-bold"
```

### Page shell background + title underline (source of truth for D-03's `PageShell`)
**Source:** `frontend/src/features/roster/RosterPage.tsx` lines 85–91, 108–111
**Apply to:** every manager page — `RosterPage`, `MatchesPage`, `TournamentPage`, `TournamentDetailPage`, `StatsPage`, `CardsPage`, `ImportPage`. Login/public `/players/:id` view are explicitly out of scope (not "manager pages").
```tsx
<div className="min-h-screen bg-[#f8fafc] px-4 py-6 md:p-6">
  <div className="max-w-5xl mx-auto space-y-4">  {/* max-width is a prop per D-05 */}
    <h1 className="text-2xl font-bold inline-block border-b-[3px] border-[#8b1c1c] pb-1">Title</h1>
```

### Desktop/mobile split at `md`
**Source:** `frontend/src/features/roster/PlayerTable.tsx` lines 58 (`hidden md:block overflow-x-auto`) and 110 (`md:hidden space-y-2`)
**Apply to:** `MatchTable.tsx`, `TournamentTable.tsx` (new card-stacks). `LeagueStandingsTable.tsx` is explicitly exempt (D-16 — stays a horizontally-scrolling table on mobile, no `md:hidden` split).

### Inactive/dimmed row convention
**Source:** `frontend/src/features/roster/PlayerTable.tsx` lines 84–88 (desktop `TableRow`) and 122–126 (mobile card)
**Apply to:** the shared `brand-table` row-class prop; `MatchTable`/`TournamentTable` have no "inactive" concept today, so this pattern is available but not necessarily invoked by them — only `PlayerTable` uses it post-refactor. Do not confuse with the `resultClass`/`isOurTeam` semantic tints, which are a different, TBL-01-gated concern.

### Icon-button row actions with size variants
**Source:** `frontend/src/features/roster/PlayerRowActions.tsx` (full file)
**Apply to:** new `MatchTable`/`TournamentTable` desktop actions cells AND their mobile card actions (`size="xs"`), per D-18. Divider + destructive-red-last convention (lines 79–89) must be matched exactly.

### SortableHeader (unchanged, do not fork)
**Source:** `frontend/src/components/SortableHeader.tsx` (full file, 42 lines)
**Apply to:** all three tables' header rows, both before and after the restyle — it is already shared, already inside a `TableHead`, already carries `aria-sort` + `data-testid="header-{columnId}"`. The maroon header-row wrapper goes around it (on the parent `TableRow`), not into it.

### `formatMatchScore` (single source, unchanged)
**Source:** `frontend/src/types/match.ts`
**Apply to:** `MatchTable.tsx` (already uses it) and its new card-stack top row (D-13); do not reimplement.

## No Analog Found

None — every file in scope has a direct or role-match analog within the roster feature (the shipped Phase 71 reference) or is itself the analog being extended/restyled in place.

## Metadata

**Analog search scope:** `frontend/src/features/roster/`, `frontend/src/features/match/`, `frontend/src/features/tournament/`, `frontend/src/features/stats/`, `frontend/src/features/cards/`, `frontend/src/features/import/`, `frontend/src/components/` (including `ui/table.tsx`, `SortableHeader.tsx`, `layout/`)
**Files scanned:** 17 (11 read in full, plus targeted partial reads of `StatsPage.tsx`, `CardsPage.tsx`, `ImportPage.tsx` for shell markup only)
**Pattern extraction date:** 2026-07-28
