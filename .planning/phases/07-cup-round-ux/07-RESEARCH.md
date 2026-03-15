# Phase 7: Cup Round UX - Research

**Researched:** 2026-03-15
**Domain:** Form field conditional rendering, Java enum, Flyway migration, Zod optional enum
**Confidence:** HIGH

## Summary

Phase 7 is a surgical change with no new tables, no new endpoints, and no new API routes. The work is: add a `CupRound` Java enum, change the `round` column/field from free-text `String` to `CupRound`, write a V7 Flyway migration, and update `MatchForm.tsx` so the round field becomes a Select dropdown (visible only for CUP tournaments).

All the patterns this phase needs already exist in the codebase. The `homeAway` Select in `MatchForm.tsx` is the direct template for the round dropdown — including the sentinel-value `'none'` pattern for the empty state. The `@Enumerated(EnumType.STRING)` annotation is already used on `HomeAway` and `MatchStatus` in the `Match` entity, so the backend enum switch follows a proven path.

The main subtleties are: (1) how to observe the currently selected `tournamentId` inside `MatchForm` to conditionally show the field, (2) the sentinel value vs true-optional approach for the Zod schema, and (3) the Flyway migration content — since all matches are cleared before this phase runs, the migration is simply `ALTER TABLE matches ADD COLUMN` with the enum values enforced via a CHECK constraint, or alternatively just leave the VARCHAR as-is at the DB level and rely on the Java enum to enforce validity.

**Primary recommendation:** Watch `tournamentId` via `form.watch('tournamentId')`, look up format from the already-loaded `tournaments` array, show/hide the round `FormField` conditionally. Use the `'none'` sentinel pattern (same as `homeAway`) for the Zod schema on the round field.

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Round field visibility: CUP shows dropdown with 4 fixed options; LEAGUE hides the field entirely
- Dropdown order: Round of 16, Quarter-Final, Semi-Final, Final
- Field is optional even for CUP (group stage matches may have no round)
- No dynamic round-unlocking logic — all 4 rounds always shown
- No pre-selection or auto-advance
- Backend: `CupRound` Java enum with values `ROUND_OF_16`, `QUARTER_FINAL`, `SEMI_FINAL`, `FINAL`
- `Match` entity: `round` field changes from `String` to `CupRound`, annotated `@Enumerated(EnumType.STRING)`
- Column remains nullable
- Flyway migration: V7 file — no data migration needed (all matches cleared before this phase)

### Claude's Discretion
- Exact Flyway migration content (ALTER TABLE vs check constraint vs no-op since VARCHAR still works)
- How the frontend determines the selected tournament's format (from already-loaded tournaments list)
- Zod schema shape for the round field (optional enum string vs optional string with enum validation)
- Display labels in the dropdown (e.g. "Round of 16" vs "Round Of 16" capitalization)

### Deferred Ideas (OUT OF SCOPE)
- None captured during discussion
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| TOUR-05 | Cup tournament match creation uses a round dropdown (Round of 16, Quarter-Final, Semi-Final, Final); field hidden for LEAGUE tournaments; optional even for CUP | Backend: CupRound enum + @Enumerated; Frontend: form.watch('tournamentId') + conditional FormField + Select component following homeAway pattern |
</phase_requirements>

---

## Standard Stack

### Core (all already in project)
| Library/Tool | Version | Purpose | Why Standard |
|---|---|---|---|
| Spring Data JPA `@Enumerated(EnumType.STRING)` | Spring Boot 3 | Persist Java enum as VARCHAR | Already used for `HomeAway`, `MatchStatus`, `TournamentFormat` |
| Flyway | (project standard) | Schema migration | V6 is the model — single-line ALTER TABLE |
| React Hook Form v5 | Already in project | Form state, `form.watch()` | `form.watch('tournamentId')` for reactive field visibility |
| Zod v4 | Already in project | Schema validation | `z.enum([...]).optional()` pattern |
| shadcn/ui Select | Already in project | Dropdown component | Already imported in `MatchForm.tsx` for `homeAway` |
| TanStack Query | Already in project | `tournaments` data already loaded in form | No extra fetch needed |

### Supporting
| Library | Purpose | When to Use |
|---|---|---|
| `form.watch('tournamentId')` (RHF) | Reactive read of selected tournament | Drives format lookup and field visibility |

---

## Architecture Patterns

### Recommended Project Structure (no new files needed)
```
backend/src/main/java/com/futbold/match/
├── CupRound.java              # NEW: enum with 4 values
├── Match.java                 # CHANGE: round String -> CupRound
├── MatchDto.java              # CHANGE: round String -> CupRound in requests; String in response (serialized)
└── MatchService.java          # CHANGE: parseCupRound helper; remove old string pass-through

backend/src/main/resources/db/migration/
└── V7__cup_round_enum.sql     # NEW: migration file

frontend/src/features/match/
└── MatchForm.tsx              # CHANGE: round field replaced with conditional Select

frontend/src/types/
└── match.ts                   # CHANGE: round type narrowed to CupRound enum union or kept string|null
```

### Pattern 1: Backend enum (established pattern in project)
**What:** Java enum stored as string in DB via `@Enumerated(EnumType.STRING)`
**When to use:** Whenever a field has a fixed set of valid values
**Example (HomeAway.java as model):**
```java
// Source: backend/src/main/java/com/futbold/match/HomeAway.java
package com.futbold.match;

public enum HomeAway {
    HOME, AWAY
}
```
Apply the same pattern:
```java
package com.futbold.match;

public enum CupRound {
    ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, FINAL
}
```

### Pattern 2: Entity field change from String to enum
**What:** Replace `private String round` with `private CupRound round` on `Match.java`
**When to use:** When strengthening a previously free-text field to a typed enum
**Example (Match.java existing pattern for homeAway):**
```java
// Source: backend/src/main/java/com/futbold/match/Match.java (lines 32-33)
@Column(name = "home_away")
@Enumerated(EnumType.STRING)
private HomeAway homeAway;
```
Apply same pattern for round:
```java
@Column(name = "round")
@Enumerated(EnumType.STRING)
private CupRound round;
```

### Pattern 3: DTO with enum round vs String serialization
**What:** `CreateMatchRequest` and `UpdateMatchRequest` receive `CupRound round`; `MatchResponse` serializes it as `String` via Jackson's default enum-to-string behavior
**When to use:** Jackson serializes enums to their `.name()` string automatically — `MatchResponse.round` stays `String` and returns `"QUARTER_FINAL"` etc.
**Implication:** The `toMatchResponse` mapper in `MatchService` currently calls `m.getRound()` — when `round` becomes `CupRound`, the compiler will catch any mismatches. The MatchResponse record keeps `String round` and Jackson converts via `.name()` automatically.

### Pattern 4: MatchService parse helper (established pattern)
**What:** Parse-or-throw helper, identical to existing `parseHomeAway`
**Example (existing):**
```java
// Source: backend/src/main/java/com/futbold/match/MatchService.java (lines 276-282)
private HomeAway parseHomeAway(String value) {
    try {
        return HomeAway.valueOf(value.toUpperCase());
    } catch (IllegalArgumentException e) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid homeAway value: " + value);
    }
}
```
The same pattern applies if round is accepted as String in the DTO. However, since the decision is to type the DTO field as `CupRound` directly, Jackson will deserialize it automatically and throw 400 on invalid values — no manual parse helper needed.

### Pattern 5: Flyway V7 migration
**What:** Schema change to constrain the `round` column (currently plain VARCHAR)
**When to use:** Any schema alteration
**Recommendation (Claude's discretion):** Since all matches are cleared, the column stays nullable VARCHAR. Two options:
- **Option A (minimal):** Add a CHECK constraint so the DB also enforces the enum values:
  ```sql
  ALTER TABLE matches
    ADD CONSTRAINT chk_matches_round
    CHECK (round IN ('ROUND_OF_16', 'QUARTER_FINAL', 'SEMI_FINAL', 'FINAL') OR round IS NULL);
  ```
- **Option B (no-op):** Leave VARCHAR as-is; Java enum enforces validity at the application layer. This is simpler and consistent with how `home_away` in V1 already has a CHECK constraint, but since `round` did not have one originally, a minimal migration is still needed to record the intent. Option A is recommended for data integrity.

The V6 migration (`V6__add_game_duration_to_tournaments.sql`) is a one-liner — V7 can follow the same style.

### Pattern 6: Frontend conditional field using form.watch
**What:** Watch the `tournamentId` value in the form, look up its format from the already-loaded `tournaments` array, show/hide the round field
**When to use:** Whenever form visibility depends on another field's value
**Example:**
```typescript
// Inside MatchForm component, after tournaments are loaded:
const selectedTournamentId = form.watch('tournamentId');
const selectedTournament = tournaments.find(t => t.id === selectedTournamentId);
const isCup = selectedTournament?.format === 'CUP';

// Then in JSX:
{isCup && (
  <FormField
    control={form.control}
    name="round"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Round (optional)</FormLabel>
        <Select onValueChange={field.onChange} value={field.value ?? 'none'}>
          <FormControl>
            <SelectTrigger>
              <SelectValue placeholder="Select round..." />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="none">—</SelectItem>
            <SelectItem value="ROUND_OF_16">Round of 16</SelectItem>
            <SelectItem value="QUARTER_FINAL">Quarter-Final</SelectItem>
            <SelectItem value="SEMI_FINAL">Semi-Final</SelectItem>
            <SelectItem value="FINAL">Final</SelectItem>
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
)}
```
`tournaments` is already fetched in `MatchForm` via the existing `useQuery(TOURNAMENTS_KEY)` call — no additional fetch needed.

### Pattern 7: Zod schema for optional enum field using sentinel
**What:** Match the `homeAway` sentinel approach so empty state is `'none'` rather than `undefined`/`null`
**Recommendation (Claude's discretion):** Use the sentinel pattern:
```typescript
const CUP_ROUNDS = ['ROUND_OF_16', 'QUARTER_FINAL', 'SEMI_FINAL', 'FINAL'] as const;
type CupRound = typeof CUP_ROUNDS[number];

// In matchSchema:
round: z.enum(['none', ...CUP_ROUNDS]).optional(),
```
In `onSubmit`, normalize: `round: values.round === 'none' || !values.round ? null : values.round`

Alternative: `z.enum([...CUP_ROUNDS]).optional()` with `undefined` as the empty state, but the sentinel pattern keeps the component's value always a defined string, which simplifies the Select's `value` prop handling in shadcn/ui (Radix Select requires a string for `value`, not `undefined`).

### Pattern 8: Form reset for round field
**What:** When dialog opens for editing a CUP match, pre-fill `round` from `editingMatch.round`; when opening for create or for a LEAGUE match, reset to `'none'`
**Follow existing pattern:**
```typescript
// In the useEffect that resets the form:
round: (editingMatch?.round as CupRound | null) ?? 'none',
```
When switching the tournament dropdown from CUP to LEAGUE (during create), the round field will be hidden — the stored form value is irrelevant since it won't be submitted (clear it in `onSubmit` if `!isCup`).

### Anti-Patterns to Avoid
- **Fetching tournament format separately:** The `tournaments` list is already loaded in `MatchForm`; use `.find()` on it — do not add a separate query.
- **Using `z.coerce.number()` or `z.coerce.string()` for the round field:** Zod v4 + RHF v5 constraint; use `z.enum([...])` directly.
- **Null for Radix Select value:** Radix `Select` requires a string for `value`; always pass a sentinel string like `'none'` instead of `null` or `undefined`.
- **Skipping round reset when tournament changes:** If user switches from CUP to LEAGUE (in create mode), the hidden round value should be normalized to `null` in `onSubmit` — guard this explicitly.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| Enum-to-string persistence | Custom converter | `@Enumerated(EnumType.STRING)` | JPA standard, already used in this project |
| Form field watching | Manual state + onChange wiring | `form.watch('tournamentId')` | RHF built-in reactive subscription |
| Dropdown UI | Custom `<select>` | shadcn/ui `Select` + `SelectItem` | Already imported in `MatchForm.tsx` |
| Enum validation at API boundary | Manual if/else | Jackson's built-in enum deserialization | Throws 400 automatically for unknown values |

**Key insight:** Everything needed is already in the codebase; the work is wiring, not inventing.

---

## Common Pitfalls

### Pitfall 1: Radix Select requires a non-empty string for value
**What goes wrong:** Passing `null` or `undefined` to `value` on a shadcn/ui `<Select>` causes the displayed value to become stale or behave unexpectedly after form reset.
**Why it happens:** Radix UI's `Select` is a controlled component that expects a string value.
**How to avoid:** Always use the sentinel `'none'` string for the empty state (same as `homeAway`).
**Warning signs:** Dropdown shows blank after re-opening the dialog.

### Pitfall 2: Round value leaks into LEAGUE match create/update payload
**What goes wrong:** User opens form for CUP match (sees round dropdown), then switches tournament to a LEAGUE one — round field is hidden but the form state still holds the previously selected value, which gets sent to the API.
**Why it happens:** The form state is not cleared when the `tournamentId` changes visibility.
**How to avoid:** In `onSubmit`, explicitly set `round: isCup ? (values.round === 'none' ? null : values.round) : null`.
**Warning signs:** API receives a non-null `round` on a LEAGUE match.

### Pitfall 3: MatchResponse round field type mismatch
**What goes wrong:** After changing `Match.round` to `CupRound`, `toMatchResponse` calls `m.getRound()` which now returns `CupRound` — if `MatchResponse` record expects `String`, the compiler errors; if you cast incorrectly, the JSON serializes as the enum's `.name()` which is correct, but type safety must be maintained.
**Why it happens:** `MatchResponse.round` is currently declared as `String`. Jackson will auto-serialize `CupRound.QUARTER_FINAL` as `"QUARTER_FINAL"` — so keeping `String round` in the response record and calling `.name()` explicitly (or relying on Jackson) both work.
**How to avoid:** Keep `String round` in `MatchResponse`; in `toMatchResponse`, call `m.getRound() != null ? m.getRound().name() : null`.
**Warning signs:** Compiler error on `toMatchResponse` after the entity field type changes.

### Pitfall 4: Edit mode pre-fill for round when tournament is LEAGUE
**What goes wrong:** Editing a LEAGUE match where `round` is null — if the form tries to set `round` to a non-`'none'` value, the Zod schema may complain or the hidden field may confuse things.
**Why it happens:** The reset effect runs regardless of format; round should always reset to `'none'` for LEAGUE matches.
**How to avoid:** The reset branch is safe — `editingMatch.round ?? 'none'` will be `'none'` for all LEAGUE matches (since they never have a round). The field is hidden anyway, so no user-facing issue. Just ensure `onSubmit` normalizes to `null` for LEAGUE.

### Pitfall 5: Flyway migration number conflict
**What goes wrong:** A V7 file already exists (or V7 is applied out of order).
**Why it happens:** V1–V6 are confirmed applied; V7 is the next in sequence.
**How to avoid:** Confirmed: no V7 migration file exists currently. The new file must be named exactly `V7__cup_round_enum.sql`.

---

## Code Examples

### Existing homeAway Select pattern (direct template for round Select)
```typescript
// Source: frontend/src/features/match/MatchForm.tsx (lines 196-217)
<FormField
  control={form.control}
  name="homeAway"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Home / Away (optional)</FormLabel>
      <Select onValueChange={field.onChange} value={field.value ?? 'none'}>
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder="Select..." />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          <SelectItem value="none">—</SelectItem>
          <SelectItem value="HOME">Home</SelectItem>
          <SelectItem value="AWAY">Away</SelectItem>
        </SelectContent>
      </Select>
      <FormMessage />
    </FormItem>
  )}
/>
```

### Existing @Enumerated pattern (Match.java)
```java
// Source: backend/src/main/java/com/futbold/match/Match.java (lines 32-33)
@Column(name = "home_away")
@Enumerated(EnumType.STRING)
private HomeAway homeAway;
```

### Existing toMatchResponse enum serialization
```java
// Source: backend/src/main/java/com/futbold/match/MatchService.java (line 253)
m.getHomeAway() != null ? m.getHomeAway().name() : null,
```
Round serialization follows the same: `m.getRound() != null ? m.getRound().name() : null`

### Existing Flyway V6 (minimal migration style)
```sql
-- Source: backend/src/main/resources/db/migration/V6__add_game_duration_to_tournaments.sql
ALTER TABLE tournaments ADD COLUMN game_duration INTEGER;
```

### Existing form.watch pattern (RHF v5)
`form.watch('fieldName')` returns the current live value. Call it inside the component function body (not in effects) — it returns a reactive value that causes re-render when it changes.

---

## State of the Art

| Old Approach | Current Approach | Impact |
|---|---|---|
| Free-text `round: string` | `CupRound` enum, dropdown UI | Prevents typos, enforces valid values, hides field for LEAGUE |
| Always-visible round Input | Conditionally visible Select (CUP only) | Cleaner form, correct semantics |

**Deprecated/outdated in this phase:**
- `round: z.string().max(100).optional().or(z.literal(''))` in `matchSchema` — replace with sentinel-based `z.enum` approach
- `round: string | null` in `Match`, `CreateMatchDto`, `UpdateMatchDto` — narrow to `CupRound | null` on backend; frontend type can stay as union string or be narrowed

---

## Open Questions

1. **Display label capitalization**
   - What we know: User said "Round of 16, Quarter-Final, Semi-Final, Final" in context
   - What's unclear: "Round of 16" vs "Round Of 16" — minor UI detail
   - Recommendation: Use sentence case as shown in context: "Round of 16", "Quarter-Final", "Semi-Final", "Final"

2. **V7 migration content**
   - What we know: No data to migrate; column is nullable VARCHAR; existing rows all null (user cleared matches)
   - What's unclear: Whether to add a DB-level CHECK constraint or leave enforcement to Java
   - Recommendation: Add the CHECK constraint (Option A from Pattern 5 above) for data integrity, matching the style of V1's `home_away` CHECK. This is one additional line in the migration.

3. **Frontend type for `round` in match.ts**
   - What we know: Backend will serialize as `"ROUND_OF_16"` etc.
   - What's unclear: Whether to narrow `round: string | null` to `round: 'ROUND_OF_16' | 'QUARTER_FINAL' | 'SEMI_FINAL' | 'FINAL' | null`
   - Recommendation: Narrow it to the union type for type-safety; define `CUP_ROUNDS` const array and derive the type from it (same pattern as `POSITIONS` in `player.ts`).

---

## Validation Architecture

### Test Framework
| Property | Value |
|---|---|
| Framework | JUnit 5 + Testcontainers (Spring Boot 3) |
| Config file | No separate config — `@SpringBootTest` + `@Testcontainers(disabledWithoutDocker = true)` |
| Quick run command | `mvn test -pl backend -Dtest=MatchControllerIT -q` (skips gracefully without Docker) |
| Full suite command | `mvn test -pl backend -q` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|---|---|---|---|---|
| TOUR-05 | POST /api/matches with `round=QUARTER_FINAL` on CUP tournament stores and returns enum value | integration | `mvn test -pl backend -Dtest=MatchControllerIT#createMatch_cupRoundStored -q` | ❌ Wave 0 |
| TOUR-05 | POST /api/matches with invalid `round` value returns 400 | integration | `mvn test -pl backend -Dtest=MatchControllerIT#createMatch_invalidRound_returns400 -q` | ❌ Wave 0 |
| TOUR-05 | PUT /api/matches/{id} updates `round` on existing CUP match | integration | `mvn test -pl backend -Dtest=MatchControllerIT#updateMatch_cupRoundUpdated -q` | ❌ Wave 0 |
| TOUR-05 | POST /api/matches with null `round` on CUP tournament is accepted (optional) | integration | `mvn test -pl backend -Dtest=MatchControllerIT#createMatch_cupRoundNull_accepted -q` | ❌ Wave 0 |

Note: Frontend behavior (conditional field visibility) is a UI concern — manual verification. Backend API contracts are covered by integration tests.

### Sampling Rate
- **Per task commit:** `mvn test -pl backend -Dtest=MatchControllerIT -q`
- **Per wave merge:** `mvn test -pl backend -q`
- **Phase gate:** Full backend suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] 4 new test methods in `MatchControllerIT.java` — covers TOUR-05 backend contract
  - `createMatch_cupRoundStored`
  - `createMatch_invalidRound_returns400`
  - `updateMatch_cupRoundUpdated`
  - `createMatch_cupRoundNull_accepted`

Note: The `createTournament()` helper currently creates a LEAGUE tournament. Wave 0 will need a `createCupTournament()` helper that passes `"CUP"` as the format.

---

## Sources

### Primary (HIGH confidence)
- Direct code read: `backend/src/main/java/com/futbold/match/Match.java` — current entity structure
- Direct code read: `backend/src/main/java/com/futbold/match/MatchDto.java` — current DTOs
- Direct code read: `backend/src/main/java/com/futbold/match/MatchService.java` — current service and parse helpers
- Direct code read: `backend/src/main/java/com/futbold/match/HomeAway.java` — exact enum pattern to replicate
- Direct code read: `frontend/src/features/match/MatchForm.tsx` — current form with Select already imported; homeAway pattern
- Direct code read: `frontend/src/types/match.ts` — current TypeScript types
- Direct code read: `frontend/src/types/tournament.ts` — `format: 'LEAGUE' | 'CUP'` confirmed
- Direct code read: `backend/src/main/resources/db/migration/V6__*` — migration style
- Direct code read: `backend/src/test/java/com/futbold/match/MatchControllerIT.java` — test patterns

### Secondary (MEDIUM confidence)
- CLAUDE.md project guidelines — `z.enum([...]).optional()` Zod pattern cited, RHF v5 `form.watch` behavior
- 07-CONTEXT.md — locked decisions and code insights confirmed against actual source files

### Tertiary (LOW confidence)
- None

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries already in use, patterns verified by reading actual source files
- Architecture: HIGH — all patterns are direct replications of existing code in the same feature slice
- Pitfalls: HIGH — derived from reading actual component code and the sentinel pattern already in place for homeAway

**Research date:** 2026-03-15
**Valid until:** 2026-06-15 (stable stack, no fast-moving dependencies)
