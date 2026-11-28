package com.futbold.stats;

import com.futbold.match.*;
import com.futbold.player.Player;
import com.futbold.player.PlayerRepository;
import com.futbold.player.Position;
import com.futbold.tournament.TournamentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StatsService {

    private final PlayerMatchStatRepository statRepository;
    private final PlayerMatchPositionMinuteRepository posMinRepository;
    private final MatchEventRepository matchEventRepository;
    private final MatchSquadRepository matchSquadRepository;
    private final MatchRepository matchRepository;
    private final PlayerRepository playerRepository;
    private final TournamentRepository tournamentRepository;

    // --- Read ---

    @Transactional
    public List<StatsDto.StatRowResponse> getStats(Long matchId) {
        Match match = findMatchOrThrow(matchId);
        if (match.getStatus() != MatchStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Stats are only available for COMPLETED matches");
        }
        List<PlayerMatchStat> stats = statRepository.findByMatchId(matchId);
        // Lazily initialize stat rows for matches that pre-date the stats feature
        if (stats.isEmpty()) {
            syncStatRowsToSquad(matchId);
            recomputeGoalsAssistsFromEvents(matchId);
            stats = statRepository.findByMatchId(matchId);
        }
        return stats.stream().map(this::toStatRowResponse).collect(Collectors.toList());
    }

    // --- Save ---

    @Transactional
    public List<StatsDto.StatRowResponse> saveStats(Long matchId, StatsDto.SaveStatsRequest req) {
        Match match = findMatchOrThrow(matchId);
        if (match.getStatus() != MatchStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Stats can only be saved for COMPLETED matches");
        }

        Set<String> validPositions = Arrays.stream(Position.values())
                .map(Enum::name).collect(Collectors.toSet());
        for (StatsDto.StatRowRequest rowReq : req.stats()) {
            for (StatsDto.PositionMinuteRequest pm : rowReq.positionMinutes()) {
                if (!validPositions.contains(pm.position())) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Invalid position: " + pm.position());
                }
            }
            PlayerMatchStat stat = statRepository.findByMatchIdAndPlayerId(matchId, rowReq.playerId())
                .orElseGet(() -> {
                    Player player = playerRepository.findById(rowReq.playerId())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Player not found: " + rowReq.playerId()));
                    return PlayerMatchStat.builder()
                        .match(match)
                        .player(player)
                        .build();
                });

            String source = rowReq.source() != null ? rowReq.source() : "EVENT_DERIVED";

            if ("MANUAL".equals(source)) {
                stat.setGoals(rowReq.goals());
                stat.setAssists(rowReq.assists());
                stat.setSource("MANUAL");
            } else {
                // EVENT_DERIVED: only update minutesPlayed; leave goals/assists from recompute
                stat.setSource("EVENT_DERIVED");
            }
            stat.setMinutesPlayed(rowReq.minutesPlayed());

            // Replace position minutes
            stat.getPositionMinutes().clear();
            if (rowReq.positionMinutes() != null) {
                for (StatsDto.PositionMinuteRequest pmReq : rowReq.positionMinutes()) {
                    PlayerMatchPositionMinute pm = PlayerMatchPositionMinute.builder()
                        .stat(stat)
                        .position(pmReq.position())
                        .minutes(pmReq.minutes())
                        .build();
                    stat.getPositionMinutes().add(pm);
                }
            }

            statRepository.save(stat);
        }

        return getStats(matchId);
    }

    // --- Event-driven recomputation ---

    @Transactional
    public void recomputeGoalsAssistsFromEvents(Long matchId) {
        // Build goal counts per player
        Map<Long, Long> goalCounts = new HashMap<>();
        for (Object[] row : matchEventRepository.countGoalsByPlayer(matchId)) {
            goalCounts.put((Long) row[0], (Long) row[1]);
        }

        // Build assist counts per player
        Map<Long, Long> assistCounts = new HashMap<>();
        for (Object[] row : matchEventRepository.countAssistsByPlayer(matchId)) {
            assistCounts.put((Long) row[0], (Long) row[1]);
        }

        // Update stats for all squad members that are EVENT_DERIVED
        List<MatchSquad> squad = matchSquadRepository.findByMatchIdWithPlayers(matchId);
        for (MatchSquad ms : squad) {
            Long playerId = ms.getPlayer().getId();
            PlayerMatchStat stat = statRepository.findByMatchIdAndPlayerId(matchId, playerId)
                .orElseGet(() -> {
                    Match match = matchRepository.findById(matchId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));
                    return PlayerMatchStat.builder()
                        .match(match)
                        .player(ms.getPlayer())
                        .build();
                });

            if (!"MANUAL".equals(stat.getSource())) {
                int goals = goalCounts.getOrDefault(playerId, 0L).intValue();
                int assists = assistCounts.getOrDefault(playerId, 0L).intValue();
                stat.setGoals(goals);
                stat.setAssists(assists);
                stat.setSource("EVENT_DERIVED");
                statRepository.save(stat);
            }
        }
    }

    // --- Squad sync ---

    @Transactional
    public void syncStatRowsToSquad(Long matchId) {
        Match match = matchRepository.findById(matchId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));

        List<MatchSquad> squad = matchSquadRepository.findByMatchIdWithPlayers(matchId);
        Set<Long> squadPlayerIds = squad.stream()
            .map(ms -> ms.getPlayer().getId())
            .collect(Collectors.toSet());

        List<PlayerMatchStat> existingStats = statRepository.findByMatchId(matchId);
        Set<Long> existingPlayerIds = existingStats.stream()
            .map(s -> s.getPlayer().getId())
            .collect(Collectors.toSet());

        // Create stat rows for new squad members
        for (MatchSquad ms : squad) {
            Long playerId = ms.getPlayer().getId();
            if (!existingPlayerIds.contains(playerId)) {
                PlayerMatchStat newStat = PlayerMatchStat.builder()
                    .match(match)
                    .player(ms.getPlayer())
                    .build();
                statRepository.save(newStat);
            }
        }

        // Delete stat rows for players no longer in squad
        for (PlayerMatchStat stat : existingStats) {
            Long playerId = stat.getPlayer().getId();
            if (!squadPlayerIds.contains(playerId)) {
                statRepository.deleteByMatchIdAndPlayerId(matchId, playerId);
            }
        }
    }

    // --- Reset ---

    @Transactional
    public StatsDto.StatRowResponse resetStatToEventDerived(Long matchId, Long statId) {
        PlayerMatchStat stat = statRepository.findById(statId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stat row not found"));

        if (!stat.getMatch().getId().equals(matchId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                "Stat row does not belong to match " + matchId);
        }

        stat.setSource("EVENT_DERIVED");
        statRepository.save(stat);

        recomputeGoalsAssistsFromEvents(matchId);

        return getStats(matchId).stream()
            .filter(r -> r.statId().equals(statId))
            .findFirst()
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                "Stat row not found after recompute"));
    }

    // --- Aggregate stats ---

    @Transactional(readOnly = true)
    public List<StatsDto.AggregateStatResponse> getAggregateStats(List<Long> tournamentIds, List<String> seasons) {
        // Convert empty lists to null: JPQL handles null via "IS NULL OR ... IN :param"
        // An empty (non-null) list in an IN-clause causes Hibernate to throw a SemanticException
        List<Long> safeTournamentIds = (tournamentIds != null && !tournamentIds.isEmpty()) ? tournamentIds : null;
        List<String> safeSeasons = (seasons != null && !seasons.isEmpty()) ? seasons : null;

        // Build a PER-PLAYER denominator map: playerId -> Σ(appsCount × gameDuration)
        // Each row from findPlayerTournamentApps: [playerId, tournamentId, gameDuration, appsCount]
        Map<Long, Long> denominatorByPlayer = new HashMap<>();
        for (Object[] row : statRepository.findPlayerTournamentApps(safeTournamentIds, safeSeasons)) {
            Long playerId = (Long) row[0];
            // row[2] is gameDuration (Integer from entity field), row[3] is appsCount (Long from COUNT)
            Object gameDurationRaw = row[2];
            Long appsCount = (Long) row[3];
            if (gameDurationRaw != null) {
                long gameDuration = ((Number) gameDurationRaw).longValue();
                if (gameDuration > 0) {
                    denominatorByPlayer.merge(playerId, appsCount * gameDuration, Long::sum);
                }
            }
        }

        return statRepository.findAggregateStats(safeTournamentIds, safeSeasons).stream()
                .map(row -> {
                    Long playerId = (Long) row[0];
                    long apps = (Long) row[2];
                    long mins = (Long) row[5];
                    Double minPerGame = apps > 0 ? (double) mins / apps : null;
                    Long denom = denominatorByPlayer.get(playerId);
                    Double pctMinutes = (denom != null && denom > 0)
                            ? Math.round((double) mins / denom * 100.0 * 10.0) / 10.0
                            : null;
                    return new StatsDto.AggregateStatResponse(
                            playerId, (String) row[1], apps, (Long) row[3], (Long) row[4], mins,
                            minPerGame != null ? Math.round(minPerGame * 10.0) / 10.0 : null,
                            pctMinutes);
                })
                .collect(Collectors.toList());
    }

    // 142 D-09/D-11: reuses getAggregateStats, the same counting query as the manager's
    // /api/stats?tournamentIds=, which has no active-player filter, so deactivated players are
    // counted and the two modes cannot disagree. Ranking stays client-side (rankPlayers).
    // The token route's 404 comes from TournamentService.requirePlayerInTournament (VIEW-21), which
    // runs first; this guard, like MatchService.findByTournamentId's, only covers a tournament
    // deleted between that check and this read.
    @Transactional(readOnly = true)
    public List<StatsDto.TopPerformerResponse> getTournamentTopPerformers(Long tournamentId) {
        if (!tournamentRepository.existsById(tournamentId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Tournament not found");
        }
        // null seasons, never an empty list (an empty IN list makes Hibernate throw).
        return getAggregateStats(List.of(tournamentId), null).stream()
                .filter(r -> r.goals() > 0 || r.assists() > 0)
                .map(r -> new StatsDto.TopPerformerResponse(
                        r.playerId(), r.playerName(), r.goals(), r.assists()))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StatsDto.PlayerPositionMinutesResponse> getPositionBreakdown(List<Long> tournamentIds, List<String> seasons) {
        // Convert empty lists to null: JPQL handles null via "IS NULL OR ... IN :param"
        List<Long> safeTournamentIds = (tournamentIds != null && !tournamentIds.isEmpty()) ? tournamentIds : null;
        List<String> safeSeasons = (seasons != null && !seasons.isEmpty()) ? seasons : null;
        List<Object[]> rows = statRepository.findPositionBreakdown(safeTournamentIds, safeSeasons);
        Map<Long, List<StatsDto.PositionMinuteResponse>> byPlayer = new LinkedHashMap<>();
        Map<Long, String> playerNames = new LinkedHashMap<>();
        for (Object[] row : rows) {
            Long pid = (Long) row[0];
            String name = (String) row[1];
            String pos = (String) row[2];
            long mins = (Long) row[3];
            playerNames.putIfAbsent(pid, name);
            byPlayer.computeIfAbsent(pid, k -> new ArrayList<>())
                    .add(new StatsDto.PositionMinuteResponse(pos, (int) mins));
        }
        return byPlayer.entrySet().stream()
                .map(e -> new StatsDto.PlayerPositionMinutesResponse(
                        e.getKey(), playerNames.get(e.getKey()), e.getValue()))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<String> getDistinctSeasons() {
        return tournamentRepository.findDistinctSeasons();
    }

    @Transactional(readOnly = true)
    public List<StatsDto.MatchBreakdownRowResponse> getPlayerStatBreakdown(
            Long playerId, List<Long> tournamentIds, List<String> seasons) {
        // Convert empty lists to null: JPQL handles null via "IS NULL OR ... IN :param"
        List<Long> safeTournamentIds = (tournamentIds != null && !tournamentIds.isEmpty()) ? tournamentIds : null;
        List<String> safeSeasons = (seasons != null && !seasons.isEmpty()) ? seasons : null;

        List<PlayerMatchStat> stats = (safeTournamentIds != null || safeSeasons != null)
                ? statRepository.findByPlayerIdWithMatchFilteredMulti(playerId, safeTournamentIds, safeSeasons)
                : statRepository.findByPlayerIdWithMatch(playerId);

        return stats.stream()
                .map(stat -> new StatsDto.MatchBreakdownRowResponse(
                        stat.getId(),
                        stat.getMatch().getId(),
                        stat.getMatch().getOpponent(),
                        stat.getMatch().getMatchDate().toString(),
                        stat.getGoals(),
                        stat.getAssists(),
                        stat.getMinutesPlayed(),
                        stat.getSource(),
                        stat.getPositionMinutes().stream()
                                .map(pm -> new StatsDto.PositionMinuteResponse(pm.getPosition(), pm.getMinutes()))
                                .collect(Collectors.toList())))
                .collect(Collectors.toList());
    }

    // --- Helpers ---

    private Match findMatchOrThrow(Long matchId) {
        return matchRepository.findById(matchId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));
    }

    private StatsDto.StatRowResponse toStatRowResponse(PlayerMatchStat stat) {
        List<StatsDto.PositionMinuteResponse> posMinutes = stat.getPositionMinutes().stream()
            .map(pm -> new StatsDto.PositionMinuteResponse(pm.getPosition(), pm.getMinutes()))
            .collect(Collectors.toList());

        return new StatsDto.StatRowResponse(
            stat.getId(),
            stat.getPlayer().getId(),
            stat.getPlayer().getName(),
            stat.getGoals(),
            stat.getAssists(),
            stat.getMinutesPlayed(),
            stat.getSource(),
            posMinutes);
    }
}
