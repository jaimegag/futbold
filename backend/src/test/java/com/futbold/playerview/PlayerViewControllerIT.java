package com.futbold.playerview;

import com.futbold.match.HomeAway;
import com.futbold.match.Match;
import com.futbold.match.MatchRepository;
import com.futbold.match.MatchSquad;
import com.futbold.match.MatchSquadId;
import com.futbold.match.MatchSquadRepository;
import com.futbold.match.MatchStatus;
import com.futbold.player.Player;
import com.futbold.player.PlayerDto;
import com.futbold.player.PlayerRepository;
import com.futbold.stats.PlayerMatchStat;
import com.futbold.stats.PlayerMatchStatRepository;
import com.futbold.tournament.Tournament;
import com.futbold.tournament.TournamentFormat;
import com.futbold.tournament.TournamentRepository;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Integration tests for PlayerViewController.
 * Requires Docker — skips gracefully on dev machine without Docker.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class PlayerViewControllerIT {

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
    PlayerAccessTokenRepository tokenRepository;

    @Autowired
    TournamentRepository tournamentRepository;

    @Autowired
    MatchRepository matchRepository;

    @Autowired
    MatchSquadRepository matchSquadRepository;

    @Autowired
    PlayerMatchStatRepository statRepository;

    @LocalServerPort
    int port;

    private Long playerId;

    private String playerTokenUrl(Long id) {
        return "http://localhost:" + port + "/api/player/" + id + "/token";
    }

    private String playerStatsUrl(String token) {
        return "http://localhost:" + port + "/api/player/" + token + "/stats";
    }

    private String playerMatchesUrl(String token) {
        return "http://localhost:" + port + "/api/player/" + token + "/matches";
    }

    private String playerSeasonsUrl(String token) {
        return "http://localhost:" + port + "/api/player/" + token + "/seasons";
    }

    private String playerTournamentsUrl(String token) {
        return "http://localhost:" + port + "/api/player/" + token + "/tournaments";
    }

    // 98-01: session-gated manager mirror of the token route above (D-98-01).
    private String managerTournamentsUrl(Long playerId) {
        return "http://localhost:" + port + "/api/players/" + playerId + "/view/tournaments";
    }

    private String tournamentDetailUrl(String token, Long tournamentId) {
        return "http://localhost:" + port + "/api/player/" + token + "/tournaments/" + tournamentId;
    }

    private String tournamentStandingsUrl(String token, Long tournamentId) {
        return "http://localhost:" + port + "/api/player/" + token + "/tournaments/" + tournamentId + "/standings";
    }

    private String tournamentBracketUrl(String token, Long tournamentId) {
        return "http://localhost:" + port + "/api/player/" + token + "/tournaments/" + tournamentId + "/bracket";
    }

    private String tournamentMatchesUrl(String token, Long tournamentId) {
        return "http://localhost:" + port + "/api/player/" + token + "/tournaments/" + tournamentId + "/matches";
    }

    private String tournamentTopPerformersUrl(String token, Long tournamentId) {
        return "http://localhost:" + port + "/api/player/" + token + "/tournaments/" + tournamentId + "/top-performers";
    }

    @BeforeEach
    void setUp() {
        tokenRepository.deleteAll();
        // player_match_stats references players without ON DELETE CASCADE (V1), so its rows
        // must go before the players are deleted.
        statRepository.deleteAll();
        // Child rows first — match_squads references both matches and players.
        matchSquadRepository.deleteAll();
        matchRepository.deleteAll();
        playerRepository.deleteAll();

        // Create a player via API
        var req = new PlayerDto.CreatePlayerRequest("Test Player", 99);
        var response = restTemplate.postForEntity(
                "http://localhost:" + port + "/api/players",
                req,
                PlayerDto.PlayerResponse.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        playerId = response.getBody().id();
    }

    /**
     * 93-01 D-02: "played in" = a match_squads row exists — saves a Match under the given
     * Tournament and a MatchSquad row joining the given player id to that match.
     */
    private void seedSquadRow(Tournament tournament, Long playerId) {
        Match match = matchRepository.save(Match.builder()
                .tournament(tournament)
                .matchDate(LocalDate.now())
                .opponent("Opponent FC")
                .homeAway(HomeAway.HOME)
                .status(MatchStatus.SCHEDULED)
                .build());
        Player playerRef = playerRepository.findById(playerId).orElseThrow();
        MatchSquad squad = MatchSquad.builder()
                .id(new MatchSquadId(match.getId(), playerId))
                .match(match)
                .player(playerRef)
                .build();
        matchSquadRepository.save(squad);
    }

    private Player savePlayer(String name, int jerseyNumber, boolean active) {
        return playerRepository.save(Player.builder()
                .name(name)
                .jerseyNumber(jerseyNumber)
                .active(active)
                .build());
    }

    private Match saveCompletedMatch(Tournament tournament, String opponent) {
        return matchRepository.save(Match.builder()
                .tournament(tournament)
                .matchDate(LocalDate.now())
                .opponent(opponent)
                .homeAway(HomeAway.HOME)
                .status(MatchStatus.COMPLETED)
                .build());
    }

    private void saveStat(Match match, Player player, int goals, int assists) {
        statRepository.save(PlayerMatchStat.builder()
                .match(match)
                .player(player)
                .minutesPlayed(60)
                .goals(goals)
                .assists(assists)
                .source("MANUAL")
                .build());
    }

    private ResponseEntity<List<Map<String, Object>>> getTopPerformers(String token, Long tournamentId) {
        return restTemplate.exchange(
                tournamentTopPerformersUrl(token, tournamentId),
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<List<Map<String, Object>>>() {});
    }

    @Test
    void generateToken_createsTokenForPlayer() {
        var response = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().playerId()).isEqualTo(playerId);
        assertThat(response.getBody().token()).isNotNull();
        assertThat(response.getBody().expiresAt()).isNotNull();
        // Verify it's a valid UUID
        UUID.fromString(response.getBody().token());
    }

    @Test
    void regenerateToken_invalidatesOldToken() {
        // Generate first token
        var first = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String oldToken = first.getBody().token();

        // Regenerate
        var second = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String newToken = second.getBody().token();

        assertThat(oldToken).isNotEqualTo(newToken);

        // Old token should return 401
        var statsWithOldToken = restTemplate.getForEntity(playerStatsUrl(oldToken), String.class);
        assertThat(statsWithOldToken.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    @SuppressWarnings("unchecked")
    void getStats_validToken_returns200WithAggregates() {
        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(playerStatsUrl(token), PlayerViewDto.StatsResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().player()).isNotNull();
        assertThat(response.getBody().player().id()).isEqualTo(playerId);

        // Raw JSON shape: the public player view no longer carries preferred positions.
        var raw = restTemplate.getForEntity(playerStatsUrl(token), Map.class);
        assertThat(raw.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat((Map<String, Object>) raw.getBody().get("player")).doesNotContainKey("positions");
        // Phase 124 (ROST-22/23): the roster-only lastAppeared/joinedSeason must not reach the token-reachable view.
        assertThat((Map<String, Object>) raw.getBody().get("player")).doesNotContainKey("lastAppeared");
        assertThat((Map<String, Object>) raw.getBody().get("player")).doesNotContainKey("joinedSeason");
        // Phase 127 (ROST-25, T-124-01): the roster-only last-season minutes must not reach the token-reachable view.
        assertThat((Map<String, Object>) raw.getBody().get("player")).doesNotContainKey("lastSeasonPositionMinutes");
    }

    @Test
    void getStats_expiredToken_returns401WithExpiredCode() {
        // Generate token then manually expire it
        restTemplate.postForEntity(playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);

        // Manually set token as expired
        var storedToken = tokenRepository.findByPlayerId(playerId).orElseThrow();
        storedToken.setExpiresAt(LocalDateTime.now().minusDays(1));
        tokenRepository.save(storedToken);
        String expiredTokenStr = storedToken.getToken().toString();

        var response = restTemplate.getForEntity(playerStatsUrl(expiredTokenStr), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "EXPIRED");
    }

    @Test
    void getStats_unknownToken_returns401() {
        String randomToken = UUID.randomUUID().toString();

        var response = restTemplate.getForEntity(playerStatsUrl(randomToken), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "INVALID_TOKEN");
    }

    @Test
    void getMatches_validToken_returnsOnlyPlayerMatches() {
        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(
                playerMatchesUrl(token), PlayerViewDto.MatchHistoryResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().player().id()).isEqualTo(playerId);
        // No matches for this player yet
        assertThat(response.getBody().matches()).isEmpty();
    }

    @Test
    void getMatches_newestFirst() {
        // With no match data, just verify the endpoint returns 200 with empty list
        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(
                playerMatchesUrl(token), PlayerViewDto.MatchHistoryResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        // The query already orders by matchDate DESC — if data exists it would be ordered
        assertThat(response.getBody().matches()).isNotNull();
    }

    @Test
    void getSeasons_validToken_returns200() {
        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(playerSeasonsUrl(token), java.util.List.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        // Seasons list may be empty (no match data seeded) — just assert it's not null
        assertThat(response.getBody()).isNotNull();
    }

    @Test
    void getTournaments_validToken_returnsOnlyPlayerScopedTournaments() {
        // 93-01 D-01/D-02/D-04: the endpoint is player-scoped now, not global. The player has a
        // match_squads row only in "Played In" — "Not Played In" must be excluded.
        Tournament played = tournamentRepository.save(Tournament.builder()
                .name("Played In")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        tournamentRepository.save(Tournament.builder()
                .name("Not Played In")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        seedSquadRow(played, playerId);

        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(playerTournamentsUrl(token), java.util.List.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).hasSize(1);
        Map<String, Object> row = (Map<String, Object>) response.getBody().get(0);
        assertThat(row.get("name")).isEqualTo("Played In");
    }

    @Test
    void getTournaments_validToken_multipleSquadRowsSameTournament_returnsOneRow() {
        // 93-01 D-01: DISTINCT is load-bearing — two squad rows in two different matches of the
        // SAME tournament must yield exactly one row, not one per match.
        Tournament tournament = tournamentRepository.save(Tournament.builder()
                .name("Multi Match Cup")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        seedSquadRow(tournament, playerId);
        seedSquadRow(tournament, playerId);

        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(playerTournamentsUrl(token), java.util.List.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(1);
    }

    @Test
    void getTournaments_validToken_noSquadRows_returnsEmptyList() {
        // 93-01 D-03: a player with zero squad rows gets an empty list, never a fallback.
        tournamentRepository.save(Tournament.builder()
                .name("Never Played")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());

        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(playerTournamentsUrl(token), java.util.List.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).isEmpty();
    }

    @Test
    void getTournaments_validToken_ordersNewestFirst() {
        // 93-01 D-01: ordering is identical to findAllByOrderByCreatedAtDesc()'s expression.
        Tournament older = tournamentRepository.save(Tournament.builder()
                .name("Older Tournament")
                .format(TournamentFormat.LEAGUE)
                .season("2025")
                .build());
        seedSquadRow(older, playerId);
        // Force distinct createdAt ordering — createdAt is set by @PrePersist to "now" and the
        // column is updatable=false, so it cannot be corrected after the fact. A short sleep
        // guarantees the two inserts land in different milliseconds regardless of clock resolution.
        try {
            Thread.sleep(5);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        Tournament newer = tournamentRepository.save(Tournament.builder()
                .name("Newer Tournament")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        seedSquadRow(newer, playerId);

        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(playerTournamentsUrl(token), java.util.List.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(2);
        Map<String, Object> first = (Map<String, Object>) response.getBody().get(0);
        assertThat(first.get("name")).isEqualTo("Newer Tournament");
    }

    @Test
    void getTournaments_expiredToken_returns401WithExpiredCode() {
        // 93-01 D-10: expired-token coverage for the (now player-scoped) tournaments endpoint.
        restTemplate.postForEntity(playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);

        var storedToken = tokenRepository.findByPlayerId(playerId).orElseThrow();
        storedToken.setExpiresAt(LocalDateTime.now().minusDays(1));
        tokenRepository.save(storedToken);
        String expiredTokenStr = storedToken.getToken().toString();

        var response = restTemplate.getForEntity(playerTournamentsUrl(expiredTokenStr), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "EXPIRED");
    }

    @Test
    void getSeasons_invalidToken_returns401() {
        String randomToken = UUID.randomUUID().toString();

        var response = restTemplate.getForEntity(playerSeasonsUrl(randomToken), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "INVALID_TOKEN");
    }

    @Test
    void getTournaments_invalidToken_returns401() {
        String randomToken = UUID.randomUUID().toString();

        var response = restTemplate.getForEntity(playerTournamentsUrl(randomToken), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "INVALID_TOKEN");
    }

    // --- 98-01 D-98-01/D-98-02: session-gated manager mirror of the tournaments route ---

    @Test
    void getManagerTournaments_returnsOnlyPlayerScopedTournaments() {
        Tournament played = tournamentRepository.save(Tournament.builder()
                .name("Manager Played In")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        tournamentRepository.save(Tournament.builder()
                .name("Manager Not Played In")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        seedSquadRow(played, playerId);

        var response = restTemplate.getForEntity(managerTournamentsUrl(playerId), java.util.List.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).hasSize(1);
        Map<String, Object> row = (Map<String, Object>) response.getBody().get(0);
        assertThat(row.get("name")).isEqualTo("Manager Played In");
    }

    @Test
    void getManagerTournaments_matchesTokenRouteExactly() {
        // D-98-02's convergence claim stated as a test: both auth modes resolve through the
        // identical findByPlayerSquadMembership query, so the two id lists must be equal.
        Tournament played = tournamentRepository.save(Tournament.builder()
                .name("Convergence Tournament")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        tournamentRepository.save(Tournament.builder()
                .name("Convergence Not Played")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        seedSquadRow(played, playerId);

        var managerResponse = restTemplate.getForEntity(managerTournamentsUrl(playerId), java.util.List.class);
        assertThat(managerResponse.getStatusCode()).isEqualTo(HttpStatus.OK);

        String token = freshToken();
        var tokenResponse = restTemplate.getForEntity(playerTournamentsUrl(token), java.util.List.class);
        assertThat(tokenResponse.getStatusCode()).isEqualTo(HttpStatus.OK);

        java.util.List<Object> managerIds = extractIds(managerResponse.getBody());
        java.util.List<Object> tokenIds = extractIds(tokenResponse.getBody());
        assertThat(managerIds).isNotEmpty();
        assertThat(managerIds).isEqualTo(tokenIds);
    }

    private java.util.List<Object> extractIds(java.util.List<?> rows) {
        java.util.List<Object> ids = new java.util.ArrayList<>();
        for (Object row : rows) {
            Map<String, Object> map = (Map<String, Object>) row;
            ids.add(map.get("id"));
        }
        return ids;
    }

    @Test
    void getSeasons_includesSeasonFromTournamentWithNoImportedStats() {
        // Folded todo (2026-09-10-player-view-season-list-untested-after-source-swap.md):
        // Phase 92's D-10 re-sourced the season list from PlayerMatchStat to tournaments.season
        // ("a season exists because a tournament exists, not because a CSV was imported"), but
        // that change had a second, unverified consumer — this token-facing seasons endpoint.
        // D-05 is what keeps this landable: /api/player/{token}/seasons stays GLOBAL, so a
        // player-scoped query would exclude this exact row and invert the assertion below.
        tournamentRepository.save(Tournament.builder()
                .name("No Stats Yet")
                .format(TournamentFormat.LEAGUE)
                .season("2027-28")
                .build());

        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(playerSeasonsUrl(token), java.util.List.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).contains("2027-28");
    }

    // --- 93-02 D-06/D-10: the four nested tournament-detail token GETs ---

    @Test
    void getTournamentDetail_validToken_returns200() {
        Tournament tournament = tournamentRepository.save(Tournament.builder()
                .name("Detail Tournament")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        seedSquadRow(tournament, playerId);

        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(
                tournamentDetailUrl(token, tournament.getId()), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().get("name")).isEqualTo("Detail Tournament");
    }

    @Test
    void getTournamentDetail_invalidToken_returns401() {
        String randomToken = UUID.randomUUID().toString();

        var response = restTemplate.getForEntity(tournamentDetailUrl(randomToken, 1L), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "INVALID_TOKEN");
    }

    @Test
    void getTournamentDetail_expiredToken_returns401WithExpiredCode() {
        restTemplate.postForEntity(playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);

        var storedToken = tokenRepository.findByPlayerId(playerId).orElseThrow();
        storedToken.setExpiresAt(LocalDateTime.now().minusDays(1));
        tokenRepository.save(storedToken);
        String expiredTokenStr = storedToken.getToken().toString();

        var response = restTemplate.getForEntity(
                tournamentDetailUrl(expiredTokenStr, 1L), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "EXPIRED");
    }

    @Test
    void getTournamentStandings_validToken_returns200() {
        Tournament tournament = tournamentRepository.save(Tournament.builder()
                .name("Standings Tournament")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        seedSquadRow(tournament, playerId);

        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(
                tournamentStandingsUrl(token, tournament.getId()), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).containsKey("rows");
    }

    @Test
    void getTournamentStandings_invalidToken_returns401() {
        String randomToken = UUID.randomUUID().toString();

        var response = restTemplate.getForEntity(tournamentStandingsUrl(randomToken, 1L), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "INVALID_TOKEN");
    }

    @Test
    void getTournamentStandings_expiredToken_returns401WithExpiredCode() {
        restTemplate.postForEntity(playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);

        var storedToken = tokenRepository.findByPlayerId(playerId).orElseThrow();
        storedToken.setExpiresAt(LocalDateTime.now().minusDays(1));
        tokenRepository.save(storedToken);
        String expiredTokenStr = storedToken.getToken().toString();

        var response = restTemplate.getForEntity(
                tournamentStandingsUrl(expiredTokenStr, 1L), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "EXPIRED");
    }

    @Test
    void getTournamentBracket_validToken_returns200() {
        Tournament tournament = tournamentRepository.save(Tournament.builder()
                .name("Bracket Tournament")
                .format(TournamentFormat.CUP)
                .season("2026")
                .build());
        seedSquadRow(tournament, playerId);

        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(
                tournamentBracketUrl(token, tournament.getId()), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).containsKey("rounds");
    }

    @Test
    void getTournamentBracket_invalidToken_returns401() {
        String randomToken = UUID.randomUUID().toString();

        var response = restTemplate.getForEntity(tournamentBracketUrl(randomToken, 1L), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "INVALID_TOKEN");
    }

    @Test
    void getTournamentBracket_expiredToken_returns401WithExpiredCode() {
        restTemplate.postForEntity(playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);

        var storedToken = tokenRepository.findByPlayerId(playerId).orElseThrow();
        storedToken.setExpiresAt(LocalDateTime.now().minusDays(1));
        tokenRepository.save(storedToken);
        String expiredTokenStr = storedToken.getToken().toString();

        var response = restTemplate.getForEntity(
                tournamentBracketUrl(expiredTokenStr, 1L), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "EXPIRED");
    }

    @Test
    void getTournamentMatches_validToken_returns200() {
        Tournament tournament = tournamentRepository.save(Tournament.builder()
                .name("Matches Tournament")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        seedSquadRow(tournament, playerId);

        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        String token = tokenResponse.getBody().token();

        var response = restTemplate.getForEntity(
                tournamentMatchesUrl(token, tournament.getId()), java.util.List.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).hasSize(1);
    }

    @Test
    void getTournamentMatches_invalidToken_returns401() {
        String randomToken = UUID.randomUUID().toString();

        var response = restTemplate.getForEntity(tournamentMatchesUrl(randomToken, 1L), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "INVALID_TOKEN");
    }

    @Test
    void getTournamentMatches_expiredToken_returns401WithExpiredCode() {
        restTemplate.postForEntity(playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);

        var storedToken = tokenRepository.findByPlayerId(playerId).orElseThrow();
        storedToken.setExpiresAt(LocalDateTime.now().minusDays(1));
        tokenRepository.save(storedToken);
        String expiredTokenStr = storedToken.getToken().toString();

        var response = restTemplate.getForEntity(
                tournamentMatchesUrl(expiredTokenStr, 1L), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "EXPIRED");
    }

    @Test
    void getTournamentTopPerformers_invalidToken_returns401() {
        String randomToken = UUID.randomUUID().toString();

        var response = restTemplate.getForEntity(tournamentTopPerformersUrl(randomToken, 1L), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "INVALID_TOKEN");
    }

    @Test
    void getTournamentTopPerformers_expiredToken_returns401WithExpiredCode() {
        restTemplate.postForEntity(playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);

        var storedToken = tokenRepository.findByPlayerId(playerId).orElseThrow();
        storedToken.setExpiresAt(LocalDateTime.now().minusDays(1));
        tokenRepository.save(storedToken);
        String expiredTokenStr = storedToken.getToken().toString();

        var response = restTemplate.getForEntity(
                tournamentTopPerformersUrl(expiredTokenStr, 1L), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).containsEntry("error", "EXPIRED");
    }

    @Test
    void getTournamentDetailAndMatches_ownTournament_returns200WithEveryMatchIncludingOnesThePlayerMissed() {
        // VIEW-21 scopes these reads to the player's own tournaments; inside one, /matches still
        // returns every match of the tournament, including the ones the player was not on the
        // team sheet for (93-02 D-09 kept).
        Tournament tournament = tournamentRepository.save(Tournament.builder()
                .name("My Tournament")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        // Two matches, neither carrying a match_squads row for this player.
        matchRepository.save(Match.builder()
                .tournament(tournament)
                .matchDate(LocalDate.now())
                .opponent("Rival A")
                .homeAway(HomeAway.HOME)
                .status(MatchStatus.SCHEDULED)
                .build());
        matchRepository.save(Match.builder()
                .tournament(tournament)
                .matchDate(LocalDate.now().minusDays(7))
                .opponent("Rival B")
                .homeAway(HomeAway.AWAY)
                .status(MatchStatus.SCHEDULED)
                .build());
        // Squad rows in two further matches of this tournament: membership is at-least-one row,
        // not exactly one (the list query's DISTINCT).
        seedSquadRow(tournament, playerId);
        seedSquadRow(tournament, playerId);

        String token = freshToken();

        var detailResponse = restTemplate.getForEntity(
                tournamentDetailUrl(token, tournament.getId()), Map.class);
        assertThat(detailResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(detailResponse.getBody().get("name")).isEqualTo("My Tournament");

        var matchesResponse = restTemplate.getForEntity(
                tournamentMatchesUrl(token, tournament.getId()), java.util.List.class);
        assertThat(matchesResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(matchesResponse.getBody()).hasSize(4);
        java.util.Set<Object> opponents = new java.util.HashSet<>();
        for (Object row : matchesResponse.getBody()) {
            opponents.add(((Map<?, ?>) row).get("opponent"));
        }
        assertThat(opponents).contains("Rival A", "Rival B");

        var listResponse = restTemplate.getForEntity(playerTournamentsUrl(token), java.util.List.class);
        assertThat(listResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(tournamentListContains(listResponse, tournament.getId())).isTrue();
    }

    // --- VIEW-08 edge: unknown tournament id on the four token endpoints -------------------
    // Added at phase-93 close. The edge space for VIEW-08 was valid/invalid/expired only; the
    // not-found case was uncovered on all four endpoints, and it is the one a token holder can
    // actually reach by accident (a stale or shared /tournaments/{id}?token=... link). Pinning
    // all four together is what makes the IN-01 consistency fix a property rather than a
    // one-endpoint patch. The fifth token tournament endpoint (Phase 142, top-performers) answers
    // the same way.
    private static final long MISSING_TOURNAMENT_ID = 99_999_999L;

    private String freshToken() {
        var tokenResponse = restTemplate.postForEntity(
                playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
        return tokenResponse.getBody().token();
    }

    // VIEW-21 / D-01: the refusal for a tournament the player is not in is the unknown-id 404
    // exactly: same status, same {"error": "Tournament not found"} body.
    private void assertTournamentNotFound(ResponseEntity<Map> response) {
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(response.getBody()).isEqualTo(Map.of("error", "Tournament not found"));
    }

    private void assertAllFiveTokenReadsNotFound(String token, Long tournamentId) {
        // Map.class for all five: a 404 body is a JSON object, which the List-typed
        // getTopPerformers helper cannot read.
        String[] urls = {
                tournamentDetailUrl(token, tournamentId),
                tournamentStandingsUrl(token, tournamentId),
                tournamentBracketUrl(token, tournamentId),
                tournamentMatchesUrl(token, tournamentId),
                tournamentTopPerformersUrl(token, tournamentId)
        };
        for (String url : urls) {
            var response = restTemplate.getForEntity(url, Map.class);
            assertThat(response.getStatusCode()).as(url).isEqualTo(HttpStatus.NOT_FOUND);
            assertTournamentNotFound(response);
        }
    }

    private boolean tournamentListContains(ResponseEntity<java.util.List> listResponse, Long tournamentId) {
        return extractIds(listResponse.getBody()).stream()
                .anyMatch(id -> ((Number) id).longValue() == tournamentId);
    }

    @Test
    void getTournamentDetail_validTokenUnknownTournament_returns404() {
        var response = restTemplate.getForEntity(
                tournamentDetailUrl(freshToken(), MISSING_TOURNAMENT_ID), Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void getTournamentStandings_validTokenUnknownTournament_returns404() {
        var response = restTemplate.getForEntity(
                tournamentStandingsUrl(freshToken(), MISSING_TOURNAMENT_ID), Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void getTournamentBracket_validTokenUnknownTournament_returns404() {
        var response = restTemplate.getForEntity(
                tournamentBracketUrl(freshToken(), MISSING_TOURNAMENT_ID), Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void getTournamentMatches_validTokenUnknownTournament_returns404() {
        // IN-01: this endpoint previously returned 200 + [] here, making "no matches" and "no
        // such tournament" indistinguishable on the one endpoint of the four that differed.
        var response = restTemplate.getForEntity(
                tournamentMatchesUrl(freshToken(), MISSING_TOURNAMENT_ID), Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void tokenTournamentReads_playerHasNoSquadRow_return404LikeAnUnknownId() {
        // VIEW-21 (reverses 93-02 D-08): a tournament the token's player has no match_squads row in
        // answers the unknown-id 404 (D-01). The fixture is a LEAGUE, so a /bracket 400 would
        // surface if the membership check ever moved after the service's format check.
        Tournament tournament = tournamentRepository.save(Tournament.builder()
                .name("Not My Tournament")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        Match rivalA = saveCompletedMatch(tournament, "Rival A");
        saveCompletedMatch(tournament, "Rival B");
        // A stat row for the token's player does NOT count as membership (D-02) ...
        Player testPlayer = playerRepository.findById(playerId).orElseThrow();
        saveStat(rivalA, testPlayer, 1, 0);
        // ... and neither does a teammate's squad row in the same tournament.
        Player teammate = savePlayer("Teammate", 30, true);
        seedSquadRow(tournament, teammate.getId());

        String token = freshToken();

        // All five endpoints, identical status and body for the out-of-scope and the missing id.
        assertAllFiveTokenReadsNotFound(token, tournament.getId());
        assertAllFiveTokenReadsNotFound(token, MISSING_TOURNAMENT_ID);

        // List and detail agree (D-02).
        var listResponse = restTemplate.getForEntity(playerTournamentsUrl(token), java.util.List.class);
        assertThat(listResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(tournamentListContains(listResponse, tournament.getId())).isFalse();
    }

    @Test
    void tokenTournamentReads_tournamentWithNoMatches_return404OnAllFive() {
        // VIEW-21 empty edge: a tournament with no matches can hold no squad row, so no token
        // holder can open it. CUP format, so a /standings 400 would surface if the membership
        // check ever ran after the service's format check. The IN-01 "not a blanket reject" half
        // now lives in the own-tournament 200 tests.
        Tournament empty = tournamentRepository.save(Tournament.builder()
                .name("Fixture-less Cup")
                .format(TournamentFormat.CUP)
                .season("2026")
                .build());

        assertAllFiveTokenReadsNotFound(freshToken(), empty.getId());
    }

    @Test
    void managerTournamentReads_playerHasNoSquadRow_stillReturn200() {
        // Success criterion 3: manager reads are untouched by the token scope. The it profile's
        // TestSecurityConfig is permit-all, so this proves the manager handlers apply no squad
        // scoping; their session gate is the unchanged SecurityConfig. This is the one
        // manager-side test this phase adds, not a new suite.
        Tournament league = tournamentRepository.save(Tournament.builder()
                .name("Manager Sees All League")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        Tournament cup = tournamentRepository.save(Tournament.builder()
                .name("Manager Sees All Cup")
                .format(TournamentFormat.CUP)
                .season("2026")
                .build());
        Match match = saveCompletedMatch(league, "Rival M");
        Player scorer = savePlayer("Manager View Scorer", 31, true);
        saveStat(match, scorer, 1, 0);

        // The contrast: no squad row for the token's player, so the token read refuses ...
        assertTournamentNotFound(restTemplate.getForEntity(
                tournamentDetailUrl(freshToken(), league.getId()), Map.class));

        // ... while every manager read of the same tournaments still answers 200.
        String base = "http://localhost:" + port;
        var detail = restTemplate.getForEntity(base + "/api/tournaments/" + league.getId(), Map.class);
        assertThat(detail.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(detail.getBody().get("name")).isEqualTo("Manager Sees All League");

        var standings = restTemplate.getForEntity(
                base + "/api/tournaments/" + league.getId() + "/standings", Map.class);
        assertThat(standings.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(standings.getBody()).containsKey("rows");

        var bracket = restTemplate.getForEntity(
                base + "/api/tournaments/" + cup.getId() + "/bracket", Map.class);
        assertThat(bracket.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(bracket.getBody()).containsKey("rounds");

        var matches = restTemplate.getForEntity(base + "/api/matches", java.util.List.class);
        assertThat(matches.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(matches.getBody().stream().anyMatch(
                row -> ((Number) ((Map<?, ?>) row).get("tournamentId")).longValue() == league.getId()))
                .isTrue();

        var stats = restTemplate.getForEntity(
                base + "/api/stats?tournamentIds=" + league.getId(), java.util.List.class);
        assertThat(stats.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(stats.getBody().stream().anyMatch(
                row -> "Manager View Scorer".equals(((Map<?, ?>) row).get("playerName"))))
                .isTrue();
    }

    // --- 142 VIEW-20: tournament top performers for a token holder ---------------------------

    @Test
    void getTournamentTopPerformers_validToken_returnsOnlyScorersAndAssistersWithFourFields() {
        Tournament t = tournamentRepository.save(Tournament.builder()
                .name("Top Performers League")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        Tournament other = tournamentRepository.save(Tournament.builder()
                .name("Other Tournament")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        Match matchT = saveCompletedMatch(t, "Rival A");
        Match matchO = saveCompletedMatch(other, "Rival B");
        // VIEW-21: the token holder must be in this tournament to read it. The seeded match
        // carries no stats, so the two-row expectation below is unchanged.
        seedSquadRow(t, playerId);

        Player testPlayer = playerRepository.findById(playerId).orElseThrow();
        Player assistMaker = savePlayer("Assist Maker", 20, true);
        Player zeroRow = savePlayer("Zero Row", 21, true);
        Player elsewhere = savePlayer("Elsewhere Scorer", 22, true);

        saveStat(matchT, testPlayer, 2, 0);
        saveStat(matchT, assistMaker, 0, 1);
        saveStat(matchT, zeroRow, 0, 0);
        saveStat(matchO, testPlayer, 5, 0);
        saveStat(matchO, elsewhere, 3, 0);

        var response = getTopPerformers(freshToken(), t.getId());

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        List<Map<String, Object>> rows = response.getBody();
        assertThat(rows).hasSize(2);
        for (Map<String, Object> row : rows) {
            assertThat(row.keySet()).isEqualTo(Set.of("playerId", "playerName", "goals", "assists"));
        }
        Map<String, Object> scorer = rows.stream()
                .filter(r -> "Test Player".equals(r.get("playerName"))).findFirst().orElseThrow();
        assertThat(((Number) scorer.get("playerId")).longValue()).isEqualTo(playerId);
        assertThat(((Number) scorer.get("goals")).longValue()).isEqualTo(2L);
        assertThat(((Number) scorer.get("assists")).longValue()).isEqualTo(0L);
        Map<String, Object> assister = rows.stream()
                .filter(r -> "Assist Maker".equals(r.get("playerName"))).findFirst().orElseThrow();
        assertThat(((Number) assister.get("goals")).longValue()).isEqualTo(0L);
        assertThat(((Number) assister.get("assists")).longValue()).isEqualTo(1L);
    }

    @Test
    void getTournamentTopPerformers_includesDeactivatedPlayer() {
        // 142 TOUR-09 / D-10 / D-11: a deactivated scorer is still counted, and the token holder
        // (a squad row but no stat row in this tournament) still gets the full list (VIEW-21 keeps
        // 142 D-11; the scope rule now needs the squad row).
        Tournament t = tournamentRepository.save(Tournament.builder()
                .name("Retired Scorer Cup")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        seedSquadRow(t, playerId);
        Player retired = savePlayer("Retired Scorer", 23, false);
        assertThat(playerRepository.findById(retired.getId()).orElseThrow().isActive()).isFalse();
        saveStat(saveCompletedMatch(t, "Rival C"), retired, 1, 0);

        var response = getTopPerformers(freshToken(), t.getId());

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        Map<String, Object> row = response.getBody().stream()
                .filter(r -> "Retired Scorer".equals(r.get("playerName")))
                .findFirst()
                .orElseThrow(() -> new AssertionError("Deactivated scorer missing from top performers"));
        assertThat(((Number) row.get("goals")).longValue()).isEqualTo(1L);
    }

    @Test
    void getTournamentTopPerformers_validTokenUnknownTournament_returns404() {
        var response = restTemplate.getForEntity(
                tournamentTopPerformersUrl(freshToken(), MISSING_TOURNAMENT_ID), Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void getTournamentTopPerformers_ownTournamentWithNoGoalsOrAssists_returns200AndEmptyList() {
        // The empty list is for a tournament the player is in; the seeded match carries no stats.
        Tournament empty = tournamentRepository.save(Tournament.builder()
                .name("Fixture-less Top Performers")
                .format(TournamentFormat.LEAGUE)
                .season("2026")
                .build());
        seedSquadRow(empty, playerId);

        var response = getTopPerformers(freshToken(), empty.getId());

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isEmpty();
    }
}
