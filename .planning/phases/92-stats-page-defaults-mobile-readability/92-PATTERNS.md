# Phase 92: Stats Page Defaults & Mobile Readability - Pattern Map

**Mapped:** 2026-09-09
**Files analyzed:** 12
**Analogs found:** 12 / 12

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/src/main/resources/db/migration/V15__add_is_active_to_tournaments.sql` | migration | CRUD (DDL) | `V13__add_squad_size_to_tournaments.sql` | exact |
| `backend/src/main/java/com/futbold/tournament/Tournament.java` (add `isActive`) | model | CRUD | `Player.java` (`active` boolean field) | exact |
| `backend/src/main/java/com/futbold/tournament/TournamentDto.java` (add `isActive` to `TournamentResponse`) | model/DTO | CRUD | same file, existing `TournamentResponse` record | exact |
| `backend/src/main/java/com/futbold/tournament/TournamentService.java` (add `activate`/`deactivate`) | service | CRUD | `PlayerService.deactivate`/`reactivate` | exact |
| `backend/src/main/java/com/futbold/tournament/TournamentController.java` (add 2 `@PatchMapping`) | controller | request-response | `PlayerController` `/deactivate`/`/reactivate` | exact |
| `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` (remove/replace `findDistinctSeasons()`) or new `TournamentRepository` query | repository | CRUD | `TournamentRepository.findAllByOrderByCreatedAtDesc()` shape; existing `findDistinctSeasons()` being replaced | role-match |
| `backend/src/test/java/.../TournamentControllerIT.java` (extend) | test | request-response | same file, existing `@Test` methods (`createTournament_...`, `deleteTournament_returns204`) | exact |
| `frontend/src/types/tournament.ts` (add `isActive: boolean`) | model (types) | CRUD | same file, `Tournament` interface | exact |
| `frontend/src/features/tournament/useTournamentMutations.ts` (add `useActivateTournament`/`useDeactivateTournament`) | hook | CRUD | same file, `useDeleteTournament` | exact |
| `frontend/src/features/tournament/TournamentRowActions.tsx` (add Star/StarOff button) | component | request-response | `PlayerRowActions.tsx` (Deactivate/Reactivate toggle) | exact |
| `frontend/src/features/tournament/TournamentTable.tsx` (badge in desktop cell + mobile card) | component | CRUD (render) | `PlayerTable.tsx` (inactive-state badge/dimming pattern) + same file's own mobile card block | exact |
| `frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx` (width override delete, card stack, `min-w-0`) | component | request-response | `PlayerTable.tsx:72+` card stack (D-13 mandate) | exact |

## Pattern Assignments

### `backend/src/main/resources/db/migration/V15__add_is_active_to_tournaments.sql` (migration)

**Analog:** `backend/src/main/resources/db/migration/V13__add_squad_size_to_tournaments.sql`

**Full file (2 lines) — the whole pattern:**
```sql
ALTER TABLE tournaments ADD COLUMN squad_size INTEGER;
UPDATE tournaments SET squad_size = 7;
```

**Apply to V15 as (per D-03, no backfill; per D-05, partial unique index):**
```sql
ALTER TABLE tournaments ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX tournaments_is_active_unique ON tournaments (is_active) WHERE is_active;
```
Note: no `UPDATE` statement — D-03 is explicit that nothing is backfilled to active.

---

### `Tournament.java` (model)

**Analog:** `Player.java`'s `active` field (lines ~34-36) and `Tournament.java`'s own `squadSize` (lines 37-38, cited in CONTEXT.md as the field-add precedent).

**Player's boolean-flag pattern:**
```java
@Column(nullable = false)
@Builder.Default
private boolean active = true;
```

**Apply to Tournament as** (default false per D-03, no `@Builder.Default true`):
```java
@Column(name = "is_active", nullable = false)
@Builder.Default
private boolean isActive = false;
```
Follow existing `squadSize` column style for naming (`@Column(name = "...")`, camelCase field).

---

### `TournamentDto.java` (DTO)

**Analog:** same file, `TournamentResponse` record (lines 14-23).

**Current shape:**
```java
public record TournamentResponse(
    Long id,
    String name,
    String format,
    String season,
    LocalDate startDate,
    LocalDate endDate,
    Integer gameDuration,
    Integer squadSize
) {}
```

**Apply:** append `Boolean isActive` (or `boolean`) as the last field; update `TournamentService.toResponse()` construction call to pass `t.isActive()`. Per Discretion, `Create`/`UpdateTournamentRequest` do NOT need the field — only the two PATCH verbs write it.

---

### `TournamentService.java` (service — activate/deactivate)

**Analog:** `PlayerService.deactivate`/`reactivate` (lines 65-77):
```java
@Transactional
public PlayerDto.PlayerResponse deactivate(Long id) {
    Player player = findOrThrow(id);
    player.setActive(false);
    return toResponse(playerRepository.save(player));
}

@Transactional
public PlayerDto.PlayerResponse reactivate(Long id) {
    Player player = findOrThrow(id);
    player.setActive(true);
    return toResponse(playerRepository.save(player));
}
```

**Core CRUD pattern already used in `TournamentService` for `findOrThrow` / `toResponse`:**
```java
private Tournament findOrThrow(Long id) {
    return tournamentRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tournament not found"));
}
```

**Apply — `activate` must ALSO clear whichever row is currently active (D-05), so it diverges from the player mirror by one extra step:**
```java
@Transactional
public TournamentDto.TournamentResponse activate(Long id) {
    Tournament tournament = findOrThrow(id);
    tournamentRepository.findAll().stream()
        .filter(Tournament::isActive)
        .filter(t -> !t.getId().equals(id))
        .forEach(t -> { t.setActive(false); tournamentRepository.save(t); });
    tournament.setActive(true);
    return toResponse(tournamentRepository.save(tournament));
}

@Transactional
public TournamentDto.TournamentResponse deactivate(Long id) {
    Tournament tournament = findOrThrow(id);
    tournament.setActive(false);
    return toResponse(tournamentRepository.save(tournament));
}
```
(A `findByIsActiveTrue()` repository method is a cleaner alternative to `findAll().stream().filter` — planner's call; either satisfies D-05's "transactional clear-then-set" requirement. The partial unique index is the backstop regardless.)

**Error handling pattern:** identical `findOrThrow` → `ResponseStatusException(HttpStatus.NOT_FOUND, ...)`, already used throughout this file — no new error shape needed. If the unique index is somehow violated (race), `DataIntegrityViolationException` should be caught and rethrown as 409, mirroring `delete()`'s existing catch block:
```java
} catch (DataIntegrityViolationException e) {
    throw new ResponseStatusException(HttpStatus.CONFLICT,
            "Cannot delete tournament: it still has matches. Delete all matches first.");
}
```

---

### `TournamentController.java` (controller)

**Analog:** `PlayerController` (lines 42-49):
```java
@PatchMapping("/{id}/deactivate")
public PlayerDto.PlayerResponse deactivate(@PathVariable Long id) {
    return playerService.deactivate(id);
}

@PatchMapping("/{id}/reactivate")
public PlayerDto.PlayerResponse reactivate(@PathVariable Long id) {
    return playerService.reactivate(id);
}
```

**Apply verbatim to `TournamentController`, using `activate`/`deactivate` naming per D-01/D-02:**
```java
@PatchMapping("/{id}/activate")
public TournamentDto.TournamentResponse activate(@PathVariable Long id) {
    return tournamentService.activate(id);
}

@PatchMapping("/{id}/deactivate")
public TournamentDto.TournamentResponse deactivate(@PathVariable Long id) {
    return tournamentService.deactivate(id);
}
```
Place alongside the existing `@DeleteMapping("/{id}")` / before the "--- Standings ---" comment block, matching this controller's existing section-comment convention.

---

### Season source swap (D-09/D-10) — `PlayerMatchStatRepository.java` → `TournamentRepository.java`

**Analog (being replaced):** `PlayerMatchStatRepository.findDistinctSeasons()`:
```java
@Query("SELECT DISTINCT t.season FROM PlayerMatchStat pms JOIN pms.match m JOIN m.tournament t WHERE t.season IS NOT NULL ORDER BY t.season DESC")
List<String> findDistinctSeasons();
```

**Analog for the new query shape:** `TournamentRepository`'s existing derived-query style:
```java
public interface TournamentRepository extends JpaRepository<Tournament, Long> {
    List<Tournament> findAllByOrderByCreatedAtDesc();
}
```

**Apply — add to `TournamentRepository` (D-10 wording verbatim):**
```java
@Query("SELECT DISTINCT t.season FROM Tournament t WHERE t.season IS NOT NULL ORDER BY t.season DESC")
List<String> findDistinctSeasons();
```
(needs `import org.springframework.data.jpa.repository.Query;`). Then `StatsService.getDistinctSeasons()` (line 285-286) swaps its repository dependency from `statRepository.findDistinctSeasons()` to the new `tournamentRepository.findDistinctSeasons()` — inject `TournamentRepository` into `StatsService`. Delete the old method from `PlayerMatchStatRepository` once the swap is confirmed (D-09 sequencing: stage first, then fix).

**Consumer, unchanged:** `AggregateStatsController.getDistinctSeasons()`:
```java
@GetMapping("/api/stats/seasons")
public List<String> getDistinctSeasons() {
    return statsService.getDistinctSeasons();
}
```

---

### `TournamentControllerIT.java` (test)

**Analog:** same file's existing test shape (lines 54-93):
```java
@Test
void createTournament_returnsCreated() { ... }

@Test
void deleteTournament_returns204() { ... }
```
Extend with `activateTournament_clearsPreviouslyActive_returns200` and `deactivateTournament_returns200`, following the same `@BeforeEach cleanUp` + Testcontainers Postgres pattern already in this file (lines 23-50) — this is the one IT that can exercise the real partial-unique-index behavior (per Discretion note, a unit test cannot reach it).

---

### `frontend/src/types/tournament.ts` (types)

**Analog:** same file, `Tournament` interface.

**Current:**
```typescript
export interface Tournament {
  id: number;
  name: string;
  format: 'LEAGUE' | 'CUP';
  season: string | null;
  startDate: string | null;
  endDate: string | null;
  gameDuration: number | null;
  squadSize: number | null;
}
```

**Apply:** append `isActive: boolean;` as the last field.

---

### `useTournamentMutations.ts` (hook)

**Analog:** same file, `useDeleteTournament`:
```typescript
export function useDeleteTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tournamentsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all }),
  });
}
```

**Apply (add two new exports, same file, same import block):**
```typescript
export function useActivateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tournamentsApi.activate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all }),
  });
}

export function useDeactivateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tournamentsApi.deactivate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all }),
  });
}
```
Needs corresponding `activate`/`deactivate` functions added to `frontend/src/api/tournaments.ts` (not read directly, but same PATCH-fetch shape as `delete`/`update` there — verify at plan time).

---

### `TournamentRowActions.tsx` (component)

**Analog:** `PlayerRowActions.tsx`'s Deactivate/Reactivate toggle (lines ~44-64):
```tsx
{player.active ? (
  <Button
    variant="ghost"
    size={cfg.button}
    aria-label={`Deactivate ${player.name}`}
    title="Deactivate"
    className="text-muted-foreground hover:text-destructive"
    onClick={() => onDeactivate(player)}
  >
    <Power />
  </Button>
) : (
  <Button
    variant="ghost"
    size={cfg.button}
    aria-label={`Reactivate ${player.name}`}
    title="Reactivate"
    className="text-muted-foreground hover:text-green-600"
    onClick={() => onReactivate(player)}
  >
    <Power />
  </Button>
)}
```

**Apply — insert between Edit and the divider+Delete pair, per UI-SPEC Design Notes §1 (neutral coloring, NOT the player's destructive/green coloring since this is not a destructive-vs-positive binary):**
```tsx
{tournament.isActive ? (
  <Button
    variant="ghost"
    size={cfg.button}
    aria-label="Clear active tournament"
    title="Clear Active Tournament"
    className="text-muted-foreground hover:text-foreground"
    onClick={() => onDeactivate(tournament)}
    disabled={isPending}
  >
    <StarOff />
  </Button>
) : (
  <Button
    variant="ghost"
    size={cfg.button}
    aria-label={`Set ${tournament.name} as active tournament`}
    title="Set as Active"
    className="text-muted-foreground hover:text-foreground"
    onClick={() => onActivate(tournament)}
    disabled={isPending}
  >
    <Star />
  </Button>
)}
```
New props needed: `onActivate`, `onDeactivate` (deactivate name collides — this file has no existing `onDeactivate` today, unlike `PlayerRowActions`, so no rename conflict), plus an `isPending` boolean (per UI-SPEC: "the clicked button is disabled while its own mutation is `isPending`"). Import `Star, StarOff` from `lucide-react` alongside the existing `Pencil, Trash2`.

---

### `TournamentTable.tsx` (component — badge placement)

**Analog:** same file's Name-column cell (lines ~29-38) for the desktop wrap point, and its own mobile card block (lines ~120-149) for the mobile insertion point; `BRAND_ACCENT_ACTIVE_CLASS` export in `brand-table.tsx:34`:
```typescript
export const BRAND_ACCENT_ACTIVE_CLASS = 'bg-[#8b1c1c] text-[#fdecec]';
```

**Desktop — current Name cell:**
```tsx
cell: ({ row }) => (
  <button
    type="button"
    className="text-left font-medium hover:underline cursor-pointer"
    onClick={() => navigate(`/tournaments/${row.original.id}`)}
  >
    {row.original.name}
  </button>
),
```

**Apply (wrap in a flex row, badge as sibling — per UI-SPEC Design Notes §1, never inside the button):**
```tsx
cell: ({ row }) => (
  <div className="flex items-center gap-2">
    <button
      type="button"
      className="text-left font-medium hover:underline cursor-pointer"
      onClick={() => navigate(`/tournaments/${row.original.id}`)}
    >
      {row.original.name}
    </button>
    {row.original.isActive && (
      <Badge className={`${BRAND_ACCENT_ACTIVE_CLASS} font-semibold`}>Active</Badge>
    )}
  </div>
),
```
Import `BRAND_ACCENT_ACTIVE_CLASS` from `@/components/ui/brand-table` (already imports `BrandTable` from there).

**Mobile — current card top row (lines ~127-135):**
```tsx
<div className="flex items-center gap-2.5">
  <div className="flex-1 min-w-0">
    <button ... className="... block w-full min-w-0">
      <span className="truncate block">{tournament.name}</span>
    </button>
  </div>
  {canWrite && (
    <TournamentRowActions ... />
```

**Apply — insert badge between the name block and `TournamentRowActions`:**
```tsx
<div className="flex items-center gap-2.5">
  <div className="flex-1 min-w-0">
    <button ...>
      <span className="truncate block">{tournament.name}</span>
    </button>
  </div>
  {tournament.isActive && (
    <Badge className={`${BRAND_ACCENT_ACTIVE_CLASS} font-semibold`}>Active</Badge>
  )}
  {canWrite && (
    <TournamentRowActions ... />
  )}
</div>
```
`Badge` is already imported in this file. **Truncation trap note (CLAUDE.md / UI-SPEC E1):** the badge text is the fixed literal `"Active"`, never bounded/truncated, so the flex-`<Badge>` trap does not apply here — do not add `truncate` to this Badge.

---

### `PlayerMatchBreakdownDialog.tsx` (component — width, card stack, min-w-0)

**Analog for card-stack shape:** `PlayerTable.tsx:72+` mobile card block:
```tsx
<div className="md:hidden space-y-2" data-testid="roster-cards">
  ...
  <div className="bg-white rounded-md border p-3">
    <div className="flex items-center gap-2.5">
      ...
    </div>
  </div>
</div>
```

**D-14 — `DialogContent` width, current (line ~53):**
```tsx
<DialogContent className="w-[50vw] max-w-[50vw] sm:w-[50vw] sm:max-w-[50vw]">
```
**Apply:**
```tsx
<DialogContent className="sm:max-w-3xl">
```

**D-13 — below-`sm` card stack (new), mirroring `PlayerTable`'s container shape exactly but with breakdown-specific content, per UI-SPEC Design Notes §2:**
```tsx
<div className="sm:hidden space-y-2" data-testid="breakdown-cards">
  {data.map(row => (
    <div key={row.statId} className="bg-white rounded-md border p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-normal whitespace-nowrap">
          {format(parseISO(row.matchDate), 'dd MMM yyyy')}
        </span>
        <span className="truncate min-w-0 flex-1 text-right text-sm text-muted-foreground">
          {row.opponent}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center mt-2">
        <div>
          <div className="text-xs text-muted-foreground">Goals</div>
          <div className="text-base font-semibold tabular-nums">{row.goals}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Assists</div>
          <div className="text-base font-semibold tabular-nums">{row.assists}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Minutes</div>
          <div className="text-base font-semibold tabular-nums">{row.minutesPlayed}</div>
        </div>
      </div>
      <div className="flex flex-wrap gap-1 mt-2">
        {row.positionMinutes.filter(pm => pm.minutes > 0).map(pm => (
          <span key={pm.position} className="inline-flex items-center gap-0.5 rounded border border-input bg-muted px-1.5 py-0.5 text-xs">
            <span className="font-medium">{pm.position}</span>
            <span className="text-muted-foreground">{pm.minutes}'</span>
          </span>
        ))}
      </div>
    </div>
  ))}
</div>
```

**D-15 — `sm+` table wrapper, current (line ~77):**
```tsx
<div className="overflow-x-auto">
  <table ...>
```
**Apply:**
```tsx
<div className="hidden sm:block overflow-x-auto min-w-0">
  <table ...>
```
The `<table>` internals (lines 78-112) are unchanged — this is purely a wrapping-div className edit for the breakpoint split + the `min-w-0` fix.

---

## Shared Patterns

### Reversible-state PATCH verb pair
**Source:** `PlayerController.java:42-49` + `PlayerService.java:65-77`
**Apply to:** `TournamentController.java` / `TournamentService.java` (D-01/D-02)
```java
@PatchMapping("/{id}/deactivate")
public PlayerDto.PlayerResponse deactivate(@PathVariable Long id) {
    return playerService.deactivate(id);
}
```
No `confirm()` on the frontend side, no destructive styling — both verbs are reversible per CLAUDE.md §"API Conventions".

### `findOrThrow` + `ResponseStatusException` error handling
**Source:** `TournamentService.java` (`findOrThrow`, used by every existing service method in this class)
**Apply to:** the new `activate`/`deactivate` methods — identical shape, no new exception type introduced.

### `useMutation` + `invalidateQueries` hook shape
**Source:** `useTournamentMutations.ts` (all three existing exports)
**Apply to:** `useActivateTournament`/`useDeactivateTournament` — same `queryKeys.tournaments.all` invalidation target, so the badge (D-04) and Stats-page seed (D-06) both refresh from one invalidation.

### `md:hidden` / `sm:hidden` card-stack container shape
**Source:** `PlayerTable.tsx:72+` (`space-y-2`, `data-testid`, `bg-white rounded-md border p-3` per card)
**Apply to:** `PlayerMatchBreakdownDialog.tsx`'s new card stack (D-13) — same container classes, breakpoint changed from `md` to `sm` per this surface's spec.

### Truncation / flex-display traps (CLAUDE.md)
**Source:** `TournamentTable.tsx`'s existing inline comment on the name `<button>`/`<span>` split (mobile card, ~line 138-153)
**Apply to:** any new bounded text — the mobile breakdown card's opponent `<span>` (never a button/Badge), and confirms the new "Active" Badge does NOT need the inner-span treatment because its text is a fixed, unbounded literal.

## No Analog Found

None — all 12 files/changes have a strong same-role, same-data-flow analog already in the codebase.

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/tournament/`, `backend/src/main/java/com/futbold/player/`, `backend/src/main/java/com/futbold/stats/`, `backend/src/main/resources/db/migration/`, `backend/src/test/java/.../tournament/`, `frontend/src/features/tournament/`, `frontend/src/features/roster/`, `frontend/src/features/stats/`, `frontend/src/types/`, `frontend/src/components/ui/`
**Files scanned:** ~18 (read in full or targeted ranges)
**Pattern extraction date:** 2026-09-09
