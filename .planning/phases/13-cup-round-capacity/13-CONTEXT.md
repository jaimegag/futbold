# Phase 13: Cup Round Capacity - Context

**Gathered:** 2026-03-24
**Status:** Ready for planning

<domain>
## Phase Boundary

Add "3rd Place" as a valid cup round option and enforce per-round match capacity limits in two surfaces:
1. `CupBracketSection` — hide the per-round "+ Add additional match" button once that round's capacity is reached
2. `MatchForm` round dropdown — grey out (disable) rounds already at capacity for the selected tournament

Capacity map (locked by success criteria):
- Round of 16 = 8 matches
- Quarter-Final = 4 matches
- Semi-Final = 2 matches
- 3rd Place = 1 match
- Final = 1 match

</domain>

<decisions>
## Implementation Decisions

### 3rd Place Round Ordering
- **D-01:** Round order is `ROUND_OF_16 → QUARTER_FINAL → SEMI_FINAL → THIRD_PLACE → FINAL`. This applies to both the match form dropdown and the bracket display section ordering.

### Capacity Enforcement Scope
- **D-02:** Capacity enforcement applies only to the per-round "+ Add additional match" buttons inside each round section of the bracket. The global "+ Add additional match" button at the bottom (for adding to a new custom round) is NOT affected — it remains visible and functional at all times.
- **D-03:** "Hidden" means the button is not rendered (not just disabled) when the round is at capacity.
- **D-04:** In the match form dropdown, rounds at capacity are greyed out (disabled via Radix Select `disabled` prop on `SelectItem`) and cannot be selected.

### Backend Change
- **D-05:** Add `THIRD_PLACE` to `CupRound.java` enum. JPA stores enum as string — no Flyway migration needed. The `round` column is already nullable and VARCHAR-typed.

### Frontend Capacity Data Source
- **D-06:** `CupBracketSection` already has the bracket API response with `rounds[].matches[]` — count matches per round client-side against the capacity map. No new API endpoint needed.
- **D-07:** `MatchForm` does not currently fetch bracket data. To grey out full rounds (CUP-04), it should call the bracket API for the selected tournament. Only applicable when a tournament is selected and it's a CUP format.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Backend — Cup Round Enum
- `backend/src/main/java/com/futbold/match/CupRound.java` — Add `THIRD_PLACE` enum value; ordering: ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, THIRD_PLACE, FINAL

### Backend — Match
- `backend/src/main/java/com/futbold/match/Match.java` — `round` field uses `CupRound` enum
- `backend/src/main/java/com/futbold/match/MatchDto.java` — DTOs that reference `CupRound`

### Frontend — Types
- `frontend/src/types/match.ts` — `CUP_ROUNDS` array (add `THIRD_PLACE` in correct position); `CupRound` type

### Frontend — Match Form
- `frontend/src/features/match/MatchForm.tsx` — Round dropdown: add THIRD_PLACE `SelectItem` in correct order; add capacity-based disabling per CUP-04

### Frontend — Bracket
- `frontend/src/features/tournament/CupBracketSection.tsx` — Hide per-round `AddExternalMatchForm` button when round is at capacity; leave the bottom "new round" form untouched

### Frontend — Tournament API
- `frontend/src/api/tournaments.ts` — `getBracket()` is the data source for capacity checks in both bracket and match form

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `CUP_ROUNDS` array in `match.ts` — extend with `'THIRD_PLACE'` in position 3 (index 3, between SEMI_FINAL and FINAL)
- `SelectItem` with `disabled` prop — already used in Radix Select; just pass `disabled={isAtCapacity(round)}` per item
- `tournamentsApi.getBracket(tournamentId)` — already used in `CupBracketSection`; can also be called from `MatchForm` when a CUP tournament is selected

### Established Patterns
- Sentinel `'none'` for nullable Select fields — already in MatchForm round dropdown; THIRD_PLACE adds to the list of real values
- `AddExternalMatchForm` renders the "+ Add additional match" button — wrap in a capacity check to conditionally render null
- Capacity map is a frontend constant (not fetched) — hardcode `{ ROUND_OF_16: 8, QUARTER_FINAL: 4, SEMI_FINAL: 2, THIRD_PLACE: 1, FINAL: 1 }`

### Integration Points
- `CupBracketSection`: `rounds.map(round => ...)` — add capacity check inside the map to conditionally render `AddExternalMatchForm`
- `MatchForm`: add `useQuery(['bracket', selectedTournamentId])` when `isCup && selectedTournamentId` — derive `roundMatchCounts` from result; pass to disabled logic on each `SelectItem`

</code_context>

<specifics>
## Specific Ideas

- No specific visual references provided — use existing shadcn/ui patterns (disabled SelectItem renders greyed out automatically)

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 13-cup-round-capacity*
*Context gathered: 2026-03-24*
