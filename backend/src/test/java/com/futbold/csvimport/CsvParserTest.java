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

class CsvParserTest {

    private static CsvParser.CsvParseResult result;

    @BeforeAll
    static void loadCsv() throws IOException, URISyntaxException {
        var url = CsvParserTest.class.getClassLoader().getResource("csvimport/test-game.csv");
        List<String> lines = Files.readAllLines(Paths.get(url.toURI()));
        result = CsvParser.parse(lines);
    }

    @Test
    void parseMetadata() {
        // Opponent is parsed by splitting on the first comma (robust vs " , Time:" literal)
        assertEquals("Silver Quarry", result.csvOpponent());
        assertEquals(LocalDate.of(2026, 4, 18), result.csvMatchDate());
        assertEquals(2, result.csvGoalsFor());
        assertEquals(9, result.csvGoalsAgainst());
    }

    @Test
    void parsePositions() {
        assertEquals(List.of("GK", "LB", "RB", "LM", "CM", "RM", "ST"), result.positions());
    }

    @Test
    void parsePlayerRows() {
        // First canonical row "Anders" has minutesPlayed=36, GK=0,LB=21,RB=0,LM=10,CM=4,RM=0,ST=0
        CsvParser.PlayerRow anders = result.playerRows().stream()
                .filter(r -> r.csvName().equals("Anders"))
                .findFirst()
                .orElseThrow(() -> new AssertionError("Anders not found"));

        assertEquals(36, anders.minutesPlayed());

        List<CsvParser.PositionMinuteRaw> posMins = anders.positionMinutes();
        assertEquals(7, posMins.size());
        assertEquals("GK", posMins.get(0).position()); assertEquals(0, posMins.get(0).minutes());
        assertEquals("LB", posMins.get(1).position()); assertEquals(21, posMins.get(1).minutes());
        assertEquals("RB", posMins.get(2).position()); assertEquals(0, posMins.get(2).minutes());
        assertEquals("LM", posMins.get(3).position()); assertEquals(10, posMins.get(3).minutes());
        assertEquals("CM", posMins.get(4).position()); assertEquals(4, posMins.get(4).minutes());
        assertEquals("RM", posMins.get(5).position()); assertEquals(0, posMins.get(5).minutes());
        assertEquals("ST", posMins.get(6).position()); assertEquals(0, posMins.get(6).minutes());

        // Anders IS in Starting Lineup — should be a starter
        assertTrue(anders.isStarter(), "Anders should be a starter (in Starting Lineup)");

        // Sub-side assertion moved onto Ingmar: 30 minutes, absent from Starting Lineup
        CsvParser.PlayerRow ingmar = result.playerRows().stream()
                .filter(r -> r.csvName().equals("Ingmar"))
                .findFirst()
                .orElseThrow(() -> new AssertionError("Ingmar not found"));

        assertEquals(30, ingmar.minutesPlayed());
        assertFalse(ingmar.isStarter(), "Ingmar should be a sub (not in Starting Lineup)");
    }

    @Test
    void parseStartingLineup() {
        // Starting Lineup in fixture: Anders, Bram, Felix. M, Goran, Henrik, Joris, Kai
        List<String> starterNames = List.of("Anders", "Bram", "Felix. M", "Goran", "Henrik", "Joris", "Kai");
        for (CsvParser.PlayerRow row : result.playerRows()) {
            if (row.minutesPlayed() == 0) continue;
            if (starterNames.contains(row.csvName())) {
                assertTrue(row.isStarter(), row.csvName() + " should be starter");
            } else {
                assertFalse(row.isStarter(), row.csvName() + " should be sub");
            }
        }
    }

    @Test
    void skipVerboseBlock() {
        // Verbose block has lines with leading whitespace — names there have no leading whitespace
        // after trimming they're the same, but the verbose block rows have leading spaces on the line itself.
        // The canonical block is identified by the header starting with "Name" (no leading space).
        // Player rows from verbose block must NOT appear (they appear as duplicates if included).
        // The canonical block has exactly 10 players.
        assertEquals(10, result.playerRows().size(),
                "Should have exactly 10 player rows from canonical block only");
    }

    @Test
    void parseSubs() {
        // "9:34,  Sub: Ingmar IN Felix. M OUT" → minute=9, playerIn="Ingmar", playerOut="Felix. M"
        CsvParser.SubEvent first = result.subEvents().get(0);
        assertEquals(9, first.minute());
        assertEquals("Ingmar", first.playerIn());
        assertEquals("Felix. M", first.playerOut());

        // Swap lines (containing " Swap:") must be ignored — only Sub lines count
        // Verify Swap lines are not included by checking sub count
        // CSV has 13 Sub lines and 6 Swap lines — only 13 subs expected
        assertEquals(13, result.subEvents().size(),
                "Swap lines must be excluded from subEvents");
    }

    @Test
    void parseGoals() {
        // "17:10 ,  Goal, Goran , , " → minute=17, scorer="Goran", assister=null, isOwnGoal=false
        CsvParser.GoalEvent goal = result.goalEvents().stream()
                .filter(g -> !g.isOwnGoal() && g.minute() == 17)
                .findFirst()
                .orElseThrow(() -> new AssertionError("Goal at minute 17 not found"));

        assertEquals(17, goal.minute());
        assertEquals("Goran", goal.scorer());
        assertNull(goal.assister());
        assertFalse(goal.isOwnGoal());
    }

    @Test
    void parseAssist() {
        // "49:52 ,  Goal, Goran , Assist: Felix. M ," → minute=49, scorer="Goran", assister="Felix. M"
        CsvParser.GoalEvent goal = result.goalEvents().stream()
                .filter(g -> !g.isOwnGoal() && g.minute() == 49)
                .findFirst()
                .orElseThrow(() -> new AssertionError("Goal at minute 49 not found"));

        assertEquals(49, goal.minute());
        assertEquals("Goran", goal.scorer());
        assertEquals("Felix. M", goal.assister());
        assertFalse(goal.isOwnGoal());
    }

    @Test
    void parseOppGoal() {
        // "1:48 ,  Opp Goal, , , " → minute=1, scorer=null, isOwnGoal=true
        CsvParser.GoalEvent oppGoal = result.goalEvents().stream()
                .filter(g -> g.isOwnGoal() && g.minute() == 1)
                .findFirst()
                .orElseThrow(() -> new AssertionError("Opp Goal at minute 1 not found"));

        assertEquals(1, oppGoal.minute());
        assertNull(oppGoal.scorer());
        assertTrue(oppGoal.isOwnGoal());
    }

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

    @Test
    void invalidDateFormatThrowsIllegalArgument() {
        // A non-ISO date token must also surface as bad input, not a 500.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 24-01-2026 09:39 ,Duration:  49 min,Score: 2:2");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        assertTrue(ex.getMessage().toLowerCase().contains("date"),
                "message should mention the invalid date, was: " + ex.getMessage());
    }

    @Test
    void garbledScoreMissingColonThrowsIllegalArgument() {
        // "Score: 3" has no colon separator at all — scoreParts[1] is unreachable.
        // Today this throws a raw ArrayIndexOutOfBoundsException (not an
        // IllegalArgumentException), so this test is genuinely RED pre-fix on the type
        // assertion itself.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 3");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        assertTrue(ex.getMessage().toLowerCase().contains("score"),
                "message should mention the score field, was: " + ex.getMessage());
    }

    @Test
    void garbledScoreTrailingColonThrowsIllegalArgument() {
        // "Score: 3:" has a colon but nothing after it — same ArrayIndexOutOfBoundsException
        // trap as the missing-colon case (D-01 anchor example).
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 3:");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        assertTrue(ex.getMessage().toLowerCase().contains("score"),
                "message should mention the score field, was: " + ex.getMessage());
    }

    @Test
    void missingScoreFieldThrowsIllegalArgument() {
        // No "Score: " marker anywhere on the metadata line at all.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Foo bar baz");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        assertTrue(ex.getMessage().toLowerCase().contains("score"),
                "message should mention the score field, was: " + ex.getMessage());
    }

    @Test
    void nonNumericScoreDigitThrowsIllegalArgument() {
        // "Score: x:2" has a well-formed colon separator but a non-numeric goals-for digit.
        // CRITICAL: NumberFormatException IS an IllegalArgumentException, so the type
        // assertion alone passes pre-fix — the message assertion below is the real gate.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: x:2");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        assertTrue(ex.getMessage().toLowerCase().contains("score"),
                "message should mention the score field, was: " + ex.getMessage());
        assertFalse(ex.getMessage().contains("For input string"),
                "message must not leak the raw Java parse text, was: " + ex.getMessage());
    }

    @Test
    void missingInSeparatorThrowsIllegalArgument() {
        // D-97-07/D-97-10: a Subs line with neither the " IN " separator nor a trailing
        // " OUT" suffix is the one shape still rejected — it names no incoming player and no
        // outgoing player, so it fails loudly rather than importing as a partial record.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "",
                "Subs",
                "8:42,  Sub: Bob");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        String message = ex.getMessage().toLowerCase();
        assertTrue(message.contains("missing ' in '"),
                "message should mention the missing ' IN ' separator, was: " + ex.getMessage());
    }

    @Test
    void outOnlySubstitutionParsesWithNullPlayerIn() {
        // D-97-07/D-97-09: a Subs line naming only an outgoing player (no " IN " separator,
        // trailing " OUT" suffix) now parses as a player-off event with a null incoming player.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "",
                "Subs",
                "8:42,  Sub: Bob OUT");
        CsvParser.CsvParseResult parsed = CsvParser.parse(lines);
        assertEquals(1, parsed.subEvents().size());
        CsvParser.SubEvent event = parsed.subEvents().get(0);
        assertEquals(8, event.minute());
        assertNull(event.playerIn());
        assertEquals("Bob", event.playerOut());
    }

    @Test
    void inOnlySubstitutionStillThrowsIllegalArgument() {
        // D-97-08: the mirror-image IN-only shape (a player coming on, with no outgoing
        // player named) stays out of scope and must still fail loudly, not import silently.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "",
                "Subs",
                "8:42,  Sub: Bob IN");
        assertThrows(IllegalArgumentException.class, () -> CsvParser.parse(lines));
    }

    // WR-01 (97-REVIEW.md): the OUT-only fork gates on a trailing " OUT" suffix alone. A line
    // that was MEANT to name both players but breaks the exact " IN " token still ends in OUT,
    // so it reaches the fork and would import as a one-sided sub with a corrupted playerOut
    // name instead of failing loudly — the phase's own threat T-97-01. Each of the three tests
    // below asserts on the MESSAGE, not just the exception type: a bare type assertion is the
    // vacuity trap this file already warns about on nonNumericMinutesThrowsIllegalArgument.

    @Test
    void gluedInMarkerThrowsInsteadOfImportingCorruptedName() {
        // "BrunoIN Marcus OUT" — a missing space before IN. `split(" IN ")` needs the exact
        // space-IN-space token, so this yields one element, reaches the OUT-only fork, and
        // would be accepted as playerOut="BrunoIN Marcus".
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "",
                "Subs",
                "8:42,  Sub: BobIN Alice OUT");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        String message = ex.getMessage().toLowerCase();
        assertTrue(message.contains("missing ' in '"),
                "message should mention the missing ' IN ' separator, was: " + ex.getMessage());
    }

    @Test
    void lowercaseInMarkerThrowsInsteadOfImportingCorruptedName() {
        // "Bob In Alice OUT" — a case slip. split(" IN ") is case-sensitive, so this also
        // falls through to the OUT-only fork and would import playerOut="Bob In Alice".
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "",
                "Subs",
                "8:42,  Sub: Bob In Alice OUT");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        String message = ex.getMessage().toLowerCase();
        assertTrue(message.contains("missing ' in '"),
                "message should mention the missing ' IN ' separator, was: " + ex.getMessage());
    }

    @Test
    void doubleOutMarkerThrowsInsteadOfImportingCorruptedName() {
        // "Bob OUT Alice OUT" — two player-off events concatenated onto one line. Stripping
        // the trailing OUT leaves "Bob OUT Alice", which still carries a residual OUT marker
        // and is not a single player name.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "",
                "Subs",
                "8:42,  Sub: Bob OUT Alice OUT");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        String message = ex.getMessage().toLowerCase();
        assertTrue(message.contains("missing ' in '"),
                "message should mention the missing ' IN ' separator, was: " + ex.getMessage());
    }

    @Test
    void nonNumericMinutesThrowsIllegalArgument() {
        // A canonical player row whose minutes cell is non-numeric.
        // CRITICAL: NumberFormatException IS an IllegalArgumentException, so the type
        // assertion alone passes pre-fix — the message assertion below is the real gate.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "John,abc,0,39");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        String message = ex.getMessage().toLowerCase();
        assertTrue(message.contains("minute") || message.contains("number"),
                "message should mention the minutes value, was: " + ex.getMessage());
        assertFalse(ex.getMessage().contains("For input string"),
                "message must not leak the raw Java parse text, was: " + ex.getMessage());
    }

    @Test
    void nonNumericPositionMinutesThrowsIllegalArgument() {
        // A canonical player row with valid total minutes but a non-numeric position-minute cell.
        // NumberFormatException IS an IllegalArgumentException, so the message assertion is the real gate.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "John,90,abc,39");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        assertTrue(ex.getMessage().toLowerCase().contains("position"),
                "message should mention the position minutes value, was: " + ex.getMessage());
        assertFalse(ex.getMessage().contains("For input string"),
                "message must not leak the raw Java parse text, was: " + ex.getMessage());
    }

    @Test
    void nonNumericSubMinuteThrowsIllegalArgument() {
        // A Subs row whose MM:SS minute is non-numeric. The minute parse happens before the
        // ' IN ' split, so this exercises the substitution-minute parseIntOrThrow site.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "",
                "Subs",
                "xx:42,  Sub: Bob IN Alice OUT");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        assertTrue(ex.getMessage().toLowerCase().contains("substitution")
                        || ex.getMessage().toLowerCase().contains("minute"),
                "message should mention the substitution minute, was: " + ex.getMessage());
        assertFalse(ex.getMessage().contains("For input string"),
                "message must not leak the raw Java parse text, was: " + ex.getMessage());
    }

    @Test
    void nonNumericEventMinuteThrowsIllegalArgument() {
        // An Events row that starts with a digit (so it is not skipped as a lineup row) but
        // whose minute token is non-numeric — exercises the event-minute parseIntOrThrow site.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "",
                "Events",
                "1x:30,  Goal");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        assertTrue(ex.getMessage().toLowerCase().contains("event")
                        || ex.getMessage().toLowerCase().contains("minute"),
                "message should mention the event minute, was: " + ex.getMessage());
        assertFalse(ex.getMessage().contains("For input string"),
                "message must not leak the raw Java parse text, was: " + ex.getMessage());
    }

    @Test
    void missingCommaSubLineThrowsIllegalArgument() {
        // Regression for CR-01: a hand-edited Subs row containing "Sub:" but no comma used to
        // throw a raw ArrayIndexOutOfBoundsException (parts[1]) that escaped parse() as a 500.
        List<String> lines = List.of(
                "Some Header",
                "HEX,Time: 2026-01-24 09:39 ,Score: 1:0",
                "Name,  Play Time (mins), GK, Bench",
                "",
                "Subs",
                "8:42  Sub: Bob IN Alice OUT");
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class, () -> CsvParser.parse(lines));
        String message = ex.getMessage().toLowerCase();
        assertTrue(message.contains("substitution") && message.contains("separator"),
                "message should flag the missing comma separator, was: " + ex.getMessage());
    }
}
