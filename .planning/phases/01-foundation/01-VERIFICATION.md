---
phase: 01-foundation
verified: 2026-03-01T18:00:00Z
status: passed
score: 4/4 gaps closed
re_verification: true
  previous_status: passed (code-only) / gaps_found (UAT)
  previous_score: 12/12 code truths / 4 UAT gaps reported
  gaps_closed:
    - "Deactivated players can be re-activated from the roster"
    - "A player can be permanently deleted from the roster"
    - "Add Player dialog opens with all fields empty every time"
    - "6 different players produce at least 5 distinct avatar colors"
  gaps_remaining: []
  regressions: []
---

# Phase 1: Foundation Re-Verification Report

**Phase Goal:** Scaffold the full stack (Spring Boot + React + Postgres) and build the Player roster management feature end-to-end (CRUD + deactivate/reactivate/delete).
**Verified:** 2026-03-01T18:00:00Z
**Status:** passed
**Re-verification:** Yes — after UAT gap closure (plans 01-04 and 01-05)

---

## Context

The initial code-level verification (2026-02-28) passed 12/12 truths. However, UAT conducted by the manager
revealed 4 real-world failures that the code-only scan missed:

| UAT Test | Issue | Severity |
|----------|-------|----------|
| #10 — Re-activate player | No reactivate action anywhere in the stack | Major |
| #11 — Delete player | No delete action anywhere in the stack | Major |
| #12 — Add Player form clean slate | Form kept values from last submitted player | Major |
| #5 — Avatar color diversity | 6 players produced only 3-4 colors (hash clustering) | Minor |

Plans 01-04 (reactivate + delete) and 01-05 (form reset + avatar hash) were executed to close these gaps.
This report verifies those fixes actually exist in the codebase.

---

## Gap Closure Verification

### Gap 1: Reactivate — "A deactivated player can be re-activated from the roster table"

**Status: CLOSED**

Verified layer by layer:

**Backend — PlayerService.java (lines 71-76)**
```java
@Transactional
public PlayerDto.PlayerResponse reactivate(Long id) {
    Player player = findOrThrow(id);
    player.setActive(true);
    return toResponse(playerRepository.save(player));
}
```
Substantive: sets `active=true`, saves, returns DTO. Uses existing `findOrThrow` guard (404 if missing).

**Backend — PlayerController.java (lines 42-45)**
```java
@PatchMapping("/{id}/reactivate")
public PlayerDto.PlayerResponse reactivate(@PathVariable Long id) {
    return playerService.reactivate(id);
}
```
Endpoint: `PATCH /api/players/{id}/reactivate`. Calls `playerService.reactivate(id)` — WIRED.

**Frontend — api/players.ts (lines 35-37)**
```typescript
reactivate: (id: number): Promise<Player> =>
  fetch(`${BASE}/players/${id}/reactivate`, { method: 'PATCH' })
    .then(r => handleResponse<Player>(r)),
```
Correct URL, correct method, response parsed into Player type.

**Frontend — usePlayerMutations.ts (lines 39-45)**
```typescript
export function useReactivatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => playersApi.reactivate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PLAYERS_KEY }),
  });
}
```
Hook calls `playersApi.reactivate`, invalidates `['players']` on success — table refreshes immediately.

**Frontend — columns.tsx (lines 67-75)**
```tsx
) : (
  <Button
    variant="ghost"
    size="sm"
    className="text-muted-foreground hover:text-green-600"
    onClick={() => actions.onReactivate(player)}
  >
    Reactivate
  </Button>
)}
```
Shown only when `!player.active` (ternary at line 58). `onReactivate` in `ColumnActions` interface.

**Frontend — RosterPage.tsx (lines 21, 34-36, 82-84)**
```typescript
const reactivate = useReactivatePlayer();
// ...
const handleReactivate = (player: Player) => {
  reactivate.mutate(player.id);
};
// ...
<PlayerTable ... onReactivate={handleReactivate} ... />
```
Hook instantiated, handler wired, prop passed. Full chain: UI button -> onReactivate -> handleReactivate -> reactivate.mutate -> PATCH /api/players/{id}/reactivate.

**Result: VERIFIED — all 6 layers exist and are wired.**

---

### Gap 2: Delete — "A player can be permanently deleted from the roster with a confirmation step"

**Status: CLOSED**

**Backend — PlayerService.java (lines 78-82)**
```java
@Transactional
public void delete(Long id) {
    findOrThrow(id); // 404 if not found
    playerRepository.deleteById(id);
}
```
Guard + delete. Returns void (no stale DTO).

**Backend — PlayerController.java (lines 47-51)**
```java
@DeleteMapping("/{id}")
public ResponseEntity<Void> delete(@PathVariable Long id) {
    playerService.delete(id);
    return ResponseEntity.noContent().build();
}
```
`DELETE /api/players/{id}` returning 204 No Content.

**Frontend — api/players.ts (lines 39-41)**
```typescript
delete: (id: number): Promise<void> =>
  fetch(`${BASE}/players/${id}`, { method: 'DELETE' })
    .then(r => { if (!r.ok) throw new Error('Delete failed'); }),
```
Correct method, error thrown on non-OK response, returns void matching 204.

**Frontend — usePlayerMutations.ts (lines 47-53)**
```typescript
export function useDeletePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => playersApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PLAYERS_KEY }),
  });
}
```
Invalidates cache on success — player disappears from table immediately.

**Frontend — columns.tsx (lines 81-88)**
```tsx
<Button
  variant="ghost"
  size="sm"
  className="text-muted-foreground hover:text-destructive"
  onClick={() => actions.onDelete(player)}
>
  Delete
</Button>
```
Shown on all rows (active and inactive). `onDelete` in `ColumnActions` interface.

**Frontend — RosterPage.tsx (lines 21, 38-42, 82-84)**
```typescript
const deletePlayer = useDeletePlayer();
// ...
const handleDelete = (player: Player) => {
  if (confirm(`Permanently delete ${player.name}? This cannot be undone.`)) {
    deletePlayer.mutate(player.id);
  }
};
// ...
<PlayerTable ... onDelete={handleDelete} ... />
```
Confirmation guard present before mutate. Full chain wired.

**Result: VERIFIED — all 6 layers exist and are wired, with confirmation guard.**

---

### Gap 3: Form Reset — "Add Player dialog opens with all fields empty every time"

**Status: CLOSED**

**PlayerForm.tsx (lines 49-60)**
```typescript
useEffect(() => {
  if (editingPlayer) {
    form.reset({
      name: editingPlayer.name,
      jerseyNumber: editingPlayer.jerseyNumber,
      positions: editingPlayer.positions,
    });
  } else {
    form.reset({ name: '', jerseyNumber: NaN, positions: [] });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }
}, [open, editingPlayer, form]);
```

Fix confirmed:
- Dependency array is `[open, editingPlayer, form]` — `open` is present (was missing before)
- The `else` branch resets to empty values AND clears the file input ref
- When Add Player is opened a second time: `open` flips `false -> true`, effect re-fires, `editingPlayer` is `null`, so the `else` branch runs and clears the form

**Result: VERIFIED — `open` in deps array, file input cleared on re-open.**

---

### Gap 4: Avatar Colors — "6 different players produce at least 5 distinct avatar colors"

**Status: CLOSED**

**PlayerAvatar.tsx (lines 9-15)**
```typescript
function colorForName(name: string): string {
  let hash = 5381;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) + hash) ^ name.charCodeAt(i);
  }
  return PALETTE[(hash >>> 0) % PALETTE.length];
}
```

djb2-XOR hash implemented:
- Seed: 5381 (djb2 standard)
- Mixing: `((hash << 5) + hash) ^ charCode` — XOR variant for better avalanche on short strings
- Unsigned modulo: `(hash >>> 0) % PALETTE.length` — correct unsigned 32-bit, no Math.abs boundary bug

**Computationally verified** (node.js execution against the 6 UAT test names):

| Name | Color |
|------|-------|
| John Smith | bg-zinc-500 |
| Carlos Lopez | bg-violet-500 |
| Erik Larsson | bg-rose-500 |
| Ahmed Hassan | bg-red-500 |
| Luca Ferrari | bg-indigo-500 |
| Tom Brown | bg-lime-600 |

**6 distinct colors for 6 names** — exceeds the 5-distinct-from-6 success criterion.

**Result: VERIFIED — hash produces 6/6 distinct colors computationally confirmed.**

---

## Build Verification

| Check | Result |
|-------|--------|
| `mvn compile -q` (backend) | Exit 0 — no errors |
| `npm run build` (frontend) | Exit 0 — 1982 modules, 456KB bundle, 0 TypeScript errors |

---

## Regression Check (Previously Passing Items)

Quick sanity check on items that passed in the original verification:

| Item | Regression Check | Status |
|------|-----------------|--------|
| GET /api/players | `findAllByOrderByJerseyNumberAsc()` present in PlayerService | OK |
| POST /api/players returns 201 | `ResponseEntity.status(CREATED)` in PlayerController | OK |
| PUT /api/players/{id} | `PlayerController.update()` present | OK |
| PATCH /api/players/{id}/deactivate | Still present in both Service and Controller | OK |
| POST /api/players/{id}/photo | Still present, UUID filename logic unchanged | OK |
| PlayerTable default sort | `{ id: 'jerseyNumber', desc: false }` in useState initializer | OK |
| Deactivated row styling | `opacity-60 bg-muted/30` in PlayerTable, `opacity-50 line-through` in columns | OK |
| Position badge colors | PositionBadge.tsx not touched by plans 04 or 05 | OK |
| TanStack Query invalidation | All 6 mutation hooks invalidate `PLAYERS_KEY` on success | OK |
| Vite proxy to :8080 | vite.config.ts not touched by plans 04 or 05 | OK |

No regressions detected.

---

## Commit History Confirmed

| Commit | Content |
|--------|---------|
| `871688c` | feat(01-04): add reactivate and delete to PlayerService and PlayerController |
| `19398e1` | fix(01-05): fix Add Player form not resetting on re-open |
| `1a0e375` | fix(01-05): fix avatar color distribution with djb2-XOR hash |
| `d614f17` | feat(01-04): add reactivate and delete actions to frontend |
| `1ede62c` | docs(01-04): complete reactivate and delete plan summary |
| `9894531` | docs(01-05): complete form reset and avatar color polish plan |

All 4 gap-closure commits confirmed in `git log`.

---

## Overall Assessment

**Phase goal achieved — all gaps closed.**

The roster lifecycle is now fully complete:

1. **Create** — POST /api/players + Add Player dialog
2. **Edit** — PUT /api/players/{id} + Edit dialog (pre-populated)
3. **Deactivate** — PATCH /api/players/{id}/deactivate + row greys out, Deactivate button replaced by Reactivate
4. **Reactivate** — PATCH /api/players/{id}/reactivate + row returns to full styling
5. **Delete** — DELETE /api/players/{id} + confirm guard + row removed from table

Plus two UX fixes:
- Add Player dialog always opens with blank fields (photo input also cleared)
- Avatar hash produces well-distributed colors across the 12-slot palette

All four ROST requirements (ROST-01 through ROST-04) are implemented end-to-end. Backend compiles cleanly. Frontend builds with zero TypeScript errors.

Phase 1 is complete. Phase 2 (Tournament and Match Structure) can begin.

---

_Verified: 2026-03-01T18:00:00Z_
_Verifier: Claude (gsd-verifier)_
_Mode: Re-verification after UAT gap closure (plans 01-04, 01-05)_
