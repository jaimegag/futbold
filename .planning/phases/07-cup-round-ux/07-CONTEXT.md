# Phase 7: Cup Round UX - Context

**Gathered:** 2026-03-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Replace the free-text Round input in the match creation/edit form with a structured dropdown (Round of 16, Quarter-Final, Semi-Final, Final) when a CUP tournament is selected. The field is hidden for LEAGUE tournaments. No dynamic round-unlocking logic is required — all 4 rounds are always available in the dropdown.

Requirements in scope: TOUR-05.

</domain>

<decisions>
## Implementation Decisions

### Round field visibility by tournament type
- When a **CUP** tournament is selected: show a dropdown with 4 fixed options (Round of 16, Quarter-Final, Semi-Final, Final)
- When a **LEAGUE** tournament is selected: hide the Round field entirely — leagues don't use rounds
- Field is **optional** for CUP matches too — cup tournaments may have a group stage where no round applies

### Dropdown options and behavior
- All 4 rounds always shown in the dropdown — no dynamic unlocking logic
- No pre-selection or auto-advance based on existing matches
- Round of 16, Quarter-Final, Semi-Final, Final (in that order in the dropdown)

### Backend enum
- Add a `CupRound` Java enum with values: `ROUND_OF_16`, `QUARTER_FINAL`, `SEMI_FINAL`, `FINAL`
- `Match` entity: change `round` field from `String` to `CupRound`, annotated `@Enumerated(EnumType.STRING)` — stored as a string in DB
- Column remains nullable (round is optional even for CUP)
- Flyway migration: V7 — no data to migrate (all existing matches deleted before this phase runs)

### Existing data
- No data migration needed — user cleared all matches before this phase; the migration only needs to update the schema/constraints if any

### Claude's Discretion
- Exact Flyway migration content (ALTER TABLE vs check constraint vs no-op since VARCHAR still works)
- How the frontend determines the selected tournament's format (from the already-loaded tournaments list)
- Zod schema shape for the round field (optional enum string vs optional string with enum validation)
- Display labels in the dropdown (e.g. "Round of 16" vs "Round Of 16" capitalization)

</decisions>

<specifics>
## Specific Ideas

- Cup tournaments can have a group stage — round must remain optional even when tournament is CUP
- "All 4 rounds always shown" — the requirement's dynamic unlocking logic is intentionally simplified away

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `MatchForm.tsx` (`frontend/src/features/match/MatchForm.tsx`): Contains the current free-text `round` Input field — this is the primary file to change; Select component already imported and used for homeAway
- `Select` / `SelectItem` from shadcn/ui: Already used in MatchForm for homeAway — the round dropdown follows the same pattern
- `Tournament` type (`frontend/src/types/tournament.ts`): Has `format: 'LEAGUE' | 'CUP'` — use `tournaments.find(t => t.id === tournamentId)?.format` to conditionally show the round field
- `Match` type (`frontend/src/types/match.ts`): `round: string | null` — will need updating to reflect the enum

### Established Patterns
- `@Enumerated(EnumType.STRING)` on entity fields — already used for `HomeAway`, `MatchStatus`, `TournamentFormat`
- `z.enum([...]).optional()` Zod schema — existing RHF v5 pattern for optional enum fields
- `useEffect([open, editingMatch])` for form reset — already in MatchForm, round pre-fill follows the same pattern
- `homeAway` handling with sentinel value `'none'` for empty state — may apply to round dropdown

### Integration Points
- `MatchDto.java` — `CreateMatchRequest` and `UpdateMatchRequest` need `round` changed from `String` to `CupRound`
- `MatchService.java` — passes `round` through; may need null handling on update
- `frontend/src/types/match.ts` — `round: string | null` in `Match`, `CreateMatchDto`, `UpdateMatchDto` all need updating
- Flyway: new migration file `V7__cup_round_enum.sql`

</code_context>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope

</deferred>

---

*Phase: 07-cup-round-ux*
*Context gathered: 2026-03-15*
