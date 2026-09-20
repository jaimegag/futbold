# Phase 98: Player Card & Mobile Polish - Pattern Map

**Mapped:** 2026-09-18
**Files analyzed:** 6 (2 backend, 4 frontend; 1 backend file gets both a new method and a new route, 1 frontend file gets a new query branch)
**Analogs found:** 6 / 6 (all exact — every file being touched has a same-file precedent one line away, per D-98-01/D-98-11's "established pattern, zero new business logic" framing)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` (new `GET /api/players/{playerId}/view/tournaments` handler) | controller | request-response (CRUD read) | same file, `:29-42` (`getManagerPlayerStats` / `getManagerMatchHistory`) | exact — same class, same handler shape, same session-gated manager-mirror pattern |
| `backend/src/main/java/com/futbold/tournament/TournamentService.java` (no new method — `findByPlayerId` reused verbatim) | service | CRUD read | same file, `:38-43` (`findByPlayerId`) | exact — zero new code, D-98-01 explicitly reuses this untouched |
| `backend/src/main/java/com/futbold/tournament/TournamentRepository.java` (no change — `findByPlayerSquadMembership` reused verbatim) | repository | CRUD read | same file, `:18-29` | exact — zero new code (D-98-02) |
| `frontend/src/api/playerView.ts` (new `getManagerTournaments` client function) | service (API client) | request-response | same file, `:69-70` (`getManagerMatchHistory`) | exact — same file, same manager-endpoint fetch shape |
| `frontend/src/lib/queryKeys.ts` (new player-scoped manager tournaments key) | utility (query-key factory) | transform | same file, `:23-26` (`viewSeasons`/`viewTournaments` token-mode keys) | role-match — needs a NEW manager-mode sibling key, not a copy of the token one (see Pattern Assignments) |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` (`:156-160` manager branch of the tournaments query) | component (data-fetch branch inside a component) | request-response | same file, same lines — the token branch (`:151-152`, `:157-158`) is the sibling to converge with | exact — a one-line ternary-arm change, not a new component |
| `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` (`:142-156` manager-mode assertion — inverts, not adds) | test | request-response | same file, `:125-141` (the token-mode assertion, unchanged, the shape the inverted manager assertion must mirror) | exact |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` `PitchView` (`:152-153` dot size/font formulas, `:172` value threshold) | component (presentation formula) | transform (render-time sizing) | same file, same lines (the existing desktop formula is the thing being branched, not replaced) | exact — a breakpoint-gated variant of the existing formula, same function |
| `frontend/src/features/roster/columns.tsx` (`:82` actions column `header`) | config (TanStack Table column def) | transform (render function) | same file, `:23-76` (the other column defs in `buildColumns`, none of which use a function-valued `header` yet) — and cross-file, `MatchTable.tsx:144-146` / `TournamentTable.tsx:97-99` (siblings using the same `header: 'Actions'` string, explicitly NOT changed per D-98-12) | exact for the fix site; MatchTable/TournamentTable are the "why not touch these" comparators |

## Pattern Assignments

### `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` (controller, request-response)

**Analog:** same file, `:29-42`

**Imports pattern** (lines 1-16) — already present, no new imports needed since `TournamentDto`/`TournamentService` are already imported for the token-side handler at `:107-116`:
```java
import com.futbold.tournament.TournamentDto;
import com.futbold.tournament.TournamentService;
import java.util.List;
```

**Core pattern to copy** (lines 29-42 — the two existing manager mirrors):
```java
@GetMapping("/api/players/{playerId}/view/stats")
public PlayerViewDto.StatsResponse getManagerPlayerStats(
        @PathVariable Long playerId,
        @RequestParam(required = false) List<Long> tournamentIds,
        @RequestParam(required = false) List<String> seasons) {
    Player player = playerViewService.getPlayerById(playerId);
    return playerViewService.getPlayerStats(player, tournamentIds, seasons);
}

@GetMapping("/api/players/{playerId}/view/matches")
public PlayerViewDto.MatchHistoryResponse getManagerMatchHistory(@PathVariable Long playerId) {
    Player player = playerViewService.getPlayerById(playerId);
    return playerViewService.getMatchHistory(player);
}
```

**New handler, following the pattern exactly** (place after `:42`, before the `--- Token management endpoints ---` comment at `:44`):
```java
@GetMapping("/api/players/{playerId}/view/tournaments")
public List<TournamentDto.TournamentResponse> getManagerTournaments(@PathVariable Long playerId) {
    playerViewService.getPlayerById(playerId); // 404s if the player doesn't exist — same guard the two mirrors above use
    return tournamentService.findByPlayerId(playerId);
}
```
Note: `playerViewService.getPlayerById(playerId)` in the two existing mirrors both discard the `Player` result implicitly via the field name unused warning is avoided because they DO use it (`getPlayerStats(player, ...)`). For the tournaments handler `findByPlayerId` only needs the `playerId` long, not the `Player` object, but calling `getPlayerById` first is what makes an unknown `playerId` 404 instead of silently returning `[]` — check `PlayerViewService.getPlayerById`'s throw behavior before wiring this so the 404 contract matches its siblings.

**Auth/session pattern:** none needed beyond Spring Security's existing session filter — this route sits in the manager block (`/api/players/**`), which the security config already gates by session (no `resolvedPlayer` interceptor involved, unlike the token block below it).

**Error handling pattern:** implicit — `playerViewService.getPlayerById` throws `ResponseStatusException(NOT_FOUND, ...)` (same as the other two manager mirrors), caught by the global `ResponseStatusException` → JSON mechanism (Spring's built-in, no custom `GlobalExceptionHandler` touch needed since no new exception type is introduced).

**What NOT to copy:** the token-side handler's `resolvedPlayer` HttpServletRequest-attribute defense-in-depth check (`:107-116`) — that pattern exists because the token interceptor sets `resolvedPlayer` for the whole `/api/player/{token}/**` group. The manager route has no interceptor and no token; `getPlayerById(playerId)`'s own 404 is the manager-side equivalent, exactly as `:29-42` already establish.

---

### `backend/src/main/java/com/futbold/tournament/TournamentService.java` / `TournamentRepository.java` — zero new code

**Analog:** same files, `TournamentService.java:38-43`, `TournamentRepository.java:18-29`

Both `findByPlayerId` and `findByPlayerSquadMembership` are reused **exactly as-is** — D-98-01/D-98-02's entire point is that no new service or repository logic exists. Do not add an overload or a manager-specific variant; the controller calls `tournamentService.findByPlayerId(playerId)` directly, the same call the token handler at `PlayerViewController.java:115` already makes.

---

### `frontend/src/api/playerView.ts` (service/API client, request-response)

**Analog:** same file, `:69-70` (`getManagerMatchHistory`)

**Imports pattern** (lines 1-4) — already present, no new imports needed:
```typescript
import { API_BASE } from './config';
import { handleResponse } from './client';
import type { Tournament, StandingsResponse, BracketResponse } from '@/types/tournament';
```

**Core pattern to copy** (line 69-70):
```typescript
getManagerMatchHistory: (playerId: number) =>
  fetch(`${API_BASE}/api/players/${playerId}/view/matches`, { credentials: 'include' }).then(r => handleResponse<MatchHistoryResponse>(r)),
```

**New function, following the pattern exactly** (add alongside `getManagerMatchHistory` inside the `playerViewApi` object):
```typescript
getManagerTournaments: (playerId: number): Promise<Tournament[]> =>
  fetch(`${API_BASE}/api/players/${playerId}/view/tournaments`, { credentials: 'include' }).then(r =>
    handleResponse<Tournament[]>(r)
  ),
```
Note the return type is `Tournament[]` (imported from `@/types/tournament`), matching `getTournaments` (token mode, `:31-34`) — NOT the inline `TokenResponse`/`StatsResponse` interfaces declared lower in this same file. Both auth-mode functions must return the identical shape for CARD-20's convergence to hold.

**Error handling:** `handleResponse<T>` (from `./client`) — the shared response-parsing helper every function in this file already funnels through; no new error handling needed.

---

### `frontend/src/lib/queryKeys.ts` (utility, transform)

**Analog:** same file, `:23-26` (token-mode `players.view*` keys)

**Pattern to extend** (the `players` key group):
```typescript
players: {
  ...
  viewStats: (token: string) => ['player-view', 'stats', token] as const,
  viewMatches: (token: string) => ['player-view', 'matches', token] as const,
  viewSeasons: (token: string) => ['player-view', 'seasons', token] as const,
  viewTournaments: (token: string) => ['player-view', 'tournaments', token] as const,
  ...
```

**New key** — CONTEXT.md leaves the exact name to Claude's Discretion, but it must be a **player-scoped manager key**, not a reuse of the global `queryKeys.tournaments.all` the manager branch currently falls back to (`PlayerTradingCard.tsx:157`, `tournamentsApi.getAll` branch). Suggested, following the `viewX(token)` naming shape but keyed by `playerId` instead of `token` (there is no token in manager mode):
```typescript
viewTournamentsManager: (playerId: number) => ['player-view', 'tournaments-manager', playerId] as const,
```
Any name is acceptable per Claude's Discretion, but it MUST be distinct from `viewTournaments(token)` (cache-isolation reasons identical to the `cardStats` key's `token ?? 'manager'` discriminant documented at `:28-34` — two auth modes must never collide in the query cache, the exact BUG-03 class this codebase has already been bitten by once).

---

### `frontend/src/features/player-detail/PlayerTradingCard.tsx` (component, request-response)

**Analog:** same file, same block — the token arm of the existing ternary is the sibling to converge with.

**Current code** (`:156-160`, the branch being changed):
```typescript
const { data: tournaments = [] } = useQuery({
  queryKey: token ? queryKeys.players.viewTournaments(token) : queryKeys.tournaments.all,
  queryFn: () => (token ? playerViewApi.getTournaments(token) : tournamentsApi.getAll()),
  enabled: !isControlled,
});
```

**Converged code** (manager arm now calls the new player-scoped endpoint):
```typescript
const { data: tournaments = [] } = useQuery({
  queryKey: token
    ? queryKeys.players.viewTournaments(token)
    : queryKeys.players.viewTournamentsManager(playerId),
  queryFn: () => (token ? playerViewApi.getTournaments(token) : playerViewApi.getManagerTournaments(playerId)),
  enabled: !isControlled,
});
```
Note `tournamentsApi` (imported at `:8`) may become an unused import in this file once this is the only manager-mode call site for tournaments — check for other `tournamentsApi` usages in this file before removing the import (there are none currently in the excerpt read, but re-grep before deleting to avoid an unused-import lint failure per the frontend gate).

**Everything else in this file is locked unchanged** (D-98-04): the `tournaments.length > 0` guard at `:286`, the `isEmptySelection` derivation at `:200-202`, the `enabled: !isEmptySelection` guard at `:226`, and the one-time seeding effect at `:167-172` all consume `tournaments` positionally and need zero edits — they already work correctly once `tournaments` is populated from the right source.

---

### `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` (test, request-response — dual-auth mock shape)

**Analog:** same file, `:124-158` (`describe('AUTH-06: filter-option query routing')`) — this is the exact "dual-auth frontend test file exercising both manager-session and token modes in one file" shape the phase context calls for; no new file, no new describe block needed, only the manager-mode assertion inverts.

**Mock setup pattern already present** (lines 15-26, 38-54) — no changes needed, `playerViewApi.getTournaments` is already mocked; add `getManagerTournaments` to the mock object:
```typescript
vi.mock('@/api/playerView', () => ({
  playerViewApi: {
    getManagerStats: vi.fn(),
    getStats: vi.fn(),
    getMatchHistory: vi.fn(),
    generateToken: vi.fn(),
    getExistingToken: vi.fn(),
    getManagerMatchHistory: vi.fn(),
    getSeasons: vi.fn(() => Promise.resolve([])),
    getTournaments: vi.fn(() => Promise.resolve([])),
    getManagerTournaments: vi.fn(() => Promise.resolve([])), // NEW — mirrors getTournaments' default
  },
}));
```

**Token-mode assertion, unchanged** (`:125-141` — the shape to mirror):
```typescript
it('calls playerViewApi.getSeasons/getTournaments (not the manager endpoints) when a token is present', async () => {
  mockPlayerViewApi.getSeasons.mockResolvedValue([]);
  mockPlayerViewApi.getTournaments.mockResolvedValue([]);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <PlayerTradingCard playerId={1} player={PLAYER} token="abc123" />
    </QueryClientProvider>,
  );
  await waitFor(() => {
    expect(mockPlayerViewApi.getSeasons).toHaveBeenCalledWith('abc123');
    expect(mockPlayerViewApi.getTournaments).toHaveBeenCalledWith('abc123');
  });
  expect(mockStatsApi.getSeasons).not.toHaveBeenCalled();
  expect(mockTournamentsApi.getAll).not.toHaveBeenCalled();
});
```

**Manager-mode assertion at `:142-156` — INVERT, don't add** (per CONTEXT.md's Folded Todos section and the phase's `code_context` note). The old body asserted `tournamentsApi.getAll()` was called in manager mode; the new body must assert `playerViewApi.getManagerTournaments(playerId)` is called instead, and that `tournamentsApi.getAll` is NOT:
```typescript
it('calls statsApi.getSeasons/playerViewApi.getManagerTournaments (not tournamentsApi.getAll) in manager mode (no token)', async () => {
  mockStatsApi.getSeasons.mockResolvedValue([]);
  mockPlayerViewApi.getManagerTournaments.mockResolvedValue([]);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <PlayerTradingCard playerId={1} player={PLAYER} />
    </QueryClientProvider>,
  );
  await waitFor(() => {
    expect(mockStatsApi.getSeasons).toHaveBeenCalled();
    expect(mockPlayerViewApi.getManagerTournaments).toHaveBeenCalledWith(1);
  });
  expect(mockPlayerViewApi.getSeasons).not.toHaveBeenCalled();
  expect(mockPlayerViewApi.getTournaments).not.toHaveBeenCalled();
  expect(mockTournamentsApi.getAll).not.toHaveBeenCalled(); // was previously asserted TO be called — this line is the inversion
});
```

**D-05 empty-selection export test** (`:425` region, not re-read here since it needs no change) — already pins the empty-state/disabled-export behavior CARD-20 relies on for D-98-04; verify it still passes unmodified, do not touch it.

**`renderCard` helper's pre-seed** (`:91-95`) seeds `['tournaments']` (the global key) for the manager path — once the manager branch stops calling `tournamentsApi.getAll`, this pre-seed becomes irrelevant noise for tests that exercise the by-tournament tab; check whether tests relying on this pre-seed need to instead pre-seed the new manager-scoped key or simply mock `getManagerTournaments`'s resolved value directly (the latter is simpler and matches how `getTournaments` is already handled in the token-mode tests, which mock the function rather than pre-seeding a query key).

---

### `frontend/src/features/stats/PositionBreakdownTable.tsx` `PitchView` (component, transform / render-time sizing)

**Analog:** same file, same lines — this is a breakpoint-gated variant of the EXISTING formula, not a new component or a new file.

**Current code, the formula being branched** (`:143-180`):
```tsx
<div className="relative w-full aspect-[3/4] overflow-hidden rounded-md border bg-slate-50">
  ...
  {entries.map(entry => {
    if (!isPitchPosition(entry.position)) return null;
    const [left, top] = PITCH[entry.position];
    const size = 21 + (entry.pct / denom) * 26;
    const fontSize = size < 30 ? 7 : 8.5;
    const title = `${entry.position}: ${entry.minutes} min (${entry.pct.toFixed(0)}%)`;
    return (
      <div
        key={entry.position}
        className="absolute rounded-full flex flex-col items-center justify-center"
        style={{
          left: `${left}%`,
          top: `${top}%`,
          transform: 'translate(-50%, -50%)',
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: dotFill(entry.position, DOT_ALPHA),
        }}
        title={title}
      >
        <span className="font-bold text-foreground leading-none" style={{ fontSize: `${fontSize}px` }}>
          {entry.position}
        </span>
        {size >= 34 && (
          <span className="font-semibold text-foreground leading-none" style={{ fontSize: `${fontSize - 1}px` }}>
            {valueMode === 'pct-min' ? `${entry.minutes}′` : `${entry.pct.toFixed(0)}%`}
          </span>
        )}
      </div>
    );
  })}
</div>
```

**Existing reactive-media-query precedent to copy the SHAPE of** — `PlayerTradingCard.tsx:72-81`'s `canShareFiles` probe (the UI-SPEC explicitly names this as the mechanism precedent, though note it must be made reactive here, unlike that memoized-once probe):
```typescript
const canShareFiles = useMemo(
  () =>
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches &&
    navigator.canShare({ files: [new File([], 'probe.png', { type: 'image/png' })] }),
  [],
);
```
UI-SPEC's required adaptation: use `window.matchMedia('(max-width: 639.98px)')` and **listen for the MediaQueryList `change` event** (via `useState` + `useEffect` with an `addEventListener('change', ...)` / cleanup), not a one-time `useMemo` — a phone-diagram viewer rotating orientation is a realistic case this component must react to, unlike the share-capability probe's device-fixed assumption.

**New formula shape** (per UI-SPEC's Pitch Diagram Sizing Contract — full formula table), gated on the phone `matchMedia` boolean and applied only inside the pitch box which additionally needs `container-type: inline-size` (inline style or a Tailwind arbitrary-property class) so `cqw` units resolve against the pitch box, not the viewport:
```tsx
const size = isPhone
  ? `${12 + (entry.pct / denom) * 15}cqw`
  : `${21 + (entry.pct / denom) * 26}px`;
const dotSizeNum = 12 + (entry.pct / denom) * 15; // cqw numeric value, phone-path only, for the derived thresholds below
const fontSize = isPhone
  ? `${Math.max(3.4, dotSizeNum * 0.30)}cqw`
  : `${size < 30 ? 7 : 8.5}px`; // desktop branch keeps the numeric `size` (px), not the string above — keep the two branches' `size` types straight when implementing
const showValue = isPhone ? dotSizeNum >= 19.6 : size >= 34;
```
**Caution for the executor, not a copy-paste-ready block:** the desktop branch's `size` is currently a bare number used both for the inline `width`/`height` px value AND the `size < 30` / `size >= 34` comparisons. Once a phone branch introduces a string (`'Ncqw'`) for `width`/`height`, keep a **separate numeric** variable per branch for the comparisons (`dotSizeNum` above) — do not compare a `'12cqw'` string against `30` the way today's single-formula code compares a bare `size` number, or the phone branch's value/label thresholds silently misfire (always-true or always-false depending on JS's string-to-number coercion behavior for a suffixed string, which is `NaN` and thus always `false`).

**D-15 alpha lock — do not touch:** `DOT_ALPHA = 0.55` (`:83`) and `dotFill()` (`:64-67`) are unaffected by this change and must not be edited; the UI-SPEC explicitly documents why a larger label only relieves, never reopens, that contrast constraint.

**Acceptance gate — cannot be proven by any vitest test in this repo:** jsdom has no layout engine, so `cqw` resolution, actual rendered font/dot pixel size, and visual "does this look large enough" cannot be asserted in `PositionBreakdownTable.test.tsx` (if one exists) or any other jsdom-based test. The UI-SPEC's own acceptance gate requires a real-browser check at 360px and 390px — a class-string assertion (e.g. "the container has `container-type: inline-size`") is not proof of the visual outcome, only of the mechanism being wired.

---

### `frontend/src/features/roster/columns.tsx` (config, transform)

**Analog:** same file — the fix is entirely local; `MatchTable.tsx:144-146` / `TournamentTable.tsx:97-99` are the "already consistent, deliberately untouched" comparators, not sources to copy code from.

**Current code** (`:79-96`):
```tsx
if (canWrite) {
  cols.push({
    id: 'actions',
    header: 'Actions',
    enableSorting: false,
    cell: ({ row }) => (
      <PlayerRowActions
        player={row.original}
        size="sm"
        onEdit={actions.onEdit}
        onDeactivate={actions.onDeactivate}
        onReactivate={actions.onReactivate}
        onDelete={actions.onDelete}
        onGetLink={actions.onGetLink}
      />
    ),
  });
}
```

**Fix, per UI-SPEC's Roster Actions Header Contract (verbatim contract text)** — change only the `header` property, everything else in this column def is untouched:
```tsx
if (canWrite) {
  cols.push({
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    enableSorting: false,
    cell: ({ row }) => (
      <PlayerRowActions
        player={row.original}
        size="sm"
        onEdit={actions.onEdit}
        onDeactivate={actions.onDeactivate}
        onReactivate={actions.onReactivate}
        onDelete={actions.onDelete}
        onGetLink={actions.onGetLink}
      />
    ),
  });
}
```

**Why this aligns exactly (from `PlayerRowActions.tsx:19-22`, the origin of the mismatch):**
```typescript
const SIZE_CONFIG = {
  sm: { button: 'icon-sm', divider: 'h-4 mx-1', container: 'gap-1 justify-end' },
  xs: { button: 'icon-xs', divider: 'h-3.5 mx-0.5', container: 'gap-0.5 shrink-0' },
} as const;
```
The `sm` container's `justify-end` right-aligns the button row inside `TableCell`'s `p-2` padding; `text-right` on the header `div` right-aligns the label text inside `TableHead`'s `px-2` padding — same 8px padding both sides (from `components/ui/table.tsx`), so the two edges land on the same pixel column.

**Rendering path this flows through, unchanged** — `SortableHeader.tsx:8-13` (the non-sortable branch, since this column sets `enableSorting: false`):
```tsx
if (!canSort) {
  return (
    <TableHead data-testid={testId}>
      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
    </TableHead>
  );
}
```
`flexRender` already handles a function-valued `header` (that's what `flexRender` is for) — no change needed to `SortableHeader.tsx` itself, confirming D-98-11's "zero blast radius, one file" framing.

**Explicitly do NOT touch (D-98-12):**
- `frontend/src/features/match/MatchTable.tsx:144-152` (`header: 'Actions'`, cell wraps in a bare `stopPropagation` div — header and cell already agree, left-aligned both sides)
- `frontend/src/features/tournament/TournamentTable.tsx:97-110` (`header: 'Actions'`, cell renders `TournamentRowActions` bare — same already-consistent shape)
- `frontend/src/components/SortableHeader.tsx` (no `meta`/alignment infrastructure added — rejected as premature per D-98-11's calibration reasoning)
- `frontend/src/features/roster/PlayerRowActions.tsx` (buttons stay exactly where they are — D-98-10 moves the header, not the buttons)

**Acceptance gate — no vitest proof of visual alignment.** A test can assert the `header` render function returns a `div` with `text-right` (and that this element, not a raw text node, is what's inside `<TableHead>`), but jsdom cannot compute whether the rendered pixel position of that div's text lines up with `PlayerRowActions`' button row. Per CLAUDE.md's UI rule: "assert *which element* carries the class... and verify real truncation [alignment] in a browser." The real-browser check at 360px/390px is the only proof.

---

## Shared Patterns

### Manager/token dual-endpoint convergence (CARD-20's core mechanism)
**Source:** `PlayerViewController.java` (manager mirrors) + `playerView.ts` (client functions) + `PlayerTradingCard.tsx` (the consuming ternary)
**Apply to:** the new tournaments route/client-fn/query-branch triple

The established shape, already used twice in this codebase (stats, matches) and now extended to tournaments:
1. Backend: one session-gated `GET /api/players/{playerId}/view/{resource}` handler in `PlayerViewController` delegating to the SAME service method the token handler calls, with no new business logic.
2. Frontend API client: one `getManager{Resource}(playerId)` function in `playerView.ts`, parallel to the existing `get{Resource}(token)` token function, both returning the identical response type.
3. Component: a `token ? tokenPath : managerPath` ternary for both `queryKey` and `queryFn`, exactly mirroring the existing `viewStats`/`viewMatches` branches already in `PlayerTradingCard.tsx`.

### Query-key cache isolation (BUG-03 precedent)
**Source:** `queryKeys.ts:35-50` (`players.cardStats`'s `token ?? 'manager'` discriminant) and its origin comment at `PlayerTradingCard.test.tsx:186-191`
**Apply to:** the new manager tournaments query key

Any two auth modes sharing one query-key shape is a proven regression class in this codebase (BUG-03, caught by an explicit test). The new manager tournaments key must be structurally distinct from `viewTournaments(token)` — keyed by `playerId`, never by a token-shaped placeholder — so a shared `QueryClient` never conflates a manager's cached list with a token viewer's.

### `ResponseStatusException` → JSON (backend error handling, CLAUDE.md canonical)
**Source:** `TournamentService.java` (`findOrThrow`, `:420-423`) and every `PlayerViewController` token handler's inline 404 checks
**Apply to:** the new manager tournaments handler — no new exception type; the existing `getPlayerById` 404 path already covers "player not found" the same way the two existing manager mirrors do.

### `flex justify-end` / `text-right` alignment pairing (raw-table precedent, now extended to TanStack)
**Source:** `LeagueStandingsTable`, `PositionBreakdownTable`'s matrix `<th>`/`<td>` pairing (both `text-right` on both sides) — cited in CONTEXT.md's Established Patterns
**Apply to:** `roster/columns.tsx`'s actions column only (D-98-11) — NOT generalized into `SortableHeader`/`BrandTable`, per the explicit infrastructure-for-one-caller rejection.

## No Analog Found

None — every file this phase touches has a same-file or same-directory precedent already established by an earlier phase (93 for the tournament-scoping pattern, 90 for the pitch diagram, 71 for the roster table). This phase is explicitly scoped as three narrow fixes to already-shipped surfaces (per 98-UI-SPEC.md's opening scope note), so no new architectural pattern is introduced anywhere.

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/playerview/`, `backend/src/main/java/com/futbold/tournament/`, `backend/src/test/java/com/futbold/playerview/`, `frontend/src/api/`, `frontend/src/lib/`, `frontend/src/features/player-detail/`, `frontend/src/features/stats/`, `frontend/src/features/roster/`, `frontend/src/features/match/`, `frontend/src/features/tournament/`, `frontend/src/components/`
**Files scanned:** 15 (all confirmed git-tracked via `git ls-files`, no gitignored mirror paths encountered)
**Pattern extraction date:** 2026-09-18
