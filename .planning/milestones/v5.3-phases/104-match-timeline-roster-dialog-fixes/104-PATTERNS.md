# Phase 104: Match Timeline & Roster Dialog Fixes - Pattern Map

**Mapped:** 2026-09-23
**Files analyzed:** 6 (4 modified components/pages, 2 modified test files — plus 1 possible new
test-only regression addition for ROST-12, contingent on D-13's diagnosis)
**Analogs found:** 6 / 6

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `frontend/src/features/match/MatchEventsSection.tsx` | component | request-response (owns cross-mode `useState`) | itself (pre-existing `mode`/`gridDirty` state pattern in the same file) | exact |
| `frontend/src/features/match/MatchEventTimeline.tsx` | component | transform (filter/sort a query result before render) | itself (pre-existing `sortEventsForTimeline` / `isOutOnlySubstitution` partition-before-render pattern) | exact |
| `frontend/src/features/match/MatchEventsSection.test.tsx` | test | request-response | itself (existing describe-block-per-decision shape) | exact |
| `frontend/src/features/match/MatchEventTimeline.test.tsx` | test | transform | itself (existing `makeEvent()` fixture + `renderTimeline()` helper) | exact |
| Checkbox+Label pairing (new JSX inside `MatchEventsSection.tsx`) | component (control) | request-response | `frontend/src/components/ui/multi-select-dropdown.tsx` (only existing `Checkbox` consumer in the app) | role-match (uses a native `<label htmlFor>`, not the shadcn `Label` component — see note below) |
| ROST-12 regression test (contingent on D-13) | test | request-response (dialog open/close state) | `frontend/src/features/roster/PlayerTable.test.tsx` `DialogHarness`/`data-state` pattern (Radix dialog) + `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` `data-state` assertion on a Radix primitive | exact (for the assertion shape); no file is modified unless D-13 finds a real defect |

**No new files are created in this phase.** All CONTEXT.md file references (`MatchEventsSection.tsx`,
`MatchEventTimeline.tsx`, their `.test.tsx` files, `ui/checkbox.tsx`, `ui/label.tsx`, `PlayerForm.tsx`,
`RosterPage.tsx`, `PlayerDetailPage.tsx`) are existing, git-tracked files. `ui/checkbox.tsx` and
`ui/label.tsx` are consumed as-is (imported, not edited) — CONTEXT.md D-01 explicitly reuses the
existing component with "No new Switch component." `PlayerForm.tsx`, `RosterPage.tsx`,
`PlayerDetailPage.tsx` are read-only diagnosis targets for ROST-12 unless D-13's investigation
finds a real defect, in which case the fix lands in whichever of the three actually owns it (see
"ROST-12 diagnosis pattern" below).

## Pattern Assignments

### `frontend/src/features/match/MatchEventsSection.tsx` (component, request-response)

**Analog:** itself — the file already owns exactly this shape of state (`mode`, `gridDirty`) and
this plan's `showSubstitutions` state (D-06) is a third sibling of the same kind.

**Imports pattern** (lines 1-4, current):
```typescript
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MatchEventTimeline } from './MatchEventTimeline';
import { MatchEventTable } from './MatchEventTable';
```
Add `Checkbox` and `Label` imports alongside these:
```typescript
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
```

**State pattern to copy** (lines 37-38):
```typescript
const [mode, setMode] = useState<'timeline' | 'edit'>('timeline');
const [gridDirty, setGridDirty] = useState(false);
```
D-06 adds a sibling: `const [showSubstitutions, setShowSubstitutions] = useState(true);` — plain
`useState`, default `true` (checked by default per D-01/D-07), declared at the same level so it
survives an "Edit events" → "Back to timeline" round trip (component never unmounts across the
mode switch) but resets on remount (page reload / new visit), exactly matching D-06's requirement.

**Row placement pattern** — the existing h2 row (lines 66-74) is the direct structural analog for
the new checkbox row (D-02: "its own row between the 'Match Events' h2 row and the timeline card"):
```typescript
<div className="flex items-center justify-between mb-3">
  <h2 className="text-lg font-semibold">Match Events</h2>
  {canWrite && (
    <Button type="button" variant="outline" size="sm" onClick={handleToggleClick}>
      {effectiveMode === 'edit' ? 'Back to timeline' : 'Edit events'}
    </Button>
  )}
</div>
```
The checkbox row is a new sibling `<div>` inserted after this block and before the
`{effectiveMode === 'edit' ? ... : <MatchEventTimeline .../>}` branch, itself gated on
`effectiveMode === 'timeline'` (D-03) and on sub-presence (D-04 — needs the events data; see
"Data plumbing" below).

**Conditional-render pattern to copy** (mirrors the existing `{canWrite && (...)}` and
`{effectiveMode === 'edit' && (...)}` guards already in this file at lines 69 and 76):
```typescript
{effectiveMode === 'edit' && (
  <p className="text-sm text-muted-foreground mb-3">
    Log goals, cards, and substitutions. Click &quot;Save events&quot; to commit all changes.
  </p>
)}
```
Same double-guard shape applies to the new checkbox row: `effectiveMode === 'timeline'` AND
"match has ≥1 SUBSTITUTION event" both gate it.

**Error handling:** none needed here — this file has no fetch of its own; it is pure state/branching.

---

### `frontend/src/features/match/MatchEventTimeline.tsx` (component, transform)

**Analog:** itself. This file already contains every predicate/partition primitive the phase
needs; D-10 explicitly says to reuse them rather than re-deriving.

**Existing predicate to reuse verbatim** (lines 76-78):
```typescript
function isOutOnlySubstitution(event: MatchEvent): boolean {
  return event.eventType === 'SUBSTITUTION' && !event.playerName && !event.guestPlayerName;
}
```
D-10's filter is simpler still — `event.eventType === 'SUBSTITUTION'` — and must NOT reuse
`isOutOnlySubstitution` (that predicate is for OUT-only sub *rendering*, not for the show/hide
filter; D-07's count and D-10's filter both cover *every* SUBSTITUTION, OUT-only included).

**Existing partition-before-sort pattern to copy** (lines 100-111):
```typescript
export function sortEventsForTimeline(
  events: MatchEvent[]
): { timed: MatchEvent[]; untimed: MatchEvent[] } {
  const timed: MatchEvent[] = [];
  const untimed: MatchEvent[] = [];
  for (const e of events) {
    if (e.minute == null) untimed.push(e);
    else timed.push(e);
  }
  const sortedTimed = [...timed].sort((a, b) => (a.minute as number) - (b.minute as number));
  return { timed: sortedTimed, untimed };
}
```
D-09 requires filtering to happen *before* this partition — e.g.
`const visibleEvents = showSubstitutions ? events : events.filter(e => e.eventType !== 'SUBSTITUTION')`
computed ahead of `sortEventsForTimeline(visibleEvents)` — so `untimed.length > 0` (used at line
302) automatically reflects the filtered set with no separate divider logic.

**Existing empty-state pattern to copy** (line 291 — the D-08 style reference):
```typescript
if (!events || events.length === 0) {
  return <p className="text-sm text-muted-foreground">No events recorded yet.</p>;
}
```
D-08's "subs hidden leaves nothing" line is a sibling of this — same `<p className="text-sm
text-muted-foreground">` styling, different copy ("Only substitutions recorded — they're hidden."
per CONTEXT.md's suggested wording), and must be a *distinct* branch from the true-zero-events
check above it (D-08: "This differs from the true zero-events state, which keeps its existing
copy"), evaluated only once `events.length > 0 but visibleEvents.length === 0`.

**Existing divider condition to copy** (line 302, unchanged mechanism per D-09):
```typescript
{untimed.length > 0 && (
  <li className="px-4 py-1.5 text-center text-[11px] font-medium uppercase tracking-wide text-muted-foreground bg-slate-50 border-b border-t" role="separator">
    minute not recorded
  </li>
)}
```

**Data plumbing for D-04 (checkbox only renders when ≥1 SUBSTITUTION exists):** `MatchEventTimeline`
owns the `useQuery({ queryKey: queryKeys.matches.events(matchId), ... })` call (lines 258-266); the
raw `events` array is the source of truth for both the filter and the "does a sub exist" check. Per
CONTEXT.md's "Claude's Discretion" section, either (a) render the checkbox inside
`MatchEventTimeline` itself with `showSubstitutions`/`onShowSubstitutionsChange` passed down as
props from `MatchEventsSection`, or (b) have `MatchEventsSection` read the same
`queryKeys.matches.events(matchId)` query key via its own `useQuery` call (TanStack Query will
dedupe/cache-share it, same `matchesApi.getEvents` queryFn) so it can decide presence/count itself.
Either satisfies D-03/D-04/D-06; the analog for "a second component reading the same query key" is
the existing `queryKeys.matches.events(matchId)` call site itself (line 264) — copy its
`queryKey`/`queryFn` pair unchanged if choosing route (b).

**Error handling:** unchanged — the existing `isError`/`console.error` block (lines 268-281) is
untouched by this phase; filtering only applies to the success path.

---

### Checkbox + Label row (new JSX, inside `MatchEventsSection.tsx` or `MatchEventTimeline.tsx` per the discretion above)

**Analog:** `frontend/src/components/ui/multi-select-dropdown.tsx` — the only existing consumer of
`ui/checkbox.tsx` anywhere in the app (confirmed by grep; no other file imports `Checkbox`).

**Core pairing pattern** (lines 143-156):
```typescript
<Checkbox
  id={optionId}
  checked={checked}
  onCheckedChange={() => toggleOption(option.value)}
  onClick={e => e.stopPropagation()}
/>
<label
  htmlFor={optionId}
  className="cursor-pointer text-sm"
  onClick={e => e.stopPropagation()}
>
  {option.label}
</label>
```

**Important divergence to plan for:** this analog pairs `Checkbox` with a bare native `<label>`,
not the shadcn `ui/label.tsx` `Label` component CONTEXT.md's Integration Points section names
alongside `ui/checkbox.tsx`. There is no existing file in the app pairing shadcn `Checkbox` with
shadcn `Label`. `ui/label.tsx`'s own shape (already read in full):
```typescript
function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}
```
is a drop-in replacement for the native `<label>` above — `htmlFor`/`id` pairing works identically
(Radix `Label.Root` renders a real `<label>` under the hood). The planner should use
`<Label htmlFor={checkboxId}>Show substitutions{hiddenCount ? ` (${hiddenCount})` : ''}</Label>`
plus `<Checkbox id={checkboxId} checked={showSubstitutions} onCheckedChange={(c) =>
setShowSubstitutions(c === true)} />`, wrapped in a `flex items-center gap-2` row — the
`flex items-center gap-2` wrapper is redundant with `Label`'s own `flex items-center gap-2` class
only if `Label` is the OUTER element; if `Checkbox` and `Label` are siblings in a parent `<div>`
(as in the analog), the parent needs its own `flex items-center gap-2` since `Label`'s built-in
flex only governs its own children, not its sibling `Checkbox`. Match the analog's div/sibling
shape rather than nesting `Checkbox` inside `Label`.

**`onCheckedChange` signature note:** Radix's `onCheckedChange` receives `CheckedState` (`boolean |
'indeterminate'`), not a plain boolean — the analog's `() => toggleOption(...)` sidesteps this by
ignoring the argument entirely. This phase's checkbox is not tri-state, so
`(checked) => setShowSubstitutions(checked === true)` is the safe shape (never pass the raw
`CheckedState` straight into a `boolean` state setter without narrowing).

**No id-collision handling needed:** unlike `MultiSelectDropdown` (which uses `React.useId()` to
namespace ids because it can mount twice on one page — `MatchesPage`'s Season + Tournament
dropdowns), `MatchEventsSection`/`MatchEventTimeline` mounts at most once per page (D-domain:
"renders in exactly one place"), so a static id (e.g. `"show-substitutions"`) is fine — no
`React.useId()` needed, though using it costs nothing and is consistent with the analog if the
planner prefers it.

---

### `frontend/src/features/match/MatchEventsSection.test.tsx` (test, request-response)

**Analog:** itself — extend the existing describe-per-decision shape (D-05/D-06/D-07 blocks already
present) with a new `describe('MatchEventsSection substitution toggle (MATCH-12)', ...)` block.

**Existing helper/mock pattern to copy** (lines 1-31):
```typescript
vi.mock('./MatchEventTimeline', () => ({
  MatchEventTimeline: () => <div data-testid="timeline-stub" />,
}));

vi.mock('./MatchEventTable', () => ({
  MatchEventTable: ({ onDirtyChange }: { onDirtyChange?: (dirty: boolean) => void }) => (
    <div data-testid="grid-stub">
      <button type="button" onClick={() => onDirtyChange?.(true)}>
        make dirty
      </button>
    </div>
  ),
}));

function renderSection(canWrite: boolean) {
  render(
    <MatchEventsSection matchId={1} squadPlayers={[]} allPlayers={[]} canWrite={canWrite} />
  );
}
```
**Caveat for the planner:** if the chosen data-plumbing route (see above) has `MatchEventsSection`
itself query `queryKeys.matches.events(matchId)` to decide checkbox visibility/count (D-04/D-07),
this stub-based test file will need either (a) a `matchesApi` mock added alongside the two
`vi.mock` calls above (mirroring `MatchEventTimeline.test.tsx`'s `vi.mock('@/api/matches', ...)`
pattern, quoted below), or (b) the checkbox tested instead in `MatchEventTimeline.test.tsx` where
the real query already flows, per the "state passed as props" alternative CONTEXT.md allows. Either
is consistent with D-03/D-04/D-06; the planner picks one and this file's existing
`MatchEventTimeline` stub either grows a `showSubstitutions`/count prop assertion or the checkbox
test moves entirely to `MatchEventTimeline.test.tsx`.

**Assertion style to copy** (lines 34-40, `queryByRole`/`queryByTestId` presence checks):
```typescript
expect(screen.queryByRole('button', { name: /edit events/i })).toBeNull();
expect(screen.queryByTestId('grid-stub')).toBeNull();
expect(screen.queryByTestId('timeline-stub')).toBeTruthy();
```

---

### `frontend/src/features/match/MatchEventTimeline.test.tsx` (test, transform)

**Analog:** itself — `makeEvent()` fixture factory and `renderTimeline()` helper (lines 24-51) are
the direct pattern for every new MATCH-12 test case; extend with a
`describe('substitution filtering (MATCH-12)', ...)` block.

**Fixture pattern to copy** (lines 24-41):
```typescript
function makeEvent(overrides: Partial<MatchEvent> & { id: number }): MatchEvent {
  return {
    matchId: 1,
    eventType: 'GOAL',
    playerId: null,
    playerName: null,
    guestPlayerName: null,
    minute: null,
    assistPlayerId: null,
    assistPlayerName: null,
    assistGuestName: null,
    playerOutId: null,
    playerOutName: null,
    playerOutGuestName: null,
    isOwnGoal: false,
    ...overrides,
  };
}
```
Use `makeEvent({ id: N, eventType: 'SUBSTITUTION', ... })` for sub fixtures and mix with `GOAL`/
`YELLOW_CARD`/`RED_CARD` fixtures to prove D-10's "GOAL, YELLOW_CARD, RED_CARD are never filtered."

**Render/assert pattern to copy** (lines 153-158 — the existing empty-state test is the direct
template for the new D-08 "subs hidden, nothing left" test):
```typescript
it('renders an empty event array as "No events recorded yet." and nothing else (D-05)', async () => {
  renderTimeline([]);
  expect(await screen.findByText('No events recorded yet.')).toBeTruthy();
  expect(screen.queryAllByRole('listitem')).toHaveLength(0);
});
```
New test: render with only SUBSTITUTION events, uncheck (or default the toggle to hidden via
props if the toggle lives in this file), assert the D-08 muted line renders instead of "No events
recorded yet." and that the checkbox row is still present above it.

**Divider-interaction test pattern to copy** (lines 176-196, D-12's existing pair of tests) —
directly informs D-09's new test: an untimed SUBSTITUTION hidden by the filter must make the
divider disappear (extend the "renders no divider when there are no null-minute events" case with
a filtered-sub variant).

---

## ROST-12 diagnosis pattern (contingent — not a guaranteed file change)

**This is a read-then-decide task (D-11/D-12/D-13), not a scheduled edit.** No file is modified
unless the diagnosis in D-11 finds `data-state="open"` or a visible dialog in any of the five cases.

**Integration points to read (already located in CONTEXT.md, confirmed by this pass):**
- `frontend/src/features/roster/PlayerForm.tsx:93` — `<Dialog open={open} onOpenChange={(o) => { if
  (!o) onClose(); }}>`; `onSubmit` (lines 68-88) calls `onClose()` in the try block after both
  mutations resolve, never in a `finally`.
- `frontend/src/features/roster/RosterPage.tsx:60-84` — `handleEdit` sets `editingPlayer` +
  `formOpen(true)`; `handleCloseForm` (lines 81-84) resets both `formOpen(false)` and
  `editingPlayer(null)`; the "Add player" button (line 114) sets `editingPlayer(null)` inline before
  opening.
- `frontend/src/features/player-detail/PlayerDetailPage.tsx:222-227` — `<PlayerForm
  editingPlayer={playerQuery.data} open={editOpen} onClose={() => setEditOpen(false)} />`.

**CLAUDE.md's own diagnostic reference** (already cited in canonical_refs, D-11's second check):
the "Dialog reset" rule under Form Patterns — `open` must be in the reset `useEffect`'s dependency
array. `PlayerForm.tsx`'s existing effect (lines 49-60) already includes `open` in its deps
(`}, [open, editingPlayer, form]);`), so the documented failure mode CLAUDE.md warns about does not
currently apply here — this is evidence toward D-12 (expected Radix behavior), not proof; the
`data-state` browser reading is still required per D-11.

**If D-13 fires (real defect found), regression-test analog:**
`frontend/src/features/roster/PlayerTable.test.tsx`'s `DialogHarness` (lines 537-556) is the
closest existing pattern for asserting on a real Radix `Dialog`'s presence/attributes in this
codebase:
```typescript
function DialogHarness() {
  const [editing, setEditing] = useState<Player | null>(null);
  return (
    <MemoryRouter>
      <PlayerTable ... onEdit={(p) => setEditing(p)} ... />
      <Dialog open={editing !== null} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Edit {editing?.name ?? ''}</DialogTitle>
        </DialogContent>
      </Dialog>
    </MemoryRouter>
  );
}
```
and `frontend/src/features/player-detail/PlayerDetailPage.test.tsx`'s existing `data-state`
assertion (lines 129-130) is the direct template for reading the attribute rather than just
presence:
```typescript
const cardTab = screen.getByRole('tab', { name: 'Card' });
expect(cardTab.getAttribute('data-state')).toBe('active');
```
A D-13 regression test would combine these: render `PlayerForm` (or `RosterPage`/`PlayerDetailPage`
directly, per CONTEXT.md's "both call sites" requirement) through a real create/Cancel flow, then
assert `document.querySelector('[role="dialog"]')?.getAttribute('data-state')` is either `null`
(node gone) or `'closed'` — never `'open'` — after each of the five D-11 cases. No dedicated
`PlayerForm.test.tsx` or `RosterPage.test.tsx` exists today (confirmed: neither file is
git-tracked); a new test file would need the same API/router/auth mock scaffolding
`PlayerDetailPage.test.tsx` and `PlayerTable.test.tsx` already establish (see those files' mock
blocks for the `react-router-dom`, `useAuth`, `useCanWrite`, and `@/api/players` mock shapes).
Per D-13, red-check by reverting the fix and confirming the new test fails, matching the project's
[Red-check every regression test] memory rule.

---

## Shared Patterns

### Radix `data-state` as the source of truth for open/closed, never DOM presence alone
**Source:** `frontend/src/features/player-detail/PlayerDetailPage.test.tsx:130` (Tabs primitive,
same convention applies to Dialog) and CLAUDE.md's own "Form Patterns" / ROST-12 todo.
**Apply to:** the ROST-12 diagnosis (all five cases) and any resulting regression test.
```typescript
expect(cardTab.getAttribute('data-state')).toBe('active');
```

### Plain co-located `useState` for cross-render UI toggles, not context/store
**Source:** `frontend/src/features/match/MatchEventsSection.tsx:37-38` (`mode`, `gridDirty`).
**Apply to:** `showSubstitutions` (D-06) — same file, same convention, no new state management
library or context.

### Filter-before-partition, single predicate definition, no duplicated "what counts as X" logic
**Source:** `frontend/src/features/match/MatchEventTimeline.tsx:76-78` (`isOutOnlySubstitution`)
and `:100-111` (`sortEventsForTimeline`), explicitly called out by D-10 ("do not add a second
definition of what counts as a sub").
**Apply to:** the D-09/D-10 substitution filter — compute the filtered array once, feed it into the
existing `sortEventsForTimeline`, and never re-derive `eventType === 'SUBSTITUTION'` in a second
place (e.g. inside the count calculation for D-07 — compute the count from the same filter
predicate or its inverse, not a parallel `.filter()` with a slightly different condition).

### Muted-text empty/informational line styling
**Source:** `frontend/src/features/match/MatchEventTimeline.tsx:291` (`"No events recorded yet."`).
**Apply to:** D-08's new muted line — same `<p className="text-sm text-muted-foreground">` shell,
different copy, rendered only when the true-empty check does not already apply.

### describe-block-per-decision test organization
**Source:** `frontend/src/features/match/MatchEventsSection.test.tsx` (every `describe` block is
named after a decision ID, e.g. `describe('MatchEventsSection dirty-grid discard-or-stay guard
(D-07)', ...)`) and `MatchEventTimeline.test.tsx` (`describe('shell treatment (D-04 — no maroon
header)', ...)`).
**Apply to:** all new MATCH-12 tests — name blocks after D-01/D-03/D-04/D-06/D-07/D-08/D-09/D-10 so
a future reader can trace test-to-decision directly, matching this codebase's established
convention.

## No Analog Found

None — every file in scope has at least a role-match analog, and the four "modify existing file"
targets have themselves as the exact analog (extend, don't replace, established patterns already
in each file).

## Metadata

**Analog search scope:** `frontend/src/features/match/`, `frontend/src/features/roster/`,
`frontend/src/features/player-detail/`, `frontend/src/components/ui/` (checkbox, label,
multi-select-dropdown consumers).
**Files scanned:** `MatchEventsSection.tsx`, `MatchEventTimeline.tsx`, `MatchEventsSection.test.tsx`,
`MatchEventTimeline.test.tsx`, `checkbox.tsx`, `label.tsx`, `multi-select-dropdown.tsx`,
`PlayerForm.tsx`, `RosterPage.tsx`, `PlayerDetailPage.tsx`, `PlayerDetailPage.test.tsx`,
`PlayerTable.test.tsx`, and the ROST-12 pending todo. All are `git ls-files`-tracked; no gitignored
mirror paths were encountered.
**Pattern extraction date:** 2026-09-23
