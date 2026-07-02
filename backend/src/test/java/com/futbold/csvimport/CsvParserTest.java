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
        assertEquals("Northern Eagles", result.csvOpponent());
        assertEquals(LocalDate.of(2026, 1, 24), result.csvMatchDate());
        assertEquals(7, result.csvGoalsFor());
        assertEquals(11, result.csvGoalsAgainst());
    }

    @Test
    void parsePositions() {
        assertEquals(List.of("GK", "CB", "LM", "RM", "ST"), result.positions());
    }

    @Test
    void parsePlayerRows() {
        // First player "Adrian" has minutesPlayed=15, GK=0,CB=5,LM=4,RM=6,ST=0
        CsvParser.PlayerRow aidan = result.playerRows().stream()
                .filter(r -> r.csvName().equals("Adrian"))
                .findFirst()
                .orElseThrow(() -> new AssertionError("Adrian not found"));

        assertEquals(15, aidan.minutesPlayed());

        List<CsvParser.PositionMinuteRaw> posMins = aidan.positionMinutes();
        assertEquals(5, posMins.size());
        assertEquals("GK", posMins.get(0).position()); assertEquals(0, posMins.get(0).minutes());
        assertEquals("CB", posMins.get(1).position()); assertEquals(5, posMins.get(1).minutes());
        assertEquals("LM", posMins.get(2).position()); assertEquals(4, posMins.get(2).minutes());
        assertEquals("RM", posMins.get(3).position()); assertEquals(6, posMins.get(3).minutes());
        assertEquals("ST", posMins.get(4).position()); assertEquals(0, posMins.get(4).minutes());

        // Adrian is NOT in Starting Lineup — should be sub
        assertFalse(aidan.isStarter(), "Adrian should be a sub (not in Starting Lineup)");
    }

    @Test
    void parseStartingLineup() {
        // Starting Lineup in fixture: Archie, Caspian, Otto, Rowan, Silas
        List<String> starterNames = List.of("Archie", "Caspian", "Otto", "Rowan", "Silas");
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
        // The canonical block has exactly 12 players.
        assertEquals(12, result.playerRows().size(),
                "Should have exactly 12 player rows from canonical block only");
    }

    @Test
    void parseSubs() {
        // "8:42,  Sub: Nico IN Otto OUT" → minute=8, playerIn="Nico", playerOut="Otto"
        CsvParser.SubEvent first = result.subEvents().get(0);
        assertEquals(8, first.minute());
        assertEquals("Nico", first.playerIn());
        assertEquals("Otto", first.playerOut());

        // Swap lines (containing " Swap:") must be ignored — only Sub lines count
        // Verify Swap lines are not included by checking sub count
        // CSV has 11 Sub lines and 2 Swap lines — only 11 subs expected
        assertEquals(11, result.subEvents().size(),
                "Swap lines must be excluded from subEvents");
    }

    @Test
    void parseGoals() {
        // "11:17 ,  Goal, Archie , , " → minute=11, scorer="Archie", assister=null, isOwnGoal=false
        CsvParser.GoalEvent goal = result.goalEvents().stream()
                .filter(g -> !g.isOwnGoal() && g.minute() == 11)
                .findFirst()
                .orElseThrow(() -> new AssertionError("Goal at minute 11 not found"));

        assertEquals(11, goal.minute());
        assertEquals("Archie", goal.scorer());
        assertNull(goal.assister());
        assertFalse(goal.isOwnGoal());
    }

    @Test
    void parseAssist() {
        // "19:53 ,  Goal, Nico , Assist: Rowan ," → minute=19, scorer="Nico", assister="Rowan"
        CsvParser.GoalEvent goal = result.goalEvents().stream()
                .filter(g -> !g.isOwnGoal() && g.minute() == 19)
                .findFirst()
                .orElseThrow(() -> new AssertionError("Goal at minute 19 not found"));

        assertEquals(19, goal.minute());
        assertEquals("Nico", goal.scorer());
        assertEquals("Rowan", goal.assister());
        assertFalse(goal.isOwnGoal());
    }

    @Test
    void parseOppGoal() {
        // "8:36 ,  Opp Goal, , , " → minute=8, scorer=null, isOwnGoal=true
        CsvParser.GoalEvent oppGoal = result.goalEvents().stream()
                .filter(g -> g.isOwnGoal() && g.minute() == 8)
                .findFirst()
                .orElseThrow(() -> new AssertionError("Opp Goal at minute 8 not found"));

        assertEquals(8, oppGoal.minute());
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
