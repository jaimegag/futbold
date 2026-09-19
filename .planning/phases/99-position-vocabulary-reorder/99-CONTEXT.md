# Phase 99: Position Vocabulary Reorder - Context

**Gathered:** 2026-09-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Apply one pitch-faithful order — `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW,
RW, ST` — to the canonical position vocabulary and to the stats matrix column ranking, so the
picker, the matrix, the trading card and the player-view badges all agree with the pitch diagram.

**This is a pure permutation.** The same 16 codes, nothing added or removed. No schema change and
**no Flyway migration** — V16 stays free, per D-96-02.

**In scope:** both vocabulary sources (`POSITIONS`, `Position.java`) and both drift guards;
`COLUMN_RANK`; the D-13 matrix-order test; the manager-side roster badge ordering defect found
during this discussion; real-browser verification of the order-sensitive consumers.

**Out of scope:** the `LM`/`RM` → `LW`/`RW` remap (locked out by REQUIREMENTS.md); `PITCH`
coordinates and `POSITION_GROUP` (locked by D-96-05/D-96-06 — this phase's order *derives from*
those coordinates, so they are its input, not its subject); any new Stats or roster UI surface.

</domain>

<decisions>
## Implementation Decisions

### The canonical order

- **D-99-01:** The canonical order becomes
  `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST`, applied identically to
  `POSITIONS` (`frontend/src/types/player.ts`) and the `Position` enum
  (`backend/.../player/Position.java`), with both drift guards' `EXPECTED` lists moved in lockstep
  and kept **byte-for-byte identical to each other**. That identity is the guards' entire purpose.
  — **Reversibility:** costly — the list is duplicated across two independently maintained sources
  plus two guards that hardcode it byte-for-byte, and it is user-visible on five surfaces.

- **D-99-02:** **No ordinal is persisted anywhere, so this permutation is safe at the data layer**
  and needs no migration. Verified, not assumed: `Player.positions` is
  `@Enumerated(EnumType.STRING)` over the `player_positions` table, and
  `player_match_position_minutes.position` is a plain string column that `CsvParser` fills verbatim.
  Reordering the enum changes *presentation* only.

- **D-99-03:** The order is **derivable from the pitch geometry**, not a matter of taste — but only
  with the back line treated as one band. Re-derived during this discussion against the live `PITCH`
  map, and the naive rule **fails**:

  | Rule | Result |
  |---|---|
  | strict `y` desc, then `x` asc | `GK, LCB, CB, RCB, LB, RB, CDM, …` — **does NOT match** |
  | `y` desc with `y=75` banded into `y=78`, then `x` asc | **exact match** |

  The banding covers `LB [14,75]` / `RB [86,75]` against `LCB [34,78] / CB [50,78] / RCB [66,78]` —
  a 3-unit gap on a 92-unit pitch, visually one line. Record this in the phase's decision trail so
  the rule is not re-litigated, and note that the banding is a **judgment**, which is part of why
  D-99-08 declines to encode it as a standing test.

### Roster badge order — a defect found during this discussion

- **D-99-04:** **Sort in the backend DTO.** `PlayerService.toResponse()` currently does
  `p.getPositions().stream().map(Position::name).collect(Collectors.toSet())`, so
  `PlayerDto.PlayerResponse.positions` reaches the browser in **HashSet iteration order** — arbitrary,
  and untouched by any vocabulary reorder. Meanwhile `PlayerViewService:90,140` calls `.sorted()`.
  The same player's preferred badges therefore render in **different orders** on `/roster` and on
  their own player view today.

  Fix: sort **before** mapping to `name` (sorting after mapping gives alphabetical, not pitch
  ordinal) and return a `List<String>`. `PlayerResponse.positions` changes `Set<String>` →
  `List<String>`; the request DTOs stay `Set<String>` (they are inputs, and set semantics are correct
  there). — **Reversibility:** reversible — one method; the frontend already types the field
  `string[]`, and no existing test asserts order (`PlayerBuilderDefaultsTest` is explicitly
  order-independent).

- **D-99-05:** **The minutes-ranked surfaces stay minutes-ranked.** `/roster`'s Actual Positions
  column (`deriveActualRoles`) and the player view's `PositionBars` sort by minutes descending, and
  that is deliberate, not drift: `deriveActualRoles` caps at the top 3 **by minutes** (D-08) and
  `PositionBars` uses `sorted[0].minutes` as its bar-scale maximum. They answer "how much did you
  play here", not "where on the pitch". The resulting side-by-side difference on `/roster` —
  Preferred in pitch order, Actual in minutes order — is **intended**, recorded here so it is not
  later filed as an inconsistency.

### The stats matrix

- **D-99-06:** **Derive `COLUMN_RANK` from `POSITIONS`** rather than re-ranking a hand-maintained
  map. `columnRank()` becomes `POSITIONS.indexOf(pos)` with `-1 → 99`, preserving T-90-21
  (unknown code sorts last, never `NaN`/`undefined`) and the existing `localeCompare` tiebreak.
  This deletes a 4-line duplicate of the vocabulary and makes ROADMAP criterion 2 — "the matrix
  columns and the picker no longer disagree" — hold **by construction and permanently**, instead of
  by two lists being kept in sync by hand. D-13 still holds: the order stays static and is never
  derived from minutes magnitude.
  **Accepted cost, named:** the `Record<Position, number>` annotation is a compile-time
  exhaustiveness prompt — today a new code fails `tsc` until someone assigns it a matrix rank on
  purpose. Deriving removes that prompt; a future code silently inherits whatever slot it occupies in
  `POSITIONS`. Accepted knowingly, and **not** coupled to a replacement guard (see D-99-08).
  — **Reversibility:** reversible — restoring an explicit map is a local edit.

- **D-99-07:** **Re-fixture the D-13 matrix-order test (Test E).** Measured during this discussion:
  **all four** of its current fixtures (`GK/CB/ST`, `LB/RM`, `GK/ST/UNMAPPED_CODE`, `LB/CM/ST`) rank
  identically under the old and new orders, so the test stays green while proving nothing about the
  new sequence — despite its own comment claiming it "goes red against the retired
  minutes-descending derivation". Rebuild its fixtures from codes that actually flip:

  | Pair | Old | New |
  |---|---|---|
  | `CDM` / `LM` | `LM` 6, `CDM` 7 | `CDM` before `LM` |
  | `RM` vs `LCM`/`CAM`/`RCM` | `LCM` 9 … `RM` 12 | `RM` before `LCM` |
  | `RW` / `ST` | `ST` 14, `RW` 15 | `ST` after `RW` |

### Guards and the written supersession

- **D-99-08:** **No standing geometry-derivation test.** Record the D-99-03 derivation as
  proof-at-decision-time in this document, plus a one-line rationale comment in the vocabulary
  sources. Four reasons: calibration rule 5 (each layer of indirection must earn itself); the
  vocabulary has changed twice in roughly 100 phases; **64 lines of guard already cover two
  effectively one-line lists** (`position.test.ts` 28 + `PositionTest.java` 36, against
  `player.ts:1` and `Position.java:4`); and decisively, **such a test would have blocked this very
  phase** — Phase 99 exists because the operator overrode a prior order decision after seeing it
  rendered, so a standing test would encode "geometry wins" when the actual decision authority is
  the operator.

- **D-99-09:** **Supersede D-96-07 in writing** (ROADMAP criterion 4) by appending a one-line
  `SUPERSEDED by Phase 99 (D-99-01)` pointer to D-96-07 in `96-CONTEXT.md`, leaving its original
  text intact — matching the project's recorded norm that documentation drift is *recorded, not
  silently rewritten*. Scope is exact, measured by grep:
  - **One shipped-code citation must change:** `PositionTest.java:13` reads "The canonical 16-code
    position vocabulary (D-96-07 ordering)". Left as-is it would sit beside a list that no longer
    follows D-96-07 — precisely the silent contradiction criterion 4 forbids.
  - **Live planning docs need no correction** — `ROADMAP.md:194`, `REQUIREMENTS.md:91`,
    `STATE.md:86` and the pending todo already describe this change correctly.
  - **All other D-96-07 citations stay untouched** — `96-PATTERNS.md`, `96-01-PLAN.md`,
    `96-01-SUMMARY.md`, `96-UI-SPEC.md`, `96-UAT.md`, `96-VERIFICATION.md`, `96-UI-REVIEW.md`,
    `98-CONTEXT.md`. They are historical records of what was true when written.

### Real-browser verification

- **D-99-10:** **Verify against `futbold_demo` as it stands; do NOT re-run `scripts/seed-demo.sh`.**
  Point the backend at it with a one-shot `SPRING_DATASOURCE_URL` prefix (never an `export` — see
  CLAUDE.md on shell env beating `.env.local` invisibly), and **never write to the real `futbold`
  dev database**.

  Measured state, per surface:

  | Surface | Data source | `futbold_demo` today |
  |---|---|---|
  | Picker (`PlayerForm`) | static `POSITIONS` | renders all 16 regardless — no data needed |
  | Stats-editor chips (`PlayerStatsTable`) | `POSITIONS.filter` | any match works |
  | Trading-card badges | position **minutes** | all 16 codes present |
  | Matrix columns | position **minutes** | all 16 codes present |
  | Roster Preferred + player-view badges | `player.positions` | max **2** per player, **zero** `LCM`/`RCM` |

  So the minutes-derived half is already fully exercisable (including the 4 `LCM`/`RCM` rows Phase 98
  hand-seeded). Close the preferred-position gap **through the app** — edit one demo player to carry
  roughly 8 positions spanning the flipped regions (`CDM`/`LM`, `RM`/`LCM`, `RW`/`ST`). Reversible,
  no SQL, and it exercises the real validation path.

  **Two alternatives ruled out, with reasons:**
  1. **The real dev DB cannot demonstrate this change at all.** It holds 7 position-minute codes
     (`GK, LB, RB, LM, CM, RM, ST`), and those 7 sit in *identical relative order* before and after
     the permutation — the matrix would render byte-identically.
  2. **Re-seeding would destroy the evidence.** `seed-demo.sh` performs a destructive `TRUNCATE` via
     `seed-demo.sql`, which covers only 14 codes — re-running it silently removes the `LCM`/`RCM`
     rows the check depends on. Note CLAUDE.md actively recommends re-running that script, so this
     warning must reach the verifier.

### Claude's Discretion

- The exact wording of the D-99-08 rationale comment, and whether it lands in one vocabulary source
  or both.
- Whether to memoize `POSITIONS.indexOf` into a lookup `Map` in `columnRank()` (16 elements — likely
  unnecessary).
- Updating the now-stale D-13 comment wording at `PositionBreakdownTable.tsx:33-36` to describe the
  derived rank.
- The specific fixture codes chosen for the re-fixtured Test E, provided each pair actually flips
  per the D-99-07 table.
- Which demo player is edited for the browser check, and exactly which positions are assigned.

### Folded Todos

- **`.planning/todos/pending/2026-09-16-position-vocabulary-canonical-order-reorder.md`**
  (`resolves_phase: 99`) — this phase **is** that todo, promoted to a roadmap phase at the operator's
  request rather than run as a quick task. It closes when Phase 99 completes. Its Acceptance list is
  fully covered by D-99-01, D-99-06, D-99-09 and D-99-10, and this discussion **extended** it: the
  todo names four order-sensitive consumers, but the roster HashSet defect (D-99-04) is a fifth
  surface it does not mention.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope and requirements
- `.planning/ROADMAP.md` § Phase 99 — goal and the four success criteria, including criterion 4
  (D-96-07 superseded in writing)
- `.planning/REQUIREMENTS.md` — POS-08, plus the scope note at `:91` explaining why this was kept
  out of Phase 96
- `.planning/todos/pending/2026-09-16-position-vocabulary-canonical-order-reorder.md` — the origin
  todo, with the operator's own rationale and its Acceptance list
- `.planning/phases/96-position-vocabulary-import-translation/96-CONTEXT.md` — **D-96-07 is the
  decision this phase supersedes**; D-96-02 (no migration, V16 stays free) and D-96-05/D-96-06
  (group and pitch coordinates) remain locked and are this phase's inputs

### The two vocabulary sources and their guards
- `frontend/src/types/player.ts` — `POSITIONS` (line 1) and the `Position` union
- `backend/src/main/java/com/futbold/player/Position.java` — the enum (line 4)
- `frontend/src/types/position.test.ts` — frontend drift guard; `EXPECTED` at `:6`
- `backend/src/test/java/com/futbold/player/PositionTest.java` — backend drift guard; `EXPECTED` at
  `:17`, and **the stale D-96-07 comment at `:13` that D-99-09 must update**

### The matrix
- `frontend/src/features/stats/PositionBreakdownTable.tsx` — `PITCH` (`:11`, the geometry D-99-03
  derives from), `COLUMN_RANK` (`:38`), `columnRank()` (`:47`), the `presentPositions` sort (`:284`)
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` — Test E at `:125`, the **only**
  matrix header-order assertion in the suite, re-fixtured per D-99-07

### Order-sensitive consumers (ROADMAP criterion 3)
- `frontend/src/features/roster/PlayerForm.tsx:148` — `POSITIONS.map`, picker order
- `frontend/src/features/player-detail/PlayerTradingCard.tsx:248-252` — `POSITIONS.indexOf` badge
  sort (note: tier assignment at `:254` is by pct and is deliberately unaffected)
- `frontend/src/features/match/PlayerStatsTable.tsx:332` — `POSITIONS.filter`, unused-position chips
- `backend/src/main/java/com/futbold/playerview/PlayerViewService.java:90,140` — `.sorted()` on
  `Set<Position>`, i.e. enum-ordinal badge order (added by Phase 70's WR-01 specifically for a
  stable order)

### The roster path (D-99-04)
- `backend/src/main/java/com/futbold/player/PlayerService.java:132-141` — `toResponse()`, the
  `Collectors.toSet()` site to fix
- `backend/src/main/java/com/futbold/player/PlayerDto.java:13` — `PlayerResponse.positions`
- `frontend/src/features/roster/columns.tsx:56` and
  `frontend/src/features/roster/PlayerTable.tsx:127` — the two render sites
- `frontend/src/features/roster/actualRole.ts` and
  `frontend/src/features/player-view/PositionBars.tsx:10` — the minutes-ranked surfaces D-99-05
  deliberately leaves alone

### Verification and project rules
- `CLAUDE.md` § Testing & Verification — the frontend gate
  (`npm run lint && npm run test && npm run build`) is mandatory; this phase touches `frontend/`
- `CLAUDE.md` § UI Components — the real-browser rule (jsdom cannot observe rendered sequence) and
  the shell-env-beats-`.env.local` warning
- `CLAUDE.md` § Database — `futbold_demo` is throwaway; note its "recreate with `seed-demo.sh`"
  advice is **actively dangerous during this phase** (D-99-10)
- `scripts/seed-demo.sql` — `player_positions` at `:27-40` (stale "14-code" comment) and the
  calibrated `player_match_position_minutes` block at `:148-180`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **The two drift guards already do the heavy lifting.** They hardcode `EXPECTED` independently from
  both sides, so moving both lists in lockstep is self-policing — and because they are byte-exact
  lists, they **do** discriminate this permutation (unlike Test E, which does not).
- **`PlayerViewService`'s `.sorted()` is the working precedent** for D-99-04 — the manager path
  simply never got the same treatment.
- **`futbold_demo` is already a complete 16-code fixture** for the minutes-derived surfaces; no
  seeding work is required for the matrix or the trading card.

### Established Patterns
- **The vocabulary is deliberately duplicated**, one source per side, each pinned by an independent
  guard. Preserve that shape — do **not** introduce a shared generated source.
- **Presentation order and ranking order are two different intents** in this codebase: the card and
  matrix use vocabulary order, while Actual-roles and `PositionBars` use minutes descending.
  D-99-05 keeps that split explicit.
- **Compile-time `Record<Position, …>` maps have served as drift guards** (`PITCH`, `COLUMN_RANK`).
  D-99-06 knowingly gives up one of them; `PITCH` retains its annotation and still fails `tsc` if a
  future code lacks coordinates.

### Integration Points
- `types/player.ts` + `types/position.test.ts` (frontend pair)
- `Position.java` + `PositionTest.java` (backend pair — plus the `:13` comment)
- `PositionBreakdownTable.tsx` (`COLUMN_RANK` → derived) + its Test E
- `PlayerService.java` + `PlayerDto.java` (the `Set` → sorted `List` change)
- `96-CONTEXT.md` (the D-96-07 supersession pointer)
- **No Flyway migration, no `PITCH` edit, no `POSITION_GROUP` edit.**

</code_context>

<specifics>
## Specific Ideas

- The operator's own framing for the order: *"most granular in defense to offense and left to right;
  it should match the pitch diagram better."* D-99-03 shows that holds against the real coordinates,
  with the back-line banding refinement.
- **This is a change of mind, not a defect.** Phase 96 UAT tests 1 and 4 both PASSED; the reorder was
  raised on seeing the picker and matrix rendered for the first time. Nothing here is fixing broken
  behaviour except the separately-discovered roster HashSet ordering (D-99-04).
- The matrix columns should read left-to-right exactly like the pitch — carried forward from
  96-CONTEXT.md and now satisfied structurally by D-99-06 rather than by a synchronised second list.

</specifics>

<deferred>
## Deferred Ideas

- **`scripts/seed-demo.sql` covers only 14 codes.** No `LCM`/`RCM` in `player_positions` (and a now-
  stale `-- 14-code vocabulary` comment at `:27`), and none in the
  `player_match_position_minutes` block — so the live `futbold_demo` has drifted from its own seed
  file, and re-running the script destroys the rows Phase 98 hand-seeded. **Deferred deliberately:**
  out of POS-08's scope, and the minutes block carries documented sum invariants
  (minutes per `stat_id` must total `minutes_played`) plus named per-player calibration properties
  set for Phase 90. A half-fix — preferred positions only — was considered and rejected as worse,
  because it would read as complete coverage while minute rows were still lost on re-seed.
- **Show position labels in the CSV import preview** so a manager sees `LF` become `LCM` before
  confirming — carried forward from 96-CONTEXT.md, still unbuilt, still its own phase.

### Reviewed Todos (not folded)
- `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — matched
  at 0.6 on generic keywords only. Not folded: an unrelated gsd-core tooling monitor with no
  application surface.

</deferred>

---

*Phase: 99-Position Vocabulary Reorder*
*Context gathered: 2026-09-19*
