# Phase 16 Context — CSV Import Guest & Skip Fix

## Phase
**Goal**: CSV import handles unmatched players cleanly — Skip drops all related events, Guest keeps events attributed to the CSV name without touching roster stats.

**Requirements**: IMPT-09 (Skip fix), IMPT-10 (Guest support)

---

## Codebase State

### Backend
- `CsvImportService.matchNames()` produces `PlayerMapping` with status `MATCHED / AMBIGUOUS / UNRECOGNIZED`
- `ConfirmRequest.players` is `List<MappedPlayerDto>` — carries `playerId`, `minutesPlayed`, `positionMinutes`, `isStarter`
- `ConfirmRequest.goals` is `List<ParsedGoalDto>` — currently `(minute, scorerPlayerId, assisterPlayerId, isOwnGoal)` — IDs only
- `ConfirmRequest.subs` is `List<ParsedSubDto>` — currently `(minute, playerInId, playerOutId)` — IDs only
- `MatchEvent` entity: has `player`, `assistPlayer`, `playerOut` FK columns; no `guest_player_name` column yet
- `MatchDto.MatchEventResponse`: exposes `playerId/playerName`, `assistPlayerId/assistPlayerName`, `playerOutId/playerOutName` — no guest fields
- Latest Flyway migration: `V10__add_third_place_to_round_constraint.sql` → **next migration is V11**

### Frontend
- `resolvedOverrides: Record<string, string | null>` — maps CSV name → player ID string or `null` (skip)
- `handleConfirm`: filters players where playerId is null (skips stats correctly), but goal/sub event arrays are built from ALL CSV rows regardless of skip status → **ghost events bug**
- `MatchEventTable`: editable table; loads events from `['events', matchId]` query; shows `PlayerSelect` dropdown — null `playerId` renders as "Select player" placeholder today

---

## Decisions

### 1 — Skip Event Filtering

**Rule**: Drop events where the skipped player is the **primary actor**. Preserve events where the skipped player appears only as assister.

| Event type | Skipped player is... | Action |
|---|---|---|
| Goal | Scorer | Drop the entire goal event |
| Goal | Assister only | Keep goal, set assister to null |
| Sub | playerIn OR playerOut | Drop the entire sub event |

**Implementation**: In `handleConfirm` on the frontend, filter goals and subs before building the request payload:
- For each `ParsedGoalEvent`: skip if `resolvedOverrides[scorerCsvName] === null` (and scorer is not already null/own goal). If assister is skipped, pass null assister but keep the event.
- For each `ParsedSubEvent`: skip if either `playerInCsvName` or `playerOutCsvName` is skipped.

---

### 2 — Guest API Contract

#### Frontend sentinel
`resolvedOverrides` gets a new sentinel value: `'guest'` (distinct from `null` = skip and numeric ID strings = mapped).

```ts
// Current:
resolvedOverrides: Record<string, string | null>
// After:
resolvedOverrides: Record<string, string | null>
// 'guest' = guest sentinel (string, not a player ID)
// null   = skip
// "123"  = roster player ID
```

#### stats list
Guest-mapped players are **excluded from `players[]`** in `ConfirmRequest` entirely. No `PlayerMatchStat` row is written for guests.

#### Event DTOs — backend Java records

Add optional guest name fields to `ParsedGoalDto` and `ParsedSubDto` in `CsvImportDto.java`:

```java
public record ParsedGoalDto(
    int minute,
    Long scorerPlayerId,       // null if guest scorer or own goal
    String scorerGuestName,    // non-null if scorer is guest
    Long assisterPlayerId,     // null if guest assister or no assist
    String assisterGuestName,  // non-null if assister is guest
    boolean isOwnGoal
) {}

public record ParsedSubDto(
    int minute,
    Long playerInId,
    String playerInGuestName,  // non-null if playerIn is guest
    Long playerOutId,
    String playerOutGuestName  // non-null if playerOut is guest
) {}
```

Guest players are NOT added to `MappedPlayerDto` / `players[]` list.

#### Database migration — V11
```sql
ALTER TABLE match_events
    ADD COLUMN guest_player_name      VARCHAR(100),
    ADD COLUMN assist_guest_name      VARCHAR(100),
    ADD COLUMN player_out_guest_name  VARCHAR(100);
```

Three separate columns — one per event participant role — because a sub event can have two different guest names (player in and player out).

#### Backend write logic
In `CsvImportService.confirm()`, when processing goal/sub events:
- If `scorerGuestName` non-null → set `MatchEvent.guestPlayerName = scorerGuestName` (no scorer FK)
- If `assisterGuestName` non-null → set `MatchEvent.assistGuestName = assisterGuestName` (no assist FK)
- If `playerInGuestName` non-null → set `MatchEvent.guestPlayerName = playerInGuestName` (no playerIn FK)
- If `playerOutGuestName` non-null → set `MatchEvent.playerOutGuestName = playerOutGuestName` (no playerOut FK)

---

### 3 — Guest Display in Match Detail (MatchEventTable)

#### Backend
Add guest name fields to `MatchDto.MatchEventResponse`:
```java
public record MatchEventResponse(
    Long id, Long matchId, String eventType,
    Long playerId,    String playerName,    String guestPlayerName,
    Integer minute,
    Long assistPlayerId, String assistPlayerName, String assistGuestName,
    Long playerOutId,    String playerOutName,    String playerOutGuestName,
    boolean isOwnGoal
) {}
```

#### Frontend types
Add to `MatchEvent` interface in `types/match.ts`:
```ts
guestPlayerName?: string | null;
assistGuestName?: string | null;
playerOutGuestName?: string | null;
```

#### MatchEventTable rendering
When loading existing events in `useEffect`, add guest fields to `EventRow`. For display:
- **Player column**: if `playerId` is null AND `guestPlayerName` is set → render an italic label (e.g., `*Carlos (guest)*`) instead of a `PlayerSelect` dropdown. Row is read-only for the player field.
- **Assist (conditional column)**: if `assistPlayerId` is null AND `assistGuestName` is set → render italic label for assister.
- **Off (conditional column for subs)**: if `playerOutId` is null AND `playerOutGuestName` is set → render italic label.

Guest event rows are not editable for the guest-named fields (no dropdown). This is acceptable for Phase 16; retroactive guest→roster remapping is a future enhancement.

---

## Out of Scope for Phase 16
- Retroactive remapping of guest events to roster players (future)
- Import preview showing a "Guest" row in the confirmation summary stats (current behavior: guest rows just aren't in the stats list — acceptable)
- Editing guest names after import
