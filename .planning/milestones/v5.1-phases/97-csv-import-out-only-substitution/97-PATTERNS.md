# Phase 97: CSV Import — OUT-only Substitution - Pattern Map

**Mapped:** 2026-09-17
**Files analyzed:** 7 (3 modified source + 1 fixture + 3 test files)
**Analogs found:** 7 / 7 — every file in scope is itself an existing file being edited in place
(this phase adds no brand-new file), so each file is its own primary analog. Excerpts below are
drawn from the surrounding code in the same file plus one true cross-file analog (the Assist
select's placeholder pattern).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/src/main/java/com/futbold/csvimport/CsvParser.java` | utility (pure parser, no Spring context) | transform (CSV lines → in-memory records) | itself — `:214-220` the adjacent `Swap:` skip branch; `:220-241` the Subs-line block being edited | exact (same file, same method, edit-in-place) |
| `frontend/src/features/match/MatchEventTimeline.tsx` | component (read-only render) | request-response (TanStack Query → JSX) | itself — `GoalLine`/`EventPrimary`/`EventIcon`/`srLabel` are the sibling branches `SubstitutionLine`'s new branch must match in shape | exact |
| `frontend/src/features/match/MatchEventTable.tsx` | component (controlled form / edit grid) | CRUD (local row state → `useBulkReplaceEvents` mutation) | itself — the Assist select's `placeholder="None"` at `:311` is the literal pattern D-97-06 copies onto the `On:` select at `:197-203` | exact |
| `backend/src/test/resources/csvimport/test-game-9v9.csv` | test fixture (file-I/O) | batch (static data consumed by a parser test) | itself — the two `53:49,  Swap: Caleb <-> ...` lines at `:84-85` are the exact insertion slot | exact |
| `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` | test | transform (unit, inline-synthetic CSV → assertion) | itself — `missingInSeparatorThrowsIllegalArgument` (`:236-253`) is repointed; `nonNumericScoreDigitThrowsIllegalArgument`/`garbledScoreMissingColonThrowsIllegalArgument` are the sibling error-path style for the new "still throws" test | exact |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | test | CRUD / transform (service-level, fixture-backed) | itself — `parse_9v9Fixture_pinsPd01NoSpaceSpellingPreservedAsRawSubstitutionName` (`:210-223`) is the fixture-assertion style for the new sub-count/OUT-only assertion | exact |
| `frontend/src/features/match/MatchEventTimeline.test.tsx` | test (jsdom/RTL component test) | request-response (rendered DOM → assertion) | itself — `renders a substitution as exactly ONE entry...` (`:235-252`) is the direct sibling case for the new OUT-only case | exact |

## Pattern Assignments

### `backend/src/main/java/com/futbold/csvimport/CsvParser.java` (utility, transform)

**Analog:** itself, `:200-245` (the Subs block containing the throw this phase changes)

**Imports pattern** (lines 1-8) — no new imports needed, this file has no Spring/DI dependencies at all:
```java
package com.futbold.csvimport;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
```

**Record shape that must NOT change** (line 38) — `playerIn` simply becomes semantically nullable,
no field added/removed:
```java
public record SubEvent(int minute, String playerIn, String playerOut) {}
```

**Core pattern — the exact block to edit** (lines 219-242):
```java
                // Parse: "MM:SS,  Sub: PlayerIn IN PlayerOut OUT"
                if (line.contains("Sub:")) {
                    String[] parts = line.split(",", 2);
                    if (parts.length < 2) {
                        throw new IllegalArgumentException(
                                "Substitution line missing ',' separator: '" + line.trim() + "'");
                    }
                    String timePart = parts[0].trim();
                    int minute = parseIntOrThrow(timePart.split(":")[0],
                            "Substitution minute is not a number: '" + timePart + "'");
                    String subPart = parts[1].trim();
                    // Remove "Sub: " prefix
                    String names = subPart.substring(subPart.indexOf("Sub:") + 4).trim();
                    // Split on " IN "
                    String[] inOut = names.split(" IN ");
                    if (inOut.length < 2) {
                        throw new IllegalArgumentException(
                                "Substitution at " + timePart + " missing ' IN ': '" + names + "'");
                    }
                    String playerIn = inOut[0].trim();
                    // Remove " OUT" suffix from playerOut
                    String playerOut = inOut[1].trim().replaceAll("\\s+OUT$", "").trim();
                    subEvents.add(new SubEvent(minute, playerIn, playerOut));
                }
```

Per D-97-07, the `inOut.length < 2` branch becomes the fork point: when there is no ` IN `
separator, check whether `names` ends with the `OUT` suffix (regex `\\s+OUT$`, the same one already
used to strip it from `playerOut`) before throwing. If it does, emit
`new SubEvent(minute, null, names.replaceAll("\\s+OUT$", "").trim())`; if it does not, keep the
existing `throw new IllegalArgumentException("Substitution at " + timePart + " missing ' IN ': '" +
names + "'")` byte-for-byte — `missingInSeparatorThrowsIllegalArgument` (D-97-10) still asserts on
`"missing ' in '"` (lowercased) for a line matching neither shape.

**The sibling skip-branch that must keep working unmodified** (lines 214-218), immediately above —
confirms an inserted `Sub:` line between two `Swap:` lines at the same timestamp does not disturb
this loop's control flow:
```java
                // Skip Swap lines
                if (line.contains(" Swap:")) {
                    j++;
                    continue;
                }
```

**Error handling pattern:** every malformed-input branch in this file throws a bare
`IllegalArgumentException` with a lowercase-checkable, field-naming message — never a checked
exception, never a custom exception type. This is caught upstream and surfaced as a 400, per
CLAUDE.md's canonical CRUD pattern (`ResponseStatusException` at the service layer catches parser
failures — verify via `CsvImportService`, not modified by this phase).

---

### `frontend/src/features/match/MatchEventTimeline.tsx` (component, request-response)

**Analog:** itself — sibling render branches in the same file

**Imports pattern** (lines 1-6) — `ArrowDown` is added to the existing lucide import, alphabetical
position within the destructure is Claude's Discretion per CONTEXT.md:
```typescript
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RectangleVertical, ArrowLeftRight } from 'lucide-react';
import { matchesApi } from '@/api/matches';
import { queryKeys } from '@/lib/queryKeys';
import type { MatchEvent } from '@/types/match';
```

**EVENT_TINT — reused verbatim, no new entry** (lines 19-23):
```typescript
const EVENT_TINT: Record<Exclude<EventTypeKey, 'GOAL'>, string> = {
  YELLOW_CARD: '#f59e0b',
  RED_CARD: '#dc2626',
  SUBSTITUTION: '#0f172a',
};
```

**EventIcon — the glyph-selection branch to extend** (lines 56-67). D-97-02 needs the
`SUBSTITUTION` case to further branch on whether the event is OUT-only (no incoming player) to
choose `ArrowDown` vs `ArrowLeftRight`, but the tint lookup (`EVENT_TINT[eventType]`) stays
type-keyed and unchanged:
```typescript
function EventIcon({ eventType }: { eventType: EventTypeKey }) {
  if (eventType === 'GOAL') return <GoalIcon />;
  const LucideIcon = eventType === 'SUBSTITUTION' ? ArrowLeftRight : RectangleVertical;
  return (
    <LucideIcon
      size={18}
      color={EVENT_TINT[eventType]}
      className="flex-shrink-0 mt-0.5"
      aria-hidden="true"
    />
  );
}
```
Note `EventIcon` currently receives only `eventType`, not the full `event` — D-97-02 needs to know
whether the incoming player is absent, so this call site's signature likely needs an added prop
(e.g. `outOnly?: boolean`) threaded from `EventRow`, which already has the full `event` in scope
(see `EventRow` excerpt below). This is exactly the kind of "small named prop vs. inline
conditional" call CONTEXT.md leaves to Claude's Discretion.

**srLabel — the sr-only label branch to extend** (lines 110-118). D-97-03 needs the SUBSTITUTION
branch to check for a missing incoming player before falling through to `'Substitution'`:
```typescript
function srLabel(event: MatchEvent, opponent: boolean): string | null {
  if (event.eventType === 'GOAL') {
    if (event.isOwnGoal || opponent) return null;
    return 'Goal';
  }
  if (event.eventType === 'YELLOW_CARD') return 'Yellow card';
  if (event.eventType === 'RED_CARD') return 'Red card';
  return 'Substitution';
}
```

**SubstitutionLine — the exact function this phase's primary edit touches** (lines 150-173):
```typescript
function SubstitutionLine({ event }: { event: MatchEvent }) {
  const onName = event.playerName ?? event.guestPlayerName ?? null;
  const onIsGuest = !event.playerName && !!event.guestPlayerName;
  const offName = event.playerOutName ?? event.playerOutGuestName ?? null;
  const offIsGuest = !event.playerOutName && !!event.playerOutGuestName;

  return (
    <div className="text-sm font-semibold">
      <NameNode name={onName} isGuest={onIsGuest} />
      {offName && (
        <>
          {' '}
          {'←'}{' '}
          <NameNode name={offName} isGuest={offIsGuest} />
        </>
      )}
    </div>
  );
}
```
Per D-97-01/UI-SPEC's Visual Contract table: when `onName` is null, render `<NameNode name={offName}
isGuest={offIsGuest} />` alone — no `←`, no leading space, styled identically (same
`text-sm font-semibold` wrapper `div`, reusing `NameNode` unchanged — do not add a new name-rendering
path, per the UI-SPEC's "Guest convention: unchanged — reuse `NameNode` as-is").

**NameNode — reused unchanged** (lines 120-127):
```typescript
function NameNode({ name, isGuest }: { name: string | null; isGuest: boolean }) {
  if (!name) return null;
  if (isGuest) {
    return <span className="text-muted-foreground italic">{name} (guest)</span>;
  }
  return <>{name}</>;
}
```

**EventRow — the shell that must stay untouched for this row (D-97-04: full prominence)**
(lines 194-225). The `offset` boolean is computed only from GOAL/own-goal/opponent-goal — an
OUT-only substitution must never set it:
```typescript
function EventRow({ event }: { event: MatchEvent }) {
  const opponent = isOpponentGoal(event);
  const typeLabel = srLabel(event, opponent);
  // D-11: own goals AND opponent goals both render offset + dimmed, permanently playerless
  // (server-side invariant, MatchService.java:205-207) — never a styling-only choice.
  const offset = event.eventType === 'GOAL' && (event.isOwnGoal || opponent);
  const minuteLabel = event.minute != null ? `${event.minute}'` : '–\'';

  return (
    <li
      className="flex items-start gap-3 px-4 py-3 border-b last:border-b-0"
      style={offset ? { opacity: 0.55 } : undefined}
    >
      ...
      <div
        className="flex items-start gap-2 flex-1 min-w-0"
        style={offset ? { marginLeft: 24 } : undefined}
      >
        <EventIcon eventType={event.eventType} />
        <div className="flex-1 min-w-0">
          {typeLabel && <span className="sr-only">{typeLabel}</span>}
          <EventPrimary event={event} opponent={opponent} />
        </div>
      </div>
    </li>
  );
}
```
Confirms `offset` is a closed boolean expression gated on `event.eventType === 'GOAL'` — no code path
here can accidentally apply the dimmed treatment to a SUBSTITUTION, so D-97-04 requires no
defensive change here, only verification (which this excerpt provides for the executor).

---

### `frontend/src/features/match/MatchEventTable.tsx` (component, CRUD)

**Analog for D-97-06 (placeholder="None"):** the Assist select in the same file, lines 300-316
(`EventConditionalField`'s GOAL branch) — this is the exact pattern to copy onto the `On:` select:
```typescript
        {!row.isOwnGoal && !row.isOpponentGoal && (
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">Assist:</span>
            {row.assistGuestName ? (
              <GuestLabel name={row.assistGuestName} />
            ) : (
              <PlayerSelect
                value={row.assistPlayerId ?? null}
                onChange={v => onChange({ assistPlayerId: v })}
                squadPlayers={squadPlayers}
                allPlayers={allPlayers}
                placeholder="None"
                fullWidth={fullWidth}
              />
            )}
          </div>
        )}
```

**The `On:` field to modify** (`EventPlayerField`, lines 190-206) — add `placeholder="None"` to this
`PlayerSelect` call, mirroring the Assist select above exactly:
```typescript
  if (row.eventType === 'SUBSTITUTION') {
    return (
      <div className="flex items-center gap-1">
        <span className="text-xs text-muted-foreground">On:</span>
        {row.guestPlayerName ? (
          <GuestLabel name={row.guestPlayerName} />
        ) : (
          <PlayerSelect
            value={row.playerId}
            onChange={v => onChange({ playerId: v })}
            squadPlayers={squadPlayers}
            allPlayers={allPlayers}
            fullWidth={fullWidth}
          />
        )}
      </div>
    );
  }
```

**PlayerSelect's `placeholder` prop plumbing** (already supports this — no prop-type change needed),
lines 63-104:
```typescript
function PlayerSelect({
  value,
  onChange,
  squadPlayers,
  allPlayers,
  placeholder,
  ...
}: {
  ...
  placeholder?: string;
  ...
}) {
  ...
  return (
    <Select value={selectValue} onValueChange={handleValueChange} disabled={disabled}>
      <SelectTrigger className={fullWidth ? 'w-full text-xs' : 'w-40 text-xs'}>
        <SelectValue placeholder={placeholder ?? 'Select player'} />
      </SelectTrigger>
      ...
```

**D-97-05 — the validate() branch to delete**, lines 429-444 (the whole function; the branch in
question is lines 432-439):
```typescript
  const validate = (): boolean => {
    const errors: Record<number, string> = {};
    rows.forEach((row, i) => {
      if (row.eventType === 'SUBSTITUTION') {
        const hasPlayerOn = !!row.playerId || !!row.guestPlayerName;
        const hasPlayerOff = !!row.playerOutId || !!row.playerOutGuestName;
        if (!hasPlayerOn) {
          errors[i] = 'Player on is required for substitution.';
        } else if (!hasPlayerOff) {
          errors[i] = 'Player off is required for substitution.';
        }
      }
    });
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };
```
Delete the `hasPlayerOn` declaration and its `if (!hasPlayerOn) { ... }` branch entirely; keep the
`hasPlayerOff` check as the sole SUBSTITUTION validation rule (`errors[i] = 'Player off is required
for substitution.'` fires unconditionally when `!hasPlayerOff`), matching `MatchService.java:216-221`
exactly.

**The seeding effect that makes D-97-05 gated, not cosmetic** (lines 382-402) — confirms rows are
populated straight from `existingEvents` with no filtering, so an imported OUT-only row reaches
`validate()` exactly like any hand-entered row:
```typescript
  useEffect(() => {
    if (existingEvents) {
      setRows(
        existingEvents.map(e => ({
          id: e.id,
          eventType: e.eventType,
          playerId: e.playerId,
          minute: e.minute,
          assistPlayerId: e.assistPlayerId,
          playerOutId: e.playerOutId,
          isOwnGoal: e.isOwnGoal ?? false,
          isOpponentGoal: isOpponentGoal(e),
          guestPlayerName: e.guestPlayerName,
          assistGuestName: e.assistGuestName,
          playerOutGuestName: e.playerOutGuestName,
        }))
      );
    }
  }, [existingEvents]);
```

---

### `backend/src/test/resources/csvimport/test-game-9v9.csv` (test fixture, batch)

**Analog:** the two `53:49` `Swap:` lines already in the fixture, lines 84-85:
```
53:49,  Swap: Caleb <-> Bruno
53:49,  Swap: Caleb <-> Dario
```

**Action:** insert `53:49,  Sub: Bruno OUT` **between** these two lines (i.e. as the new line 85,
pushing the current line 85 to 86), per D-97-09's verified derivation from the real
`local/Home-Opponent-01-09132026.csv:85` capture (Caspian→Caleb, Archie→Bruno, Elias→Dario
anonymization mapping already established by Phase 96). Two-space gap after the comma, matching
every other Subs line in this file (compare line 58: `7:55,  Sub: Dario IN Alvaro OUT`).

**Do not touch** `backend/src/test/resources/csvimport/test-game.csv` (the 7v7 fixture) — it is
pinned to exactly 13 subs by `CsvParserTest.java:109`.

---

### `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` (test, transform)

**Analog — the test being repointed**, lines 236-253:
```java
    @Test
    void missingInSeparatorThrowsIllegalArgument() {
        // A hand-edited Subs line lacking the " IN " separator — today this throws a raw
        // ArrayIndexOutOfBoundsException (not an IllegalArgumentException), so this test is
        // genuinely RED pre-fix on the type assertion itself.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "",
                "Subs",
                "8:42,  Sub: Bob OUT");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        String message = ex.getMessage().toLowerCase();
        assertTrue(message.contains("missing ' in '"),
                "message should mention the missing ' IN ' separator, was: " + ex.getMessage());
    }
```
Per D-97-10: this exact `"8:42,  Sub: Bob OUT"` literal now parses successfully under D-97-07, so
this test must be repointed to a literal that is malformed under BOTH the old and new rule (no
` IN `, no trailing ` OUT`, e.g. `"8:42,  Sub: Bob"` — exact literal is Claude's Discretion) and keep
asserting `IllegalArgumentException` + the `"missing ' in '"` message.

**New test to add alongside it** — same file structure, asserting the OUT-only line now parses with
a null `playerIn`. Follow this test's own header/blank-line/Subs-section boilerplate shape (lines
241-247 above), but assert success instead of a throw:
```java
    @Test
    void outOnlySubstitutionParsesWithNullPlayerIn() {
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "",
                "Subs",
                "8:42,  Sub: Bob OUT");
        CsvParser.CsvParseResult result = CsvParser.parse(lines);
        CsvParser.SubEvent sub = result.subEvents().get(0);
        assertEquals(8, sub.minute());
        assertNull(sub.playerIn());
        assertEquals("Bob", sub.playerOut());
    }
```
(Illustrative — exact method name and assertions are Claude's Discretion per CONTEXT.md; this is the
established shape to follow, not a literal block to paste unmodified given it reuses the same input
now expected to succeed rather than throw.)

**Sibling error-path test style to match** (message-assertion convention), lines 220-234
(`garbledScoreMissingColonThrowsIllegalArgument`, `nonNumericScoreDigitThrowsIllegalArgument`) —
confirms the established convention is `assertThrows(IllegalArgumentException.class, ...)` +
`ex.getMessage().toLowerCase().contains(...)`, never a custom exception subtype.

**Existing count assertion that must NOT be touched** (this is the 7v7 fixture, untouched by this
phase), lines 98-111:
```java
    @Test
    void parseSubs() {
        ...
        assertEquals(13, result.subEvents().size(),
                "Swap lines must be excluded from subEvents");
    }
```

---

### `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` (test, CRUD/transform)

**Analog — the fixture-backed assertion style to follow**, lines 210-223
(`parse_9v9Fixture_pinsPd01NoSpaceSpellingPreservedAsRawSubstitutionName`):
```java
    @Test
    void parse_9v9Fixture_pinsPd01NoSpaceSpellingPreservedAsRawSubstitutionName() throws IOException {
        // PD-01: the real 9v9 export spells one player without a space after the initial's
        // period on exactly one `Subs` line ("Fabian.S" in the anonymized fixture), while every
        // other occurrence of that player carries the space ("Fabian. S"). The fixture preserves
        // this deliberately rather than normalizing it (see 96-02-PLAN.md PD-01), and the parser
        // records substitution names as raw strings without resolving them against the roster, so
        // the inconsistency survives unresolved into the parse response exactly as authored.
        CsvImportDto.ParseResponse response = parseFixture9v9Csv();

        assertThat(response.subEvents())
                .extracting(CsvImportDto.ParsedSubEvent::playerOutCsvName)
                .contains("Fabian.S");
    }
```
A new sibling test (D-97-09's fixture half) follows this exact shape: call `parseFixture9v9Csv()`,
then assert on `response.subEvents()` — e.g. `.extracting(CsvImportDto.ParsedSubEvent::playerInCsvName)
.contains((String) null)` paired with a `.filteredOn(...)` or a direct stream-filter on
`playerOutCsvName.equals("Bruno") && minute == 53` to confirm the specific OUT-only entry's
`playerInCsvName` is null. Exact assertion shape is Claude's Discretion; the shared helper
`parseFixture9v9Csv()` (lines 141-156, reused unmodified) and `ParsedSubEvent` accessor pattern are
not.

**The fixture-loading helper — reused unchanged, do not duplicate**, lines 141-156:
```java
    private CsvImportDto.ParseResponse parseFixture9v9Csv() throws IOException {
        CsvImportService service = new CsvImportService(
                playerRepository, statRepository, matchRepository, tournamentRepository,
                matchSquadRepository, posMinRepository, matchEventRepository, importLogRepository);

        when(playerRepository.findByActiveTrueOrderByJerseyNumberAsc()).thenReturn(List.of());

        byte[] bytes;
        try (InputStream in = getClass().getClassLoader().getResourceAsStream("csvimport/test-game-9v9.csv")) {
            bytes = in.readAllBytes();
        }
        MockMultipartFile file = new MockMultipartFile(
                "file", "test-game-9v9.csv", "text/csv", bytes);

        return service.parse(file, "create", null);
    }
```

**Confirmed safe by CONTEXT.md** — no existing assertion in this file counts `subEvents()`, so the
added fixture line cannot break an existing count-based test (unlike `test-game.csv`'s 13-sub pin in
`CsvParserTest`).

---

### `frontend/src/features/match/MatchEventTimeline.test.tsx` (test, request-response)

**Analog — the direct sibling substitution-rendering test**, lines 235-252:
```typescript
    it('renders a substitution as exactly ONE entry containing both player-on and player-off names (D-09)', async () => {
      renderTimeline([
        makeEvent({
          id: 1,
          minute: 41,
          eventType: 'SUBSTITUTION',
          playerName: 'Christopher Diaz-Fernandez',
          playerOutName: 'Sebastian Ortiz-Vance',
        }),
      ]);

      await screen.findByText(/Christopher Diaz-Fernandez/);
      const items = screen.getAllByRole('listitem');

      expect(items).toHaveLength(1);
      expect(items[0].textContent).toContain('Christopher Diaz-Fernandez');
      expect(items[0].textContent).toContain('Sebastian Ortiz-Vance');
    });
```

**`makeEvent` factory — reuse unchanged** (lines 24-41), already defaults `playerName`/
`guestPlayerName` to `null`, so an OUT-only event fixture needs only `eventType: 'SUBSTITUTION'` and
`playerOutName` set, leaving `playerName`/`guestPlayerName` at their `null` defaults:
```typescript
function makeEvent(overrides: Partial<MatchEvent> & { id: number }): MatchEvent {
  return {
    matchId: 1,
    eventType: 'GOAL',
    playerId: null,
    playerName: null,
    guestPlayerName: null,
    minute: null,
    assistPlayerId: null,
    assistPlayerName: null,
    assistGuestName: null,
    playerOutId: null,
    playerOutName: null,
    playerOutGuestName: null,
    isOwnGoal: false,
    ...overrides,
  };
}
```

**New test to add (D-97-11)** — follows the sibling's exact `renderTimeline` + `findByText` +
`getAllByRole('listitem')` shape, asserting the name-alone primary line, no `←`, and the
`'Player off'` sr-label:
```typescript
    it('renders an OUT-only substitution as the outgoing name alone with no arrow, sr-label "Player off" (D-97-01..03)', async () => {
      renderTimeline([
        makeEvent({
          id: 1,
          minute: 53,
          eventType: 'SUBSTITUTION',
          playerOutName: 'Archie Fabrikant',
        }),
      ]);

      const item = await screen.findByText(/Archie Fabrikant/);
      const row = item.closest('li');
      expect(row?.textContent).not.toContain('←');
      expect(screen.getByText('Player off')).toBeInTheDocument();
    });
```
(Illustrative shape per D-97-11; exact assertion style/selector is Claude's Discretion, but must
follow this file's established `renderTimeline`/`makeEvent`/`screen.findByText` conventions rather
than introducing a new render helper.)

**The overflow/long-guest sibling test** (lines 254-269) is the pattern to follow if an OUT-only
long-guest-name case is also added (UC-4's real-browser caveat applies — do not assert wrapping in
jsdom, only structure/class absence):
```typescript
    it('wraps rather than truncates a long guest name in a substitution (D-09 worst case)', async () => {
      const longGuestName = 'Maximilian Constantinescu-Alexandrescu';
      renderTimeline([
        makeEvent({
          id: 1,
          minute: 41,
          eventType: 'SUBSTITUTION',
          playerName: 'Jae Kim',
          playerOutGuestName: longGuestName,
        }),
      ]);

      const guestNode = await screen.findByText(new RegExp(longGuestName));
      expect(guestNode.className).not.toMatch(/truncate/);
      expect(guestNode.className).not.toMatch(/whitespace-nowrap/);
    });
```

## Shared Patterns

### Error handling — parser throws `IllegalArgumentException`, never a custom type
**Source:** `backend/src/main/java/com/futbold/csvimport/CsvParser.java` (every malformed-input
branch, e.g. `:222-225`, `:234-237`)
**Apply to:** `CsvParser.java`'s new OUT-only fork; the two `CsvParserTest.java` cases (repointed
throw test + new success test)
```java
throw new IllegalArgumentException(
        "Substitution at " + timePart + " missing ' IN ': '" + names + "'");
```
Caught upstream by `CsvImportService`/the controller layer per CLAUDE.md's canonical CRUD pattern
(`ResponseStatusException` → `GlobalExceptionHandler` → JSON 400) — not modified by this phase, only
relied upon.

### Nullable player-pair rendering — one `NameNode`, conditional joiner
**Source:** `frontend/src/features/match/MatchEventTimeline.tsx`, `SubstitutionLine` (`:155-173`) and
`GoalLine`'s assist sub-line (`:141-145`)
**Apply to:** the OUT-only branch inside `SubstitutionLine`
```typescript
{assistName && (
  <div className="text-xs text-muted-foreground mt-0.5">
    assist: <NameNode name={assistName} isGuest={assistIsGuest} />
  </div>
)}
```
Both existing branches already establish "render `NameNode` for whichever side is present; the
joiner glyph/prefix appears only when both sides are present" — the OUT-only branch is a third
instance of this same rule, not a new one.

### Placeholder-as-valid-empty-choice
**Source:** `frontend/src/features/match/MatchEventTable.tsx:311` (Assist select)
**Apply to:** the `On:` select (D-97-06)
```typescript
<PlayerSelect
  ...
  placeholder="None"
  fullWidth={fullWidth}
/>
```
This is the file's one established convention for "an empty selection is a deliberate, valid choice,
not a forgotten field" — reused verbatim, no new placeholder string invented.

### Test fixture insertion without disturbing pinned counts
**Source:** `backend/src/test/resources/csvimport/test-game-9v9.csv` vs.
`backend/src/test/resources/csvimport/test-game.csv`
**Apply to:** D-97-09
The 9v9 fixture has no `subEvents().size()` pin (verified: no such assertion exists in
`CsvImportServiceTest.java`), so it is the safe insertion target. The 7v7 fixture
(`test-game.csv`) is pinned at `CsvParserTest.java:109` (`assertEquals(13, ...)`) and must never be
touched by this phase. This is a durable rule for any future phase adding a fixture line: check
which fixture, if either, carries a count assertion before choosing where to add a line.

## No Analog Found

None. Every file in scope is an edit to an existing, already-analogous file — this phase adds no
new file requiring a cross-codebase analog search.

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/csvimport/`,
`backend/src/test/java/com/futbold/csvimport/`, `backend/src/test/resources/csvimport/`,
`frontend/src/features/match/` — the exact files named in `97-CONTEXT.md`'s Canonical References;
no broader Glob/Grep sweep was needed since CONTEXT.md already pinned the file set and line numbers.
**Files scanned:** 7 in-scope files, read in full or by targeted offset/limit ranges per Step 4's
non-overlapping-reads rule.
**Pattern extraction date:** 2026-09-17
