package com.futbold.playerview;

import com.futbold.match.Match;
import com.futbold.match.MatchEvent;
import com.futbold.match.MatchEventRepository;
import com.futbold.match.MatchRepository;
import com.futbold.match.MatchStatus;
import com.futbold.player.Player;
import com.futbold.player.PlayerRepository;
import com.futbold.stats.PlayerMatchPositionMinute;
import com.futbold.stats.PlayerMatchStat;
import com.futbold.stats.PlayerMatchStatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlayerViewService {

    private final PlayerAccessTokenRepository tokenRepository;
    private final PlayerRepository playerRepository;
    private final PlayerMatchStatRepository statRepository;
    private final MatchEventRepository matchEventRepository;
    private final MatchRepository matchRepository;

    public Player getPlayerById(Long playerId) {
        return playerRepository.findById(playerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found: " + playerId));
    }

    @Transactional
    public PlayerAccessToken generateToken(Long playerId) {
        Player player = playerRepository.findById(playerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Player not found: " + playerId));

        tokenRepository.deleteByPlayerId(playerId);
        tokenRepository.flush();

        PlayerAccessToken token = PlayerAccessToken.builder()
                .player(player)
                .token(UUID.randomUUID())
                .expiresAt(LocalDateTime.now().plusYears(1))
                .build();

        return tokenRepository.save(token);
    }

    @Transactional(readOnly = true)
    public Optional<PlayerAccessToken> getExistingToken(Long playerId) {
        return tokenRepository.findByPlayerId(playerId);
    }

    @Transactional(readOnly = true)
    public PlayerViewDto.StatsResponse getPlayerStats(Player player, List<Long> tournamentIds, List<String> seasons) {
        // Convert empty lists to null: JPQL handles null via "IS NULL OR ... IN :param"
        List<Long> safeTournamentIds = (tournamentIds != null && !tournamentIds.isEmpty()) ? tournamentIds : null;
        List<String> safeSeasons = (seasons != null && !seasons.isEmpty()) ? seasons : null;

        List<PlayerMatchStat> stats = (safeTournamentIds != null || safeSeasons != null)
                ? statRepository.findByPlayerIdWithMatchFilteredMulti(player.getId(), safeTournamentIds, safeSeasons)
                : statRepository.findByPlayerIdWithMatch(player.getId());

        long appearances = stats.size();
        long goals = stats.stream().mapToLong(PlayerMatchStat::getGoals).sum();
        long assists = stats.stream().mapToLong(PlayerMatchStat::getAssists).sum();
        long minutesPlayed = stats.stream().mapToLong(PlayerMatchStat::getMinutesPlayed).sum();

        // Aggregate position minutes across all matches
        Map<String, Integer> positionMap = new LinkedHashMap<>();
        for (PlayerMatchStat stat : stats) {
            for (PlayerMatchPositionMinute pm : stat.getPositionMinutes()) {
                positionMap.merge(pm.getPosition(), pm.getMinutes(), Integer::sum);
            }
        }

        List<PlayerViewDto.PositionMinute> positionBreakdown = positionMap.entrySet().stream()
                .map(e -> new PlayerViewDto.PositionMinute(e.getKey(), e.getValue()))
                .collect(Collectors.toList());

        PlayerViewDto.PlayerInfo playerInfo = new PlayerViewDto.PlayerInfo(
                player.getId(), player.getName(), player.getJerseyNumber(), player.getPhotoUrl());

        return new PlayerViewDto.StatsResponse(playerInfo, appearances, goals, assists, minutesPlayed, positionBreakdown);
    }

    @Transactional(readOnly = true)
    public PlayerViewDto.MatchHistoryResponse getMatchHistory(Player player) {
        Long playerId = player.getId();

        // Fetch all stat rows for this player (already ordered by matchDate DESC via existing query)
        List<PlayerMatchStat> stats = statRepository.findByPlayerIdWithMatch(playerId);

        // One events query for all of the player's matches; a player with no matches runs none
        Map<Long, List<MatchEvent>> eventsByMatch = Map.of();
        if (!stats.isEmpty()) {
            List<Long> matchIds = stats.stream()
                    .map(s -> s.getMatch().getId())
                    .distinct()
                    .collect(Collectors.toList());
            eventsByMatch = matchEventRepository.findByMatchIdInOrderByMinute(matchIds).stream()
                    .collect(Collectors.groupingBy(e -> e.getMatch().getId()));
        }

        List<PlayerViewDto.MatchEntry> matchEntries = new ArrayList<>();
        for (PlayerMatchStat stat : stats) {
            Match match = stat.getMatch();

            // Compute result string
            String result = computeResult(match);

            // Position minutes for this match
            List<PlayerViewDto.PositionMinute> positionMinutes = stat.getPositionMinutes().stream()
                    .map(pm -> new PlayerViewDto.PositionMinute(pm.getPosition(), pm.getMinutes()))
                    .collect(Collectors.toList());

            // Events involving this player in this match
            List<MatchEvent> allEvents = eventsByMatch.getOrDefault(match.getId(), List.of());
            List<PlayerViewDto.MatchEventEntry> playerEvents = allEvents.stream()
                    .filter(e -> isPlayerInvolved(e, playerId))
                    .map(e -> new PlayerViewDto.MatchEventEntry(e.getEventType().name(), e.getMinute()))
                    .collect(Collectors.toList());

            matchEntries.add(new PlayerViewDto.MatchEntry(
                    match.getId(),
                    match.getMatchDate().toString(),
                    match.getOpponent(),
                    result,
                    match.getGoalsFor(),
                    match.getGoalsAgainst(),
                    match.getPenaltyFor(),
                    match.getPenaltyAgainst(),
                    stat.getGoals(),
                    stat.getAssists(),
                    stat.getMinutesPlayed(),
                    positionMinutes,
                    playerEvents
            ));
        }

        PlayerViewDto.PlayerInfo playerInfo = new PlayerViewDto.PlayerInfo(
                player.getId(), player.getName(), player.getJerseyNumber(), player.getPhotoUrl());

        return new PlayerViewDto.MatchHistoryResponse(playerInfo, matchEntries);
    }

    private String computeResult(Match match) {
        if (match.getStatus() != MatchStatus.COMPLETED) return null;
        if (match.getGoalsFor() == null || match.getGoalsAgainst() == null) {
            return null;
        }
        int gf = match.getGoalsFor();
        int ga = match.getGoalsAgainst();
        if (gf != ga) return gf > ga ? "W" : "L";
        // Regulation tied — check penalty shootout
        if (match.getPenaltyFor() != null && match.getPenaltyAgainst() != null
                && !match.getPenaltyFor().equals(match.getPenaltyAgainst())) {
            return match.getPenaltyFor() > match.getPenaltyAgainst() ? "W" : "L";
        }
        return "D";
    }

    private boolean isPlayerInvolved(MatchEvent event, Long playerId) {
        return (event.getPlayer() != null && playerId.equals(event.getPlayer().getId()))
                || (event.getAssistPlayer() != null && playerId.equals(event.getAssistPlayer().getId()))
                || (event.getPlayerOut() != null && playerId.equals(event.getPlayerOut().getId()));
    }
}
