package com.futbold.tournament;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public class TournamentDto {

    public record TournamentResponse(
        Long id,
        String name,
        String format,
        String season,
        LocalDate startDate,
        LocalDate endDate,
        Integer gameDuration,
        Integer squadSize,
        Boolean isActive,
        Boolean hasMatches
    ) {}

    public record CreateTournamentRequest(
        @NotBlank(message = "Name is required") @Size(max = 200) String name,
        @NotBlank(message = "Format is required") String format,
        String season,
        LocalDate startDate,
        LocalDate endDate,
        @NotNull(message = "Game duration is required") @Min(1) @Max(120) Integer gameDuration,
        Integer squadSize
    ) {}

    public record UpdateTournamentRequest(
        @NotBlank(message = "Name is required") @Size(max = 200) String name,
        @NotBlank(message = "Format is required") String format,
        String season,
        LocalDate startDate,
        LocalDate endDate,
        @NotNull(message = "Game duration is required") @Min(1) @Max(120) Integer gameDuration,
        Integer squadSize
    ) {}

    // Standings
    public record StandingsRowResponse(
            Long standingId,
            String teamName, int played, int won, int drawn, int lost,
            int goalsFor, int goalsAgainst, int goalDifference, int points,
            boolean isOurTeam) {}

    public record StandingsResponse(List<StandingsRowResponse> rows) {}

    public record CreateStandingRequest(
            @NotBlank String teamName,
            int played, int won, int drawn, int lost, int goalsFor, int goalsAgainst) {}

    public record UpdateStandingRequest(
            @NotBlank String teamName,
            int played, int won, int drawn, int lost, int goalsFor, int goalsAgainst) {}

    // Bracket
    public record BracketMatchResponse(
            Long id, String type, String homeTeam, String awayTeam,
            Integer homeScore, Integer awayScore,
            Integer homePenalty, Integer awayPenalty,
            boolean isOurTeamHome, Long matchId) {}

    public record BracketRoundResponse(String roundName, List<BracketMatchResponse> matches) {}

    public record BracketResponse(List<BracketRoundResponse> rounds) {}

    public record CreateExternalMatchRequest(
            @NotBlank String round,
            @NotBlank String homeTeam,
            @NotBlank String awayTeam,
            Integer homeScore, Integer awayScore,
            Integer homePenalty, Integer awayPenalty) {}

    public record UpdateExternalMatchRequest(
            @NotBlank String round,
            @NotBlank String homeTeam,
            @NotBlank String awayTeam,
            Integer homeScore, Integer awayScore,
            Integer homePenalty, Integer awayPenalty) {}
}
