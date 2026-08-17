# Phase 82: Frontend UX Fixes - Pattern Map

**Mapped:** 2026-08-17
**Files analyzed:** 5 modified, 1 test file extended
**Analogs found:** 5 / 5

**Line-number drift note (verified against live files 2026-08-17):** CONTEXT.md's refs are close
but two are off by ~1 line: `MatchTable.tsx` metadata div is `195-205` (not `196-204`); everything
else in `<canonical_refs>` matched exactly (`LeagueStandingsTable.tsx:119/148/171/181/186`,
`TournamentDetailPage.tsx:15/126`, `MatchTable.tsx:160/182`, `MatchDetailPage.tsx:186/198`,
`ImportDialog.tsx:446`, `CupBracketSection.tsx` canWrite pattern).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/features/tournament/LeagueStandingsTable.tsx` | component | CRUD (mutations gated by role) | `frontend/src/features/tournament/CupBracketSection.tsx` | exact (same page, same `canWrite`-as-prop idiom, same author) |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | component (page) | request-response | itself — `CupBracketSection` call site at `:126` is the pattern to mirror for `LeagueStandingsTable` | exact (same file, sibling call site) |
| `frontend/src/features/match/MatchTable.tsx` | component | CRUD / render | itself — `truncate`/`min-w-0` idiom already used at `:186` (opponent), `TournamentTable.tsx:127`, `PlayerTable.tsx:97` | exact |
| `frontend/src/features/match/MatchDetailPage.tsx` | component (page) | request-response | `frontend/src/features/match/MatchTable.tsx` (`useNavigate` + click-time origin) and `frontend/src/features/tournament/CupBracketSection.tsx:120` (`<Link>` entry point) | role-match (first `useLocation()`/`useNavigate()` consumer on this page) |
| `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` | test | request-response (RTL render + assert) | `frontend/src/features/match/MatchTable.test.tsx` `hideActions` describe block (`:228`) | exact (nearest analog for `canWrite`-gated authz assertions) |
| `frontend/src/features/tournament/CupBracketSection.tsx` | component | CRUD (mutations gated by role) | (unmodified — reference only) | — |
| `frontend/src/features/import/ImportDialog.tsx` | component | event-driven (post-mutation navigate) | (unmodified — reference only, needs `state={{ from: '/import' }}` added to its `navigate()` call at `:446`) | — |

## Pattern Assignments

### `frontend/src/features/tournament/LeagueStandingsTable.tsx` (component, CRUD)

**Analog:** `frontend/src/features/tournament/CupBracketSection.tsx`

**Prop-gating pattern** (`CupBracketSection.tsx:16, 195`):
```typescript
interface CupBracketSectionProps {
  tournamentId: number;
  canWrite: boolean;
}
export function CupBracketSection({ tournamentId, canWrite }: CupBracketSectionProps) {
```

**Inline-conditional gating on raw JSX (not TanStack columns)** (`CupBracketSection.tsx:82, 122, 169, 279`):
```typescript
{canWrite && editing ? ( /* edit controls */ ) : ( /* read-only */ )}
{canWrite && match.type === 'EXTERNAL' && ( /* per-row delete */ )}
// AddExternalMatchForm early-returns null for viewers:
if (!canWrite) return null;
{canWrite && (showNewRound ? (/* form */) : (/* + Add button */))}
```

**Apply to `LeagueStandingsTable.tsx`:**
1. Add `canWrite: boolean` to `LeagueStandingsTableProps` (currently `tournamentId` only, line 20-22).
2. Wrap the actions `<td>` body (line 138-154, the `!row.isOurTeam && (<div className="flex items-center gap-1">...</div>)`) with an additional `canWrite &&` — both the Edit/Del pair (147-150) and the mid-edit Save/Cancel pair (141-145) render from this same conditional block, so gating the outer wrapper covers both control groups D-05 requires in one change.
3. Wrap the trailing "Add team form / + Add team button" block (line 164-187) in `canWrite && (...)`.
4. Do NOT touch the edit `<Input>` at line 119 directly — it is already unreachable for viewers once `editingId` can never be set (Edit button gated), but per D-05's defense-in-depth framing, gating the Edit button itself (line 148) is what prevents `editingId` from ever being set for a viewer.

---

### `frontend/src/features/tournament/TournamentDetailPage.tsx` (page)

**Analog:** itself — sibling call site pattern already exists

**Existing sibling pattern** (`:126`):
```typescript
<CupBracketSection tournamentId={tournamentId} canWrite={canWrite} />
```

**Apply:** change line 96 from
```typescript
<LeagueStandingsTable tournamentId={tournamentId} />
```
to
```typescript
<LeagueStandingsTable tournamentId={tournamentId} canWrite={canWrite} />
```
`canWrite` is already in scope (`useCanWrite()` at line 15) — no new import needed.

---

### `frontend/src/features/match/MatchTable.tsx` (component)

**Analog:** itself — existing `truncate`/`min-w-0` idiom used elsewhere in the same file and sibling tables

**Existing idiom to copy** (`MatchTable.tsx:185-186`, primary name):
```typescript
<div className="flex-1 min-w-0">
  <span className="font-medium text-sm truncate block">{match.opponent}</span>
</div>
```

**Target — metadata line, currently unbounded** (`MatchTable.tsx:195-205`, verified live; CONTEXT.md said `196-204`, off by one):
```typescript
<div className="mt-1.5 text-xs text-muted-foreground">
  {formatMatchDate(match.matchDate)}
  {' · '}
  {match.homeAway ? (match.homeAway === 'HOME' ? 'Home' : 'Away') : '—'}
  {!hideTournamentColumn && (
    <>
      {' · '}
      <span>{match.tournamentName}</span>
    </>
  )}
</div>
```

**D-02 fix — add `truncate min-w-0` to the whole div** (per CONTEXT.md D-02, not to the inner `<span>`):
```typescript
<div className="mt-1.5 text-xs text-muted-foreground truncate min-w-0">
```
This is a single class-list change on the existing div — no structural change, no new wrapper.

**Tournament-card proof test target (D-01):** `frontend/src/features/tournament/TournamentTable.tsx` — grep for its card-stack second line (format Badge + season + formatted date) to confirm it is bounded content and write a long-name unit test asserting height stays bounded; do not preemptively add `truncate` there unless the test fails.

---

### `frontend/src/features/match/MatchDetailPage.tsx` (page)

**Analog A — reading location.pathname at click time:** `frontend/src/features/match/MatchTable.tsx:11, 63, 160, 182` already imports `useNavigate` and calls `navigate(...)` from two click sites (desktop row `onRowClick` at `:160`, mobile card `onClick` at `:182`). This is the pattern to extend with `state={{ from: location.pathname }}` — needs `useLocation` added alongside the existing `useNavigate` import.

**Analog B — `<Link>` entry point outside MatchTable:** `frontend/src/features/tournament/CupBracketSection.tsx:120` (the cup-bracket "View" link) — needs `state={{ from: location.pathname }}` added to its `<Link to=... state={...}>` the same way.

**Analog C — post-mutation navigate:** `frontend/src/features/import/ImportDialog.tsx:24, 446`:
```typescript
const navigate = useNavigate();
...
<Button onClick={() => { onOpenChange(false); navigate(`/matches/${confirmResult.matchId}`); }}>
```
Per D-03's generic rule and the Flagged Assumption, add `{ state: { from: '/import' } }` as the second arg to `navigate(...)` here (or via `useLocation().pathname`, which will resolve to `/import` since `ImportDialog` is rendered from `ImportPage.tsx:32`). State this choice explicitly in the plan per the Flagged Assumption's instruction — do not silently special-case it.

**Target — hardcoded back links to replace** (`MatchDetailPage.tsx:186-188` error branch, `:198-200` header — both verified at exact CONTEXT.md line numbers):
```typescript
<Link to="/matches" className="text-sm text-muted-foreground hover:underline">
  &larr; Matches
</Link>
```

**New pattern to introduce** — `MatchDetailPage` currently has no `useLocation`/`useNavigate` (verified: only `useParams, Link` imported at line 2). Add:
```typescript
import { useParams, Link, useLocation } from 'react-router-dom';
...
const location = useLocation();
const from = (location.state as { from?: string } | null)?.from ?? '/matches';
const backLabel = (location.state as { from?: string } | null)?.from ? '← Back' : '← Matches';
```
Apply `from`/`backLabel` at both the error-branch link (line 186-188) and header link (line 198-200), per D-04.

---

### `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` (test)

**Analog:** `frontend/src/features/match/MatchTable.test.tsx` `hideActions` describe block (`:228`)

**Existing authz-test pattern to copy** (`MatchTable.test.tsx:87-94, 228-255`):
```typescript
it('renders the Delete button when canWrite={true}', () => {
  render(
    <MatchTable matches={matches} canWrite={true} onDelete={vi.fn()} />
  );
  ...
});

it('hideActions suppresses the Actions column and every Delete button even when canWrite is true (T-75-03-01)', () => {
  render(
    <MatchTable matches={matches} canWrite={true} onDelete={vi.fn()} hideActions />
  );
  ...
});
```

**Apply to `LeagueStandingsTable.test.tsx`:** the file already drives into edit mode at `:119-166` (existing setup, reuse per D-05/D-08 — do not write new machinery). Add a new `describe('authz gating')` block (or extend existing, per Claude's Discretion) with three cases:
1. `canWrite={false}`: assert no Edit/Del buttons render for any row.
2. `canWrite={false}`: assert no `+ Add team` button/form renders.
3. `canWrite={true}` + existing edit-mode setup: assert Save/Cancel render; `canWrite={false}` variant: assert the row never reaches edit mode (Edit button absent so `editingId` can never be set).

Default prop to add to every existing render call in this file that doesn't yet pass `canWrite`: `canWrite={true}` (matches current always-visible manager behavior) so the pre-existing inline-edit/add/delete tests stay green after `canWrite` becomes required.

---

## Shared Patterns

### `canWrite`-as-prop gating (established since Phase 50)
**Source:** `frontend/src/hooks/useCanWrite.ts` (single source of truth) + `frontend/src/features/tournament/CupBracketSection.tsx`
**Apply to:** `LeagueStandingsTable.tsx`, `TournamentDetailPage.tsx` call site
Two valid idioms in this codebase — pick per surface shape:
- **TanStack columns:** conditionally construct the column array (`MatchTable.tsx:127`, `TournamentTable.tsx:69`, `columns.tsx:79`).
- **Raw JSX / mobile cards:** `{canWrite && (...)}` inline (`MatchTable.tsx:206`, `CupBracketSection.tsx:82/122/169/279`). `LeagueStandingsTable` is a plain `<table>` (not TanStack), so it must use this second idiom.

### `truncate` + `min-w-0` overflow guard
**Source:** `frontend/src/features/match/MatchTable.tsx:185-186` (opponent), `TournamentTable.tsx:127`, `PlayerTable.tsx:97`
**Apply to:** `MatchTable.tsx:195-205` metadata div (whole-div truncation per D-02, not the inner span)

### `location.state`-carried navigation origin
**Source:** new pattern — no existing analog in this codebase currently uses `location.state`. Nearest precedent is `useNavigate()` already imported and called from `MatchTable.tsx` (`:11, 63, 160, 182`) and `ImportDialog.tsx` (`:24, 446`); both need a `state: { from: ... }` argument added. `CupBracketSection.tsx:120`'s `<Link>` needs the same `state` prop.
**Apply to:** all four entry paths (`MatchTable.tsx` desktop row click, `MatchTable.tsx` mobile card click, `CupBracketSection.tsx:120` View link, `ImportDialog.tsx:446` post-import navigate) plus the two back-links in `MatchDetailPage.tsx` (`:186`, `:198`).

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `frontend/src/features/match/MatchDetailPage.tsx` back-link `location.state` read | component | request-response | No existing page in this codebase reads `useLocation().state` for back-navigation; this is a genuinely new pattern (D-03 explicitly rejects the alternatives that would have analogs, e.g. `navigate(-1)` or a `?from=` query param). Build from React Router's `useLocation()`/`Link state` API directly, not from an in-repo analog.

## Metadata

**Analog search scope:** `frontend/src/features/tournament/`, `frontend/src/features/match/`, `frontend/src/features/import/`, `frontend/src/hooks/`
**Files scanned:** `LeagueStandingsTable.tsx`, `LeagueStandingsTable.test.tsx`, `TournamentDetailPage.tsx`, `CupBracketSection.tsx`, `MatchTable.tsx`, `MatchTable.test.tsx`, `MatchDetailPage.tsx`, `ImportDialog.tsx`
**Pattern extraction date:** 2026-08-17
