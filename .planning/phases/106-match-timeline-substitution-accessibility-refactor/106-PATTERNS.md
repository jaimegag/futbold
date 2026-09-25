# Phase 106: Match Timeline Substitution Accessibility & Refactor - Pattern Map

**Mapped:** 2026-09-24
**Files analyzed:** 2 (1 component modified in place, its test file extended additively)
**Analogs found:** 2 / 2 (both partial — this phase mostly refactors/extends the file's own
existing structure; external analogs cover only the two genuinely new elements: the `aria-live`
region and the same-node-identity assertion)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `frontend/src/features/match/MatchEventTimeline.tsx` | component | request-response + transform (client-side filter/sort of fetched events) | itself (pre-refactor structure, lines 293-347) for D-01–D-04; `frontend/src/features/roster/GetLinkDialog.tsx` + `frontend/src/features/player-detail/PlayerTradingCard.tsx` for the `aria-live` attribute; `frontend/src/features/stats/TopPerformersTable.tsx` for pluralization | self (structural), external (aria-live, pluralization) |
| `frontend/src/features/match/MatchEventTimeline.test.tsx` (+ possibly `MatchEventsSection.test.tsx`, additive) | test | request-response | itself (existing checkbox/D-08 tests, lines 433-707); `frontend/src/features/stats/TopPerformersTable.test.tsx` for accessible-name assertion style | self (structural), external (assertion idiom) |

**No file has zero analog** — see "No Analog Found" below for the one genuinely unprecedented
piece (a *dedicated, standalone* `sr-only` `aria-live` region, as opposed to `aria-live` on a
visible interactive element) and the same-node-identity test idiom.

## Pattern Assignments

### `frontend/src/features/match/MatchEventTimeline.tsx` (component, request-response + transform)

This phase is a refactor + small addition to an existing file, not a new file. The three sub-patterns
below (structural unification, live region, pluralization) each have a different best source.

#### 1. Structural unification (MATCH-15 / D-01…D-04) — analog is the file's own current shape

**Current early returns to unify** (lines 293-310):
```typescript
if (isError) {
  return (
    <p className="text-sm text-destructive">
      Failed to load match events. Please try again later.
    </p>
  );
}

// Must precede the empty check: while the fetch is in flight `events` is undefined,
// which would otherwise render the "no events" copy and read as a match with nothing
// recorded. Same treatment as SquadPicker's in-section loading line.
if (isPending) {
  return <p className="text-sm text-muted-foreground">Loading match events...</p>;
}

if (!events || events.length === 0) {
  return <p className="text-sm text-muted-foreground">No events recorded yet.</p>;
}
```
`isError`/`isPending` stay untouched (D-01) — they precede having any events at all. Only the
**last** line above (`No events recorded yet.`) is one of the two messages D-01 unifies with the
D-08 branch below.

**Current checkboxRow + D-08 hidden-only branch to restructure** (lines 312-347):
```typescript
// D-04/D-07/D-10: the presence check, the count, and the filter all read isSubstitution —
// never a second, independently-derived expression.
const substitutionCount = events.filter(isSubstitution).length;
const visibleEvents = showSubstitutions ? events : events.filter(e => !isSubstitution(e));

// Filter BEFORE partitioning (D-09), so the "minute not recorded" divider below follows
// the filtered list with no extra logic.
const { timed, untimed } = sortEventsForTimeline(visibleEvents);

// Built once (D-07 label text included) and reused in both the card branch and the
// D-08 hidden-only branch below — never duplicated JSX.
const checkboxRow = substitutionCount > 0 && (
  <div className="flex items-center gap-2 mb-3">
    <Checkbox
      id="show-substitutions"
      checked={showSubstitutions}
      onCheckedChange={checked => onShowSubstitutionsChange(checked === true)}
    />
    <Label htmlFor="show-substitutions" className="cursor-pointer">
      Show substitutions{!showSubstitutions ? ` (${substitutionCount})` : ''}
    </Label>
  </div>
);

// D-08: hiding subs leaves nothing to show. Distinct from the true zero-events check
// above, which keeps its own copy and branch.
if (!showSubstitutions && visibleEvents.length === 0) {
  return (
    <div>
      {checkboxRow}
      <p className="text-sm text-muted-foreground">
        Only substitutions recorded — they're hidden.
      </p>
    </div>
  );
}

return (
  <div>
    {checkboxRow}
    <div className="rounded-md border overflow-hidden bg-white">
      {/* ...timeline card... */}
    </div>
  </div>
);
```
**What D-01–D-03 require here:** collapse the "no events at all" return and the D-08 "hidden-only"
return into **one render path** with a single wrapper `<div>` that always renders `checkboxRow`
first (stable position — never conditionally present/absent across the toggle), followed by
either a new `<TimelineMessage state=… />` sub-component (D-02: local, same file, byte-identical
copy/classes) or the timeline card. The zero-events early return (line 308-310, before
`substitutionCount`/`checkboxRow` are computed) is untouched per D-03 — it has no checkbox row
today (D-04 from Phase 104) and stays that way.

**Copy and class to preserve byte-for-byte** (D-02): `text-sm text-muted-foreground` on both
`<p>` elements above — do not introduce a shared string-map or new class.

#### 2. Live region (MATCH-13 / D-05…D-08) — closest precedents are `aria-live="polite"` elsewhere + this file's own `sr-only` usage

This codebase has **no existing standalone `sr-only` `aria-live` region** — both prior uses of
`aria-live="polite"` are on a visible, always-rendered `<Button>` whose own text changes
(`Preparing...`/`Download QR`, `Exporting...`/`Share card`), not a separate hidden node. Synthesize
from two precedents:

**`aria-live="polite"` precedent A** — `frontend/src/features/roster/GetLinkDialog.tsx:239-253`:
```typescript
<Button
  type="button"
  variant="outline"
  size="sm"
  disabled={qrDownloading}
  aria-busy={qrDownloading}
  aria-live="polite"
  onClick={handleDownloadQr}
>
  {qrDownloading ? (
    <span className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
  ) : (
    <Download className="h-4 w-4" />
  )}
  {qrDownloading ? 'Preparing...' : 'Download QR'}
</Button>
```

**`aria-live="polite"` precedent B** — `frontend/src/features/player-detail/PlayerTradingCard.tsx:602-619`:
```typescript
<Button
  type="button"
  variant="outline"
  size="sm"
  className="mt-8"
  aria-live="polite"
  disabled={isEmptySelection || isLoading || exporting}
  onClick={handleExport}
>
  {exporting ? '...' : canShareFiles ? 'Share card' : 'Save card'}
</Button>
```

**This file's own `sr-only` precedent** — `MatchEventTimeline.tsx:254-255` (inside `EventRow`):
```typescript
<div className="flex-1 min-w-0">
  {typeLabel && <span className="sr-only">{typeLabel}</span>}
  <EventPrimary event={event} opponent={opponent} />
</div>
```

**Synthesized shape for this phase** (per D-07/D-08, Claude's discretion on exact tag): a `<span
className="sr-only" aria-live="polite">` living inside `checkboxRow`, always mounted (present but
empty when `showSubstitutions` is true, per D-07), whose text is only non-empty when
`!showSubstitutions && substitutionCount > 0`:
```typescript
<span className="sr-only" aria-live="polite">
  {!showSubstitutions && substitutionCount > 0
    ? `${substitutionCount} ${substitutionCount === 1 ? 'substitution' : 'substitutions'} hidden`
    : ''}
</span>
```
D-05 pluralization ternary is inline (see pattern 3 below) — same call as Phase 105, no shared
`pluralize` utility.

#### 3. Pluralization (D-05) — analog: `frontend/src/features/stats/TopPerformersTable.tsx`

**Local helper pattern** (lines 49-53 — CONTEXT explicitly says do NOT extract a shared utility,
inline ternary instead, but this shows the established shape of the decision in this codebase):
```typescript
// Local by 105 CONTEXT discretion, not a shared pluralize or i18n utility — every noun and unit
// used in this file takes a regular -s plural.
function plural(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
}
```
**Ternary usage building a message string** (lines 110-115):
```typescript
const tiedAt = `tied at ${rank.value} ${plural(card.unit, rank.value)}`;
const toggleLabel = hiddenCount <= 0
  ? undefined
  : isExpanded
    ? `Show less, ${plural(card.noun, rank.players.length)} ${tiedAt}`
    : `Show ${hiddenCount} more ${plural(card.noun, hiddenCount)} ${tiedAt}`;
```
D-05 for this phase inlines the equivalent directly (no `plural` helper import — MatchEventTimeline
has no existing one and CONTEXT says inline): `count === 1 ? 'substitution' : 'substitutions'`.

---

### `frontend/src/features/match/MatchEventTimeline.test.tsx` (test, additive)

**Analog:** the file's own existing checkbox-toggle and D-08 tests, plus
`frontend/src/features/stats/TopPerformersTable.test.tsx` for the accessible-name assertion idiom.

**Imports / mock setup already in place** (lines 1-23):
```typescript
import { render, screen, fireEvent, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';
import {
  MatchEventTimeline,
  sortEventsForTimeline,
  isOpponentGoal,
} from './MatchEventTimeline';
import { MatchEventsSection } from './MatchEventsSection';
import { BRAND_TABLE_HEADER_CLASS } from '@/components/ui/brand-table';
import { queryKeys } from '@/lib/queryKeys';
import type { MatchEvent } from '@/types/match';

// --- API mock ----------------------------------------------------------------
vi.mock('@/api/matches', () => ({
  matchesApi: {
    getEvents: vi.fn(),
  },
}));

import { matchesApi } from '@/api/matches';

const mockGetEvents = matchesApi.getEvents as ReturnType<typeof vi.fn>;
```

**Render helper that exercises the REAL toggle state** (owned by `MatchEventsSection`, not a
controlled prop the test flips itself) — lines 67-76:
```typescript
function renderSectionWithEvents(events: MatchEvent[], canWrite = false) {
  mockGetEvents.mockResolvedValue(events);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MatchEventsSection matchId={1} squadPlayers={[]} allPlayers={[]} canWrite={canWrite} />
    </QueryClientProvider>,
  );
  return { client };
}
```
Use this (not the controlled-prop `renderTimeline` helper) for the new toggle test, since D-03's
same-node-identity claim only means something across a *real* state transition, not a re-render
forced by changing a prop from the test.

**Existing toggle interaction test** (lines 433-494) — the click/assert idiom to follow:
```typescript
const checkbox = await screen.findByRole('checkbox', { name: 'Show substitutions' });
expect(checkbox.getAttribute('aria-checked')).toBe('true');

fireEvent.click(checkbox);
let items = screen.getAllByRole('listitem');
expect(items).toHaveLength(2);
// ...
fireEvent.click(checkbox);
expect(checkbox.getAttribute('aria-checked')).toBe('true');
```

**Existing D-08 hidden-only test** (lines 668-686) — the fixture shape for a subs-only match,
needed for the new toggle-on-subs-only-match test that proves D-03 (no unmount/remount):
```typescript
it("shows the D-08 hidden-only line when hiding subs leaves no events, keeping the checkbox visible", async () => {
  const events: MatchEvent[] = [
    makeEvent({ id: 1, eventType: 'SUBSTITUTION', minute: 10, playerName: 'Player A', playerOutName: 'Player B' }),
    makeEvent({ id: 2, eventType: 'SUBSTITUTION', minute: 20, playerOutName: 'Player C' }),
  ];

  renderTimeline(events, { showSubstitutions: false, onShowSubstitutionsChange: vi.fn() });

  expect(await screen.findByText("Only substitutions recorded — they're hidden.")).toBeTruthy();
  expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  expect(screen.getByRole('checkbox', { name: 'Show substitutions (2)' })).toBeTruthy();
  expect(screen.queryByText('No events recorded yet.')).toBeNull();
});
```
For the new MATCH-13/D-03 test: build a subs-only fixture like this one, render via
`renderSectionWithEvents` (real toggle), capture `screen.getByRole('checkbox', {...}).closest('div')`
(or the row's own container — whichever element `checkboxRow` returns) **before** toggling, toggle
via `fireEvent.click`, then re-query and assert `.toBe()` referential equality against the captured
node. See "No Analog Found" below — this exact assertion shape has no precedent in this repo.

**Accessible-name assertion idiom** — `frontend/src/features/stats/TopPerformersTable.test.tsx:368`:
```typescript
expect(within(card).getByRole('button', { name: 'Show 1 more top scorer tied at 5 goals' })).toBeDefined();
```
Apply the same `getByRole(..., { name: ... })` idiom to assert the live region's accessible text —
though for a `sr-only aria-live` `<span>` with no interactive role, prefer a direct text query
(`screen.getByText(...)` scoped to the checkbox row container, or reading
`.textContent` off a captured node reference) since `<span>` carries no ARIA role to key off of
unless `role="status"` is added.

**Red-check discipline (memory + CONTEXT discretion):** revert the live-region change and confirm
each new test fails before trusting it green — same rule that caught the `act()`-around-a-resolved-
promise false-pass documented in `regression-test-red-check-rq-act-flush.md`.

## Shared Patterns

### `sr-only` visually-hidden text
**Source:** `frontend/src/features/match/MatchEventTimeline.tsx:255` (own file, `srLabel` span)
**Apply to:** the new live region span.
```typescript
{typeLabel && <span className="sr-only">{typeLabel}</span>}
```

### `aria-live="polite"` for a status announcement
**Source:** `frontend/src/features/roster/GetLinkDialog.tsx:245`,
`frontend/src/features/player-detail/PlayerTradingCard.tsx:607`
**Apply to:** the new live region — note both precedents put the attribute on the always-rendered
interactive element itself; this phase's shape (separate `sr-only` span, present-but-empty per
D-07) is new territory, not a direct copy. See "No Analog Found."

### Muted message styling
**Source:** `frontend/src/features/match/MatchEventTimeline.tsx:295-296, 305, 309, 342-344` (own file)
**Apply to:** the new `TimelineMessage` sub-component — `text-sm text-muted-foreground` (and
`text-destructive` for the untouched error state) must stay byte-identical.

### Inline pluralization ternary
**Source:** `frontend/src/features/stats/TopPerformersTable.tsx:49-53, 110-115`
**Apply to:** the live-region text — same "no shared utility" call as Phase 105 (D-05 in this
phase's CONTEXT references it directly).

## No Analog Found

| File / Pattern | Role | Data Flow | Reason |
|------|------|-----------|--------|
| Standalone `sr-only` `aria-live="polite"` region (not on a visible interactive element) | n/a (JSX fragment within the component) | event-driven (announces on toggle) | The two existing `aria-live` uses in this codebase are both on a `<Button>` whose own visible text is what changes; there is no prior "hidden node, empty until an event fires" region anywhere in `frontend/src`. Planner/executor should treat D-05–D-08 in `106-CONTEXT.md` as the spec and the two Button precedents plus the file's own `sr-only` span as the only available raw material — no existing full pattern to copy wholesale. |
| Same-DOM-node-identity test assertion (proving no unmount/remount across a toggle) | test | n/a | Grepped `frontend/src` for `isSameNode`, `same node`, `node identity`, `referential` — zero hits. No existing test in this repo asserts DOM node stability across a re-render. The executor will need to write this from first principles: capture a node reference (e.g. `screen.getByRole('checkbox').closest('...')` or a `data-testid` on the row wrapper) before the toggle, and assert `===`/`.toBe()` against the same query's result after `fireEvent.click`. |

## Metadata

**Analog search scope:** `frontend/src/features/match/`, `frontend/src/features/roster/`,
`frontend/src/features/player-detail/`, `frontend/src/features/stats/` (per CONTEXT's named
analogs); grepped all of `frontend/src` for `aria-live`, `role="status"`, and same-node-identity
test idioms.
**Files scanned:** `MatchEventTimeline.tsx`, `MatchEventTimeline.test.tsx`,
`MatchEventsSection.tsx`, `MatchEventsSection.test.tsx`, `GetLinkDialog.tsx`,
`PlayerTradingCard.tsx`, `TopPerformersTable.tsx`, `TopPerformersTable.test.tsx`.
**Pattern extraction date:** 2026-09-24
