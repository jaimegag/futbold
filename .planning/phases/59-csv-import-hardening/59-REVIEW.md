---
phase: 59-csv-import-hardening
reviewed: 2026-07-02T01:48:08Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - backend/src/main/java/com/futbold/csvimport/CsvParser.java
  - backend/src/test/java/com/futbold/csvimport/CsvParserTest.java
findings:
  critical: 1
  warning: 2
  info: 2
  total: 5
status: issues_found
---

# Phase 59: Code Review Report

**Reviewed:** 2026-07-02T01:48:08Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Reviewed `CsvParser.java` and its test suite against the phase-59 goal: every malformed/hand-edited
CSV must surface as `IllegalArgumentException` with a friendly message, never as a raw
`NumberFormatException` / `ArrayIndexOutOfBoundsException` / `StringIndexOutOfBoundsException`. The
metadata (date, score) and canonical player-row paths are well hardened — every `split()`/`substring()`
result that could be short is explicitly length-checked before indexing, and `parseIntOrThrow` is used
consistently everywhere `Integer.parseInt` is needed, so no raw `NumberFormatException` message ("For
input string...") can leak.

However, the **Subs-section parser was missed**: `line.split(",", 2)` is indexed at `parts[1]` with no
length guard, unlike every other split-then-index site in this file. A Subs row that lacks a comma
before `Sub:` (a perfectly plausible hand-edit — e.g. someone strips a leading time-column comma while
cleaning up a CSV) throws a raw `ArrayIndexOutOfBoundsException` that escapes `parse()` uncaught. This
is exactly the defect category this phase was scoped to eliminate, so it is a blocker.

Two test-quality gaps were also found: the "missing ' IN '" test's message assertion is trivially
satisfied by unrelated text (weak test), and three `parseIntOrThrow` call sites (position-minutes,
substitution-minute, event-minute) have no dedicated test at all, so a regression that reintroduced a
raw NFE message at those sites would not be caught.

## Critical Issues

### CR-01: Subs row without a comma before `Sub:` throws raw ArrayIndexOutOfBoundsException

**File:** `backend/src/main/java/com/futbold/csvimport/CsvParser.java:221-227`

**Issue:** Every other split-and-index site in this file (metadata score, header columns, player-row
columns, event tokens) is guarded with an explicit length check before the risky index is used — this
is the entire point of the phase-59 hardening pass, and is even called out in the file's own comments
(e.g. lines 76-80: "a missing/garbled colon separator... are all bad-input conditions... throw
IllegalArgumentException... rather than letting a raw ArrayIndexOutOfBoundsException... surface as a
500"). The Subs-row parser does not follow this pattern:

```java
if (line.contains("Sub:")) {
    String[] parts = line.split(",", 2);
    String timePart = parts[0].trim();
    int minute = parseIntOrThrow(timePart.split(":")[0],
            "Substitution minute is not a number: '" + timePart + "'");
    String subPart = parts[1].trim();   // <-- unguarded
```

`String.split(",", 2)` returns a **1-element array** when the input contains no comma at all (per the
`String.split` contract: "If there are no matches [and limit > 0]... the resulting array has just one
element"). A hand-edited row such as `"8:42 Sub: Bob IN Alice OUT"` (comma dropped) or `"Sub: Bob IN
Alice OUT"` (whole time field dropped) still satisfies the outer `line.contains("Sub:")` check, enters
this branch, and then `parts[1]` throws `ArrayIndexOutOfBoundsException: Index 1 out of bounds for
length 1` — an unchecked exception that propagates straight out of `parse()`, contradicting the phase's
stated goal (leaks as a 500 via `CsvImportService` rather than a friendly 400).

This is not a hypothetical: the identical class of bug (missing separator → AIOOBE) was already found
and fixed for the Score field (see `garbledScoreMissingColonThrowsIllegalArgument` /
`garbledScoreTrailingColonThrowsIllegalArgument` tests) and for the `" IN "` separator
(`missingInSeparatorThrowsIllegalArgument` test) — but the fix was not applied to the comma split that
produces `parts` in the first place.

**Fix:** Add the same length guard used everywhere else in this file:
```java
if (line.contains("Sub:")) {
    String[] parts = line.split(",", 2);
    if (parts.length < 2) {
        throw new IllegalArgumentException(
                "Substitution row missing comma separator: '" + line + "'");
    }
    String timePart = parts[0].trim();
    int minute = parseIntOrThrow(timePart.split(":")[0],
            "Substitution minute is not a number: '" + timePart + "'");
    String subPart = parts[1].trim();
    ...
```
Add a regression test alongside the existing `missingInSeparatorThrowsIllegalArgument`:
```java
@Test
void missingCommaBeforeSubThrowsIllegalArgument() {
    List<String> lines = List.of(
            "Some Header",
            "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
            "Name,  Play Time (mins), GK, Bench",
            "",
            "Subs",
            "8:42 Sub: Bob IN Alice OUT");
    assertThrows(IllegalArgumentException.class, () -> CsvParser.parse(lines));
}
```

## Warnings

### WR-01: `missingInSeparatorThrowsIllegalArgument` assertion is trivially satisfied and doesn't test what it claims to

**File:** `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java:239-241`

**Issue:**
```java
String message = ex.getMessage().toLowerCase();
assertTrue(message.contains("in") || message.contains("sub"),
        "message should mention the missing ' IN ' separator, was: " + ex.getMessage());
```
The substring `"in"` is a common English bigram — it appears inside the word **"missing"** itself
(m-**i**s-s-**in**-g), so `message.contains("in")` is satisfied by essentially any error message that
uses the word "missing," regardless of whether it actually mentions the `' IN '` separator. Combined
with the `|| message.contains("sub")` (also nearly always true, since the thrown message text is
`"Substitution at ..."`), this assertion cannot meaningfully fail — it would pass even if the exception
message were completely unrelated to the missing separator, as long as it used the words "missing" or
"Substitution" anywhere. This mirrors exactly the "type-only assertion false-passes" trap called out in
the phase brief, just applied to message content instead of exception type.

**Fix:** Assert on a substring that can only appear if the separator-specific message is actually
produced, e.g.:
```java
assertTrue(message.contains("' in '") || message.contains("missing"),
        "message should mention the missing ' IN ' separator, was: " + ex.getMessage());
```
or better, assert the exact expected fragment from `CsvParser.java:231-232`:
```java
assertTrue(ex.getMessage().contains("missing ' IN '"),
        "message should mention the missing ' IN ' separator, was: " + ex.getMessage());
```

### WR-02: No test coverage for three of the six `parseIntOrThrow` call sites

**File:** `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` (whole file)

**Issue:** `parseIntOrThrow` is called from six sites in `CsvParser.java`: two for the score field
(covered by `nonNumericScoreDigitThrowsIllegalArgument`), one for player minutes (covered by
`nonNumericMinutesThrowsIllegalArgument`), and three that have **no dedicated test at all**:
- Position-minutes cell (`CsvParser.java:182-184`, message `"Position minutes value '...' for player
  '...' (...) is not a number"`)
- Substitution minute (`CsvParser.java:223-224`, message `"Substitution minute is not a number: '...'"`)
- Event minute (`CsvParser.java:274-275`, message `"Event minute is not a number: '...'"`)

Since `NumberFormatException` *is-a* `IllegalArgumentException`, a regression that accidentally
reverted one of these three call sites back to a bare `Integer.parseInt(raw)` (dropping the
`parseIntOrThrow` wrapper) would still throw `IllegalArgumentException` — so it would not be caught by
any type-based test, and there is currently no message-based test at these three sites either. The
phase's core risk (raw "For input string" text leaking through an `IllegalArgumentException`-typed
exception) is exactly the gap these three sites are unguarded against in the test suite.

**Fix:** Add three tests mirroring `nonNumericMinutesThrowsIllegalArgument`'s pattern (assert message
mentions the field, and assert message does NOT contain `"For input string"`), one per call site — e.g.:
```java
@Test
void nonNumericPositionMinutesThrowsIllegalArgument() {
    List<String> lines = List.of(
            "Some Header",
            "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
            "Name,  Play Time (mins), GK, Bench",
            "John,10,abc,39");
    IllegalArgumentException ex = assertThrows(
            IllegalArgumentException.class, () -> CsvParser.parse(lines));
    assertFalse(ex.getMessage().contains("For input string"));
}
```
(and similarly for a non-numeric Subs minute and a non-numeric Events minute).

## Info

### IN-01: Duplicated garbled-score message literal

**File:** `backend/src/main/java/com/futbold/csvimport/CsvParser.java:99-104`

**Issue:** The message `"Score field on metadata line is garbled: 'Score: " + scoreSection + "'"` is
constructed identically on two consecutive `parseIntOrThrow` calls (lines 99-100 and 103-104).

**Fix:** Extract to a local variable to avoid drift if one copy is edited and the other isn't:
```java
String garbledScoreMsg = "Score field on metadata line is garbled: 'Score: " + scoreSection + "'";
csvGoalsFor = parseIntOrThrow(scoreParts[0].trim(), garbledScoreMsg);
String rawGoalsAgainst = scoreParts[1].replaceAll("[^0-9].*", "").trim();
csvGoalsAgainst = parseIntOrThrow(rawGoalsAgainst, garbledScoreMsg);
```

### IN-02: `parse()` is a single ~265-line method with high cyclomatic complexity

**File:** `backend/src/main/java/com/futbold/csvimport/CsvParser.java:44-309`

**Issue:** `parse()` handles metadata, header discovery, player rows, starting lineup, subs, and goal
events all in one method body with deep sequential state (`i`, `j`, `starterNames`, etc. all
mutable locals shared across ~265 lines). This predates phase 59 and wasn't introduced by this change,
but the hardening pass added several more branches (score/date guard clauses) that further increase
the method's complexity, making it progressively harder to audit for exactly the class of bug found in
CR-01.

**Fix:** Not blocking for this phase, but consider extracting each `// Step N` block into a private
static helper (`parseMetadata`, `parsePlayerRows`, `parseSubs`, `parseGoalEvents`, ...) in a future
cleanup pass — this would also make it easier to unit-test each section's error handling in isolation.

---

_Reviewed: 2026-07-02T01:48:08Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
