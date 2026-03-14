package com.futbold.stats;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class AggregateStatsController {

    private final StatsService statsService;

    @GetMapping("/api/stats")
    public List<StatsDto.AggregateStatResponse> getAggregateStats(
            @RequestParam(required = false) Long tournamentId,
            @RequestParam(required = false) String season) {
        return statsService.getAggregateStats(tournamentId, season);
    }

    @GetMapping("/api/stats/seasons")
    public List<String> getDistinctSeasons() {
        return statsService.getDistinctSeasons();
    }

    @GetMapping("/api/stats/position-breakdown")
    public List<StatsDto.PlayerPositionMinutesResponse> getPositionBreakdown(
            @RequestParam(required = false) Long tournamentId,
            @RequestParam(required = false) String season) {
        return statsService.getPositionBreakdown(tournamentId, season);
    }

    @GetMapping("/api/players/{playerId}/stats")
    public List<StatsDto.MatchBreakdownRowResponse> getPlayerStatBreakdown(
            @PathVariable Long playerId) {
        return statsService.getPlayerStatBreakdown(playerId);
    }
}
