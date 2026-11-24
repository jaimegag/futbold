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

    // 142 D-08/VIEW-20: the token row for the tournament Top Performers cards. The field names
    // equal AggregateStatResponse's, so the frontend row type is a subset of AggregateStat.
    // Never add minutes, games or positions: a token holder sees minors' playerId, name, goals and assists only.
    public record TopPerformerResponse(Long playerId, String playerName, long goals, long assists) {}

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
