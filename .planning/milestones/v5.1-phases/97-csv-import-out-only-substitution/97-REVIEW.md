---
phase: 97-csv-import-out-only-substitution
reviewed: 2026-09-17T00:00:00Z
depth: standard
files_reviewed: 8
files_reviewed_list:
  - backend/src/main/java/com/futbold/csvimport/CsvParser.java
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/csvimport/CsvParserTest.java
  - backend/src/test/resources/csvimport/test-game-9v9.csv
  - frontend/src/features/match/MatchEventTable.test.tsx
  - frontend/src/features/match/MatchEventTable.tsx
  - frontend/src/features/match/MatchEventTimeline.test.tsx
  - frontend/src/features/match/MatchEventTimeline.tsx
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
status: issues_found
---

# Phase 97: Code Review Report

**Reviewed:** 2026-09-17T00:00:00Z
**Depth:** standard
**Files Reviewed:** 8
**Status:** issues_found

## Summary

Phase 97 forks `CsvParser`'s Subs-line grammar on a trailing ` OUT` suffix so a
`53:49,  Sub: Bruno OUT` line (no incoming player) parses into a `SubEvent` with a null
`playerIn` instead of throwing, carries that null through to the DTO (`ParsedSubEvent`,
unchanged in this diff and already null-safe), and renders it in `MatchEventTimeline` as a
single "Player off" row with an `ArrowDown` glyph rather than the two-name arrow layout. A
second plan deletes `MatchEventTable`'s client-side "player on is required" rule so the grid
matches the server's actual rule (`MatchService.java:216-221`: only `playerOutId` /
`playerOutGuestName` is required) and adds a `placeholder="None"` to the On: select.

Traced the full path parser → DTO → render for null-handling: no NPE risk, no literal
`"null"`/`"undefined"` string ever reaches a rendered node (`NameNode` treats a falsy name as
"render nothing"). The removed grid validation was verified to be additive only — the
player-off requirement is untouched and still blocks save (`hasPlayerOff` check intact,
regression-tested). The new/changed unit tests were checked for discrimination (would they
fail against the pre-fix code) — all four new backend tests and the three new frontend tests
do fail against a reverted implementation, so they are not vacuous. The fixture's one added
line (`53:49,  Sub: Bruno OUT`) reuses an already-anonymized player identity already present
elsewhere in the file — no new PII.

One gap found in the parser's new grammar fork itself (see WR-01): the ` OUT`-suffix gate is a
plain string-suffix check, not a check that the *rest* of the line has no other separator
signature. A line that was meant to have both an incoming and outgoing player, but is missing
the space before `IN` (or otherwise fails to match `" IN "` literally) and happens to still end
in `OUT`, is silently accepted as a one-sided event with a corrupted `playerOut` name rather
than failing loudly — this is exactly the risk the phase's own threat T-97-01 names. Two Info
items round out the report (a missing null-doc on `SubEvent.playerIn`, and a minor structural
nit in the Subs-line loop).

## Warnings

### WR-01: OUT-only suffix match doesn't validate the remainder of the line, so a mistyped two-player Subs line silently imports a corrupted name instead of failing loudly

**File:** `backend/src/main/java/com/futbold/csvimport/CsvParser.java:233-246`
**Issue:** The new branch accepts any Subs line whose player text ends in `\s+OUT`, with no
check on what precedes it:

```java
String[] inOut = names.split(" IN ");
if (inOut.length < 2) {
    if (names.matches(".*\\s+OUT$")) {
        String playerOut = names.replaceAll("\\s+OUT$", "").trim();
        subEvents.add(new SubEvent(minute, null, playerOut));
        j++;
        continue;
    }
    throw new IllegalArgumentException(...);
}
```

Because `" IN "` requires an exact literal match (space-IN-space), a hand-edited or corrupted
line that was meant to carry both players but breaks that exact token — e.g. a missing space
(`"BrunoIN Marcus OUT"`), a case slip (`"Bruno In Marcus OUT"`), or two OUT events concatenated
onto one line (`"Bruno OUT Caleb OUT"`) — falls through the `inOut.length < 2` branch, still
matches the trailing-`OUT` regex, and is silently accepted as a single OUT-only event with a
garbled `playerOut` (e.g. `"BrunoIN Marcus"`, `"Bruno OUT Caleb"`) instead of throwing the
"missing ' IN '" error the un-forked code used to raise for any two-token line it couldn't
parse. This is precisely the "malformed line becomes a silent half-event" failure mode the
phase's own threat register (T-97-01) calls out as the main risk, and acceptance was meant to
be gated strictly on the explicit ` OUT` suffix, not on "ends in OUT no matter what came
before it." No test in `CsvParserTest.java` exercises this shape (only the two intended shapes
— clean OUT-only, and no-IN/no-OUT — are covered), so a regression here would go unnoticed.

Impact is bounded by the fact that CSV import has a preview/confirm step downstream, so a
corrupted name would likely be visible to the manager before the import is confirmed — hence
Warning rather than Critical.

**Fix:** Tighten the fallback to reject any residual separator signature after stripping the
trailing `OUT`, so only a genuinely single-player line is accepted:

```java
if (names.matches(".*\\s+OUT$")) {
    String candidate = names.replaceAll("\\s+OUT$", "").trim();
    if (candidate.isEmpty() || candidate.matches("(?i).*\\bIN\\b.*") || candidate.matches(".*\\s+OUT$")) {
        throw new IllegalArgumentException(
                "Substitution at " + timePart + " missing ' IN ': '" + names + "'");
    }
    subEvents.add(new SubEvent(minute, null, candidate));
    j++;
    continue;
}
```

Add a `CsvParserTest` case for at least the double-`OUT` shape (`"Sub: Bruno OUT Caleb OUT"`)
and the missing-space-before-IN shape (`"Sub: BrunoIN Marcus OUT"`), asserting both still throw
`IllegalArgumentException` rather than importing a corrupted name.

**Resolution (2026-09-17) — FIXED in `a9298e35`.** The finding is valid and was reproduced
against the real parser before any change: all three cited shapes were accepted silently.

**The suggested fix above was NOT applied — it is incorrect.** Evaluated against its own three
example shapes, it rejects only one:

| Shape | Suggested fix | Correct verdict |
|---|---|---|
| `BrunoIN Marcus OUT` | **accepted** (bug) | throw |
| `Bruno In Marcus OUT` | throws ✓ | throw |
| `Bruno OUT Caleb OUT` | **accepted** (bug) | throw |

`\bIN\b` requires a word boundary before `I`, which `BrunoIN` does not have (the `IN` is glued
to a word character); and after stripping the trailing `OUT`, `Bruno OUT Caleb` no longer *ends*
in `OUT`, so `candidate.matches(".*\\s+OUT$")` never fires. Both shapes the fix explicitly tells
us to write tests for would have failed against it.

What shipped instead is a `hasResidualSubMarker` helper rejecting a candidate that retains a
standalone `OUT`, a standalone `IN` in any case, or an uppercase `IN` glued to a preceding
letter — the glued check gated on a multi-word candidate so a single all-caps surname
(`MARTIN`, `AUSTIN`) is unaffected. Known, documented tradeoff: an all-caps *multi-word* name
(`MARTIN Smith`) is rejected. That fails the import loudly rather than importing a corrupted
name, which is the safer direction for an operator-supplied file.

Evidence: three new `CsvParserTest` cases were added FIRST and run against the unfixed parser,
where all three reported `Expected java.lang.IllegalArgumentException to be thrown, but nothing
was thrown` — i.e. the corrupted line was accepted, reproducing the bug. After the fix:
`CsvParserTest` 26/26, backend unit 75/75, `mvn -B verify` 75 unit + 90 IT across all seven
Testcontainers ITs, frontend lint/443 tests/build all green. Legitimate names were separately
checked for regression (`Van Dijk`, `Martin Smith`, `Robin`, `Quinn`, `Collins`, `De Bruyne`,
`Caspian` all still parse).

> Note: this report's `status:` frontmatter deliberately remains `issues_found` — IN-01 and
> IN-02 below are still open. It is accurate, not stale.

## Info

### IN-01: `SubEvent.playerIn` gained a legitimate null case with no doc update

**File:** `backend/src/main/java/com/futbold/csvimport/CsvParser.java:38`
**Issue:** `public record SubEvent(int minute, String playerIn, String playerOut) {}` has no
comment recording that `playerIn` may now be `null` for an OUT-only substitution — a future
reader of this record (or a new caller) has no signal that this field is optional, unlike
`GoalEvent`'s `scorer`/`assister`, which are commented as nullable (`// null for own goal`,
`// null if no assist`) at the DTO layer.
**Fix:** Add a one-line comment on the record, e.g. `// playerIn is null for an OUT-only
substitution (no incoming player)`.

### IN-02: Subs-line loop now has three exit points with duplicated `j++` bookkeeping

**File:** `backend/src/main/java/com/futbold/csvimport/CsvParser.java:206-254`
**Issue:** The OUT-only branch introduces its own `j++; continue;` inside the `while` loop,
alongside the pre-existing `j++;` at the bottom of the loop body used by the Swap-skip branch
and the normal two-player Sub branch. This is functionally correct (each path increments `j`
exactly once) but makes the loop harder to maintain — a future edit to the OUT-only branch that
forgets its own `j++` would silently infinite-loop rather than being caught by a single shared
increment.
**Fix:** Not urgent; if this loop is touched again, consider restructuring so every branch
falls through to one shared `j++` at the bottom rather than each branch managing its own
`continue`.

---

_Reviewed: 2026-09-17T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
