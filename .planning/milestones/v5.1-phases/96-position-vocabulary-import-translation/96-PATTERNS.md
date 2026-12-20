# Phase 96: Position Vocabulary & Import Translation - Pattern Map

**Mapped:** 2026-09-16
**Files analyzed:** 15 (11 modified, 2 new, 2 reference-only untouched)
**Analogs found:** 15 / 15

**Primary analog for this whole phase:** commit `8f6a3a7` (`feat(90-05): D-14 retire wing-back
codes, add LW/RW winger positions`) — the exact prior vocabulary-addition, touching the same six
files this phase's vocabulary half touches, in the same order, for the same reason (POS-07 is
explicitly scoped as "the same shape"). Reproduced in full below rather than summarized, since the
plan should copy its diff shape almost verbatim.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|-----------------|---------------|
| `backend/src/main/java/com/futbold/player/Position.java` | model (enum) | transform (vocabulary) | same file, pre-image at commit `8f6a3a7^` | exact (prior edit to this exact file) |
| `backend/src/test/java/com/futbold/player/PositionTest.java` | test | transform | same file, pre-image at `8f6a3a7^` | exact |
| `frontend/src/types/player.ts` | model (type) | transform | same file, pre-image at `8f6a3a7^` | exact |
| `frontend/src/types/position.test.ts` | test | transform | same file, pre-image at `8f6a3a7^` | exact |
| `frontend/src/features/roster/PositionBadge.tsx` | component (derived map) | transform | same file, pre-image at `8f6a3a7^` | exact |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | component (derived maps: `PITCH`, `COLUMN_RANK`) | transform | same file, pre-image at `8f6a3a7^` (for `PITCH`); `COLUMN_RANK` has no direct V14 precedent (added later, D-13) — use the file's own existing shape | exact (`PITCH`), role-match (`COLUMN_RANK`) |
| `frontend/src/features/stats/PositionBreakdownTable.test.tsx` | test | transform | same file, stale-comment site only | exact |
| `frontend/src/features/roster/PlayerForm.tsx` | component (order-sensitive consumer) | request-response (form render) | no change needed — reads `POSITIONS` directly | n/a — verify-only |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | component (order-sensitive consumer) | transform (sort) | no change needed — reads `POSITIONS` directly | n/a — verify-only |
| `frontend/src/features/match/PlayerStatsTable.tsx` | component (order-sensitive consumer) | request-response | no change needed — reads `POSITIONS` directly | n/a — verify-only |
| `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` | service | transform (CSV row → DTO) | same file, `matchNames()` method (translation site is a new 2-line addition inside an existing loop) | exact (same method, new logic) |
| `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` | test | file-I/O | same file (fixture-keyed tests move with refreshed `test-game.csv`) | exact |
| `backend/src/test/resources/csvimport/test-game.csv` | fixture | file-I/O | same file, refreshed in place from `local/<export-file>` | exact |
| `backend/src/test/resources/csvimport/<new-9v9-fixture>.csv` (new) | fixture | file-I/O | `test-game.csv`'s existing shape, derived from `local/Home-Opponent-01-09132026_2.csv` | role-match (new file, same shape as the existing fixture) |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` (new, likely name) | test (service, unit) | transform | `backend/src/test/java/com/futbold/storage/LocalStorageServiceTest.java` (plain-constructor unit test, no Spring context) | role-match — no CsvImportService test exists yet; closest shape is the storage service's non-Mockito constructor-injection unit test |

## Pattern Assignments

### `backend/src/main/java/com/futbold/player/Position.java` (model, transform)

**Analog:** same file, commit `8f6a3a7` diff (the LWB/RWB → LW/RW precedent)

**Current content (16-code target replaces this 14-code enum):**
```java
package com.futbold.player;

public enum Position {
    GK, CB, LCB, RCB, LB, RB, LW, RW, CDM, CM, CAM, LM, RM, ST
}
```

**Precedent diff shape** (`8f6a3a7`, one-line enum body swap, order preserved except for the
inserted codes):
```diff
-    GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST
+    GK, CB, LCB, RCB, LB, RB, LW, RW, CDM, CM, CAM, LM, RM, ST
```

**This phase's target** (D-96-07 canonical order — insert `LCM` after `CM`, `RCM` after `CAM`,
verbatim):
```java
public enum Position {
    GK, CB, LCB, RCB, LB, RB, LW, RW, CDM, CM, LCM, CAM, RCM, LM, RM, ST
}
```

---

### `backend/src/test/java/com/futbold/player/PositionTest.java` (test, transform)

**Analog:** same file, commit `8f6a3a7` diff

**Current content (full file, 32 lines):**
```java
package com.futbold.player;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class PositionTest {

    /**
     * The canonical 14-code position vocabulary (D-01 ordering). This list MUST be
     * byte-for-byte identical to the canonical vocabulary asserted by the frontend
     * vitest drift guard (70-02) so the two guards can never disagree.
     */
    private static final List<String> EXPECTED = List.of(
        "GK", "CB", "LCB", "RCB", "LB", "RB", "LW", "RW", "CDM", "CM", "CAM", "LM", "RM", "ST"
    );

    @Test
    void positionValues_matchCanonicalFourteenCodeVocabulary() {
        List<String> actual = Arrays.stream(Position.values()).map(Enum::name).toList();
        assertThat(actual).isEqualTo(EXPECTED);
    }

    @Test
    void positionValues_includeWingerCodes() {
        assertThat(Position.values()).contains(Position.LW, Position.RW);
    }
}
```

**Precedent's edit pattern** (`8f6a3a7`): swapped the `EXPECTED` list codes in place, renamed the
codes-presence test method (`positionValues_includeWingBackCodes` →
`positionValues_includeWingerCodes`) and its assertion targets — **did not** rename
`positionValues_matchCanonicalFourteenCodeVocabulary` (V14 stayed at 14 codes, only swapping two
names). This phase changes the *count* (14→16), so per CONTEXT.md's "stale 14-code wording" note,
**this method name and the docstring's "14-code" text must be updated this time** (the precedent
didn't need to). Rename to e.g. `positionValues_matchCanonicalSixteenCodeVocabulary`, update the
docstring, replace/add a codes-presence test analogous to `positionValues_includeWingerCodes` for
`LCM`/`RCM`, and set `EXPECTED` to the D-96-07 order.

---

### `frontend/src/types/player.ts` (model, transform)

**Analog:** same file, commit `8f6a3a7` diff

**Current content (line 1):**
```typescript
export const POSITIONS = ['GK', 'CB', 'LCB', 'RCB', 'LB', 'RB', 'LW', 'RW', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST'] as const;
export type Position = typeof POSITIONS[number];
```

**Precedent diff shape** — single-line array literal swap, `Position` type line untouched (it
derives from `POSITIONS` automatically):
```diff
-export const POSITIONS = ['GK', 'CB', 'LCB', 'RCB', 'LB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST'] as const;
+export const POSITIONS = ['GK', 'CB', 'LCB', 'RCB', 'LB', 'RB', 'LW', 'RW', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST'] as const;
```

**This phase's target line** (D-96-07 order, must be byte-for-byte identical in element order to
`Position.java`'s `EXPECTED`/enum):
```typescript
export const POSITIONS = ['GK', 'CB', 'LCB', 'RCB', 'LB', 'RB', 'LW', 'RW', 'CDM', 'CM', 'LCM', 'CAM', 'RCM', 'LM', 'RM', 'ST'] as const;
```

---

### `frontend/src/types/position.test.ts` (test, transform)

**Analog:** same file, commit `8f6a3a7` diff

**Current content (full file, 24 lines):**
```typescript
import { POSITIONS } from './player';
import { POSITION_GROUP } from '@/features/roster/PositionBadge';

// Byte-for-byte identical to the EXPECTED list asserted by 70-01's backend
// PositionTest.java, so the two guards cannot disagree on the canonical vocabulary.
const EXPECTED = ['GK', 'CB', 'LCB', 'RCB', 'LB', 'RB', 'LW', 'RW', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST'];

describe('position vocabulary drift guard', () => {
  it('PositionBadge POSITION_GROUP covers every POSITIONS code', () => {
    for (const pos of POSITIONS) {
      expect(POSITION_GROUP).toHaveProperty(pos);
    }
  });

  it('POSITIONS equals the canonical 14-code vocabulary shared with the backend guard', () => {
    expect([...POSITIONS]).toEqual(EXPECTED);
  });

  it('POSITIONS includes the winger codes LW and RW', () => {
    expect(POSITIONS).toContain('LW');
    expect(POSITIONS).toContain('RW');
  });
});
```

**Precedent's edit pattern** (`8f6a3a7`): swapped `EXPECTED`'s two codes, renamed the
codes-presence `it()` block and its two `toContain` assertions. Same "count changed this time"
caveat as `PositionTest.java` applies: the `'canonical 14-code vocabulary'` string in the second
`it()`'s title must become 16-code (this is one of the four stale-wording sites CONTEXT.md names
at `position.test.ts:15`). Add/replace the codes-presence test for `LCM`/`RCM`.

---

### `frontend/src/features/roster/PositionBadge.tsx` (component, derived map, transform)

**Analog:** same file, commit `8f6a3a7` diff

**Current content (`POSITION_GROUP`, lines 4-9):**
```typescript
export const POSITION_GROUP: Record<string, 'gk' | 'def' | 'mid' | 'fwd'> = {
  GK: 'gk',
  CB: 'def', LCB: 'def', RCB: 'def', LB: 'def', RB: 'def',
  CDM: 'mid', CM: 'mid', CAM: 'mid', LW: 'mid', RW: 'mid',
  LM: 'mid', RM: 'mid', ST: 'fwd',
};
```

**Precedent diff shape** — new codes inserted into the existing `mid:` group line, no new group,
no change to `GROUP_CLASSES`:
```diff
-  CDM: 'mid', CM: 'mid', CAM: 'mid',
+  CDM: 'mid', CM: 'mid', CAM: 'mid', LW: 'mid', RW: 'mid',
```

**This phase's edit** (D-96-05: `LCM`/`RCM` join `mid`, same line, no new group, `GROUP_CLASSES`
untouched):
```typescript
  CDM: 'mid', CM: 'mid', CAM: 'mid', LW: 'mid', RW: 'mid', LCM: 'mid', RCM: 'mid',
```

---

### `frontend/src/features/stats/PositionBreakdownTable.tsx` (component, derived maps, transform)

**Analog for `PITCH`:** same file, commit `8f6a3a7` diff

**Current `PITCH` (lines 11-26):**
```typescript
const PITCH: Record<Position, readonly [number, number]> = {
  GK: [50, 92],
  LCB: [34, 78],
  CB: [50, 78],
  RCB: [66, 78],
  LB: [14, 75],
  RB: [86, 75],
  CDM: [50, 63],
  LM: [17, 47],
  CM: [50, 47],
  RM: [83, 47],
  CAM: [50, 31],
  LW: [16, 24],
  RW: [84, 24],
  ST: [50, 14],
};
```

**Precedent diff shape** (`8f6a3a7`) — removed the old `LWB`/`RWB` entries, inserted `LW`/`RW` at
a new spot in the map (order inside the object is presentation-only; the `Record<Position, …>`
type annotation is what fails `tsc` on a missing key, per CONTEXT.md's "compile-time drift guard"
note):
```diff
-  LWB: [12, 60],
-  RWB: [88, 60],
   CDM: [50, 63],
   LM: [17, 47],
   CM: [50, 47],
   RM: [83, 47],
   CAM: [50, 31],
+  LW: [16, 24],
+  RW: [84, 24],
   ST: [50, 14],
```

**This phase's edit** (D-96-06, locked: `LCM [32, 31]`, `RCM [68, 31]`, flanking `CAM` on its own
line — no code removed this time, pure addition):
```typescript
  CAM: [50, 31],
  LCM: [32, 31],
  RCM: [68, 31],
  LW: [16, 24],
  RW: [84, 24],
```
(Insert `LCM`/`RCM` adjacent to `CAM` — exact object-key position is cosmetic, but keep them
grouped with `CAM` for readability, matching how V14 grouped `LW`/`RW` near `CAM` too.)

**Analog for `COLUMN_RANK` — no direct precedent commit; edit the file's existing shape directly.**

**Current `COLUMN_RANK` (lines 36-41):**
```typescript
const COLUMN_RANK: Record<Position, number> = {
  GK: 0,
  LB: 1, LCB: 2, CB: 3, RCB: 4, RB: 5,
  LM: 6, CDM: 7, CM: 8, CAM: 9, RM: 10,
  LW: 11, ST: 12, RW: 13,
};
```

**This phase's target** (D-96-07 exact order:
`GK 0 | LB 1, LCB 2, CB 3, RCB 4, RB 5 | LM 6, CDM 7, CM 8, LCM 9, CAM 10, RCM 11, RM 12 | LW 13,
ST 14, RW 15`):
```typescript
const COLUMN_RANK: Record<Position, number> = {
  GK: 0,
  LB: 1, LCB: 2, CB: 3, RCB: 4, RB: 5,
  LM: 6, CDM: 7, CM: 8, LCM: 9, CAM: 10, RCM: 11, RM: 12,
  LW: 13, ST: 14, RW: 15,
};
```

**Stale "14-code" wording sites in this file** (CONTEXT.md-named): line 7's comment
(`// Pitch coordinates (x%, y%) for the full 14-code position vocabulary, …`) — update to
16-code. `GROUP_RGB`, `dotFill`, `DOT_ALPHA`, `columnRank`'s fallback-to-99 logic (lines 43-47,
52-81) are all untouched — no group-color or alpha change per D-96-05/UI-SPEC.

---

### `frontend/src/features/stats/PositionBreakdownTable.test.tsx` (test, transform)

**Analog:** same file, stale-comment site only (no logic change needed — `COLUMN_RANK`/`PITCH`
tests already assert behavior generically, not by enumerating all codes)

**Current stale comment (line 132):**
```typescript
    // Behaviour 4: exactly the positions present render — three of fourteen codes, not the
    // absent eleven.
```

**Edit:** update `"fourteen"` → `"sixteen"` and `"eleven"` → `"thirteen"` (16 total, 3 present, 13
absent). This is one of CONTEXT.md's four named stale-wording sites
(`PositionBreakdownTable.test.tsx:132`). No new test is strictly required by this file's existing
coverage shape (Behaviour 1-4 tests are code-agnostic), but the planner should consider adding an
`LCM`/`RCM`-specific case mirroring Behaviour 3's unmapped-code-sorts-last pattern if verifying
D-96-07's column order directly is in scope.

---

### Order-sensitive consumers — verify-only, no code change

**`frontend/src/features/roster/PlayerForm.tsx:148`, `PlayerTradingCard.tsx:248-249`,
`PlayerStatsTable.tsx:332`** all import `POSITIONS` from `@/types/player` and either `.map()` over
it directly or call `.indexOf()`/`.filter()` against it:

```typescript
// PlayerForm.tsx:148
{POSITIONS.map(pos => {
  ...
  <PositionBadge position={pos} selected={isSelected} />

// PlayerTradingCard.tsx:248-249
const ai = POSITIONS.indexOf(a.position as typeof POSITIONS[number]);
const bi = POSITIONS.indexOf(b.position as typeof POSITIONS[number]);

// PlayerStatsTable.tsx:332
{POSITIONS.filter(p => !(p in row.positionMinutes)).map(p => (
```

None of these three files need an edit — they inherit the new order and new codes automatically
once `frontend/src/types/player.ts`'s `POSITIONS` array is updated (this is precisely why
CONTEXT.md calls them out as "order-sensitive consumers" rather than "files to modify": they are
listed for **verification** that the D-96-07 order change doesn't misorder rendering, not as edit
targets).

---

### `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` (service, transform)

**Analog:** same file — the translation site is a 2-line addition inside the existing `matchNames`
loop, no other file in the codebase does a small verbatim-code-to-code table translation like
this, so the "closest analog" is the surrounding method's own style.

**Current code at the D-96-03 translation site (lines 151-155):**
```java
List<CsvImportDto.PositionMinute> posMins = new ArrayList<>();
List<CsvParser.PositionMinuteRaw> rawPosMins = row.positionMinutes();
for (CsvParser.PositionMinuteRaw pm : rawPosMins) {
    posMins.add(new CsvImportDto.PositionMinute(pm.position(), pm.minutes()));
}
```

**This phase's edit** (D-96-03/D-96-04 — named two-entry constant, translate at DTO-build time,
`CsvParser` and the write site at `:246` stay untouched):
```java
// D-96-04: forward-only translation of SubTime's legacy 9v9 flank-forward codes into the
// vocabulary's advanced-midfielder codes. Exactly two entries — extend, don't grow speculatively.
private static final Map<String, String> POSITION_CODE_TRANSLATION = Map.of(
        "LF", "LCM",
        "RF", "RCM"
);

...

List<CsvImportDto.PositionMinute> posMins = new ArrayList<>();
List<CsvParser.PositionMinuteRaw> rawPosMins = row.positionMinutes();
for (CsvParser.PositionMinuteRaw pm : rawPosMins) {
    String translated = POSITION_CODE_TRANSLATION.getOrDefault(pm.position(), pm.position());
    posMins.add(new CsvImportDto.PositionMinute(translated, pm.minutes()));
}
```

`java.util.Map` is already imported at the top of the file (`import java.util.*;`, line 18) — no
new import needed. Constant placement (class-level field vs. local) is Claude's Discretion per
CONTEXT.md; a `private static final` class field mirrors how other services in this codebase
declare fixed lookup tables (e.g. `GROUP_RGB`/`GROUP_CLASSES`-style `Record<…>`/`Map` constants
seen on the frontend side — no backend precedent exists, so this is the natural Java equivalent).

**Untouched, reference only — do not edit:**
- `CsvParser.java:134-136` (header extraction into `positions` list) and `:183-186`
  (`PositionMinuteRaw` construction, error message naming `positions.get(p)`) — D-96-03 explicitly
  rejected parse-time translation so this error message keeps naming the CSV's own code.
- `CsvImportService.java:241-250` (the `:246` write site) — persists whatever
  `CsvImportDto.PositionMinute.position()` carries, already translated by the time it arrives here
  via the browser round-trip (`PlayerMapping` → `MappedPlayerDto`, both defined in
  `CsvImportDto.java:23-32` / `:77-82`, sharing the same `PositionMinute` record at `:34`).

---

### `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` (test, file-I/O)

**Analog:** same file — refreshed fixture-keyed assertions follow the existing test shape exactly,
just with new values from the anonymized `local/<export-file>`-derived fixture.

**Current fixture-keyed tests (lines 26-141, `@BeforeAll` loader at 19-24):**
```java
@BeforeAll
static void loadCsv() throws IOException, URISyntaxException {
    var url = CsvParserTest.class.getClassLoader().getResource("csvimport/test-game.csv");
    List<String> lines = Files.readAllLines(Paths.get(url.toURI()));
    result = CsvParser.parse(lines);
}

@Test
void parseMetadata() {
    assertEquals("Northern Eagles", result.csvOpponent());
    assertEquals(LocalDate.of(2026, 1, 24), result.csvMatchDate());
    assertEquals(7, result.csvGoalsFor());
    assertEquals(11, result.csvGoalsAgainst());
}

@Test
void parsePositions() {
    assertEquals(List.of("GK", "CB", "LM", "RM", "ST"), result.positions());
}
```
(`parsePlayerRows`, `parseStartingLineup`, `skipVerboseBlock`, `parseSubs`, `parseGoals`,
`parseAssist`, `parseOppGoal` follow the same by-value-assertion shape — see full file, lines
40-141.)

**Per D-96-09/blast-radius note in CONTEXT.md:** only lines 27-140 (opponent, date, score,
positions list, per-player minutes, row count, sub/goal/assist/oppGoal specifics — 15 lines
reference player names by value) move with the refreshed `test-game.csv` data. Everything from
`:144` onward (`missingDateThrowsIllegalArgument` and later) builds **inline synthetic CSV
strings** and is unaffected — do not touch those. Names, opponent, date, and exact
minute/position values in the assertions above must be updated to match whatever fabricated data
replaces `local/<export-file>`'s content in the refreshed `test-game.csv`.

A **new test class** (or a new `@Nested`/separate `@BeforeAll`-loaded block) is needed for the
9v9 fixture — no existing test loads a second CSV resource in this file, so the cleanest shape is
either a second top-level test class (`CsvParser9v9Test` or similar) mirroring this file's
`@BeforeAll` + `assertEquals` pattern against the new fixture's resource path, or a
`CsvImportServiceTest` that exercises the D-96-03 translation logic end-to-end (see below).

---

### `backend/src/test/resources/csvimport/test-game.csv` (fixture, file-I/O)

**Analog:** same file, refreshed in place — structure preserved, content replaced with anonymized
data derived from `local/<export-file>` (gitignored source, never committed itself).

**Current structure (verbatim shape to preserve — header formats, indentation, trailing commas,
blank-field patterns):**
```
Team, riverbendfc-So5
Northern Eagles , Time: 2026-01-24 09:39 , Duration:  39 min, Score: 7:11
     Name,   Play Time (mins)
     Adrian  ,15, CB,5,LM,4,RM,6,ST,0,,
        Archie  ,31, CB,4,LM,27,,
...
Name,  Play Time (mins), GK,CB,LM,RM,ST, Bench
Adrian, 15,0,5,4,6,0,24
...

Starting Lineup
LM,Archie, GK,Caspian, ST,Otto, RM,Rowan, CB,Silas

Subs
8:42,  Sub: Nico IN Otto OUT
...
Events
8:36 ,  Opp Goal, , ,
LM,Archie, GK,Caspian, ST,Otto, RM,Rowan, CB,Silas
...
```

**Per D-96-09/D-96-10:** replace with the anonymized `local/<export-file>` content — fabricated
names, fictional opponent/date, scrubbed jersey numbers — while preserving every structural quirk
(the empty-`Number`-cell pattern, trailing spaces, block shapes, verbose vs. canonical header
distinction, the `Jasper. S`/`Jasper.S` name-format inconsistency **decided deliberately, not by
accident** per CONTEXT.md's open question). The real 7v7 export has nine Opp Goal events and two
players sharing a first name — both must survive into the anonymized fixture (coverage facts
CONTEXT.md flags as must-preserve).

---

### New 9v9 fixture (new file, `backend/src/test/resources/csvimport/`)

**Analog:** `test-game.csv`'s own shape (above), derived from `local/Home-Opponent-01-09132026_2.csv`
(gitignored source).

**Key structural difference to encode:** the canonical stats header carries a `Number` column and
reads `Name, Play Time (mins), GK,LB,RB,LM,CM,RM,LF,RF,ST, Bench` (nine position codes, of which
only `LF`/`RF` are outside the current vocabulary — this is the header `CsvParser`'s
`canonicalHeaderIdx` detection at `CsvParser.java:107-122` must still resolve correctly: first
column `Name`, last column `Bench`, no leading whitespace). Per D-96-10, the `Number` column's
presence is a **SubTime-version** signal, not a squad-size signal — do not treat it as significant
beyond copying it faithfully from the real export. The 9v9 export has **no** opponent goals (score
10:0), so it cannot replace `test-game.csv`'s Opp Goal coverage — it is additive, not a
replacement.

**Suggested filename:** something naming the 9v9/current-format shape distinctly from
`test-game.csv`, e.g. `test-game-9v9.csv` — exact name is Claude's Discretion (not specified in
CONTEXT.md).

---

### New service-level test for the D-96-03 translation (new file)

**Analog:** `backend/src/test/java/com/futbold/storage/LocalStorageServiceTest.java` — plain
constructor-injection unit test, no Spring context, no Mockito, no Testcontainers (fast `mvn -B
test` path per CLAUDE.md).

**Analog's shape (full file excerpt):**
```java
class LocalStorageServiceTest {

    @TempDir
    Path tempDir;

    @Test
    void store_writesFileAndReturnsApiPath() throws Exception {
        LocalStorageService service = new LocalStorageService(tempDir.toString());
        byte[] data = "image-bytes".getBytes();

        String url = service.store("player_1_abc.jpg",
            new ByteArrayInputStream(data), data.length, "image/jpeg");

        assertThat(url).isEqualTo("/api/files/photos/player_1_abc.jpg");
        assertThat(Files.readAllBytes(tempDir.resolve("player_1_abc.jpg"))).isEqualTo(data);
    }
}
```

**Gap:** no existing test exercises `CsvImportService` at all — `CsvParserTest.java` only tests
`CsvParser` (the pure parsing class), never the service's `parse()`/`matchNames()`/`confirm()`
methods. `CsvImportService` has 8 repository dependencies (`PlayerRepository`,
`PlayerMatchStatRepository`, `MatchRepository`, `TournamentRepository`, `MatchSquadRepository`,
`PlayerMatchPositionMinuteRepository`, `MatchEventRepository`, `ImportLogRepository`, all injected
via Lombok `@RequiredArgsConstructor`), so a full constructor-injection unit test needs Mockito
mocks for `PlayerRepository` at minimum (used by `parse()`'s roster lookup and `matchNames()`'s
first-name index) — the other 7 repositories are unused by the `parse()` path.

**Recommended shape:** a new `CsvImportServiceTest.java` with `@ExtendWith(MockitoExtension.class)`
(precedent: `backend/src/test/java/com/futbold/storage/R2StorageServiceTest.java` and
`backend/src/test/java/com/futbold/playerview/PlayerViewInterceptorTest.java` both already use
this extension in this codebase), `@Mock PlayerRepository playerRepository`, the other 7
repositories mocked but unstubbed (only `parse()` is under test), constructing
`CsvImportService` directly (not via Spring context) and calling `.parse(multipartFile, "create",
null)` with a `MockMultipartFile` wrapping the new 9v9 fixture bytes, then asserting the returned
`ParseResponse.playerMappings()` carry `LCM`/`RCM` (not `LF`/`RF`) in their `positionMinutes()`.
This is the first `MockMultipartFile` usage in the backend test suite — no existing precedent for
that specific class, but it is standard `spring-boot-starter-test`/`spring-test` tooling already on
the classpath transitively.

---

## Shared Patterns

### Position vocabulary duplication (the phase's core pattern)
**Source:** commit `8f6a3a7`, full diff reproduced above — this is a single logical change
touching `Position.java`, `PositionTest.java`, `types/player.ts`, `position.test.ts`,
`PositionBadge.tsx`, and `PositionBreakdownTable.tsx`'s `PITCH` map, in lockstep.
**Apply to:** every vocabulary-side file in this phase's File Classification table.
**Rule:** the vocabulary is deliberately duplicated (one canonical list per side, each pinned by a
drift-guard test that hardcodes the list independently) — do not introduce a shared generated
source. Both guards' `EXPECTED` lists must stay byte-for-byte identical to each other and to the
enum/array they guard.

### Order-sensitivity without code changes
**Source:** `PlayerForm.tsx:148`, `PlayerTradingCard.tsx:248-249`, `PlayerStatsTable.tsx:332`
**Apply to:** verification only — these three files require no edits. They import `POSITIONS` and
either map, sort by `indexOf`, or filter against it, so the D-96-07 order change and the two new
codes propagate automatically. The planner should schedule a verification step (visual/test) for
these three, not an edit action.

### CSV translation site (D-96-03)
**Source:** `CsvImportService.java` `matchNames()` method, lines 151-155 (current), the DTO-build
loop specifically — never `CsvParser.java` (stays verbatim, faithful record of the file) and never
the `:246` write site (already receives translated codes by the time it runs).
**Apply to:** `CsvImportService.java` only. This is the phase's one backend logic change outside
the vocabulary set.

### Test fixture anonymization
**Source:** existing `test-game.csv` structure (see excerpt above) — the shape to preserve
verbatim while substituting fabricated identity data.
**Apply to:** both the refreshed `test-game.csv` and the new 9v9 fixture. Per CLAUDE.md's PII
policy (README screenshot leak precedent, v4.0 Phase 73), fabricated names/opponent/date are
mandatory, not optional polish.

## No Analog Found

None — every file in scope has at least a role-match analog. The two weakest matches are noted
above (new `CsvImportServiceTest.java` has no direct precedent test shape for a multipart-file
service test; `COLUMN_RANK`'s D-96-07 edit has no separate precedent commit since it postdates
V14) but both have a clear closest-existing-shape to follow, documented in their sections.

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/player/`,
`backend/src/main/java/com/futbold/csvimport/`, `backend/src/test/java/com/futbold/`,
`backend/src/test/resources/csvimport/`, `frontend/src/types/`, `frontend/src/features/roster/`,
`frontend/src/features/stats/`, `frontend/src/features/player-detail/`,
`frontend/src/features/match/`, git history for commit `8f6a3a7` and the V7/V14 migration
precedents.
**Files scanned:** ~20 (11 in-scope files read in full or by targeted range, plus the precedent
commit's 7-file diff, plus 2 candidate test-shape analogs)
**Pattern extraction date:** 2026-09-16
