# Phase 70: Position Model - Pattern Map

**Mapped:** 2026-07-18
**Files analyzed:** 14 (new + modified)
**Analogs found:** 14 / 14

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|----------------|
| `backend/src/main/java/com/futbold/player/Position.java` | model (enum) | CRUD (vocabulary) | itself (extend in place) | exact — modify existing |
| `backend/src/main/resources/db/migration/V13__add_squad_size_to_tournaments.sql` | migration | batch (DDL + backfill) | `V6__add_game_duration_to_tournaments.sql` | exact |
| `backend/src/main/java/com/futbold/tournament/Tournament.java` | model | CRUD | itself, mirroring existing `gameDuration` field | exact — modify existing |
| `backend/src/main/java/com/futbold/tournament/TournamentDto.java` | model (DTO) | request-response | itself, mirroring `gameDuration` in `TournamentResponse`/`Create`/`UpdateTournamentRequest` | exact — modify existing |
| `backend/src/main/java/com/futbold/tournament/TournamentService.java` | service | CRUD | itself, mirroring `gameDuration` set/get in `create`/`update`/`toResponse` | exact — modify existing |
| `backend/src/main/java/com/futbold/playerview/PlayerViewDto.java` | model (DTO) | request-response | itself — `PlayerInfo` record needs a `positions` field | exact — modify existing |
| `backend/src/main/java/com/futbold/playerview/PlayerViewService.java` | service | request-response | itself — `getPlayerStats()`'s `PlayerInfo` construction | exact — modify existing |
| `frontend/src/types/player.ts` | model (types) | CRUD (vocabulary) | itself — `POSITIONS` const array | exact — modify existing |
| `frontend/src/features/roster/PlayerForm.tsx` | component (form) | CRUD | itself — local `POSITIONS` literal array (line 18) | exact — modify existing |
| `frontend/src/features/roster/PositionBadge.tsx` | component | transform (render) | itself — `POSITION_GROUP` map | exact — modify existing |
| new vocabulary single-source-of-truth + drift-guard test (frontend and/or backend) | config/test | transform | no direct analog; closest testing convention: `frontend/src/features/player-view/PositionBars.test.tsx` (co-located vitest) | no analog (new pattern) — see below |
| `frontend/src/features/roster/columns.tsx` (+ new `ActualRoleBadge.tsx`) | component (table column) | transform | itself — existing `positions` column (lines 46-56) is the direct template; `PositionBadge.tsx` is the template for the new badge component | exact — modify + new sibling component |
| `frontend/src/features/roster/RosterPage.tsx` | component (page/data-fetch) | CRUD (read) | itself — `useQuery(queryKeys.players.all, playersApi.getAll)` pattern; extend with a second query mirroring `frontend/src/features/stats/StatsPage.tsx`'s `positionBreakdown` query | role-match |
| `frontend/src/features/player-view/StatsTab.tsx` | component (composition) | transform | itself — composition wrapper; new "Preferred Positions" block goes here, styled like `PositionBars.tsx`'s heading | exact — modify existing |
| `frontend/src/features/tournament/TournamentForm.tsx` | component (form) | CRUD | itself — `format` field's `Select` pattern (lines 132-152), NOT the `gameDuration` `Input` pattern | exact — modify existing |
| `frontend/src/types/tournament.ts` | model (types) | CRUD | itself — add `squadSize` alongside `gameDuration` in `Tournament`/`Create`/`UpdateTournamentDto` | exact — modify existing |
| `frontend/src/api/stats.ts` (reused, no changes expected) | service (API client) | request-response | itself — `statsApi.getPositionBreakdown()` is the exact read path the roster's actual-role column should reuse | exact — reuse as-is |

---

## Pattern Assignments

### `backend/src/main/java/com/futbold/player/Position.java` (model/enum, CRUD-vocabulary)

**Analog:** itself (in-place extension) + `V7__rename_lw_rw_positions.sql` precedent proving position codes are free-form VARCHAR (no migration needed for new codes).

**Current content (all 6 lines):**
```java
package com.futbold.player;

public enum Position {
    GK, CB, LB, RB, CDM, CM, CAM, LM, RM, ST
}
```

**Target (D-01, ordering per UI-SPEC §4 — LWB/RWB after RB, before CDM):**
```java
public enum Position {
    GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST
}
```

**Integration note:** `Player.positions` is `Set<Position>` via `@ElementCollection` + `@Enumerated(EnumType.STRING)` (`Player.java` lines 24-28) — the column is plain VARCHAR (`player_positions.position`), so adding enum constants is a pure code change, no Flyway migration (confirmed by `V7` precedent which did `UPDATE ... SET position = 'LM' WHERE position = 'LW'` with no `ALTER TABLE`). `StatsService.saveStats()` (line 64) validates incoming position strings via `Arrays.stream(Position.values()).map(Enum::name).collect(Collectors.toSet())` — this validation set will automatically include LWB/RWB once the enum is extended, no separate change needed there.

---

### `backend/src/main/resources/db/migration/V13__add_squad_size_to_tournaments.sql` (migration, batch)

**Analog:** `backend/src/main/resources/db/migration/V6__add_game_duration_to_tournaments.sql` (full file, 1 line):
```sql
ALTER TABLE tournaments ADD COLUMN game_duration INTEGER;
```

**Target for V13** (D-04 — add column + backfill every existing row to 7, since all history to date is 7v7):
```sql
ALTER TABLE tournaments ADD COLUMN squad_size INTEGER;
UPDATE tournaments SET squad_size = 7;
```
Next migration number confirmed: V1–V12 applied, V13 is next (no gaps).

---

### `backend/src/main/java/com/futbold/tournament/Tournament.java` (model, CRUD)

**Analog:** itself — the existing `gameDuration` field (lines 34-35) is the exact template:
```java
@Column(name = "game_duration")
private Integer gameDuration;
```

**Target — add immediately after `gameDuration`:**
```java
@Column(name = "squad_size")
private Integer squadSize;
```
(Plain `Integer`, nullable-safe, no `@Enumerated` — matches `gameDuration` exactly, not `TournamentFormat`'s enum pattern.)

---

### `backend/src/main/java/com/futbold/tournament/TournamentDto.java` (DTO, request-response)

**Analog:** itself — `gameDuration`'s three touch points:

**`TournamentResponse`** (line 21):
```java
Integer gameDuration
```
→ add `Integer squadSize` after it.

**`CreateTournamentRequest`** (line 30):
```java
@NotNull(message = "Game duration is required") @Min(1) @Max(120) Integer gameDuration
```
→ add, mirroring the `{ error: '...' }`-style message but backend-side validation constant set `{7, 9, 11}`:
```java
@NotNull(message = "Squad size is required") Integer squadSize
```
Note: `@Min`/`@Max` don't express a 3-value enum cleanly — validate the `{7,9,11}` membership in `TournamentService` (see below), same place `parseFormat()` validates `format` against `TournamentFormat.valueOf()`. Mirror the "Must be 7, 9, or 11" copy from `70-UI-SPEC.md`'s Copywriting Contract.

**`UpdateTournamentRequest`** (line 39): identical addition.

---

### `backend/src/main/java/com/futbold/tournament/TournamentService.java` (service, CRUD)

**Analog:** itself — `gameDuration`'s three touch points (`create`, `update`, `toResponse`) plus `parseFormat`'s validate-or-throw pattern (lines 376-382) as the template for validating `squadSize ∈ {7,9,11}`:

**Create** (line 49):
```java
.gameDuration(req.gameDuration())
```
→ add `.squadSize(validateSquadSize(req.squadSize()))`.

**Update** (line 63):
```java
tournament.setGameDuration(req.gameDuration());
```
→ add `tournament.setSquadSize(validateSquadSize(req.squadSize()));`.

**toResponse** (line 392):
```java
t.getGameDuration()
```
→ add `t.getSquadSize()`.

**New validation helper, modeled on `parseFormat` (lines 376-382):**
```java
private Integer validateSquadSize(Integer squadSize) {
    if (squadSize == null) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Squad size is required");
    }
    if (squadSize != 7 && squadSize != 9 && squadSize != 11) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Must be 7, 9, or 11");
    }
    return squadSize;
}
```
(Error copy taken verbatim from `70-UI-SPEC.md`'s Copywriting Contract table.)

---

### `backend/src/main/java/com/futbold/playerview/PlayerViewDto.java` + `PlayerViewService.java` (DTO + service, request-response)

**Why this pair matters:** UI-SPEC §2 flags a hard data dependency — `PlayerInfo` (in both the backend DTO and the FE `frontend/src/api/playerView.ts` mirror) has no `positions` field, and the new "Preferred Positions" element on the detail page needs it for **both** call sites (manager `PlayerDetailPage` and token-authenticated player view), since `StatsTab` is shared.

**Analog:** itself — `PlayerInfo` record (line 7):
```java
public record PlayerInfo(Long id, String name, Integer jerseyNumber, String photoUrl) {}
```
→ add `List<String> positions`:
```java
public record PlayerInfo(Long id, String name, Integer jerseyNumber, String photoUrl, List<String> positions) {}
```

**`PlayerViewService.getPlayerStats()`** construction (lines 88-89):
```java
PlayerViewDto.PlayerInfo playerInfo = new PlayerViewDto.PlayerInfo(
        player.getId(), player.getName(), player.getJerseyNumber(), player.getPhotoUrl());
```
→ add positions, sourced from `Player.getPositions()` (a `Set<Position>`, needs `.stream().map(Enum::name)` since `PlayerInfo.positions` is `List<String>` for JSON-friendliness, matching the `Set<String> positions` → JSON convention already used in `PlayerDto.PlayerResponse`):
```java
PlayerViewDto.PlayerInfo playerInfo = new PlayerViewDto.PlayerInfo(
        player.getId(), player.getName(), player.getJerseyNumber(), player.getPhotoUrl(),
        player.getPositions().stream().map(Enum::name).collect(Collectors.toList()));
```
**Note:** this same construction is duplicated in `getMatchHistory()` (lines 137-138) — that response (`MatchHistoryResponse`) does NOT need `positions` per UI-SPEC (only `StatsResponse.player` is flagged), so only update the `getPlayerStats()` call site unless the planner decides to unify both for consistency (discretionary, low risk either way since `PlayerInfo` is shared).

---

### `frontend/src/types/player.ts` (types, CRUD-vocabulary)

**Analog:** itself, line 1:
```typescript
export const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST'] as const;
export type Position = typeof POSITIONS[number];
```
→ target (D-01 ordering):
```typescript
export const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST'] as const;
```
**This is the strongest candidate for the single authoritative frontend source** (D-03) — `PlayerForm.tsx`'s local literal array and `PositionBadge.tsx`'s `POSITION_GROUP` map keys should both be checked against (or derived from) this array by the drift guard.

---

### `frontend/src/features/roster/PlayerForm.tsx` (component/form, CRUD)

**Analog:** itself, line 18 — a **duplicated** literal, not importing from `types/player.ts`:
```typescript
const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST'] as const;
```
This is sync point #2 (D-03 flags this exact duplication as drift risk). Two remediation options for the planner:
1. Minimal: update this literal in place to match `types/player.ts` (D-01 order), keep as a second copy, rely on the drift-guard test to catch future divergence.
2. Better (removes drift risk at the source): delete this local const, `import { POSITIONS } from '@/types/player'` instead — collapses sync points 1+2 into one. Given D-03 explicitly asks for centralization, **option 2 is the recommended target** and the planner should treat "delete the duplicate, import from the single source" as the intended fix, not just widen both arrays in parallel.

The rest of the file (multi-select toggle pattern, lines 142-167) needs **no change** — `togglePosition()` and the `PositionBadge` render loop are generic over whatever array is iterated.

---

### `frontend/src/features/roster/PositionBadge.tsx` (component, transform)

**Analog:** itself, lines 3-8:
```typescript
const POSITION_GROUP: Record<string, 'gk' | 'def' | 'mid' | 'fwd'> = {
  GK: 'gk',
  CB: 'def', LB: 'def', RB: 'def',
  CDM: 'mid', CM: 'mid', CAM: 'mid',
  LM: 'mid', RM: 'mid', ST: 'fwd',
};
```
→ target (D-02 — LWB/RWB join `def`):
```typescript
const POSITION_GROUP: Record<string, 'gk' | 'def' | 'mid' | 'fwd'> = {
  GK: 'gk',
  CB: 'def', LB: 'def', RB: 'def', LWB: 'def', RWB: 'def',
  CDM: 'mid', CM: 'mid', CAM: 'mid',
  LM: 'mid', RM: 'mid', ST: 'fwd',
};
```
**Fallback removal (D-03):** line 19 currently has a silent fallback:
```typescript
const group = POSITION_GROUP[position] ?? 'mid';
```
Once the drift guard exists and `POSITION_GROUP` covers all 14 codes, this fallback becomes dead code for known-good input; CONTEXT.md explicitly flags it as "should become unnecessary/safe" — leaving it in place is fine (defensive), but the planner should NOT rely on it to paper over a missed LWB/RWB addition here; the drift guard is the real safety net, not this `?? 'mid'`.

**GROUP_CLASSES (lines 11-16)** needs no change — LWB/RWB reuse the existing `def` blue classes, no new group/color per D-02 and UI-SPEC's Color Contrast Rule (accent color reserved for preferred badges only).

---

### Vocabulary drift guard (new — no direct analog, cross-cutting)

**Why no analog exists:** this is a new class of test (cross-file invariant, not a component/service test). The closest structural precedent for *where* a frontend unit test lives is the co-located `.test.tsx` convention (`frontend/src/features/player-view/PositionBars.test.tsx`, `frontend/src/features/roster/PlayerTable.test.tsx`) — vitest + `describe`/`it`, no special setup needed for a pure-logic test (no `render()`/`@testing-library` needed here since there's no DOM to test).

**Recommended shape (frontend-only guard, per D-03's "unit test asserting the 4 sources match" option — the lower-friction choice vs. codegen):**
```typescript
// e.g. frontend/src/types/position.test.ts
import { POSITIONS } from './player';
import { POSITION_GROUP } from '@/features/roster/PositionBadge'; // exported for this purpose

describe('position vocabulary drift guard', () => {
  it('PositionBadge POSITION_GROUP covers every POSITIONS code', () => {
    for (const pos of POSITIONS) {
      expect(POSITION_GROUP).toHaveProperty(pos);
    }
  });
});
```
**Backend-side note:** the CONTEXT.md's 4 sync points are `Position.java`, `types/player.ts`, `PlayerForm`'s array, `PositionBadge`'s map — 3 of 4 are frontend. If `PlayerForm` is refactored to import `POSITIONS` directly (recommended above), the frontend collapses to 2 real sources (`types/player.ts` + `PositionBadge.POSITION_GROUP`) plus the backend `Position.java` enum, which cannot be checked by a frontend vitest — a cross-language guard would need either (a) a backend test asserting `Position.values()` length/names against a hardcoded expected list mirroring `types/player.ts`, or (b) accept that backend/frontend drift is caught manually at PR review (lower cost, matches "lowest-friction option" language in D-03's discretion note). **Recommend:** frontend vitest guard for the 2 real frontend sources (cheap, catches the actual historical risk — CONTEXT.md's `?? 'mid'` was a frontend-only bug pattern), and leave backend/frontend enum-count parity as a manual PR-review checklist item rather than over-engineering a codegen step.

---

### `frontend/src/features/roster/columns.tsx` + new `ActualRoleBadge.tsx` (component/table-column, transform)

**Analog:** itself — the existing `positions` column is the direct template (lines 46-56):
```typescript
{
  accessorKey: 'positions',
  header: 'Main Positions',
  cell: ({ row }) => (
    <div className="flex gap-1 flex-wrap">
      {row.original.positions.map(pos => (
        <PositionBadge key={pos} position={pos} />
      ))}
    </div>
  ),
},
```

**New column per UI-SPEC §1** — insert immediately after, same `flex gap-1 flex-wrap` wrapper convention, but with a **new** badge component (deliberately not `PositionBadge`, per D-08 visual-distinctness requirement):
```typescript
{
  id: 'actualRole',
  header: 'Actual Role',
  cell: ({ row }) => {
    const positions = actualRoleByPlayerId.get(row.original.id); // top 2-3, ≥10% share
    if (!positions || positions.length === 0) return null; // D-09 silent empty state
    return (
      <div className="flex gap-1 flex-wrap">
        {positions.map(pos => <ActualRoleBadge key={pos} position={pos} />)}
      </div>
    );
  },
},
```

**New `ActualRoleBadge.tsx`** — analog is the shadcn `Badge` usage pattern already established by `PositionBadge.tsx` (import + JSX shape), but with `variant="secondary"` instead of `variant="outline"` + group color (UI-SPEC §1, Color Contrast Rule):
```typescript
import { Badge } from '@/components/ui/badge';

export function ActualRoleBadge({ position }: { position: string }) {
  return <Badge variant="secondary">{position}</Badge>;
}
```

**Data source for `actualRoleByPlayerId` — reuse, don't rebuild:** `statsApi.getPositionBreakdown()` (`frontend/src/api/stats.ts`, already implemented) hits `GET /api/stats/position-breakdown` with no `tournamentIds`/`seasons` params → returns **all-time, all-players** `PlayerPositionBreakdown[]` (`{ playerId, playerName, positionMinutes: [{position, minutes}] }`), which is exactly `StatsService.getPositionBreakdown()`'s read-time aggregation (D-06). This is the same data `StatsPage.tsx` already fetches for the league-wide `PositionBreakdownTable`. **Recommendation: `RosterPage.tsx` should add a second `useQuery` mirroring its existing `players` query (line 19-22)**, calling `statsApi.getPositionBreakdown()` with no params, then derive per-player top-2-3-at-≥10%-threshold client-side (a small pure function, easily unit-testable, colocated near `ActualRoleBadge.tsx` or `columns.tsx`) — **no new backend endpoint needed.**

```typescript
// RosterPage.tsx — mirror the existing players query
const { data: players = [], isLoading, error } = useQuery({
  queryKey: queryKeys.players.all,
  queryFn: playersApi.getAll,
});
// NEW — mirror StatsPage.tsx's positionBreakdown query, no filters (all-time, all players)
const { data: positionBreakdown = [] } = useQuery({
  queryKey: queryKeys.stats.positionBreakdown('roster', [], []), // or a dedicated key
  queryFn: () => statsApi.getPositionBreakdown(),
});
```

**Derivation function (D-06/D-07/D-08), never sum pre-rounded percentages — compute shares from raw minutes:**
```typescript
const ACTUAL_ROLE_MIN_SHARE = 0.10; // D-07, single tunable constant

function deriveActualRoles(positionMinutes: { position: string; minutes: number }[]): string[] {
  const total = positionMinutes.reduce((s, p) => s + p.minutes, 0);
  if (total === 0) return []; // D-09 — div-by-zero guard, same as PositionBars.tsx line 19 pattern
  return positionMinutes
    .filter(p => p.minutes / total >= ACTUAL_ROLE_MIN_SHARE)
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 3)
    .map(p => p.position);
}
```
This mirrors the div-by-zero guard already established in `PositionBars.tsx` (`totalMinutes > 0 ? ... : 0`, line 19) and `PositionBreakdownTable.tsx` (`totalMins > 0 ? ... : 0`, line 43) — both explicitly flagged in CONTEXT.md as "reuse the existing division-by-zero guard."

---

### `frontend/src/features/player-view/StatsTab.tsx` (component/composition, transform)

**Analog:** itself — full current file (24 lines) is the template; it's the "composition wrapper, not frozen" per UI-SPEC §2:
```typescript
import type { StatsResponse } from '@/api/playerView';
import { PositionBars } from './PositionBars';

export function StatsTab({ data }: { data: StatsResponse }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {/* stat cards */}
      </div>
      <PositionBars positionBreakdown={data.positionBreakdown} />
    </div>
  );
}
```

**Target** — insert new "Preferred Positions" block between the stat-cards grid and `<PositionBars />` (UI-SPEC §2 placement), reusing `PositionBadge` exactly as the roster's "Main Positions" cell does (no `selected` prop):
```typescript
import { PositionBadge } from '@/features/roster/PositionBadge';

export function StatsTab({ data }: { data: StatsResponse }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {/* unchanged stat cards */}
      </div>
      <div>
        <h3 className="text-sm font-medium mb-3">Preferred Positions</h3>
        <div className="flex gap-1 flex-wrap">
          {data.player.positions.map(pos => <PositionBadge key={pos} position={pos} />)}
        </div>
      </div>
      <PositionBars positionBreakdown={data.positionBreakdown} />
    </div>
  );
}
```
**Heading class string copied verbatim from `PositionBars.tsx` line 16** (`text-sm font-medium mb-3`) for typographic parity, per UI-SPEC §2.

**Blocking dependency:** `data.player.positions` does not exist yet on the frontend `PlayerInfo` type (`frontend/src/api/playerView.ts` lines 52-57) — must add `positions: string[];` there, mirroring the backend `PlayerViewDto.PlayerInfo` change above. This is a small, separate frontend type edit (not listed as its own file above because it's a 1-line addition inside `playerView.ts`, but the planner's task list should include it explicitly since it blocks this component).

---

### `frontend/src/features/tournament/TournamentForm.tsx` (component/form, CRUD)

**Analog:** itself — the `format` field's `Select` pattern (lines 132-152) is the explicit template per UI-SPEC §3 (NOT the `gameDuration` `Input` pattern, lines 196-216):
```typescript
<FormField
  control={form.control}
  name="format"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Format</FormLabel>
      <Select onValueChange={field.onChange} value={field.value}>
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder="Select format" />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          <SelectItem value="LEAGUE">League</SelectItem>
          <SelectItem value="CUP">Cup</SelectItem>
        </SelectContent>
      </Select>
      <FormMessage />
    </FormItem>
  )}
/>
```

**Target `squadSize` field** — insert after `gameDuration` (line 216), before `DialogFooter` (UI-SPEC §3 placement). Note `Select` here binds a **number**, not a string like `format` — use `String(field.value)` / `onValueChange={(v) => field.onChange(Number(v))}`:
```typescript
<FormField
  control={form.control}
  name="squadSize"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Squad Size</FormLabel>
      <Select onValueChange={(v) => field.onChange(Number(v))} value={String(field.value)}>
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder="Select squad size" />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          <SelectItem value="7">7 (7v7)</SelectItem>
          <SelectItem value="9">9 (9v9)</SelectItem>
          <SelectItem value="11">11 (11v11)</SelectItem>
        </SelectContent>
      </Select>
      <FormMessage />
    </FormItem>
  )}
/>
```

**Zod schema addition** — mirror `format`'s `{ error: '...' }` message-object convention (line 22), not `gameDuration`'s `.int().min().max()` chain (a closed 3-value set doesn't fit numeric range validation):
```typescript
squadSize: z.union([z.literal(7), z.literal(9), z.literal(11)], { error: 'Squad size is required' }),
```
(Zod v4 union of literals; message covers both "missing" and "must be one of" per the schema's error contract — if finer-grained "Must be 7, 9, or 11" distinct copy is needed for invalid-vs-missing, the planner may need a `.refine()`, but check whether the single `{ error }` message is sufficient first, matching existing field economy in this file.)

**`defaultValues`** (line 59) — add `squadSize: 9` (D-05, default 9 on create):
```typescript
defaultValues: { name: '', format: 'LEAGUE', season: '', startDate: '', endDate: '', gameDuration: 90, squadSize: 9 },
```

**Edit-mode reset** (lines 64-72) — mirror `gameDuration ?? 90` fallback pattern exactly, but note the **create-vs-edit default asymmetry already exists in this file** (create default is `90`ish at line 59 but reset-else-branch at line 74 also says `90` — actually re-reading: line 59 default is `gameDuration: 60` but line 74's "new" reset branch says `gameDuration: 90` — this file already has a minor inconsistency between its own create-default and reset-branch-default that predates this phase; for `squadSize`, be deliberate: **create/new default = 9 (D-05)**, edit-mode = `editingTournament.squadSize ?? 7` (since pre-V13 tournaments backfill to 7):
```typescript
squadSize: editingTournament.squadSize ?? 7,
```

**Submit payload** (`onSubmit`, lines 78-87) — add `squadSize: values.squadSize` alongside `gameDuration: values.gameDuration`.

---

### `frontend/src/types/tournament.ts` (types, CRUD)

**Analog:** itself — `gameDuration`'s three touch points:
```typescript
export interface Tournament {
  // ...
  gameDuration: number | null;
}
export interface CreateTournamentDto {
  // ...
  gameDuration: number;
}
export interface UpdateTournamentDto {
  // ...
  gameDuration: number;
}
```
→ add `squadSize: number | null;` to `Tournament`, `squadSize: number;` to `Create`/`UpdateTournamentDto`.

---

## Shared Patterns

### Canonical CRUD (backend field addition)
**Source:** `TournamentService.java` `gameDuration` handling (create/update/toResponse) + `parseFormat()`'s validate-or-throw
**Apply to:** `squad_size` end-to-end (entity → DTO → service → controller — `TournamentController.java` needs no change since it already delegates to `TournamentService` methods with the same signatures)

### Division-by-zero guard for percentage/threshold math
**Source:** `frontend/src/features/player-view/PositionBars.tsx` line 19 (`totalMinutes > 0 ? Math.round(...) : 0`) and `frontend/src/features/stats/PositionBreakdownTable.tsx` line 43 (`totalMins > 0 ? ... : 0`)
**Apply to:** the new `deriveActualRoles()` helper for the roster's "Actual Role" column — same `total === 0 → return []` short-circuit before dividing.

### Never sum pre-rounded percentages
**Source:** CONTEXT.md D-06 explicit warning + implicit in `PositionBars.tsx`/`PositionBreakdownTable.tsx` — both compute `pct` from raw minutes at render time, never accumulate already-rounded percentages.
**Apply to:** `deriveActualRoles()` — compute `minutes / total` (raw ratio) for the ≥10% threshold check, not a pre-rounded `pct` value.

### Radix Dialog `open` in `useEffect` deps
**Source:** `TournamentForm.tsx` line 76 (`}, [open, editingTournament, form]);`) — already followed correctly in this file; CLAUDE.md-mandated.
**Apply to:** no new dialog is introduced this phase (squad_size is an additive field inside the existing dialog), so this pattern is inherited for free — just don't break the existing dependency array when adding the `squadSize` field.

### `z.number()` + `valueAsNumber`, NOT `z.coerce.number()`
**Source:** CLAUDE.md §Form Patterns; `PlayerForm.tsx` line 25, `TournamentForm.tsx` line 38 (`gameDuration`)
**Apply to:** N/A directly for `squadSize` (it's a `Select`, not a numeric `Input` — no `valueAsNumber` involved), but the *reasoning* (Zod v4 + RHF v5 `FieldValues` compat) still governs: use `z.union([z.literal(7), ...])`, not `z.coerce.number()` wrapping a string enum.

### shadcn `Badge` component reuse (two variants, deliberately opposed)
**Source:** `frontend/src/features/roster/PositionBadge.tsx` (`variant="outline"` + `GROUP_CLASSES`)
**Apply to:** new `ActualRoleBadge.tsx` uses the **same underlying `Badge` primitive** but `variant="secondary"`, no group color — the opposition itself (outline+color vs. solid+neutral) is the UI-SPEC's core distinguishing device (§Color Contrast Rule). Do not let `ActualRoleBadge` import or extend `PositionBadge` — keep them structurally separate per D-08.

### Co-located vitest test files, no special setup for pure-logic tests
**Source:** `frontend/src/features/player-view/PositionBars.test.tsx`, `frontend/src/features/roster/PlayerTable.test.tsx` — `describe`/`it`, `@testing-library/react` only when DOM rendering is involved.
**Apply to:** the new vocabulary drift-guard test (pure logic, no `render()` needed) and a new `deriveActualRoles()` unit test (also pure logic).

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| Vocabulary drift-guard test | test | transform (invariant check) | No existing cross-file-invariant test in this codebase; nearest precedent is only the *co-location convention* (`.test.tsx` next to source), not the assertion shape itself — see the "Vocabulary drift guard" section above for a concrete proposed shape. |

---

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/{player,tournament,stats,playerview}`, `backend/src/main/resources/db/migration`, `frontend/src/{types,features/roster,features/player-view,features/stats,features/tournament,api,lib}`
**Files scanned:** ~30 (backend entities/DTOs/services/migrations; frontend types/components/API clients/tests)
**Pattern extraction date:** 2026-07-18
