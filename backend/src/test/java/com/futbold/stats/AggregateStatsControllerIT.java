package com.futbold.stats;

import com.futbold.match.Match;
import com.futbold.match.MatchRepository;
import com.futbold.match.MatchStatus;
import com.futbold.player.Player;
import com.futbold.player.PlayerRepository;
import com.futbold.tournament.Tournament;
import com.futbold.tournament.TournamentFormat;
import com.futbold.tournament.TournamentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Integration tests for AggregateStatsController.
 *
 * Verifies:
 * - Multi-tournament combined totals sum additively (no double-counting)
 * - One row per player across multiple selected tournaments
 * - PER-PLAYER weighted %Min (D-08): each player's %Min uses their own tournament distribution
 * - Min/Game = totalMins / totalApps (D-07)
 * - Season filter works consistently
 *
 * Fixture:
 *   T1: gameDuration=90, season="2024"
 *   T2: gameDuration=50, season="2024"
 *
 *   Player A: 1 app in T1 (90 min, 2 goals, 1 assist) + 1 app in T2 (25 min, 1 goal, 0 assists)
 *     combined: 2 apps, 3 goals, 1 assist, 115 mins
 *     %Min = 115 / (90 + 50) * 100 = 82.1
 *     Min/Game = 115 / 2 = 57.5
 *
 *   Player B: 1 app in T1 only (90 min, 0 goals, 2 assists)
 *     combined: 1 app, 0 goals, 2 assists, 90 mins
 *     %Min = 90 / 90 * 100 = 100.0
 *     Min/Game = 90 / 1 = 90.0
 *
 *   If a global denominator (90 + 50 = 140) were mistakenly applied to all players:
 *     Player B wrong %Min = 90 / 140 * 100 = 64.3  ← this regression is caught by asserting 100.0
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class AggregateStatsControllerIT {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16")
            .withDatabaseName("futbold_test")
            .withUsername("futbold")
            .withPassword("futbold");

    @DynamicPropertySource
    static void configureDataSource(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }

    @Autowired
    TestRestTemplate restTemplate;

    @Autowired
    PlayerRepository playerRepository;

    @Autowired
    TournamentRepository tournamentRepository;

    @Autowired
    MatchRepository matchRepository;

    @Autowired
    PlayerMatchStatRepository statRepository;

    @LocalServerPort
    int port;

    private Long t1Id;
    private Long t2Id;
    private Long playerAId;
    private Long playerBId;

    @BeforeEach
    void setUp() {
        // Clean up in reverse FK order
        statRepository.deleteAll();
        matchRepository.deleteAll();
        playerRepository.deleteAll();
        tournamentRepository.deleteAll();

        // Two tournaments with different gameDuration
        Tournament t1 = tournamentRepository.save(Tournament.builder()
                .name("Spring Cup 2024")
                .format(TournamentFormat.CUP)
                .season("2024")
                .gameDuration(90)
                .build());
        t1Id = t1.getId();

        Tournament t2 = tournamentRepository.save(Tournament.builder()
                .name("Mini League 2024")
                .format(TournamentFormat.LEAGUE)
                .season("2024")
                .gameDuration(50)
                .build());
        t2Id = t2.getId();

        // Two players
        Player playerA = playerRepository.save(Player.builder()
                .name("Player A")
                .jerseyNumber(10)
                .build());
        playerAId = playerA.getId();

        Player playerB = playerRepository.save(Player.builder()
                .name("Player B")
                .jerseyNumber(7)
                .build());
        playerBId = playerB.getId();

        // Match 1 in T1 (gameDuration=90)
        Match match1 = matchRepository.save(Match.builder()
                .tournament(t1)
                .matchDate(LocalDate.of(2024, 3, 1))
                .opponent("Team X")
                .status(MatchStatus.COMPLETED)
                .build());

        // Match 2 in T2 (gameDuration=50)
        Match match2 = matchRepository.save(Match.builder()
                .tournament(t2)
                .matchDate(LocalDate.of(2024, 4, 1))
                .opponent("Team Y")
                .status(MatchStatus.COMPLETED)
                .build());

        // Player A in Match 1 (T1): 90 min, 2 goals, 1 assist
        statRepository.save(PlayerMatchStat.builder()
                .match(match1)
                .player(playerA)
                .minutesPlayed(90)
                .goals(2)
                .assists(1)
                .source("MANUAL")
                .build());

        // Player A in Match 2 (T2): 25 min, 1 goal, 0 assists
        statRepository.save(PlayerMatchStat.builder()
                .match(match2)
                .player(playerA)
                .minutesPlayed(25)
                .goals(1)
                .assists(0)
                .source("MANUAL")
                .build());

        // Player B in Match 1 (T1) only: 90 min, 0 goals, 2 assists
        statRepository.save(PlayerMatchStat.builder()
                .match(match1)
                .player(playerB)
                .minutesPlayed(90)
                .goals(0)
                .assists(2)
                .source("MANUAL")
                .build());
    }

    private String statsUrl(String query) {
        return "http://localhost:" + port + "/api/stats" + (query != null ? "?" + query : "");
    }

    @Test
    void multiTournament_returnsCombinedTotalsWithOneRowPerPlayer() {
        String url = statsUrl("tournamentIds=" + t1Id + "&tournamentIds=" + t2Id);
        ResponseEntity<StatsDto.AggregateStatResponse[]> resp =
                restTemplate.getForEntity(url, StatsDto.AggregateStatResponse[].class);

        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        List<StatsDto.AggregateStatResponse> rows = List.of(resp.getBody());

        // Exactly one row per player — no double-counting
        assertThat(rows).hasSize(2);

        StatsDto.AggregateStatResponse rowA = rows.stream()
                .filter(r -> r.playerId().equals(playerAId))
                .findFirst()
                .orElseThrow(() -> new AssertionError("Player A not found in response"));

        StatsDto.AggregateStatResponse rowB = rows.stream()
                .filter(r -> r.playerId().equals(playerBId))
                .findFirst()
                .orElseThrow(() -> new AssertionError("Player B not found in response"));

        // --- Player A combined totals ---
        assertThat(rowA.appearances()).isEqualTo(2);
        assertThat(rowA.goals()).isEqualTo(3);
        assertThat(rowA.assists()).isEqualTo(1);
        assertThat(rowA.minutesPlayed()).isEqualTo(115);

        // Min/Game = 115 / 2 = 57.5
        assertThat(rowA.minPerGame()).isEqualTo(57.5);

        // Per-player weighted %Min for A: 115 / (1*90 + 1*50) * 100 = 115/140*100 = 82.1
        assertThat(rowA.pctMinutes()).isEqualTo(82.1);

        // --- Player B combined totals ---
        assertThat(rowB.appearances()).isEqualTo(1);
        assertThat(rowB.goals()).isEqualTo(0);
        assertThat(rowB.assists()).isEqualTo(2);
        assertThat(rowB.minutesPlayed()).isEqualTo(90);

        // Min/Game = 90 / 1 = 90.0
        assertThat(rowB.minPerGame()).isEqualTo(90.0);

        // Per-player weighted %Min for B: 90 / (1*90) * 100 = 100.0
        assertThat(rowB.pctMinutes()).isEqualTo(100.0);

        // Assert that the two players have DIFFERENT %Min values
        // (proves per-player denominators, not a shared global one)
        assertThat(rowA.pctMinutes()).isNotEqualTo(rowB.pctMinutes());

        // Regression check: global denominator would yield 90/140*100 = 64.3 for Player B
        // Our per-player implementation must NOT produce that
        assertThat(rowB.pctMinutes()).isNotEqualTo(64.3);
    }

    @Test
    void singleTournament_returnsOnlyPlayersInThatTournament() {
        // Only T2 — Player A is there, Player B is not
        String url = statsUrl("tournamentIds=" + t2Id);
        ResponseEntity<StatsDto.AggregateStatResponse[]> resp =
                restTemplate.getForEntity(url, StatsDto.AggregateStatResponse[].class);

        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        List<StatsDto.AggregateStatResponse> rows = List.of(resp.getBody());

        assertThat(rows).hasSize(1);
        assertThat(rows.get(0).playerId()).isEqualTo(playerAId);
        assertThat(rows.get(0).minutesPlayed()).isEqualTo(25);

        // %Min for A in T2 only: 25 / (1*50) * 100 = 50.0
        assertThat(rows.get(0).pctMinutes()).isEqualTo(50.0);
    }

    @Test
    void singleTournament_includesDeactivatedPlayer() {
        // 142 D-11 / TOUR-09: findAggregateStats has no active-player filter, so a deactivated
        // player's goals and assists stay in the tournament's rows. This pins that property.
        Player playerB = playerRepository.findById(playerBId).orElseThrow();
        playerB.setActive(false);
        playerRepository.save(playerB);
        assertThat(playerRepository.findById(playerBId).orElseThrow().isActive()).isFalse();

        ResponseEntity<StatsDto.AggregateStatResponse[]> resp = restTemplate.getForEntity(
                statsUrl("tournamentIds=" + t1Id), StatsDto.AggregateStatResponse[].class);

        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        StatsDto.AggregateStatResponse rowB = List.of(resp.getBody()).stream()
                .filter(r -> r.playerId().equals(playerBId))
                .findFirst()
                .orElseThrow(() -> new AssertionError("Deactivated Player B missing from /api/stats"));
        assertThat(rowB.assists()).isEqualTo(2);
        assertThat(rowB.goals()).isEqualTo(0);
    }

    @Test
    void seasonFilter_returnsCombinedTotalsForSeason() {
        String url = statsUrl("seasons=2024");
        ResponseEntity<StatsDto.AggregateStatResponse[]> resp =
                restTemplate.getForEntity(url, StatsDto.AggregateStatResponse[].class);

        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        List<StatsDto.AggregateStatResponse> rows = List.of(resp.getBody());

        // Both players have stats in 2024; no double-counting
        assertThat(rows).hasSize(2);

        StatsDto.AggregateStatResponse rowA = rows.stream()
                .filter(r -> r.playerId().equals(playerAId))
                .findFirst()
                .orElseThrow();

        // Player A: all stats in 2024 = same combined totals as multi-tournament query
        assertThat(rowA.appearances()).isEqualTo(2);
        assertThat(rowA.goals()).isEqualTo(3);
        assertThat(rowA.minutesPlayed()).isEqualTo(115);
    }

    @Test
    void noFilter_returnsAllPlayersUnfiltered() {
        String url = statsUrl(null);
        ResponseEntity<StatsDto.AggregateStatResponse[]> resp =
                restTemplate.getForEntity(url, StatsDto.AggregateStatResponse[].class);

        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(resp.getBody()).hasSize(2);
    }

    private String seasonsUrl() {
        return "http://localhost:" + port + "/api/stats/seasons";
    }

    /**
     * D-09/D-10 regression cover: a season list source that is joined through
     * PlayerMatchStat would silently omit a tournament with a real season and zero
     * imported stat rows. The season list must be sourced from tournaments.season —
     * a season exists because a tournament exists, not because a CSV was imported.
     */
    @Test
    void seasonWithTournamentButNoStats_appearsInSeasonList() {
        // A brand-new tournament carrying a season string, with no matches and no stat rows.
        tournamentRepository.save(Tournament.builder()
                .name("Statless Season Tournament")
                .format(TournamentFormat.LEAGUE)
                .season("2099-00")
                .build());

        ResponseEntity<String[]> resp = restTemplate.getForEntity(seasonsUrl(), String[].class);

        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(List.of(resp.getBody())).contains("2099-00");
    }
}
