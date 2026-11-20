package com.futbold.csvimport;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Pure CSV parsing class for SubTime CSV exports.
 * No Spring context, no database access — only string parsing.
 */
public class CsvParser {

    // ── Inner result records ───────────────────────────────────────────────

    public record CsvParseResult(
            String csvOpponent,
            LocalDate csvMatchDate,
            int csvGoalsFor,
            int csvGoalsAgainst,
            List<String> positions,
            List<PlayerRow> playerRows,
            List<SubEvent> subEvents,
            List<GoalEvent> goalEvents
    ) {}

    public record PlayerRow(
            String csvName,
            int minutesPlayed,
            List<PositionMinuteRaw> positionMinutes,
            boolean isStarter
    ) {}

    public record PositionMinuteRaw(String position, int minutes) {}

    /**
     * One substitution. {@code playerIn} is null for an OUT-only line (a player taken off
     * with no one coming on, so the team plays a player down); {@code playerOut} is always set.
     */
    public record SubEvent(int minute, String playerIn, String playerOut) {}

    public record GoalEvent(int minute, String scorer, String assister, boolean isOwnGoal) {}

    // ── Main parse method ──────────────────────────────────────────────────

    public static CsvParseResult parse(List<String> lines) {
        if (lines.size() < 2) {
            throw new IllegalArgumentException("CSV file too short");
        }

        // Step 1: Parse metadata from line 2 (index 1)
        String metaLine = lines.get(1);
        String csvOpponent = metaLine.split(",")[0].trim();

        // Extract date: after "Time: ", within its comma-delimited field, take the first
        // space-separated token (YYYY-MM-DD). A missing, blank, or malformed date is a
        // bad-input condition (e.g. a CSV exported with the date/time stripped), not a server
        // fault — throw IllegalArgumentException so the service maps it to a 400 rather than
        // letting a raw DateTimeParseException surface as a 500.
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

        // Extract score: after "Score: ". A missing marker, a missing/garbled colon
        // separator, or a non-numeric digit are all bad-input conditions (a hand-edited
        // or truncated CSV) — throw IllegalArgumentException so the service maps it to a
        // 400 rather than letting a raw ArrayIndexOutOfBoundsException / StringIndexOutOfBoundsException
        // / NumberFormatException surface as a 500.
        int scoreMarker = metaLine.indexOf("Score: ");
        if (scoreMarker < 0) {
            throw new IllegalArgumentException(
                    "Score field missing on metadata line: '" + metaLine + "'");
        }
        String scoreSection = metaLine.substring(scoreMarker + 7).trim();
        String[] scoreParts = scoreSection.split(":");
        int csvGoalsFor;
        int csvGoalsAgainst;
        if (scoreParts[0].trim().isEmpty()) {
            // Blank score field (e.g. "Score: ,PKS 3:2") — treated as 0:0, not an error.
            csvGoalsFor = 0;
            csvGoalsAgainst = 0;
        } else {
            if (scoreParts.length < 2) {
                throw new IllegalArgumentException(
                        "Score field on metadata line is garbled: 'Score: " + scoreSection + "'");
            }
            csvGoalsFor = parseIntOrThrow(scoreParts[0].trim(),
                    "Score field on metadata line is garbled: 'Score: " + scoreSection + "'");
            // Handle potential trailing text after the second number
            String rawGoalsAgainst = scoreParts[1].replaceAll("[^0-9].*", "").trim();
            csvGoalsAgainst = parseIntOrThrow(rawGoalsAgainst,
                    "Score field on metadata line is garbled: 'Score: " + scoreSection + "'");
        }

        // Step 2: Find canonical header row
        // Criteria: line does NOT start with whitespace, first col == "Name", last col == "Bench"
        int canonicalHeaderIdx = -1;
        for (int i = 2; i < lines.size(); i++) {
            String line = lines.get(i);
            if (line.isEmpty() || Character.isWhitespace(line.charAt(0))) {
                continue;
            }
            String[] cols = line.split(",");
            if (cols.length >= 2
                    && cols[0].trim().equals("Name")
                    && cols[cols.length - 1].trim().equals("Bench")) {
                canonicalHeaderIdx = i;
                break;
            }
        }

        if (canonicalHeaderIdx == -1) {
            throw new IllegalArgumentException("Canonical stats block header not found");
        }

        // Step 3: Extract positions from canonical header
        // columns: [Name, Play Time (mins), pos0, pos1, ..., posN, Bench]
        // positions = columns[2..cols.length-2]
        String headerLine = lines.get(canonicalHeaderIdx);
        String[] headerCols = headerLine.split(",");
        List<String> positions = new ArrayList<>();
        for (int i = 2; i < headerCols.length - 1; i++) {
            positions.add(headerCols[i].trim());
        }

        // Step 4a: Scan all lines for "Starting Lineup" section to collect starter names
        // This scan happens before building PlayerRow objects (two-pass approach).
        // If the section is absent, starterNames is null → all players default to isStarter=true (backward compat).
        Set<String> starterNames = null;
        for (int j = 0; j < lines.size(); j++) {
            if (lines.get(j).trim().startsWith("Starting Lineup")) {
                // Next line has format: "pos,Name, pos,Name, ..." — odd-indexed tokens are names
                if (j + 1 < lines.size()) {
                    String lineupLine = lines.get(j + 1);
                    String[] tokens = lineupLine.split(",");
                    starterNames = new HashSet<>();
                    for (int k = 1; k < tokens.length; k += 2) {
                        String name = tokens[k].trim();
                        if (!name.isEmpty()) {
                            starterNames.add(name);
                        }
                    }
                }
                break;
            }
        }

        // Step 4: Read player rows from canonical block until blank line
        List<PlayerRow> playerRows = new ArrayList<>();
        int i = canonicalHeaderIdx + 1;
        while (i < lines.size()) {
            String line = lines.get(i);
            if (line.isBlank()) {
                break;
            }
            String[] cols = line.split(",");
            if (cols.length < 2) {
                i++;
                continue;
            }
            String csvName = cols[0].trim();
            int minutesPlayed = parseIntOrThrow(cols[1].trim(),
                    "Minutes value '" + cols[1].trim() + "' for player '" + csvName + "' is not a number");

            // positionMinutes: cols[2..cols.length-2], matching positions list
            List<PositionMinuteRaw> posMins = new ArrayList<>();
            for (int p = 0; p < positions.size(); p++) {
                int colIdx = 2 + p;
                int mins = colIdx < cols.length
                        ? parseIntOrThrow(cols[colIdx].trim(),
                                "Position minutes value '" + cols[colIdx].trim() + "' for player '"
                                        + csvName + "' (" + positions.get(p) + ") is not a number")
                        : 0;
                posMins.add(new PositionMinuteRaw(positions.get(p), mins));
            }

            // isStarter: if no "Starting Lineup" section found, default all to true (backward compat)
            boolean isStarter = (starterNames == null) || starterNames.contains(csvName);

            playerRows.add(new PlayerRow(csvName, minutesPlayed, posMins, isStarter));
            i++;
        }

        // Step 5: Find "Subs" section
        List<SubEvent> subEvents = new ArrayList<>();
        int subsIdx = -1;
        for (int j = 0; j < lines.size(); j++) {
            if (lines.get(j).trim().startsWith("Subs")) {
                subsIdx = j;
                break;
            }
        }

        if (subsIdx >= 0) {
            // Step 6: Read sub rows until blank line
            for (int j = subsIdx + 1; j < lines.size(); j++) {
                String line = lines.get(j);
                if (line.isBlank()) {
                    break;
                }
                // Skip Swap lines
                if (line.contains(" Swap:")) {
                    continue;
                }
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
                        // No " IN " separator: accept only when the line names an outgoing
                        // player with no one coming on (e.g. "Sub: Bruno OUT" — team plays a
                        // player down). A line matching neither shape still fails loudly.
                        // WR-01 (97-REVIEW.md): the trailing " OUT" suffix ALONE is not
                        // sufficient. A line meant to name both players but breaking the exact
                        // " IN " token — a missing space ("BobIN Alice OUT"), a case slip
                        // ("Bob In Alice OUT"), or two player-off events concatenated
                        // ("Bob OUT Alice OUT") — also ends in OUT, and would import as a
                        // one-sided sub with a corrupted name. That is threat T-97-01, a
                        // malformed line becoming a silent half-event. Accept only when what
                        // remains after stripping the suffix carries no residual marker.
                        if (names.matches(".*\\s+OUT$")) {
                            String playerOut = names.replaceAll("\\s+OUT$", "").trim();
                            if (!playerOut.isEmpty() && !hasResidualSubMarker(playerOut)) {
                                subEvents.add(new SubEvent(minute, null, playerOut));
                                continue;
                            }
                        }
                        throw new IllegalArgumentException(
                                "Substitution at " + timePart + " missing ' IN ': '" + names + "'");
                    }
                    String playerIn = inOut[0].trim();
                    // Remove " OUT" suffix from playerOut
                    String playerOut = inOut[1].trim().replaceAll("\\s+OUT$", "").trim();
                    subEvents.add(new SubEvent(minute, playerIn, playerOut));
                }
            }
        }

        // Step 7: Find "Events" section
        List<GoalEvent> goalEvents = new ArrayList<>();
        int eventsIdx = -1;
        for (int j = 0; j < lines.size(); j++) {
            if (lines.get(j).trim().startsWith("Events")) {
                eventsIdx = j;
                break;
            }
        }

        if (eventsIdx >= 0) {
            // Step 8: Read event rows until blank or EOF
            int j = eventsIdx + 1;
            while (j < lines.size()) {
                String line = lines.get(j);
                if (line.isBlank()) {
                    break;
                }
                // Skip rows not starting with digit (lineup rows)
                if (line.isEmpty() || !Character.isDigit(line.charAt(0))) {
                    j++;
                    continue;
                }
                // Split on "," and trim each token
                String[] tokens = line.split(",");
                if (tokens.length < 2) {
                    j++;
                    continue;
                }
                // token[0] = "MM:SS "  token[1] = "  Goal" or "  Opp Goal"
                String timePart = tokens[0].trim();
                int minute = parseIntOrThrow(timePart.split(":")[0],
                        "Event minute is not a number: '" + timePart + "'");
                String eventType = tokens[1].trim();

                if (eventType.equals("Goal")) {
                    String scorer = tokens.length > 2 ? tokens[2].trim() : null;
                    if (scorer != null && scorer.isEmpty()) scorer = null;

                    String assister = null;
                    if (tokens.length > 3) {
                        String assistToken = tokens[3].trim();
                        if (assistToken.startsWith("Assist:")) {
                            assister = assistToken.substring("Assist:".length()).trim();
                            if (assister.isEmpty()) assister = null;
                        }
                    }
                    goalEvents.add(new GoalEvent(minute, scorer, assister, false));

                } else if (eventType.equals("Opp Goal")) {
                    goalEvents.add(new GoalEvent(minute, null, null, true));
                }
                j++;
            }
        }

        return new CsvParseResult(
                csvOpponent,
                csvMatchDate,
                csvGoalsFor,
                csvGoalsAgainst,
                positions,
                playerRows,
                subEvents,
                goalEvents
        );
    }

    // ── Helpers ─────────────────────────────────────────────────────────────

    /**
     * Parses an integer, converting a {@link NumberFormatException} into a friendly
     * {@link IllegalArgumentException} so malformed/hand-edited CSV cells fail as a 400
     * instead of leaking the raw Java "For input string" text as a 500.
     */
    private static int parseIntOrThrow(String raw, String message) {
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(message);
        }
    }

    /**
     * True when an OUT-only candidate name still carries a substitution marker, meaning the
     * line was meant to name two players but broke the exact " IN " token (WR-01 / T-97-01).
     *
     * <p>Three residual shapes, in order: a standalone {@code OUT} (two player-off events
     * concatenated onto one line), a standalone {@code IN} in any case (a case slip such as
     * "Bob In Alice"), and an uppercase {@code IN} glued to a preceding letter ("BobIN Alice").
     *
     * <p>The glued check requires a multi-word candidate, so a single all-caps surname ending
     * in IN (MARTIN, AUSTIN) is not rejected. An all-caps MULTI-word name remains a known
     * false positive; it fails the import loudly rather than importing a corrupted name, which
     * is the safer direction for an operator-supplied file.
     */
    private static boolean hasResidualSubMarker(String candidate) {
        if (candidate.matches(".*\\bOUT\\b.*")) {
            return true;
        }
        if (candidate.matches("(?i).*\\bIN\\b.*")) {
            return true;
        }
        return candidate.contains(" ") && candidate.matches(".*[A-Za-z]IN\\b.*");
    }
}
