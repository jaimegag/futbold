package com.futbold.stats;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches/{matchId}/stats")
@RequiredArgsConstructor
public class StatsController {

    private final StatsService statsService;

    @GetMapping
    public List<StatsDto.StatRowResponse> getStats(@PathVariable Long matchId) {
        return statsService.getStats(matchId);
    }

    @PutMapping
    public List<StatsDto.StatRowResponse> saveStats(
            @PathVariable Long matchId,
            @RequestBody StatsDto.SaveStatsRequest req) {
        return statsService.saveStats(matchId, req);
    }

    @PostMapping("/{statId}/reset")
    public StatsDto.StatRowResponse resetStat(
            @PathVariable Long matchId,
            @PathVariable Long statId) {
        return statsService.resetStatToEventDerived(matchId, statId);
    }
}
