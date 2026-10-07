package com.futbold.match;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public class MatchDto {

    // Match list/detail response — includes derived result and embedded tournamentName
    public record MatchResponse(
            Long id,
            Long tournamentId,
            String tournamentName,
            LocalDate matchDate,
            String opponent,
            String venue,
            String homeAway,
            String status,
            Integer goalsFor,
            Integer goalsAgainst,
            Integer penaltyFor,
            Integer penaltyAgainst,
            String round,
            String formation, // "1-2-1-2-2-1", "1-3-2-3" or null; read-only, set only by import (D-117-03)
            String result) {} // "W", "D", "L", or null

    public record CreateMatchRequest(
            @NotNull Long tournamentId,
            @NotNull LocalDate matchDate,
            @NotBlank String opponent,
            String venue,
            String homeAway,
            CupRound round) {} // venue, homeAway, and round optional

    public record UpdateMatchRequest(
            @NotNull LocalDate matchDate,
            @NotBlank String opponent,
            String venue,
            String homeAway,
            CupRound round) {}

    public record UpdateScoreRequest(
            @NotNull Integer goalsFor,
            @NotNull Integer goalsAgainst,
            Integer penaltyFor,
            Integer penaltyAgainst) {}

    public record UpdateStatusRequest(@NotBlank String status) {}

    // Squad
    public record SquadEntryResponse(Long playerId, String playerName, boolean playerActive, String role) {}

    public record SquadEntryRequest(Long playerId, String role) {}

    public record UpdateSquadRequest(List<SquadEntryRequest> squad) {}

    // Events
    public record MatchEventResponse(
            Long id,
            Long matchId,
            String eventType,
            Long playerId,
            String playerName,
            String guestPlayerName,
            Integer minute,
            Long assistPlayerId,
            String assistPlayerName,
            String assistGuestName,
            Long playerOutId,
            String playerOutName,
            String playerOutGuestName,
            boolean isOwnGoal) {}

    public record MatchEventRequest(
            String eventType,
            Long playerId,
            Integer minute,
            Long assistPlayerId,
            Long playerOutId,
            boolean isOwnGoal,
            String guestPlayerName,
            String assistGuestName,
            String playerOutGuestName) {}

    public record BulkEventsRequest(List<MatchEventRequest> events) {}
}
