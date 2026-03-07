# Phase 4: CSV Import Pipeline - Research

**Researched:** 2026-03-07
**Domain:** CSV parsing, multi-step stateful upload UI, two-phase commit (preview → confirm)
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Import Entry Point**
- Dedicated Import page in nav (new nav item, separate from match management)
- Upload dialog asks: create new match or attach to existing match
- "Create new": requires tournament selector dropdown in dialog; CSV metadata (opponent name, date, score) pre-filled and editable
- "Attach to existing": dropdown list of existing matches
- Score conflict on attach: warn manager and let them decide — "CSV score is 7:11 but match has 5:9. Keep existing or update?"

**Data Scope — What Gets Imported**
- Stats block (canonical block: header starts with `Name` no leading spaces, ends with `Bench`): time played + position minutes per player → `player_match_stats`, `player_match_position_minutes`
- Goals + Assists from Events section → `match_events` (GOAL event type)
- Substitutions from Subs section → `match_events` (SUB event type, with minute)
- Opponent goals (Opp Goal) → `match_events` (OPP_GOAL event type)
- Swaps (position rotations): ignored — position minutes already capture the result
- Cards: out of scope for import; manager enters manually if needed
- Line 1 of CSV (team name): ignored
- Lines 3–15 verbose block: ignored (redundant with canonical stats block)

**Positions**
- Parsed dynamically from the canonical stats block header, not hardcoded

**Preview Screen**
- Shows every CSV player → matched roster name (full name once resolved)
- Unmatched/unresolved names surfaced for manual mapping
- Manager must resolve ambiguous names before confirming
- Players with 0 minutes included and shown (manager decides whether to map or skip them)
- Unrecognized players (not on roster and not resolved): warn before proceeding; once confirmed, import proceeds with matched players only — unrecognized are skipped

**Name Matching**
- Auto-match by first name: strip punctuation, take first token ("Jasper. S" → "Jasper"), then match to roster player with that first name
- If exactly one match: auto-matched, shown for review
- If ambiguous (two roster players share a first name): flagged as unresolved, requires manager to pick from dropdown — blocks import until resolved
- All auto-matches shown in mapping UI so manager can correct any

**Re-import Detection & Conflict**
- Detection: track `source` field on stat rows (`CSV` vs `MANUAL`) — re-import detected when CSV-sourced stats already exist for the match
- Warning: lists which players have manually edited stats — "3 players have manually edited stats: Archie, Caspian, Otto. Importing will overwrite these."
- Re-import strategy: full replace — CSV is source of truth. Wipes existing CSV-sourced stats and events, replaces with new CSV data
- Preserve manual events: events entered manually (e.g., cards) are NOT wiped — only CSV-sourced events are replaced

### Claude's Discretion
- Exact visual design of the import preview (table layout, column order)
- Error state handling (malformed CSV, network errors)
- Backend parsing library choice for CSV
- Flyway migration strategy for the `source` column addition

### Deferred Ideas (OUT OF SCOPE)
- None — discussion stayed within phase scope.

</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| IMPT-01 | Manager can upload a SubTime CSV file and see a preview of mapped player stats before any data is committed | Two-endpoint API pattern (parse → confirm); CSV parsing via Java built-in reader; TanStack Table preview |
| IMPT-02 | Import preview shows unmatched CSV player names and lets manager manually map them to roster players before confirming | Name-matching algorithm research; shadcn Select dropdowns for ambiguous mapping; frontend state machine |
| IMPT-03 | When re-importing a match CSV, the app warns if any stats were manually edited, requiring explicit confirmation before proceeding | source field on player_match_stats already present; source field needed on match_events (V4 migration); conflict detection logic in ImportService |

</phase_requirements>

---

## Summary

Phase 4 is a two-phase stateful import: upload-and-parse, then preview-and-confirm. The backend receives a CSV file, parses it server-side, performs name matching against the roster, and returns a preview payload to the frontend. No data is committed at this point. The frontend renders the preview in a multi-step UI — manager resolves any ambiguous name mappings, then submits the confirmed mapping to a second endpoint that commits everything transactionally. This is the standard "dry run / commit" pattern for data imports.

The CSV format from SubTime is fully understood from the sample file (`backend/uploads/Game1769265579865.csv`). The canonical stats block is reliably identified by its header (first column exactly `Name`, no leading spaces; last column `Bench`). There is a verbose/redundant stats block before it (lines 3–15 with indented player names) that must be skipped. Events and Subs sections follow the stats block.

The re-import path requires adding a `source` column to `match_events` (via a V4 Flyway migration) so the system can selectively wipe only CSV-sourced events on re-import, preserving manually entered events. `player_match_stats.source` already exists and handles the stats side.

**Primary recommendation:** Two-endpoint backend API (`POST /api/import/parse` → preview JSON, `POST /api/import/confirm` → commits); frontend multi-step Dialog with session state held in React `useState`; Java built-in `BufferedReader` for CSV parsing (no library needed for this format).

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Java `BufferedReader` / `String.split` | JDK 17 (built-in) | CSV line-by-line parsing | SubTime CSV is not RFC 4180 compliant (no quoted fields, custom sections) — standard CSV libraries add complexity without benefit; hand-parsing is 30 lines and fully controllable |
| Spring `MultipartFile` | Spring Boot 3.4 (built-in) | Receive CSV upload | Already used in `PlayerController.uploadPhoto` — identical pattern |
| Spring `@Transactional` | Spring Boot 3.4 (built-in) | Atomic commit on confirm | All writes to match_events, player_match_stats, player_match_position_minutes in one transaction |
| TanStack Table v8 | Already in project | Preview table with per-row Select dropdowns | Already used for all list views in the project |
| shadcn/ui Dialog | Already in project | Multi-step upload modal | Already used for all add/edit forms in the project |
| shadcn/ui Select | Already in project | Dropdown for ambiguous name resolution | Already used in MatchDetailPage status selector |
| React `useState` | React 19 (built-in) | Hold import session state between steps | No persistence needed; state is in-memory until confirm |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| TanStack Query `useMutation` | Already in project | `POST /parse` and `POST /confirm` calls | Both are write operations; parse returns preview data as mutation result |
| `date-fns` `parse` | Already in project | Parse `2026-01-24` from CSV metadata line | Already imported in MatchDetailPage |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Java built-in parsing | OpenCSV or Apache Commons CSV | OpenCSV handles RFC 4180 quoting; SubTime CSV has no quoted fields and has non-CSV sections — adding a library creates impedance mismatch without benefit |
| Two-endpoint parse+confirm | Single endpoint with `dryRun=true` param | Two endpoints are cleaner separation of concerns; dry-run param is a footgun (easy to accidentally commit) |
| React useState for session | URL state / query params | Import session is transient and large (preview payload); not appropriate for URL |

**Installation:** No new dependencies required — all needed libraries are already present.

---

## Architecture Patterns

### Recommended Project Structure

**Backend:**
```
com.futbold.csvimport/
├── CsvImportController.java     # POST /api/import/parse, POST /api/import/confirm
├── CsvImportService.java        # Parsing, name matching, commit logic
├── CsvImportDto.java            # Request/response records
└── CsvParser.java               # Pure CSV parsing logic (static methods or package-private)
```

**Frontend:**
```
frontend/src/
├── api/imports.ts               # importsApi with parse() and confirm() calls
├── features/import/
│   ├── ImportPage.tsx           # Page shell, hosts the upload trigger button
│   ├── ImportDialog.tsx         # Multi-step Dialog (step 1: upload+options, step 2: preview+mapping, step 3: re-import warning)
│   ├── ImportPreviewTable.tsx   # TanStack Table showing CSV rows with mapping controls
│   └── useImportMutations.ts    # useParseCsv, useConfirmImport mutations
└── types/import.ts              # TypeScript types for preview payload
```

### Pattern 1: Two-Endpoint Parse + Confirm

**What:** Upload CSV to a parse endpoint that returns a preview payload (no DB writes). Manager reviews and resolves name mappings. Submit the resolved mapping to a confirm endpoint that commits atomically.

**When to use:** Any import where the user must review/correct data before committing.

**Backend endpoints:**
```java
// POST /api/import/parse  (multipart/form-data with "file" field)
// Returns: ImportDto.ParseResponse (preview payload, no DB writes)
@PostMapping(value = "/parse", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
public ImportDto.ParseResponse parse(@RequestParam("file") MultipartFile file) {
    return csvImportService.parse(file);
}

// POST /api/import/confirm  (application/json)
// Body: ImportDto.ConfirmRequest (resolved mappings + target match info)
// Returns: ImportDto.ConfirmResponse (matchId, stats written)
@PostMapping("/confirm")
public ResponseEntity<ImportDto.ConfirmResponse> confirm(
        @RequestBody ImportDto.ConfirmRequest req) {
    return ResponseEntity.ok(csvImportService.confirm(req));
}
```

**Frontend mutation pattern:**
```typescript
// Source: project pattern from useMatchMutations.ts
export function useParseCsv() {
  return useMutation({
    mutationFn: (file: File) => importsApi.parse(file),
    // No invalidateQueries — parse is stateless
  });
}

export function useConfirmImport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: ConfirmImportRequest) => importsApi.confirm(req),
    onSuccess: (data) => {
      // Invalidate stats and events for the affected match
      queryClient.invalidateQueries({ queryKey: ['stats', data.matchId] });
      queryClient.invalidateQueries({ queryKey: ['events', data.matchId] });
      queryClient.invalidateQueries({ queryKey: MATCHES_KEY });
    },
  });
}
```

### Pattern 2: CSV Parsing — Canonical Block Detection

**What:** SubTime CSV has two stats blocks. The verbose block (lines 3–15) has leading spaces/tabs before player names. The canonical block has an exact header `Name,  Play Time (mins), GK,CB,LM,RM,ST, Bench ` (positions are dynamic). Detect by: trimmed first column == `"Name"` AND trimmed last column == `"Bench"`, AND the first column has NO leading whitespace in the raw line.

**Canonical stats block header from sample:**
```
Name,  Play Time (mins), GK,CB,LM,RM,ST, Bench
```

**Canonical player row from sample:**
```
Adrian, 15,0,5,4,6,0,24
```

**Parse algorithm:**
```
1. Read all lines
2. Find header row: line where first column.trim() == "Name" AND last column.trim() == "Bench" AND line does NOT start with whitespace
3. Extract positions: columns 2..N-2 (skip "Name", "Play Time (mins)", "Bench") → ["GK","CB","LM","RM","ST"]
4. Read player rows until blank line: columns = [name, totalMinutes, pos0mins, pos1mins, ..., benchMins]
5. Find "Subs" section: line == "Subs "
6. Read sub rows: "MM:SS,  Sub: PlayerA IN PlayerB OUT"
7. Find "Events" section: line == "Events "
8. Read event rows: "MM:SS ,  Goal, PlayerName , Assist: PlayerName ," or "MM:SS ,  Opp Goal, , , "
```

**Minute extraction from time string:**
```
"8:42" → 8 (integer division of MM:SS → take minutes part)
```

### Pattern 3: Name Matching Algorithm

**What:** Strip punctuation from CSV name, take first token, match against roster `player.name` first token.

**Example from sample:**
- CSV: `"Jasper. S"` → strip punct → `"Jasper S"` → first token → `"Jasper"`
- Roster: player named `"Jasper Reeve"` → first token `"Jasper"`
- If only one roster player has first name "Jasper" → auto-matched

**Java implementation sketch:**
```java
private String extractFirstName(String rawName) {
    // Remove punctuation, collapse whitespace, take first token
    return rawName.trim()
        .replaceAll("[^a-zA-Z0-9 ]", "")
        .trim()
        .split("\\s+")[0];
}

// Returns map: csvName → List<Player> candidates
Map<String, List<Player>> matchNames(List<String> csvNames, List<Player> roster) {
    Map<String, List<Player>> result = new LinkedHashMap<>();
    Map<String, List<Player>> byFirstName = roster.stream()
        .collect(Collectors.groupingBy(p -> extractFirstName(p.getName())));
    for (String csvName : csvNames) {
        String first = extractFirstName(csvName);
        result.put(csvName, byFirstName.getOrDefault(first, List.of()));
    }
    return result;
}
```

**Match states:**
- 1 candidate → auto-matched (shown for review, correctable)
- 0 candidates → unrecognized (warn, skipped on confirm unless manager maps)
- 2+ candidates → ambiguous (blocks confirm until manager resolves via dropdown)

### Pattern 4: Re-import Detection and Selective Wipe

**What:** On confirm, check if `player_match_stats` rows with `source = 'CSV_IMPORT'` already exist for the target match. If yes: this is a re-import.

**Re-import flow:**
1. Detect: `statRepository.existsByMatchIdAndSource(matchId, "CSV_IMPORT")`
2. Find manually edited stats: stats where `source = 'MANUAL'` → list player names
3. Return conflict info in confirm response OR include conflict data in parse response (decided below)

**Selective wipe on confirm:**
```java
// Wipe CSV-sourced stats (and their position minutes via CASCADE)
statRepository.deleteByMatchIdAndSource(matchId, "CSV_IMPORT");
// Wipe CSV-sourced events only
eventRepository.deleteByMatchIdAndSource(matchId, "CSV_IMPORT");
// Manual stats survive — do not touch them
// Manual events survive — do not touch them
```

**Key constraint:** `match_events` currently has NO `source` column. A V4 Flyway migration must add it. Without this column, we cannot selectively wipe CSV events on re-import.

### Pattern 5: Frontend Multi-Step Dialog State Machine

**What:** The import Dialog tracks which step is active using a `step` state variable. Each step renders different content within the same shadcn Dialog.

**Steps:**
```
step 1: "upload"    → File input + match mode selector (create/attach) + tournament/match selector
step 2: "preview"   → ImportPreviewTable with name mapping dropdowns; resolve ambiguous names
step 3: "warning"   → Re-import warning (only if re-import detected); lists manually edited players
step 4: "confirm"   → (triggers confirm mutation, closes dialog on success)
```

**State shape:**
```typescript
type ImportStep = 'upload' | 'preview' | 'warning' | 'confirming';

interface ImportSession {
  file: File | null;
  parseResult: ParseResponse | null;
  // Manager-resolved mappings: csvName → playerId (null = skip)
  resolvedMappings: Record<string, number | null>;
  matchMode: 'create' | 'attach';
  tournamentId?: number;    // for create mode
  matchId?: number;         // for attach mode
  // Pre-filled from CSV, editable
  opponent?: string;
  matchDate?: string;
  score?: { goalsFor: number; goalsAgainst: number };
}
```

**Dialog reset:** Follow existing pattern — include `open` in `useEffect` deps that resets state.

### Anti-Patterns to Avoid

- **Parsing CSV on the frontend:** CSV parsing logic must live in the backend. Frontend only sends the raw file and receives the structured preview payload.
- **Committing on upload:** The parse endpoint must be read-only. No writes until the manager explicitly confirms.
- **Hardcoding positions:** Positions are parsed from the canonical block header dynamically. Never hardcode `GK,CB,LM,RM,ST`.
- **Using the verbose block:** The first stats block (indented names, lines 3–15) is redundant. Always use the canonical block (no leading whitespace on header).
- **Wiping all events on re-import:** Only wipe events where `source = 'CSV_IMPORT'`. Manual events (cards, corrections) must survive.
- **Blocking on 0-minute players:** Include them in the preview; manager decides whether to map or skip.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Multipart file upload | Custom servlet | Spring `@RequestParam("file") MultipartFile` | Identical to existing photo upload pattern |
| Transaction management | Manual JDBC transactions | Spring `@Transactional` on confirm method | Ensures all-or-nothing commit; rollback on any error |
| Error responses | Custom exception classes | `ResponseStatusException` → `GlobalExceptionHandler` | Established project pattern |
| Preview table | Custom HTML table | TanStack Table v8 | Already used for all list views; consistent UI |
| Dropdown for name mapping | Custom select | shadcn/ui `Select` | Already in project; consistent UI |

**Key insight:** The SubTime CSV format is non-standard (no quoted fields, custom section headers, mixed content types). A standard CSV library (OpenCSV, Commons CSV) would require custom logic to skip non-CSV sections anyway. Java's `BufferedReader` + `String.split(",")` with `trim()` is simpler and more controllable for this specific format.

---

## Common Pitfalls

### Pitfall 1: Verbose Block vs Canonical Block Confusion
**What goes wrong:** Parser ingests the first stats block (verbose, indented names like `"     Adrian  ,15, CB,5..."`) instead of the canonical block (no leading whitespace, positions as columns).
**Why it happens:** Both blocks contain player name + time data. The verbose block comes first in the file.
**How to avoid:** Canonical block detection uses TWO criteria: (1) first column trimmed == `"Name"` AND (2) last column trimmed == `"Bench"` AND (3) the raw line does NOT start with whitespace.
**Warning signs:** Position columns show up as `"CB,5"` (merged) rather than separate column values.

### Pitfall 2: OPP_GOAL Event Type Not in EventType Enum
**What goes wrong:** Import tries to persist a `OPP_GOAL` event but `EventType` enum only has `GOAL, YELLOW_CARD, RED_CARD, SUBSTITUTION`.
**Why it happens:** OPP_GOAL is a CSV-only concept mapped to a different representation in the DB.
**How to avoid:** Do NOT add `OPP_GOAL` to the EventType enum. Instead, map it to a `GOAL` event with `is_own_goal = true` and `player_id = null`. This matches the existing schema and existing UI that already handles own goals.
**Warning signs:** DB constraint violation on event_type column.

### Pitfall 3: match_events Has No source Column
**What goes wrong:** Re-import tries to wipe only CSV-sourced events but there is no `source` column on `match_events`.
**Why it happens:** V1–V3 migrations never added `source` to `match_events` (only `player_match_stats` has it).
**How to avoid:** V4 Flyway migration MUST add `source VARCHAR(15) NOT NULL DEFAULT 'MANUAL' CHECK (source IN ('CSV_IMPORT', 'MANUAL'))` to `match_events`. This is a prerequisite for the confirm endpoint.
**Warning signs:** Cannot selectively delete CSV events; would wipe all events including manual entries.

### Pitfall 4: player_match_stats source CHECK Constraint Mismatch
**What goes wrong:** Import tries to write `source = 'CSV_IMPORT'` but StatsService defaults to `'EVENT_DERIVED'` and existing MANUAL stats need to survive.
**Why it happens:** Three valid source values exist: `CSV_IMPORT`, `MANUAL`, `EVENT_DERIVED`. The import path must write `CSV_IMPORT`, not overwrite `MANUAL` rows, and not trigger recompute for CSV rows.
**How to avoid:** In `ImportService.confirm()`, use `CSV_IMPORT` as the source for all written stat rows. Do not call `recomputeGoalsAssistsFromEvents` for CSV-imported matches (goals/assists come from CSV events, not from the recompute logic). The source CHECK constraint already includes `CSV_IMPORT` (added in V3 migration line 4).
**Warning signs:** Goals/assists get wiped to 0 after import because recompute runs but finds no GOAL events yet (events were just created).

### Pitfall 5: Score Conflict on Attach Mode Not Surfaced
**What goes wrong:** Manager attaches CSV to existing match with a different score; score silently overwrites or is silently ignored.
**Why it happens:** Score conflict handling requires comparing CSV score to existing match score at parse time.
**How to avoid:** Parse endpoint must include `scoreConflict` field in response when attaching to an existing match whose score differs from CSV. Frontend shows the conflict in the preview step with "Keep existing / Update to CSV" choice.
**Warning signs:** Manager reports score discrepancy after import.

### Pitfall 6: Substitution Minute Parsing
**What goes wrong:** Substitution recorded with wrong minute or import fails on time format.
**Why it happens:** CSV time format is `MM:SS` (e.g., `"8:42"`) — integer minutes only, seconds discarded.
**How to avoid:** Parse `"8:42"` → split on `:` → take index 0 as integer → minute = 8. Handle single-digit minutes (no zero-padding in CSV). Do NOT try to parse as LocalTime.
**Warning signs:** NumberFormatException or off-by-one minute errors.

### Pitfall 7: Dialog `open` Dep Missing on Reset
**What goes wrong:** Import Dialog doesn't reset to step 1 when reopened after a previous import.
**Why it happens:** Radix Dialog keeps children mounted when closed; without `open` in useEffect deps the reset never fires on reopen.
**How to avoid:** Project convention — always include `open` in the useEffect dependency array that resets form/state. Same pattern used in all existing Dialogs.

---

## Code Examples

Verified patterns from the existing codebase:

### File Upload — Backend (same as photo upload)
```java
// Source: com.futbold.player.PlayerController
@PostMapping(value = "/parse", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
public ImportDto.ParseResponse parse(@RequestParam("file") MultipartFile file) {
    return csvImportService.parse(file);
}
```

### File Upload — Frontend (same as photo upload)
```typescript
// Source: frontend/src/api/players.ts uploadPhoto pattern
export const importsApi = {
  parse: (file: File): Promise<ParseResponse> => {
    const form = new FormData();
    form.append('file', file);
    return fetch('/api/import/parse', { method: 'POST', body: form })
      .then(r => handleResponse<ParseResponse>(r));
  },

  confirm: (req: ConfirmImportRequest): Promise<ConfirmResponse> =>
    fetch('/api/import/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    }).then(r => handleResponse<ConfirmResponse>(r)),
};
```

### CSV Reader — Backend
```java
// Source: Java built-in; pattern derived from format analysis
try (BufferedReader reader = new BufferedReader(
        new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
    List<String> lines = reader.lines()
        .map(String::strip)
        .collect(Collectors.toList());
    // ... detect sections, parse rows
}
```

### Nav Item Addition
```typescript
// Source: frontend/src/components/layout/AppNav.tsx
const NAV_ITEMS = [
  { to: '/roster', label: 'Roster' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/matches', label: 'Matches' },
  { to: '/stats', label: 'Stats' },
  { to: '/import', label: 'Import' },   // ADD THIS
] as const;
```

### Route Addition
```typescript
// Source: frontend/src/App.tsx
<Route path="/import" element={<ImportPage />} />
```

### Re-import Detection Query (new repository method)
```java
// Source: project pattern from PlayerMatchStatRepository
boolean existsByMatchIdAndSource(Long matchId, String source);
List<PlayerMatchStat> findByMatchIdAndSource(Long matchId, String source);
void deleteByMatchIdAndSource(Long matchId, String source);
```

---

## CSV Format Analysis

**Verified from:** `backend/uploads/Game1769265579865.csv`

### File Structure (top to bottom)
```
Line 1:  Team, riverbendfc-So5                         ← team name, IGNORED
Line 2:  Northern Eagles , Time: 2026-01-24 09:39 , Duration:  39 min, Score: 7:11
         ↑ opponent       ↑ date                        ↑ duration        ↑ score
Lines 3–15: [VERBOSE BLOCK — SKIP]
          "     Adrian  ,15, CB,5,LM,4,RM,6,ST,0,,  "  ← leading spaces, non-columnar
          ...
Line 16: blank
Line 17: "Name,  Play Time (mins), GK,CB,LM,RM,ST, Bench "  ← CANONICAL BLOCK HEADER
Lines 18–29: player rows (no leading spaces)
             "Adrian, 15,0,5,4,6,0,24"
             ...
Line 30: blank
"Starting Lineup " section — IGNORED
"Subs " section:
  "8:42,  Sub: Nico IN Otto OUT"
  "30:29,  Swap: Caspian <-> Adrian"          ← IGNORED (Swap)
"Events " section:
  "8:36 ,  Opp Goal, , , "                   → GOAL, is_own_goal=true, player_id=null
  "11:17 ,  Goal, Archie , , "               → GOAL, player=Archie
  "19:53 ,  Goal, Nico , Assist: Rowan ," → GOAL, player=Nico, assistPlayer=Rowan
  [lineup rows between events — IGNORED]
```

### Metadata Parsing (Line 2)
```
"Northern Eagles , Time: 2026-01-24 09:39 , Duration:  39 min, Score: 7:11"
Split on ", " delimited by known prefixes:
- opponent = "Northern Eagles"  (before " , Time:")
- date = "2026-01-24"           (after "Time: ", before " ")
- score = "7:11"                (after "Score: ") → goalsFor=7, goalsAgainst=11
```

### Canonical Stats Block
- Header: first column = `Name`, last column = `Bench`; positions are middle columns (skip `Play Time (mins)`)
- Column mapping: `[name, totalMinutes, pos0_mins, pos1_mins, ..., bench_mins]`
- All values trimmed; `totalMinutes` and position minutes are integers
- `bench_mins` = `Bench` column → NOT stored (redundant with total − played)

### Subs Section
```
Pattern: "MM:SS,  Sub: {playerIn} IN {playerOut} OUT"
  → minute = MM (integer)
  → eventType = SUBSTITUTION
  → player = {playerIn} (player coming on)
  → playerOut = {playerOut} (player going off)

"MM:SS,  Swap: PlayerA <-> PlayerB"
  → IGNORED entirely
```

### Events Section
```
Pattern 1 (our goal):  "MM:SS ,  Goal, {scorer} , , "
Pattern 2 (assisted):  "MM:SS ,  Goal, {scorer} , Assist: {assister} , "
Pattern 3 (opp goal):  "MM:SS ,  Opp Goal, , , "

Between events: lineup rows like "LM,Archie, GK,Caspian, ..." — IGNORED

Parsing: Split on " ,  " → [time, type, field1, field2, ...]
  - type.trim() == "Goal" → GOAL event
  - type.trim() == "Opp Goal" → GOAL event, is_own_goal=true, player=null
  - Assist field: if field2.startsWith("Assist:") → assistPlayer = field2 after "Assist: "
```

---

## DTO Design

### ParseResponse (backend → frontend)
```java
public record ParseResponse(
    // Metadata from CSV line 2
    String csvOpponent,
    LocalDate csvMatchDate,
    Integer csvGoalsFor,
    Integer csvGoalsAgainst,

    // Name mapping results
    List<PlayerMapping> playerMappings,

    // Re-import detection
    boolean isReimport,
    List<String> manuallyEditedPlayerNames,  // names with source=MANUAL

    // Score conflict (attach mode only — null if no conflict or create mode)
    ScoreConflict scoreConflict
) {}

public record PlayerMapping(
    String csvName,
    int minutesPlayed,
    List<PositionMinute> positionMinutes,

    // Matching result
    String status,            // "MATCHED", "AMBIGUOUS", "UNRECOGNIZED"
    Long matchedPlayerId,     // null if ambiguous or unrecognized
    List<PlayerOption> candidates  // populated for AMBIGUOUS; all roster players for UNRECOGNIZED
) {}

public record ConfirmRequest(
    // Match target
    String mode,            // "create" or "attach"
    Long matchId,           // populated if mode=attach
    Long tournamentId,      // populated if mode=create
    LocalDate matchDate,    // populated if mode=create (editable)
    String opponent,        // populated if mode=create (editable)
    boolean updateScore,
    Integer goalsFor,
    Integer goalsAgainst,

    // Resolved mappings: csvName → playerId (null = skip)
    Map<String, Long> resolvedMappings,

    // Re-import confirmation
    boolean confirmOverwrite
) {}
```

---

## Schema Changes Required

### V4 Flyway Migration
```sql
-- Add source tracking to match_events for selective re-import wipe
ALTER TABLE match_events
    ADD COLUMN source VARCHAR(15) NOT NULL DEFAULT 'MANUAL';

ALTER TABLE match_events
    ADD CONSTRAINT match_events_source_check
    CHECK (source IN ('CSV_IMPORT', 'MANUAL'));

-- Index for efficient re-import detection
CREATE INDEX idx_match_events_source ON match_events(match_id, source);
```

**Why this is needed:** The confirmed decisions require that on re-import, only CSV-sourced events are wiped. Without a `source` column, either all events are wiped (destroying manual entries like cards) or none are wiped (duplicate events on re-import). This migration is a hard prerequisite before `ImportService.confirm()` can be written.

**The `source` column on `player_match_stats` already exists** (V1 schema, updated CHECK in V3 to add `EVENT_DERIVED`). No change needed there.

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| OPP_GOAL as distinct event type | GOAL + is_own_goal=true | Phase 2 (02-01 decision) | OPP_GOAL from CSV maps to existing own-goal pattern — no new event type needed |
| player_match_stats.source only `CSV_IMPORT` / `MANUAL` | Added `EVENT_DERIVED` | Phase 3 (V3 migration) | ImportService must write `CSV_IMPORT`; must not accidentally write `EVENT_DERIVED` |

---

## Open Questions

1. **Parse endpoint returns re-import info or separate endpoint?**
   - What we know: The parse endpoint should detect re-import since it has access to matchId (attach mode only).
   - What's unclear: In "create new match" mode, there is no existing matchId at parse time, so re-import is impossible. Detection only applies to attach mode.
   - Recommendation: Parse endpoint always returns `isReimport: false` for create mode. For attach mode, check for existing `CSV_IMPORT` stats and return conflict info in the ParseResponse. No separate endpoint needed.

2. **How to handle the attach mode matchId in the parse request?**
   - What we know: Parse is a multipart upload; JSON body is not natural for multipart.
   - What's unclear: Do we pass matchId as a query param or multipart field?
   - Recommendation: Use query params: `POST /api/import/parse?mode=attach&matchId=123` or `POST /api/import/parse?mode=create`. Spring MVC handles `@RequestParam` alongside `MultipartFile` cleanly.

3. **Squad management on create mode**
   - What we know: Import creates a new match (if create mode) and writes stats for imported players.
   - What's unclear: Should import auto-populate the match squad with imported players? The squad is used for stat row management.
   - Recommendation: Yes — import should upsert `match_squads` for all mapped players. This ensures PlayerStatsTable on the match detail page works correctly post-import. Use role `STARTER` for all; manager can adjust.

4. **Match status after import (create mode)**
   - What we know: Score comes from CSV and is committed. Match status must be COMPLETED for stats to be accessible.
   - What's unclear: Should import auto-set status to COMPLETED?
   - Recommendation: Yes — if score is committed, auto-set status to COMPLETED. This matches the existing flow where a match with a score is logically completed.

---

## Sources

### Primary (HIGH confidence)
- Codebase analysis — `backend/uploads/Game1769265579865.csv` — format verified line-by-line
- Codebase analysis — `com.futbold.player.PlayerController` — multipart upload pattern confirmed
- Codebase analysis — `frontend/src/api/players.ts` — FormData upload pattern confirmed
- Codebase analysis — `com.futbold.stats.StatsService` — source field handling confirmed
- Codebase analysis — `backend/src/main/resources/db/migration/` — V1-V3 confirmed, source column locations
- Codebase analysis — `com.futbold.match.EventType` — OPP_GOAL not in enum confirmed
- Codebase analysis — `frontend/src/App.tsx`, `AppNav.tsx` — nav + routing pattern confirmed

### Secondary (MEDIUM confidence)
- Project conventions from CLAUDE.md — TanStack Table, shadcn/ui, Dialog patterns, form conventions
- Project STATE.md decisions — EventType model, source field decisions from Phase 2-3

### Tertiary (LOW confidence)
- None — all findings are based on direct codebase analysis.

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries already in project; no new dependencies
- Architecture: HIGH — patterns directly derived from existing codebase; CSV format fully analyzed
- Pitfalls: HIGH — identified from direct schema/code analysis (missing source column on events, OPP_GOAL enum gap)

**Research date:** 2026-03-07
**Valid until:** 2026-04-07 (stable stack — no fast-moving dependencies)
