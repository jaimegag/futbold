package com.futbold.stats;

import java.util.List;

public class StatsDto {

    public record PositionMinuteResponse(String position, int minutes) {}

    public record StatRowResponse(
        Long statId,
        Long playerId,
        String playerName,
        int goals,
        int assists,
        int minutesPlayed,
        String source,
        List<PositionMinuteResponse> positionMinutes) {}

    public record PositionMinuteRequest(String position, int minutes) {}

    public record StatRowRequest(
        Long playerId,
        int goals,
        int assists,
        int minutesPlayed,
        String source,
        List<PositionMinuteRequest> positionMinutes) {}

    public record SaveStatsRequest(List<StatRowRequest> stats) {}

    public record AggregateStatResponse(
            Long playerId,
            String playerName,
            long appearances,
            long goals,
            long assists,
            long minutesPlayed,
            Double minPerGame,
            Double pctMinutes) {}

    public record PlayerPositionMinutesResponse(
            Long playerId,
            String playerName,
            List<PositionMinuteResponse> positionMinutes) {}

    public record MatchBreakdownRowResponse(
            Long statId,
            Long matchId,
            String opponent,
            String matchDate,
            int goals,
            int assists,
            int minutesPlayed,
            String source,
            List<PositionMinuteResponse> positionMinutes) {}
}
