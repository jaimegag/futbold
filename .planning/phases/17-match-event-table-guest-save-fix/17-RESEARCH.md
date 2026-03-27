# Phase 17: MatchEventTable Guest Save Fix - Research

**Researched:** 2026-03-26
**Domain:** Frontend React event table validation + TypeScript type propagation + Spring Boot DTO/service layer
**Confidence:** HIGH

---

## Summary

Phase 17 fixes a single bug surface introduced during Phase 16: when a match contains CSV-imported guest players, the manual "Save events" flow fails in two independent ways — a frontend validation false-positive blocks the save, and guest names are never included in the payload that reaches the backend, so they are lost on every save.

The fix touches four files across two layers. On the frontend: the `validate()` function in `MatchEventTable.tsx` must be made guest-aware, and `rowToRequest` must include the three guest name fields. On the backend: `MatchDto.MatchEventRequest` must gain three optional fields, and `MatchService.bulkReplaceEvents` must (a) relax its substitution validation to accept guest players, and (b) propagate all three guest name fields into the `MatchEvent` builder. There is no schema work — `V11__add_guest_player_name_columns.sql` was already applied in Phase 16, and the `MatchEvent` entity already maps all three columns.

**Primary recommendation:** Fix all five defects as a single atomic change. The bugs are tightly coupled — fixing validation alone still loses guest names; fixing the DTO alone still shows a validation error. All five must land together.

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| IMPT-10 | A "Guest" option is available for unmatched CSV players — events are kept with the player's CSV name displayed, but no stats are attributed to any roster player; requires `guest_player_name` column on `match_events` | DB column exists (V11). Entity maps it. Response DTO already returns it. The gap is inbound: MatchEventRequest missing the fields, service not writing them, and frontend validation/serialization broken. |

</phase_requirements>

---

## Project Constraints (from CLAUDE.md)

- Backend: Spring Boot 3, Spring Data JPA, Flyway, Postgres 16
- Frontend: React 19, Vite, TanStack Query v5, TanStack Table v8, React Hook Form v5, Zod v4, shadcn/ui (new-york, slate), Tailwind v4
- Canonical CRUD pattern: `ResponseStatusException` from service; `GlobalExceptionHandler` → JSON error
- Numeric inputs: `z.number()` + `valueAsNumber` (no `z.coerce.number()`)
- No Docker Desktop on dev machine — Testcontainers tests skip gracefully
- No Maven wrapper — use `mvn` directly

---

## Bug Inventory (all five defects)

### Bug 1 — Frontend validate(): guest substitution "on" player fails playerId check

**File:** `frontend/src/features/match/MatchEventTable.tsx`, lines 186-188

```typescript
// CURRENT (broken)
if (row.eventType === 'SUBSTITUTION') {
  if (!row.playerId) {
    errors[i] = 'Player on is required for substitution.';
  } else if (!row.playerOutId) {
    errors[i] = 'Player off is required for substitution.';
  }
}
```

When a substitution row has a guest player coming on, `row.playerId` is `null` but `row.guestPlayerName` is set. The `!row.playerId` check treats this as invalid and blocks the save.

**Fix:** Change the condition to allow a guest name as an alternative to a roster `playerId`.

```typescript
// FIXED
if (row.eventType === 'SUBSTITUTION') {
  const hasPlayerOn = !!row.playerId || !!row.guestPlayerName;
  const hasPlayerOff = !!row.playerOutId || !!row.playerOutGuestName;
  if (!hasPlayerOn) {
    errors[i] = 'Player on is required for substitution.';
  } else if (!hasPlayerOff) {
    errors[i] = 'Player off is required for substitution.';
  }
}
```

---

### Bug 2 — Frontend rowToRequest(): guest name fields not included in payload

**File:** `frontend/src/features/match/MatchEventTable.tsx`, lines 38-47

```typescript
// CURRENT (broken) — omits all three guest name fields
function rowToRequest(r: EventRow): MatchEventRequest {
  return {
    eventType: r.eventType,
    playerId: (r.isOwnGoal || r.isOpponentGoal) ? null : r.playerId,
    minute: r.minute,
    assistPlayerId: r.eventType === 'GOAL' ? (r.assistPlayerId ?? null) : null,
    playerOutId: r.eventType === 'SUBSTITUTION' ? (r.playerOutId ?? null) : null,
    isOwnGoal: r.isOwnGoal ?? false,
  };
}
```

`guestPlayerName`, `assistGuestName`, and `playerOutGuestName` are silently dropped. After save, the backend returns events without these names, and the table re-renders with guest labels gone.

**Fix:** Pass all three fields through, scoped to the event types that can carry them:

```typescript
// FIXED
function rowToRequest(r: EventRow): MatchEventRequest {
  return {
    eventType: r.eventType,
    playerId: (r.isOwnGoal || r.isOpponentGoal) ? null : r.playerId,
    minute: r.minute,
    assistPlayerId: r.eventType === 'GOAL' ? (r.assistPlayerId ?? null) : null,
    assistGuestName: r.eventType === 'GOAL' ? (r.assistGuestName ?? null) : null,
    playerOutId: r.eventType === 'SUBSTITUTION' ? (r.playerOutId ?? null) : null,
    playerOutGuestName: r.eventType === 'SUBSTITUTION' ? (r.playerOutGuestName ?? null) : null,
    guestPlayerName: (r.isOwnGoal || r.isOpponentGoal) ? null : (r.guestPlayerName ?? null),
    isOwnGoal: r.isOwnGoal ?? false,
  };
}
```

---

### Bug 3 — TypeScript type MatchEventRequest missing guest name fields

**File:** `frontend/src/types/match.ts`, lines 85-92

```typescript
// CURRENT (broken)
export interface MatchEventRequest {
  eventType: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION';
  playerId: number | null;
  minute: number | null;
  assistPlayerId?: number | null;
  playerOutId?: number | null;
  isOwnGoal?: boolean;
}
```

The three guest name fields are absent. `rowToRequest` and `useBulkReplaceEvents` both reference this type — adding fields here propagates the type correctly.

**Fix:** Add the three optional fields:

```typescript
// FIXED
export interface MatchEventRequest {
  eventType: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION';
  playerId: number | null;
  minute: number | null;
  assistPlayerId?: number | null;
  playerOutId?: number | null;
  isOwnGoal?: boolean;
  guestPlayerName?: string | null;
  assistGuestName?: string | null;
  playerOutGuestName?: string | null;
}
```

Note: `useBulkReplaceEvents` in `useMatchMutations.ts` uses an inline type for its events array (lines 90-97), not `MatchEventRequest`. That inline type also needs the three guest fields added, OR the inline type should be replaced with `MatchEventRequest` to avoid drift.

---

### Bug 4 — Backend MatchEventRequest record missing guest name fields

**File:** `backend/src/main/java/com/futbold/match/MatchDto.java`, lines 71-77

```java
// CURRENT (broken)
public record MatchEventRequest(
        String eventType,
        Long playerId,
        Integer minute,
        Long assistPlayerId,
        Long playerOutId,
        boolean isOwnGoal) {}
```

JSON fields `guestPlayerName`, `assistGuestName`, `playerOutGuestName` sent by the frontend are silently ignored because they have no matching record components.

**Fix:** Add three nullable String fields:

```java
// FIXED
public record MatchEventRequest(
        String eventType,
        Long playerId,
        Integer minute,
        Long assistPlayerId,
        Long playerOutId,
        boolean isOwnGoal,
        String guestPlayerName,
        String assistGuestName,
        String playerOutGuestName) {}
```

Java records with Jackson: missing JSON keys deserialize to `null` for reference types, so existing callers that don't send these fields continue to work with no migration needed.

---

### Bug 5 — Backend bulkReplaceEvents: validation rejects guest subs + entity not populated

**File:** `backend/src/main/java/com/futbold/match/MatchService.java`, lines 169-228

Two sub-issues in the same method:

**5a — Validation too strict:**

```java
// CURRENT (broken) — lines 175-177
if (eventType == EventType.SUBSTITUTION && evtReq.playerOutId() == null) {
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
        "SUBSTITUTION event requires player_out_id");
}
```

For a guest substitution, `playerOutId` is null (guest name is in `playerOutGuestName`). This check must allow null `playerOutId` when `playerOutGuestName` is non-null. No existing check validates the "on" player for substitutions — the frontend handles that — but for safety the pattern should be consistent.

**Fix:**
```java
// FIXED
if (eventType == EventType.SUBSTITUTION
        && evtReq.playerOutId() == null
        && (evtReq.playerOutGuestName() == null || evtReq.playerOutGuestName().isBlank())) {
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
        "SUBSTITUTION event requires player_out_id or player_out_guest_name");
}
```

**5b — Entity builder omits guest fields:**

```java
// CURRENT (broken) — lines 211-219
return MatchEvent.builder()
    .match(match)
    .eventType(eventType)
    .player(player)
    .minute(evtReq.minute())
    .assistPlayer(assistPlayer)
    .playerOut(playerOut)
    .ownGoal(evtReq.isOwnGoal())
    .build();
```

Guest name fields are never set.

**Fix:** Add the three `.guestPlayerName()`, `.assistGuestName()`, `.playerOutGuestName()` builder calls:

```java
// FIXED
return MatchEvent.builder()
    .match(match)
    .eventType(eventType)
    .player(player)
    .minute(evtReq.minute())
    .assistPlayer(assistPlayer)
    .playerOut(playerOut)
    .ownGoal(evtReq.isOwnGoal())
    .guestPlayerName(evtReq.guestPlayerName())
    .assistGuestName(evtReq.assistGuestName())
    .playerOutGuestName(evtReq.playerOutGuestName())
    .build();
```

---

## Standard Stack

No new libraries are needed. All changes are within the existing stack.

| Layer | Technology | Version |
|-------|-----------|---------|
| Backend entity | `MatchEvent.java` — already has all three guest name columns | existing |
| Backend DTO | `MatchDto.MatchEventRequest` — needs three new fields | existing record |
| Backend service | `MatchService.bulkReplaceEvents` — needs validation fix + builder fix | existing |
| Frontend type | `MatchEventRequest` interface in `types/match.ts` | existing |
| Frontend component | `MatchEventTable.tsx` — `validate()` + `rowToRequest()` | existing |
| Frontend mutation | `useBulkReplaceEvents` inline type in `useMatchMutations.ts` | existing |

---

## Architecture Patterns

### Canonical event of this codebase

The complete data flow for a manual save is:

```
MatchEventTable.tsx
  rowToRequest()          → MatchEventRequest (TS type)
  handleSave()
  useBulkReplaceEvents()  → POST /api/matches/{id}/events
                            body: { events: MatchEventRequest[] }

MatchController.bulkReplaceEvents()
  → MatchService.bulkReplaceEvents()
      validates events
      deletes old events
      maps MatchEventRequest → MatchEvent (builder)
      saves
      returns MatchEventResponse[]

MatchEventTable.tsx
  useQuery(['events', matchId]) invalidated
  re-renders rows from server response
```

Guest names must survive every step of this chain. Currently they are dropped at step 1 (type gap), step 2 (rowToRequest omission), step 3 (DTO gap), step 4 (builder omission), and blocked at step 5 (validation).

### Existing guest display logic (correct, do not change)

`MatchEventTable.tsx` already renders `<GuestLabel>` when `row.guestPlayerName`, `row.assistGuestName`, or `row.playerOutGuestName` are present. The `useEffect` that populates rows from `existingEvents` already copies all three guest fields. The display path is working — only the save path is broken.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead |
|---------|-------------|-------------|
| Guest field propagation in Java record | Custom deserialization | Jackson default: missing JSON key → null for reference types |
| Guest field propagation in TS type | Separate guest-aware type | Extend existing `MatchEventRequest` interface |

---

## Common Pitfalls

### Pitfall 1: Fixing only the frontend or only the backend
**What goes wrong:** Frontend fix lets the request through, but backend still drops guest names because `MatchEventRequest` record has no guest fields. Result: save succeeds but names vanish. OR backend fix accepts guest names, but frontend never sends them. Either partial fix leaves the bug present.
**How to avoid:** All five changes must land in a single commit/wave.

### Pitfall 2: Java record field ordering matters for JSON
**What goes wrong:** Adding fields to a Java record in an unexpected position can cause breakage if any caller uses positional construction (not relevant for JSON deserialization, but relevant for any existing test constructors).
**How to avoid:** Check `MatchControllerIT.java` for any `new MatchDto.MatchEventRequest(...)` constructor calls. If they exist, update those constructors. New optional fields added at the end of the record minimize breakage.

### Pitfall 3: Inline type drift in useBulkReplaceEvents
**What goes wrong:** `useBulkReplaceEvents` in `useMatchMutations.ts` defines its own inline `events` array type (lines 90-97) that duplicates `MatchEventRequest`. If only the interface in `types/match.ts` is updated, TypeScript will reject guest name fields passed to the mutation because the inline type doesn't have them.
**How to avoid:** Either add the three fields to the inline type, or replace the inline type with `import type { MatchEventRequest }` from `types/match.ts`.

### Pitfall 4: Backend validation message now wrong
**What goes wrong:** The error message "SUBSTITUTION event requires player_out_id" is wrong when a guest name is the alternative. Misleading messages complicate debugging.
**How to avoid:** Update the message to "SUBSTITUTION event requires player_out_id or player_out_guest_name".

---

## Files to Change

| File | Change |
|------|--------|
| `frontend/src/types/match.ts` | Add `guestPlayerName?`, `assistGuestName?`, `playerOutGuestName?` to `MatchEventRequest` |
| `frontend/src/features/match/useMatchMutations.ts` | Add same three fields to inline event type in `useBulkReplaceEvents`, OR replace inline type with `MatchEventRequest` |
| `frontend/src/features/match/MatchEventTable.tsx` | Fix `validate()` to check guest names; fix `rowToRequest()` to include guest names |
| `backend/src/main/java/com/futbold/match/MatchDto.java` | Add three nullable String fields to `MatchEventRequest` record |
| `backend/src/main/java/com/futbold/match/MatchService.java` | Fix substitution validation; add guest name fields to `MatchEvent` builder |

No new files. No database migrations. No API endpoint changes.

---

## Validation Architecture

`nyquist_validation` key is absent from `.planning/config.json` — treated as enabled.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest (frontend) + JUnit 5 / Testcontainers (backend) |
| Config file | `frontend/vitest.config.ts` |
| Quick run command | `cd /Users/jaime/workspace/futbold/frontend && npx vitest run` |
| Full suite command | `cd /Users/jaime/workspace/futbold/frontend && npx vitest run` |
| Backend integration tests | `mvn test -pl backend` (skips if Docker absent) |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| IMPT-10 | validate() passes when substitution has guestPlayerName (playerId=null) | unit | `npx vitest run --reporter=verbose src/features/match/MatchEventTable.test.tsx` | Wave 0 |
| IMPT-10 | validate() passes when substitution has playerOutGuestName (playerOutId=null) | unit | same | Wave 0 |
| IMPT-10 | rowToRequest() includes guestPlayerName/assistGuestName/playerOutGuestName | unit | same | Wave 0 |
| IMPT-10 | Backend bulkReplaceEvents accepts SUBSTITUTION with null playerOutId + playerOutGuestName set | integration (manual verify / IT) | `mvn test -pl backend` (Testcontainers, skips on dev) | Wave 0 |
| IMPT-10 | After save, guest names visible in table (re-render from server response) | smoke (manual) | manual browser test | N/A |

### Sampling Rate

- Per task commit: `cd /Users/jaime/workspace/futbold/frontend && npx vitest run`
- Per wave merge: same + manual smoke test in browser
- Phase gate: All unit tests green + manual smoke test passed before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `frontend/src/features/match/MatchEventTable.test.tsx` — covers validate() + rowToRequest() guest cases
- [ ] No framework install needed (Vitest already installed per Phase 15)

---

## Runtime State Inventory

> Not applicable — this is a code fix phase. No rename/refactor involved.

---

## Environment Availability

> Step 2.6: SKIPPED — this phase is a code/config change only. No external dependencies beyond the existing dev stack (Node.js, Java, Postgres via Homebrew). All confirmed available from prior phases.

---

## State of the Art

| What was done in Phase 16 | What remains for Phase 17 |
|--------------------------|--------------------------|
| V11 migration added `guest_player_name`, `assist_guest_name`, `player_out_guest_name` columns | Nothing — schema is complete |
| `MatchEvent` entity maps all three columns | Nothing — entity is complete |
| `MatchEventResponse` DTO returns all three fields (display path) | Nothing — read path is correct |
| `MatchEventTable` renders `<GuestLabel>` when guest names present on load | Nothing — display is correct |
| `rowToRequest()` does NOT include guest names | Fix needed |
| `MatchEventRequest` (TS) does NOT include guest names | Fix needed |
| `MatchEventRequest` (Java) does NOT include guest names | Fix needed |
| `bulkReplaceEvents` service validation rejects guest subs | Fix needed |
| `bulkReplaceEvents` entity builder ignores guest names | Fix needed |

---

## Open Questions

1. **Should useBulkReplaceEvents inline type be replaced with the shared MatchEventRequest type?**
   - What we know: Both the inline type and the interface define the same shape, minus guest fields.
   - What's unclear: Whether there's a deliberate reason the mutation has its own inline type.
   - Recommendation: Replace the inline type with `MatchEventRequest` from `types/match.ts`. This eliminates the drift vector and is a one-line change. If there's a reason to keep them separate, simply add the three fields to the inline type.

2. **Are there other event save paths (e.g., CSV import path) that might also need guest name propagation?**
   - What we know: The CSV import path goes through `CsvParser` → `MatchService` directly, setting guest names on the entity at import time. That path does not go through `MatchEventRequest`. It is not broken.
   - Recommendation: No changes needed in the CSV import path.

---

## Sources

### Primary (HIGH confidence)
- Direct code inspection of `MatchEventTable.tsx` — confirmed exact line numbers of both bugs
- Direct code inspection of `MatchDto.java` — confirmed `MatchEventRequest` record has no guest fields
- Direct code inspection of `MatchService.java` — confirmed both validation gap and builder gap
- Direct code inspection of `types/match.ts` — confirmed `MatchEventRequest` interface missing fields
- Direct code inspection of `useMatchMutations.ts` — confirmed inline type also missing fields
- `V11__add_guest_player_name_columns.sql` — confirmed schema already complete

### Secondary
- N/A — all findings are from code inspection of this specific codebase

---

## Metadata

**Confidence breakdown:**
- Bug identification: HIGH — all five bugs confirmed by direct code reading with exact line numbers
- Fix approach: HIGH — straightforward: add fields to types/DTOs, relax validation, extend builder
- No external library research needed — no new dependencies

**Research date:** 2026-03-26
**Valid until:** Until any of the five affected files change
