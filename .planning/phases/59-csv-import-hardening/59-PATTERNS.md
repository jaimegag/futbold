# Phase 59: CSV Import Hardening - Pattern Map

**Mapped:** 2026-07-01
**Files analyzed:** 2 (both MODIFY, no new files)
**Analogs found:** 2 / 2 — both self-referential (existing v3.3 hardening within the same files)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|----------------|
| `backend/src/main/java/com/futbold/csvimport/CsvParser.java` | utility (pure parser, no Spring/DB) | transform (raw CSV lines → typed `CsvParseResult`) | `CsvParser.java:53-74` (v3.3 date-parse hardening, same file) | exact — same file, extend established pattern to new sites |
| `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` | test (unit) | transform (assert on thrown exception + message) | `CsvParserTest.java:143-167` (`missingDateThrowsIllegalArgument`, `invalidDateFormatThrowsIllegalArgument`) | exact — same file, same test shape |

No cross-file analog search was needed — the phase is explicitly "extend the existing in-file pattern to the remaining raw sites," and `CsvImportService.java` (the only integration point) is documented as **do not change**.

## Pattern Assignments

### `backend/src/main/java/com/futbold/csvimport/CsvParser.java` (utility, transform)

**Analog:** itself — `CsvParser.java:53-74` (v3.3 date-parse hardening)

**Imports** (lines 1-8, already present, no new imports needed for the guard-and-throw pattern itself):
```java
package com.futbold.csvimport;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
```
Note: `Integer.parseInt` and `String.split` are JDK, no import needed. If the executor introduces a shared helper, no new imports are required either — it stays a private static method in the same class.

**Core pattern — guard + throw `IllegalArgumentException` with quoted-value message** (lines 58-74, the exemplar to mirror):
```java
int timeMarker = metaLine.indexOf("Time: ");
if (timeMarker < 0) {
    throw new IllegalArgumentException("Match date missing: CSV metadata line has no 'Time:' field");
}
String timeField = metaLine.substring(timeMarker + 6).split(",", 2)[0].trim();
if (timeField.isEmpty()) {
    throw new IllegalArgumentException("Match date missing: the 'Time:' field in the CSV is empty");
}
String csvMatchDateStr = timeField.split("\\s+")[0].trim();
LocalDate csvMatchDate;
try {
    csvMatchDate = LocalDate.parse(csvMatchDateStr);
} catch (DateTimeParseException e) {
    throw new IllegalArgumentException(
            "Match date invalid: could not parse '" + csvMatchDateStr
                    + "' from the CSV 'Time:' field (expected YYYY-MM-DD)");
}
```
Shape to replicate at every new site: (1) guard the structural precondition (marker present? field non-empty? separator present?) and throw with a message naming the field + quoting the bad fragment; (2) wrap the actual numeric/date conversion in try/catch and re-throw `IllegalArgumentException` with a message that quotes the raw offending value. Never let `NumberFormatException`, `DateTimeParseException`, or `ArrayIndexOutOfBoundsException` escape `parse()`.

**Site 1 — Score field parse, currently unguarded** (lines 76-85, target for hardening per D-01/D-03):
```java
// Extract score: after "Score: "
String scoreSection = metaLine.substring(metaLine.indexOf("Score: ") + 7).trim();
// Remove trailing comma or whitespace
String[] scoreParts = scoreSection.split(":")[0].trim().equals("")
        ? new String[]{"0", "0"}
        : new String[]{scoreSection.split(":")[0].trim(), scoreSection.split(":")[1].trim()};
int csvGoalsFor = Integer.parseInt(scoreParts[0]);
// Handle potential trailing text after the second number
String rawGoalsAgainst = scoreParts[1].replaceAll("[^0-9].*", "").trim();
int csvGoalsAgainst = Integer.parseInt(rawGoalsAgainst);
```
Failure modes to close (per CONTEXT D-01 examples):
- `metaLine.indexOf("Score: ")` returns `-1` → `substring(6)` throws `StringIndexOutOfBoundsException` today. Guard like the `Time:` marker check.
- `scoreSection.split(":")` has fewer than 2 parts (e.g. `"Score: 3:"` with nothing after the colon, or `"Score: 3"` with no colon at all) → `scoreParts[1]` throws `ArrayIndexOutOfBoundsException`. Guard array length before indexing.
- `Integer.parseInt(scoreParts[0])` / `Integer.parseInt(rawGoalsAgainst)` on non-numeric text → `NumberFormatException`. Wrap in try/catch, message per D-01 style: `Score field on metadata line is garbled: 'Score: 3:'` (quote the raw `scoreSection`/`metaLine` fragment, not just the failing token, so the user can find it).

**Site 2 — Substitution " IN " separator, currently unguarded** (lines 194-206):
```java
if (line.contains("Sub:")) {
    String[] parts = line.split(",", 2);
    String timePart = parts[0].trim();
    int minute = Integer.parseInt(timePart.split(":")[0]);
    String subPart = parts[1].trim();
    // Remove "Sub: " prefix
    String names = subPart.substring(subPart.indexOf("Sub:") + 4).trim();
    // Split on " IN "
    String[] inOut = names.split(" IN ");
    String playerIn = inOut[0].trim();
    // Remove " OUT" suffix from playerOut
    String playerOut = inOut[1].trim().replaceAll("\\s+OUT$", "").trim();
    subEvents.add(new SubEvent(minute, playerIn, playerOut));
}
```
Failure modes to close:
- `names.split(" IN ")` produces length 1 when `" IN "` is absent (e.g. a hand-edited row like `"Bob OUT"` with no `IN`) → `inOut[1]` throws `ArrayIndexOutOfBoundsException`. Guard `inOut.length < 2` and throw with message per D-01: `Substitution at 45:00 missing ' IN ': 'Bob OUT'` (include the parsed `minute`/`timePart` for location context, and quote `names`).
- `Integer.parseInt(timePart.split(":")[0])` on this line is also an unguarded numeric parse (see Site 3 — sub minute, same fix pattern).

**Site 3 — Remaining bare `Integer.parseInt` numeric-cell sites** (line numbers per CONTEXT D-03; verify exact numbers against the file, they may shift as earlier sites are hardened):
```java
// minutes played — CsvParser.java:154
int minutesPlayed = Integer.parseInt(cols[1].trim());

// position minutes — CsvParser.java:160
int mins = colIdx < cols.length ? Integer.parseInt(cols[colIdx].trim()) : 0;

// sub minute — CsvParser.java:198
int minute = Integer.parseInt(timePart.split(":")[0]);

// event minute — CsvParser.java:244
int minute = Integer.parseInt(timePart.split(":")[0]);
```
Each needs a try/catch around the `Integer.parseInt` (or a shared helper — see below) producing a message naming the field, quoting the raw cell value, and including player-name/row context where available (per D-01 example: `Minutes value 'abc' for player 'John' is not a number` — `csvName`/`cols[0]` is already in scope at the player-row site; for sub/event minute sites, use the raw `timePart` and section name as location context since there's no player name yet at that point in parsing).

**Error handling pattern — the only acceptable failure signal is `IllegalArgumentException`** (contract, unchanged, `CsvImportService.java:44-52`):
```java
// CsvParser is a pure class that reports malformed input
// (too short, missing stats header, missing/invalid date) via IllegalArgumentException;
// translate those into a 400 so bad uploads don't surface as 500s.
CsvParser.CsvParseResult parsed;
try {
    parsed = CsvParser.parse(lines);
} catch (IllegalArgumentException e) {
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
}
```
Do not touch this block — it already turns any `IllegalArgumentException` the parser throws into a 400 with `e.getMessage()` as the body. The entire contract of this phase is: every new guard/catch in `CsvParser` must terminate in `throw new IllegalArgumentException(<friendly message>)`, nothing else.

**Optional shared-helper pattern (Claude's Discretion per CONTEXT D-03):**
If consolidating repeated `try { Integer.parseInt(...) } catch (NumberFormatException e) { throw new IllegalArgumentException(...) }` blocks, a small private static helper matches this file's existing style (private static methods are not currently present in `CsvParser`, but the class is otherwise a single static `parse` method, so a helper should stay minimal):
```java
private static int parseIntOrThrow(String raw, String fieldContext) {
    try {
        return Integer.parseInt(raw.trim());
    } catch (NumberFormatException e) {
        throw new IllegalArgumentException(fieldContext + " is not a number: '" + raw + "'");
    }
}
```
Either inline try/catch at each site or this helper are acceptable — CONTEXT leaves the choice to the planner/executor. If a helper is introduced, keep it colocated in `CsvParser.java` (pure class, no new file, no new import).

---

### `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` (test, transform)

**Analog:** itself — `CsvParserTest.java:143-167` (`missingDateThrowsIllegalArgument`, `invalidDateFormatThrowsIllegalArgument`)

**Imports** (lines 1-13, already present, sufficient for new failure-case tests — no new imports needed):
```java
package com.futbold.csvimport;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.URISyntaxException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
```

**Test pattern to mirror** (lines 143-167, exact structure for every new failure-case test):
```java
@Test
void missingDateThrowsIllegalArgument() {
    // A CSV exported with the date/time removed leaves an empty "Time:" field,
    // e.g. "HEX,Time: ,Duration:  49 min,Score: 2:2,PKS 3:2". The date parse must
    // fail as bad input (→ 400), not as a raw DateTimeParseException (→ 500).
    List<String> lines = List.of(
            "Some Header",
            "HEX,Time: ,Duration:  49 min,Score: 2:2,PKS 3:2");
    IllegalArgumentException ex = assertThrows(
            IllegalArgumentException.class, () -> CsvParser.parse(lines));
    assertTrue(ex.getMessage().toLowerCase().contains("date"),
            "message should mention the missing date, was: " + ex.getMessage());
}
```
Shape: (1) build a minimal 2-line `List<String>` (header + one metadata/data line) with the specific malformed fragment inline — do not require the full fixture CSV for these unit tests, since `CsvParser.parse` only needs enough lines to reach the failure site; (2) `assertThrows(IllegalArgumentException.class, () -> CsvParser.parse(lines))`; (3) assert the message contains a lowercase keyword tying it to the field (`"date"`, `"score"`, `"minute"`, `"in"`/`"sub"`, `"number"`), not an exact string match — keeps tests robust to minor wording tweaks.

**Real metadata-line format for constructing malformed fixtures** (from `backend/src/test/resources/csvimport/test-game.csv:1-2`, useful for building score/date malformed lines that still parse past earlier guards):
```
Team, riverbendfc-So5
Northern Eagles , Time: 2026-01-24 09:39 , Duration:  39 min, Score: 7:11
```
For score-failure tests, the metadata line (`lines.get(1)`) must still have a valid `Time:` field (so the date guard doesn't fire first) and a malformed `Score:` field, e.g.:
```java
List<String> lines = List.of(
        "Some Header",
        "HEX,Time: 2026-01-24 09:39 ,Duration:  49 min,Score: 3:");
```
For sub-parse and numeric-cell failure tests, `CsvParser.parse` needs to reach the canonical stats header (`Name,...,Bench`) and/or the `Subs` section before hitting the target guard — either extend the minimal `lines` list with the needed section markers inline, or mutate a copy of the real fixture lines loaded via `Files.readAllLines` (both are explicitly left to executor discretion per CONTEXT — "mutating the real fixture CSV in-test vs. inline hand-written malformed strings").

**Test naming convention** (existing tests, all in this file): `<condition><effect>` camelCase, no `test` prefix, e.g. `missingDateThrowsIllegalArgument`, `invalidDateFormatThrowsIllegalArgument`. New tests should follow: `garbledScoreThrowsIllegalArgument`, `missingInSeparatorThrowsIllegalArgument`, `nonNumericMinutesThrowsIllegalArgument`, etc.

---

## Shared Patterns

### IllegalArgumentException → 400 contract
**Source:** `backend/src/main/java/com/futbold/csvimport/CsvImportService.java:44-52`
**Apply to:** `CsvParser.java` only — every new guard/catch site must throw `IllegalArgumentException`, never a different exception type, never let a raw JDK exception (`NumberFormatException`, `ArrayIndexOutOfBoundsException`, `StringIndexOutOfBoundsException`) escape `parse()`. `CsvImportService.java` itself is explicitly **out of scope** for this phase — do not modify it.
```java
CsvParser.CsvParseResult parsed;
try {
    parsed = CsvParser.parse(lines);
} catch (IllegalArgumentException e) {
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
}
```

### Message contract (D-01)
**Source:** `.planning/phases/59-csv-import-hardening/59-CONTEXT.md` (decisions D-01/D-02), exemplified by `CsvParser.java:60,64,71-73`
**Apply to:** every new `IllegalArgumentException` thrown in `CsvParser.java`
- Name the field (`"Minutes value"`, `"Score field"`, `"Substitution"`).
- Quote the offending raw value/fragment in single quotes.
- Include row/location context: player name for stats rows (`csvName` is in scope), or minute/section for metadata/sub/event rows.
- Never surface raw Java exception text (`For input string: "x"`) or let `ArrayIndexOutOfBoundsException`/`StringIndexOutOfBoundsException` propagate.

### Guard-then-parse structure
**Source:** `CsvParser.java:58-74` (date parse, the one already-hardened site)
**Apply to:** score parse, sub `IN` split, all four numeric-cell sites
Two-step shape: (1) structural guard on markers/array length before indexing — throws before any parse is attempted; (2) try/catch around the actual `Integer.parseInt`/`LocalDate.parse` call — catches the conversion failure. Both steps throw the same exception type with the same message contract.

## No Analog Found

None — both files have a strong in-file analog (the v3.3 date-parse hardening for `CsvParser.java`, the two existing `*ThrowsIllegalArgument` tests for `CsvParserTest.java`). No external codebase search was needed beyond confirming `CsvImportService.java`'s catch block is stable and out of scope.

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/csvimport/`, `backend/src/test/java/com/futbold/csvimport/`, `backend/src/test/resources/csvimport/test-game.csv`
**Files scanned:** 3 (`CsvParser.java`, `CsvImportService.java`, `CsvParserTest.java`) + 1 fixture (`test-game.csv`, header lines only)
**Pattern extraction date:** 2026-07-01
</content>
