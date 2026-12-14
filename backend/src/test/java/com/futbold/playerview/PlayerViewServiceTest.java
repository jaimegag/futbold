package com.futbold.playerview;

import com.futbold.match.EventType;
import com.futbold.match.Match;
import com.futbold.match.MatchEvent;
import com.futbold.match.MatchEventRepository;
import com.futbold.match.MatchRepository;
import com.futbold.player.Player;
import com.futbold.player.PlayerRepository;
import com.futbold.stats.PlayerMatchStat;
import com.futbold.stats.PlayerMatchStatRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.when;

/**
 * Regression test for getMatchHistory's per-match event grouping (Phase 148 WR-02): the events of
 * all the player's matches arrive from one query, and each match entry must keep only its own
 * match's events that involve the player. Plain MockitoExtension test on the fast
 * {@code ./mvnw -B test} path. It asserts which events land on which match, never how many
 * queries ran (148-CONTEXT D-12).
 */
@ExtendWith(MockitoExtension.class)
class PlayerViewServiceTest {

    @Mock PlayerAccessTokenRepository tokenRepository;
    @Mock PlayerRepository playerRepository;
    @Mock PlayerMatchStatRepository statRepository;
    @Mock MatchEventRepository matchEventRepository;
    @Mock MatchRepository matchRepository;

    @Test
    void getMatchHistory_keepsEachMatchsOwnEventsInvolvingThePlayer() {
        Player player = Player.builder().id(7L).name("Player Seven").build();
        Player teammate = Player.builder().id(8L).name("Player Eight").build();
        Match matchA = Match.builder().id(1L).opponent("Alpha FC").matchDate(LocalDate.of(2025, 3, 1)).build();
        Match matchB = Match.builder().id(2L).opponent("Beta FC").matchDate(LocalDate.of(2025, 3, 8)).build();

        PlayerMatchStat statB = PlayerMatchStat.builder().match(matchB).player(player).build();
        PlayerMatchStat statA = PlayerMatchStat.builder().match(matchA).player(player).build();
        when(statRepository.findByPlayerIdWithMatch(7L)).thenReturn(List.of(statB, statA));

        // Interleaved by minute across both matches, the way the batched query returns them.
        when(matchEventRepository.findByMatchIdInOrderByMinute(anyCollection())).thenReturn(List.of(
                event(matchA, EventType.GOAL, 10, player, null),
                event(matchB, EventType.YELLOW_CARD, 20, player, null),
                event(matchB, EventType.GOAL, 30, teammate, null),
                event(matchA, EventType.GOAL, 40, teammate, player),
                event(matchB, EventType.SUBSTITUTION, 50, teammate, null)));

        PlayerViewDto.MatchHistoryResponse result = service().getMatchHistory(player);

        assertThat(result.matches()).extracting(PlayerViewDto.MatchEntry::matchId).containsExactly(2L, 1L);
        assertThat(result.matches().get(0).events()).containsExactly(
                new PlayerViewDto.MatchEventEntry("YELLOW_CARD", 20));
        assertThat(result.matches().get(1).events()).containsExactly(
                new PlayerViewDto.MatchEventEntry("GOAL", 10),
                new PlayerViewDto.MatchEventEntry("GOAL", 40));
    }

    private PlayerViewService service() {
        return new PlayerViewService(tokenRepository, playerRepository, statRepository,
                matchEventRepository, matchRepository);
    }

    private static MatchEvent event(Match match, EventType type, int minute, Player scorer, Player assist) {
        return MatchEvent.builder()
                .match(match).eventType(type).minute(minute).player(scorer).assistPlayer(assist).build();
    }
}
