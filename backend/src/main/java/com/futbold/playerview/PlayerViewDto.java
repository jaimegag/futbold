package com.futbold.playerview;

import java.util.List;

public class PlayerViewDto {

    public record PlayerInfo(Long id, String name, Integer jerseyNumber, String photoUrl, List<String> positions) {}

    public record PositionMinute(String position, int minutes) {}

    public record StatsResponse(
            PlayerInfo player,
            long appearances,
            long goals,
            long assists,
            long minutesPlayed,
            List<PositionMinute> positionBreakdown) {}

    public record MatchEventEntry(String eventType, Integer minute) {}

    public record MatchEntry(
            Long matchId,
            String matchDate,
            String opponent,
            String result,
            Integer goalsFor,
            Integer goalsAgainst,
            Integer penaltyFor,
            Integer penaltyAgainst,
            int playerGoals,
            int playerAssists,
            int playerMinutes,
            List<PositionMinute> positionMinutes,
            List<MatchEventEntry> events) {}

    public record MatchHistoryResponse(PlayerInfo player, List<MatchEntry> matches) {}

    public record TokenResponse(Long playerId, String token, String expiresAt) {}
}
