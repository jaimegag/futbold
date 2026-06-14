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
            @RequestParam(required = false) List<Long> tournamentIds,
            @RequestParam(required = false) List<String> seasons) {
        return statsService.getAggregateStats(tournamentIds, seasons);
    }

    @GetMapping("/api/stats/seasons")
    public List<String> getDistinctSeasons() {
        return statsService.getDistinctSeasons();
    }

    @GetMapping("/api/stats/position-breakdown")
    public List<StatsDto.PlayerPositionMinutesResponse> getPositionBreakdown(
            @RequestParam(required = false) List<Long> tournamentIds,
            @RequestParam(required = false) List<String> seasons) {
        return statsService.getPositionBreakdown(tournamentIds, seasons);
    }

    @GetMapping("/api/players/{playerId}/stats")
    public List<StatsDto.MatchBreakdownRowResponse> getPlayerStatBreakdown(
            @PathVariable Long playerId,
            @RequestParam(required = false) List<Long> tournamentIds,
            @RequestParam(required = false) List<String> seasons) {
        return statsService.getPlayerStatBreakdown(playerId, tournamentIds, seasons);
    }
}
