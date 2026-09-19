# Phase 99: Position Vocabulary Reorder - Pattern Map

**Mapped:** 2026-09-19
**Files analyzed:** 9 modified + 8 verify-only consumers (no code change)
**Analogs found:** 9 / 9 (all self-analogs or in-repo precedents; no external research needed —
99-RESEARCH.md does not exist for this phase)

**Framing note:** this phase is a pure permutation plus one ordering-defect fix (D-99-04). There
are no genuinely new files. "Closest analog" below therefore means one of two things per file:
(a) the file's own current content is the analog for format/style, and the canonical order string
from `99-CONTEXT.md`/`99-UI-SPEC.md` is the payload to substitute in; or (b) a sibling file in the
same codebase already does the exact transform needed (e.g. `PlayerViewService.java`'s `.sorted()`
is the working precedent for the `PlayerService.java` fix). Excerpts below give both the current
(pre-phase) content and the precedent pattern to copy.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/types/player.ts` | model/config (vocabulary array) | transform | itself (in-place literal reorder) — cross-checked against `Position.java` | exact (self) |
| `backend/src/main/java/com/futbold/player/Position.java` | model (enum) | transform | itself (in-place literal reorder) — cross-checked against `player.ts` | exact (self) |
| `frontend/src/types/position.test.ts` | test (drift guard) | transform | itself — `EXPECTED` const mirrors `player.ts` | exact (self) |
| `backend/src/test/java/com/futbold/player/PositionTest.java` | test (drift guard) | transform | itself — `EXPECTED` const mirrors `Position.java`; also the stale `:13` comment | exact (self) |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | component (derives `COLUMN_RANK`) | transform | itself — `COLUMN_RANK`/`columnRank()` at `:38-49`; derivation style precedent is `PITCH`'s `Record<Position, …>` immediately above it | exact (self) |
| `frontend/src/features/stats/PositionBreakdownTable.test.tsx` | test | transform | itself — Test E at `:125-156` | exact (self) |
| `backend/src/main/java/com/futbold/player/PlayerService.java` | service | CRUD | `backend/src/main/java/com/futbold/playerview/PlayerViewService.java:90,140` (`.sorted()` on `Set<Position>` before mapping to name) | exact (role-match + literal precedent) |
| `backend/src/main/java/com/futbold/player/PlayerDto.java` | model (response DTO) | request-response | `backend/src/main/java/com/futbold/playerview/PlayerViewDto.java:7` (`PlayerInfo.positions` is already `List<String>`) | exact (identical field shape already exists) |
| `.planning/phases/96-position-vocabulary-import-translation/96-CONTEXT.md` | doc (append-only supersession pointer) | N/A | itself — D-96-07 block at `:68-76` | exact (self) |

### Verify-only consumers — no code change (unchanged mechanism per UI-SPEC)

These already read from the vocabulary sources above by reference (`POSITIONS.indexOf`,
`POSITIONS.filter`, `POSITIONS.map`, or the now-corrected `PlayerResponse.positions` order) and
require **zero edits** — only real-browser verification once the sources above are reordered:

| File | Why no edit |
|---|---|
| `frontend/src/features/roster/PlayerForm.tsx:148` | `POSITIONS.map` — order flows through automatically |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx:248-252` | `POSITIONS.indexOf` sort — order flows through automatically |
| `frontend/src/features/match/PlayerStatsTable.tsx:332` | `POSITIONS.filter` — order flows through automatically |
| `backend/src/main/java/com/futbold/playerview/PlayerViewService.java:90,140` | already does `.sorted()` on the enum — becomes correct once `Position`'s ordinal changes |
| `frontend/src/features/roster/columns.tsx:56` | renders `row.original.positions.map(...)` verbatim in array order — corrected once `PlayerService.toResponse()` sorts |
| `frontend/src/features/roster/PlayerTable.tsx:127` | same as above |
| `frontend/src/features/roster/actualRole.ts` | minutes-ranked (D-99-05) — deliberately untouched |
| `frontend/src/features/player-view/PositionBars.tsx:10` | minutes-ranked (D-99-05) — deliberately untouched |
| `backend/src/test/java/com/futbold/player/PlayerControllerIT.java` | grepped — asserts nothing about `positions` order/shape today, so the `Set`→`List` type change needs no IT update |

---

## Pattern Assignments

### `frontend/src/types/player.ts` (model/config, transform)

**Current content (line 1)** — the only line that changes:
```typescript
export const POSITIONS = ['GK', 'CB', 'LCB', 'RCB', 'LB', 'RB', 'LW', 'RW', 'CDM', 'CM', 'LCM', 'CAM', 'RCM', 'LM', 'RM', 'ST'] as const;
```

**Target (D-99-01 / UI-SPEC Order Contract row 1)** — replace the array contents with the canonical
order, preserving the `as const` suffix and the derived `export type Position = typeof POSITIONS[number];` on line 2 unchanged:
```typescript
export const POSITIONS = ['GK', 'LB', 'LCB', 'CB', 'RCB', 'RB', 'CDM', 'LM', 'CM', 'RM', 'LCM', 'CAM', 'RCM', 'LW', 'RW', 'ST'] as const;
```
No other line in this file changes (the `Player`/`CreatePlayerDto`/`UpdatePlayerDto` interfaces
below are untouched — they type `positions` as `string[]`, order-agnostic).

**Discretion (Claude's Discretion, 99-CONTEXT.md):** a one-line rationale comment referencing the
D-99-03 pitch-geometry derivation may be added above this line — this is the only place besides
`Position.java` where D-99-08 said such a comment could land.

---

### `backend/src/main/java/com/futbold/player/Position.java` (model, transform)

**Current content (line 4)** — the entire enum body:
```java
public enum Position {
    GK, CB, LCB, RCB, LB, RB, LW, RW, CDM, CM, LCM, CAM, RCM, LM, RM, ST
}
```

**Target** — must be the **enum's ordinal sequence**, byte-identical in code order to `POSITIONS`
above (UI-SPEC row 2):
```java
public enum Position {
    GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST
}
```
This is the file that makes `.sorted()` calls elsewhere (`PlayerViewService.java`) produce the new
order for free — enum ordinal comparison is Java's default `Comparable` for enums, no code change
needed at those call sites.

---

### `frontend/src/types/position.test.ts` (test/drift guard, transform)

**Current content (lines 4-6)**:
```typescript
// Byte-for-byte identical to the EXPECTED list asserted by 70-01's backend
// PositionTest.java, so the two guards cannot disagree on the canonical vocabulary.
const EXPECTED = ['GK', 'CB', 'LCB', 'RCB', 'LB', 'RB', 'LW', 'RW', 'CDM', 'CM', 'LCM', 'CAM', 'RCM', 'LM', 'RM', 'ST'];
```

**Target** — `EXPECTED` must move in lockstep with `POSITIONS` (line 6 in this file) and remain
byte-for-byte identical to `PositionTest.java`'s `EXPECTED`:
```typescript
const EXPECTED = ['GK', 'LB', 'LCB', 'CB', 'RCB', 'RB', 'CDM', 'LM', 'CM', 'RM', 'LCM', 'CAM', 'RCM', 'LW', 'RW', 'ST'];
```
Every other line in this file (the `POSITION_GROUP` coverage test at `:9-13`, the winger/advanced-
midfield membership tests at `:19-27`) is order-independent and untouched — this is a **closed set
of assertions**, do not add or remove tests here beyond the `EXPECTED` literal.

---

### `backend/src/test/java/com/futbold/player/PositionTest.java` (test/drift guard, transform)

**Current content (lines 12-19)** — both the stale comment (D-99-09 names this exact citation) and
the list:
```java
/**
 * The canonical 16-code position vocabulary (D-96-07 ordering). This list MUST be
 * byte-for-byte identical to the canonical vocabulary asserted by the frontend
 * vitest drift guard (70-02) so the two guards can never disagree.
 */
private static final List<String> EXPECTED = List.of(
    "GK", "CB", "LCB", "RCB", "LB", "RB", "LW", "RW", "CDM", "CM", "LCM", "CAM", "RCM", "LM", "RM", "ST"
);
```

**Target** — reorder `EXPECTED` AND fix the `:13` comment per D-99-09 (this is the one shipped-code
citation of D-96-07 that must change; do not touch any other file's D-96-07 citation):
```java
/**
 * The canonical 16-code position vocabulary (D-99-01 ordering; supersedes D-96-07 — see
 * 96-CONTEXT.md). This list MUST be byte-for-byte identical to the canonical vocabulary asserted
 * by the frontend vitest drift guard (70-02) so the two guards can never disagree.
 */
private static final List<String> EXPECTED = List.of(
    "GK", "LB", "LCB", "CB", "RCB", "RB", "CDM", "LM", "CM", "RM", "LCM", "CAM", "RCM", "LW", "RW", "ST"
);
```
The two membership tests below (`positionValues_includeWingerCodes`,
`positionValues_includeAdvancedMidfieldCodes`, lines 27-35) are order-independent and untouched.

---

### `frontend/src/features/stats/PositionBreakdownTable.tsx` (component, transform)

**Current `COLUMN_RANK` (lines 34-49)** — hand-maintained map plus the guard function:
```typescript
// D-13: the matrix column order is STATIC and never derived from the data — defense to offense,
// left to right within each band, wingers flanking the striker. This supersedes only the
// ordering clause of D-03; D-03's capping half (never bounded, no "Other" bucket, zero cells
// kept) is unchanged and enforced separately by `presentPositions` below.
const COLUMN_RANK: Record<Position, number> = {
  GK: 0,
  LB: 1, LCB: 2, CB: 3, RCB: 4, RB: 5,
  LM: 6, CDM: 7, CM: 8, LCM: 9, CAM: 10, RCM: 11, RM: 12,
  LW: 13, ST: 14, RW: 15,
};

// A position code outside the vocabulary sorts after every known one (T-90-21) — never NaN,
// never undefined, so an unmapped code still renders a column, just last.
function columnRank(position: string): number {
  return position in COLUMN_RANK ? COLUMN_RANK[position as Position] : 99;
}
```

**Target (D-99-06)** — derive from `POSITIONS` instead of hand-maintaining a second list, preserving
the T-90-21 fallback (`-1 → 99`) and this file's own `import type { Position } from '@/types/player';`
(already present at line 3). Also import `POSITIONS` itself (currently only `Position` the type is
imported — `import { POSITIONS } from '@/types/player';` or fold into the existing type-only import
line as a value import):
```typescript
// D-99-06: derived from POSITIONS rather than hand-maintained, so the matrix and the picker
// cannot disagree by construction. D-13 still holds: the order is static, never derived from
// minutes magnitude. Cost accepted: this gives up the Record<Position, number> compile-time
// exhaustiveness prompt PITCH (above) still has — a new code silently inherits its POSITIONS slot.
function columnRank(position: string): number {
  const idx = POSITIONS.indexOf(position as Position);
  return idx === -1 ? 99 : idx;
}
```
Note `PITCH` immediately above (lines 11-28) is the **precedent for the `Record<Position, …>`
compile-time-exhaustiveness style being given up** here — leave `PITCH` itself untouched (locked,
not this phase's subject). The `presentPositions` sort at `:284-287` calls `columnRank(a)` /
`columnRank(b)` and needs no change — it is decoupled from `COLUMN_RANK`'s internal shape already.

**Discretion:** memoizing `POSITIONS.indexOf` into a `Map` is explicitly optional (16 elements).
Also optional: refreshing the now-stale D-13 comment at `:33-36` referenced above to describe the
derived rank instead of "STATIC … defense to offense" (still true, just no longer backed by a
literal list at this exact spot).

---

### `frontend/src/features/stats/PositionBreakdownTable.test.tsx` (test, transform)

**Current Test E (lines 125-156)** — full text already read; the fixtures at lines 137, 142, 148,
153 use `ST/CB/GK`, `RM/LB`, `UNMAPPED_CODE/ST/GK`, `LB/CM/ST` — **all four rank identically under
old and new order** (measured in D-99-07), so this test must be re-fixtured, not left as-is.

**Target per D-99-07's flip table** — replace at minimum the pairs that actually flip. Example
re-fixture preserving the same four-behaviour structure (exact codes are Claude's Discretion,
provided each pair flips per the table):
```typescript
// Behaviour 1: CDM must render before LM (old order: LM 6, CDM 7 — CDM ranked LATER;
// new order: CDM ranks BEFORE LM). This is the pair D-99-07 identifies as actually flipping.
expect(headerCellsFor([makeBreakdown(1, 'Inverted', { LM: 90, CDM: 5, GK: 1 })])).toEqual([
  'Player', 'GK', 'CDM', 'LM',
]);

// Behaviour 2: RM before LCM (old order: LCM 9 … RM 12 — RM ranked LATER; new order: RM ranks
// BEFORE LCM).
expect(headerCellsFor([makeBreakdown(2, 'MidHeavy', { LCM: 80, RM: 10 })])).toEqual([
  'Player', 'RM', 'LCM',
]);

// Behaviour 3: unmapped code still renders, still last.
expect(
  headerCellsFor([makeBreakdown(3, 'Mixed', { UNMAPPED_CODE: 5, RW: 80, GK: 10 })]),
).toEqual(['Player', 'GK', 'RW', 'UNMAPPED_CODE']);

// Behaviour 4: ST now ranks AFTER RW (old order: ST 14, RW 15 — ST ranked EARLIER; new order:
// ST ranks after RW).
expect(headerCellsFor([makeBreakdown(4, 'ThreePos', { RW: 30, ST: 30, GK: 30 })])).toEqual([
  'Player', 'GK', 'RW', 'ST',
]);
```
Keep the `headerCellsFor` helper (lines 126-132, not shown again — unmodified) and the surrounding
`it(...)` wrapper (line 125) and comment style (`// Behaviour N: …`) exactly as in the current test —
only the fixture data and expected arrays change.

---

### `backend/src/main/java/com/futbold/player/PlayerService.java` (service, CRUD)

**Analog:** `backend/src/main/java/com/futbold/playerview/PlayerViewService.java:90` and `:140` —
the exact working precedent for sorting a `Set<Position>` before mapping to `name`:
```java
// PlayerViewService.java:88-90 (and identically at :138-140)
PlayerViewDto.PlayerInfo playerInfo = new PlayerViewDto.PlayerInfo(
        player.getId(), player.getName(), player.getJerseyNumber(), player.getPhotoUrl(),
        player.getPositions().stream().sorted().map(Enum::name).collect(Collectors.toList()));
```

**Current `PlayerService.toResponse()` (lines 132-140)** — the defect (D-99-04):
```java
private PlayerDto.PlayerResponse toResponse(Player p) {
    Set<String> positionStrings = p.getPositions().stream()
        .map(Position::name)
        .collect(Collectors.toSet());
    return new PlayerDto.PlayerResponse(
        p.getId(), p.getName(), p.getJerseyNumber(),
        positionStrings, p.getPhotoUrl(), p.isActive()
    );
}
```

**Target** — sort *before* mapping to name (sorting after gives alphabetical, not ordinal — the
CONTEXT/UI-SPEC explicitly warn against that), and return `List<String>`:
```java
private PlayerDto.PlayerResponse toResponse(Player p) {
    List<String> positionStrings = p.getPositions().stream()
        .sorted()
        .map(Position::name)
        .collect(Collectors.toList());
    return new PlayerDto.PlayerResponse(
        p.getId(), p.getName(), p.getJerseyNumber(),
        positionStrings, p.getPhotoUrl(), p.isActive()
    );
}
```
`Set` is still used elsewhere in this file (`parsePositions`, lines 120-130, and the import at
line 15) — do not remove the `java.util.Set` import; `positionStrings` is the only local that
changes shape. `Collectors.toList()` is already imported via `java.util.stream.Collectors` (line
17); no new import needed for the collector. `List` is already imported at line 14
(`java.util.List`).

---

### `backend/src/main/java/com/futbold/player/PlayerDto.java` (model/DTO, request-response)

**Analog:** `backend/src/main/java/com/futbold/playerview/PlayerViewDto.java:7` — an existing DTO
in this codebase that already carries positions as `List<String>`:
```java
public record PlayerInfo(Long id, String name, Integer jerseyNumber, String photoUrl, List<String> positions) {}
```

**Current `PlayerResponse` (lines 9-16)**:
```java
public record PlayerResponse(
    Long id,
    String name,
    Integer jerseyNumber,
    Set<String> positions,
    String photoUrl,
    boolean active
) {}
```

**Target** — change only the `positions` field type; field order and every other record in this
file (`CreatePlayerRequest`, `UpdatePlayerRequest`, lines 19-46) stay `Set<String>` — those are
inputs, and D-99-04 explicitly keeps set semantics there:
```java
public record PlayerResponse(
    Long id,
    String name,
    Integer jerseyNumber,
    List<String> positions,
    String photoUrl,
    boolean active
) {}
```
Requires adding `import java.util.List;` alongside the existing `import java.util.Set;` at line 4
(this file currently imports only `Set`, unlike `PlayerService.java` which already imports both).

---

### `.planning/phases/96-position-vocabulary-import-translation/96-CONTEXT.md` (doc, append-only)

**Analog:** itself — the D-96-07 block at lines 68-76 (read in full above). Per D-99-09, append a
one-line pointer to the **end of that existing bullet's text**, leaving every existing word intact
(the project's recorded norm: documentation drift is recorded, not silently rewritten):
```markdown
  — **Reversibility:** costly — the list is duplicated across two independently-maintained sources
  plus two drift guards that hardcode it byte-for-byte, and once rows carry `LCM`/`RCM` in
  `player_match_position_minutes`, withdrawing a code needs a rename migration in the V7/V14 shape.

  **SUPERSEDED by Phase 99 (D-99-01).**
```
Do not touch any other file in the D-99-09 "stays untouched" list (`96-PATTERNS.md`,
`96-01-PLAN.md`, `96-01-SUMMARY.md`, `96-UI-SPEC.md`, `96-UAT.md`, `96-VERIFICATION.md`,
`96-UI-REVIEW.md`, `98-CONTEXT.md`) — those are historical records of what was true when written.
`ROADMAP.md`, `REQUIREMENTS.md`, `STATE.md` and the pending todo already describe Phase 99 correctly
and need no edit either (D-99-09 confirms this by grep).

---

## Shared Patterns

### The two-source vocabulary + byte-identical drift guard
**Sources:** `frontend/src/types/player.ts` (`POSITIONS`) + `backend/.../Position.java` (enum);
guarded by `frontend/src/types/position.test.ts` (`EXPECTED`) + `backend/.../PositionTest.java`
(`EXPECTED`).
**Apply to:** any plan touching the vocabulary order. All four lists must change in the same
commit/plan and remain byte-for-byte identical in relative order — this is not two independent
edits, it is one edit mirrored four times. Do not introduce a shared generated source (established
pattern, deliberately preserved per 99-CONTEXT.md "Established Patterns").

### Sort-before-map for enum-ordinal presentation order
**Source:** `PlayerViewService.java:90,140` (`.stream().sorted().map(Enum::name)`).
**Apply to:** `PlayerService.java`'s `toResponse()` fix (D-99-04) — this is the literal precedent,
copy the `.sorted()` placement (before `.map`), not after.

### `Record<Position, …>` compile-time exhaustiveness vs. derived lookup
**Source:** `PositionBreakdownTable.tsx` — `PITCH` (kept, `:11-28`) vs. `COLUMN_RANK` (given up,
`:38-49` → derived per D-99-06).
**Apply to:** anywhere a plan considers deriving a position-keyed lookup from `POSITIONS` instead of
hand-maintaining a `Record<Position, T>` — `PITCH` remains the reference for why the annotated-map
style is still used elsewhere in the same file, so a plan should not "fix" `PITCH` to match
`COLUMN_RANK`'s new derived style; they are deliberately different (`PITCH` is locked, D-96-05/06).

### Minutes-order vs. pitch-order — two deliberately different sorts, never unify
**Sources:** `frontend/src/features/roster/actualRole.ts` and
`frontend/src/features/player-view/PositionBars.tsx:10` (minutes descending) vs. `POSITIONS`-order
consumers (pitch order).
**Apply to:** any plan/verification step touching `/roster` or the player view — the Preferred
column (pitch order) and Actual column (minutes order) reading differently is D-99-05's intended
behavior, not a bug to reconcile.

---

## No Analog Found

None — every file in scope either is its own analog (in-place literal reorder) or has a direct
in-repo precedent (`PlayerViewService.java` for the sort fix, `PlayerViewDto.java` for the DTO
field-type change). Nothing here required falling back to external research patterns.

## Metadata

**Analog search scope:** `frontend/src/types/`, `frontend/src/features/stats/`,
`frontend/src/features/roster/`, `frontend/src/features/player-detail/`,
`frontend/src/features/match/`, `frontend/src/features/player-view/`,
`backend/src/main/java/com/futbold/player/`, `backend/src/main/java/com/futbold/playerview/`,
`backend/src/test/java/com/futbold/player/`, `.planning/phases/96-position-vocabulary-import-translation/`
**Files scanned:** 17 read/grepped (9 modified + 8 verify-only consumers), plus
`PlayerControllerIT.java` and `PlayerViewDto.java` checked for hidden order/shape assertions
**Pattern extraction date:** 2026-09-19
**Tracked-source gate:** all 9 modified-file paths and all 8 verify-only paths confirmed via
`git ls-files` — no gitignored mirror paths involved (no `.gsd/capabilities/` or plugin-mirror paths
in scope for this phase).
