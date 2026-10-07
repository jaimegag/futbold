package com.futbold.csvimport;

import java.time.LocalDate;
import java.util.List;

public class CsvImportDto {

    // ── Parse endpoint response ──────────────────────────────────────────────

    public record ParseResponse(
            String csvOpponent,
            LocalDate csvMatchDate,
            Integer csvGoalsFor,
            Integer csvGoalsAgainst,
            List<PlayerMapping> playerMappings,
            boolean isReimport,
            List<String> manuallyEditedPlayerNames,
            ScoreConflict scoreConflict,      // null if no conflict or create mode
            List<ParsedGoalEvent> goalEvents, // all goals + opp goals from Events section
            List<ParsedSubEvent> subEvents    // all subs from Subs section (Swaps excluded)
    ) {}

    public record PlayerMapping(
            String csvName,
            int minutesPlayed,
            List<PositionMinute> positionMinutes,
            String status,               // "MATCHED", "AMBIGUOUS", "UNRECOGNIZED"
            Long matchedPlayerId,        // null if ambiguous or unrecognized
            String matchedPlayerName,    // null if ambiguous or unrecognized
            List<PlayerOption> candidates,  // populated for AMBIGUOUS + UNRECOGNIZED (all active roster for UNRECOGNIZED)
            boolean isStarter
    ) {}

    public record PositionMinute(String position, int minutes) {}

    public record PlayerOption(Long playerId, String playerName) {}

    public record ScoreConflict(
            int existingGoalsFor,
            int existingGoalsAgainst,
            int csvGoalsFor,
            int csvGoalsAgainst
    ) {}

    // Raw CSV events returned in ParseResponse so the frontend can map CSV names to player IDs.
    public record ParsedGoalEvent(
            int minute,
            String scorerCsvName,    // null for own goal
            String assisterCsvName,  // null if no assist
            boolean isOwnGoal
    ) {}

    public record ParsedSubEvent(
            int minute,
            String playerInCsvName,
            String playerOutCsvName
    ) {}

    // ── Confirm endpoint request/response ────────────────────────────────────

    public record ConfirmRequest(
            String mode,               // "create" or "attach"
            Long matchId,              // populated if mode=attach
            Long tournamentId,         // populated if mode=create
            LocalDate matchDate,       // populated if mode=create (editable by manager)
            String opponent,           // populated if mode=create (editable by manager)
            boolean updateScore,       // whether to update match score with CSV score
            Integer goalsFor,
            Integer goalsAgainst,
            boolean confirmOverwrite,  // true if manager confirmed re-import warning
            List<MappedPlayerDto> players, // resolved player stats
            List<ParsedGoalDto> goals,     // resolved goal events (CSV names already resolved to IDs)
            List<ParsedSubDto> subs,       // resolved sub events
            String filename,           // original CSV filename for the import log
            String formation           // 9v9 only, "1-2-1-2-2-1" or "1-3-2-3"; null keeps the stored formation,
                                       // else 1-2-1-2-2-1 (D-117-13); non-null on a non-9v9 match is a 400 (D-117-12)
    ) {}

    public record MappedPlayerDto(
            Long playerId,
            int minutesPlayed,
            List<PositionMinute> positionMinutes,
            boolean isStarter
    ) {}

    public record ParsedGoalDto(
            int minute,
            Long scorerPlayerId,      // null for own goal
            String scorerGuestName,   // non-null when scorer mapped as Guest
            Long assisterPlayerId,    // null if no assist
            String assisterGuestName, // non-null when assister mapped as Guest
            boolean isOwnGoal
    ) {}

    public record ParsedSubDto(
            int minute,
            Long playerInId,          // null if player not mapped
            String playerInGuestName, // non-null when playerIn mapped as Guest
            Long playerOutId,         // null if player not mapped
            String playerOutGuestName // non-null when playerOut mapped as Guest
    ) {}

    public record ConfirmResponse(
            Long matchId,
            int statsWritten,
            int eventsWritten
    ) {}
}
