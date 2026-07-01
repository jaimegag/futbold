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
}
